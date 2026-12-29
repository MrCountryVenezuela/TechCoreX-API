import { BRANDS, getBrandBySlug, toBrandDto } from '../config/brands.js';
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
} from './gsmarenaScraper.js';
import { UpstreamError, runWithConcurrency } from './httpClient.js';
import { buildSummaryDeviceDto } from './specParser.js';

const ENRICH_BUDGET_MS = 9000;
const ENRICH_CONCURRENCY = 4;
const LATEST_ENRICH_LIMIT = 12;
const BRAND_ENRICH_LIMIT = 10;
const PAGE_SIZE = 20;

function applyRegionalNote(device: DeviceDto, countryCode?: string): DeviceDto {
  const note = resolveRegionalNote(countryCode);
  if (device.regional_variant_note === note) return device;
  return { ...device, regional_variant_note: note };
}

/**
 * Enriches listing summaries with full 24h-cached DeviceDto specs using bounded concurrency
 * and a strict 9-second wall-clock deadline to stay safely within Retrofit's 15s readTimeout.
 */
async function enrichSummaries(
  summaries: RawDeviceSummary[],
  options: { isLatest?: boolean; enrichLimit: number; budgetMs?: number },
): Promise<DeviceDto[]> {
  const budgetMs = options.budgetMs ?? ENRICH_BUDGET_MS;
  const targets = summaries.slice(0, options.enrichLimit);
  const rest = summaries.slice(options.enrichLimit);

  const enrichedTargets = await runWithConcurrency(
    targets,
    ENRICH_CONCURRENCY,
    budgetMs,
    async (summary, remainingMs) => {
      const result = await cacheService.getOrLoad<DeviceDto>(
        `device:${summary.slug}`,
        TTL_DEVICE_SECONDS,
        () =>
          fetchDeviceBySlug(summary.slug, {
            hintBrandSlug: summary.brandSlug,
            timeoutMs: Math.max(1500, Math.min(4500, remainingMs - 200)),
          }),
      );
      return options.isLatest !== undefined
        ? { ...result.value, is_latest: options.isLatest }
        : result.value;
    },
  );

  const merged: DeviceDto[] = targets.map((summary, idx) => {
    const detailed = enrichedTargets[idx];
    if (detailed) return detailed;
    return buildSummaryDeviceDto(summary, { isLatest: options.isLatest });
  });

  // For remaining items beyond the enrichment cap, still reuse 24h cache if already warm!
  for (const summary of rest) {
    const cached = cacheService.get<DeviceDto>(`device:${summary.slug}`);
    if (cached) {
      merged.push(
        options.isLatest !== undefined
          ? { ...cached.value, is_latest: options.isLatest }
          : cached.value,
      );
    } else {
      merged.push(buildSummaryDeviceDto(summary, { isLatest: options.isLatest }));
    }
  }

  return merged;
}

export async function getAllBrands(): Promise<CacheResult<BrandDto[]>> {
  return cacheService.getOrLoad<BrandDto[]>('brands:all', TTL_LIST_SECONDS, async () => {
    let makers: Record<string, { path: string; deviceCount: number }> = {};
    try {
      makers = await fetchMakersDirectory();
    } catch {
      // Serve canonical 40-brand list with fallback counts if makers.php3 is temporarily unreachable.
    }

    return BRANDS.map((brand) => {
      if (brand.parentBrandSlug) {
        // Sub-brands share the parent maker entry; report a sensible proportional estimate if unknown.
        const parentCount = makers[brand.gsmarenaMakerName.toLowerCase()]?.deviceCount ?? 0;
        const estimated =
          parentCount > 0 ? Math.max(brand.defaultCount, Math.round(parentCount * 0.25)) : brand.defaultCount;
        return toBrandDto(brand, estimated);
      }
      const makerCount = makers[brand.gsmarenaMakerName.toLowerCase()]?.deviceCount;
      return toBrandDto(brand, makerCount && makerCount > 0 ? makerCount : brand.defaultCount);
    });
  });
}

export async function getDevicesByBrand(
  brandSlug: string,
  page = 1,
  countryCode?: string,
): Promise<CacheResult<DeviceDto[]>> {
  const brand = getBrandBySlug(brandSlug);
  if (!brand) {
    throw new UpstreamError(`Brand "${brandSlug}" is not in the 40 supported brands`, 404, false);
  }

  const safePage = Math.max(1, Math.floor(page));
  const result = await cacheService.getOrLoad<DeviceDto[]>(
    `brand:${brand.slug}:p${safePage}`,
    TTL_LIST_SECONDS,
    async () => {
      const listing = await fetchBrandListing(brand, safePage, PAGE_SIZE);
      return enrichSummaries(listing.items, {
        enrichLimit: safePage === 1 ? BRAND_ENRICH_LIMIT : 4,
        budgetMs: ENRICH_BUDGET_MS,
      });
    },
    { shouldCache: (items) => items.length > 0 },
  );

  return {
    ...result,
    value: result.value.map((d) => applyRegionalNote(d, countryCode)),
  };
}

export async function getLatestDevices(countryCode?: string): Promise<CacheResult<DeviceDto[]>> {
  const result = await cacheService.getOrLoad<DeviceDto[]>(
    'latest:all',
    TTL_LIST_SECONDS,
    async () => {
      const listing = await fetchLatestListing();
      return enrichSummaries(listing.slice(0, 24), {
        isLatest: true,
        enrichLimit: LATEST_ENRICH_LIMIT,
        budgetMs: ENRICH_BUDGET_MS,
      });
    },
    { shouldCache: (items) => items.length > 0 },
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
    const model = device.model_name.toLowerCase();
    const brand = device.brand_name.toLowerCase();
    const chipset = device.chipset.toLowerCase();
    const cpu = device.cpu_architecture.toLowerCase();
    const gpu = device.gpu.toLowerCase();
    const haystack = `${brand} ${model} ${chipset} ${cpu} ${gpu} ${device.slug}`;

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

  for (const list of cacheService.valuesWithPrefix<DeviceDto[]>('brand:')) {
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
      // 1. First warm any brand listings clearly implied by the query (e.g., "iphone" -> apple).
      const inferredBrands = inferBrandSlugsFromQuery(trimmed).slice(0, 2);
      if (inferredBrands.length > 0) {
        await Promise.allSettled(
          inferredBrands.map((slug) => getDevicesByBrand(slug, 1)),
        );
      }

      // 2. Match against all cached 24h specs + 6h brand/latest listings.
      let ranked = matchAndRankDevices(collectCachedDevices(), trimmed);

      // 3. If empty/sparse on a cold cache or chipset query, warm latest + major brand pages
      // (zero Turnstile-gated endpoints touched).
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
    { shouldCache: (items) => items.length > 0 },
  );
}

export async function getDeviceDetail(
  slug: string,
  countryCode?: string,
): Promise<CacheResult<DeviceDto>> {
  const normalized = hrefToSlug(slug);
  const key = `device:${normalized}`;
  const result = await cacheService.getOrLoad<DeviceDto>(key, TTL_DEVICE_SECONDS, () =>
    fetchDeviceBySlug(normalized),
  );

  return {
    ...result,
    value: applyRegionalNote(result.value, countryCode),
  };
}
