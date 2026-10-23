import { defineConfig } from '@playwright/test';

const WEB_PORT = 3100;

export default defineConfig({
  testDir: 'e2e',
  globalSetup: './e2e/globalSetup.ts',
  globalTeardown: './e2e/globalTeardown.ts',
  fullyParallel: false,
  workers: 1,
  reporter: 'list',
  use: { baseURL: `http://localhost:${WEB_PORT}` },
  // globalSetup starts apps/server on 3001 (needs the in-memory DB URL), so only next dev is managed here.
  webServer: {
    command: `corepack pnpm exec next dev -p ${WEB_PORT}`,
    port: WEB_PORT, // a TCP check: stub pages return 404
    reuseExistingServer: false,
    timeout: 120_000,
    env: { API_URL: 'http://localhost:3001', AUTH_SECRET: 'e2e-secret' },
  },
});
