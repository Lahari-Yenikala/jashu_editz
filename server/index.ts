import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import path from 'path';
import fs from 'fs';
import { pathToFileURL } from 'url';
import { env } from './config/env.js';
import { runMigrations } from './database/migrate.js';
import { seedDatabase } from './database/seed.js';
import { errorHandler } from './middleware/security.js';
import authRoutes from './routes/auth.js';
import projectRoutes from './routes/projects.js';
import mediaRoutes from './routes/media.js';
import aiRoutes from './routes/ai.js';
import exportRoutes from './routes/export.js';
import pricingRoutes from './routes/pricing.js';
import contactRoutes from './routes/contact.js';
import userRoutes from './routes/user.js';
import adminRoutes from './routes/admin.js';
import orderRoutes from './routes/orders.js';
import showcaseRoutes from './routes/showcase.js';

export function createApp() {
  const app = express();
  app.set('trust proxy', 1);

  app.use(
    helmet({
      contentSecurityPolicy: false,
      crossOriginEmbedderPolicy: false,
    })
  );

  app.use(
    cors({
      origin: process.env.VERCEL ? true : env.clientUrl,
      credentials: true,
    })
  );

  app.use(cookieParser());
  app.use(express.json({ limit: '10mb' }));
  app.use(express.urlencoded({ extended: true }));

  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok', brand: 'jashu__editz' });
  });

  app.use('/api/auth', authRoutes);
  app.use('/api/projects', projectRoutes);
  app.use('/api/media', mediaRoutes);
  app.use('/api/ai', aiRoutes);
  app.use('/api/export', exportRoutes);
  app.use('/api/pricing', pricingRoutes);
  app.use('/api/contact', contactRoutes);
  app.use('/api/user', userRoutes);
  app.use('/api/admin', adminRoutes);
  app.use('/api/orders', orderRoutes);
  app.use('/api/showcase', showcaseRoutes);

  // Serve built client in production
  const clientDist = path.resolve(process.cwd(), 'dist/client');
  if (fs.existsSync(clientDist)) {
    app.use(express.static(clientDist));
    app.get('*', (req, res, next) => {
      if (req.path.startsWith('/api')) return next();
      res.sendFile(path.join(clientDist, 'index.html'));
    });
  }

  app.use(errorHandler);
  return app;
}

async function startServer() {
  await runMigrations();
  await seedDatabase();

  const app = createApp();
  app.listen(env.port, () => {
    console.log(`[jashu__editz] Server listening on http://localhost:${env.port}`);
  });
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  startServer().catch((err) => {
    console.error('[jashu__editz] Failed to start server:', err);
    process.exit(1);
  });
}
