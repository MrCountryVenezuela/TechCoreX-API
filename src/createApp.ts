import { Hono } from 'hono';
import { cors } from 'hono/cors';
import { BRANDS } from './config/brands.js';
import { renderPrivacyPolicyHtml } from './pages/privacyPolicy.js';
import { apiRouter } from './routes/api.js';
import { cacheService } from './services/cache.js';
import { UpstreamError } from './services/httpClient.js';

export const app = new Hono();

app.use(
  '*',
  cors({
    origin: '*',
    allowMethods: ['GET', 'HEAD', 'OPTIONS'],
    allowHeaders: ['Content-Type', 'Accept'],
    maxAge: 86400,
  }),
);

app.get('/', (c) => {
  return c.json({
    status: true,
    service: 'TechCoreX-API',
    version: '1.0.0',
    brands_supported: BRANDS.length,
    prefixes: ['/api/v1', '/v1'],
    endpoints: [
      'GET /api/v1/brands',
      'GET /api/v1/brands/:slug?page=1&country=US',
      'GET /api/v1/latest?type=all|phone|tablet&country=US',
      'GET /api/v1/search?q={query} (alias: ?query={query})',
      'GET /api/v1/devices/:slug?country=US',
      'GET /privacy (alias: GET /api/v1/privacy)',
      'GET /health',
    ],
  });
});

app.get('/health', (c) => {
  c.header('Cache-Control', 'no-store');
  return c.json({
    status: 'ok',
    uptime_seconds: Math.round(process.uptime()),
    brands_count: BRANDS.length,
    cache: cacheService.stats(),
    timestamp: new Date().toISOString(),
  });
});

app.get('/privacy', (c) => {
  c.header('Cache-Control', 'public, max-age=3600, s-maxage=86400');
  return c.html(renderPrivacyPolicyHtml());
});

// Mount identically at both /api/v1 (spec) and /v1 (Retrofit API_BASE_URL in build.gradle.kts).
app.route('/api/v1', apiRouter);
app.route('/v1', apiRouter);

app.notFound((c) => {
  return c.json(
    {
      status: false,
      error: `Route not found: ${c.req.method} ${c.req.path}`,
      data: null,
    },
    404,
  );
});

app.onError((err, c) => {
  if (err instanceof UpstreamError) {
    const httpStatus = (err.statusCode === 404 || err.statusCode === 429 || err.statusCode === 504
      ? err.statusCode
      : 502) as 404 | 429 | 502 | 504;
    return c.json(
      {
        status: false,
        error: err.message,
        data: null,
      },
      httpStatus,
    );
  }

  console.error('[TechCoreX-API] Unhandled error:', err);
  return c.json(
    {
      status: false,
      error: 'Internal server error',
      data: null,
    },
    500,
  );
});
