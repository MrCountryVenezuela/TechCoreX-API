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
} from './gsmarenaScraper.js';
import { UpstreamError } from './httpClient.js';
import { buildSummaryDeviceDto } from './specParser.js';

const PAGE_SIZE = 20;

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
    const cached = cacheService.get<DeviceDto>(`device:${summary.slug}`);
    if (cached) {
      return options?.isLatest !== undefined
        ? { ...cached.value, is_latest: options.isLatest }
        : cached.value;
    }
    return buildSummaryDeviceDto(summary, { isLatest: options?.isLatest });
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
  hasNextPage: boolean;
  totalPages: number;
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
      const items = mapSummariesInstant(listing.items).filter(
        (d) =>
          (d.release_year === 0 || d.release_year >= 2000) &&
          !isExcludedDevice(`${d.brand_name} ${d.model_name}`, d.slug, d.os_and_ui),
      );
      items.sort((a, b) => b.release_year - a.release_year);
      return {
        items,
        page: listing.page,
        hasNextPage: listing.hasNextPage,
        totalPages: listing.totalPages,
      };
    },
    { shouldCache: (payload) => payload.items.length > 0, swr: true },
  );

  return {
    ...result,
    value: {
      ...result.value,
      items: result.value.items.map((d) => applyRegionalNote(d, countryCode)),
    },
  };
}

export async function getLatestDevices(countryCode?: string): Promise<CacheResult<DeviceDto[]>> {
  const result = await cacheService.getOrLoad<DeviceDto[]>(
    'latest:all',
    TTL_LIST_SECONDS,
    async () => {
      const listing = await fetchLatestListing();
      return mapSummariesInstant(listing.slice(0, 30), { isLatest: true }).filter(
        (d) => !isExcludedDevice(`${d.brand_name} ${d.model_name}`, d.slug, d.os_and_ui),
      );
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
