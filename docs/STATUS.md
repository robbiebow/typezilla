# Typezilla status

One-glance project state. Update at every wave and milestone gate.

## Where we are

Post-v1 M5 (voting), pv2 (`pv2-018`) and pv3 M1 are **done**, approved, and committed. pv3 M2 implementation is complete and the normal gate is green, but M2 is **pending review** and a custom-field controller fidelity correction; it is not approved yet. M0's reference harnesses and 294-row inventory are assembled, with remaining row assessments scheduled by milestone.

## Milestones

| Milestone | Scope | Status | Gate counts (unit / integration / e2e) |
|---|---|---|---|
| v1 M0–M14 | Core bug tracker, REST parity, web UI | Done | 342 / 507 / 11 |
| pv1 M1 | Bugzilla parity fields, audit completeness | Done | (see v1-002, pv1-011 briefs) |
| pv1 M2 | Bugzilla 5 importer | Done | (see pv1-012 brief) |
| pv1 M3 | Custom fields | Done | 843 / 1050 / 24 |
| pv1 M4 | CSV export, reports, whining | Done | 935 / 1147 / 25 |
| pv1 M5 | Voting | Done | 1015 / 1268 / 39 |
| pv2 (pv2-018) | Parity gaps: impersonation, XML import/export, localization, LDAP, reassign mail, whine multi-instance, extension hooks, /rest/v1 compat | Done (approved) | 1248 / 1337 / 41 |
| pv3 M1 | Per-bug groups, account security/recovery, MFA, private attachments, M1 importer | Done (approved) | 1369 / 1551 / 41 |
| pv3 M2 | Admin configuration, sanity checks, M2 importer, parameter effects | Pending review | 1570 / 1852 / 46 |

## Current suite state (pv3 M2 working gate)

- `corepack pnpm test` — 118 files, 1570 passed, 0 failed
- `corepack pnpm test:integration` — 118 files, 1852 passed, 0 failed
- `corepack pnpm e2e` — 46 passed, 0 failed
- `corepack pnpm typecheck` — clean
- Future parity suites: `corepack pnpm test:contract` and `corepack pnpm test:fidelity` remain explicitly separate and red for M6/M7.

## pv2 final gate

- `corepack pnpm test` — 97 files, 1248 passed, 0 failed
- `corepack pnpm test:integration` — 82 files, 1337 passed, 0 failed
- `corepack pnpm e2e` — 41 passed, 0 failed
- `corepack pnpm typecheck` — clean

## pv2 final gate review (Task 24)

The initial review found four blockers: XML-export product visibility, duplicate whines after successful sends, unused auth-provider selection, and LDAP injection/account-takeover risks. Red-first follow-up tests and fixes resolved all four. Focused re-review returned **approve**, with no critical findings. The full gate counts above were run after the fixes.

## Current review follow-ups

- pv3 M2 (resolved 2026-11-21): `fielddefs.value_field_id` now follows 5.2 (`REFERENCES fielddefs(id)`). Schema, migration 37, repository validation, importer mapping and the task-29 specs were corrected red-first; controller options that show a field moved to `CustomFieldVisibilityValue`.
- pv3 M2 review findings (fixed 2026-11-21, red-first, full gate re-run): bless grants are admin-only (a bless-holder can no longer grant or revoke bless, including its own); `search_allow_no_criteria` now applies to every bug-list surface via `listBugs` instead of only `/rest/bug`; secret (`type: 'p'`) parameters are masked in `/rest/param*` and `/admin/params`, and writing the mask back means "unchanged"; `type: 's'` parameters validate against their 5.2 `choices`; and `writeCustomFields` reads the import mapping once instead of per definition.
- pv3 M2: delegated reviewer was unavailable because OpenRouter rejected the prompt against its key limit. Local review also noted that the MTA queue and once-per-day stale-assignee guard are process-local; persistence/deduplication needs review.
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
