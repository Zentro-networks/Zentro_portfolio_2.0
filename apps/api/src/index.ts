import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import path from 'node:path';
import { getDb } from './db/schema.js';
import { runSeed } from './db/seed.js';
import { authRouter } from './routes/auth.js';
import { publicRouter } from './routes/public.js';
import { adminRouter } from './routes/admin.js';
import { reportsRouter } from './routes/reports.js';

const PORT = Number(process.env.PORT || 4000);

async function bootstrap() {
  getDb();
  await runSeed();

  const app = express();
  app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));
  app.use(
    cors({
      origin: [
        process.env.PUBLIC_APP_URL || 'http://localhost:5173',
        process.env.ADMIN_APP_URL || 'http://localhost:5174',
      ],
      credentials: true,
    })
  );
  app.use(express.json({ limit: '5mb' }));

  // Serve uploaded media & seed assets
  app.use('/uploads', express.static(path.resolve(process.cwd(), 'uploads')));

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, service: 'zentro-networks-2.0-api', timestamp: new Date().toISOString() });
  });

  app.use('/api/auth', authRouter);
  app.use('/api/public', publicRouter);
  app.use('/api', publicRouter); // preserves POST /api/contact
  app.use('/api/admin', adminRouter);
  app.use('/api/admin/reports', reportsRouter);

  app.listen(PORT, () => {
    console.log(`[ZENTRO API] Running on http://localhost:${PORT}`);
  });
}

bootstrap().catch((err) => {
  console.error('[ZENTRO API] Failed to start:', err);
  process.exit(1);
});
