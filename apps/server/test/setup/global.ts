import { createDB } from 'mysql-memory-server';
import { applyDurabilityTuning, runPrisma } from '../helpers/mysqlServer';

type GlobalSetupContext = {
  provide: (key: 'mysqlPort' | 'mysqlUser', value: number | string) => void;
};

/**
 * pv1-016: boots the shared MySQL server once per integration run and hands its
 * port to the fork workers via provide/inject. `prisma generate` also runs here,
 * once per run (never per worker). Each worker creates and migrates its own
 * schema (test/helpers/db.ts); the server is stopped in the teardown below.
 */
export default async function globalSetup({ provide }: GlobalSetupContext) {
  // Once per integration run, never per worker (pv1-016 risk 3).
  runPrisma('corepack pnpm exec prisma generate');

  const db = await createDB({ dbName: 'bugzilla_test' });
  await applyDurabilityTuning(db.port, db.username);

  provide('mysqlPort', db.port);
  provide('mysqlUser', db.username);

  return async () => {
    await db.stop();
  };
}
