import fs from 'node:fs';
import path from 'node:path';
import { execRaw, queryAll, queryOne, execute, withTransaction } from './pg.js';

export { queryAll, queryOne, execute, execRaw, withTransaction };

let schemaInitialized = false;

export async function initPgSchema(): Promise<void> {
  if (schemaInitialized) return;
  // Fast check if core tables already exist
  const check = await queryOne<{ reg: string | null }>(`SELECT to_regclass('public.roles') AS reg`);
  if (!check?.reg) {
    const candidates = [
      path.resolve(process.cwd(), 'supabase/migrations/0002_zentro_pg_schema.sql'),
      path.resolve(process.cwd(), '../../supabase/migrations/0002_zentro_pg_schema.sql'),
    ];
    const schemaFile = candidates.find((p) => fs.existsSync(p));
    if (schemaFile) {
      await execRaw(fs.readFileSync(schemaFile, 'utf8'));
    }
  }
  schemaInitialized = true;
}
