import { dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { configDefaults, defineConfig } from 'vitest/config';

// Pinned to this file's directory so focused runs work from any cwd (repo root
// included): vitest resolves include/globalSetup/setupFiles relative to root,
// which otherwise defaults to the process cwd.
const root = dirname(fileURLToPath(import.meta.url));

export default defineConfig({
  root,
  test: {
    // The Bugzilla 5.2 reference (docker-compose.bz52.yml) runs with TZ=UTC; the
    // contract fixtures are grounded in it, so the replay is pinned to UTC too.
    env: { BCRYPT_ROUNDS: '1', NODE_ENV: 'test', TZ: 'UTC' },
    // Future-milestone parity specifications are an explicit suite: they stay
    // red until their owning milestone without blocking earlier green gates.
    // Run them with TYPEZILLA_PARITY_SPECS=1 (pnpm test:contract/test:fidelity).
    include: [
      'test/integration/**/*.test-int.ts',
      'test/integration/**/*.test.ts',
      ...(process.env.TYPEZILLA_PARITY_SPECS === '1'
        ? ['test/contract/**/*.test-int.ts', 'test/fidelity/**/*.test-int.ts']
        : []),
    ],
    exclude: [
      ...configDefaults.exclude,
      ...(process.env.TYPEZILLA_REAL_CLIENTS === '1'
        ? []
        : ['test/contract/clients/realClients.contract.test-int.ts']),
    ],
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
