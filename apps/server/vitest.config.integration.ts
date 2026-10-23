import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    env: { BCRYPT_ROUNDS: '1', NODE_ENV: 'test' },
    include: ['test/integration/**/*.test-int.ts', 'test/integration/**/*.test.ts'],
    setupFiles: ['test/setup/integration.ts'],
    pool: 'forks',
    fileParallelism: false,
    // One fork, no module isolation: the MySQL singleton must survive across test files.
    isolate: false,
    maxWorkers: 1,
    // First run may download a MySQL binary and boot the server.
    testTimeout: 30_000,
    hookTimeout: 600_000,
  },
});
