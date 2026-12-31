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
import { UpstreamError, runWithConcurrency } from './httpClient.js';
import {
  buildSummaryDeviceDto,
  isValidLatestDevice,
  parseExactReleaseTimestamp,
  withFormattedListingFields,
} from './specParser.js';

const PAGE_SIZE = 20;
const BRAND_ENRICH_CONCURRENCY = 5;
const BRAND_ENRICH_DEADLINE_MS = 9000;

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
          (d.release_year === 0 || d.release_year >= 2000) &&
          !isExcludedDevice(`${d.brand_name} ${d.model_name}`, d.slug, d.os_and_ui),
      );
      // Stable sort: prefer real release_timestamp_ms descending when present, preserving listing order on ties.
      const sorted = filtered
        .map((d, idx) => ({ d, idx }))
        .sort((a, b) => {
          const ta = a.d.release_timestamp_ms ?? 0;
          const tb = b.d.release_timestamp_ms ?? 0;
          if (ta > 0 && tb > 0 && ta !== tb) {
            return tb - ta;
          }
          return a.idx - b.idx;
        })
        .map((e) => e.d);

      // Enrich devices on the requested page missing displaySize, battery, or exact DD/MM/YYYY date
      // with strictly bounded concurrency (5 simultaneous requests) and 24h caching per device.
      const exactDateRe = /^\d{2}\/\d{2}\/\d{4}$/;
      const missingIndices: number[] = [];
      for (let i = 0; i < sorted.length; i++) {
        const d = sorted[i];
        const hasDisplay = Boolean(d.displaySize) && d.display_size_inches > 0;
        const hasBattery = Boolean(d.battery) && d.battery_mah > 0;
        const hasFullDate = Boolean(d.releaseDate && exactDateRe.test(d.releaseDate));
        if (!hasDisplay || !hasBattery || !hasFullDate) {
          missingIndices.push(i);
        }
      }

      if (missingIndices.length > 0) {
        let rateLimited = false;
        await runWithConcurrency(
          missingIndices,
          BRAND_ENRICH_CONCURRENCY,
          BRAND_ENRICH_DEADLINE_MS,
          async (itemIdx, remainingMs) => {
            if (rateLimited) return null;
            const target = sorted[itemIdx];
            const cachedDetail =
              cacheService.get<DeviceDto>(`device:${target.slug}`) ??
              cacheService.get<DeviceDto>(`latest-detail:${target.slug}`);
            if (cachedDetail) {
              sorted[itemIdx] = withFormattedListingFields(cachedDetail.value);
              return cachedDetail.value;
            }
            try {
              const detailed = await fetchDeviceBySlug(target.slug, {
                hintBrandSlug: brand.slug,
                timeoutMs: Math.min(4500, remainingMs),
                skipReviewFetch: true,
              });
              const enrichedDto = withFormattedListingFields(detailed);
              cacheService.set(`latest-detail:${target.slug}`, enrichedDto, TTL_DEVICE_SECONDS);
              sorted[itemIdx] = enrichedDto;
              return enrichedDto;
            } catch (error) {
              if (error instanceof UpstreamError && error.statusCode === 429) {
                rateLimited = true;
              }
              return null;
            }
          },
        );
      }

      const items = sorted.map((d) => withFormattedListingFields(d));

      const currentPage = listing.currentPage || listing.page || safePage;
      const hasNextPage = listing.hasNextPage;
      const totalPages = Math.max(1, listing.totalPages, currentPage + (hasNextPage ? 1 : 0));

      return {
        items,
        page: currentPage,
        currentPage,
        hasNextPage,
        totalPages,
      };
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
      timeoutMs: 4500,
      skipReviewFetch: true,
    });
    const flagged = { ...detailed, is_latest: true };
    cacheService.set(`latest-detail:${summary.slug}`, flagged, TTL_DEVICE_SECONDS);
    return flagged;
  } catch {
    return buildSummaryDeviceDto(summary, { isLatest: true });
  }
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

      // Preliminary sort by tooltip release timestamp descending so we enrich the ACTUAL newest devices.
      const sortedCandidates = [...filteredRaw].sort((a, b) => {
        const ta = parseExactReleaseTimestamp(
          (a.tooltip.match(/Announced\s+([A-Za-z]+\s+\d{4})/i)?.[1] ?? ''),
          '',
          a.tooltip,
        ).timestampMs;
        const tb = parseExactReleaseTimestamp(
          (b.tooltip.match(/Announced\s+([A-Za-z]+\s+\d{4})/i)?.[1] ?? ''),
          '',
          b.tooltip,
        ).timestampMs;
        // Prioritize homepage devices (no tooltip) slightly ahead of unknown dates so they get enriched too.
        const sa = ta > 0 ? ta : Number.MAX_SAFE_INTEGER - 1;
        const sb = tb > 0 ? tb : Number.MAX_SAFE_INTEGER - 1;
        return sb - sa;
      });

      // Enrich top 20 candidates in parallel (batches of 5 with tiny breathing room to avoid 429)
      const toEnrich = sortedCandidates.slice(0, 20);
      const enriched: DeviceDto[] = [];
      const concurrency = 5;
      for (let i = 0; i < toEnrich.length; i += concurrency) {
        const batch = toEnrich.slice(i, i + concurrency);
        const batchResults = await Promise.all(batch.map((item) => enrichLatestCandidate(item)));
        enriched.push(...batchResults);
      }

      const valid = enriched.filter(
        (d) =>
          (type === 'all' || d.deviceType === type) &&
          !isExcludedDevice(`${d.brand_name} ${d.model_name}`, d.slug, d.os_and_ui) &&
          isValidLatestDevice(d),
      );

      // Strict sort: newest -> oldest by exact real release date (year, month, day).
      valid.sort((a, b) => {
        const ta =
          a.release_timestamp_ms && a.release_timestamp_ms > 0
            ? a.release_timestamp_ms
            : parseExactReleaseTimestamp(
                a.announced_date,
                a.released_date ?? a.specs?.summary?.released_date ?? '',
                a.specs?.summary?.status_raw ?? '',
              ).timestampMs;
        const tb =
          b.release_timestamp_ms && b.release_timestamp_ms > 0
            ? b.release_timestamp_ms
            : parseExactReleaseTimestamp(
                b.announced_date,
                b.released_date ?? b.specs?.summary?.released_date ?? '',
                b.specs?.summary?.status_raw ?? '',
              ).timestampMs;
        return tb - ta;
      });

      return valid.slice(0, 20);
    },
    { shouldCache: (items) => items.length > 0, swr: true },
  );

  return {
    ...result,
    value: result.value.map((d) => applyRegionalNote(d, countryCode)),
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
      return ranked.slice(start, start + PAGE_SIZE);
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
    value: applyRegionalNote(result.value, countryCode),
  };
}
