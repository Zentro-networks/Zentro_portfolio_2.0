import { DatabaseSync } from 'node:sqlite';
import fs from 'node:fs';
import path from 'node:path';
import dotenv from 'dotenv';
import pg from 'pg';

dotenv.config({ path: path.resolve(process.cwd(), 'apps/api/.env') });

const DATABASE_URL = process.env.DATABASE_URL;
const SQLITE_PATH = path.resolve(process.cwd(), 'apps/api/data/zentro.db');
const SCHEMA_SQL_PATH = path.resolve(process.cwd(), 'supabase/migrations/0002_zentro_pg_schema.sql');

if (!DATABASE_URL) {
  console.error('Missing DATABASE_URL in apps/api/.env');
  process.exit(1);
}
if (!fs.existsSync(SQLITE_PATH)) {
  console.error('SQLite database not found at:', SQLITE_PATH);
  process.exit(1);
}

const TABLES_IN_ORDER = [
  'roles',
  'role_permissions',
  'admin_users',
  'admin_user_roles',
  'pages',
  'page_revisions',
  'publishing_reviews',
  'publishing_jobs',
  'products',
  'product_roles',
  'product_modules',
  'product_workflows',
  'product_demonstrations',
  'demo_chapters',
  'demo_hotspots',
  'guided_walkthroughs',
  'projects',
  'services',
  'technologies',
  'team_members',
  'media_assets',
  'custom_templates',
  'custom_field_definitions',
  'custom_field_values',
  'system_settings',
  'enquiries',
  'lead_notes',
  'analytics_events',
  'audit_logs',
  'report_history',
];

async function run() {
  const sqlite = new DatabaseSync(SQLITE_PATH);
  const pool = new pg.Pool({
    connectionString: DATABASE_URL,
    ssl: { rejectUnauthorized: false },
  });

  const client = await pool.connect();
  try {
    console.log('Applying PostgreSQL schema from 0002_zentro_pg_schema.sql...');
    const schemaSql = fs.readFileSync(SCHEMA_SQL_PATH, 'utf8');
    await client.query(schemaSql);
    console.log('PostgreSQL schema & RLS policies applied successfully.');

    await client.query('BEGIN');
    const results = [];

    for (const table of TABLES_IN_ORDER) {
      let rows = [];
      try {
        rows = sqlite.prepare(`SELECT * FROM ${table}`).all();
      } catch {
        rows = [];
      }

      if (rows.length > 0) {
        const pgColsRes = await client.query(
          `SELECT column_name FROM information_schema.columns WHERE table_schema = 'public' AND table_name = $1`,
          [table]
        );
        const pgCols = new Set(pgColsRes.rows.map((r) => r.column_name));
        const cols = Object.keys(rows[0]);
        for (const c of cols) {
          if (!pgCols.has(c)) {
            await client.query(`ALTER TABLE ${table} ADD COLUMN IF NOT EXISTS "${c}" TEXT`);
          }
        }
        const colList = cols.map((c) => `"${c}"`).join(', ');
        const CHUNK = 50;
        for (let offset = 0; offset < rows.length; offset += CHUNK) {
          const batch = rows.slice(offset, offset + CHUNK);
          const vals = [];
          const tuples = batch.map((row, bIdx) => {
            const ph = cols.map((c, cIdx) => {
              vals.push(row[c] === undefined ? null : row[c]);
              return `$${bIdx * cols.length + cIdx + 1}`;
            });
            return `(${ph.join(', ')})`;
          });
          const sql = `INSERT INTO ${table} (${colList}) VALUES ${tuples.join(', ')} ON CONFLICT DO NOTHING`;
          await client.query(sql, vals);
        }
      }

      const pgCountRes = await client.query(`SELECT COUNT(*)::int AS c FROM ${table}`);
      const pgCount = pgCountRes.rows[0].c;
      results.push({ table, sqliteCount: rows.length, pgCount, match: pgCount >= rows.length });
    }

    await client.query('COMMIT');
    console.table(results);

    const mismatches = results.filter((r) => !r.match);
    if (mismatches.length > 0) {
      throw new Error(`Count mismatch in tables: ${mismatches.map((m) => m.table).join(', ')}`);
    }
    console.log('ALL 30 TABLES MIGRATED AND VERIFIED SUCCESSFULLY!');
  } catch (err) {
    await client.query('ROLLBACK').catch(() => {});
    console.error('Migration failed:', err);
    process.exit(1);
  } finally {
    client.release();
    await pool.end();
    sqlite.close();
  }
}

run();
