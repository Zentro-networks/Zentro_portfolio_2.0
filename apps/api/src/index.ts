import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import path from 'node:path';
import { getDb, getDbPath } from './db/schema.js';
import { restoreDbFromCloud, persistDbToCloud, getSupabaseConfig } from './db/cloudSync.js';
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

// Serve uploaded media locally or from /tmp fallback
const staticUploads = process.env.VERCEL ? '/tmp/zentro-uploads' : path.resolve(process.cwd(), 'uploads');
app.use('/uploads', express.static(staticUploads));

// Write-through cloud persistence for mutating requests on Vercel serverless
app.use((req, res, next) => {
  if (process.env.VERCEL && getSupabaseConfig().enabled && ['POST', 'PUT', 'PATCH', 'DELETE'].includes(req.method)) {
    res.on('finish', () => {
      if (res.statusCode < 400) {
        persistDbToCloud(getDbPath()).catch(() => {});
      }
    });
  }
  next();
});

app.get('/api/health', (_req, res) => {
  res.json({
    ok: true,
    service: 'zentro-networks-2.0-api',
    runtime: process.env.VERCEL ? 'vercel-serverless' : 'node-server',
    cloudPersistence: getSupabaseConfig().enabled ? 'supabase-storage-sync' : 'local-sqlite',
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
      if (process.env.VERCEL && getSupabaseConfig().enabled) {
        await restoreDbFromCloud(getDbPath());
      }
      getDb();
      await runSeed();
    })();
  }
  return readyPromise;
}

if (!process.env.VERCEL) {
  ensureReady()
    .then(() => {
      app.listen(PORT, () => {
        console.log(`[ZENTRO API] Running on http://localhost:${PORT}`);
      });
    })
    .catch((err) => {
      console.error('[ZENTRO API] Failed to start:', err);
      process.exit(1);
    });
}
