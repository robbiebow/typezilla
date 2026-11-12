import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    env: { BCRYPT_ROUNDS: '1', NODE_ENV: 'test' },
    include: ['test/integration/**/*.test-int.ts', 'test/integration/**/*.test.ts'],
    setupFiles: ['test/setup/integration.ts'],
    // Boots the MySQL server once and passes its port to workers (see test/setup/global.ts).
    globalSetup: ['test/setup/global.ts'],
    pool: 'forks',
    // Parallel forks, one schema per worker on the shared server. Modules are shared
    // within a worker (isolate: false), so the MySQL/Prisma singletons survive across
    // that worker's test files — the invariant the serial suite relied on.
    isolate: false,
    maxWorkers: 4,
    minWorkers: 1,
    // First run may download a MySQL binary and boot the server.
    testTimeout: 30_000,
    hookTimeout: 600_000,
  },
});
