# Typezilla status

One-glance project state. Update at every wave and milestone gate.

## Demo auto-update and session close-out (2026-12-15)

The private demo now reflects code changes automatically while developing, and
this is the default behavior whenever the demo is running:

- `scripts/demo-watch.mjs` (new, run via `corepack pnpm demo:watch`) watches
  `apps/web` and `packages`, rebuilds the web app after changes settle (1 s
  debounce), and restarts `typezilla-demo-web` when the unit is active; failed
  builds leave the previous build serving. Debounce and ignore rules are pinned
  by `test/tooling/demoWatch.test.ts` (10 tests).
- New systemd user unit `typezilla-demo-watch.service` runs the watcher
  persistently (enabled at login), and `typezilla-demo-web.service` gained
  `Wants=typezilla-demo-watch.service` so starting the demo starts the watcher.
- `typezilla-demo-api.service` now runs `tsx watch src/server.ts`, so API and
  shared-package changes reload the server without a rebuild.
- All three paths were verified live: touching a server source restarted the
  API, touching a web source rebuilt and restarted the web demo (~5 s), and the
  watcher rebuilt the demo automatically when an unrelated change was reverted.

End-of-day gates: unit 194 files / 2355 passed, integration 174 files / 2640
passed (481 s), e2e 96 passed (2.7 m), typecheck clean (exit 0), `docs:check`
5 files / 44 tests, biome format/lint clean on changed files (pre-existing
repository warnings retained). The e2e run followed the documented procedure
(stop demo services + watcher, run, restart); all three units are active again.
The future-parity `test:contract`/`test:fidelity` suites are intentionally
separate and were not run as end-of-day gates.

Note on working-tree state: uncommitted site-footer work (component, layout
wiring, CSS, and test) from an earlier session was present in the tree and was
reverted at the owner's request before these gates ran; it was never committed.

## Session close-out verification (2026-12-15)

End-of-day gates for the product-gap and docs-site session: unit 193 files / 2345 passed, integration 174 files / 2640 passed, e2e 96 passed (91 prior + 5 new docs specs), typecheck clean (exit 0), `docs:check` 5 files / 44 tests, biome format/lint tests green (lint retains the pre-existing repository warnings, including the pre-existing `biome.json` `recommended`-field deprecation notice). The future-parity `test:contract`/`test:fidelity` suites are intentionally separate and were not run as end-of-day gates.

## Product gaps and rendered docs site (2026-12-15)

This session closed the last three open items in `docs/plans/current.md`, each TDD red-first and reviewer-gated:

- **MFA recovery codes (product gap).** The web enrollment flow no longer discards the recovery codes generated at activation: `mfaActivateAction` returns `{ recoveryCodes }` from `POST /auth/mfa/activate` (error path unchanged, with a duplicated `error` query parameter removed), and the new `apps/web/src/app/login/mfa/ActivateForm.tsx` client component (`useActionState`) renders the codes exactly once with a continue link to `/profile` or `/login?mfa=activated`. `login.mfaRecoveryCodes*` i18n keys added in en and no. `docs/user/account/mfa.md` updated; the API-only caveat is gone.
- **Charts multi-series (product gap).** The charts page now fetches each selected series separately and renders one polyline plus table per series. This matches the real API contract — `GET /rest/chart/data` aggregates comma-joined ids into a single summing line (now pinned by an integration test in `apps/server/test/integration/charts.test-int.ts` so web mocks cannot drift). An initial implementation with a self-fulfilling test (mocking a multi-line response the server never produces) was caught by the reviewer and redone. `docs/user/reports/charts.md` updated; the single-series caveat is gone.
- **Rendered docs site (deferred scope item).** `docs/user/` is now served as a rendered site at `/docs` in apps/web — a Next.js optional catch-all server component rendering the markdown with `marked` (the only new dependency; the shared comment renderer covers only a comment-subset grammar). Relative `.md` links are rewritten to `/docs/...` routes (anchors, queries, and `../` back-links handled; links resolving outside `docs/user` render as plain text). Containment is filesystem-canonical (`realpathSync`, regular files only, symlink escapes 404) — `docs/user/api/rpc.md`'s out-of-tree parity references motivated the plain-text rule. Every page renders a section sidebar; the site nav gained a `Documentation` entry (audience all, en + no) after `/bugs`; the ordered-href expectations in `apps/web/test/nav/registry.test.ts` were extended additively. Five new e2e specs cover index render, deep pages, rewritten links, signed-out nav, and 404s.

## Session close-out verification (2026-12-22)

Full end-of-day gates for the documentation session: unit 187 files / 2322 passed, integration 174 files / 2639 passed, e2e 91 passed, typecheck clean (exit 0), format/lint clean (pre-existing warnings only), `docs:check` 5 files / 44 tests. The e2e run followed the documented demo procedure (stop `typezilla-demo-web`/`typezilla-demo-api`, run, restart); both demo services were restored and are listening on 127.0.0.1:3100/3001. The future-parity `test:contract`/`test:fidelity` suites are intentionally separate and were not run as end-of-day gates.

## User documentation, milestones 3 and 4 (2026-12-22)

M3+M4 of `docs/plans/end-user-docs.md` completed the guide: an admin section (`docs/user/admin/` — products, product details, group controls, classifications, users, params, custom fields, flag types, keywords) and an API reference (`docs/user/api/` — authentication/envelopes/rate limits, REST bugs/search/users/misc, and the JSON-RPC/XML-RPC parity transports), with `index.md` navigation. New invariants: `test/tooling/docs/apiReference.test.ts` builds the Fastify app with no database (onRoute hook over `app.ready()`, 243 runtime routes) and asserts every endpoint documented in an `## Endpoints` table exists at runtime — a subset check, since the docs intentionally skip `/rest/v1` compat and hidden admin routes; admin feature invariants pin `PARAM_PANELS`, `CUSTOM_FIELD_TYPES`, and `GROUP_CONTROLS` to `docs/user/admin/{params,custom-fields,product-groups}.md`. Admin docs document honestly which mutations are API-only (deletes, flag-type extras, user administration). Docs are content-complete per the plan; M1/M2 details below. The first M3+M4 gate failed on sample and contract inaccuracies; the retry round added sample-level invariants to `apiReference.test.ts` (chart operators ⊆ `OPERATORS`, notification events ⊆ `NOTIFICATION_EVENTS`, numeric email-matrix keys, required six API pages) and corrected content: chart operator `equals` (not `is`), notification/email-matrix sample keys, select-param values, RPC return shapes (`Bug.search`/`Bug.create`/`Bugzilla.time`, no XML-RPC `quicksearch`), auth response shapes, whine scheduling semantics (ISO `dayOfWeek`, local `hourUtc`, one recipient group), saved-search visibility modes, admin read-vs-mutate authorization wording, `Votes to confirm`/`Save vote policy` labels, version/milestone creation procedures, and route-specific pagination defaults. A second gate round left four findings, fixed in the approved final round: flag-type permissions are tiered (signed-in read, `editbugs` create, administrator edit), JSON-RPC `total_matches` is projection-based, XML-RPC `Bug.search` does not apply `exclude_fields`, and the sample invariants were tightened (URL-encoded charts decoded and validated, param values checked against the registry via `validateParameterValue`, positive match-count assertions against vacuous passes) with the plan's sample-validation scope statement corrected to enum/format level.

## User documentation, milestone 2 (2026-12-22)

M2 of `docs/plans/end-user-docs.md` delivered 25 new pages under `docs/user/`: the full bugs set (file, edit, comment, attachments, flags, keywords, votes, dependencies, clone), search set (quick, specific, saved, buglists, export), my pages (my-bugs, requests, votes), notifications (email-prefs, whines, watching), account (profile, MFA), and reports (weekly, duplicates, charts); `index.md` navigation updated. Every procedure was verified against the real UI components and e2e specs — the docs explicitly say when a capability is API-only (attachment upload, flag setting, some whine fields) rather than inventing UI. Three new docs-as-code invariants in `test/tooling/docs/featureInvariants.test.ts` pin saved-search sharing options, whine schedule fields, and notification events to code — all three now inspect runtime definitions (`savedSearchVisibilityWhere` builder exported from `savedSearchRepository.ts`, the exported `createWhineBody` zod schema, and `NOTIFICATION_EVENTS`) rather than parsing source text. Gate-review rounds corrected doc-vs-app mismatches (MFA enrollment and recovery codes, single-series charts, vote-count wording, group-sharing rules, button labels, empty weekly windows, words-only search's 50-bug preview limit) and moved passive-voice sentences to active voice. Milestone 1 details below. Remaining: admin guide (M3), API reference (M4).

## User documentation, milestone 1 (2026-12-22)

End-user documentation started under `docs/user/` following the Google Developer Documentation Style Guide; plan is `docs/plans/end-user-docs.md`. Milestone 1 delivered the get-started set (landing page, concept overview, create-account, first-bug tutorial) and the bug lifecycle reference. A docs CI gate (`corepack pnpm docs:check`) enforces mechanical style rules via `.markdownlint.json` (MD013 line length, MD025/MD040/MD041, custom TZ001 sentence-case headings), checks internal links and `/`-rooted links against the real `apps/web/src/app` routes, and pins the lifecycle tables in `docs/user/bugs/lifecycle.md` to the workflow unions and `TRANSITIONS` map in `packages/shared/src/workflow/index.ts` (docs-as-code invariant; the doc cannot drift from the code without a test failing). Two milestone-gate review rounds fixed checker coverage gaps (all-docs enumeration, strict config validation, MD041 first-line semantics) and tutorial inaccuracies (activation via emailed link, Save changes, Duplicate of). Remaining milestones: bugs/search/notifications/reports/account pages (M2), admin guide (M3), API reference (M4).

## Cloudflare demo and Mozilla-inspired UI (2026-12-11)

A private working demo is deployed at **https://typezilla-demo.robbiebow.com** through the existing Cloudflare Tunnel and Nginx Basic Auth, with persistent local Next/Fastify services and a separate `typezilla_demo` database. Operations, privacy, mail limitations, rebuild commands, and public-launch prerequisites are in `docs/demo-cloudflare.md`.

The UI milestone added global quick search, Open/Closed/All filters, sortable headers, compact responsive bug lists, grouped Status/People/Tracking/Attributes metadata, structured comment headers, en/no strings, and accessible focus states. A Chrome DevTools MCP UX walkthrough then improved list toolbars and changed metadata to a responsive two-column layout; before/after screenshots and findings are in `docs/ux-review-2026-12-11.md`. The implementation plan is `docs/plans/mozilla-inspired-ui.md`.

Final gates: **181 unit files / 2276 passed**, **90 e2e passed**, typecheck/lint/format/production build green; production search/filter/sort/detail/permalink/mobile checks passed. Lint retains the existing repository warnings.

## Admin params page fix and admin nav gating (2026-12-12)

Two changes landed on top of the 2026-12-11 demo deployment:

- **`/admin/params` 500 fixed.** The Next.js page read its rows off
  `res.body.params`, but the documented `GET /rest/param` contract (see
  `apps/server/test/integration/params.test-int.ts`) wraps them as
  `{ data: { params, total } }`, so `res.body.params` was `undefined` and the
  server component crashed with a `TypeError` (`Cannot read properties of
  undefined (reading 'map')`), rendering the Next.js error shell. The page now
  consumes the documented envelope through a typed `ParamListBody`; a rendering
  regression test (`apps/web/test/adminParamsPage.test.ts`) pins the contract
  and failed red-first with the exact production error. The demo web service
  was rebuilt (`next build`) and restarted; the page returns 200 with all 17
  panels and stored values.
- **Admin nav links gated on `admin` group membership.** `GET /auth/me` now
  reports an `isAdmin` flag (membership of the server's `admin` group), and the
  root navigation renders `/admin/*` links only for signed-in admins (new
  `audience: 'admin'` in the nav registry). Non-admins no longer see admin
  links; the routes themselves were already 403-gated server-side.

Gate re-run from the repository root after both changes: **unit 182 files /
2278 passed**, **integration 174 files / 2639 passed**, **e2e 91 passed**,
**typecheck clean**.

## Where we are

Post-v1 M5 (voting), pv2 (`pv2-018`), pv3 M1, **pv3 M2** and **pv3 M3** are **done**, approved, and committed. M2's blocker (the `fielddefs.value_field_id` fidelity correction) and all review findings were resolved red-first before approval, including the carried MTA follow-up: the mail queue and the `whinedays` nag guard are now database-backed (`MailQueueEntry`, `WhineNagState`). M0's reference harnesses and 294-row inventory are assembled, with remaining row assessments scheduled by milestone. All pv3 M3 feature slices are implemented: time tracking, See Also, comment features, moves/closes/dupes, mass change and templates, the dependency tree/graph, the patch viewer/interdiff, and the M3 schema/importer. The final M3 hardening wave also landed: compat update diffs are correlated per request, and the database-backed MTA state has retention. M3 passed its milestone gate and is signed off. **pv3 M4 is done, approved, and committed** (`docs/plans/pv3-020-m4.md`): search/lists/reports/charts, request queues, user pages/preferences and importer M4 all passed the final gate. **pv3 M5 is done, approved, and committed**: mail parity, component watching/digests, email-in, whines and importer M5 passed final review. **pv3 M6 is done, approved, and committed**: REST bug/other-resource contracts, XML-RPC, JSON-RPC, auth parity, the shared service layer and both real clients (`python-bugzilla` and its `bugzilla` CLI) pass the contract gate. A post-M6 **test-suite quality pass** then consolidated duplicated coverage, replaced source-text/self-fulfilling assertions with behavior or exported values, relocated mis-scoped tests, and made flaky order/concurrency assertions deterministic; all four required gates are green (see below). **pv3 M7 is done, approved, and committed**: importer fidelity is 18/18 against the 5.2 reference dump (including watch rows, profile settings and last visits), the full 5.2 DTD XML export carries attachment data, flags, accessibility/classification, per-comment ordinals and timetracking redaction, and `--from-xml` imports real 5.2 DTD documents by resolving names/emails against the target. **pv3 M8 is done, approved, and committed**: the 294-row Bugzilla 5.2 parity matrix is closed with every row assessed and residual gaps explicitly justified, a permission-path security audit was completed (one critical write-side visibility gap fixed red-first), a 100k-bug performance benchmark was added and its one measured bottleneck fixed (long bug-list format 66.9 s → 8.8 s), and documentation is current. All release gates are green.

## Milestones

| Milestone     | Scope                                                                                                                                    | Status          | Gate counts (unit / integration / e2e) |
| ------------- | ---------------------------------------------------------------------------------------------------------------------------------------- | --------------- | -------------------------------------- |
| v1 M0–M14     | Core bug tracker, REST parity, web UI                                                                                                    | Done            | 342 / 507 / 11                         |
| pv1 M1        | Bugzilla parity fields, audit completeness                                                                                               | Done            | (see v1-002, pv1-011 briefs)           |
| pv1 M2        | Bugzilla 5 importer                                                                                                                      | Done            | (see pv1-012 brief)                    |
| pv1 M3        | Custom fields                                                                                                                            | Done            | 843 / 1050 / 24                        |
| pv1 M4        | CSV export, reports, whining                                                                                                             | Done            | 935 / 1147 / 25                        |
| pv1 M5        | Voting                                                                                                                                   | Done            | 1015 / 1268 / 39                       |
| pv2 (pv2-018) | Parity gaps: impersonation, XML import/export, localization, LDAP, reassign mail, whine multi-instance, extension hooks, /rest/v1 compat | Done (approved) | 1248 / 1337 / 41                       |
| pv3 M1        | Per-bug groups, account security/recovery, MFA, private attachments, M1 importer                                                         | Done (approved) | 1369 / 1551 / 41                       |
| pv3 M2        | Admin configuration, sanity checks, M2 importer, parameter effects                                                                       | Done (approved) | 1572 / 1875 / 46                       |
| pv3 M3        | Bug features: time tracking, See Also, comments, moves/closes, mass change, dep tree, patch viewer, M3 importer                          | Done (approved) | 1800 / 2175 / 59                       |
| pv3 M4        | Search, lists, reports, charts, request queue, user pages, importer M4                                                                   | Done (approved) | 2012 / 2409 / 75                       |
| pv3 M5        | Mail parity, watching, digests, email-in, whines, importer M5                                                                            | Done (approved) | 2359 / 2618 / 77                       |
| pv3 M6        | REST, XML-RPC, JSON-RPC, auth and real-client contracts                                                                                  | Done (approved) | 2372 / 2652 / 77                       |
| pv3 M7        | Importer completeness, full 5.2 DTD XML export, `importxml`                                                                              | Done (approved) | 2245 / 2635 / 79                       |
| pv3 M8        | Matrix closure, security audit, perf benchmark/fixes, docs, release gate                                                                 | Done (approved) | 2245 / 2637 / 79                       |

## Release state (post-M8 gate, 2026-12-01)

pv3 M8 closed the program. The 294-row parity matrix is assessed (233 done,
49 partial, 10 missing, 2 deferred/N/A); every partial/missing row carries an
explicit non-blocking justification. The security audit found and fixed one
critical write-side per-bug group visibility gap. The performance benchmark
found one real bottleneck (long bug-list format), fixed 7.6×.

- `corepack pnpm test` — **174 files, 2245 passed, 0 failed**
- `corepack pnpm test:integration` — **174 files, 2637 passed, 0 failed** (484 s)
- `corepack pnpm e2e` — **79 passed, 0 failed**
- `corepack pnpm test:contract` — offline by default (the real-client file is
  excluded); the previous M8 counts were 4 files, 63 passed with
  `TYPEZILLA_CLIENT_PYTHON` pointing at the python-bugzilla venv. The
  real-client suite is a manual gate via `test:contract:clients` and is not in CI.
- `corepack pnpm test:fidelity` — **18 passed, 0 failed**
- `corepack pnpm typecheck` — clean
- `corepack pnpm test:perf` (not a release gate) — 100k bugs; long format
  66.9 s → 8.8 s, every other measured path < 0.5 s. See
  `docs/perf-baseline.md`.
- Real-client prerequisites: `pipx install python-bugzilla`;
  `TYPEZILLA_CLIENT_PYTHON=<python-bugzilla venv>/bin/python` (this workstation:
  `/home/robbie/.local/share/pipx/venvs/python-bugzilla/bin/python`), optional
  `TYPEZILLA_BUGZILLA_CLI`. The real-client suite (`test:contract:clients`) is a
  manual gate only — it is not run in CI.

## CI (pv3-021, 2026-12-05)

`.github/workflows/ci.yml` now has a `quality` job (`format:check` + `lint`, no
database) and the `test` job runs the offline `test:contract` and `test:fidelity`
gates after `test:integration`. The real Python client suite is deliberately not
in CI. Branch protection is a repo-admin setting: administrators must mark the
`quality` and `test` jobs as required checks; the `test` job includes the
contract/fidelity gates. Adding the jobs does not enforce merges.

## pv3 M8 final gate review

The M8 gate ran on 2026-12-01 with every required suite green (counts above).

- **Parity matrix closed (task 113).** All four fragments now assess every row;
  the index records done/partial/missing counts and the accepted gaps
  (preference effects, admin UI depth, transport-only RPC methods, admin audit
  tables, `bz_schema`, free-form bug tags, legacy static/OpenSearch pages).
  FlagType ownership was reassigned to task 37 as required.
- **Security audit (task 114).** Reviewed every permission path and
  `canSeeBug` call site (`docs/security-audit.md`). Critical finding:
  `applyBugUpdate` enforced product edit rights but not per-bug group
  visibility, so an editor outside a bug's group could update a restricted bug.
  Regression tests were added red-first; the guard now returns 404 before any
  mutation. Two existing tests were corrected from 403 → 404 because the old
  status depended on the vulnerability (the no-existence-leak envelope is the
  intended contract); their rejection invariants are unchanged.
- **Performance (tasks 115/117).** Added `apps/server/test/perf/benchmark.test-int.ts`
  (100k bugs) plus `pnpm test:perf` and `docs/perf-baseline.md`. Quicksearch,
  chart search, reports, CSV and feeds are all < 0.5 s. The long bug-list format
  was 66.9 s for 10k bugs due to per-bug comment/attachment queries; bulk
  loading cut it to 8.8 s with identical output.
- **Documentation (task 116).** README gained the perf command, security
  review pointer and parity-status section; this STATUS, the execution/parallel
  plans and `current.md` record the release state.
- **Final gate (task 118).** All suites green; no open critical findings.

## Test-suite quality pass (2026-11-29)

A whole-suite quality pass ran after the M6 gate. No product behavior changed
(the only source edit exports `UPDATABLE_FIELDS` from `bugRepository`); the work
is test-only plus that export. All four required gates were re-run from the repo
root afterward and were green.

- **Duplicated coverage consolidated.** The bugmail role×event matrix is no
  longer re-asserted in unit wiring tests (it lives in the shared
  `emailSetting` tests and the integration matrix); `recipients.test.ts` was
  deleted after its ordering/first-spelling claims moved into
  `recipientsParity.test.ts`; time-tracking transform cases were merged.
- **Self-fulfilling/source-text assertions replaced.** The fidelity
  `PROVENANCE` comment regex (which any dump could satisfy) became a content
  fingerprint over rows only `seed-bz52.pl` creates. The importer activity
  test now imports `UPDATABLE_FIELDS` instead of regex-parsing the repository
  source. Static page-wiring scans that duplicated e2e behavior were removed
  while rendering-safety and i18n usage checks stayed.
- **Mis-scoped tests relocated.** Bug-list sorting/pagination moved from
  `voting.spec.ts` to `buglistFeeds.spec.ts`; combined e2e journeys were split
  into focused specs (charts, mass change, reports/whining).
- **Flaky/conditional assertions made deterministic.** The concurrent-vote
  test now asserts only its invariant and a second deterministic test pins the
  losing cast's `ConflictError`; duplicate "mailbox did not leak" tests were
  dropped; a `truncateAll` row-clearing test was added.
- **Weak assertions strengthened.** `VERSION` is checked as semver, URL-like
  quicksearch results are compared exactly, and source scans resolve paths
  test-file-relative so they work from any cwd.

Removed claims were checked against surviving suites (for example `OPEN`/`ALL`
shorthand and single-quoted field values are covered in
`advancedQuicksearch.test.ts`). Counts at that point: unit **172 files / 2197
passed**, integration **173 files / 2620 passed**, e2e **79 passed**, typecheck
clean.

### Integration-suite speedup (2026-11-29)

The integration suite took ~33 min (`1980 s`) because every test's `beforeEach`
reset truncated **all 70 tables** one statement at a time: a full reset was
**~1.3 s** (about 19 ms per `TRUNCATE`, each recreating an InnoDB tablespace),
which dominated the run.

`truncateAll` now:

- reuses **one cached connection per worker schema** (`createCachedConnect`,
  closed per file by the setup's `afterAll`) instead of connecting per test;
- counts every table in **one batched multi-statement round trip**;
- truncates **only dirty tables** — one holding rows, or one whose
  `AUTO_INCREMENT` was raised by earlier tests, so strict-id specs still see ids
  restart at 1 — in a single multi-statement round trip with FK checks off;
- skips the truncate round trip entirely for an already-clean schema.

Measured on this machine: full reset **1319 ms → 3.5 ms** (clean) / ~80 ms
(4 dirty tables). Full integration suite **1980 s → 474 s** (4.2×), same **173
files / 2620 tests** passing. Unit counts rose to **2204** with the new helper
contracts; typecheck clean and e2e **79 passed**.

## pv3 M7 final gate review

The M7 gate ran on 2026-11-30 with every required suite green: unit **174 files / 2245 passed**, integration **174 files / 2635 passed**, e2e **79 passed**, fidelity **18/18**, typecheck clean. Contract was skipped because M6 fixtures were untouched.

- **Importer completeness.** The fidelity harness had two false failures (target user ids used as source ids; the profile-setting target table is `UserSettingPreference`), now corrected with email-based id resolution. The genuine missing feature — Bugzilla's `watch` table — now imports into `WatchUser` through ImportMap with orphan warnings and idempotent reruns. Fidelity is 18/18, including all five core entities, the provenance fingerprint and every 5.2 feature area.
- **Full DTD XML export.** `GET /bug/:idOrAlias/export.xml` emits the Bugzilla 5.2 `show.xml.tmpl` document: DTD doctype and `<bugzilla>` metadata, all core fields (including `reporter_accessible`, `cclist_accessible`, `classification_id`, `classification`), per-comment 0-based `comment_count` with private gaps, attachment metadata plus base64 `<data>` bytes, `ispatch`, bug and attachment flags, groups, CCs, keywords, dependencies, duplication, custom fields (BUG_ID and DATE values), and the time triplet. Bug activity is not part of the 5.2 XML format and is no longer exported. Private comments, attachments, bytes and attachment flags remain insider-only; timetracking fields are member-only; invisible products/bugs still 404.
- **`importxml`.** `--from-xml` auto-detects the real 5.2 DTD format (the legacy M2 row-shaped XML still works) and imports through the existing writer pipeline, resolving user emails and product/component/version/keyword/flag-type/group names against the target DB. Unknown products/components fail loudly; unknown users fall back to `exporter`; unknown keywords/flags/groups warn and skip. The same document re-imports idempotently, and accessibility flags round-trip.
- **Documented limitations (non-blocking).** Attachment `delta_ts` uses `createdAt` (no update column); `actual_time` is computed on export rather than imported; there is no `bug_file_loc` column; DTD `cf_*` elements are not imported; DTD `error`-attribute bugs are skipped; unknown keyword/flag-type/group rows warn and skip; `comment_sort_order` is omitted (optional in the DTD); `bz_schema` remains unverified for matrix closure.

## pv3 M6 final gate review

The M6 gate ran on 2026-11-29 with every suite green: unit **174 files / 2372 passed**, integration **174 files / 2652 passed**, e2e **77 passed**, contract **4 files / 63 passed**, typecheck clean. Fidelity remains M7-scoped.

- REST: every committed `rest/*` and `rest/other/*` fixture replays green (version, timezone, bug get/list/comment/attachment/history/See Also/tags, product/classification/component/group/user/field/parameters/extensions/time/audit/bug-user-last-visit). `Product.get` now enforces the 5.2 criteria rule; `valid_login` is login-exempt and validates credentials through the app auth provider.
- Bug shape: detail/list responses carry the recorded 5.2 fields (time tracking, dependencies, CC/creator details, classification, accessibility, update token) with visibility and time-tracking redaction applied.
- XML-RPC: token-in-params authentication, `User.logout` revocation and `include_fields`/`exclude_fields` projection are covered by `test/integration/xmlrpcAuth.test-int.ts`.
- JSON-RPC and both real clients (`python-bugzilla` API and its `bugzilla` CLI) pass login/query/create/update/attach; the CLI tokenfile is the INI cache and stdin is fed for attachment uploads.
- Auth: compat/XML-RPC/JSON-RPC logins pass the boot-selected provider, so `user_verify_class` (DB/LDAP/RADIUS) chaining and lockout apply to API transports too.
- Test corrections (documented, not weakenings): the `bug-comment` fixture regained the recorder's body; replay seeds mirror the reference's admin-first ids, description comments and editbugs membership; `update_token` is normalized as volatile; reference install parameters are seeded explicitly; real-client assertions match python-bugzilla's actual tokenfile/JSON output.
- The import golden gained only the M6 `Product.isOpen` column.
- Replay seeds were made deterministic for the reference's id layout; no product code was changed to satisfy a fixture without contract evidence.

## pv3 M5 final gate review

`8837126` passed on 2026-11-28. The strict gate model was unavailable (OpenRouter token limit), so the standard reviewer performed the final pass and found no critical issues. Imported opt-outs, component watches, imported whines and production headers all execute correctly; email-in and profile email/watch UIs are complete. Non-blocking follow-ups: hide restricted product names from component-watch writes, document post-commit mail crash windows, and consider combined email-in messages.

## pv3 M4 final gate review

`8b309db..d7cb913` passed on 2026-11-27 with no critical findings and all suites green. Final fixes covered group-only sharing, CGI series conversion, all-group category visibility, negated ranges, output truncation, weekly windows, deterministic collection locks and word semantics. Deliberate deferrals: `remaction`, API-key/permissions web tabs, file-mined old-chart migration, negated `anyexact`/word clauses inside OR groups, large-ID subqueries and long-format batching.

## pv3 M3 final gate review

The gate ran locally over `7c07dec..HEAD` (173 files, +21,979/−1,163) plus the hardening wave left uncommitted on top. All four suites were green before sign-off: **150 files / 1,800 unit**, **144 files / 2,175 integration**, **59 e2e**, typecheck clean. TDD discipline held: no test file was deleted or skipped, and the only removed assertions were documented contract corrections (private comments are insider-only, non-insiders get `not found` rather than `forbidden` on private-comment edits, and the fidelity fixtures now use the real 5.2 `BugSeeAlso.url` / `BugCommentTag.commentId` column names).

The hardening wave itself was reviewed before the gate and approved with no critical findings; its two warnings were fixed red-first:

- **Correlation, not a wider watermark.** Same-identity concurrent compat updates could still attribute each other's activity rows, because the diff filtered only by `id > maxBefore` plus actor email. Every activity row now carries the originating request's `BugActivity.requestId` (UUID seeded in the existing actor ALS; caller-supplied ids preserved), and `PUT /rest/v1/bug/:id` returns only its own rows. Legacy/imported rows keep `NULL` by design — no backfill — and three regression specs pin different-actor, same-actor-different-request, and unstamped-legacy rows. `requestId` is never serialized.
- **Retention for MTA state.** `MailQueueEntry` and `WhineNagState` had no cleanup, so delivered/abandoned mail and the whine nag marker grew forever. `runRetention(now)` deletes only terminal mail rows strictly past `mail_queue_retention_days` and resets — never deletes — the nag singleton's stale `lastNagDay` past `whine_nag_retention_days`. Both are MTA parameters defaulting to 7 days, served by an hourly unref'd scheduler started after `listen` (never on import, hard-off under `NODE_ENV=test`). Invalid or negative values disable just that prune; one prune's failure does not block the other.

The only gate suggestion was documentation: README's feature table did not list See Also or the MTA retention parameters. Both are now documented.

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

- pv3 M4 (non-blocking): finish word-operator breadth and replace large materialized regexp/history ID lists with subqueries.

- pv3 M3 (closed): same-identity concurrent compat updates no longer cross-contaminate their `changes`. Every activity row is stamped with the originating request's `BugActivity.requestId` (seeded in the existing actor ALS), and `PUT /rest/v1/bug/:id` attributes only its own rows. Imported/legacy rows stay `NULL` by design — no backfill — and the leak regression tests pin both the differently-stamped and the legacy-row cases.
- pv3 M3 (closed): `MailQueueEntry` and `WhineNagState` now have retention. `runRetention(now)` deletes only terminal (delivered/abandoned) mail rows older than `mail_queue_retention_days` and resets — never deletes — the whine nag singleton's stale `lastNagDay` past `whine_nag_retention_days`. Both are MTA parameters defaulting to 7 days, on an hourly unref'd scheduler that is hard-off under `NODE_ENV=test` and never starts on import.
- pv3 M3 (closed): the three time-tracking source columns are optional-only, enforced by `test/unit/import/m3TimeTracking.test.ts`.
- pv2: whine delivery is at-least-once if a send exceeds the 90-minute claim TTL or crashes after partial delivery; failed sends may retry every 90 minutes within the period. Mail-queue delivery is likewise at-least-once if a process crashes between claim and delivery (10-minute reclaim).

The final M5 review warnings and actionable suggestions are resolved, including chart enforcement/range checks, aggregate-total overflow rollback, consistent total recomputation, vote-removal errors, sorting/pagination, non-empty policy updates, and disabled-voting UX. The follow-up reviewer approved with no critical findings or warnings; details and original recommendations remain in `docs/plans/pv1-017-m5-brief.md`.

## How to run the gates

```sh
corepack pnpm test            # unit (fast)
corepack pnpm typecheck       # tsc --noEmit, all packages
corepack pnpm test:integration # real MySQL via mysql-memory-server
corepack pnpm e2e             # Playwright, boots both apps + temp DB
```

`pnpm e2e` needs ports 3001 and 3100 free; stop the persistent demo services
first (`systemctl --user stop typezilla-demo-web typezilla-demo-api`) and
restart them afterwards.

Inside a wave, run only the test files a task touches (`corepack pnpm vitest run <paths>`); full suites run at wave and milestone gates.

## Plan index

- `v1-001` … `v1-010` — the original rebuild (M0–M14).
- `pv1-011` — post-v1 plan: M1–M5 overview.
- `pv1-012` / `pv1-013` / `pv1-014` — M2 importer, M3 custom fields, M4 reports and whining (with outcome notes).
- `ops-015` — harness and hygiene program this work ran under.
- `pv1-016` — parallel integration suite (complete).
- `pv1-017` — M5 voting (with outcome notes).
- `pv3-019` — the pv3 program (M0–M8): `pv3-019-parallel-plan.md` (task/wave breakdown) and `pv3-019-execution.md` (outcome log).
- `pv3-020-m4` — the current M4 slice brief, decisions and progress log.
- `current` — the canonical `/todos` checklist.

## Conventions worth knowing

- Hand-written SQL migrations; never `db push`.
- Zod schemas and pure logic live in `packages/shared`; permission checks live in repositories, not routes.
- Error envelope `{ error, code, message }` on every REST route.
- Tests are the specification: red first, never weakened to pass.
