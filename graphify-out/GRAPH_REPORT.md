# Graph Report - typezilla  (2026-11-20)

## Corpus Check
- 515 files · ~313,581 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 12 file(s) not represented in the graph (top: (none) 6, .example 2, .toml 1)

## Summary
- 2826 nodes · 7760 edges · 156 communities (136 shown, 20 thin omitted)
- Extraction: 97% EXTRACTED · 3% INFERRED · 0% AMBIGUOUS · INFERRED: 223 edges (avg confidence: 0.9)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `aea646f8`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- customFieldRepository.ts
- updateBug
- importWriters.ts
- Typezilla Rebuild Plan
- compat.ts
- MysqlSourceReader
- ConflictError
- createTaxonomy
- ldapClient.test.ts
- firstParam
- mysql
- rest.ts
- customFieldWrite.test-int.ts
- ReportBuilder
- bugs.ts
- actions.ts
- web/package.json
- restRoutes
- fastify
- mfaRepository.ts
- helpers/db.ts
- workflow.ts
- cli.test.ts
- createApiKeyFor
- AuthUser
- shared/package.json
- importRun.ts
- cli.ts
- ldap.ts
- xml.ts
- commentRepository.ts
- permissions/index.ts
- prisma
- workflow/index.ts
- mail.locale.test.ts
- transform/groups.ts
- e2e/helpers.ts
- steps
- server/package.json
- bugRepository.ts
- scheduler.ts
- bugVisibility.test.ts
- package.json
- savedSearch.ts
- booleanChart.ts
- authRepository.ts
- dependencies
- taxonomy.ts
- ref_node_fs
- ref_vitest
- bugmail.ts
- M6 Search and Bug Lists Brief
- Bugzilla 5.2 WebService Method Inventory (M0 task 1c)
- InMemoryImportMap
- M2 Importer Implementation Brief
- ldapClient.ts
- reports/page.tsx
- voteRepository.ts
- NotFoundError
- bugGroupsDerivedRead.test-int.ts
- run/page.tsx
- compilerOptions
- Typezilla Status
- Bugzilla 5.2 Parameter Inventory (Reference Only)
- cadence.ts
- compilerOptions
- bugmailVisibility.test.ts
- mfaPersistence.test-int.ts
- Typezilla
- bz52.web
- middleware/auth.ts
- bugExportRepository.ts
- server.ts
- ReportBuilder
- Custom Field EAV Storage
- install.sh
- src/db.ts
- allowBuilds
- schemas/bug.ts
- recorder.ts
- search/report.ts
- Typezilla Status
- BugVote Model
- M1–M8 task index (from `docs/plans/pv3-019-parallel-plan.md`)
- prisma.config.ts
- whines.ts
- AGENTS.md
- mail.ts
- M0-M1 Implementation Plan
- scripts
- server/tsconfig.json
- catalog.ts
- shared/tsconfig.json
- schemas/auth.ts
- FlagType
- loginAs
- nav/registry.ts
- booleanChartCustomFields.test.ts
- Breaking Next.js Changes Warning
- Agent Model Pins
- Test Gate Commands
- [id]/page.tsx
- migration30-whine-claim.test-int.ts
- Typezilla Parallel Plan — Full Bugzilla 5.2 Parity (pv3)
- flags.ts
- M7 Notifications Brief
- fidelity.test-int.ts
- csv.properties.test.ts
- recoveryAfterFailures.test-int.ts
- adminUsers.test.ts
- quicksearch.ts
- transitions.test.ts
- createUser
- booleanChart.properties.test.ts
- impersonation.test.ts
- watchUserRepository.ts
- writers/customFields.ts
- M9 Implementation Brief — Web UI
- API contract harness (Bugzilla 5.2 parity)
- openapi.test-int.ts
- exports
- api.ts
- privateOnlyBugmail.test.ts
- compose.test.ts
- src/index.ts
- schemas/flag.ts
- 2026-11-20 — M0 Wave 1
- M2 — Admin configuration
- M3 — Bug features
- Bugzilla 5.2 Parity Matrix — Index
- M6 — API contracts
- booleanChartCustomFields.test.ts
- migration20-parity-fields.test-int.ts
- migration31-auth-provider.test-int.ts
- pv2-018 Task 8 — Extension / REST compatibility recon
- feature.ts
- Typezilla Parallel Plan — Full Bugzilla Parity (pv2)
- Importer fidelity harness (M0 task 3)
- M5 — Mail
- bcrypt
- bugzilla-5.2-matrix.md
- noDefaultExport.ts
- noItems.ts
- fastify-type-provider-zod
- product.ts
- migration22-custom-fields.test-int.ts
- bugs/page.tsx
- M4 — Search, lists and reports
- @fastify/cookie
- @fastify/multipart
- mysql2@^3.24.6
- @prisma/adapter-mariadb
- ref_mysql2
- @prisma/client@^7.10.1
- tsx@^4.23.15

## God Nodes (most connected - your core abstractions)
1. `prisma` - 138 edges
2. `createUser()` - 129 edges
3. `createTaxonomy()` - 124 edges
4. `insertBug()` - 104 edges
5. `buildApp()` - 79 edges
6. `createGroupRow()` - 74 edges
7. `NotFoundError` - 72 edges
8. `ValidationError` - 69 edges
9. `restRoutes()` - 67 edges
10. `getLocale()` - 64 edges

## Surprising Connections (you probably didn't know these)
- `Wave 37 (depends on 112)` --references--> `canSeeBug()`  [INFERRED]
  docs/plans/pv3-019-parallel-plan.md → packages/shared/src/permissions/bugVisibility.ts
- `M1 — Security and data model (tasks 8–21)` --references--> `canSeeBug()`  [INFERRED]
  docs/parity/bugzilla-5.2-matrix.md → packages/shared/src/permissions/bugVisibility.ts
- `3. Bug routes and response shapes` --references--> `fromBugzillaBugInput()`  [INFERRED]
  docs/plans/pv2-018-task23-compat.md → apps/server/src/routes/compatAdapters.ts
- `2.5 Login — `/rest/login` does not exist` --references--> `createApiKey()`  [INFERRED]
  docs/plans/pv2-018-extension-compat-recon.md → apps/server/src/repositories/authRepository.ts
- `7. Open questions for the orchestrator / Task 23` --references--> `sendBugMail()`  [INFERRED]
  docs/plans/pv2-018-extension-compat-recon.md → apps/server/src/notifications/bugmail.ts

## Import Cycles
- None detected.

## Hyperedges (group relationships)
- **Post-v1 milestone sequence M1-M5** — docs_plans_pv1_011_post_v1_brief_m1_parity_fields, docs_plans_pv1_011_post_v1_brief_m2_importer, docs_plans_pv1_011_post_v1_brief_m3_custom_fields, docs_plans_pv1_011_post_v1_brief_m4_reports_whining, docs_plans_pv1_011_post_v1_brief_m5_voting [EXTRACTED 1.00]
- **v1 rebuild milestone briefs implementing the rebuild plan** — docs_plans_v1_001_typezilla_rebuild_rebuild_plan, docs_plans_v1_002_m0_m1_brief_m0_m1_brief, docs_plans_v1_003_m2_brief_identity_sessions, docs_plans_v1_004_m3_brief_permission_engine_brief, docs_plans_v1_005_m4_brief_bug_lifecycle_brief, docs_plans_v1_006_m5_brief_attachments_flags_brief, docs_plans_v1_007_m6_brief_search_brief, docs_plans_v1_008_m7_brief_notifications_brief, docs_plans_v1_009_m8_brief_rest_hardening_brief [EXTRACTED 1.00]
- **Whining feature stack: scheduler, at-most-once sends, user-facing docs** — readme_whining, docs_plans_pv1_014_m4_brief_whine_scheduler, docs_plans_pv1_014_m4_brief_at_most_once_sends [INFERRED 0.85]

## Communities (156 total, 20 thin omitted)

### Community 0 - "customFieldRepository.ts"
Cohesion: 0.07
Nodes (36): afterValue(), beforeValue(), CustomFieldOptionPatch, customFieldOptionPatchSchema, CustomFieldOptionView, CustomFieldPatch, customFieldPatchSchema, CustomValueChange (+28 more)

### Community 1 - "updateBug"
Cohesion: 0.14
Nodes (19): WorkflowError, currentActor(), ActivityChange, activityEntry(), activityValue(), recordActivity(), addCc(), removeCc() (+11 more)

### Community 2 - "importWriters.ts"
Cohesion: 0.13
Nodes (28): bugBatch(), Ctx, fetchFixtureBlob(), FIXTURE_BLOBS, importAttachments(), importBugs(), importTaxonomy(), importThroughBugs() (+20 more)

### Community 3 - "Typezilla Rebuild Plan"
Cohesion: 0.09
Nodes (18): Permission Engine Design, Typezilla Rebuild Plan, Monorepo Layout, Test Strategy, Bug Workflow State Machine, M2 Identity and Sessions Brief, Permission Property Invariants, M3 Permission Engine Brief (+10 more)

### Community 4 - "compat.ts"
Cohesion: 0.12
Nodes (40): withKeywords(), body(), bugNames(), COMPAT_COLUMNS, compatRoutes(), parseIdOrAlias(), Query, queryInt() (+32 more)

### Community 5 - "MysqlSourceReader"
Cohesion: 0.10
Nodes (18): SourceCharset, COLUMN_ALTERNATES, isCfName(), OPTIONAL_SOURCE_COLUMNS, OPTIONAL_SOURCE_TABLES, SELECT_ALTERNATES, SOURCE_COLUMNS, SOURCE_KEYS (+10 more)

### Community 6 - "ConflictError"
Cohesion: 0.14
Nodes (23): ConflictError, mapAliasConflict(), addMember(), createGroup(), removeMember(), setGroupMfaRequirement(), bugKeywordNames(), createKeyword() (+15 more)

### Community 7 - "createTaxonomy"
Cohesion: 0.08
Nodes (44): createTaxonomy(), insertBug(), setControl(), makeBugs(), makeBug(), hiddenBug(), makeBug(), makeBug() (+36 more)

### Community 8 - "ldapClient.test.ts"
Cohesion: 0.33
Nodes (12): encodeLength(), enumerated(), ldapMessage(), ldapResult(), octetString(), parseChildren(), parseTlv(), SearchEvent (+4 more)

### Community 9 - "firstParam"
Cohesion: 0.17
Nodes (28): CustomFieldsPage(), Named, FlagTypesPage(), Keyword, KeywordsPage(), ControlSelect(), GroupControl, GroupControlsPage() (+20 more)

### Community 10 - "mysql"
Cohesion: 0.05
Nodes (37): context, dockerfile, mailpit, mysql, DATABASE_URL, HOST, MYSQL_DATABASE, MYSQL_PASSWORD (+29 more)

### Community 11 - "rest.ts"
Cohesion: 0.06
Nodes (31): addCommentBody, createWhineBody, csvExportQuery, id, idOrAliasParams, idParams, listBugsQuery, optionIdParams (+23 more)

### Community 12 - "customFieldWrite.test-int.ts"
Cohesion: 0.08
Nodes (15): createCustomField(), invalidate(), authedHeaders(), seed(), mkFields(), authHeaders(), mkFields(), ExplainRow (+7 more)

### Community 13 - "ReportBuilder"
Cohesion: 0.11
Nodes (11): EntityCounts, ImportReport, ImportWarning, ReportBuilder, CUSTOMFIELDS_COLS, FIELDDEF_COLS, load(), plan() (+3 more)

### Community 14 - "bugs.ts"
Cohesion: 0.09
Nodes (24): ActivityRow, BugRow, attachIdFromExtraData(), CommentRow, mapComment(), foldEmail(), BugGroupMapRow, mapBugGroupMap() (+16 more)

### Community 15 - "actions.ts"
Cohesion: 0.18
Nodes (45): ActivatePage(), addCcAction(), addCommentAction(), addDependencyAction(), adoptSessionCookie(), controlField(), createBugAction(), createCustomFieldAction() (+37 more)

### Community 16 - "web/package.json"
Cohesion: 0.10
Nodes (25): dependencies, next@^16.4.6, react@^19.3.1, react-dom@^19.3.1, @typezilla/shared@workspace:*, devDependencies, mysql2@^3.24.6, @playwright/test@^1.64.1 (+17 more)

### Community 17 - "restRoutes"
Cohesion: 0.12
Nodes (31): getAttachment(), listAttachments(), listCc(), customFieldValues(), getBug(), withCustomFields(), withMyVote(), addComment() (+23 more)

### Community 18 - "fastify"
Cohesion: 0.16
Nodes (9): errorEnvelope(), HttpError, registerErrorEnvelope(), toStatus(), 2.1 Error envelope — incompatible code space, 2.3 Field naming — camelCase vs Bugzilla snake_case, 2.5 Login — `/rest/login` does not exist, 2. Cross-cutting shape deltas (the expensive ones) (+1 more)

### Community 19 - "mfaRepository.ts"
Cohesion: 0.12
Nodes (38): base32Decode(), base32Encode(), generateTotpSecret(), otpauthUrl(), totpAt(), RFC-6238, verifyTotp(), verifyTotpStep() (+30 more)

### Community 20 - "helpers/db.ts"
Cohesion: 0.13
Nodes (19): mysql-memory-server@^1.17.0, bootStandalone(), bootWorkerDb(), defaultDeps, MySQLDB, schemaNameForWorker(), schemaNameFromUrl(), SqlConnection (+11 more)

### Community 21 - "workflow.ts"
Cohesion: 0.08
Nodes (19): ACTIVITY_FIELD_NAMES, ActivityLookups, EMAIL_FIELDS, mapActivity(), BugLookups, mapBug(), Ctx, KNOWN_RESOLUTIONS (+11 more)

### Community 22 - "cli.test.ts"
Cohesion: 0.24
Nodes (7): loadCli(), ARGV, BLOCKER, exec(), execXml(), harness(), REPORT

### Community 23 - "createApiKeyFor"
Cohesion: 0.09
Nodes (13): seedUser(), createApiKeyFor(), authHeaders(), authHeaders(), NEW_FIELDS, authHeaders(), authed(), authed() (+5 more)

### Community 24 - "AuthUser"
Cohesion: 0.15
Nodes (10): AuthProvider, AuthUser, SessionResult, The plan, Wave 1 (parallel — all red tests + recon; no two tasks touch the same file), Wave 2 (depends on 1 — green for wave-1 behaviors; builders need their red tests to exist), Wave 3 (depends on 2), Wave 4 (depends on 3) (+2 more)

### Community 25 - "shared/package.json"
Cohesion: 0.19
Nodes (13): dependencies, zod@^4.6.7, devDependencies, fast-check@^4.10.2, @types/node@^26.6.6, typescript@^5.9.3, @types/node, typescript (+5 more)

### Community 26 - "importRun.ts"
Cohesion: 0.08
Nodes (23): failingSource(), fakeSource(), fullColumns(), fixtureSql(), FROZEN, importOptions(), loadPreflight(), loadRun() (+15 more)

### Community 27 - "cli.ts"
Cohesion: 0.11
Nodes (28): CliDeps, errorText(), issueLines(), Out, printReport(), runCli(), Source, ImportOptions (+20 more)

### Community 28 - "ldap.ts"
Cohesion: 0.09
Nodes (28): fastify, FastifyInstance, getAuthProvider(), parseRoleMap(), attribute(), attributeList(), DN_SPECIALS, escapeDnValue() (+20 more)

### Community 29 - "xml.ts"
Cohesion: 0.09
Nodes (35): ATTACHMENT_CONTAINERS, ATTACHMENT_SCALARS, AttachmentRow, BUG_CONTAINERS, BUG_SCALARS, BugRow, buildTree(), CcRow (+27 more)

### Community 30 - "commentRepository.ts"
Cohesion: 0.43
Nodes (4): EditCommentInput, editCommentSchema, ListCommentsQuery, listCommentsQuerySchema

### Community 31 - "permissions/index.ts"
Cohesion: 0.10
Nodes (25): M1 — Security and data model, Wave 2 (depends on 3, 5, 7), Wave 3 (depends on 8–13), Wave 4 (depends on 14, 15), Wave 5 (depends on 17), Wave 6 (depends on 16–20), BugVisibilityContext, canSeeBug() (+17 more)

### Community 32 - "prisma"
Cohesion: 0.06
Nodes (32): clearSentMails(), getSentMails(), MailTransport, sentMails, getPreferences(), setPreference(), changeEmail(), post() (+24 more)

### Community 33 - "workflow/index.ts"
Cohesion: 0.16
Nodes (11): ctx, Corrections made during orchestrator verification, BugStatus, isReopen(), REOPEN_TARGETS, Resolution, RESOLVED_STATUSES, validateResolution() (+3 more)

### Community 34 - "mail.locale.test.ts"
Cohesion: 0.09
Nodes (18): bugAfterUpdate, BugAfterUpdateContext, bugBeforeUpdate, BugBeforeUpdateContext, HookHandler, hooks, HookUnregister, HookVetoError (+10 more)

### Community 35 - "transform/groups.ts"
Cohesion: 0.23
Nodes (10): CONTROL_VALUES, flattenGroups(), GroupGroupRow, GroupRow, mapGroup(), mapGroupName(), UserGroupRow, ProfileRow (+2 more)

### Community 36 - "e2e/helpers.ts"
Cohesion: 0.27
Nodes (6): ADMIN, API, loginAs(), PASSWORD, USER, @playwright/test

### Community 37 - "steps"
Cohesion: 0.15
Nodes (16): runs-on, steps, jobs, e2e, test, name, on, pull_request (+8 more)

### Community 38 - "server/package.json"
Cohesion: 0.21
Nodes (12): devDependencies, @types/bcrypt@^6.0.0, @types/nodemailer@^8.0.2, typescript@^5.9.3, vitest@^5.0.5, typescript, vitest, name (+4 more)

### Community 39 - "bugRepository.ts"
Cohesion: 0.05
Nodes (39): InvalidReferenceError, assertMilestoneInProduct(), assertReferencesExist(), BugListQuery, BugPatch, BugReferences, BugRow, clauseToCondition() (+31 more)

### Community 40 - "scheduler.ts"
Cohesion: 0.14
Nodes (21): getPreferencesForUsers(), claimTick(), MAIL_COLUMNS, periodSlot(), releaseTick(), runDueWhines(), runIfDue(), sendableRecipients() (+13 more)

### Community 41 - "bugVisibility.test.ts"
Cohesion: 0.15
Nodes (8): BugVisibilityContext, CONTROL_VALUES, distinctIds(), groupsAndOutsideUser(), userIdOutsideGroups(), Ctx, ctx(), reporterAndCc()

### Community 42 - "package.json"
Cohesion: 0.12
Nodes (17): devDependencies, typescript@^5.9.3, vitest@^5.0.5, typescript, vitest, name, packageManager, private (+9 more)

### Community 43 - "savedSearch.ts"
Cohesion: 0.12
Nodes (11): Condition, convertSavedSearch(), FIELDS, IGNORED, expectedChart(), row, users, load() (+3 more)

### Community 44 - "booleanChart.ts"
Cohesion: 0.18
Nodes (14): BooleanChartGroup, BugWhere, CHART_FIELDS, compileCondition(), compileCustomCondition(), Condition, conditionSchema, customEqualsLeaf() (+6 more)

### Community 45 - "authRepository.ts"
Cohesion: 0.13
Nodes (25): AUTH_PROVIDER_LDAP, AUTH_PROVIDER_LOCAL, bcryptRounds(), confirmEmailChange(), createApiKey(), forgotPassword(), getDummyHash(), hashKey() (+17 more)

### Community 46 - "dependencies"
Cohesion: 0.13
Nodes (15): dependencies, fastify@^5.12.7, @fastify/rate-limit@^11.2.1, @fastify/swagger@^9.9.2, @fastify/swagger-ui@^6.1.2, nodemailer@^10.2.0, openapi-types@^12.1.3, @typezilla/shared@workspace:* (+7 more)

### Community 47 - "taxonomy.ts"
Cohesion: 0.26
Nodes (8): mapControlValue(), diffVisibility(), GroupControlRow, mapGroupControl(), Named, TaxonomyInput, writeGroupControls(), row

### Community 48 - "ref_node_fs"
Cohesion: 0.06
Nodes (24): FeatureRouteModule, featureRoutes(), loadFeatureRouteModules(), fixtureDir, readme, FIXTURE_README, README, findForbiddenImports() (+16 more)

### Community 49 - "ref_vitest"
Cohesion: 0.08
Nodes (19): buildApp(), loggerConfig(), createSessionFor(), ENV_VARS, creds, post(), registered(), assignBugToGroup() (+11 more)

### Community 50 - "bugmail.ts"
Cohesion: 0.14
Nodes (10): runMailBeforeSendHooks(), BugChange, sendBugMail(), BugForRecipients, resolveRecipients(), sendMail, state, bug (+2 more)

### Community 51 - "M6 Search and Bug Lists Brief"
Cohesion: 0.15
Nodes (9): Whine Scheduler, Boolean Chart Query Builder, CSV Export Function, Quicksearch Parser, Saved Searches, M6 Search and Bug Lists Brief, CSV Export, Grouped-Count Reports (+1 more)

### Community 52 - "Bugzilla 5.2 WebService Method Inventory (M0 task 1c)"
Cohesion: 0.15
Nodes (13): Bugzilla 5.2 WebService Method Inventory (M0 task 1c), Bugzilla::WebService::Bug, Bugzilla::WebService::BugUserLastVisit, Bugzilla::WebService::Bugzilla, Bugzilla::WebService::Classification, Bugzilla::WebService::Component, Bugzilla::WebService::FlagType, Bugzilla::WebService::Group (+5 more)

### Community 54 - "M2 Importer Implementation Brief"
Cohesion: 0.18
Nodes (9): Bugzilla 5 Test Fixture, Golden Import Snapshot, ImportMap Id Mapping, Import Report, M2 Importer Implementation Brief, M2 Outcome Notes, Import Preflight Checks, Source Charset Modes (+1 more)

### Community 55 - "ldapClient.ts"
Cohesion: 0.19
Nodes (17): bind(), boundConnections, cacheKey(), Connection, encodeLength(), enumerated(), integer(), ldapMessage() (+9 more)

### Community 56 - "reports/page.tsx"
Cohesion: 0.31
Nodes (6): GROUP_BY_FIELDS, Report, ReportGroup, ReportsPage(), SavedSearch, barWidth()

### Community 57 - "voteRepository.ts"
Cohesion: 0.14
Nodes (16): castVote(), CastVoteResult, mapTxError(), removeVote(), VoteState, expectTotalsInSync(), reloadBug(), votesSum() (+8 more)

### Community 58 - "NotFoundError"
Cohesion: 0.12
Nodes (29): ForbiddenError, NotFoundError, assertAttachmentVisible(), authorizeAttachmentEdit(), deleteAttachment(), FIELD_NAMES, isAdminMember(), markObsolete() (+21 more)

### Community 59 - "bugGroupsDerivedRead.test-int.ts"
Cohesion: 0.07
Nodes (21): createSavedSearch(), createWhine(), assignBugToGroup(), createBugGroupRow(), restrictedPairFixture(), seedDueWhineOn(), authed(), cleanupProductIds (+13 more)

### Community 60 - "run/page.tsx"
Cohesion: 0.29
Nodes (7): BugRow, RunSavedSearchPage(), BugRow, SearchPage(), numericIdOrNotFound(), CsvExportQuery, exportCsvHref()

### Community 61 - "compilerOptions"
Cohesion: 0.18
Nodes (10): compilerOptions, allowJs, incremental, jsx, moduleResolution, plugins, exclude, extends (+2 more)

### Community 62 - "Typezilla Status"
Cohesion: 0.29
Nodes (4): Ops 015 Harness and Hygiene, Phase 5 Cost Results, Parallel Integration Suite, Per-worker Database Schemas

### Community 63 - "Bugzilla 5.2 Parameter Inventory (Reference Only)"
Cohesion: 0.11
Nodes (19): Bugzilla 5.2 Parameter Inventory (Reference Only), Counts, Panel: Admin (`Bugzilla/Config/Admin.pm`, sortkey 200) — 4 parameters, Panel: Advanced (`Bugzilla/Config/Advanced.pm`, sortkey 1700) — 4 parameters, Panel: Attachment (`Bugzilla/Config/Attachment.pm`, sortkey 400) — 5 parameters, Panel: Auth (`Bugzilla/Config/Auth.pm`, sortkey 300) — 14 parameters, Panel: BugChange (`Bugzilla/Config/BugChange.pm`, sortkey 500) — 7 parameters, Panel: BugFields (`Bugzilla/Config/BugFields.pm`, sortkey 600) — 10 parameters (+11 more)

### Community 64 - "cadence.ts"
Cohesion: 0.27
Nodes (7): isDue(), isoDayOfWeek(), nextDueAfter(), slotOn(), WhineScheduleSpec, daily, load()

### Community 65 - "compilerOptions"
Cohesion: 0.20
Nodes (9): compilerOptions, esModuleInterop, forceConsistentCasingInFileNames, module, moduleResolution, noEmit, skipLibCheck, strict (+1 more)

### Community 67 - "mfaPersistence.test-int.ts"
Cohesion: 0.06
Nodes (39): TestUser, base32Decode(), codeFor(), enrollAndActivate(), passwordLoginForMfa(), post(), STEP, T0 (+31 more)

### Community 68 - "Typezilla"
Cohesion: 0.22
Nodes (3): Bugzilla 5 Importer, Custom Fields, Typezilla

### Community 69 - "bz52.web"
Cohesion: 0.09
Nodes (22): context, dockerfile, build, environment, image, tmpfs, volumes, build (+14 more)

### Community 70 - "middleware/auth.ts"
Cohesion: 0.26
Nodes (9): ActorContext, runWithActor(), storage, fastify, FastifyRequest, requireAuth(), resolveUser(), resolveApiKeyUser() (+1 more)

### Community 71 - "bugExportRepository.ts"
Cohesion: 0.17
Nodes (17): ActivityRow, AttachmentRow, CommentRow, findBug(), isInsider(), loadBugExport(), getInsiderGroupId(), exportParams (+9 more)

### Community 72 - "server.ts"
Cohesion: 0.23
Nodes (6): StartOptions, startServer(), startMysqlOnce(), Running, API_PORT, globalSetup()

### Community 73 - "ReportBuilder"
Cohesion: 0.13
Nodes (18): AttachmentRow, mapAttachment(), NamedQueryRow, AttachmentInput, writeAttachment(), lookupMap(), MapDb, recordMap() (+10 more)

### Community 74 - "Custom Field EAV Storage"
Cohesion: 0.29
Nodes (5): M3 Custom Fields, Runtime Zod Schema Builder, Custom Field EAV Storage, M3 Custom Fields Implementation Brief, M3 Outcome Notes

### Community 75 - "install.sh"
Cohesion: 0.52
Nodes (6): die(), info(), prompt(), install.sh script, success(), warn()

### Community 76 - "src/db.ts"
Cohesion: 0.09
Nodes (21): adapter, CORE_GROUPS, ensureCoreGroups(), prisma, runSeed(), listActivity(), createComponent(), createProduct() (+13 more)

### Community 77 - "allowBuilds"
Cohesion: 0.29
Nodes (6): allowBuilds, bcrypt, esbuild, prisma, @prisma/engines, packages

### Community 78 - "schemas/bug.ts"
Cohesion: 0.17
Nodes (6): alias, CreateBugInput, createBugSchema, isoDate, validPayload, base

### Community 79 - "recorder.ts"
Cohesion: 0.15
Nodes (17): ContractCase, ContractFixture, loadFixtures(), normalizeVolatile(), typezillaPath(), VOLATILE, VOLATILE_KEYS, ADMIN (+9 more)

### Community 80 - "search/report.ts"
Cohesion: 0.14
Nodes (13): FieldDef, GROUP_BY_FIELDS, GROUPABLE_CUSTOM_TYPES, groupRows(), ReportGroup, validateGroupBy(), all, due (+5 more)

### Community 81 - "Typezilla Status"
Cohesion: 0.17
Nodes (11): M1 Parity Fields and Audit Completeness, M2 Bugzilla 5 Importer, M4 Reports and Whining, M5 Voting, Post-v1 Implementation Plan, M4 Outcome Notes, M4 Reports and Whining Brief, M5 Review Follow-ups (+3 more)

### Community 83 - "M1–M8 task index (from `docs/plans/pv3-019-parallel-plan.md`)"
Cohesion: 0.20
Nodes (10): M0 — Specification and harnesses (tasks 1–7), M1–M8 task index (from `docs/plans/pv3-019-parallel-plan.md`), M1 — Security and data model (tasks 8–21), M2 — Admin configuration (tasks 22–44), M3 — Bug features (tasks 45–63), M4 — Search, lists and reports (tasks 64–82), M5 — Mail (tasks 83–94), M6 — API contracts (tasks 95–107) (+2 more)

### Community 84 - "prisma.config.ts"
Cohesion: 0.50
Nodes (3): prisma@^7.10.1, getDatabaseUrl(), prisma

### Community 87 - "mail.ts"
Cohesion: 0.22
Nodes (6): buildWhineMail(), BuildWhineMailInput, MAIL_ROW_CAP, WhineRow, base, load()

### Community 88 - "M0-M1 Implementation Plan"
Cohesion: 0.29
Nodes (5): M0-M1 Implementation Brief, mysql-memory-server Integration Testing, BugActivity Audit Rows, M0-M1 Implementation Plan, truncateAll Per-test Reset

### Community 89 - "scripts"
Cohesion: 0.40
Nodes (5): scripts, dev, import, seed, test:integration

### Community 90 - "server/tsconfig.json"
Cohesion: 0.50
Nodes (3): extends, include, ../../tsconfig.base.json

### Community 91 - "catalog.ts"
Cohesion: 0.14
Nodes (12): Catalog, catalog, en, localeSchema, SUPPORTED_LOCALES, UserLocale, mailCatalog, mailEn (+4 more)

### Community 92 - "shared/tsconfig.json"
Cohesion: 0.50
Nodes (3): extends, include, ../../tsconfig.base.json

### Community 93 - "schemas/auth.ts"
Cohesion: 0.17
Nodes (13): activateSchema, createApiKeySchema, emailChangeSchema, forgotPasswordSchema, LoginInput, loginSchema, passwordPolicy(), RegisterInput (+5 more)

### Community 94 - "FlagType"
Cohesion: 0.38
Nodes (7): FlagType, Product, Bug, Fragment summary, Owning-task mapping (plan `docs/plans/pv3-019-parallel-plan.md`), Summary, Transport surface notes

### Community 95 - "loginAs"
Cohesion: 0.07
Nodes (28): loginAs(), authorOwnsAttachment(), editorAuthoredAttachmentOnOthersBug(), insertAttachment(), spies, login(), restrictedFixture(), setBugAccessFlags() (+20 more)

### Community 96 - "nav/registry.ts"
Cohesion: 0.36
Nodes (6): navItems, loadNavItems(), NavItemModule, navItemsFor(), NavAudience, NavItem

### Community 97 - "booleanChartCustomFields.test.ts"
Cohesion: 0.36
Nodes (6): booleanChartSchema, compileChart(), one(), single(), one(), single()

### Community 102 - "[id]/page.tsx"
Cohesion: 0.15
Nodes (20): CustomFieldInputs(), Activity, BugPage(), Comment, Flag, ProductWithMilestones, inFlightPolicy, productPolicy() (+12 more)

### Community 103 - "migration30-whine-claim.test-int.ts"
Cohesion: 0.40
Nodes (5): dirs(), migrateAll(), MIGRATIONS_DIR, SCHEMA_FILE, SCRATCH_DB

### Community 104 - "Typezilla Parallel Plan — Full Bugzilla 5.2 Parity (pv3)"
Cohesion: 0.17
Nodes (11): M7 — Importer and XML completeness, M8 — Final checks, Risks and mitigations, Rules for every subagent prompt, Scope and acceptance criteria, Typezilla Parallel Plan — Full Bugzilla 5.2 Parity (pv3), Wave 34 (depends on 107), Wave 35 (depends on 108, 109) (+3 more)

### Community 105 - "flags.ts"
Cohesion: 0.28
Nodes (9): FlagRow, FlagTypeRow, mapFlag(), mapFlagType(), FlagsInput, writeFlags(), flag, lookups (+1 more)

### Community 106 - "M7 Notifications Brief"
Cohesion: 0.50
Nodes (3): Bugmail Composer, Email Preferences, M7 Notifications Brief

### Community 107 - "fidelity.test-int.ts"
Cohesion: 0.29
Nodes (4): SQL_PATH, statusMappings, targetRows(), targetTables()

### Community 108 - "csv.properties.test.ts"
Cohesion: 0.23
Nodes (6): bugsToCSV(), cell(), RFC-4180, cell, RFC-4180, RFC-4180

### Community 109 - "recoveryAfterFailures.test-int.ts"
Cohesion: 0.26
Nodes (10): base32Decode(), codeFor(), enrollAndActivate(), fourWrongTotp(), passwordLoginForMfa(), post(), STEP, T0 (+2 more)

### Community 110 - "adminUsers.test.ts"
Cohesion: 0.25
Nodes (6): ADMIN, adminSession, db, inject(), plebSession, USER

### Community 111 - "quicksearch.ts"
Cohesion: 0.38
Nodes (5): ChartField, FIELDS, isField(), parseQuickSearch(), SearchClause

### Community 112 - "transitions.test.ts"
Cohesion: 0.20
Nodes (9): Delegation outcomes, M0 — Specification and harnesses, Wave 1 (parallel), TRANSITIONS, validateTransition(), ALL, EXPECTED, invalidPairs (+1 more)

### Community 113 - "createUser"
Cohesion: 0.10
Nodes (39): createAttachment(), setSystemParameter(), addToGroup(), createGroupRow(), createUser(), setup(), decoyFixture(), file() (+31 more)

### Community 114 - "booleanChart.properties.test.ts"
Cohesion: 0.40
Nodes (4): chart, condition, field, operator

### Community 115 - "impersonation.test.ts"
Cohesion: 0.25
Nodes (6): ADMIN, adminSession, db, impersonationSession, inject(), TARGET

### Community 116 - "watchUserRepository.ts"
Cohesion: 0.46
Nodes (5): WatchError, addWatch(), getWatchers(), getWatching(), removeWatch()

### Community 117 - "writers/customFields.ts"
Cohesion: 0.08
Nodes (25): defaultSource(), SourceReader, SourceRow, XmlSourceReader, CustomFieldType, inferType(), isBoolean(), isDate() (+17 more)

### Community 118 - "M9 Implementation Brief — Web UI"
Cohesion: 0.22
Nodes (8): Conventions, Environment variables for apps/web, M9 Implementation Brief — Web UI, New packages in apps/web, Next.js app setup in `apps/web/`, Playwright e2e tests (`apps/web/e2e/`), Playwright setup notes, Scope

### Community 119 - "API contract harness (Bugzilla 5.2 parity)"
Cohesion: 0.33
Nodes (5): API contract harness (Bugzilla 5.2 parity), Fixtures, Layout, Recording fixtures from the live 5.2 reference, Running the replay (offline, deterministic)

### Community 120 - "openapi.test-int.ts"
Cohesion: 0.33
Nodes (4): @apidevtools/swagger-parser@^13.1.0, collectEnumValues(), EXPECTED, @apidevtools/swagger-parser

### Community 121 - "exports"
Cohesion: 0.22
Nodes (9): exports, ./i18n, ./import/xml, ./permissions, ./permissions/bugVisibility, ./search, ./votes, ./whine/cadence (+1 more)

### Community 122 - "api.ts"
Cohesion: 0.10
Nodes (19): config, GET(), GET(), ImpersonationBanner(), metadata, RootLayout(), ProfilePage(), GET() (+11 more)

### Community 124 - "compose.test.ts"
Cohesion: 0.27
Nodes (7): compose(), install(), read(), readme(), FeatureCatalog, loadFeatureCatalogs(), mergeFeatureCatalogs()

### Community 125 - "src/index.ts"
Cohesion: 0.09
Nodes (16): VERSION, VisibilityControl, createAttachmentSchema, addMemberSchema, createGroupSchema, NOTIFICATION_EVENTS, NotificationEvent, notificationEventSchema (+8 more)

### Community 126 - "schemas/flag.ts"
Cohesion: 0.43
Nodes (5): CreateFlagTypeInput, createFlagTypeSchema, FlagStatus, flagStatusSchema, setFlagSchema

### Community 127 - "2026-11-20 — M0 Wave 1"
Cohesion: 0.29
Nodes (6): 2026-11-20 — M0 Wave 1, M1 execution and first gate, Next work, pv3 execution log, Reference environment, Verification

### Community 128 - "M2 — Admin configuration"
Cohesion: 0.29
Nodes (7): M2 — Admin configuration, Wave 10 (depends on 33–39), Wave 11 (depends on 40, 41), Wave 12 (depends on 42, 43), Wave 7 (depends on 21; uses task 6), Wave 8 (depends on 22–29), Wave 9 (depends on 30–32)

### Community 129 - "M3 — Bug features"
Cohesion: 0.29
Nodes (7): M3 — Bug features, Wave 13 (depends on 44), Wave 14 (depends on 45–52), Wave 15 (depends on 53), Wave 16 (depends on 56–59), Wave 17 (depends on 60), Wave 18 (depends on 54–62)

### Community 130 - "Bugzilla 5.2 Parity Matrix — Index"
Cohesion: 0.40
Nodes (5): Assessment progress, Bugzilla 5.2 Parity Matrix — Index, Owning milestone/task explanation, Scope definitions, Status of this index

### Community 131 - "M6 — API contracts"
Cohesion: 0.29
Nodes (7): M6 — API contracts, Wave 28 (depends on 94; extends task 2), Wave 29 (depends on 95–99), Wave 30 (depends on 100), Wave 31 (depends on 102, 103), Wave 32 (depends on 104, 105), Wave 33 (depends on 101, 106)

### Community 132 - "booleanChartCustomFields.test.ts"
Cohesion: 0.33
Nodes (4): OPERATORS, cf(), customFields, one()

### Community 133 - "migration20-parity-fields.test-int.ts"
Cohesion: 0.40
Nodes (4): migrationDirs(), MIGRATIONS_DIR, SCRATCH_DB, seedAtMigration19()

### Community 134 - "migration31-auth-provider.test-int.ts"
Cohesion: 0.40
Nodes (5): dirs(), migrateAll(), MIGRATIONS_DIR, SCHEMA_FILE, SCRATCH_DB

### Community 135 - "pv2-018 Task 8 — Extension / REST compatibility recon"
Cohesion: 0.11
Nodes (17): createCapturingTransport(), createSmtpTransport(), getTransport(), 1.2 `/rest/*` in `apps/server/src/routes/products.ts`, 1.3 Non-`/rest` in `apps/server/src/routes/auth.ts`, 1. Current HTTP surface (authoritative line numbers), 4. Extension-hook seams (the shortlist for Task 18), 6. Recommendations (cheap aliases vs intentional deviations) (+9 more)

### Community 137 - "Typezilla Parallel Plan — Full Bugzilla Parity (pv2)"
Cohesion: 0.50
Nodes (3): Context for the executing session, Execution notes for the orchestrating session, Typezilla Parallel Plan — Full Bugzilla Parity (pv2)

### Community 138 - "Importer fidelity harness (M0 task 3)"
Cohesion: 0.40
Nodes (4): Current state: MINIMAL DEV FIXTURE (intentionally red), Importer fidelity harness (M0 task 3), Regenerating the reference dump, Running

### Community 139 - "M5 — Mail"
Cohesion: 0.33
Nodes (6): M5 — Mail, Wave 23 (depends on 82), Wave 24 (depends on 83–87), Wave 25 (depends on 88), Wave 26 (depends on 89), Wave 27 (depends on 90–93)

### Community 140 - "bcrypt"
Cohesion: 0.40
Nodes (3): bcrypt@^6.0.0, SEED_PASSWORD, bcrypt

### Community 141 - "bugzilla-5.2-matrix.md"
Cohesion: 0.22
Nodes (4): Bugzilla 5.2 Reference Inventory — CGI Scripts, email_in.pl, and User Settings, Root CGI scripts and email_in.pl, Row counts, User setting definitions

### Community 145 - "product.ts"
Cohesion: 0.19
Nodes (11): createProductSchema, groupControlSchema, productGroupControlSchema, votePolicySchema, BugVoteCount, castVoteSchema, INT32_MAX, canCast() (+3 more)

### Community 146 - "migration22-custom-fields.test-int.ts"
Cohesion: 0.50
Nodes (4): dirs(), migrateAll(), MIGRATIONS_DIR, SCRATCH_DB

### Community 147 - "bugs/page.tsx"
Cohesion: 0.50
Nodes (4): BUG_SORTS, BugListPage(), BugRow, toInt()

### Community 148 - "M4 — Search, lists and reports"
Cohesion: 0.40
Nodes (5): M4 — Search, lists and reports, Wave 19 (depends on 63), Wave 20 (depends on 64–71), Wave 21 (depends on 72–75), Wave 22 (depends on 76–81)

### Community 153 - "ref_mysql2"
Cohesion: 0.07
Nodes (35): FIXTURE_DIR, fixtureDbName(), loadBugzillaFixture(), scratchDbName(), startMysqlOnceForWorker(), BRIEF_TABLES, Fixture, load() (+27 more)

## Knowledge Gaps
- **49 isolated node(s):** `RFC-6238`, `RFC-6238`, `RFC-6238`, `RFC-6238`, `RFC-6238` (+44 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 1065 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **20 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `prisma` connect `src/db.ts` to `customFieldRepository.ts`, `updateBug`, `importWriters.ts`, `compat.ts`, `migration20-parity-fields.test-int.ts`, `ConflictError`, `createTaxonomy`, `rest.ts`, `bcrypt`, `customFieldWrite.test-int.ts`, `restRoutes`, `mfaRepository.ts`, `createApiKeyFor`, `importRun.ts`, `cli.ts`, `ldap.ts`, `commentRepository.ts`, `prisma`, `mail.locale.test.ts`, `bugRepository.ts`, `scheduler.ts`, `authRepository.ts`, `ref_vitest`, `bugmail.ts`, `ldapClient.ts`, `voteRepository.ts`, `NotFoundError`, `bugGroupsDerivedRead.test-int.ts`, `mfaPersistence.test-int.ts`, `bugExportRepository.ts`, `ReportBuilder`, `loginAs`, `fidelity.test-int.ts`, `recoveryAfterFailures.test-int.ts`, `createUser`, `watchUserRepository.ts`?**
  _High betweenness centrality (0.061) - this node is a cross-community bridge._
- **Are the 9 inferred relationships involving `insertBug()` (e.g. with `makeBug()` and `makeBug()`) actually correct?**
  _`insertBug()` has 9 INFERRED edges - model-reasoned connections that need verification._
- **What connects `RFC-6238`, `RFC-6238`, `RFC-6238` to the rest of the system?**
  _49 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `customFieldRepository.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.0728744939271255 - nodes in this community are weakly interconnected._
- **Why does `canSeeBug()` connect `permissions/index.ts` to `Typezilla Parallel Plan — Full Bugzilla 5.2 Parity (pv3)`, `bugVisibility.test.ts`, `M1–M8 task index (from `docs/plans/pv3-019-parallel-plan.md`)`, `bugs.ts`?**
  _High betweenness centrality (0.035) - this node is a cross-community bridge._
- **Should `updateBug` be split into smaller, more focused modules?**
  _Cohesion score 0.1396011396011396 - nodes in this community are weakly interconnected._
- **Why does `Bugzilla 5.2 Database Table Inventory` connect `bugs.ts` to `bugzilla-5.2-matrix.md`, `permissions/index.ts`?**
  _High betweenness centrality (0.027) - this node is a cross-community bridge._