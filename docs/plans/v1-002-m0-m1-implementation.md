# M0–M1 Implementation Plan — Foundation and Core Data Model

Assembled from the planner agent's output. Input brief: `002-m0-m1-brief.md`. Parent plan: `001-typezilla-rebuild.md`.

## Goal

Stand up the typezilla pnpm monorepo with CI-runnable tests, a Fastify app shell with `/health`, and a migrated MySQL (via `mysql-memory-server`) core data model covering the product taxonomy, bugs, comments, and the `BugActivity` audit trail — every task test-first.

## Scope

**In scope (M0):**

- Monorepo scaffolding (`apps/server`, `apps/web` placeholder, `packages/shared`) with corepack pnpm workspaces
- Vitest unit + integration configurations and root scripts
- Fastify app shell with `GET /health`
- Prisma setup and initial migration for the M1 entities
- `docker-compose.yml` shipped for deployment parity only — **no test depends on it**
- Integration-test MySQL lifecycle via `mysql-memory-server` (start once, truncate per test)

**In scope (M1):**

- Zod schemas in `packages/shared` for the product taxonomy, bug create/update, and comments
- Seed script for the product taxonomy
- Repositories: bug creation validation (product/component/version must exist and belong together), comment thread ordering + pagination, `BugActivity` audit rows on every bug field change

**Out of scope:** user accounts, groups, permissions (M2–M3), workflow transition rules beyond status/resolution columns (M4), REST API surface beyond `/health` (M8), any real web UI (M9; `apps/web` is a placeholder page only), Docker-based testing.

## Test strategy

**Framework:** Vitest for all levels. Playwright/E2E and property-based tests are not part of M0–M1.

**Suite configuration:**

| Suite       | Config                                                                | Include                            | Execution                                                                                                            |
| ----------- | --------------------------------------------------------------------- | ---------------------------------- | -------------------------------------------------------------------------------------------------------------------- |
| Unit        | `vitest.config.ts` (root, projects: `packages/shared`, `apps/server`) | `src/**/*.test.ts`, `test/unit/**` | parallel, in-memory, no DB                                                                                           |
| Integration | `apps/server/vitest.config.integration.ts`                            | `test/integration/**/*.test.ts`    | single fork (`singleFork: true`, `isolate: false`) so the MySQL singleton and module state persist across test files |

**`DATABASE_URL` convention:** `mysql://USER:PASSWORD@HOST:PORT/DATABASE`.

- Dev (docker-compose parity): `mysql://bugzilla:bugzilla@localhost:3306/bugzilla`, set in `.env`.
- Integration tests: constructed by the helper as `mysql://root@127.0.0.1:<port>/bugzilla_test` from `mysql-memory-server` connection info; set as `process.env.DATABASE_URL` before Prisma is instantiated. Tests never read `.env`.

**Integration setup (`apps/server/test/setup/integration.ts`):**

1. `startMysqlOnce()` (in `apps/server/test/helpers/db.ts`) starts `mysql-memory-server` behind a module-level promise — one instance for the whole run.
2. It creates the `bugzilla_test` database, builds `DATABASE_URL`, and sets `process.env.DATABASE_URL`.
3. It runs `corepack pnpm exec prisma generate` and `corepack pnpm exec prisma migrate deploy` once (cwd `apps/server`) so the test database is migrated — never `db push`.
4. `afterAll` in the setup file disconnects Prisma and stops the MySQL server at end of run.

**Per-test rollback:** each test file's `beforeEach` truncates all application tables in FK-safe order (leaving `_prisma_migrations`), so tests start from a clean database and can run in any order within the single fork.

**Commands:** `corepack pnpm test` (unit), `corepack pnpm test:integration`, `corepack pnpm seed`.

## Ordered TDD tasks

1. **Test:** `packages/shared/test/smoke.spec.ts` — `import { VERSION } from '@typezilla/shared'` resolves and returns a string.
   **Implement:** root `package.json` + `pnpm-workspace.yaml` (apps/server, apps/web, packages/shared), `tsconfig.base.json`, `packages/shared/{package.json, src/index.ts}` (export `VERSION`), root Vitest unit config, `corepack pnpm test` script.

2. **Test:** `apps/server/test/unit/health.test.ts` — `fastify.inject({method:'GET', url:'/health'})` returns 200 with `{"status":"ok"}`.
   **Implement:** `apps/server/src/app.ts` (`buildApp()`), `src/routes/health.ts`, `src/server.ts` (listen), server package.json/tsconfig wired into workspace.

3. **Test:** `apps/server/test/integration/schema.test-int.ts` — after setup runs `prisma migrate deploy` against empty `mysql-memory-server` DB, `prisma.classification.create({data:{name:'X'}})` persists and `product.create({data:{name:'P', classificationId}})` persists.
   **Implement:** `apps/server/prisma/schema.prisma` (mysql datasource, `Classification`, `Product` models), migration `taxonomy_base`; `apps/server/src/db.ts` (PrismaClient singleton); `apps/server/test/helpers/db.ts` (mysql-memory-server start → `DATABASE_URL=mysql://root@127.0.0.1:port/bugzilla_test` → migrate deploy → per-test truncation in `beforeEach`); integration vitest config (`singleFork: true`); `corepack pnpm test:integration` script.

4. **Test:** `schema.test-int.ts` — `component.create({data:{name:'C', productId, defaultAssignee:'a@x.io'}})` persists and a `componentCc` row links component→email.
   **Implement:** add `Component`, `ComponentCc` models to `schema.prisma`, migration `component_cc`.

5. **Test:** `schema.test-int.ts` — `version.create` and `milestone.create` persist linked to product; duplicate version name within same product violates unique constraint.
   **Implement:** add `Version`, `Milestone` models with `@@unique([productId, name])`, migration `version_milestone`.

6. **Test:** `schema.test-int.ts` — `bug.create({data:{productId, componentId, versionId, summary:'s', status:'UNCONFIRMED', reporterEmail:'r@x.io'}})` persists with defaults (`severity:'normal'`, `priority:'P3'`, `resolution:null`).
   **Implement:** add `Bug` model (required FKs to product/component/version, status/resolution/severity/priority/hardware/os fields), migration `bug_base`.

7. **Test:** `schema.test-int.ts` — `bugComment.create` persists with `isPrivate` defaulting to `false` and auto-increment numeric `id`.
   **Implement:** add `BugComment` model (bug FK, author email, text, isPrivate, createdAt), migration `bug_comment`.

8. **Test:** `schema.test-int.ts` — `bugActivity.create({data:{bugId, actorEmail:'u@x.io', field:'summary', oldValue:'a', newValue:'b'}})` persists with non-null `createdAt`.
   **Implement:** add `BugActivity` model (bug FK, actorEmail, field, oldValue, newValue, createdAt), migration `bug_activity`.

9. **Test:** `apps/server/test/integration/seed.test-int.ts` — running `runSeed()` creates classification `Unclassified`, product `TestProduct`, component `TestComponent` (defaultAssignee set), and version `unspecified`.
   **Implement:** `apps/server/src/db/seed.ts` (`runSeed()` idempotent upserts), `corepack pnpm seed` script calling it.

10. **Test:** `packages/shared/test/schemas/createBug.test.ts` — `createBugSchema.safeParse` rejects missing summary/productId/componentId/versionId, accepts a valid payload, coerces optional fields to defaults.
    **Implement:** `packages/shared/src/schemas/bug.ts` (`createBugSchema`), re-export from `packages/shared/src/index.ts`.

11. **Test:** `packages/shared/test/schemas/comments.test.ts` — `listCommentsQuerySchema.safeParse` rejects non-integer/negative/oversized `limit` and `offset`, defaults `limit=50, offset=0`.
    **Implement:** `packages/shared/src/schemas/comment.ts` (`listCommentsQuerySchema`), re-export from index.

12. **Test:** `apps/server/test/integration/bugRepository.test-int.ts` — `createBug({productId: 999999, ...})` rejects with `InvalidReferenceError('product not found')`.
    **Implement:** `apps/server/src/repositories/bugRepository.ts` — `createBug` runs `createBugSchema.parse` then checks product existence before insert.

13. **Test:** `bugRepository.test-int.ts` — `createBug` with a component not belonging to the given product rejects with `InvalidReferenceError('component not found')`.
    **Implement:** extend `createBug` validation to check component exists **and** `component.productId === productId`.

14. **Test:** `bugRepository.test-int.ts` — `createBug` with a version not belonging to the product rejects with `InvalidReferenceError('version not found')`.
    **Implement:** extend `createBug` validation to check version exists **and** `version.productId === productId`.

15. **Test:** `bugRepository.test-int.ts` — `createBug` with valid data persists the bug (status `UNCONFIRMED`) and writes the description as comment #1 (`isPrivate: false`).
    **Implement:** extend `createBug` to use `$transaction` inserting `Bug` + first `BugComment` from `description` (add `description` to `createBugSchema`).

16. **Test:** `apps/server/test/integration/commentRepository.test-int.ts` — inserting 3 comments on one bug and 1 on another, `listComments(bugId)` returns the 3 in insertion order (ascending id) and not the other bug's.
    **Implement:** `apps/server/src/repositories/commentRepository.ts` — `listComments(bugId, query)` ordering by `id asc`.

17. **Test:** `commentRepository.test-int.ts` — with 5 comments, `listComments(bugId, {limit:2, offset:2})` returns comments 3–4 and `total: 5`.
    **Implement:** extend `listComments` with validated `limit`/`offset` (`listCommentsQuerySchema`) + `count` in one transaction.

18. **Test:** `bugRepository.test-int.ts` — `updateBug(id, {summary}, actorEmail)` writes a `BugActivity` row with `field:'summary'`, `oldValue` = prior value, `newValue` = new value, `actorEmail`, and `createdAt` ≈ now.
    **Implement:** extend `bugRepository.ts` with `updateBug` that reads current row, diffs, writes `BugActivity` per changed field in a `$transaction`, then updates the bug.

19. **Test:** `bugRepository.test-int.ts` — updating two fields at once writes exactly two `BugActivity` rows; updating with the same value writes none.
    **Implement:** refine `updateBug` diff to emit one row per actually-changed field and skip unchanged fields.

20. **Test:** `bugRepository.test-int.ts` — `listActivity(bugId)` returns audit rows for that bug ordered oldest→newest with who/when/field/old/new populated.
    **Implement:** add `listActivity(bugId)` to `bugRepository.ts` (order by `id asc`).

21. **Test:** `apps/server/test/integration/full-suite.test-int.ts` — after `runSeed()`, `createBug` + `listComments` + `updateBug` + `listActivity` compose end-to-end against the migrated, seeded schema (gate test for milestone completion).
    **Implement:** no new code — fix any wiring gaps this exposes (export paths, schema defaults, transaction boundaries).

## Hard constraints

- MySQL only. Minimal implementation per test. Zod for validation schemas in `packages/shared`.
- Every command via `corepack pnpm`. Never weaken, skip, or delete a test to make it pass.
- Each milestone ends with the full suite green.
