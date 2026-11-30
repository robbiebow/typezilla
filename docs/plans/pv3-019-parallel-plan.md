# Typezilla Parallel Plan — Full Bugzilla 5.2 Parity (pv3)

**Status**: M0 harnesses/inventory assembled; M1–M8 approved (M8 on 2026-12-01); program complete.
**Goal**: Bring Typezilla to full Bugzilla 5.2 parity: every feature, the REST, XML-RPC and JSON-RPC contracts, and full importer and XML fidelity.
**Tasks**: 118 · **Waves**: 38 (milestones M0–M8, each ending with a gate)

## Scope and acceptance criteria

- Target Bugzilla **5.2**, including legacy features.
- `/rest/v1`, XML-RPC and JSON-RPC are compatibility contracts: existing clients such as `python-bugzilla` and `bugzilla-cli` must work unchanged.
- Every new feature extends the database importer and XML import/export where Bugzilla represents that data there.
- The UI matches Bugzilla's capabilities while retaining Typezilla's design. Legacy Bugzilla URLs redirect to their Typezilla equivalents.
- Migrations are hand-written SQL; never use `db push`.
- Zod schemas and pure logic live in `packages/shared`; permission checks live in repositories.
- Every REST route returns the `{ error, code, message }` envelope.
- Each milestone ends with unit, integration, e2e and typecheck gates green and a reviewer pass.

## Rules for every subagent prompt

- Project: `/home/robbie/apps/typezilla`. Read `AGENTS.md`, `docs/STATUS.md`, and `docs/parity/bugzilla-5.2-matrix.md` once task 1 creates it.
- Run `graphify query "<question>"` before grepping or reading code; open only lines the graph or earlier reads locate. After modifying code run `graphify update .`.
- Tester tasks write tests only and run `corepack pnpm vitest run <files>`; new tests must fail because behavior is missing, not because of syntax or fixture errors. Add each new test row's id to the parity matrix when assigned ownership of it.
- Builder tasks make named tests pass minimally without weakening tests; run touched tests and `corepack pnpm typecheck`, then tick owned matrix rows.
- Only the task named below edits `apps/server/prisma/schema.prisma` in a wave: the milestone schema task.
- Routes are loaded from `apps/server/src/routes/features/*.ts`; UI strings use per-feature catalogs under `apps/web/src/i18n/<feature>.json`; shared logic uses per-feature subpath exports. Task 4 introduces these seams.
- Gate tasks run `corepack pnpm test`, `corepack pnpm test:integration`, `corepack pnpm e2e`, and `corepack pnpm typecheck`, review the milestone diff, and update `docs/STATUS.md`.
- Path shorthand below: **S** = `apps/server`, **W** = `apps/web`, **P** = `packages/shared`.

## M0 — Specification and harnesses

### Wave 1 (parallel)

1. [agent:worker] **5.2 parity matrix.** Inventory every 5.2 CGI page, `editparams` parameter, database table, WebService method (REST, XML-RPC and JSON-RPC), `email_in` behavior and user setting. Write one row each with status (done, partial or missing) and owning task number. Files: `docs/parity/bugzilla-5.2-matrix.md`.
2. [agent:tester] **API contract harness.** Add a test-only compose file running pinned Bugzilla 5.2 and a request/response recorder; add a replay runner (`*.contract.test-int.ts`) that diffs Typezilla responses while ignoring volatile fields; seed fixtures for existing `/rest/v1` routes; fixtures for missing routes must fail. Files: `S/test/contract/{harness.ts,recorder.ts,replay.contract.test-int.ts}`, `S/test/contract/fixtures/`, `docker-compose.bz52.yml`.
3. [agent:tester] **Importer fidelity harness.** Add a seed script that exercises every 5.2 feature and a committed reference dump; add a round-trip import/diff test that starts red and lists dropped entities. Files: `S/test/fidelity/{seed-bz52.pl,bz52-full.sql,fidelity.test-int.ts}`.
4. [agent:refiner] **Parallelization seams.** Behavior-preserving changes: auto-load routes from `routes/features/`; merge per-feature i18n catalogs; expose P through per-feature subpath exports; add a nav registry reading `W/src/nav/items/*.ts`. Files: `S/src/app.ts`, `S/src/routes/features/index.ts`, `W/src/i18n/index.ts`, `W/src/nav/`, `P/package.json`.
5. [agent:scout] **Bug read-path recon.** Map search, CSV, report, XML, whine, mail, compat, dependencies, duplicates and votes for later per-bug visibility enforcement. Report exact paths and lines.
6. [agent:scout] **Hard-coded value-list recon.** Map statuses, resolutions, severities, priorities, platforms, OSes and every `validateTransition` caller.
7. [agent:scout] **Auth and notification recon.** Map auth, sessions, mail recipients, email preferences and settings; identify MFA, lockout and preference-matrix attachment points.

## M1 — Security and data model

### Wave 2 (depends on 3, 5, 7)

8. [agent:tester] **Per-bug visibility rule (shared).** fast-check property tests for `canSeeBug`: AND of bug groups, reporter/CC overrides and product group-control entries. Files: `P/test/permissions/bugVisibility.test.ts`.
9. [agent:tester] **Per-bug visibility on read paths.** Integration tests for every path found in task 5 plus group-change history. Files: `S/test/integration/bugGroups*.test-int.ts`.
10. [agent:tester] **Account security.** Real name; disabled text and login blocking; send-mail-when-disabled; password complexity; lockout; token-based email change; forgotten password; confirmed sign-up. Files: `S/test/unit/accountSecurity*.test.ts`, `S/test/integration/accountSecurity.test-int.ts`.
11. [agent:tester] **MFA.** TOTP enrollment/verification, single-use recovery codes, login MFA step, groups requiring MFA, API-key description/revocation. Files: `S/test/unit/mfa.test.ts`, `S/test/integration/mfa.test-int.ts`.
12. [agent:tester] **Attachments.** Private/insider visibility, descriptions, `ispatch`, attachment-creation comments and deletion gated by `allow_attachment_deletion`. Files: `S/test/integration/attachmentsPrivate.test-int.ts`.
13. [agent:tester] **Importer M1.** `bug_group_map`, real names, disabled text, attachment descriptions/privacy; removal of `--allow-unmapped-bug-groups` and `PRIVATE_ATTACHMENT_DROPPED`. Files: `S/test/unit/import/m1*.test.ts`.

### Wave 3 (depends on 8–13)

14. [agent:builder] **M1 schema.** `BugGroup`, group-control columns, user fields, lockout, MFA tables, attachment/API-key fields and migration; make schema-level tests from 9–13 pass. Files: `S/prisma/schema.prisma`, `S/prisma/migrations/*_m1/`.
15. [agent:builder] **`canSeeBug` (shared).** Make task 8 pass. Files: `P/src/permissions/bugVisibility.ts`.

### Wave 4 (depends on 14, 15)

16. [agent:builder] **Apply visibility everywhere.** Make task 9 and task 12 XML private-attachment tests pass. Files: `S/src/repositories/{bugRepository,bugExportRepository,reportRepository,permissionRepository}.ts`, `S/src/serializers/xmlExport.ts`, `S/src/whine/scheduler.ts`, `S/src/notifications/recipients.ts`.
17. [agent:builder] **Account security.** Make task 10 pass. Files: `S/src/repositories/authRepository.ts`, `S/src/routes/features/account.ts`, `W/src/app/{forgot,profile}`.
18. [agent:builder] **Attachments.** Make task 12 pass except XML assertions owned by 16. Files: `S/src/repositories/attachmentRepository.ts`, `S/src/routes/features/attachments.ts`, `W/src/app/bugs/[id]/Attachments*.tsx`.
19. [agent:builder] **Importer M1.** Make task 13 pass. Files: `S/src/import/{transform,writers}/*`, `S/src/import/preflight.ts`, `README.md`.

### Wave 5 (depends on 17)

20. [agent:builder] **MFA.** Make task 11 pass. Files: `S/src/repositories/mfaRepository.ts`, `S/src/routes/features/mfa.ts`, `S/src/repositories/authRepository.ts`, `W/src/app/login`, `W/src/app/profile/mfa`.

### Wave 6 (depends on 16–20)

21. [agent:reviewer] **M1 gate.** Full suites, security review of visibility/auth paths and matrix update.

## M2 — Admin configuration

### Wave 7 (depends on 21; uses task 6)

22. [agent:tester] **Parameter registry/admin API.** Typed registry for all 5.2 parameter sections, validation, persistence, admin-only access. Files: `P/test/params/*.test.ts`, `S/test/integration/params.test-int.ts`.
23. [agent:tester] **Parameter effects.** One behavioral test per parameter, one file per section, tagged with its owning implementation task. Files: `S/test/integration/paramEffects/*.test-int.ts`.
24. [agent:tester] **`editvalues`.** CRUD for built-in lists, sort key, active flag, visibility controlled by another field, deletion blocking for used values. Files: `S/test/integration/fieldValues.test-int.ts`, `P/test/fieldValues.test.ts`.
25. [agent:tester] **`editworkflow`.** Data-driven transition matrix, comment-required transitions and status CRUD. Files: `P/test/workflow/dataDriven.test.ts`, `S/test/integration/workflowAdmin.test-int.ts`.
26. [agent:tester] **Admin CRUD.** Classifications; components (default assignee, QA, CC); versions/milestones; product settings and classification moves. Files: `S/test/integration/adminCrud*.test-int.ts`, `W/e2e/adminCrud.spec.ts`.
27. [agent:tester] **Groups/users admin.** Group inheritance, regexp membership, bless rights; `editusers`, `editwhines`, `editsettings`. Files: `S/test/integration/{groupsAdmin,usersAdmin}.test-int.ts`.
28. [agent:tester] **Flag-type admin.** Product/component inclusion/exclusion, grant/request groups, CC list, sort key, requestee specification. Files: `S/test/integration/flagTypeAdmin.test-int.ts`.
29. [agent:tester] **Custom-field parity.** Large text, bug ID, bug URLs; visibility/value controllers; enter-bug placement, mailhead and buglist options. Files: `S/test/integration/customFieldsParity.test-int.ts`.

### Wave 8 (depends on 22–29)

30. [agent:builder] **M2 schema/migration.** Files: `S/prisma/schema.prisma`, `S/prisma/migrations/*_m2/`, `S/src/db/seed.ts`.
31. [agent:builder] **Parameter registry (shared).** Make task 22 shared tests pass. Files: `P/src/params/*`.
32. [agent:builder] **Data-driven values/workflow (shared).** Make shared tests from 24–25 pass. Files: `P/src/workflow/*`, `P/src/fieldValues/*`.

### Wave 9 (depends on 30–32)

33. [agent:builder] **Parameters API and `/admin/params`.** Finish task 22. Files: `S/src/repositories/paramRepository.ts`, `S/src/routes/features/params.ts`, `W/src/app/admin/params`.
34. [agent:builder] **`editvalues`/`editworkflow`.** Finish 24–25 and replace every hard-coded list from task 6. Files: `S/src/repositories/{fieldValueRepository,bugRepository}.ts`, `S/src/routes/features/fieldValues.ts`, `W/src/app/admin/{field-values,workflow}`.
35. [agent:builder] **Admin CRUD.** Make 26 pass. Files: `S/src/routes/products.ts`, `S/src/routes/features/{classifications,components,versions,milestones}.ts`, `W/src/app/admin/{classifications,products}`.
36. [agent:builder] **Groups/users admin.** Make 27 pass. Files: `S/src/repositories/groupRepository.ts`, `S/src/routes/{groups.ts,features/usersAdmin.ts}`, `W/src/app/admin/{groups,users,settings}`.
37. [agent:builder] **Flag-type admin.** Make 28 pass. Files: `S/src/repositories/flagRepository.ts`, `S/src/routes/features/flagTypes.ts`, `W/src/app/admin/flag-types`.
38. [agent:builder] **Custom-field parity.** Make 29 pass. Files: `S/src/repositories/customFieldRepository.ts`, `W/src/app/admin/custom-fields`, `W/src/app/bugs/{new,[id]}/CustomFields*.tsx`.
39. [agent:tester] **Sanity check.** Every 5.2 check, repair action and scheduled mail. Files: `S/test/integration/sanityCheck.test-int.ts`.

### Wave 10 (depends on 33–39)

40. [agent:builder] **Sanity check.** Make 39 pass. Files: `S/src/sanity/*`, `S/src/routes/features/sanityCheck.ts`, `W/src/app/admin/sanity`.
41. [agent:tester] **Importer M2.** Parameters, value lists, workflow, classifications, group inheritance, flag inclusions and new custom-field types. Files: `S/test/unit/import/m2*.test.ts`.

### Wave 11 (depends on 40, 41)

42. [agent:builder] **Importer M2.** Make 41 pass. Files: `S/src/import/{transform,writers}/*`.
43. [agent:builder] **Remaining parameter effects.** Make task 23 general/mail/query/policy tests pass. Files: modules named by 23 for those sections; no overlap with 42.

### Wave 12 (depends on 42, 43)

44. [agent:reviewer] **M2 gate.**

## M3 — Bug features

### Wave 13 (depends on 44)

45. [agent:tester] **Time tracking.** Estimated/remaining/actual time, comment `work_time`, group gating, search/buglist columns and time-summary report. Files: `S/test/integration/timeTracking.test-int.ts`.
46. [agent:tester] **See Also.** Per-tracker URL validation and reciprocal local links. Files: `P/test/seeAlso.test.ts`, `S/test/integration/seeAlso.test-int.ts`.
47. [agent:tester] **Comment features.** Tags/moderation, collapsing, spam/obsolete, quoted replies, `is_markdown` and sanitized rendering. Files: `S/test/integration/commentFeatures.test-int.ts`, `W/test/markdown.test.ts`.
48. [agent:tester] **Moving/closing bugs.** Product/component moves with version/milestone/group revalidation; duplicates with automatic comment/reporter CC; `noresolveonopenblockers`. Files: `S/test/integration/bugMoveClose.test-int.ts`.
49. [agent:tester] **Bug editing.** Permission-checked mass change, mid-air detection, cloning, guided entry and format templates. Files: `S/test/integration/{massChange,midair,bugTemplates}.test-int.ts`, `W/e2e/massChange.spec.ts`.
50. [agent:tester] **Dependency tree/graph.** Depth, hide-resolved and Graphviz SVG configured by parameter. Files: `S/test/integration/depTree.test-int.ts`.
51. [agent:tester] **Attachment tools.** Patch viewer, interdiff, edit-as-comment and `attachment_base` redirects. Files: `P/test/patch/*.test.ts`, `S/test/integration/attachmentTools.test-int.ts`.
52. [agent:tester] **Importer M3.** Time tracking, See Also, comment tags/flags. Files: `S/test/unit/import/m3*.test.ts`.

### Wave 14 (depends on 45–52)

53. [agent:builder] **M3 schema/migration.** Files: `S/prisma/schema.prisma`, `S/prisma/migrations/*_m3/`.
54. [agent:builder] **Dependency tree/graph.** Make 50 pass. Files: `S/src/repositories/dependencyRepository.ts`, `S/src/routes/features/depTree.ts`, `W/src/app/bugs/[id]/tree`.
55. [agent:builder] **Patch viewer/interdiff.** Make 51 pass. Files: `P/src/patch/*`, `S/src/routes/features/attachmentTools.ts`, `W/src/app/attachments/[id]`.

### Wave 15 (depends on 53)

56. [agent:builder] **Time tracking.** Make 45 pass. Files: `S/src/repositories/timeTrackingRepository.ts`, `S/src/routes/features/timeTracking.ts`, `W/src/app/bugs/[id]/TimeTracking.tsx`.
57. [agent:builder] **Comment features.** Make 47 pass. Files: `S/src/repositories/commentRepository.ts`, `S/src/routes/features/commentTags.ts`, `W/src/app/bugs/[id]/Comment*.tsx`.
58. [agent:builder] **See Also.** Make 46 pass. Files: `P/src/seeAlso/*`, `S/src/repositories/seeAlsoRepository.ts`, `W/src/app/bugs/[id]/SeeAlso.tsx`.
59. [agent:builder] **Importer M3.** Make 52 pass. Files: `S/src/import/{transform,writers}/*`.

### Wave 16 (depends on 56–59)

60. [agent:builder] **Moving/closing bugs.** Make 48 pass. Files: `S/src/repositories/bugRepository.ts`, `W/src/app/bugs/[id]/EditForm.tsx`.
61. [agent:builder] **Mass change.** Make task 49 mass-change tests pass. Files: `S/src/repositories/massChangeRepository.ts`, `S/src/routes/features/massChange.ts`, `W/src/app/bugs/MassChange*.tsx`.

### Wave 17 (depends on 60)

62. [agent:builder] **Mid-air, cloning and templates.** Finish 49. Files: `S/src/repositories/bugRepository.ts`, `W/src/app/bugs/new`.

### Wave 18 (depends on 54–62)

63. [agent:reviewer] **M3 gate.**

## M4 — Search, lists and reports

### Wave 19 (depends on 63)

64. [agent:tester] **Advanced search.** Full field/operator/history form, specific-bug page and every 5.2 quicksearch operator. Files: `P/test/search/advanced*.test.ts`, `W/e2e/advancedSearch.spec.ts`.
65. [agent:tester] **Buglist.** Column chooser, persistent multi-sort, long format, Atom/iCal/RDF/time-summary outputs, group-shared searches and footer searches. Files: `S/test/integration/buglist*.test-int.ts`.
66. [agent:tester] **`report.cgi`.** 1D/2D/3D tables, bar/line/pie SVG/PNG and CSV. Files: `S/test/integration/tabularReports.test-int.ts`.
67. [agent:tester] **Charts.** Old/new `collectstats`, series/categories, sums and subscriptions. Files: `S/test/integration/charts.test-int.ts`.
68. [agent:tester] **Standard reports.** Most-duplicated bugs and weekly summary. Files: `S/test/integration/standardReports.test-int.ts`.
69. [agent:tester] **Request queue.** Filters, grouping and flag-request mail. Files: `S/test/integration/requestQueue.test-int.ts`.
70. [agent:tester] **User pages/preferences.** My votes/bugs/requests, `last_visit` and every 5.2 preference. Files: `S/test/integration/userPrefs.test-int.ts`, `W/e2e/userPages.spec.ts`.
71. [agent:tester] **Importer M4.** Series, settings, shared named queries and `last_visit`. Files: `S/test/unit/import/m4*.test.ts`.

### Wave 20 (depends on 64–71)

72. [agent:builder] **M4 schema/migration.** Files: `S/prisma/schema.prisma`, `S/prisma/migrations/*_m4/`.
73. [agent:builder] **Advanced search/quicksearch (shared).** Make task 64 shared tests pass. Files: `P/src/search/*`.
74. [agent:builder] **`report.cgi`/chart rendering.** Make 66 pass. Files: `S/src/repositories/reportRepository.ts`, `P/src/charts/*`, `W/src/app/reports`.
75. [agent:builder] **Request queue.** Make 69 pass. Files: `S/src/repositories/requestQueueRepository.ts`, `S/src/routes/features/requests.ts`, `W/src/app/requests`.

### Wave 21 (depends on 72–75)

76. [agent:builder] **Advanced-search UI.** Finish 64. Files: `W/src/app/search/*`, `S/src/routes/features/searchMeta.ts`.
77. [agent:builder] **Buglist.** Make 65 pass. Files: `S/src/repositories/bugExportRepository.ts`, `S/src/serializers/{atom,ical,rdf}.ts`, `W/src/app/bugs/page.tsx`.
78. [agent:builder] **Charts.** Make 67 pass. Files: `S/src/charts/*`, `S/src/repositories/seriesRepository.ts`, `W/src/app/charts`.
79. [agent:builder] **Standard reports.** Make 68 pass. Files: `S/src/routes/features/standardReports.ts`, `W/src/app/reports/{duplicates,weekly}`.
80. [agent:builder] **User pages/preferences.** Make 70 pass. Files: `S/src/repositories/settingsRepository.ts`, `W/src/app/profile/*`, `W/src/app/my`.
81. [agent:builder] **Importer M4.** Make 71 pass. Files: `S/src/import/{transform,writers}/*`.

### Wave 22 (depends on 76–81)

82. [agent:reviewer] **M4 gate.**

## M5 — Mail

### Wave 23 (depends on 82)

83. [agent:tester] **Mail preferences/headers.** Full role × event matrix, `X-Bugzilla-*` and threading headers, HTML/text, recipient timezone/locale. Files: `S/test/unit/bugmailParity*.test.ts`.
84. [agent:tester] **Component watching/digests.** Component watch, flag-requests-only and digests. Files: `S/test/unit/componentWatch.test.ts`.
85. [agent:tester] **Email-in.** Create/update via `@field` headers and attachments through endpoint and CLI. Files: `S/test/integration/emailIn.test-int.ts`.
86. [agent:tester] **Whines.** Per-user timezones, only-if-results, multiple searches and group recipients. Files: `S/test/integration/whineParity.test-int.ts`.
87. [agent:tester] **Importer M5.** `email_setting`, `component_watch` and complete whine data. Files: `S/test/unit/import/m5*.test.ts`.

### Wave 24 (depends on 83–87)

88. [agent:builder] **M5 schema/migration.** Files: `S/prisma/schema.prisma`, `S/prisma/migrations/*_m5/`.

### Wave 25 (depends on 88)

89. [agent:builder] **Mail preferences/headers.** Make 83 pass. Files: `S/src/notifications/{bugmail,transport}.ts`, `S/src/repositories/emailPreferenceRepository.ts`, `W/src/app/profile/email`.
90. [agent:builder] **Email-in.** Make 85 pass. Files: `S/src/emailIn/*`, `S/src/routes/features/emailIn.ts`.
91. [agent:builder] **Whines.** Make 86 pass. Files: `S/src/whine/*`, `S/src/repositories/whineRepository.ts`, `W/src/app/whines`.
92. [agent:builder] **Importer M5.** Make 87 pass. Files: `S/src/import/{transform,writers}/*`.

### Wave 26 (depends on 89)

93. [agent:builder] **Component watching/digests.** Make 84 pass. Files: `S/src/notifications/recipients.ts`, `S/src/repositories/componentWatchRepository.ts`, `W/src/app/profile/watch`.

### Wave 27 (depends on 90–93)

94. [agent:reviewer] **M5 gate.**

## M6 — API contracts

### Wave 28 (depends on 94; extends task 2)

95. [agent:tester] **REST `bug` contract.** Search parameters, `possible_duplicates`, See Also, tags, comment tags, attachments and history `new_since`. Files: `S/test/contract/fixtures/rest/bug/*`.
96. [agent:tester] **Other REST resources.** `bugzilla`, `classification`, `component`, `group`, `product`, `user`, `field`, `flag_activity`, `bug_user_last_visit`, `github`. Files: `S/test/contract/fixtures/rest/other/*`.
97. [agent:tester] **XML-RPC.** Fixtures including Bugzilla fault codes. Files: `S/test/contract/fixtures/xmlrpc/*`.
98. [agent:tester] **JSON-RPC and real clients.** JSON-RPC fixtures plus `python-bugzilla`/`bugzilla-cli` login, query, create, update and attach over each transport. Files: `S/test/contract/fixtures/jsonrpc/*`, `S/test/contract/clients/*`.
99. [agent:tester] **Auth parity.** RADIUS, environment login and ordered `user_verify_class` chaining. Files: `S/test/unit/authParity.test.ts`.

### Wave 29 (depends on 95–99)

100. [agent:refiner] **Shared service layer.** Extract compat-route logic into `S/src/services/*` for all transports; no behavior change, suite green. Files: `S/src/routes/{compat,compatAdapters}.ts`, `S/src/services/*`.
101. [agent:builder] **Auth parity.** Make 99 pass. Files: `S/src/auth/*`, `S/src/config.ts`.

### Wave 30 (depends on 100)

102. [agent:builder] **REST `bug`.** Make 95 pass. Files: `S/src/services/bug*.ts`, `S/src/routes/compat.ts`.
103. [agent:builder] **Other REST resources.** Make 96 pass. Files: `S/src/services/other.ts`, `S/src/routes/features/compatResources.ts`.

### Wave 31 (depends on 102, 103)

104. [agent:builder] **XML-RPC (`xmlrpc.cgi`).** Make 97 pass. Files: `S/src/rpc/xmlrpc.ts`, `S/src/routes/features/xmlrpc.ts`.
105. [agent:builder] **JSON-RPC (`jsonrpc.cgi`).** Make task 98 JSON-RPC fixtures pass. Files: `S/src/rpc/jsonrpc.ts`, `S/src/routes/features/jsonrpc.ts`.

### Wave 32 (depends on 104, 105)

106. [agent:builder] **Real-client fixes.** Finish task 98 client runs. Files: service modules identified by failures.

### Wave 33 (depends on 101, 106)

107. [agent:reviewer] **M6 gate.** Includes complete contract suite.

## M7 — Importer and XML completeness

### Wave 34 (depends on 107)

108. [agent:tester] **Importer completeness.** Task 3 fidelity test reports zero differences for every table against 5.0 and 5.2 dumps. Files: `S/test/fidelity/*`.
109. [agent:tester] **XML.** Full 5.2 DTD export with attachment data/flags and `importxml` reading that format. Files: `S/test/unit/xmlExportFull.test.ts`, `P/test/import/xmlFull.test.ts`.

### Wave 35 (depends on 108, 109)

110. [agent:builder] **Importer completeness.** Make 108 pass. Files: `S/src/import/*`.
111. [agent:builder] **XML.** Make 109 pass. Files: `S/src/serializers/xmlExport.ts`, `P/src/import/xml.ts`, `S/src/import/importxml.ts`.

### Wave 36 (depends on 110, 111)

112. [agent:reviewer] **M7 gate.**

## M8 — Final checks

### Wave 37 (depends on 112)

113. [agent:worker] **Close parity matrix.** Every row done or explicitly justified. Files: `docs/parity/bugzilla-5.2-matrix.md`.
114. [agent:reviewer] **Security audit.** Read-only review of every permission path and `canSeeBug` call site.
115. [agent:worker] **Performance benchmark.** Seed 100k bugs and measure search, reports and buglist formats. Files: `S/test/perf/*`.
116. [agent:worker] **Documentation.** Update README caveats/features and `docs/STATUS.md`. Files: `README.md`, `docs/STATUS.md`.

### Wave 38 (depends on 113–116)

117. [agent:refiner] **Performance fixes.** Fix only measured bottlenecks from 115 with suite green.
118. [agent:reviewer] **Final gate.** Full unit, integration, e2e, contract and fidelity suites plus typecheck and final approval.

## Risks and mitigations

- **Contended files.** `schema.prisma`, `bugRepository.ts` and importer writers have one writer per wave. Task 4 introduces route, navigation and localization seams.
- **Data-driven statuses (task 34).** This wave exclusively owns `bugRepository.ts`; M2 gate follows immediately.
- **Reference Bugzilla availability.** The 5.2 container is needed only while recording. Replay uses committed fixtures so CI does not require the container.
- **Approximate future paths.** Later paths are best guesses. At each milestone entry paste prior findings into prompts and correct paths before dispatch.
- **Scale.** This is a multi-session program. Each wave must record outcomes and blockers in `docs/plans/pv3-019-execution.md`; never claim later milestones complete without their gates.
