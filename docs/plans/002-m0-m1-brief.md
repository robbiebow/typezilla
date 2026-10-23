# M0–M1 Implementation Brief

Input for planning Milestones 0–1 of the Bugzilla TypeScript rebuild. Read together with `001-bugzilla-ts-rebuild.md`.

## Verified environment constraints

- **No Docker.** Integration tests must use the `mysql-memory-server` npm package for real MySQL 8 (start/stop managed by test setup hooks). Ship `docker-compose.yml` (mysql 8, mailpit, server, web services) for deployment parity only — no test may depend on it. The project plan's M0 task 2 ("docker-compose boots MySQL") is adapted accordingly: the health/integration tests boot MySQL via `mysql-memory-server`.
- **No global pnpm.** Use `corepack pnpm ...` (corepack 0.36.0, pnpm 12.15.0). Node v22.23.3.
- **No MySQL installed locally.** All MySQL usage in tests goes through `mysql-memory-server`.

## Required plan contents

An ordered TDD task list the tester and builder agents execute verbatim. For each task: the failing test (exact file path + behavior) and the minimal implementation (exact file paths + what changes).

1. **Monorepo scaffolding** — corepack pnpm workspaces: `apps/server`, `apps/web` (placeholder only), `packages/shared`; tsconfig; Vitest unit + integration configs; commands run via `corepack pnpm`.
2. **Fastify app shell** — `GET /health`.
3. **Prisma schema + migrations** for the M1 entities: `Classification`, `Product`, `Component`, `ComponentCc`, `Version`, `Milestone`, `Bug`, `BugComment`, `BugActivity`.
4. **Seed script** for the product taxonomy.
5. **Repositories** —
   - Bug creation validation: product/component/version required and must exist.
   - Comment thread ordering and pagination.
   - `BugActivity` audit rows on every bug field change (who/when/field/old/new).
6. **Zod schemas** in `packages/shared`.

Also specify:

- `DATABASE_URL` env var convention for MySQL.
- Exact `corepack pnpm` commands for each suite (unit, integration, all).
- How integration tests start `mysql-memory-server` and roll back per test (transaction rollback or truncation).
- Test helper locations (e.g., `apps/server/test/helpers/`).

## Hard constraints

- MySQL only. Minimal implementation per test. Zod for validation schemas in `packages/shared`.
- The tester agent writes only tests and scaffolding (no implementation). The builder agent implements only what the tests demand.
