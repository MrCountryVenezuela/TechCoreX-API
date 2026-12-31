import { BRANDS, getBrandBySlug, toBrandDto } from '../config/brands.js';
import { isExcludedDevice } from '../config/deviceFilter.js';
import { resolveRegionalNote } from '../config/countries.js';
import type { BrandDto, DeviceDto, RawDeviceSummary } from '../types/dto.js';
import {
  cacheService,
  TTL_DEVICE_SECONDS,
  TTL_LIST_SECONDS,
  TTL_SEARCH_SECONDS,
  type CacheResult,
} from './cache.js';
import {
  fetchBrandListing,
  fetchDeviceBySlug,
  fetchLatestListing,
  fetchMakersDirectory,
  hrefToSlug,
  inferBrandSlugsFromQuery,
  type LatestTypeFilter,
} from './gsmarenaScraper.js';
import { UpstreamError } from './httpClient.js';
import {
  buildSummaryDeviceDto,
  hasExactReleaseDay,
  isCancelledUnannouncedPrototype,
  isValidLatestDevice,
  isValidReleaseYear,
  parseExactReleaseTimestamp,
  releaseDateToSortableInt,
  withFormattedListingFields,
} from './specParser.js';

const PAGE_SIZE = 20;
const ENRICH_BATCH_CONCURRENCY = 5;
const ENRICH_DEVICE_TIMEOUT_MS = 2500;
const LATEST_ENRICH_TIMEOUT_MS = 4000;
const enrichmentInFlight = new Set<string>();

function applyRegionalNote(device: DeviceDto, countryCode?: string): DeviceDto {
  const note = resolveRegionalNote(countryCode);
  if (device.regional_variant_note === note) return device;
  return { ...device, regional_variant_note: note };
}

/**
 * Instant listing mapper: NEVER makes extra HTTP requests per device.
 * Reuses any already-cached 24h deep detail entry if present; otherwise builds
 * a fast summary DTO with `deviceType: "phone" | "tablet"`.
 */
function mapSummariesInstant(
  summaries: RawDeviceSummary[],
  options?: { isLatest?: boolean },
): DeviceDto[] {
  return summaries.map((summary) => {
    const cached =
      cacheService.get<DeviceDto>(`device:${summary.slug}`) ??
      cacheService.get<DeviceDto>(`latest-detail:${summary.slug}`);
    if (cached) {
      const merged =
        options?.isLatest !== undefined
          ? { ...cached.value, is_latest: options.isLatest }
          : cached.value;
      return withFormattedListingFields(merged);
    }
    return withFormattedListingFields(
      buildSummaryDeviceDto(summary, { isLatest: options?.isLatest }),
    );
  });
}

export async function getAllBrands(): Promise<CacheResult<BrandDto[]>> {
  return cacheService.getOrLoad<BrandDto[]>(
    'brands:all',
    TTL_LIST_SECONDS,
    async () => {
      let makers: Record<string, { path: string; deviceCount: number }> = {};
      try {
        makers = await fetchMakersDirectory();
      } catch {
        // Serve canonical 38-brand list with fallback counts if makers.php3 is temporarily unreachable.
      }

      return BRANDS.map((brand) => {
        if (brand.parentBrandSlug) {
          const parentCount = makers[brand.gsmarenaMakerName.toLowerCase()]?.deviceCount ?? 0;
          const estimated =
            parentCount > 0
              ? Math.max(brand.defaultCount, Math.round(parentCount * 0.25))
              : brand.defaultCount;
          return toBrandDto(brand, estimated);
        }
        const makerCount = makers[brand.gsmarenaMakerName.toLowerCase()]?.deviceCount;
        return toBrandDto(brand, makerCount && makerCount > 0 ? makerCount : brand.defaultCount);
      });
    },
    { swr: true },
  );
}

export interface BrandPagePayload {
  items: DeviceDto[];
  page: number;
  currentPage: number;
  hasNextPage: boolean;
  totalPages: number;
}

function isValidBrandPagePayload(payload: BrandPagePayload): boolean {
  return (
    Boolean(payload) &&
    Array.isArray(payload.items) &&
    payload.items.length > 0 &&
    Number.isFinite(payload.page) &&
    payload.page >= 1 &&
    Number.isFinite(payload.currentPage) &&
    payload.currentPage >= 1 &&
    Number.isFinite(payload.totalPages) &&
    payload.totalPages >= 1
  );
}

export function purgeBrandCache(brandSlug?: string): number {
  if (brandSlug) {
    const normalized = brandSlug.trim().toLowerCase();
    const brand = getBrandBySlug(normalized);
    const maker = brand ? brand.gsmarenaMakerName.toLowerCase() : normalized;
    return (
      cacheService.deleteByPrefix(`brand:${normalized}:`) +
      cacheService.deleteByPrefix(`raw-maker:${maker}:`)
    );
  }
  return cacheService.deleteByPrefix('brand:') + cacheService.deleteByPrefix('raw-maker:');
}

export async function getDevicesByBrand(
  brandSlug: string,
  page = 1,
  countryCode?: string,
): Promise<CacheResult<BrandPagePayload>> {
  const brand = getBrandBySlug(brandSlug);
  if (!brand) {
    throw new UpstreamError(`Brand "${brandSlug}" is not in the 38 supported brands`, 404, false);
  }

  const safePage = Math.max(1, Math.floor(page));
  const result = await cacheService.getOrLoad<BrandPagePayload>(
    `brand:${brand.slug}:p${safePage}`,
    TTL_LIST_SECONDS,
    async () => {
      const listing = await fetchBrandListing(brand, safePage, PAGE_SIZE);
      const filtered = mapSummariesInstant(listing.items).filter(
        (d) =>
          (d.release_year === 0 || isValidReleaseYear(d.release_year)) &&
          !isCancelledUnannouncedPrototype(d) &&
          !isExcludedDevice(
            `${d.brand_name} ${d.model_name}`,
            d.slug,
            d.os_and_ui,
            d.display_size_inches,
          ),
      );
      // Sort dated devices newest -> oldest (YYYYMMDD); push undated devices strictly to the bottom.
      const sorted = filtered
        .map((d, idx) => ({ d, idx, sortDate: releaseDateToSortableInt(d) }))
        .sort((a, b) => {
          if (a.sortDate !== b.sortDate) {
            return b.sortDate - a.sortDate;
          }
          return a.idx - b.idx;
        })
        .map((e) => e.d);

      // Non-blocking: return listing immediately (< 800ms) with tooltip + cached details.
      const items = sorted.map((d) => withFormattedListingFields(d));
      const currentPage = listing.currentPage || listing.page || safePage;
      const hasNextPage = listing.hasNextPage;
      const totalPages = Math.max(1, listing.totalPages, currentPage + (hasNextPage ? 1 : 0));

      const payload: BrandPagePayload = {
        items,
        page: currentPage,
        currentPage,
        hasNextPage,
        totalPages,
      };

      // Trigger fast background enrichment (Promise.allSettled, 2.5s timeout, batches of 5)
      scheduleBrandEnrichment(brand.slug, safePage, items);

      return payload;
    },
    {
      isValid: isValidBrandPagePayload,
      shouldCache: isValidBrandPagePayload,
      swr: true,
    },
  );

  return {
    ...result,
    value: {
      ...result.value,
      items: result.value.items.map((d) =>
        applyRegionalNote(withFormattedListingFields(d), countryCode),
      ),
    },
  };
}

function needsListingEnrichment(device: DeviceDto): boolean {
  if (device.specs) return false;
  const hasDisplay = Boolean(device.displaySize) && device.display_size_inches > 0;
  const hasBattery = Boolean(device.battery) && device.battery_mah > 0;
  const hasFullDate = hasExactReleaseDay(device);
  return !hasDisplay || !hasBattery || !hasFullDate;
}

function scheduleBrandEnrichment(
  brandSlug: string,
  page: number,
  snapshotItems: DeviceDto[],
): void {
  const taskKey = `enrich:brand:${brandSlug}:p${page}`;
  if (enrichmentInFlight.has(taskKey)) return;

  const missing = snapshotItems.filter(needsListingEnrichment);
  if (missing.length === 0) return;

  enrichmentInFlight.add(taskKey);
  void (async () => {
    try {
      let rateLimited = false;
      const updates = new Map<string, DeviceDto>();

      for (let i = 0; i < missing.length && !rateLimited; i += ENRICH_BATCH_CONCURRENCY) {
        const batch = missing.slice(i, i + ENRICH_BATCH_CONCURRENCY);
        const settled = await Promise.allSettled(
          batch.map(async (target) => {
            const cachedDetail =
              cacheService.get<DeviceDto>(`device:${target.slug}`) ??
              cacheService.get<DeviceDto>(`latest-detail:${target.slug}`);
            if (cachedDetail) {
              return withFormattedListingFields(cachedDetail.value);
            }
            const detailed = await fetchDeviceBySlug(target.slug, {
              hintBrandSlug: brandSlug,
              timeoutMs: ENRICH_DEVICE_TIMEOUT_MS,
              skipReviewFetch: true,
              maxRetries: 0,
              retryOn429: false,
            });
            const formatted = withFormattedListingFields(detailed);
            cacheService.set(`latest-detail:${target.slug}`, formatted, TTL_DEVICE_SECONDS);
            return formatted;
          }),
        );

        for (const outcome of settled) {
          if (outcome.status === 'fulfilled') {
            updates.set(outcome.value.slug, outcome.value);
          } else if (
            outcome.reason instanceof UpstreamError &&
            outcome.reason.statusCode === 429
          ) {
            rateLimited = true;
          }
        }
      }

      if (updates.size > 0) {
        const cacheKey = `brand:${brandSlug}:p${page}`;
        const existing = cacheService.get<BrandPagePayload>(cacheKey)?.value;
        if (existing && Array.isArray(existing.items)) {
          const mergedItems = existing.items
            .map((item) => withFormattedListingFields(updates.get(item.slug) ?? item))
            .map((d, idx) => ({ d, idx, sortDate: releaseDateToSortableInt(d) }))
            .sort((a, b) => {
              if (a.sortDate !== b.sortDate) return b.sortDate - a.sortDate;
              return a.idx - b.idx;
            })
            .map((e) => e.d);
          cacheService.set(
            cacheKey,
            { ...existing, items: mergedItems },
            TTL_LIST_SECONDS,
          );
        }
      }
    } catch {
      // Never leak unhandled errors from background enrichment.
    } finally {
      enrichmentInFlight.delete(taskKey);
    }
  })();
}

async function enrichLatestCandidate(summary: RawDeviceSummary): Promise<DeviceDto> {
  const fullCached = cacheService.get<DeviceDto>(`device:${summary.slug}`);
  if (fullCached) {
    return { ...fullCached.value, is_latest: true };
  }

  const lightCached = cacheService.get<DeviceDto>(`latest-detail:${summary.slug}`);
  if (lightCached) {
    return { ...lightCached.value, is_latest: true };
  }

  try {
    const detailed = await fetchDeviceBySlug(summary.slug, {
      hintBrandSlug: summary.brandSlug,
      timeoutMs: LATEST_ENRICH_TIMEOUT_MS,
      skipReviewFetch: true,
      maxRetries: 0,
      retryOn429: false,
    });
    const flagged = withFormattedListingFields({ ...detailed, is_latest: true });
    cacheService.set(`latest-detail:${summary.slug}`, flagged, TTL_DEVICE_SECONDS);
    return flagged;
  } catch {
    return withFormattedListingFields(buildSummaryDeviceDto(summary, { isLatest: true }));
  }
}

function sortAndFilterLatest(
  devices: DeviceDto[],
  type: LatestTypeFilter,
  sourceOrder?: Map<string, number>,
  homepageLatestSlugs?: Set<string>,
): DeviceDto[] {
  const deduped = new Map<string, DeviceDto>();
  for (const raw of devices) {
    const formatted = withFormattedListingFields(raw);
    if (type !== 'all' && formatted.deviceType !== type) continue;
    if (
      isExcludedDevice(
        `${formatted.brand_name} ${formatted.model_name}`,
        formatted.slug,
        formatted.os_and_ui,
        formatted.display_size_inches,
      )
    ) {
      continue;
    }
    const isFromHomepage = homepageLatestSlugs?.has(formatted.slug) ?? false;
    if (!isFromHomepage && !isValidLatestDevice(formatted)) continue;
    if (!deduped.has(formatted.slug)) {
      deduped.set(formatted.slug, formatted);
    }
  }

  const allEntries = [...deduped.values()].map((device, fallbackIdx) => ({
    device,
    sortDate: releaseDateToSortableInt(device),
    isFromHomepage: homepageLatestSlugs?.has(device.slug) ?? false,
    sourceIdx: sourceOrder?.get(device.slug) ?? Number.MAX_SAFE_INTEGER - 10000 + fallbackIdx,
  }));

  // Dated devices sorted strictly newest -> oldest (YYYYMMDD / YYYYMM00) breaking ties by GSMArena order.
  const dated = allEntries
    .filter((entry) => entry.sortDate > 0)
    .sort((a, b) => {
      if (b.sortDate !== a.sortDate) {
        return b.sortDate - a.sortDate;
      }
      return a.sourceIdx - b.sourceIdx;
    });

  // Undated homepage devices (e.g. rumored phones directly on GSMArena's "Latest devices" module)
  // are preserved in their exact homepage order instead of being dropped by older maker items.
  const undatedHomepage = allEntries
    .filter((entry) => entry.sortDate === 0 && entry.isFromHomepage)
    .sort((a, b) => a.sourceIdx - b.sourceIdx);

  const datedLimit = Math.max(0, 24 - undatedHomepage.length);
  return [...dated.slice(0, datedLimit), ...undatedHomepage].map((entry) => entry.device);
}

function scheduleLatestEnrichment(
  type: LatestTypeFilter,
  candidates: RawDeviceSummary[],
  sourceOrder: Map<string, number>,
  homepageLatestSlugs: Set<string>,
): void {
  const taskKey = `enrich:latest:${type}`;
  if (enrichmentInFlight.has(taskKey)) return;

  const missing = candidates
    .filter(
      (s) =>
        !cacheService.get<DeviceDto>(`device:${s.slug}`) &&
        !cacheService.get<DeviceDto>(`latest-detail:${s.slug}`),
    )
    .slice(0, 24);
  if (missing.length === 0) return;

  enrichmentInFlight.add(taskKey);
  void (async () => {
    try {
      let rateLimited = false;
      for (let i = 0; i < missing.length && !rateLimited; i += ENRICH_BATCH_CONCURRENCY) {
        const batch = missing.slice(i, i + ENRICH_BATCH_CONCURRENCY);
        const settled = await Promise.allSettled(
          batch.map((item) =>
            fetchDeviceBySlug(item.slug, {
              hintBrandSlug: item.brandSlug,
              timeoutMs: ENRICH_DEVICE_TIMEOUT_MS,
              skipReviewFetch: true,
              maxRetries: 0,
              retryOn429: false,
            }).then((detailed) => {
              const flagged = withFormattedListingFields({ ...detailed, is_latest: true });
              cacheService.set(`latest-detail:${item.slug}`, flagged, TTL_DEVICE_SECONDS);
              return flagged;
            }),
          ),
        );
        for (const outcome of settled) {
          if (
            outcome.status === 'rejected' &&
            outcome.reason instanceof UpstreamError &&
            outcome.reason.statusCode === 429
          ) {
            rateLimited = true;
          }
        }
      }

      const refreshed = sortAndFilterLatest(
        mapSummariesInstant(candidates, { isLatest: true }),
        type,
        sourceOrder,
        homepageLatestSlugs,
      );
      if (refreshed.length > 0) {
        cacheService.set(`latest:${type}`, refreshed, TTL_LIST_SECONDS);
      }
    } catch {
      // Never leak unhandled rejections from background enrichment.
    } finally {
      enrichmentInFlight.delete(taskKey);
    }
  })();
}

export async function getLatestDevices(
  countryCode?: string,
  type: LatestTypeFilter = 'all',
): Promise<CacheResult<DeviceDto[]>> {
  const cacheKey = `latest:${type}`;
  const result = await cacheService.getOrLoad<DeviceDto[]>(
    cacheKey,
    TTL_LIST_SECONDS,
    async () => {
      const rawCandidates = await fetchLatestListing(type);
      const filteredRaw = rawCandidates.filter(
        (s) =>
          (type === 'all' || s.deviceType === type) &&
          !isExcludedDevice(s.rawName, s.sourcePath, s.tooltip),
      );

      // Preserve exact original source appearance order (GSMArena homepage first).
      const sourceOrder = new Map<string, number>();
      const homepageLatestSlugs = new Set<string>();
      filteredRaw.forEach((item, index) => {
        if (!sourceOrder.has(item.slug)) {
          sourceOrder.set(item.slug, index);
        }
        if (item.fromHomepageLatest) {
          homepageLatestSlugs.add(item.slug);
        }
      });

      // Preliminary sort: homepage items stay prioritized first, then tooltip release timestamp descending.
      const tooltipTs = (tooltip: string): number => {
        const announcedClause =
          tooltip.match(/\bAnnounced\s+([^.;]+?)(?:\s+Features\b|[.;]|$)/i)?.[1] ?? '';
        const releasedClause =
          tooltip.match(/\b(?:Released|Exp\.\s*release)\s+([^.;]+?)(?:\s+Features\b|[.;]|$)/i)?.[1] ?? '';
        return parseExactReleaseTimestamp(
          announcedClause,
          releasedClause,
          releasedClause ? `Released ${releasedClause}` : '',
        ).timestampMs;
      };
      const sortedCandidates = [...filteredRaw].sort((a, b) => {
        const ha = a.fromHomepageLatest ? 1 : 0;
        const hb = b.fromHomepageLatest ? 1 : 0;
        if (hb !== ha) return hb - ha;
        if (ha === 1 && hb === 1) {
          return (sourceOrder.get(a.slug) ?? 0) - (sourceOrder.get(b.slug) ?? 0);
        }
        const ta = tooltipTs(a.tooltip);
        const tb = tooltipTs(b.tooltip);
        if (tb !== ta) return tb - ta;
        return (sourceOrder.get(a.slug) ?? 0) - (sourceOrder.get(b.slug) ?? 0);
      });

      // For type=all ("Todos"), explicitly combine both recent phones AND tablets before slicing.
      const instantPool: DeviceDto[] = mapSummariesInstant(sortedCandidates, { isLatest: true });
      if (type === 'all') {
        const cachedPhones = cacheService.get<DeviceDto[]>('latest:phone')?.value ?? [];
        const cachedTablets = cacheService.get<DeviceDto[]>('latest:tablet')?.value ?? [];
        instantPool.push(...cachedPhones, ...cachedTablets);
      }

      // Enrich uncached homepage items + newest maker items (prioritizing recent tablets like Honor Tablet X10 Note)
      // in parallel batches of 4 (4s timeout each) so /v1/latest matches GSMArena's real dates without 429 spikes.
      const homepageMissing = sortedCandidates.filter(
        (s) =>
          s.fromHomepageLatest &&
          !cacheService.get<DeviceDto>(`device:${s.slug}`) &&
          !cacheService.get<DeviceDto>(`latest-detail:${s.slug}`),
      );
      const makerTabletMissing = sortedCandidates.filter(
        (s) =>
          !s.fromHomepageLatest &&
          s.deviceType === 'tablet' &&
          !cacheService.get<DeviceDto>(`device:${s.slug}`) &&
          !cacheService.get<DeviceDto>(`latest-detail:${s.slug}`),
      );
      const makerPhoneMissing = sortedCandidates.filter(
        (s) =>
          !s.fromHomepageLatest &&
          s.deviceType !== 'tablet' &&
          !cacheService.get<DeviceDto>(`device:${s.slug}`) &&
          !cacheService.get<DeviceDto>(`latest-detail:${s.slug}`),
      );
      const quickBatch = [...homepageMissing, ...makerTabletMissing.slice(0, 4), ...makerPhoneMissing].slice(0, 24);
      const enrichedQuick: DeviceDto[] = [];
      if (quickBatch.length > 0) {
        const batchSize = 4;
        let rateLimited = false;
        for (let i = 0; i < quickBatch.length && !rateLimited; i += batchSize) {
          const batch = quickBatch.slice(i, i + batchSize);
          const settled = await Promise.allSettled(
            batch.map((item) => enrichLatestCandidate(item)),
          );
          for (const outcome of settled) {
            if (outcome.status === 'fulfilled') {
              enrichedQuick.push(outcome.value);
            } else if (
              outcome.reason instanceof UpstreamError &&
              outcome.reason.statusCode === 429
            ) {
              rateLimited = true;
            }
          }
        }
      }

      const valid = sortAndFilterLatest(
        [...enrichedQuick, ...instantPool],
        type,
        sourceOrder,
        homepageLatestSlugs,
      );

      // Enrich remaining missing details in background without blocking this HTTP response.
      scheduleLatestEnrichment(type, sortedCandidates, sourceOrder, homepageLatestSlugs);

      return valid;
    },
    { shouldCache: (items) => items.length > 0, swr: true },
  );

  return {
    ...result,
    value: result.value.map((d) => applyRegionalNote(withFormattedListingFields(d), countryCode)),
  };
}

const CHIPSET_QUERY_RE =
  /\b(snapdragon|dimensity|mediatek|exynos|tensor|helio|kirin|unisoc|adreno|mali|bionic|apple\s*a\d+|a1[6-9]|a20)\b/i;

function matchAndRankDevices(devices: DeviceDto[], query: string): DeviceDto[] {
  const normalized = query.trim().toLowerCase();
  const tokens = normalized.split(/\s+/).filter(Boolean);
  if (tokens.length === 0) return [];

  const scored: Array<{ device: DeviceDto; score: number }> = [];

  for (const device of devices) {
    if (isExcludedDevice(`${device.brand_name} ${device.model_name}`, device.slug, device.os_and_ui)) {
      continue;
    }

    const model = device.model_name.toLowerCase();
    const brand = device.brand_name.toLowerCase();
    const chipset = device.chipset.toLowerCase();
    const cpu = device.cpu_architecture.toLowerCase();
    const gpu = device.gpu.toLowerCase();
    const haystack = `${brand} ${model} ${chipset} ${cpu} ${gpu} ${device.slug} ${device.deviceType}`;

    if (!tokens.every((t) => haystack.includes(t))) continue;

    let score = 0;
    if (model === normalized) score += 100;
    else if (model.startsWith(normalized)) score += 60;
    else if (model.includes(normalized)) score += 40;
    if (chipset.includes(normalized)) score += 35;
    if (brand === normalized || brand.includes(normalized)) score += 20;
    if (device.chipset) score += 5;
    if (device.is_latest) score += 4;
    score += device.release_year * 0.01;

    scored.push({ device, score });
  }

  return scored.sort((a, b) => b.score - a.score).map((entry) => entry.device);
}

function collectCachedDevices(): DeviceDto[] {
  const bySlug = new Map<string, DeviceDto>();

  // Prefer enriched 24h device entries first.
  for (const device of cacheService.valuesWithPrefix<DeviceDto>('device:')) {
    bySlug.set(device.slug, device);
  }

  for (const list of cacheService.valuesWithPrefix<DeviceDto[]>('latest:')) {
    for (const device of list) {
      if (!bySlug.has(device.slug)) bySlug.set(device.slug, device);
    }
  }

  for (const entry of cacheService.valuesWithPrefix<BrandPagePayload | DeviceDto[]>('brand:')) {
    const list = Array.isArray(entry) ? entry : entry.items;
    for (const device of list) {
      if (!bySlug.has(device.slug)) bySlug.set(device.slug, device);
    }
  }

  return [...bySlug.values()];
}

export async function searchDevices(
  query: string,
  page = 1,
): Promise<CacheResult<DeviceDto[]>> {
  const trimmed = query.trim();
  if (!trimmed) {
    return { value: [], cacheStatus: 'HIT', storedAtMs: Date.now() };
  }

  const safePage = Math.max(1, Math.floor(page));
  const cacheKey = `search:${trimmed.toLowerCase()}:p${safePage}`;

  return cacheService.getOrLoad<DeviceDto[]>(
    cacheKey,
    TTL_SEARCH_SECONDS,
    async () => {
      // 1. Warm only brand listings clearly implied by the query (no per-device scraping!).
      const inferredBrands = inferBrandSlugsFromQuery(trimmed).slice(0, 2);
      if (inferredBrands.length > 0) {
        await Promise.allSettled(inferredBrands.map((slug) => getDevicesByBrand(slug, 1)));
      }

      // 2. Match against all cached 24h specs + 6h brand/latest listings.
      let ranked = matchAndRankDevices(collectCachedDevices(), trimmed);

      // 3. If sparse on a cold instance, fetch lightweight listings (single request per brand).
      if (ranked.length < 3) {
        const warmupTasks: Array<Promise<unknown>> = [getLatestDevices()];
        if (CHIPSET_QUERY_RE.test(trimmed)) {
          warmupTasks.push(
            getDevicesByBrand('samsung', 1),
            getDevicesByBrand('xiaomi', 1),
            getDevicesByBrand('oneplus', 1),
          );
        } else if (inferredBrands.length === 0) {
          warmupTasks.push(
            getDevicesByBrand('apple', 1),
            getDevicesByBrand('samsung', 1),
            getDevicesByBrand('xiaomi', 1),
          );
        }
        await Promise.allSettled(warmupTasks);
        ranked = matchAndRankDevices(collectCachedDevices(), trimmed);
      }

      const start = (safePage - 1) * PAGE_SIZE;
      return ranked.slice(start, start + PAGE_SIZE).map((d) => withFormattedListingFields(d));
    },
    { shouldCache: (items) => items.length > 0, swr: true },
  );
}

/**
 * Deep hardware scraping runs EXCLUSIVELY here (cached 24h + stale-while-revalidate).
 */
export async function getDeviceDetail(
  slug: string,
  countryCode?: string,
): Promise<CacheResult<DeviceDto>> {
  const normalized = hrefToSlug(slug);
  const key = `device:${normalized}`;
  const result = await cacheService.getOrLoad<DeviceDto>(
    key,
    TTL_DEVICE_SECONDS,
    () => fetchDeviceBySlug(normalized),
    { swr: true },
  );

  return {
    ...result,
    value: applyRegionalNote(withFormattedListingFields(result.value), countryCode),
  };
}
