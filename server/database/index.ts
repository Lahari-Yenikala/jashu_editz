import { drizzle as drizzlePg } from 'drizzle-orm/node-postgres';
import { drizzle as drizzlePglite } from 'drizzle-orm/pglite';
import { Pool } from 'pg';
import { PGlite } from '@electric-sql/pglite';
import fs from 'fs';
import os from 'os';
import path from 'path';
import { env } from '../config/env.js';
import * as schema from './schema.js';

let pool: Pool | null = null;
let pgliteClient: PGlite | null = null;

type PgDatabase = ReturnType<typeof drizzlePg<typeof schema>>;

function createDb(): PgDatabase {
  if (env.databaseUrl) {
    pool = new Pool({
      connectionString: env.databaseUrl,
      ssl: env.nodeEnv === 'production' ? { rejectUnauthorized: false } : undefined,
    });
    return drizzlePg(pool, { schema });
  }

  // Local development / test fallback using embedded PostgreSQL (PGlite)
  const defaultPgDir = process.env.VERCEL
    ? path.join(os.tmpdir(), 'jashu-pgdata')
    : path.resolve(process.cwd(), './tmp/pgdata');
  const dataDir =
    process.env.PGLITE_MEMORY === '1'
      ? undefined
      : defaultPgDir;
  if (dataDir) {
    fs.mkdirSync(dataDir, { recursive: true });
  }
  pgliteClient = new PGlite(dataDir);
  return drizzlePglite(pgliteClient, { schema }) as unknown as PgDatabase;
}

export const db = createDb();

export async function executeRawSql(sqlText: string): Promise<void> {
  if (pool) {
    await pool.query(sqlText);
  } else if (pgliteClient) {
    await pgliteClient.exec(sqlText);
  }
}

export async function closeDb(): Promise<void> {
  if (pool) {
    await pool.end();
  }
  if (pgliteClient) {
    await pgliteClient.close();
  }
}
