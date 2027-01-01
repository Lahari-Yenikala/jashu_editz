import fs from 'fs';
import path from 'path';
import { executeRawSql, closeDb } from './index.js';

export async function runMigrations() {
  const migrationsDir = path.resolve(process.cwd(), 'migrations');
  if (!fs.existsSync(migrationsDir)) {
    throw new Error(`Migrations directory not found: ${migrationsDir}`);
  }
  const files = fs
    .readdirSync(migrationsDir)
    .filter((f) => f.endsWith('.sql'))
    .sort();

  for (const file of files) {
    const sqlText = fs.readFileSync(path.join(migrationsDir, file), 'utf-8');
    await executeRawSql(sqlText);
    console.log(`[migrate] Applied ${file}`);
  }
}

if (import.meta.url === `file://${process.argv[1]}`) {
  runMigrations()
    .then(async () => {
      await closeDb();
      process.exit(0);
    })
    .catch(async (err) => {
      console.error('[migrate] Failed:', err);
      await closeDb();
      process.exit(1);
    });
}
