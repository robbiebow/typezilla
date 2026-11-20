# pv3 execution log

## 2026-11-20 — M0 Wave 1

Plan: `docs/plans/pv3-019-parallel-plan.md`.

### Delegation outcomes

- Tasks 1–4 were dispatched in parallel through isolated `pi` subagent processes. The first dispatch exceeded 40 minutes and left partial work; failed/unfinished tasks were inspected and narrowed rather than blind-retried.
- Task 2 (API contract harness) completed after narrowing. Its initial authored replay was 5 passed / 2 failed. The orchestrator subsequently built the real pinned Bugzilla 5.2 Docker reference, fixed the recorder and recorded live fixtures. The live replay currently has **7 failed tests**, exposing missing routes and response-contract gaps on existing routes.
- Task 3 (importer fidelity harness) completed: initial minimal-fixture run **5 passed / 13 failed**. The orchestrator then ran `seed-bz52.pl` successfully in the live reference and committed a real 3,017-line dump. The real 5.2 dump currently fails preflight (`bugs.alias` and `fielddefs.mandatory` are absent; 5.2 uses `bugs_aliases` and `fielddefs.is_mandatory`), so all 18 tests fail with that explicit importer-parity blocker.
- Task 4 (parallelization seams) was completed and verified: feature route loader, per-feature i18n catalog merger, shared subpath exports and nav registry.
- Tasks 5–7 scouts exceeded their timeboxes while reading; the orchestrator ran focused graphify queries instead. Key handoff: `bugRepository.updateBug` calls `validateTransition` at line 226; compat update at `routes/compat.ts:213`; auth entry points are in `authRepository.ts`; visibility-sensitive serializers include `bugExportRepository.ts` and `serializers/xmlExport.ts`.
- Task 1 is incomplete. Only `docs/parity/bugzilla-5.2-webservices.md` was completed by a subagent (47 public WebService methods and REST resources). CGI/parameter/schema inventories remain open; repeated broad worker tasks exceeded their timeboxes before writing. Do not mark the parity matrix complete.

### Reference environment

Official source: `/tmp/bugzilla-5.2`, release-5.2 commit `276673a`.

```sh
docker compose -f docker-compose.bz52.yml up -d --build
curl http://127.0.0.1:8090/rest/version  # {"version":"5.2"}
corepack pnpm tsx apps/server/test/contract/recorder.ts --base-url http://127.0.0.1:8090
```

The recorder requires a fresh database. Its reference setup grants the initial admin `editusers` membership and restarts the web service before recording. `TZ=UTC`, component creation, `op_sys`, `platform`, and `priority: Normal` are required by the real 5.2 instance. REST recording passes `token` as a query parameter (not `X-Bugzilla-Token`).

The fidelity seeder was run with:

```sh
docker cp apps/server/test/fidelity/seed-bz52.pl typezilla-bz52-reference-bz52.web-1:/var/www/html/seed-bz52.pl
docker compose -f docker-compose.bz52.yml exec -T -w /var/www/html bz52.web perl -I. seed-bz52.pl
```

### Verification

- `corepack pnpm test` — **101 files, 1,269 passed, 0 failed**.
- `corepack pnpm typecheck` — clean.
- `corepack pnpm vitest run --config apps/server/vitest.config.integration.ts apps/server/test/contract/replay.contract.test-int.ts` — **7 failed** against live-recorded fixtures (RED; real compatibility gaps).
- `corepack pnpm vitest run --config apps/server/vitest.config.integration.ts apps/server/test/fidelity/fidelity.test-int.ts` — **18 failed** against the real dump (RED; 5.2 preflight incompatibility).

No full integration/e2e gate was run because M0 intentionally ends with red parity specifications and is not complete.

### Corrections made during orchestrator verification

- Fixed incomplete nav test import and admin-label assertions from the interrupted refiner.
- Fixed shared subpath test to compare the actual `BugStatus` export.
- Fixed recorder/replay/fidelity TypeScript errors.
- Fixed recorder REST token handling, component seeding, required bug values, accepted create status, and timezone environment.
- Fixed the reference seeder to use real 5.2 APIs, statuses, custom-field types and database relations. Unsupported custom-field types `FIELD_TYPE_BUG_URLS` and `FIELD_TYPE_KEYWORDS` were removed; they are not valid custom bug columns in this 5.2 schema.

### M1 execution and first gate

- M1 red specifications and builders completed for per-bug groups, account security/recovery, MFA, attachments and importer support. Reference matrix fragments were completed and indexed: 294 rows total (68 CGI/settings, 103 parameters, 76 tables, 47 WebService methods); unfinished Typezilla assessments remain explicitly marked.
- First full normal gate before review: unit **1,327 passed**, integration **1,446 passed**, e2e **41 passed**, typecheck clean. Separate parity suites remain red by design: live contract **7 failed**, real-dump fidelity **6 passed / 12 failed** (all remaining failures are M3–M5 areas).
- The milestone reviewer returned **FAIL**: an API-key response regression plus critical attachment authorization, lockout oracle, unknown-recipient bugmail and private-attachment history/mail leaks. It also flagged reporter/CC override inconsistencies, incorrect Group-global accessibility flags, missing group history/admin, email-change identity risks and docs gaps.
- Red-first hardening tasks were added for every critical finding. Implementations now include attachment authorization/privacy filtering, generic lockout responses, MFA attempt/replay limits and LDAP MFA, unknown-recipient suppression, OR-ed per-Bug reporter/CC overrides, loud unmapped-group import failures, group admin/history, and atomic email-reference migration with old-email reservation. Accessibility flags moved to the Bug model via a new hand-written migration.
- Focused hardening results: attachment/mail **119 passed**; auth/MFA/LDAP **181 passed**; visibility/import **114 passed**; identity/groups focused **10 passed** plus **287 adjacent regressions**; root unit **1,356 passed** at that checkpoint.
- Future parity suites were separated explicitly: `corepack pnpm test:contract` and `corepack pnpm test:fidelity` set `TYPEZILLA_PARITY_SPECS=1`. They are not skipped or weakened; they run separately so later-milestone RED specifications do not permanently block earlier normal gates.
- A second full gate and strict re-review are pending. `docs/STATUS.md` must not mark M1 done until both pass.
- Gates 2–5 found and fixed follow-on issues: process-local/raceable MFA state, unregistered-assignee mail, XML/deleted/privacy-flipped attachment history, lockout/group/email races, imported private activity, valid recovery mishandling, attachment comment linkage and a recovery-counter reset bypass. Each received red-first regression coverage.
- Gate 5 also confirmed the mixed-burst TOTP test was stable over 12 standalone runs. The recovery burst now asserts `failureCount: 4` during setup so its lock branch cannot silently disappear.
- Current pre-gate-6 counts: **112 files / 1,367 unit tests passed**, **106 files / 1,551 integration tests passed**, **41 e2e passed**, typecheck clean. A sixth strict review is pending.
- Gate 6 found that the comment mapper/tests used invented JSON `extra_data`; real Bugzilla uses numeric strings interpreted by `longdescs.type`. Corrected red-first fixtures and the mapper now link only types 5/6, never duplicate types 1/2.
- **Final M1 gate: PASS**, no critical findings: **112 files / 1,369 unit**, **106 files / 1,551 integration**, **41 e2e**, clean typecheck. Non-blocking follow-ups were also completed: import-time private-comment coverage, corrected test headers, and README import-link documentation. M2 is unblocked.

### Next work

1. Run the complete normal gate after the security fixes and have the milestone reviewer re-check all original findings.
2. Complete remaining Typezilla assessments in the 294-row matrix during their owning milestones.
3. Execute M2 only after M1 is approved.
