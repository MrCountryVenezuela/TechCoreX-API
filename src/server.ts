import { serve } from '@hono/node-server';
import { app } from './createApp.js';

const port = Number.parseInt(process.env.PORT ?? '3000', 10);

serve(
  {
    fetch: app.fetch,
    port: Number.isFinite(port) ? port : 3000,
  },
  (info) => {
    console.log(`TechCoreX-API listening on http://localhost:${info.port}`);
    console.log('Routes mounted at /api/v1/* and /v1/*');
  },
);
