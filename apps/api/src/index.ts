import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import path from 'node:path';
import { initPgSchema } from './db/schema.js';
import { queryOne } from './db/pg.js';
import { getSupabaseStorageConfig } from './utils/supabaseStorage.js';
import { runSeed } from './db/seed.js';
import { authRouter } from './routes/auth.js';
import { publicRouter } from './routes/public.js';
import { adminRouter } from './routes/admin.js';
import { reportsRouter } from './routes/reports.js';

const PORT = Number(process.env.PORT || 4000);

export const app = express();

const allowedOrigins = new Set<string>(
  [
    process.env.PUBLIC_APP_URL || 'http://localhost:5173',
    process.env.ADMIN_APP_URL || 'http://localhost:5174',
    ...(process.env.ALLOWED_ORIGINS ? process.env.ALLOWED_ORIGINS.split(',').map((s) => s.trim()) : []),
  ].filter(Boolean)
);

app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));
app.use(
  cors({
    origin: (origin, cb) => {
      if (!origin) return cb(null, true);
      if (allowedOrigins.has(origin) || origin.endsWith('.vercel.app')) {
        return cb(null, true);
      }
      return cb(new Error(`Origin ${origin} not allowed by CORS`));
    },
    credentials: true,
  })
);
app.use(express.json({ limit: '10mb' }));

// Simple IP rate limiting on auth login endpoint
const loginAttempts = new Map<string, number[]>();
app.use('/api/auth/login', (req, res, next) => {
  if (req.method !== 'POST') return next();
  const ip = String(req.headers['x-forwarded-for'] || req.socket.remoteAddress || 'unknown');
  const now = Date.now();
  const recent = (loginAttempts.get(ip) || []).filter((t) => now - t < 10 * 60 * 1000);
  if (recent.length >= 25) {
    res.status(429).json({ ok: false, error: 'Too many login attempts. Please try again later.' });
    return;
  }
  recent.push(now);
  loginAttempts.set(ip, recent);
  next();
});

// Serve static local uploads only during local non-Vercel development
if (!process.env.VERCEL) {
  app.use('/uploads', express.static(path.resolve(process.cwd(), 'uploads')));
}

app.get('/api/health', async (_req, res) => {
  let dbConnected = false;
  try {
    const ping = await queryOne<{ ok: number }>(`SELECT 1 AS ok`);
    dbConnected = ping?.ok === 1;
  } catch {
    dbConnected = false;
  }
  const st = getSupabaseStorageConfig();
  res.status(dbConnected ? 200 : 503).json({
    ok: dbConnected,
    service: 'zentro-networks-2.0-api',
    runtime: process.env.VERCEL ? 'vercel-serverless' : 'node-server',
    database: dbConnected ? 'supabase-postgresql' : 'disconnected',
    storage: st.enabled ? `supabase-storage (${st.mediaBucket}, ${st.privateBucket})` : 'local-disk',
    timestamp: new Date().toISOString(),
  });
});

app.use('/api/auth', authRouter);
app.use('/api/public', publicRouter);
app.use('/api', publicRouter); // preserves POST /api/contact
app.use('/api/admin', adminRouter);
app.use('/api/admin/reports', reportsRouter);

let readyPromise: Promise<void> | null = null;

export function ensureReady(): Promise<void> {
  if (!readyPromise) {
    readyPromise = (async () => {
      await initPgSchema();
      await runSeed();
    })();
  }
  return readyPromise;
}

if (!process.env.VERCEL) {
  ensureReady()
    .then(() => {
      app.listen(PORT, () => {
        console.log(`[ZENTRO API] Running on http://localhost:${PORT} (PostgreSQL + Supabase Storage)`);
      });
    })
    .catch((err) => {
      console.error('[ZENTRO API] Failed to start:', err);
      process.exit(1);
    });
}
