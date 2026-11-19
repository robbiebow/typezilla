# Graph Report - typezilla  (2026-11-19)

## Corpus Check
- 430 files · ~228,520 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 11 file(s) not represented in the graph (top: (none) 6, .example 2, .toml 1)

## Summary
- 2230 nodes · 6208 edges · 121 communities (108 shown, 13 thin omitted)
- Extraction: 97% EXTRACTED · 3% INFERRED · 0% AMBIGUOUS · INFERRED: 191 edges (avg confidence: 0.9)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `b6a97c11`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- customFieldRepository.ts
- e2e/helpers.ts
- importWriters.ts
- Typezilla Rebuild Plan
- compat.ts
- flagRepository.test-int.ts
- ConflictError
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
- bugzillaFixture.ts
- bugRepository.ts
- MysqlSourceReader
- ldap.ts
- importPreflight.test-int.ts
- ref_node_fs
- helpers/db.ts
- t
- shared/package.json
- writers/customFields.ts
- cli.ts
- product.ts
- xml.ts
- schemas/bug.ts
- permissions/index.ts
- src/db.ts
- workflow.test.ts
- mail.locale.test.ts
- users.ts
- createBug
- steps
- server/package.json
- customFieldWrite.test-int.ts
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
- bugmail.ts
- M6 Search and Bug Lists Brief
- ldapClient.test.ts
- InMemoryImportMap
- M2 Importer Implementation Brief
- savedSearch.ts
- reports/page.tsx
- buildCustomFieldsSchema.test.ts
- voteRepository.ts
- middleware/auth.ts
- run/page.tsx
- compilerOptions
- Typezilla Status
- i18n.ts
- cadence.ts
- compilerOptions
- adminUsers.test.ts
- taxonomy.ts
- Typezilla
- impersonation.test.ts
- server.ts
- bugExportRepository.ts
- errorEnvelope.ts
- context.ts
- Custom Field EAV Storage
- install.sh
- quicksearch.ts
- allowBuilds
- src/index.ts
- migration22-custom-fields.test-int.ts
- search/report.ts
- Typezilla Status
- BugVote Model
- openapi.test-int.ts
- prisma.config.ts
- whines.ts
- AGENTS.md
- mail.ts
- M0-M1 Implementation Plan
- scripts
- server/tsconfig.json
- catalog.ts
- shared/tsconfig.json
- fastify-type-provider-zod
- catalogReferences.test.ts
- migration31-auth-provider.test-int.ts
- csv.properties.test.ts
- whineSchema.test-int.ts
- Breaking Next.js Changes Warning
- Agent Model Pins
- Test Gate Commands
- [id]/page.tsx
- migration20-parity-fields.test-int.ts
- schemas/comment.ts
- flags.ts
- M7 Notifications Brief
- pv2-018 Task 23 — Bugzilla REST v1 compatibility layer
- @fastify/swagger-ui
- errors.ts
- @prisma/client@^7.10.1
- schemas/flag.ts
- migration29-user-locale.test-int.ts
- schemas/auth.ts
- migration30-whine-claim.test-int.ts
- importGuard.test.ts
- votes.test.ts
- enabled.test.ts
- @fastify/cookie
- transport.ts
- @prisma/adapter-mariadb

## God Nodes (most connected - your core abstractions)
1. `prisma` - 110 edges
2. `createTaxonomy()` - 92 edges
3. `createUser()` - 84 edges
4. `insertBug()` - 73 edges
5. `restRoutes()` - 67 edges
6. `ValidationError` - 64 edges
7. `getLocale()` - 64 edges
8. `NotFoundError` - 62 edges
9. `compatRoutes()` - 58 edges
10. `errorMessage()` - 56 edges

## Surprising Connections (you probably didn't know these)
- `7. Open questions for the orchestrator / Task 23` --references--> `sendBugMail()`  [INFERRED]
  docs/plans/pv2-018-extension-compat-recon.md → apps/server/src/notifications/bugmail.ts
- `3. Bug routes and response shapes` --references--> `fromBugzillaBugInput()`  [INFERRED]
  docs/plans/pv2-018-task23-compat.md → apps/server/src/routes/compatAdapters.ts
- `2.5 Login — `/rest/login` does not exist` --references--> `createApiKey()`  [INFERRED]
  docs/plans/pv2-018-extension-compat-recon.md → apps/server/src/repositories/authRepository.ts
- `4. cc / votes adapters, product / user / field` --references--> `removeVote()`  [INFERRED]
  docs/plans/pv2-018-task23-compat.md → apps/server/src/repositories/voteRepository.ts
- `1. Auth (Bugzilla credential forms)` --references--> `resolveUser()`  [INFERRED]
  docs/plans/pv2-018-task23-compat.md → apps/server/src/middleware/auth.ts

## Import Cycles
- None detected.

## Hyperedges (group relationships)
- **Post-v1 milestone sequence M1-M5** — docs_plans_pv1_011_post_v1_brief_m1_parity_fields, docs_plans_pv1_011_post_v1_brief_m2_importer, docs_plans_pv1_011_post_v1_brief_m3_custom_fields, docs_plans_pv1_011_post_v1_brief_m4_reports_whining, docs_plans_pv1_011_post_v1_brief_m5_voting [EXTRACTED 1.00]
- **v1 rebuild milestone briefs implementing the rebuild plan** — docs_plans_v1_001_typezilla_rebuild_rebuild_plan, docs_plans_v1_002_m0_m1_brief_m0_m1_brief, docs_plans_v1_003_m2_brief_identity_sessions, docs_plans_v1_004_m3_brief_permission_engine_brief, docs_plans_v1_005_m4_brief_bug_lifecycle_brief, docs_plans_v1_006_m5_brief_attachments_flags_brief, docs_plans_v1_007_m6_brief_search_brief, docs_plans_v1_008_m7_brief_notifications_brief, docs_plans_v1_009_m8_brief_rest_hardening_brief [EXTRACTED 1.00]
- **Whining feature stack: scheduler, at-most-once sends, user-facing docs** — readme_whining, docs_plans_pv1_014_m4_brief_whine_scheduler, docs_plans_pv1_014_m4_brief_at_most_once_sends [INFERRED 0.85]

## Communities (121 total, 13 thin omitted)

### Community 0 - "customFieldRepository.ts"
Cohesion: 0.08
Nodes (30): ValidationError, addCustomFieldOption(), afterValue(), assertField(), assertProductsExist(), beforeValue(), CustomFieldOptionPatch, customFieldOptionPatchSchema (+22 more)

### Community 1 - "e2e/helpers.ts"
Cohesion: 0.09
Nodes (31): getActivationToken(), ADMIN, API, loginAs(), PASSWORD, USER, dependencies, next@^16.4.6 (+23 more)

### Community 2 - "importWriters.ts"
Cohesion: 0.13
Nodes (28): bugBatch(), Ctx, fetchFixtureBlob(), FIXTURE_BLOBS, importAttachments(), importBugs(), importTaxonomy(), importThroughBugs() (+20 more)

### Community 3 - "Typezilla Rebuild Plan"
Cohesion: 0.09
Nodes (18): Permission Engine Design, Typezilla Rebuild Plan, Monorepo Layout, Test Strategy, Bug Workflow State Machine, M2 Identity and Sessions Brief, Permission Property Invariants, M3 Permission Engine Brief (+10 more)

### Community 4 - "compat.ts"
Cohesion: 0.12
Nodes (41): listActivity(), body(), bugNames(), COMPAT_COLUMNS, compatRoutes(), parseIdOrAlias(), Query, queryInt() (+33 more)

### Community 5 - "flagRepository.test-int.ts"
Cohesion: 0.14
Nodes (17): WatchError, clearSentMails(), getSentMails(), setPreference(), addWatch(), getWatchers(), getWatching(), removeWatch() (+9 more)

### Community 6 - "ConflictError"
Cohesion: 0.16
Nodes (20): ConflictError, addMember(), createGroup(), removeMember(), bugKeywordNames(), createKeyword(), keywordName, KeywordTx (+12 more)

### Community 7 - "voteSearch.test-int.ts"
Cohesion: 0.36
Nodes (5): authed(), marker(), setup(), setVotes(), votesSum()

### Community 8 - "ldapClient.ts"
Cohesion: 0.21
Nodes (15): bind(), boundConnections, cacheKey(), Connection, encodeLength(), enumerated(), integer(), ldapMessage() (+7 more)

### Community 9 - "firstParam"
Cohesion: 0.18
Nodes (25): CustomFieldsPage(), Named, FlagType, FlagTypesPage(), Keyword, KeywordsPage(), Product, ProductsPage() (+17 more)

### Community 10 - "mysql"
Cohesion: 0.05
Nodes (37): context, dockerfile, mailpit, mysql, DATABASE_URL, HOST, MYSQL_DATABASE, MYSQL_PASSWORD (+29 more)

### Community 11 - "rest.ts"
Cohesion: 0.06
Nodes (34): getPreferences(), listSavedSearches(), listWhines(), addCommentBody, createWhineBody, csvExportQuery, id, idOrAliasParams (+26 more)

### Community 12 - "restRoutes"
Cohesion: 0.12
Nodes (40): NotFoundError, currentActor(), sendBugMail(), ActivityChange, activityEntry(), activityValue(), recordActivity(), createAttachment() (+32 more)

### Community 13 - "writers/customFields.test.ts"
Cohesion: 0.11
Nodes (11): EntityCounts, ImportReport, ImportWarning, ReportBuilder, CUSTOMFIELDS_COLS, FIELDDEF_COLS, load(), plan() (+3 more)

### Community 14 - "bugs.ts"
Cohesion: 0.13
Nodes (18): ActivityLookups, ActivityRow, EMAIL_FIELDS, mapActivity(), mapAttachment(), BugRow, CommentRow, mapComment() (+10 more)

### Community 15 - "actions.ts"
Cohesion: 0.19
Nodes (36): addCcAction(), addCommentAction(), addDependencyAction(), adoptSessionCookie(), controlField(), createBugAction(), createCustomFieldAction(), createFlagTypeAction() (+28 more)

### Community 16 - "createUser"
Cohesion: 0.09
Nodes (28): addToGroup(), createGroupRow(), createUser(), setControl(), resolvedDuplicate(), seed(), setState(), setup() (+20 more)

### Community 17 - "bugzillaFixture.ts"
Cohesion: 0.18
Nodes (10): FIXTURE_DIR, fixtureDbName(), loadBugzillaFixture(), startMysqlOnceForWorker(), fixtureSql(), BRIEF_TABLES, Fixture, load() (+2 more)

### Community 18 - "bugRepository.ts"
Cohesion: 0.05
Nodes (34): WorkflowError, assertMilestoneInProduct(), assertOk(), BugListQuery, BugPatch, BugReferences, BugRow, clauseToCondition() (+26 more)

### Community 19 - "MysqlSourceReader"
Cohesion: 0.13
Nodes (11): SourceCharset, isCfName(), SOURCE_COLUMNS, SOURCE_KEYS, MysqlSourceReader, q(), SchemaInfo, decodeText() (+3 more)

### Community 20 - "ldap.ts"
Cohesion: 0.10
Nodes (21): fastify, FastifyInstance, getAuthProvider(), parseRoleMap(), attribute(), attributeList(), DN_SPECIALS, escapeDnValue() (+13 more)

### Community 21 - "importPreflight.test-int.ts"
Cohesion: 0.08
Nodes (30): failingSource(), fakeSource(), FakeSourceOptions, fullColumns(), Row, SchemaColumn, FROZEN, importOptions() (+22 more)

### Community 22 - "ref_node_fs"
Cohesion: 0.10
Nodes (18): dirs(), migrateAll(), MIGRATIONS_DIR, SCRATCH_DB, dirs(), migrateAll(), MIGRATIONS_DIR, SCRATCH_DB (+10 more)

### Community 23 - "helpers/db.ts"
Cohesion: 0.09
Nodes (29): mysql-memory-server@^1.17.0, bootStandalone(), bootWorkerDb(), defaultDeps, MySQLDB, schemaNameForWorker(), schemaNameFromUrl(), scratchDbName() (+21 more)

### Community 24 - "t"
Cohesion: 0.15
Nodes (13): AuthProvider, Context for the executing session, Execution notes for the orchestrating session, The plan, Typezilla Parallel Plan — Full Bugzilla Parity (pv2), Wave 1 (parallel — all red tests + recon; no two tasks touch the same file), Wave 2 (depends on 1 — green for wave-1 behaviors; builders need their red tests to exist), Wave 3 (depends on 2) (+5 more)

### Community 25 - "shared/package.json"
Cohesion: 0.17
Nodes (14): dependencies, zod@^4.6.7, devDependencies, fast-check@^4.10.2, @types/node@^26.6.6, typescript@^5.9.3, exports, @types/node (+6 more)

### Community 26 - "writers/customFields.ts"
Cohesion: 0.13
Nodes (17): SourceReader, SourceRow, CustomFieldType, inferType(), isBoolean(), isDate(), mapFieldType(), MappedFieldType (+9 more)

### Community 27 - "cli.ts"
Cohesion: 0.15
Nodes (18): CliDeps, errorText(), issueLines(), Out, printReport(), runCli(), Source, ImportOptions (+10 more)

### Community 28 - "product.ts"
Cohesion: 0.25
Nodes (8): createProductSchema, GROUP_CONTROLS, groupControlSchema, productGroupControlSchema, votePolicySchema, BugVoteCount, castVoteSchema, INT32_MAX

### Community 29 - "xml.ts"
Cohesion: 0.07
Nodes (40): defaultSource(), XmlSourceReader, ATTACHMENT_CONTAINERS, ATTACHMENT_SCALARS, AttachmentRow, BUG_CONTAINERS, BUG_SCALARS, BugRow (+32 more)

### Community 30 - "schemas/bug.ts"
Cohesion: 0.17
Nodes (6): alias, CreateBugInput, createBugSchema, isoDate, validPayload, base

### Community 31 - "permissions/index.ts"
Cohesion: 0.13
Nodes (17): canConfirmBug(), canEditBug(), canEnterBug(), canSeeComment(), canSeeProduct(), ControlFlag, Controls, GroupIds (+9 more)

### Community 32 - "src/db.ts"
Cohesion: 0.14
Nodes (12): adapter, CORE_GROUPS, ensureCoreGroups(), prisma, runSeed(), editComment(), listComments(), getInsiderGroupId() (+4 more)

### Community 33 - "workflow.test.ts"
Cohesion: 0.12
Nodes (16): deriveBugState(), BugStatus, isReopen(), REOPEN_TARGETS, Resolution, RESOLVED_STATUSES, TRANSITIONS, validateResolution() (+8 more)

### Community 34 - "mail.locale.test.ts"
Cohesion: 0.09
Nodes (18): bugAfterUpdate, BugAfterUpdateContext, bugBeforeUpdate, BugBeforeUpdateContext, HookHandler, hooks, HookUnregister, HookVetoError (+10 more)

### Community 35 - "users.ts"
Cohesion: 0.13
Nodes (17): CONTROL_VALUES, flattenGroups(), GroupGroupRow, GroupRow, mapGroup(), mapGroupName(), UserGroupRow, mapUser() (+9 more)

### Community 36 - "createBug"
Cohesion: 0.16
Nodes (9): InvalidReferenceError, assertReferencesExist(), createBug(), getProductControls(), Taxonomy, authHeaders(), makeBugViaRepo(), productWithEntryGroup() (+1 more)

### Community 37 - "steps"
Cohesion: 0.15
Nodes (16): runs-on, steps, jobs, e2e, test, name, on, pull_request (+8 more)

### Community 38 - "server/package.json"
Cohesion: 0.21
Nodes (12): devDependencies, @types/bcrypt@^6.0.0, @types/nodemailer@^8.0.2, typescript@^5.9.3, vitest@^5.0.5, typescript, vitest, name (+4 more)

### Community 39 - "customFieldWrite.test-int.ts"
Cohesion: 0.10
Nodes (14): createCustomField(), invalidate(), mkFields(), authHeaders(), mkFields(), authHeaders(), seedShapes(), ExplainRow (+6 more)

### Community 40 - "scheduler.ts"
Cohesion: 0.17
Nodes (19): getPreferencesForUsers(), buildWhineMail(), claimTick(), MAIL_COLUMNS, periodSlot(), releaseTick(), runDueWhines(), runIfDue() (+11 more)

### Community 41 - "createTaxonomy"
Cohesion: 0.10
Nodes (27): createComponent(), createTaxonomy(), insertBug(), makeBug(), twoBugs(), commentBy(), makeBug(), useValue() (+19 more)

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
Cohesion: 0.14
Nodes (20): localAuthProvider, activateUser(), AUTH_PROVIDER_LDAP, AUTH_PROVIDER_LOCAL, bcryptRounds(), createApiKey(), getDummyHash(), hex() (+12 more)

### Community 46 - "dependencies"
Cohesion: 0.11
Nodes (18): dependencies, bcrypt@^6.0.0, fastify@^5.12.7, @fastify/multipart@^10.1.5, @fastify/rate-limit@^11.2.1, @fastify/swagger@^9.9.2, mysql2@^3.24.6, openapi-types@^12.1.3 (+10 more)

### Community 47 - "api.ts"
Cohesion: 0.12
Nodes (18): ActivatePage(), GET(), GET(), ImpersonationBanner(), metadata, RootLayout(), ProfilePage(), GET() (+10 more)

### Community 48 - "booleanChart.ts"
Cohesion: 0.18
Nodes (14): BooleanChartGroup, BugWhere, CHART_FIELDS, compileCondition(), compileCustomCondition(), Condition, conditionSchema, customEqualsLeaf() (+6 more)

### Community 49 - "ref_vitest"
Cohesion: 0.05
Nodes (28): buildApp(), loggerConfig(), createApiKeyFor(), createSessionFor(), createVersion(), loginAs(), TestUser, ENV_VARS (+20 more)

### Community 50 - "bugmail.ts"
Cohesion: 0.15
Nodes (9): runMailBeforeSendHooks(), BugChange, BugForRecipients, resolveRecipients(), sendMail, state, bug, base (+1 more)

### Community 51 - "M6 Search and Bug Lists Brief"
Cohesion: 0.15
Nodes (9): Whine Scheduler, Boolean Chart Query Builder, CSV Export Function, Quicksearch Parser, Saved Searches, M6 Search and Bug Lists Brief, CSV Export, Grouped-Count Reports (+1 more)

### Community 52 - "ldapClient.test.ts"
Cohesion: 0.33
Nodes (12): encodeLength(), enumerated(), ldapMessage(), ldapResult(), octetString(), parseChildren(), parseTlv(), SearchEvent (+4 more)

### Community 54 - "M2 Importer Implementation Brief"
Cohesion: 0.18
Nodes (9): Bugzilla 5 Test Fixture, Golden Import Snapshot, ImportMap Id Mapping, Import Report, M2 Importer Implementation Brief, M2 Outcome Notes, Import Preflight Checks, Source Charset Modes (+1 more)

### Community 55 - "savedSearch.ts"
Cohesion: 0.08
Nodes (18): ACTIVITY_FIELD_NAMES, BugLookups, mapBug(), Condition, convertSavedSearch(), FIELDS, IGNORED, mapResolution() (+10 more)

### Community 56 - "reports/page.tsx"
Cohesion: 0.31
Nodes (6): GROUP_BY_FIELDS, Report, ReportGroup, ReportsPage(), SavedSearch, barWidth()

### Community 57 - "buildCustomFieldsSchema.test.ts"
Cohesion: 0.20
Nodes (10): buildCustomFieldsSchema(), isClear(), all, create(), due, flag, tags, team (+2 more)

### Community 58 - "voteRepository.ts"
Cohesion: 0.19
Nodes (6): castVote(), CastVoteResult, mapTxError(), removeVote(), VoteState, Do cheaply (high value, low risk) — suggest Task 23 scope

### Community 59 - "middleware/auth.ts"
Cohesion: 0.23
Nodes (10): ActorContext, runWithActor(), storage, fastify, FastifyRequest, requireAuth(), resolveUser(), hashKey() (+2 more)

### Community 60 - "run/page.tsx"
Cohesion: 0.14
Nodes (12): config, ControlSelect(), GroupControl, GroupControlsPage(), BugRow, RunSavedSearchPage(), BugRow, SearchPage() (+4 more)

### Community 61 - "compilerOptions"
Cohesion: 0.18
Nodes (10): compilerOptions, allowJs, incremental, jsx, moduleResolution, plugins, exclude, extends (+2 more)

### Community 62 - "Typezilla Status"
Cohesion: 0.29
Nodes (4): Ops 015 Harness and Hygiene, Phase 5 Cost Results, Parallel Integration Suite, Per-worker Database Schemas

### Community 63 - "i18n.ts"
Cohesion: 0.19
Nodes (6): BUG_SORTS, BugListPage(), BugRow, toInt(), fromAcceptLanguage(), resolveLocale()

### Community 64 - "cadence.ts"
Cohesion: 0.27
Nodes (7): isDue(), isoDayOfWeek(), nextDueAfter(), slotOn(), WhineScheduleSpec, daily, load()

### Community 65 - "compilerOptions"
Cohesion: 0.20
Nodes (9): compilerOptions, esModuleInterop, forceConsistentCasingInFileNames, module, moduleResolution, noEmit, skipLibCheck, strict (+1 more)

### Community 66 - "adminUsers.test.ts"
Cohesion: 0.25
Nodes (6): ADMIN, adminSession, db, inject(), plebSession, USER

### Community 67 - "taxonomy.ts"
Cohesion: 0.26
Nodes (7): mapControlValue(), diffVisibility(), GroupControlRow, mapGroupControl(), Named, TaxonomyInput, row

### Community 68 - "Typezilla"
Cohesion: 0.22
Nodes (3): Bugzilla 5 Importer, Custom Fields, Typezilla

### Community 69 - "impersonation.test.ts"
Cohesion: 0.25
Nodes (6): ADMIN, adminSession, db, impersonationSession, inject(), TARGET

### Community 70 - "server.ts"
Cohesion: 0.18
Nodes (7): SEED_PASSWORD, StartOptions, startServer(), startMysqlOnce(), Running, API_PORT, globalSetup()

### Community 71 - "bugExportRepository.ts"
Cohesion: 0.18
Nodes (16): ActivityRow, AttachmentRow, CommentRow, findBug(), isInsider(), loadBugExport(), exportParams, xmlExportRoutes() (+8 more)

### Community 72 - "errorEnvelope.ts"
Cohesion: 0.09
Nodes (22): errorEnvelope(), HttpError, registerErrorEnvelope(), toStatus(), 1.2 `/rest/*` in `apps/server/src/routes/products.ts`, 1.3 Non-`/rest` in `apps/server/src/routes/auth.ts`, 1. Current HTTP surface (authoritative line numbers), 2.1 Error envelope — incompatible code space (+14 more)

### Community 73 - "context.ts"
Cohesion: 0.13
Nodes (24): PreflightError, DRY_RUN_TABLES, ImportStageError, runImport(), AttachmentRow, NamedQueryRow, AttachmentInput, writeAttachment() (+16 more)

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

### Community 78 - "src/index.ts"
Cohesion: 0.12
Nodes (12): VERSION, CreateAttachmentInput, createAttachmentSchema, addMemberSchema, createGroupSchema, NOTIFICATION_EVENTS, NotificationEvent, notificationEventSchema (+4 more)

### Community 79 - "migration22-custom-fields.test-int.ts"
Cohesion: 0.50
Nodes (4): dirs(), migrateAll(), MIGRATIONS_DIR, SCRATCH_DB

### Community 80 - "search/report.ts"
Cohesion: 0.29
Nodes (7): FieldDef, GROUP_BY_FIELDS, GROUPABLE_CUSTOM_TYPES, groupRows(), ReportGroup, validateGroupBy(), defs

### Community 81 - "Typezilla Status"
Cohesion: 0.17
Nodes (11): M1 Parity Fields and Audit Completeness, M2 Bugzilla 5 Importer, M4 Reports and Whining, M5 Voting, Post-v1 Implementation Plan, M4 Outcome Notes, M4 Reports and Whining Brief, M5 Review Follow-ups (+3 more)

### Community 83 - "openapi.test-int.ts"
Cohesion: 0.33
Nodes (4): @apidevtools/swagger-parser@^13.1.0, collectEnumValues(), EXPECTED, @apidevtools/swagger-parser

### Community 84 - "prisma.config.ts"
Cohesion: 0.50
Nodes (3): prisma@^7.10.1, getDatabaseUrl(), prisma

### Community 87 - "mail.ts"
Cohesion: 0.25
Nodes (5): BuildWhineMailInput, MAIL_ROW_CAP, WhineRow, base, load()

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
Cohesion: 0.20
Nodes (12): Catalog, catalog, en, Locale, localeSchema, SUPPORTED_LOCALES, UserLocale, mailCatalog (+4 more)

### Community 92 - "shared/tsconfig.json"
Cohesion: 0.50
Nodes (3): extends, include, ../../tsconfig.base.json

### Community 94 - "catalogReferences.test.ts"
Cohesion: 0.09
Nodes (8): here, referencedKeys(), SRC_ROOTS, tsFiles(), pages, pages, here, tsFilesUnderApp()

### Community 95 - "migration31-auth-provider.test-int.ts"
Cohesion: 0.40
Nodes (5): dirs(), migrateAll(), MIGRATIONS_DIR, SCHEMA_FILE, SCRATCH_DB

### Community 96 - "csv.properties.test.ts"
Cohesion: 0.23
Nodes (6): bugsToCSV(), cell(), RFC-4180, cell, RFC-4180, RFC-4180

### Community 97 - "whineSchema.test-int.ts"
Cohesion: 0.40
Nodes (4): dirs(), migrateAll(), MIGRATIONS_DIR, SCRATCH_DB

### Community 102 - "[id]/page.tsx"
Cohesion: 0.13
Nodes (21): CustomFieldInputs(), Activity, Attachment, Bug, BugPage(), Comment, Flag, ProductWithMilestones (+13 more)

### Community 103 - "migration20-parity-fields.test-int.ts"
Cohesion: 0.40
Nodes (4): migrationDirs(), MIGRATIONS_DIR, SCRATCH_DB, seedAtMigration19()

### Community 104 - "schemas/comment.ts"
Cohesion: 0.33
Nodes (4): EditCommentInput, editCommentSchema, ListCommentsQuery, listCommentsQuerySchema

### Community 105 - "flags.ts"
Cohesion: 0.29
Nodes (8): FlagRow, FlagTypeRow, mapFlag(), mapFlagType(), FlagsInput, flag, lookups, type

### Community 106 - "M7 Notifications Brief"
Cohesion: 0.50
Nodes (3): Bugmail Composer, Email Preferences, M7 Notifications Brief

### Community 107 - "pv2-018 Task 23 — Bugzilla REST v1 compatibility layer"
Cohesion: 0.25
Nodes (7): 1. Auth (Bugzilla credential forms), 2. login / logout / valid_login, 3. Bug routes and response shapes, 4. cc / votes adapters, product / user / field, 5. Intentional deviations (documented, not chased), 6. Test/verification record, pv2-018 Task 23 — Bugzilla REST v1 compatibility layer

### Community 109 - "errors.ts"
Cohesion: 0.10
Nodes (26): ForbiddenError, createSavedSearch(), assertKnownRecipients(), createWhine(), CreateWhineInput, dedupeRecipients(), deleteWhine(), isAdmin() (+18 more)

### Community 111 - "schemas/flag.ts"
Cohesion: 0.43
Nodes (5): CreateFlagTypeInput, createFlagTypeSchema, FlagStatus, flagStatusSchema, setFlagSchema

### Community 112 - "migration29-user-locale.test-int.ts"
Cohesion: 0.40
Nodes (5): dirs(), migrateAll(), MIGRATIONS_DIR, SCHEMA_FILE, SCRATCH_DB

### Community 113 - "schemas/auth.ts"
Cohesion: 0.31
Nodes (7): activateSchema, createApiKeySchema, LoginInput, loginSchema, RegisterInput, registerSchema, valid

### Community 114 - "migration30-whine-claim.test-int.ts"
Cohesion: 0.40
Nodes (5): dirs(), migrateAll(), MIGRATIONS_DIR, SCHEMA_FILE, SCRATCH_DB

### Community 115 - "importGuard.test.ts"
Cohesion: 0.40
Nodes (5): findForbiddenImports(), IMPORT_DIR, specifiers(), tsFiles(), WORKFLOW_VALIDATORS

### Community 116 - "votes.test.ts"
Cohesion: 0.60
Nodes (4): canCast(), exceedsBudget(), remainingBudget(), shouldAutoConfirm()

### Community 121 - "enabled.test.ts"
Cohesion: 0.50
Nodes (3): ENV_KEYS, load(), saved

### Community 126 - "transport.ts"
Cohesion: 0.25
Nodes (9): nodemailer@^10.2.0, createCapturingTransport(), createSmtpTransport(), getTransport(), MailTransport, sentMails, ENV_KEYS, saved (+1 more)

## Knowledge Gaps
- **40 isolated node(s):** `RFC-4514`, `../../tsconfig.base.json`, `../../tsconfig.base.json`, `../../tsconfig.base.json`, `RFC-4180` (+35 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 787 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **13 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `prisma` connect `src/db.ts` to `customFieldRepository.ts`, `importWriters.ts`, `compat.ts`, `flagRepository.test-int.ts`, `ConflictError`, `voteSearch.test-int.ts`, `rest.ts`, `restRoutes`, `createUser`, `bugzillaFixture.ts`, `bugRepository.ts`, `ldap.ts`, `importPreflight.test-int.ts`, `cli.ts`, `mail.locale.test.ts`, `createBug`, `customFieldWrite.test-int.ts`, `scheduler.ts`, `createTaxonomy`, `authRepository.ts`, `ref_vitest`, `bugmail.ts`, `voteRepository.ts`, `server.ts`, `bugExportRepository.ts`, `context.ts`, `migration20-parity-fields.test-int.ts`, `errors.ts`?**
  _High betweenness centrality (0.069) - this node is a cross-community bridge._
- **Are the 6 inferred relationships involving `insertBug()` (e.g. with `makeBug()` and `makeBug()`) actually correct?**
  _`insertBug()` has 6 INFERRED edges - model-reasoned connections that need verification._
- **What connects `RFC-4514`, `../../tsconfig.base.json`, `../../tsconfig.base.json` to the rest of the system?**
  _40 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `customFieldRepository.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.08246225319396051 - nodes in this community are weakly interconnected._
- **Why does `fast-check` connect `shared/package.json` to `csv.properties.test.ts`, `compileChart`, `permissions/index.ts`?**
  _High betweenness centrality (0.024) - this node is a cross-community bridge._
- **Should `e2e/helpers.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.08627450980392157 - nodes in this community are weakly interconnected._
- **Why does `mysql2` connect `helpers/db.ts` to `whineSchema.test-int.ts`, `e2e/helpers.ts`, `migration20-parity-fields.test-int.ts`, `migration22-custom-fields.test-int.ts`, `migration29-user-locale.test-int.ts`, `bugzillaFixture.ts`, `migration30-whine-claim.test-int.ts`, `MysqlSourceReader`, `importPreflight.test-int.ts`, `ref_node_fs`, `migration31-auth-provider.test-int.ts`?**
  _High betweenness centrality (0.020) - this node is a cross-community bridge._