import { handle } from '@hono/node-server/vercel';
import { app } from './createApp.js';

export default handle(app);
