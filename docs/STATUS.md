# Typezilla status

One-glance project state. Update at every wave and milestone gate.

## Where we are

Post-v1 M4 (reports and whining) is **done** — gate passed 2026-11-11. Next up: M5 (voting) is optional and not started; the parallel-integration-suite follow-up (pv1-016) is queued.

## Milestones

| Milestone | Scope | Status | Gate counts (unit / integration / e2e) |
|---|---|---|---|
| v1 M0–M14 | Core bug tracker, REST parity, web UI | Done | 342 / 507 / 11 |
| pv1 M1 | Bugzilla parity fields, audit completeness | Done | (see v1-002, pv1-011 briefs) |
| pv1 M2 | Bugzilla 5 importer | Done | (see pv1-012 brief) |
| pv1 M3 | Custom fields | Done | 843 / 1050 / 24 |
| pv1 M4 | CSV export, reports, whining | Done | 935 / 1147 / 25 |
| pv1 M5 | Voting | Optional, not started | — |

## Current suite state (2026-11-11, M4 gate)

- `corepack pnpm test` — 935 passed, 0 failed
- `corepack pnpm test:integration` — 1147 passed, 0 failed (~10.3 min, 4 parallel workers; see pv1-016)
- `corepack pnpm e2e` — 25 passed, 0 failed
- `corepack pnpm typecheck` — clean

## How to run the gates

```sh
corepack pnpm test           # unit (fast)
corepack pnpm typecheck      # tsc --noEmit, all packages
corepack pnpm test:integration# real MySQL via mysql-memory-server
corepack pnpm e2e            # Playwright, boots both apps + temp DB
```

Inside a wave, run only the test files a task touches (`corepack pnpm vitest run <paths>`); full suites run at wave and milestone gates.

## Plan index

- `v1-001` … `v1-010` — the original rebuild (M0–M14).
- `pv1-011` — post-v1 plan: M1–M5 overview.
- `pv1-012` / `pv1-013` / `pv1-014` — M2 importer, M3 custom fields, M4 reports and whining (with outcome notes).
- `ops-015` — harness and hygiene program this work ran under.
- `pv1-016` — parallel integration suite (queued).

## Conventions worth knowing

- Hand-written SQL migrations; never `db push`.
- Zod schemas and pure logic live in `packages/shared`; permission checks live in repositories, not routes.
- Error envelope `{ error, code, message }` on every REST route.
- Tests are the specification: red first, never weakened to pass.
