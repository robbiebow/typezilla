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
# Resolve the container id instead of hard-coding it (names change when the
# stack is recreated), and keep the compose file pinned to this repo.
WEB=$(docker compose -f docker-compose.bz52.yml ps -q bz52.web)
docker cp apps/server/test/fidelity/seed-bz52.pl "$WEB":/var/www/html/seed-bz52.pl
docker compose -f docker-compose.bz52.yml exec -T -w /var/www/html bz52.web perl -I. seed-bz52.pl
```

Only `docker-compose.bz52.yml` (project `typezilla-bz52-reference`) is supported.
Do not start the upstream `/tmp/bugzilla-5.2/docker-compose.yml`; it binds port
8080, and its containers and volumes were removed so a stale stack cannot be
mistaken for the reference.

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

### M2 implementation and working gate

- Waves 7–11 were implemented across parallel tester/builder tasks: parameter registry/admin UI, field values and data-driven workflow, admin CRUD, groups/users, flag types, custom-field types, sanity checks/repairs/mail, importer support and all parameter effects.
- Red-first follow-up coverage added importer controller mapping, NULL-safe source pagination and option-map idempotence. Import mapping uses per-source-field option namespaces and real created target ids; no hard-coded id mapping remains.
- Existing fixtures/specs were corrected only where they tested fixture failures or contradicted another explicit specification. Notable corrections include workflow structural invariants, legal mail-test transitions, unique taxonomy setup and real 5.2 `fielddefs` columns.
- Parameter effects also required persisted See Also links, comment tags, quips, last-visit retention and group visibility. Restrictive/debug behavior preserves legacy defaults until explicitly configured where needed for existing installations.
- **Normal working gate: PASS** — `corepack pnpm test`: 118 files / 1,570 passed; `corepack pnpm test:integration`: 118 files / 1,852 passed; `corepack pnpm e2e`: 46 passed; `corepack pnpm typecheck`: clean.
- Delegated review could not start: OpenRouter rejected the prompt against its remaining key limit. The blocking reviewer pass ran locally instead (see "M2 reviewer pass" below); **M2 is approved (2026-11-21)**.
- Local review's fidelity blocker is **fixed (2026-11-21)**, red-first. Bugzilla 5.2 declares `fielddefs.visibility_field_id` and `fielddefs.value_field_id` as `INT3 REFERENCES fielddefs(id)` (`Bugzilla/DB/Schema.pm:748-751`), and `Bugzilla::Field::_check_value_field_id` names a select FIELD, not one of its options. Changes:
  - `schema.prisma` + migration `20260101000037_m2_1_value_field_fk`: `valueFieldId` FK moves from `CustomFieldOption(id)` to `CustomField(id)`; new `CustomFieldVisibilityValue` table carries `fielddefs_visibility_values` (the controller options that show a field). The migration copies existing M2 option ids into that table so visibility is preserved, then clears the column rather than binding a field to an unrelated definition.
  - `customFieldRepository`: a value controller must exist, be a select field, and not be the field itself; `visibilityValues` must be options of the controller. Visibility evaluation now uses those options, and a field with none is visible for every controller value.
  - `import/writers/customFields`: `value_field_id` resolves through the `customfield` mapping (never `customfieldoption`), via a single snapshot of the mapping.
  - Task-29 specs now specify the 5.2 semantics; two importer fixtures were corrected because they looked mappings up entity-agnostically, which is what hid the bug. `expected.json` was regenerated (it was already stale for M2's columns).
- Normal gate after the fix: `corepack pnpm test` 118 files / 1,570 passed; `corepack pnpm test:integration` 118 files / 1,859 passed; `corepack pnpm e2e` 46 passed; `corepack pnpm typecheck` clean.

### M2 reviewer pass (2026-11-21)

The blocking review ran locally (the OpenRouter reviewer was unavailable for the initial pass). Suite was green; no tests had been deleted and the only removed assertions were renames, envelope-shape additions or documented contract changes. Five findings were fixed red-first:

- **Critical — bless privilege escalation.** A non-admin blessing could POST `bless: true` for any user and could clear its own bless. Bugzilla 5.2 manages `isbless` rows only through admin/users -> editusers and never lets a blesser mint another. `requireBless` now reports admin status and `grantMembership` refuses non-admin bless grants and revocations; plain membership changes stay available to bless-holders. The old `delegation` test had encoded the escalation and was corrected.
- **Critical — `search_allow_no_criteria` bypass.** The gate lived in the `/rest/bug` handler, so `/rest/v1/bug` and `/rest/bug.csv` returned the full list with criteria-less searches. Moved into `listBugs` (which applies `defaultquery` too).
- **Critical — secrets in plaintext.** `smtp_password` (`type: 'p'`) was returned by `/rest/param*` and rendered on `/admin/params`. Both surfaces now emit `********`, and writing the mask back means "unchanged" so a read-modify-write cannot erase the secret.
- **Warning — `type: 's'` accepted any string.** An unknown `password_complexity` silently degraded to the legacy policy (`COMPLEXITY_RULES[name] ?? null`). Values now validate against each parameter's 5.2 `choices`; group-name, field-value and status parameters stay free-form as in 5.2.
- **Warning — mapping loaded per definition.** `writeCustomFields` re-read the custom-field import mapping inside the definition loop; it now snapshots once and adds new entries as it goes.

Gate after the fixes: `corepack pnpm test` 1,572 passed; `corepack pnpm test:integration` 1,869 passed; `corepack pnpm e2e` 46 passed; `corepack pnpm typecheck` clean.

### Remaining review follow-ups

- **Warning — inheritance cycles (fixed).** `PUT /groups/:id` rejected only a direct self-reference, so `A -> B -> A` was storable. `assertNoInheritanceCycle` now walks the existing member-group edges and rejects any set that would let the group reach itself, including longer chains; the graph is unchanged on rejection. `getUserGroupIds` already terminated on cycles, so this was graph hygiene, now enforced at the edge.
- **Suggestion — raw-SQL identifier guard (done).** The sanity-check queries interpolate `BUG_CHILD_TABLES` into `$queryRawUnsafe`. MySQL cannot parameterize identifiers, so the list is now typed as `BugChildTable`/`BugIdColumn` literal unions: passing a runtime value is a compile error rather than an injection. (A `satisfies` clause alone does not constrain anything, because `string` satisfies `string`.)
- **Suggestion — per-request parameter read (done).** The site-params hook queried `systemParameter` on every request. Stored values are now cached in-process for 5 s and invalidated by every write path (registry setter, importer, workflow). Access-gating parameters (`requirelogin`, `shutdownhtml`, `ssl_redirect`, `sslbase`) bypass the cache entirely, so flipping `requirelogin` still takes effect on the next request instead of after the TTL; only display parameters (`maintainer`, `announcehtml`, `webservice_email_filter`) serve cached values.
- **Suggestion — redundant query in `grantMembership` (done).** The user-existence check now runs in parallel with the membership lookup instead of after it. `addMember` stays exported and delegates unchanged, so its four specs still cover the create path.
- **Warning — flag inclusion/exclusion on `?` (not a bug; verified).** `setFlag` rejects a flag type whose inclusion/exclusion does not cover the bug's product/component, for `+`, `-` and `?` alike. That matches 5.2: `Bugzilla::Flag::set_flag` requires the type to be present in `$bug->flag_types`, which `Bugzilla::FlagType::match` filters by inclusions *and* exclusions, so a non-matching type is rejected for every status. No change made; the existing specs already covered it.
- Additional review follow-up: the MTA queue and once-per-day stale-assignee guard are process-local; assess persistence and multi-instance deduplication.

### Next work

1. ~~Correct custom-field value/visibility controller semantics red-first, rerun the normal gate and complete the M2 reviewer pass.~~ Done; M2 approved 2026-11-21.
2. Review MTA queue/stale-assignee persistence and resolve any multi-instance duplicate-delivery risk (carried into M3).
3. Complete remaining Typezilla assessments in the 294-row matrix during their owning milestones.
4. Execute M3 (M2 is approved).

### M2 follow-up — MTA queue and stale-assignee persistence (2026-11-22)

The carried M2 review item is resolved red-first, so M3 no longer builds on process-local state.

- **Mail queue.** `use_mailer_queue` used a module-level array: a restart dropped queued mail and each instance drained only its own. Queued sends now INSERT a `MailQueueEntry` row; `flushMailQueue()` claims each row with one atomic `updateMany` (`claimToken`, `claimedAt`, `attempts: { increment: 1 }`, guarded by the pending/stale predicate), delivers, and marks `deliveredAt` only while its token still owns the row. A stale claim (10 min) is reclaimed; after 10 attempts the row is `abandonedAt`. `sendViaSmtp` now rethrows and the immediate path contains the error, so an SMTP outage still never fails a bug change while the queue can retry. `startServer` drains on startup and awaits a contained drain in `close()`.
- **Stale-assignee nag.** `nagStaleAssignees` used a module-level `lastNagDay`, so N instances each sent the daily nag. The guard is now the `WhineNagState` singleton (id=1), claimed with `updateMany` after a non-empty scan; an empty scan still consumes no day, and `whinedays` `0`/invalid/unset semantics are unchanged.
- Delivery is at-least-once, not exactly-once: a crash between claim and delivery re-sends after the reclaim window (documented in `transport.ts` and `docs/STATUS.md`). Row retention/cleanup is a new follow-up.
- Added: `test/integration/mailQueuePersistence.test-int.ts`, `mailQueueRetry.test-int.ts`, `whineNagPersistence.test-int.ts`, `test/unit/serverStartupFlush.test.ts`, and an immediate-send failure case in `test/unit/transport.test.ts`. `test/fixtures/bugzilla5/expected.json` was regenerated; the only change is the two new empty tables in the dump comparison.

Gate: `corepack pnpm test` 119 files / 1,575 passed; `corepack pnpm test:integration` 121 files / 1,889 passed; `corepack pnpm e2e` 46 passed; `corepack pnpm typecheck` clean.

### Next work

1. ~~Review MTA queue/stale-assignee persistence and resolve any multi-instance duplicate-delivery risk.~~ Done 2026-11-22; M3 is unblocked.
2. Execute M3 (wave 13 testers onward).
3. Complete remaining Typezilla assessments in the 294-row matrix during their owning milestones.

### M3 task 46 — See Also (2026-11-22)

Landed red-first as a vertical slice (spec → implementation → green), unlike the plan's wave 13, which would leave the normal integration suite red until waves 14–18. Wave 13 is therefore being executed feature by feature; "See Also" is the first.

- **Shared** (`packages/shared/src/seeAlso`, subpath export): `normalizeSeeAlsoUrl` trims, prepends `http://` to a schemeless value (5.2 `BugUrl.pm`), allows http/https only, rejects credentials and a missing host, caps the normalized URL at 255 characters, and classifies Bugzilla / Launchpad / Jira / Google / RT / SourceForge / Generic in that order; a known-tracker URL with missing required parts is invalid, not Generic. `localBugIdFromUrl`/`localBugUrl` recognize only an exact `urlbase` + `/show_bug.cgi?id=N` match.
- **Server**: `GET/POST/DELETE /rest/bug/:id/see_also` (`{see_also, enabled}`; POST 201 new / 200 existing, DELETE always 200) and `see_also` on `PUT /rest/bug/:id` (omitted = unchanged, `[]` clears). Stored rows are normalized and case-insensitively deduped, and listed sorted. A local link creates and removes the reciprocal row on the target, re-adding repairs a one-sided pair, and a target the actor cannot edit refuses the whole request with 403 and no rows or activity (PUT and create alike). `BugActivity` records `see_also` (single add/remove; one aggregated row per affected bug for a replacement; none for a no-op; the create path records only the target's reciprocal row). `use_see_also=0` keeps reads and rejects writes with 400, rolling back the rest of the PUT. All see-also writes lock affected bugs in ascending id order.
- **Review fixes (red-first)**: the first pass found a privilege-escalation gap — `createBug`'s reciprocal write had no target permission check, so a creator could attach a link to any bug in a product they could not edit. Now routed through `applyCreateSeeAlso` (lock + `canEditBug` per target + target activity), with a new spec that fails on the old code. Also made `seeAlso`/`see_also` on the bug-detail response share one sorted order.
- **Test corrections (documented, not weakenings)**: the reciprocal-403 specs now give the target product an explicit `editBugs` control for a group the actor is not in (an unrestricted product is editable by anyone under `canEditBug`), and schemeless URLs expect `http://` per 5.2 rather than `https://`.
- **Not in scope** (the plan's task 46 names no web files): the bug-detail See Also UI.
- OpenAPI: the three routes are documented; the inventory assertion and snapshot were updated to include them.

Gate: `corepack pnpm test` 120 files / 1,617 passed; `corepack pnpm test:integration` 123 files / 1,917 passed; `corepack pnpm e2e` 46 passed; `corepack pnpm typecheck` clean. The e2e suite remains flaky under full-suite load (one random spec per run fails, passes in isolation) — pre-existing, unrelated to this change.

### M3 task 53 + 52 — schema slice and importer M3 (2026-11-22)

Second vertical slice. The M3 schema task (53) landed with the importer that needs it (52), so the columns prove themselves against the real 5.2 dump rather than sitting unused.

- **Schema** (`20260101000039_m3_bug_time_tracking`): nullable `Bug.estimatedTime`/`Bug.remainingTime` and `BugComment.workTime`, each `DECIMAL(7,2)` to match 5.2's `bugs.estimated_time`/`remaining_time` and `longdescs.work_time`. `bugRepository` converts the columns to JSON numbers at its boundary (`toApiBug`), treating a missing value as null.
- **Importer**: reads `bugs.estimated_time`/`remaining_time`, `longdescs.work_time`, `bug_see_also(bug_id,value)` and `longdescs_tags(comment_id,tag)`; the new transforms preserve values verbatim (decimal strings are not float-parsed, URLs and tags are not normalized, `'0.00'` is kept); the writers resolve through the `bug`/`comment` ImportMap, warn `ORPHAN_ROW` / `SEE_ALSO_EMPTY` / `COMMENT_TAG_EMPTY`, `skipDuplicates`, and count `seeAlso`/`commentTag`. The two stages run after bugs/comments and no-op when the source lacks the tables.
- **Fidelity**: the four M3 fidelity specs now pass against the real 5.2 dump (`bug_see_also`, estimated/remaining time, `work_time`, `longdescs_tags`); the eight remaining failures are the M4/M5 areas. Two of those specs had named columns that never existed (`BugSeeAlso.value`, `BugCommentTag.bugCommentId`); they now use the real `url`/`commentId`.
- **Fixture**: the synthetic `bugzilla5` DDL gained the three nullable 5.2 time columns, and the import golden was regenerated (only the three new null fields appear).
- Reviewer: APPROVE. One suggestion left open: the three new optional source columns are listed in both the base and optional column sets, unlike the older optional-only precedent; unifying them is a follow-up, not a blocker.

Gate: `corepack pnpm test` 123 files / 1,638 passed; `corepack pnpm test:integration` 123 files / 1,917 passed; `corepack pnpm e2e` 46 passed; `corepack pnpm typecheck` clean.

Note: the integration suite remains intermittently flaky — across several full runs one random file failed (a different one each time: `importRun` golden, `sanityCheck`, `accountRecovery`, `openapi`) and passed in isolation and on the rerun. Worth investigating before the M3 gate.

### M3 hardening wave and milestone gate (2026-11-25)

Two carried review items were closed red-first, then the milestone gate ran over the whole M3 range.

- **Correlation** (`20260101000042_bug_activity_request_id`): `BugActivity.requestId` (nullable, `(bugId, requestId)` index) is stamped by `activityEntry` from the actor ALS, which now seeds a UUID per request. `PUT /rest/v1/bug/:id` reports only rows matching its own `requestId` (plus the legacy watermark/email filter). Imported and legacy rows stay `NULL` by design; no backfill. Specs: `test/unit/activityRequestId.test.ts` and three regression cases in `test/integration/compatUpdateDiffLeak.test-int.ts` (other-actor, same-actor-different-request, unstamped legacy).
- **Retention** (`mailQueueRetention.ts`, MTA params `mail_queue_retention_days` / `whine_nag_retention_days`, default 7): `runRetention(now)` prunes only terminal (`deliveredAt`/`abandonedAt`) mail rows strictly older than the window and resets (never deletes) the `WhineNagState` singleton's stale `lastNagDay`. Hourly unref'd scheduler started after `listen`, hard-off under `NODE_ENV=test`, no import side effects; each prune is independent so an invalid value disables only its own side. The earlier scheduler spec was unsatisfiable (it self-mocked its own module); it was rewritten to mock dependencies and assert prune call shapes, matching repo precedent.
- **Registry/fixtures**: the two MTA extension params take the inventory to 105 (documented as Typezilla extensions, not 5.2 params); the importer golden only adds `requestId: null`.
- **Docs**: README now lists See Also and the MTA retention behavior; `docs/STATUS.md` and `docs/plans/current.md` record the sign-off.

Milestone gate over `7c07dec..HEAD` plus the hardening wave: unit **150 files / 1,800 passed**, integration **144 files / 2,175 passed**, e2e **59 passed**, typecheck clean. No test was deleted or skipped; removed assertions were the documented private-comment/insider and real-5.2-column corrections. **M3: PASS** — the only finding was README coverage (fixed). M4 is unblocked.

### pv3 M4 — wave 1 (2026-11-25)

Slice brief: `docs/plans/pv3-020-m4.md`. M3 was signed off and pushed (`8b309db`) before M4 started.

- **Request queue** (`requestQueueRepository.ts`, `GET /rest/request`): pending flags by default; `status`, `group`, exact requester/requestee (`-` = none), product/component/type filters and `do_union`; private attachments hidden from non-insiders (request.cgi), every row gated by `canViewBugRow`. Flag request mail: requestees hear about `?`, requesters hear when someone else resolves it, through the existing FLAG bugmail (so FLAG prefs and visibility apply). Web `/requests` page, nav + en/no catalog, Playwright journey.
- **Most-frequently-reported** (`standardReportRepository.ts`, `GET /rest/report/duplicates`): duplicate chains aggregate under the ultimate target, `count`/`delta` (resolution → DUPLICATE inside `changedsince`), 2-duplicate threshold, Bugzilla's default status exclusions, `openonly`, product filter, `sortby`, `maxrows`, visibility-gated. Web `/reports/duplicates` page.
- Weekly summary deliberately deferred to the charts/series slice, which owns collectstat series.
- Focused red-first: requestQueue 9 cases + flag mail 4; standard reports 9. Existing flag/notification specs unchanged and green.

pv3 M4 wave 3 (bug list feeds): Atom/iCal/RDF on `/rest/buglist/{atom,ics,rdf}` with identical listBugs visibility/defaults, saved-search support, serializers with format escaping/folding, web proxy and /bugs links; `reporterEmail` added to the selectable columns. Tests: 8 integration (verified red by removing the route module), 1 Playwright. Column chooser, long format/time summary and shared/footer searches remain.

Gate after wave 1: unit **1,800 passed** (150 files), integration **2,197 passed** (147 files; one run hit the pre-existing random single-file flake, the immediate rerun was fully green), e2e **60 passed**, typecheck clean.

### pv3 M4 — wave 4 remaining bug-list outputs (2026-11-26)

- Added persistent per-user bug-list columns and multi-sort, complete long HTML and time-summary outputs, and owner-managed group-shared saved searches with inherited membership and footer listing. Migration `20260101000043_saved_search_shares` adds the share relation and group index.
- Red-first review hardening covers >50 bugs/comments, mixed or unauthorized saved time sorts, stale saved-sort web fallback, bounded/deduplicated preferences and owner-leaves-group revocation. Both HTML outputs preserve list visibility and private-data gates.
- Full gates caught and fixed legacy `dir`-without-sort behavior, OpenAPI/golden fixtures, Next.js dynamic catalog discovery, and loss of legacy votes/time default columns. Feature catalogs now use static imports in the web bundle.
- Final gate: unit **151 files / 1,806 passed**, integration **152 files / 2,234 passed**, e2e **61 passed**, typecheck clean. Reviewer APPROVE; empty-column and stale-sort decode hardening are non-blocking follow-ups.

### pv3 M4 — wave 5 tabular reports (2026-11-26)

- Implemented `report.cgi`-style 1D/2D/3D visibility-gated tables, quicksearch/saved-search/boolean-chart sources, CSV and deterministic bar/line/pie SVG/PNG, plus `/reports` cross-tab UI and downloads. The existing count/time report remains the default and is reachable through an explicit mode switch.
- Review findings were fixed red-first: full-circle single-slice pie, count navigation, all-page/all-column chart aggregation and dynamic sizing, capped-total signaling, formula-safe/CRLF CSV, XML-control stripping and saved-search/chart proxy support.
- Final gate: unit **154 files / 1,832 passed**, integration **153 files / 2,246 passed**, e2e **63 passed**, typecheck clean. Final reviewer APPROVE.

### pv3 M4 — wave 6 charts/series and weekly summary (2026-11-26)

- Added series/category CRUD, immutable new/old chart samples, per-user subscriptions, request-scoped collectstats, chart UI and the deferred weekly standard report. Migration `20260101000044_charts_series` is hand-written.
- Red-first reviews fixed nondeterministic due-date fixtures, PATCH daily-cadence authorization, stale zero recollection, per-series failures, date/input validation, category pruning, line dedupe and public historical-count visibility. Stored public data now fails closed to owner/admin.
- Cross-instance collection uses a per-date MySQL lock on a dedicated mysql2 connection, with checked release and guaranteed close. Regression tests cover concurrent runs, a >5s failure and external lock holders.
- Gate: unit **155 files / 1,838 passed**, integration **155 files / 2,281 passed** after refreshing only the six new empty golden tables, e2e **65 passed**, typecheck clean. Final reviewer APPROVE.

### pv3 M4 — wave 7 user pages/preferences (2026-11-26)

- Added personal bug/vote/request lists, `/my` UI, per-user last-visit tracking and the remaining 5.2 settings/profile controls. `20260101000045_m4_bug_user_last_visit` adds visit storage and per-login retention.
- Hardened red-first: 100-id/200-row bounds, shipped `en`/`no` language values, consistent read defaults, empty/stale bug-list preferences and atomic bulk profile saves through `POST /rest/setting/preferences`.
- Gate: unit **156 files / 1,841 passed**, integration **157 files / 2,348 passed**, e2e **69 passed**, typecheck clean. Final reviewer APPROVE; only advanced search and importer M4 remain before the milestone gate.

### pv3 M4 — wave 8 advanced search (2026-11-26)

- Added search metadata/UI and broad 5.2 quicksearch execution: status shorthands, inclusive operators, relation fields, regexp, relative/absolute dates and De Morgan negation.
- Recovered an aborted builder by inspecting its partial diff. Added direct execution specifications for operator mappings, all advertised fields, history old/new/actor/date semantics and private-activity filtering; corrected an invalid regexp test assumption to supported lookahead behavior.
- Final gate: unit **161 files / 1,982 passed**, integration **158 files / 2,371 passed** after updating the intentional OpenAPI vocabulary snapshot, e2e **75 passed**, typecheck clean. Final reviewer APPROVE. Word-operator breadth and large-ID-subquery scaling are follow-ups. Only importer M4 remains before the milestone gate.

### pv3 M4 — wave 9 importer (2026-11-26)

- Added M4 series/settings/shared-query/last-visit imports with real 5.2 columns, optional-source no-ops, ImportMap resolution, orphan warnings and idempotent second runs. `20260101000046_setting_value` adds legal values.
- Review hardening ensures source defaults overwrite differing seed values, all M4 tables appear in dry-run reports, null creators/footer drops/conflicts are loud, and file-mined old charts are explicitly out of scope. An aborted delegation was resumed by verifying its partial tests and implementation.
- Gate: unit **162 files / 1,990 passed**, integration **160 files / 2,389 passed**, e2e **75 passed**, typecheck clean. Final reviewer APPROVE. M4 is feature-complete; milestone gate remains.

### pv3 M4 gate — PASS (2026-11-27)

- Strict review over `8b309db..d7cb913` passed after red-first fixes for group-share escalation, series CGI conversion/repeated values, all-group category visibility, negated ranges, output caps, weekly windows, lock isolation and word operators. README and parity rows are current.
- Final gate: unit **163 files / 2,012 passed**, integration **160 files / 2,409 passed**, e2e **75 passed**, typecheck clean. No tests skipped or deleted. Non-blocking deferrals recorded in the M4 brief. **M5 is unblocked.**

### pv3 M5 feature slices (2026-11-27/28)

- Task 83: full role×event bugmail matrix with legacy opt-out compatibility, X-Bugzilla/thread headers, HTML/text and per-recipient locale/timezone. Unknown recipients are suppressed; all affected fixtures now register intended recipients.
- Task 84: component watching plus localized durable digests. `PendingDigestEntry` uses atomic claims, retry and flush-time visibility; scheduler is hard-off under test.
- Task 85: byte-safe MIME email-in with product/bug permissions, actor-scoped Message-ID dedup, attachment limits and resolution rules.
- Task 86: timezone/multi-search/group whines with group authorization, transactional creation and durable per-recipient `WhineDelivery` so retries never re-mail successes.
- Task 87: email_setting/component_watch/whine imports with direct-only group access, owner-first query resolution and transactional ImportMap pairs.
- Gates after all slices: unit **172 files / 2,241 passed**, integration **166 files / 2,485 passed**, e2e **75 passed**, typecheck clean. Each slice reviewer APPROVE; milestone gate pending.

### pv3 M5 gate — PASS (2026-11-28)

- Gate findings fixed red-first: canonical enabled-cell preference import (including negative events and legacy compatibility), live component watchers and `/profile/watch`, executable imported whine events/cadences, production header relations, email-in bugmail and `/profile/email`.
- Digest retention and flush-time timetracking re-checks are covered. Imported whines filter disabled recipients on every path. `8837126` final reviewer PASS, no critical findings; strict gate model unavailable due OpenRouter limit.
- Final gate: unit **173 files / 2,359 passed**, integration **172 files / 2,618 passed**, e2e **77 passed**, typecheck clean. Non-blocking component-watch product-name check, post-commit mail crash documentation and combined email-in mail remain. **M6 is unblocked.**

### pv3 M6 checkpoint (2026-11-28)

- REST bug fixtures and implementation landed with authorization hardening for attachment reads/private uploads/comment tags, atomic tags, input validation and transaction-consistent update responses. Full integration **173 files / 2,643 passed**.
- Shared services extracted for bugs/resources/auth with no behavior change. XML-RPC landed and its replay is **19/19 green**, but review requires inherited-method dispatch/body/error/filter/logout hardening. Auth RADIUS/environment/ordered chaining landed with network-error classification and MFA-stop follow-ups.
- Other REST builder and JSON-RPC builder were aborted; their partial fixtures/work is retained, not claimed complete. Typecheck was restored with visibility-safe product service methods and a projection type fix. Unit checkpoint **174 files / 2,370 passed**, typecheck clean.
- Baseline contract replay still has 7 pre-existing gaps (version/timezone/product/user/bug shapes and bodyless comment behavior). M6 is not approved.

### pv3 M6 completion and gate — PASS (2026-11-29)

- REST contract replay is fully green (28/28): version (reference install has `upgrade_notification` disabled), timezone, bug get/list/comment/attachment/history/See Also/tags, product/classification/component/group/user/field/parameters/extensions/time/last_audit_time/bug_user_last_visit. `Product.get` enforces the criteria requirement; `valid_login` is login-exempt and validates through the app auth provider.
- Bug shape now carries the recorded 5.2 fields with visibility redaction: dependencies are filtered, restricted duplicate targets are nulled, time tracking is group-gated, and `update_token` is issued by Typezilla's mid-air token service (normalized as volatile in the harness).
- XML-RPC review follow-ups landed: token-in-params authentication, `User.logout` token revocation, and include/exclude projection for User/Bug reads. New `test/integration/xmlrpcAuth.test-int.ts`.
- JSON-RPC and both real clients pass. The Python driver runs under the python-bugzilla venv; the "bugzilla-cli" specs use python-bugzilla's `bugzilla` CLI (INI tokenfile, stdin-fed attachment).
- Auth parity: compat/XML-RPC/JSON-RPC logins now use the boot-selected provider, so `user_verify_class` chaining and lockout apply to API transports.
- Test corrections, all documented: the `bug-comment` fixture regained the recorder body; replay seeds mirror the reference's admin-first ids, two description comments, reference groups and editbugs/timetracking membership; `update_token` is volatile; the reference install parameters (`maintainer`, `useclassification`, `requirelogin`, `upgrade_notification`) are seeded; real-client assertions match python-bugzilla's tokenfile and `{bugs:[...]}` JSON; the import golden gained only `Product.isOpen`.
- Gate: unit **174 files / 2372 passed**, integration **174 files / 2652 passed**, e2e **77 passed**, contract **4 files / 63 passed**, typecheck clean. Fidelity stays M7-scoped. **M7 is unblocked.**

### Post-M6 test-suite quality pass (2026-11-29)

- Consolidated duplicated coverage: bugmail role×event matrix reduced to wiring assertions (matrix owned by shared `emailSetting` and the integration matrix), `recipients.test.ts` folded into `recipientsParity.test.ts` with its ordering/first-spelling claims preserved, time-tracking transform cases merged.
- Replaced self-fulfilling/source-text checks: fidelity provenance is now a content fingerprint over the rows only `seed-bz52.pl` creates (the old `PROVENANCE` comment regex was self-fulfilling); the importer activity test imports the newly exported `UPDATABLE_FIELDS` instead of regex-parsing `bugRepository.ts`; static page-wiring scans that duplicated e2e were removed while rendering-safety and i18n usage checks stayed.
- Relocated mis-scoped e2e: bug-list sorting/pagination moved from `voting.spec.ts` to `buglistFeeds.spec.ts`; combined journeys split into focused specs (charts, mass change, reports/whining).
- Made flaky or conditional assertions deterministic: concurrent-vote invariant kept and a deterministic `ConflictError` test added; duplicate mailbox-leak tests removed; `truncateAll` row-clearing coverage added. Weak checks strengthened (semver `VERSION`, exact URL-like quicksearch shape, cwd-independent source paths).
- One source edit only: `UPDATABLE_FIELDS` is exported from `bugRepository` for the importer test; no behavior changed.
- Gate: unit **172 files / 2197 passed**, integration **173 files / 2620 passed**, e2e **79 passed**, typecheck clean. Fidelity (not a gate) **14 passed / 4 expected M7 red**, provenance green.

### Integration-suite speedup (2026-11-29)

- Profiled the ~33-minute integration run: each test's `beforeEach` truncated all 70 tables one statement at a time, measuring **1319 ms per reset** (~19 ms per `TRUNCATE`, each recreating an InnoDB tablespace) — the dominant cost.
- `truncateAll` now reuses one cached connection per worker schema (`createCachedConnect`, closed per file in the setup's `afterAll`), counts every table in one batched multi-statement round trip, truncates only tables that hold rows or whose `AUTO_INCREMENT` was raised (so strict-id specs still restart at 1), and skips the truncate round trip for a clean schema.
- Red-first unit contracts cover connection reuse/close/retry, single batched count round trip, selective truncation, FK-check ordering, and the clean-schema no-op.
- Measured: reset **1319 ms → 3.5 ms** clean / ~80 ms with 4 dirty tables; full integration suite **1980 s → 474 s** (4.2×), same **173 files / 2620 passed**. Unit **172 files / 2204 passed**, e2e **79 passed**, typecheck clean.

### pv3 M7 completion and gate — PASS (2026-11-30)

- **Importer completeness (tasks 108/110).** Two fidelity-harness false failures were corrected: `profile_setting`/`bug_user_last_visit` comparisons must resolve target user ids to emails before matching source `profiles.userid` (source ids start at 2, target ids at 1), and the profile-setting target table is `UserSettingPreference`, not `UserSetting`. The genuine missing feature was Bugzilla's `watch` table, now imported into `WatchUser` through the user ImportMap with `ORPHAN_ROW` warnings, dry-run counts and idempotent reruns. Fidelity is **18/18**, including the five core entities, the content-fingerprint provenance and every 5.2 feature area.
- **Full 5.2 DTD export (task 109/111).** `GET /bug/:idOrAlias/export.xml` now emits `show.xml.tmpl`'s document: XML prologue, bugzilla DTD doctype, `<bugzilla version urlbase maintainer exporter>`, every core bug field (`reporter_accessible`, `cclist_accessible`, `classification_id`, `classification`, aliases, relationships, times, groups, flags, custom fields), comments with 0-based `comment_count` assigned before privacy filtering, attachments with `ispatch`, base64 `<data>` and nested flags. Bug activity is not part of the 5.2 XML format and is no longer exported. Private comments/attachments/bytes/attachment flags are insider-only; timetracking fields are `timetrackinggroup`-only; invisible products and per-bug groups still 404. Reviewer-found fixes landed red-first: attachment flags are never leaked at bug level or duplicated; DATE and BUG_ID custom values export; metadata DB failures return the normal 500 envelope; DTD comment whitespace is preserved; members always receive the complete time triplet.
- **`importxml` (tasks 109/111).** `--from-xml` auto-detects real 5.2 DTD documents (legacy row-shaped XML still supported) and imports through the existing writer pipeline after resolving user emails and product/component/version/keyword/flag-type/group names against the target DB. Unknown products/components fail loudly; unknown users fall back to `exporter`; unknown keywords/flags/groups warn and skip. Accessibility flags round-trip and a second import of the same document is idempotent.
- Test corrections (documented, not weakenings): fidelity id/table fixes; DTD attachment attribute-order regexes; XML activity expectations removed because 5.2 has no activity; the importxml dependency assertion corrected to Bugzilla's `dependson` orientation (blocker = dependson); exact-opening-tag and scoped-flag assertions replace substring checks that collided with `cclist_accessible`/`type_id`.
- Deliberate non-blocking limitations: attachment `delta_ts` = createdAt; `actual_time` computed on export, not imported; no `bug_file_loc` column; DTD `cf_*` not imported; DTD `error`-attr bugs skipped; unknown keyword/flag-type/group rows warn+skip; `comment_sort_order` omitted (optional in DTD); `bz_schema` remains unverified.
- Gate (task 112): unit **174 files / 2245 passed**, integration **174 files / 2635 passed** (484 s), e2e **79 passed**, fidelity **18/18**, typecheck clean. Contract skipped (M6 fixtures untouched). **M7 is approved; M8 is next.**

### pv3 M8 completion and release gate — PASS (2026-12-01)

- **Parity matrix closed (task 113).** Every one of the 294 rows in the four fragments is assessed: 233 done, 49 partial, 10 missing, 2 deferred/N/A. Residual gaps are explicit non-blocking justifications in place (`docs/parity/bugzilla-5.2-matrix.md`): per-user preference effects, admin UI depth (editvalues/editworkflow/editsettings REST-complete but no dedicated page), transport-only RPC methods, admin `audit_log`/`profiles_activity`, `bz_schema`, free-form bug tags, and legacy `page.cgi`/OpenSearch/testagent. `FlagType` ownership was reassigned to task 37.
- **Security audit (task 114).** `docs/security-audit.md` inventories the visibility model, every `canSeeBug`/`canViewBugRow` call site, auth/sessions, admin gates, rate limiting, secret masking, mail recipients and output escaping. Critical finding fixed red-first: `applyBugUpdate` checked product `editBugs` but not per-bug group visibility, so an editor outside a bug's group could update a restricted bug. Added failing tests in `bugGroupsRead.test-int.ts` (non-member PUT → 404 and row unchanged; member PUT → 200), then a `canViewBugRow` guard before any mutation. Two existing rejection tests (`privateActivitySecurity`, `bugMoveClose`) were corrected 403 → 404 because the old status relied on the vulnerability; both keep their rejection/no-write invariants.
- **Performance (tasks 115/117).** New `apps/server/test/perf/benchmark.test-int.ts` + `vitest.config.perf.ts` + `pnpm test:perf` seed 100k bugs and measure the hot read paths. Quicksearch 205 ms, chart search 194 ms, grouped report 251 ms, CSV 10k 354 ms, Atom 194 ms; long format was **66.9 s** because it loaded comments/attachments per bug, now **8.8 s** via two chunked bulk queries (7.6×) with identical output. `docs/perf-baseline.md` records before/after and the non-perf observation that bare quicksearch does not search comments (SET-012 gap).
- **Documentation (task 116).** README gained the perf command, security-review pointer and parity-status/limitations section; `STATUS.md`, `current.md`, the parallel plan and this log record the release state.
- **Final gate (task 118):** unit **174 files / 2245 passed**, integration **174 files / 2637 passed** (484 s), e2e **79 passed**, contract **4 files / 63 passed** (real-client venv), fidelity **18 passed**, typecheck clean. **Program complete.**
