# Typezilla status

One-glance project state. Update at every wave and milestone gate.

## Where we are

Post-v1 M5 (voting), pv2 (`pv2-018`), pv3 M1 and **pv3 M2** are **done**, approved, and committed. M2's blocker (the `fielddefs.value_field_id` fidelity correction) and all review findings were resolved red-first before approval, including the carried MTA follow-up: the mail queue and the `whinedays` nag guard are now database-backed (`MailQueueEntry`, `WhineNagState`). M0's reference harnesses and 294-row inventory are assembled, with remaining row assessments scheduled by milestone. All pv3 M3 feature slices are now implemented: time tracking, See Also, comment features, moves/closes/dupes, mass change and templates, the dependency tree/graph, the patch viewer/interdiff, and the M3 schema/importer. The current wave is finishing See Also's web UI and M3 hardening before final review and milestone approval; M3 is not yet approved.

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
| pv3 M2 | Admin configuration, sanity checks, M2 importer, parameter effects | Done (approved) | 1572 / 1875 / 46 |
| pv3 M3 | Bug features: time tracking, See Also, comments, moves/closes, mass change, dep tree, patch viewer, M3 importer | Feature slices complete; final review/gate open | 1790 / 2170 / 59 |

## Next up (pv3 M3)

1. Land the current See Also web UI and hardening wave: create-dependency deduplication/cycle rejection, caller-scoped compat update diffs (including impersonation), safe rendering of imported See Also URLs, and linear-time Markdown bracket matching.
2. Complete the final combined review and wave 14–18 builders, then run the M3 milestone gate.
3. Before M3 approval, unify the three dual-declared optional import columns and confirm the earlier suite flakiness is resolved; the latest full integration and E2E runs were green.

## Current suite state (pv3 M3 feature slices + hardening)

- `corepack pnpm test` — 148 files, 1790 passed, 0 failed
- `corepack pnpm test:integration` — 143 files, 2170 passed, 0 failed
- `corepack pnpm e2e` — 59 passed, 0 failed
- `corepack pnpm typecheck` — clean
- Future parity suites: `corepack pnpm test:contract` and `corepack pnpm test:fidelity` remain explicitly separate and red for M6/M7.

## pv3 M2 final gate review

The delegated reviewer was unavailable (OpenRouter rejected the prompt against its key limit), so the review ran locally over `c763b12..102db97`. The gate was green and TDD discipline held — no tests were deleted, and the only removed assertions were renames, envelope-shape additions or documented contract changes. Three critical and two warning findings were fixed red-first:

- **Critical — bless privilege escalation.** A non-admin bless-holder could grant bless to any user and clear its own. Bless grants are now admin-only, matching 5.2's `editusers`/`can_bless` model; plain membership changes stay available to holders. The earlier "delegation" spec had encoded the escalation and was corrected.
- **Critical — `search_allow_no_criteria` bypass.** The gate lived in the `/rest/bug` handler, so `/rest/v1/bug` and `/rest/bug.csv` returned the full list for criteria-less searches. Moved into `listBugs`.
- **Critical — secrets in plaintext.** `smtp_password` (`type: 'p'`) was returned by `/rest/param*` and rendered on `/admin/params`. Both mask it as `********`, and writing the mask back means "unchanged".
- **Warning — unvalidated select values.** `type: 's'` parameters now validate against their 5.2 `choices`; an unknown `password_complexity` previously degraded silently to the legacy policy.
- **Warning — mapping loaded per definition.** `writeCustomFields` snapshots the import mapping once.

Two follow-ups from the same review were then closed: group inheritance cycles are rejected at the edge, and flag inclusion/exclusion on `?` was verified correct against 5.2 (no change). Three suggestions (raw-SQL identifier typing, the per-request parameter read, a redundant membership query) were also closed; the parameter cache deliberately bypasses access-gating parameters so `requirelogin` changes apply on the next request.

## pv2 final gate

- `corepack pnpm test` — 97 files, 1248 passed, 0 failed
- `corepack pnpm test:integration` — 82 files, 1337 passed, 0 failed
- `corepack pnpm e2e` — 41 passed, 0 failed
- `corepack pnpm typecheck` — clean

## pv2 final gate review (Task 24)

The initial review found four blockers: XML-export product visibility, duplicate whines after successful sends, unused auth-provider selection, and LDAP injection/account-takeover risks. Red-first follow-up tests and fixes resolved all four. Focused re-review returned **approve**, with no critical findings. The full gate counts above were run after the fixes.

## Current review follow-ups

- pv3 M3 (open): the caller-scoped compat update diff prevents cross-actor leaks and preserves impersonated updates, but two concurrent updates by the same acting identity can still cross-contaminate their `changes` responses. A request-scoped marker is needed to close that residual same-privilege race.
- pv3 M3 (open): the three new time-tracking source columns are declared in both `SOURCE_COLUMNS` and `OPTIONAL_SOURCE_COLUMNS`, unlike the older optional-only precedent; unify them when the next import column lands.
- pv3 M3 (open): `MailQueueEntry` and `WhineNagState` rows are never pruned — delivered/abandoned mail and the day marker accumulate. Retention needs a cleanup job before volume matters.
- pv2: whine delivery is at-least-once if a send exceeds the 90-minute claim TTL or crashes after partial delivery; failed sends may retry every 90 minutes within the period. Mail-queue delivery is likewise at-least-once if a process crashes between claim and delivery (10-minute reclaim).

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
