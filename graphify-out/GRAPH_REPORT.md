# Graph Report - typezilla  (2026-11-18)

## Corpus Check
- 423 files · ~223,698 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 11 file(s) not represented in the graph (top: (none) 6, .example 2, .toml 1)

## Summary
- 2201 nodes · 6053 edges · 123 communities (108 shown, 15 thin omitted)
- Extraction: 97% EXTRACTED · 3% INFERRED · 0% AMBIGUOUS · INFERRED: 191 edges (avg confidence: 0.9)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `4e0f4beb`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- customFieldRepository.ts
- web/package.json
- importWriters.ts
- Typezilla Rebuild Plan
- compat.ts
- src/db.ts
- ForbiddenError
- voteSearch.test-int.ts
- ldapClient.ts
- firstParam
- mysql
- rest.ts
- restRoutes
- writers/customFields.test.ts
- bugs.ts
- actions.ts
- createUser
- mysql2
- bugRepository.ts
- customFieldWrite.test-int.ts
- ldap.ts
- importPreflight.test-int.ts
- ref_node_fs
- helpers/db.ts
- The plan
- shared/package.json
- writers/customFields.ts
- run.ts
- product.ts
- xml.ts
- schemas/bug.ts
- permissions/index.ts
- MysqlSourceReader
- workflow.test.ts
- mail.locale.test.ts
- users.ts
- migration30-whine-claim.test-int.ts
- steps
- server/package.json
- createApiKeyFor
- scheduler.ts
- createTaxonomy
- package.json
- schemas/customFields.ts
- compileChart
- authRepository.ts
- dependencies
- api.ts
- booleanChart.ts
- ref_vitest
- bugmail.test.ts
- ref_zod
- flags.ts
- InMemoryImportMap
- M2 Importer Implementation Brief
- activity.test.ts
- reports/page.tsx
- buildCustomFieldsSchema.test.ts
- NotFoundError
- middleware/auth.ts
- groups/page.tsx
- compilerOptions
- Typezilla Status
- e2e/helpers.ts
- cadence.ts
- compilerOptions
- cli.test.ts
- taxonomy.ts
- Typezilla
- importGuard.test.ts
- server.ts
- bugExportRepository.ts
- pv2-018 Task 8 — Extension / REST compatibility recon
- context.ts
- Custom Field EAV Storage
- install.sh
- quicksearch.ts
- allowBuilds
- transport.ts
- @fastify/swagger
- search/report.ts
- Post-v1 Implementation Plan
- BugVote Model
- openapi.test-int.ts
- prisma.config.ts
- whines.ts
- AGENTS.md
- mail.ts
- flagRepository.test-int.ts
- scripts
- server/tsconfig.json
- catalog.ts
- shared/tsconfig.json
- src/index.ts
- importWritersUsers.test-int.ts
- M4 Reports and Whining Brief
- csv.properties.test.ts
- @fastify/cookie
- Breaking Next.js Changes Warning
- Agent Model Pins
- Test Gate Commands
- [id]/page.tsx
- fixtures.ts
- migration29-user-locale.test-int.ts
- report.test-int.ts
- products.ts
- pv2-018 Task 23 — Bugzilla REST v1 compatibility layer
- @prisma/adapter-mariadb
- csvRoutes.test-int.ts
- bugmail.test.ts
- i18n.ts
- compose.test.ts
- schemas/auth.ts
- schemas/flag.ts
- whineSchema.test-int.ts
- schemas/comment.ts
- migration25-voting.test-int.ts
- bugs/page.tsx
- @fastify/multipart
- tsx@^4.23.15
- enabled.test.ts
- @fastify/rate-limit

## God Nodes (most connected - your core abstractions)
1. `prisma` - 110 edges
2. `createTaxonomy()` - 92 edges
3. `createUser()` - 84 edges
4. `insertBug()` - 73 edges
5. `restRoutes()` - 67 edges
6. `ValidationError` - 64 edges
7. `NotFoundError` - 62 edges
8. `compatRoutes()` - 58 edges
9. `errorMessage()` - 55 edges
10. `buildApp()` - 53 edges

## Surprising Connections (you probably didn't know these)
- `1. Auth (Bugzilla credential forms)` --references--> `resolveUser()`  [INFERRED]
  docs/plans/pv2-018-task23-compat.md → apps/server/src/middleware/auth.ts
- `7. Open questions for the orchestrator / Task 23` --references--> `sendBugMail()`  [INFERRED]
  docs/plans/pv2-018-extension-compat-recon.md → apps/server/src/notifications/bugmail.ts
- `2.5 Login — `/rest/login` does not exist` --references--> `createApiKey()`  [INFERRED]
  docs/plans/pv2-018-extension-compat-recon.md → apps/server/src/repositories/authRepository.ts
- `3. Bug routes and response shapes` --references--> `fromBugzillaBugInput()`  [INFERRED]
  docs/plans/pv2-018-task23-compat.md → apps/server/src/routes/compatAdapters.ts
- `4. cc / votes adapters, product / user / field` --references--> `removeVote()`  [INFERRED]
  docs/plans/pv2-018-task23-compat.md → apps/server/src/repositories/voteRepository.ts

## Import Cycles
- None detected.

## Hyperedges (group relationships)
- **Post-v1 milestone sequence M1-M5** — docs_plans_pv1_011_post_v1_brief_m1_parity_fields, docs_plans_pv1_011_post_v1_brief_m2_importer, docs_plans_pv1_011_post_v1_brief_m3_custom_fields, docs_plans_pv1_011_post_v1_brief_m4_reports_whining, docs_plans_pv1_011_post_v1_brief_m5_voting [EXTRACTED 1.00]
- **v1 rebuild milestone briefs implementing the rebuild plan** — docs_plans_v1_001_typezilla_rebuild_rebuild_plan, docs_plans_v1_002_m0_m1_brief_m0_m1_brief, docs_plans_v1_003_m2_brief_identity_sessions, docs_plans_v1_004_m3_brief_permission_engine_brief, docs_plans_v1_005_m4_brief_bug_lifecycle_brief, docs_plans_v1_006_m5_brief_attachments_flags_brief, docs_plans_v1_007_m6_brief_search_brief, docs_plans_v1_008_m7_brief_notifications_brief, docs_plans_v1_009_m8_brief_rest_hardening_brief [EXTRACTED 1.00]
- **Whining feature stack: scheduler, at-most-once sends, user-facing docs** — readme_whining, docs_plans_pv1_014_m4_brief_whine_scheduler, docs_plans_pv1_014_m4_brief_at_most_once_sends [INFERRED 0.85]

## Communities (123 total, 15 thin omitted)

### Community 0 - "customFieldRepository.ts"
Cohesion: 0.08
Nodes (30): ValidationError, addCustomFieldOption(), afterValue(), assertField(), assertProductsExist(), beforeValue(), CustomFieldOptionPatch, customFieldOptionPatchSchema (+22 more)

### Community 1 - "web/package.json"
Cohesion: 0.10
Nodes (24): dependencies, next@^16.4.6, react@^19.3.1, react-dom@^19.3.1, @typezilla/shared@workspace:*, devDependencies, mysql2@^3.24.6, @playwright/test@^1.64.1 (+16 more)

### Community 2 - "importWriters.ts"
Cohesion: 0.15
Nodes (27): bugBatch(), Ctx, fetchFixtureBlob(), FIXTURE_BLOBS, importAttachments(), importBugs(), importTaxonomy(), importThroughBugs() (+19 more)

### Community 3 - "Typezilla Rebuild Plan"
Cohesion: 0.04
Nodes (35): Whine Scheduler, Permission Engine Design, Typezilla Rebuild Plan, Monorepo Layout, Test Strategy, Bug Workflow State Machine, M0-M1 Implementation Brief, mysql-memory-server Integration Testing (+27 more)

### Community 4 - "compat.ts"
Cohesion: 0.11
Nodes (43): getBug(), keywordNames(), withKeywords(), withMyVote(), body(), bugNames(), COMPAT_COLUMNS, compatRoutes() (+35 more)

### Community 5 - "src/db.ts"
Cohesion: 0.09
Nodes (24): adapter, prisma, clearSentMails(), getSentMails(), getPreferences(), getPreferencesForUsers(), setPreference(), file() (+16 more)

### Community 6 - "ForbiddenError"
Cohesion: 0.11
Nodes (26): CORE_GROUPS, ensureCoreGroups(), runSeed(), ForbiddenError, createBug(), listActivity(), editComment(), listComments() (+18 more)

### Community 7 - "voteSearch.test-int.ts"
Cohesion: 0.36
Nodes (5): authed(), marker(), setup(), setVotes(), votesSum()

### Community 8 - "ldapClient.ts"
Cohesion: 0.13
Nodes (27): bind(), boundConnections, cacheKey(), Connection, encodeLength(), enumerated(), integer(), ldapMessage() (+19 more)

### Community 9 - "firstParam"
Cohesion: 0.16
Nodes (25): ActivatePage(), CustomFieldsPage(), Named, FlagType, FlagTypesPage(), Keyword, KeywordsPage(), Product (+17 more)

### Community 10 - "mysql"
Cohesion: 0.05
Nodes (37): context, dockerfile, mailpit, mysql, DATABASE_URL, HOST, MYSQL_DATABASE, MYSQL_PASSWORD (+29 more)

### Community 11 - "rest.ts"
Cohesion: 0.05
Nodes (39): WatchError, BugChange, listKeywords(), addWatch(), getWatchers(), getWatching(), removeWatch(), addCommentBody (+31 more)

### Community 12 - "restRoutes"
Cohesion: 0.11
Nodes (42): currentActor(), sendBugMail(), ActivityChange, activityEntry(), activityValue(), recordActivity(), createAttachment(), getAttachment() (+34 more)

### Community 13 - "writers/customFields.test.ts"
Cohesion: 0.11
Nodes (11): EntityCounts, ImportReport, ImportWarning, ReportBuilder, CUSTOMFIELDS_COLS, FIELDDEF_COLS, load(), plan() (+3 more)

### Community 14 - "bugs.ts"
Cohesion: 0.09
Nodes (24): ActivityLookups, ActivityRow, EMAIL_FIELDS, mapActivity(), mapAttachment(), BugLookups, BugRow, mapBug() (+16 more)

### Community 15 - "actions.ts"
Cohesion: 0.18
Nodes (35): addCcAction(), addCommentAction(), addDependencyAction(), adoptSessionCookie(), controlField(), createBugAction(), createCustomFieldAction(), createFlagTypeAction() (+27 more)

### Community 16 - "createUser"
Cohesion: 0.12
Nodes (27): addToGroup(), createGroupRow(), createUser(), setControl(), Taxonomy, resolvedDuplicate(), seed(), setState() (+19 more)

### Community 17 - "mysql2"
Cohesion: 0.11
Nodes (24): FIXTURE_DIR, fixtureDbName(), loadBugzillaFixture(), scratchDbName(), startMysqlOnceForWorker(), BRIEF_TABLES, Fixture, load() (+16 more)

### Community 18 - "bugRepository.ts"
Cohesion: 0.05
Nodes (36): InvalidReferenceError, assertMilestoneInProduct(), assertOk(), assertReferencesExist(), BugListQuery, BugPatch, BugReferences, BugRow (+28 more)

### Community 19 - "customFieldWrite.test-int.ts"
Cohesion: 0.09
Nodes (14): createCustomField(), invalidate(), authedHeaders(), seed(), mkFields(), authHeaders(), seedShapes(), ExplainRow (+6 more)

### Community 20 - "ldap.ts"
Cohesion: 0.09
Nodes (21): AuthProvider, fastify, FastifyInstance, getAuthProvider(), parseRoleMap(), attribute(), attributeList(), DN_SPECIALS (+13 more)

### Community 21 - "importPreflight.test-int.ts"
Cohesion: 0.10
Nodes (25): failingSource(), fakeSource(), FakeSourceOptions, fullColumns(), Row, SchemaColumn, fixtureSql(), FROZEN (+17 more)

### Community 22 - "ref_node_fs"
Cohesion: 0.12
Nodes (14): dirs(), migrateAll(), MIGRATIONS_DIR, SCRATCH_DB, dirs(), migrateAll(), MIGRATIONS_DIR, SCRATCH_DB (+6 more)

### Community 23 - "helpers/db.ts"
Cohesion: 0.13
Nodes (19): mysql-memory-server@^1.17.0, bootStandalone(), bootWorkerDb(), defaultDeps, MySQLDB, schemaNameForWorker(), schemaNameFromUrl(), SqlConnection (+11 more)

### Community 24 - "The plan"
Cohesion: 0.17
Nodes (10): UnauthorizedError, stopImpersonation(), Context for the executing session, Execution notes for the orchestrating session, The plan, Typezilla Parallel Plan — Full Bugzilla Parity (pv2), Wave 3 (depends on 2), Wave 4 (depends on 3) (+2 more)

### Community 25 - "shared/package.json"
Cohesion: 0.17
Nodes (14): dependencies, zod@^4.6.7, devDependencies, fast-check@^4.10.2, @types/node@^26.6.6, typescript@^5.9.3, exports, @types/node (+6 more)

### Community 26 - "writers/customFields.ts"
Cohesion: 0.12
Nodes (19): existing(), ids(), runPreflight(), SourceReader, SourceRow, CustomFieldType, inferType(), isBoolean() (+11 more)

### Community 27 - "run.ts"
Cohesion: 0.17
Nodes (15): CliDeps, errorText(), issueLines(), Out, printReport(), runCli(), Source, ImportOptions (+7 more)

### Community 28 - "product.ts"
Cohesion: 0.24
Nodes (8): groupControlSchema, BugVoteCount, castVoteSchema, INT32_MAX, canCast(), exceedsBudget(), remainingBudget(), shouldAutoConfirm()

### Community 29 - "xml.ts"
Cohesion: 0.07
Nodes (40): defaultSource(), XmlSourceReader, ATTACHMENT_CONTAINERS, ATTACHMENT_SCALARS, AttachmentRow, BUG_CONTAINERS, BUG_SCALARS, BugRow (+32 more)

### Community 30 - "schemas/bug.ts"
Cohesion: 0.17
Nodes (6): alias, CreateBugInput, createBugSchema, isoDate, validPayload, base

### Community 31 - "permissions/index.ts"
Cohesion: 0.16
Nodes (13): canConfirmBug(), canEditBug(), canEnterBug(), ControlFlag, Controls, GroupIds, hasFlag(), ProductGroupControlRecord (+5 more)

### Community 32 - "MysqlSourceReader"
Cohesion: 0.13
Nodes (11): SourceCharset, isCfName(), SOURCE_COLUMNS, SOURCE_KEYS, MysqlSourceReader, q(), SchemaInfo, decodeText() (+3 more)

### Community 33 - "workflow.test.ts"
Cohesion: 0.11
Nodes (17): deriveBugState(), ctx, BugStatus, isReopen(), REOPEN_TARGETS, Resolution, RESOLVED_STATUSES, TRANSITIONS (+9 more)

### Community 34 - "mail.locale.test.ts"
Cohesion: 0.09
Nodes (19): bugAfterUpdate, BugAfterUpdateContext, bugBeforeUpdate, BugBeforeUpdateContext, HookHandler, hooks, HookUnregister, HookVetoError (+11 more)

### Community 35 - "users.ts"
Cohesion: 0.13
Nodes (17): CONTROL_VALUES, flattenGroups(), GroupGroupRow, GroupRow, mapGroup(), mapGroupName(), UserGroupRow, mapUser() (+9 more)

### Community 36 - "migration30-whine-claim.test-int.ts"
Cohesion: 0.40
Nodes (5): dirs(), migrateAll(), MIGRATIONS_DIR, SCHEMA_FILE, SCRATCH_DB

### Community 37 - "steps"
Cohesion: 0.15
Nodes (16): runs-on, steps, jobs, e2e, test, name, on, pull_request (+8 more)

### Community 38 - "server/package.json"
Cohesion: 0.21
Nodes (12): devDependencies, @types/bcrypt@^6.0.0, @types/nodemailer@^8.0.2, typescript@^5.9.3, vitest@^5.0.5, typescript, vitest, name (+4 more)

### Community 39 - "createApiKeyFor"
Cohesion: 0.09
Nodes (10): createApiKeyFor(), authHeaders(), authHeaders(), NEW_FIELDS, parityBug(), authHeaders(), mkFields(), authed() (+2 more)

### Community 40 - "scheduler.ts"
Cohesion: 0.17
Nodes (17): claimTick(), MAIL_COLUMNS, periodSlot(), releaseTick(), runDueWhines(), runIfDue(), sendableRecipients(), sendWhine() (+9 more)

### Community 41 - "createTaxonomy"
Cohesion: 0.11
Nodes (24): createComponent(), createTaxonomy(), insertBug(), makeBug(), twoBugs(), commentBy(), makeBug(), useValue() (+16 more)

### Community 42 - "package.json"
Cohesion: 0.14
Nodes (15): devDependencies, typescript@^5.9.3, vitest@^5.0.5, typescript, vitest, name, packageManager, private (+7 more)

### Community 43 - "schemas/customFields.ts"
Cohesion: 0.14
Nodes (14): CUSTOM_FIELD_TYPES, CustomFieldInput, customFieldInputSchema, customFieldNameSchema, CustomFieldOptionInput, customFieldOptionInputSchema, CustomFieldType, customFieldTypeSchema (+6 more)

### Community 44 - "compileChart"
Cohesion: 0.13
Nodes (14): booleanChartSchema, compileChart(), OPERATORS, one(), single(), chart, condition, field (+6 more)

### Community 45 - "authRepository.ts"
Cohesion: 0.16
Nodes (16): localAuthProvider, activateUser(), AUTH_PROVIDER_LOCAL, bcryptRounds(), createApiKey(), getDummyHash(), hashKey(), hex() (+8 more)

### Community 46 - "dependencies"
Cohesion: 0.13
Nodes (15): dependencies, bcrypt@^6.0.0, fastify-type-provider-zod@^7.0.0, mysql2@^3.24.6, nodemailer@^10.2.0, openapi-types@^12.1.3, @prisma/client@^7.10.1, @typezilla/shared@workspace:* (+7 more)

### Community 47 - "api.ts"
Cohesion: 0.17
Nodes (15): GET(), GET(), metadata, RootLayout(), ProfilePage(), GET(), logoutAction(), stopImpersonatingAction() (+7 more)

### Community 48 - "booleanChart.ts"
Cohesion: 0.18
Nodes (14): BooleanChartGroup, BugWhere, CHART_FIELDS, compileCondition(), compileCustomCondition(), Condition, conditionSchema, customEqualsLeaf() (+6 more)

### Community 49 - "ref_vitest"
Cohesion: 0.07
Nodes (24): buildApp(), loggerConfig(), loginAs(), ENV_VARS, creds, post(), registered(), authKinds() (+16 more)

### Community 50 - "bugmail.test.ts"
Cohesion: 0.27
Nodes (6): BugForRecipients, resolveRecipients(), bug, base, base, Wave 1 (parallel — all red tests + recon; no two tasks touch the same file)

### Community 51 - "ref_zod"
Cohesion: 0.18
Nodes (6): CreateAttachmentInput, createAttachmentSchema, MAX_PAGE_SIZE, Pagination, paginationSchema, base

### Community 52 - "flags.ts"
Cohesion: 0.28
Nodes (9): FlagRow, FlagTypeRow, mapFlag(), mapFlagType(), FlagsInput, writeFlags(), flag, lookups (+1 more)

### Community 54 - "M2 Importer Implementation Brief"
Cohesion: 0.18
Nodes (9): Bugzilla 5 Test Fixture, Golden Import Snapshot, ImportMap Id Mapping, Import Report, M2 Importer Implementation Brief, M2 Outcome Notes, Import Preflight Checks, Source Charset Modes (+1 more)

### Community 55 - "activity.test.ts"
Cohesion: 0.14
Nodes (9): ACTIVITY_FIELD_NAMES, fields, lookups, row, users, load(), collectWarnings(), Warning (+1 more)

### Community 56 - "reports/page.tsx"
Cohesion: 0.31
Nodes (6): GROUP_BY_FIELDS, Report, ReportGroup, ReportsPage(), SavedSearch, barWidth()

### Community 57 - "buildCustomFieldsSchema.test.ts"
Cohesion: 0.20
Nodes (10): buildCustomFieldsSchema(), isClear(), all, create(), due, flag, tags, team (+2 more)

### Community 58 - "NotFoundError"
Cohesion: 0.09
Nodes (31): ConflictError, NotFoundError, WorkflowError, errorEnvelope(), HttpError, registerErrorEnvelope(), toStatus(), mapAliasConflict() (+23 more)

### Community 59 - "middleware/auth.ts"
Cohesion: 0.17
Nodes (13): ActorContext, runWithActor(), storage, fastify, FastifyRequest, requireAuth(), resolveUser(), resolveApiKeyUser() (+5 more)

### Community 60 - "groups/page.tsx"
Cohesion: 0.11
Nodes (14): config, ControlSelect(), GroupControl, GroupControlsPage(), BugRow, RunSavedSearchPage(), BugRow, SearchPage() (+6 more)

### Community 61 - "compilerOptions"
Cohesion: 0.18
Nodes (10): compilerOptions, allowJs, incremental, jsx, moduleResolution, plugins, exclude, extends (+2 more)

### Community 62 - "Typezilla Status"
Cohesion: 0.22
Nodes (6): Ops 015 Harness and Hygiene, Phase 5 Cost Results, Parallel Integration Suite, Per-worker Database Schemas, Milestone Table, Typezilla Status

### Community 63 - "e2e/helpers.ts"
Cohesion: 0.27
Nodes (6): ADMIN, API, loginAs(), PASSWORD, USER, @playwright/test

### Community 64 - "cadence.ts"
Cohesion: 0.27
Nodes (7): isDue(), isoDayOfWeek(), nextDueAfter(), slotOn(), WhineScheduleSpec, daily, load()

### Community 65 - "compilerOptions"
Cohesion: 0.20
Nodes (9): compilerOptions, esModuleInterop, forceConsistentCasingInFileNames, module, moduleResolution, noEmit, skipLibCheck, strict (+1 more)

### Community 66 - "cli.test.ts"
Cohesion: 0.24
Nodes (7): loadCli(), ARGV, BLOCKER, exec(), execXml(), harness(), REPORT

### Community 67 - "taxonomy.ts"
Cohesion: 0.26
Nodes (8): mapControlValue(), diffVisibility(), GroupControlRow, mapGroupControl(), Named, TaxonomyInput, writeGroupControls(), row

### Community 68 - "Typezilla"
Cohesion: 0.22
Nodes (3): Bugzilla 5 Importer, Custom Fields, Typezilla

### Community 69 - "importGuard.test.ts"
Cohesion: 0.22
Nodes (6): findForbiddenImports(), IMPORT_DIR, specifiers(), tsFiles(), WORKFLOW_VALIDATORS, pages

### Community 70 - "server.ts"
Cohesion: 0.18
Nodes (7): SEED_PASSWORD, StartOptions, startServer(), startMysqlOnce(), Running, API_PORT, globalSetup()

### Community 71 - "bugExportRepository.ts"
Cohesion: 0.18
Nodes (16): ActivityRow, AttachmentRow, CommentRow, findBug(), isInsider(), loadBugExport(), exportParams, xmlExportRoutes() (+8 more)

### Community 72 - "pv2-018 Task 8 — Extension / REST compatibility recon"
Cohesion: 0.20
Nodes (9): 1.2 `/rest/*` in `apps/server/src/routes/products.ts`, 1.3 Non-`/rest` in `apps/server/src/routes/auth.ts`, 1. Current HTTP surface (authoritative line numbers), 6. Recommendations (cheap aliases vs intentional deviations), 7. Open questions for the orchestrator / Task 23, 8. Task 23 outcome (implemented), Explicitly out of scope (per the parallel plan), Keep as intentional deviations (document, don't implement) (+1 more)

### Community 73 - "context.ts"
Cohesion: 0.12
Nodes (25): PreflightError, DRY_RUN_TABLES, ImportStageError, runImport(), AttachmentRow, convertSavedSearch(), NamedQueryRow, AttachmentInput (+17 more)

### Community 74 - "Custom Field EAV Storage"
Cohesion: 0.29
Nodes (5): M3 Custom Fields, Runtime Zod Schema Builder, Custom Field EAV Storage, M3 Custom Fields Implementation Brief, M3 Outcome Notes

### Community 75 - "install.sh"
Cohesion: 0.52
Nodes (6): die(), info(), prompt(), install.sh script, success(), warn()

### Community 76 - "quicksearch.ts"
Cohesion: 0.21
Nodes (8): ChartField, COLUMNS, DEFAULT_COLUMNS, SORTABLE_COLUMNS, FIELDS, isField(), parseQuickSearch(), SearchClause

### Community 77 - "allowBuilds"
Cohesion: 0.29
Nodes (6): allowBuilds, bcrypt, esbuild, prisma, @prisma/engines, packages

### Community 78 - "transport.ts"
Cohesion: 0.29
Nodes (8): createCapturingTransport(), createSmtpTransport(), getTransport(), MailTransport, sentMails, ENV_KEYS, saved, nodemailer

### Community 79 - "@fastify/swagger"
Cohesion: 0.33
Nodes (4): @fastify/swagger@^9.9.2, @fastify/swagger-ui@^6.1.2, @fastify/swagger, @fastify/swagger-ui

### Community 80 - "search/report.ts"
Cohesion: 0.29
Nodes (7): FieldDef, GROUP_BY_FIELDS, GROUPABLE_CUSTOM_TYPES, groupRows(), ReportGroup, validateGroupBy(), defs

### Community 81 - "Post-v1 Implementation Plan"
Cohesion: 0.47
Nodes (4): M1 Parity Fields and Audit Completeness, M2 Bugzilla 5 Importer, M5 Voting, Post-v1 Implementation Plan

### Community 82 - "BugVote Model"
Cohesion: 0.33
Nodes (4): Vote-based Auto-confirm, BugVote Model, M5 Review Follow-ups, M5 Voting Brief

### Community 83 - "openapi.test-int.ts"
Cohesion: 0.33
Nodes (4): @apidevtools/swagger-parser@^13.1.0, collectEnumValues(), EXPECTED, @apidevtools/swagger-parser

### Community 84 - "prisma.config.ts"
Cohesion: 0.50
Nodes (3): prisma@^7.10.1, getDatabaseUrl(), prisma

### Community 87 - "mail.ts"
Cohesion: 0.15
Nodes (10): buildWhineMail(), BuildWhineMailInput, MAIL_ROW_CAP, WhineRow, base, load(), Wave 2 (depends on 1 — green for wave-1 behaviors; builders need their red tests to exist), localeSchema (+2 more)

### Community 88 - "flagRepository.test-int.ts"
Cohesion: 0.25
Nodes (3): makeAdmin(), makeBug(), TypeOver

### Community 89 - "scripts"
Cohesion: 0.40
Nodes (5): scripts, dev, import, seed, test:integration

### Community 90 - "server/tsconfig.json"
Cohesion: 0.50
Nodes (3): extends, include, ../../tsconfig.base.json

### Community 91 - "catalog.ts"
Cohesion: 0.26
Nodes (10): Catalog, catalog, en, Locale, UserLocale, mailCatalog, mailEn, mailNo (+2 more)

### Community 92 - "shared/tsconfig.json"
Cohesion: 0.50
Nodes (3): extends, include, ../../tsconfig.base.json

### Community 93 - "src/index.ts"
Cohesion: 0.17
Nodes (7): VERSION, VisibilityControl, addMemberSchema, createGroupSchema, NOTIFICATION_EVENTS, NotificationEvent, notificationEventSchema

### Community 95 - "M4 Reports and Whining Brief"
Cohesion: 0.50
Nodes (3): M4 Reports and Whining, M4 Outcome Notes, M4 Reports and Whining Brief

### Community 96 - "csv.properties.test.ts"
Cohesion: 0.23
Nodes (6): bugsToCSV(), cell(), RFC-4180, cell, RFC-4180, RFC-4180

### Community 102 - "[id]/page.tsx"
Cohesion: 0.13
Nodes (21): CustomFieldInputs(), Activity, Attachment, Bug, BugPage(), Comment, Flag, ProductWithMilestones (+13 more)

### Community 103 - "fixtures.ts"
Cohesion: 0.20
Nodes (8): createProduct(), createSessionFor(), createVersion(), TestUser, migrationDirs(), MIGRATIONS_DIR, SCRATCH_DB, seedAtMigration19()

### Community 104 - "migration29-user-locale.test-int.ts"
Cohesion: 0.40
Nodes (5): dirs(), migrateAll(), MIGRATIONS_DIR, SCHEMA_FILE, SCRATCH_DB

### Community 106 - "products.ts"
Cohesion: 0.20
Nodes (14): fastify@^5.12.7, listUsers(), revokeApiKey(), HIDDEN, requireAdmin(), authRoutes(), parseId(), setSidCookie() (+6 more)

### Community 107 - "pv2-018 Task 23 — Bugzilla REST v1 compatibility layer"
Cohesion: 0.29
Nodes (6): 1. Auth (Bugzilla credential forms), 2. login / logout / valid_login, 3. Bug routes and response shapes, 4. cc / votes adapters, product / user / field, 5. Intentional deviations (documented, not chased), pv2-018 Task 23 — Bugzilla REST v1 compatibility layer

### Community 109 - "csvRoutes.test-int.ts"
Cohesion: 0.11
Nodes (7): authed(), cleanupProductIds, authed(), chart, makeWhine(), post(), BooleanChart

### Community 111 - "i18n.ts"
Cohesion: 0.43
Nodes (4): fromAcceptLanguage(), resolveLocale(), Translate, SUPPORTED_LOCALES

### Community 112 - "compose.test.ts"
Cohesion: 0.53
Nodes (4): compose(), install(), read(), readme()

### Community 113 - "schemas/auth.ts"
Cohesion: 0.31
Nodes (7): activateSchema, createApiKeySchema, LoginInput, loginSchema, RegisterInput, registerSchema, valid

### Community 114 - "schemas/flag.ts"
Cohesion: 0.43
Nodes (5): CreateFlagTypeInput, createFlagTypeSchema, FlagStatus, flagStatusSchema, setFlagSchema

### Community 115 - "whineSchema.test-int.ts"
Cohesion: 0.40
Nodes (4): dirs(), migrateAll(), MIGRATIONS_DIR, SCRATCH_DB

### Community 116 - "schemas/comment.ts"
Cohesion: 0.33
Nodes (4): EditCommentInput, editCommentSchema, ListCommentsQuery, listCommentsQuerySchema

### Community 117 - "migration25-voting.test-int.ts"
Cohesion: 0.50
Nodes (4): dirs(), migrateAll(), MIGRATIONS_DIR, SCRATCH_DB

### Community 118 - "bugs/page.tsx"
Cohesion: 0.50
Nodes (4): BUG_SORTS, BugListPage(), BugRow, toInt()

### Community 121 - "enabled.test.ts"
Cohesion: 0.50
Nodes (3): ENV_KEYS, load(), saved

## Knowledge Gaps
- **40 isolated node(s):** `RFC-4514`, `../../tsconfig.base.json`, `../../tsconfig.base.json`, `../../tsconfig.base.json`, `RFC-4180` (+35 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 774 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **15 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `prisma` connect `src/db.ts` to `customFieldRepository.ts`, `importWriters.ts`, `compat.ts`, `ForbiddenError`, `voteSearch.test-int.ts`, `rest.ts`, `restRoutes`, `createUser`, `bugRepository.ts`, `customFieldWrite.test-int.ts`, `ldap.ts`, `importPreflight.test-int.ts`, `run.ts`, `mail.locale.test.ts`, `createApiKeyFor`, `scheduler.ts`, `createTaxonomy`, `authRepository.ts`, `ref_vitest`, `NotFoundError`, `server.ts`, `bugExportRepository.ts`, `context.ts`, `flagRepository.test-int.ts`, `importWritersUsers.test-int.ts`, `fixtures.ts`, `report.test-int.ts`, `products.ts`, `csvRoutes.test-int.ts`?**
  _High betweenness centrality (0.067) - this node is a cross-community bridge._
- **Are the 6 inferred relationships involving `insertBug()` (e.g. with `makeBug()` and `makeBug()`) actually correct?**
  _`insertBug()` has 6 INFERRED edges - model-reasoned connections that need verification._
- **What connects `RFC-4514`, `../../tsconfig.base.json`, `../../tsconfig.base.json` to the rest of the system?**
  _40 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `customFieldRepository.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.08246225319396051 - nodes in this community are weakly interconnected._
- **Why does `mysql2` connect `mysql2` to `MysqlSourceReader`, `web/package.json`, `migration30-whine-claim.test-int.ts`, `fixtures.ts`, `migration29-user-locale.test-int.ts`, `whineSchema.test-int.ts`, `importPreflight.test-int.ts`, `ref_node_fs`, `helpers/db.ts`, `migration25-voting.test-int.ts`, `e2e/helpers.ts`?**
  _High betweenness centrality (0.027) - this node is a cross-community bridge._
- **Should `web/package.json` be split into smaller, more focused modules?**
  _Cohesion score 0.1 - nodes in this community are weakly interconnected._
- **Why does `MysqlSourceReader` connect `MysqlSourceReader` to `importWriters.ts`, `importPreflight.test-int.ts`, `run.ts`, `xml.ts`, `importWritersUsers.test-int.ts`?**
  _High betweenness centrality (0.017) - this node is a cross-community bridge._