import type { IncomingMessage, ServerResponse } from 'http';
import { createApp } from '../server/index.js';
import { runMigrations } from '../server/database/migrate.js';
import { seedDatabase } from '../server/database/seed.js';

const app = createApp();
let initPromise: Promise<void> | null = null;

function ensureInitialized() {
  if (!initPromise) {
    initPromise = (async () => {
      await runMigrations();
      await seedDatabase();
    })().catch((err) => {
      initPromise = null;
      throw err;
    });
  }
  return initPromise;
}

export default async function handler(req: IncomingMessage, res: ServerResponse) {
  await ensureInitialized();
  return app(req as any, res as any);
}
