import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './tests',
  testMatch: '*.spec.ts',
  timeout: 30000,
  use: {
    baseURL: 'http://127.0.0.1:5055',
    headless: true,
  },
  webServer: {
    command: 'PORT=5055 PGLITE_MEMORY=1 SESSION_SECRET=pw-test-secret CLIENT_URL=http://127.0.0.1:5055 ADMIN_EMAIL=rasojujeshwanth@gmail.com ADMIN_PASSWORD=AdminPass123 NODE_ENV=production node dist/server/index.js',
    port: 5055,
    reuseExistingServer: false,
    timeout: 20000,
  },
});
