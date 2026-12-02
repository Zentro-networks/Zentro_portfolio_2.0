import type { IncomingMessage, ServerResponse } from 'node:http';
import { app, ensureReady } from '../src/index.js';

export default async function handler(req: IncomingMessage, res: ServerResponse) {
  await ensureReady();
  return app(req as any, res as any);
}
