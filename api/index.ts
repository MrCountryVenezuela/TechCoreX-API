import { handle } from 'hono/vercel';
import { app } from '../src/app.js';

export const config = {
  runtime: 'nodejs',
};

const handler = handle(app);

export const GET = handler;
export const HEAD = handler;
export const OPTIONS = handler;
export default handler;
