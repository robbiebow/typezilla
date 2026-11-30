import { dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vitest/config';

// Performance benchmark configuration (pv3 M8 task 115). Same MySQL harness as
// the integration suite, but a much longer timeout because the benchmark seeds
// 100k bugs before measuring.
const root = dirname(fileURLToPath(import.meta.url));

export default defineConfig({
  root,
  test: {
    env: { BCRYPT_ROUNDS: '1', NODE_ENV: 'test', TZ: 'UTC' },
    include: ['test/perf/**/*.test-int.ts'],
    setupFiles: ['test/setup/perf.ts'],
    globalSetup: ['test/setup/global.ts'],
    pool: 'forks',
    isolate: false,
    maxWorkers: 1,
    minWorkers: 1,
    testTimeout: 30 * 60_000,
    hookTimeout: 30 * 60_000,
    // The benchmark prints a single result table; keep it readable.
    silent: false,
  },
});
