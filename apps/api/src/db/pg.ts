import { Pool, type PoolClient } from 'pg';

let pool: Pool | null = null;

export function getPool(): Pool {
  if (pool) return pool;
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    throw new Error('DATABASE_URL environment variable is required for PostgreSQL connection.');
  }
  pool = new Pool({
    connectionString,
    ssl: connectionString.includes('localhost') || connectionString.includes('127.0.0.1')
      ? false
      : { rejectUnauthorized: false },
    max: Number(process.env.PG_POOL_MAX || (process.env.VERCEL ? 5 : 10)),
    idleTimeoutMillis: 20000,
    connectionTimeoutMillis: 15000,
  });
  return pool;
}

/**
 * Converts SQLite-style `?` positional placeholders into PostgreSQL `$1, $2, ...`
 * safely without touching `?` inside single-quoted string literals.
 */
export function toPgPlaceholders(sql: string): string {
  let out = '';
  let idx = 1;
  let inSingleQuote = false;
  for (let i = 0; i < sql.length; i++) {
    const ch = sql[i];
    if (ch === "'" && sql[i - 1] !== '\\') {
      inSingleQuote = !inSingleQuote;
      out += ch;
    } else if (ch === '?' && !inSingleQuote) {
      out += `$${idx++}`;
    } else {
      out += ch;
    }
  }
  return out;
}

export async function queryAll<T = any>(sql: string, params: any[] = []): Promise<T[]> {
  const res = await getPool().query(toPgPlaceholders(sql), params);
  return res.rows as T[];
}

export async function queryOne<T = any>(sql: string, params: any[] = []): Promise<T | null> {
  const res = await getPool().query(toPgPlaceholders(sql), params);
  return (res.rows[0] as T) || null;
}

export async function execute(sql: string, params: any[] = []): Promise<{ rowCount: number }> {
  const res = await getPool().query(toPgPlaceholders(sql), params);
  return { rowCount: res.rowCount || 0 };
}

export async function execRaw(sql: string): Promise<void> {
  await getPool().query(sql);
}

export async function withTransaction<T>(
  fn: (tx: {
    queryAll: <R = any>(sql: string, params?: any[]) => Promise<R[]>;
    queryOne: <R = any>(sql: string, params?: any[]) => Promise<R | null>;
    execute: (sql: string, params?: any[]) => Promise<{ rowCount: number }>;
  }) => Promise<T>
): Promise<T> {
  const client: PoolClient = await getPool().connect();
  try {
    await client.query('BEGIN');
    const tx = {
      queryAll: async <R = any>(sql: string, params: any[] = []) => {
        const res = await client.query(toPgPlaceholders(sql), params);
        return res.rows as R[];
      },
      queryOne: async <R = any>(sql: string, params: any[] = []) => {
        const res = await client.query(toPgPlaceholders(sql), params);
        return (res.rows[0] as R) || null;
      },
      execute: async (sql: string, params: any[] = []) => {
        const res = await client.query(toPgPlaceholders(sql), params);
        return { rowCount: res.rowCount || 0 };
      },
    };
    const result = await fn(tx);
    await client.query('COMMIT');
    return result;
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
}
