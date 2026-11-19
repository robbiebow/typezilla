# Typezilla status

One-glance project state. Update at every wave and milestone gate.

## Where we are

Post-v1 M5 (voting) and pv2 (`pv2-018`) are **done**, approved, and committed with all gates green. The repository is ready for the next milestone; non-blocking follow-ups are listed below.

## Milestones

| Milestone | Scope | Status | Gate counts (unit / integration / e2e) |
|---|---|---|---|
| v1 M0–M14 | Core bug tracker, REST parity, web UI | Done | 342 / 507 / 11 |
| pv1 M1 | Bugzilla parity fields, audit completeness | Done | (see v1-002, pv1-011 briefs) |
| pv1 M2 | Bugzilla 5 importer | Done | (see pv1-012 brief) |
| pv1 M3 | Custom fields | Done | 843 / 1050 / 24 |
| pv1 M4 | CSV export, reports, whining | Done | 935 / 1147 / 25 |
| pv1 M5 | Voting | Done | 1015 / 1268 / 39 |
| pv2 (pv2-018) | Parity gaps: impersonation, XML import/export, localization, LDAP, reassign mail, whine multi-instance, extension hooks, /rest/v1 compat | Done (approved) | 1176 / 1337 / 41 |

## Current suite state (pv2 final gate)

- `corepack pnpm test` — 91 files, 1176 passed, 0 failed
- `corepack pnpm test:integration` — 82 files, 1337 passed, 0 failed
- `corepack pnpm e2e` — 41 passed, 0 failed
- `corepack pnpm typecheck` — clean

## pv2 final gate review (Task 24)

The initial review found four blockers: XML-export product visibility, duplicate whines after successful sends, unused auth-provider selection, and LDAP injection/account-takeover risks. Red-first follow-up tests and fixes resolved all four. Focused re-review returned **approve**, with no critical findings. The full gate counts above were run after the fixes.

## Current review follow-ups

- pv2: web localization remains partial; the layout navigation and approximately 10 pages still contain English literals. This is a nonblocking follow-up.
- pv2: whine delivery is at-least-once if a send exceeds the 90-minute claim TTL or crashes after partial delivery; failed sends may retry every 90 minutes within the period.

The final M5 review warnings and actionable suggestions are resolved, including chart enforcement/range checks, aggregate-total overflow rollback, consistent total recomputation, vote-removal errors, sorting/pagination, non-empty policy updates, and disabled-voting UX. The follow-up reviewer approved with no critical findings or warnings; details and original recommendations remain in `docs/plans/pv1-017-m5-brief.md`.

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
- `pv1-016` — parallel integration suite (complete).
- `pv1-017` — M5 voting (with outcome notes).

## Conventions worth knowing

- Hand-written SQL migrations; never `db push`.
- Zod schemas and pure logic live in `packages/shared`; permission checks live in repositories, not routes.
- Error envelope `{ error, code, message }` on every REST route.
- Tests are the specification: red first, never weakened to pass.
