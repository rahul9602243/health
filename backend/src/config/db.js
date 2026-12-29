import pg from 'pg';
import { env } from './env.js';

const { Pool } = pg;

export const pool = new Pool({
  connectionString: env.databaseUrl || undefined,
  ssl: env.isProd && env.databaseUrl?.includes('sslmode=require')
    ? { rejectUnauthorized: false }
    : undefined,
  max: 15,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 8000,
});

pool.on('error', (err) => {
  console.error('[db] Unexpected pool error:', err.message);
});

export async function query(text, params) {
  return pool.query(text, params);
}

export async function checkDbHealth() {
  if (!env.databaseUrl) return { connected: false, mode: 'no_database_url' };
  const start = Date.now();
  await pool.query('SELECT 1');
  return { connected: true, latencyMs: Date.now() - start };
}
