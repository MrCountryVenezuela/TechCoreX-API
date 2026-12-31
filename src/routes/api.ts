import { Hono } from 'hono';
import { renderPrivacyPolicyHtml } from '../pages/privacyPolicy.js';
import {
  TTL_CDN_LIST_SECONDS,
  TTL_DEVICE_SECONDS,
  TTL_LIST_SECONDS,
  TTL_SEARCH_SECONDS,
} from '../services/cache.js';
import {
  getAllBrands,
  getDeviceDetail,
  getDevicesByBrand,
  getLatestDevices,
  searchDevices,
} from '../services/deviceService.js';
import type { LatestTypeFilter } from '../services/gsmarenaScraper.js';
import type { ApiEnvelope, BrandDto, DeviceDto } from '../types/dto.js';

export const apiRouter = new Hono();

const LISTING_CACHE_CONTROL = 'public, s-maxage=1800, stale-while-revalidate=86400';

function cdnCacheHeader(maxAgeSec: number, swrSec: number): string {
  return `public, max-age=60, s-maxage=${maxAgeSec}, stale-while-revalidate=${swrSec}`;
}

apiRouter.get('/privacy', (c) => {
  c.header('Cache-Control', 'public, max-age=3600, s-maxage=86400');
  return c.html(renderPrivacyPolicyHtml());
});

apiRouter.get('/brands', async (c) => {
  const result = await getAllBrands();
  c.header('Cache-Control', LISTING_CACHE_CONTROL);
  c.header('X-Cache', result.cacheStatus);

  const payload: ApiEnvelope<BrandDto[]> = {
    status: true,
    data: result.value,
    total: result.value.length,
    timestamp: new Date(result.storedAtMs).toISOString(),
    timestamp_ms: result.storedAtMs,
    cached: result.cacheStatus !== 'MISS',
  };
  return c.json(payload);
});

apiRouter.get('/brands/:slug', async (c) => {
  const slug = c.req.param('slug');
  const pageParam = Number.parseInt(c.req.query('page') ?? '1', 10);
  const page = Number.isFinite(pageParam) && pageParam > 0 ? pageParam : 1;
  const country = c.req.query('country');

  const result = await getDevicesByBrand(slug, page, country);
  c.header('Cache-Control', LISTING_CACHE_CONTROL);
  c.header('X-Cache', result.cacheStatus);

  const payload: ApiEnvelope<DeviceDto[]> = {
    status: true,
    data: result.value.items,
    brand: slug.toLowerCase(),
    page: result.value.page,
    currentPage: result.value.currentPage,
    totalPages: result.value.totalPages,
    hasNextPage: result.value.hasNextPage,
    total: result.value.items.length,
    timestamp: new Date(result.storedAtMs).toISOString(),
    timestamp_ms: result.storedAtMs,
    cached: result.cacheStatus !== 'MISS',
  };
  return c.json(payload);
});

apiRouter.get('/latest', async (c) => {
  const country = c.req.query('country');
  const rawType = (c.req.query('type') ?? 'all').trim().toLowerCase();
  const type: LatestTypeFilter =
    rawType === 'phone' || rawType === 'tablet' ? rawType : 'all';

  const result = await getLatestDevices(country, type);
  c.header('Cache-Control', LISTING_CACHE_CONTROL);
  c.header('X-Cache', result.cacheStatus);

  const payload: ApiEnvelope<DeviceDto[]> = {
    status: true,
    data: result.value,
    total: result.value.length,
    timestamp: new Date(result.storedAtMs).toISOString(),
    timestamp_ms: result.storedAtMs,
    cached: result.cacheStatus !== 'MISS',
  };
  return c.json(payload);
});

apiRouter.get('/search', async (c) => {
  // TechCoreApiService.kt sends `?query=`, while the REST spec also mentions `?q=`.
  const query = (c.req.query('query') ?? c.req.query('q') ?? '').trim();
  const pageParam = Number.parseInt(c.req.query('page') ?? '1', 10);
  const page = Number.isFinite(pageParam) && pageParam > 0 ? pageParam : 1;

  if (!query) {
    const emptyPayload: ApiEnvelope<DeviceDto[]> = {
      status: true,
      data: [],
      page,
      total: 0,
      timestamp: new Date().toISOString(),
      timestamp_ms: Date.now(),
      cached: false,
    };
    c.header('Cache-Control', 'no-store');
    return c.json(emptyPayload);
  }

  const result = await searchDevices(query, page);
  c.header('Cache-Control', cdnCacheHeader(TTL_SEARCH_SECONDS, TTL_LIST_SECONDS));
  c.header('X-Cache', result.cacheStatus);

  const payload: ApiEnvelope<DeviceDto[]> = {
    status: true,
    data: result.value,
    page,
    total: result.value.length,
    timestamp: new Date(result.storedAtMs).toISOString(),
    timestamp_ms: result.storedAtMs,
    cached: result.cacheStatus !== 'MISS',
  };
  return c.json(payload);
});

apiRouter.get('/devices/:slug', async (c) => {
  const slug = c.req.param('slug');
  const country = c.req.query('country');

  const result = await getDeviceDetail(slug, country);
  c.header('Cache-Control', cdnCacheHeader(TTL_DEVICE_SECONDS, 604800));
  c.header('X-Cache', result.cacheStatus);

  const payload: ApiEnvelope<DeviceDto> = {
    status: true,
    data: result.value,
    timestamp: new Date(result.storedAtMs).toISOString(),
    timestamp_ms: result.storedAtMs,
    cached: result.cacheStatus !== 'MISS',
  };
  return c.json(payload);
});
