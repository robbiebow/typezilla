# pv1-016 — Parallel integration suite

**Status:** Approved brief. **Size:** Medium. **Baseline:** 1142 integration tests, ~18 min serial, 4 CPU cores.

## Goal

Cut the integration suite from ~18 minutes to under 5 by running test files in parallel fork workers, each against its own schema on one shared MySQL server, without changing any test's semantics.

## Current shape (what constrains us)

- `apps/server/vitest.config.integration.ts`: `pool: 'forks'`, `isolate: false`, `fileParallelism: false`, `maxWorkers: 1`. One fork total, one `bugzilla_test` schema, `truncateAll()` before every test (setup file re-runs per file).
- `test/helpers/db.ts`: `startMysqlOnce()` boots `mysql-memory-server`, creates `bugzilla_test`, sets `DATABASE_URL`, runs `prisma generate` + `prisma migrate deploy`, applies durability tuning; module-level singleton per process.
- Migration tests (`migration22-custom-fields`, `importMapMigration`, and any replay-pattern test) already manage their own scratch databases on the shared server (`DROP/CREATE DATABASE migration22_scratch`), but share the one server via `startMysqlOnce()`.
- `truncateAll()` resets every application table in the schema named by `DATABASE_URL`.

## Design

1. **One server, many schemas.** A `globalSetup` boots the MySQL server once and passes its port to workers via `provide()`/`inject()`. Workers no longer boot their own server.
2. **One schema per worker.** Each worker computes a schema name from `VITEST_POOL_ID` (fall back to `worker-N` by index), creates it, runs `migrate deploy` on it once, and sets `DATABASE_URL` to it. `startMysqlOnce` becomes `startMysqlOnceForWorker`; `truncateAll` truncates only the worker's schema (it already uses `DATABASE_URL`'s database — verify).
3. **Migration tests keep scratch schemas**, but they must derive their scratch DB name per worker (e.g. `migration22_scratch_<worker>`) so two workers replaying migrations never collide on `DROP DATABASE`.
4. **Config:** remove `fileParallelism: false`; `maxWorkers: 4` (or `'100%'`), `minWorkers: 1`. Keep `isolate: false` within a worker (the shared-module-singleton invariant that exists today).
5. **Worker-count safety:** if the number of workers exceeds the number of prepared schemas, a worker creates its own schema on demand (creation is idempotent).

## Test strategy (TDD)

1. Test (unit, helpers): two distinct worker ids resolve to distinct schema names; the same id resolves to the same name (idempotence).
2. Test (unit, helpers): `truncateAll` only touches the database named in `DATABASE_URL` (already true — pin it with a test if not pinned).
3. Test (integration): running two test files concurrently in CI-style invocation yields green and each file's inserted rows are invisible to the other (write a pair of tiny canary test files that insert and assert counts; run the suite twice, once canaries only, to prove isolation; delete or gate the canaries after).
4. Gate: three consecutive full `corepack pnpm test:integration` runs, all 1142+ green, no flake. Record the durations.

## Risks

1. **Hidden cross-file coupling** — any test relying on rows another file left. Mitigation: the canaries plus three consecutive full runs; investigate any failure before weakening isolation.
2. **`isolate: false` + module singletons** — each worker process must own its Prisma client and `DATABASE_URL` before the client instantiates (the existing lazy-import pattern in `src/db.ts` already handles this; verify per worker).
3. **Prisma client generation** — `prisma generate` must stay in `globalSetup` (once), not per worker.
4. **Memory** — 4 workers against one `mysql-memory-server` instance; watch RSS during the gate runs.
5. **CPU contention** — `maxWorkers: 4` on a 4-core machine leaves no headroom for the mysql process; if durations regress, try 3.

## Out of scope

- Parallelizing the e2e suite (Playwright already parallelizes).
- Sharding across machines.
- Speeding up `truncateAll` itself beyond schema isolation.

## Outcome (2026-11-11)

Implemented per the design. Gate: three consecutive full runs, 1147 passed, 0 failed each; ~10.3 min per run (baseline 18.7 min serial). The under-5-minute target was not met and is not reachable within this brief's scope: the critical path is the migration-replay tests, which hand-apply all 24 migrations per test (~300+s per file) — worker count does not help them. A follow-up could cache a migrated snapshot per replay test.

Deviations from the brief, both accepted:

- The `bz5_source` fixture DB uses per-worker names for all consumers except `bugzillaFixture.test-int.ts`, which keeps the literal name its contract pins (detected via `expect.getState().testPath`). Cleaner follow-up: parameterize those five assertions and drop the special case.
- `VITEST_POOL_ID` is confirmed present in vitest 5.0.5 fork workers; the fallback chain is `VITEST_POOL_ID → VITEST_WORKER_ID → '1'`.
