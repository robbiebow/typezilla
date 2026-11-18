# Graph Report - typezilla  (2026-11-18)

## Corpus Check
- 368 files · ~183,179 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 11 file(s) not represented in the graph (top: (none) 6, .example 2, .toml 1)

## Summary
- 1803 nodes · 4895 edges · 97 communities (85 shown, 12 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 71 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `50858821`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- customFieldRepository.ts
- e2e/helpers.ts
- importWriters.ts
- Typezilla Rebuild Plan
- ref_vitest
- createUser
- src/db.ts
- customFieldSearch.test-int.ts
- workflow.ts
- firstParam
- mysql
- rest.ts
- restRoutes
- writers/customFields.test.ts
- bugs.ts
- actions.ts
- createTaxonomy
- restRoutes
- bugRepository.ts
- run.ts
- cli.ts
- importRun.test-int.ts
- migration20-parity-fields.test-int.ts
- helpers/db.ts
- authRepository.ts
- shared/package.json
- writers/customFields.ts
- MysqlSourceReader
- product.ts
- errors.ts
- src/index.ts
- permissions/index.ts
- ConflictError
- createUser
- api.ts
- users.ts
- ConflictError
- steps
- server/package.json
- schemas/flag.ts
- scheduler.ts
- bugParityCreate.test-int.ts
- package.json
- schemas/customFields.ts
- compileChart
- workflow/index.ts
- dependencies
- [id]/page.tsx
- booleanChart.ts
- fixtures.ts
- bugmail.test.ts
- next
- restApi.test-int.ts
- InMemoryImportMap
- M2 Importer Implementation Brief
- savedSearch.ts
- schemas/bug.ts
- buildCustomFieldsSchema.test.ts
- schemas/comment.ts
- prisma.config.ts
- run/page.tsx
- compilerOptions
- Typezilla Status
- search/report.ts
- cadence.ts
- compilerOptions
- reports/page.tsx
- scripts
- Typezilla
- server.ts
- @prisma/client@^7.10.1
- voteSearch.test-int.ts
- @fastify/cookie
- @fastify/rate-limit
- Custom Field EAV Storage
- install.sh
- quicksearch.ts
- allowBuilds
- votes.test.ts
- @fastify/multipart
- csv.properties.test.ts
- Post-v1 Implementation Plan
- BugVote Model
- fastify-type-provider-zod
- @prisma/adapter-mariadb
- whines.ts
- ref_zod
- pagination.ts
- migration22-custom-fields.test-int.ts
- server/tsconfig.json
- M4 Reports and Whining Brief
- shared/tsconfig.json
- @fastify/swagger-ui
- Breaking Next.js Changes Warning
- Agent Model Pins
- Test Gate Commands

## God Nodes (most connected - your core abstractions)
1. `prisma` - 99 edges
2. `createTaxonomy()` - 86 edges
3. `createUser()` - 76 edges
4. `insertBug()` - 67 edges
5. `restRoutes()` - 65 edges
6. `NotFoundError` - 57 edges
7. `errorMessage()` - 52 edges
8. `ValidationError` - 51 edges
9. `apiAuthed()` - 44 edges
10. `createGroupRow()` - 39 edges

## Surprising Connections (you probably didn't know these)
- `Bugzilla 5 Importer` --semantically_similar_to--> `M2 Importer Implementation Brief`  [INFERRED] [semantically similar]
  README.md → docs/plans/pv1-012-m2-brief.md
- `Custom Fields` --semantically_similar_to--> `Custom Field EAV Storage`  [INFERRED] [semantically similar]
  README.md → docs/plans/pv1-013-m3-brief.md
- `Whining` --semantically_similar_to--> `Whine Scheduler`  [INFERRED] [semantically similar]
  README.md → docs/plans/pv1-014-m4-brief.md
- `Permission Engine` --semantically_similar_to--> `Permission Engine Design`  [INFERRED] [semantically similar]
  README.md → docs/plans/v1-001-typezilla-rebuild.md
- `CSV Export` --semantically_similar_to--> `CSV Export Function`  [INFERRED] [semantically similar]
  README.md → docs/plans/v1-007-m6-brief.md

## Import Cycles
- None detected.

## Hyperedges (group relationships)
- **Post-v1 milestone sequence M1-M5** — docs_plans_pv1_011_post_v1_brief_m1_parity_fields, docs_plans_pv1_011_post_v1_brief_m2_importer, docs_plans_pv1_011_post_v1_brief_m3_custom_fields, docs_plans_pv1_011_post_v1_brief_m4_reports_whining, docs_plans_pv1_011_post_v1_brief_m5_voting [EXTRACTED 1.00]
- **v1 rebuild milestone briefs implementing the rebuild plan** — docs_plans_v1_001_typezilla_rebuild_rebuild_plan, docs_plans_v1_002_m0_m1_brief_m0_m1_brief, docs_plans_v1_003_m2_brief_identity_sessions, docs_plans_v1_004_m3_brief_permission_engine_brief, docs_plans_v1_005_m4_brief_bug_lifecycle_brief, docs_plans_v1_006_m5_brief_attachments_flags_brief, docs_plans_v1_007_m6_brief_search_brief, docs_plans_v1_008_m7_brief_notifications_brief, docs_plans_v1_009_m8_brief_rest_hardening_brief [EXTRACTED 1.00]
- **Whining feature stack: scheduler, at-most-once sends, user-facing docs** — readme_whining, docs_plans_pv1_014_m4_brief_whine_scheduler, docs_plans_pv1_014_m4_brief_at_most_once_sends [INFERRED 0.85]

## Communities (97 total, 12 thin omitted)

### Community 0 - "customFieldRepository.ts"
Cohesion: 0.06
Nodes (39): addCustomFieldOption(), afterValue(), assertField(), assertProductsExist(), beforeValue(), createCustomField(), CustomFieldOptionPatch, customFieldOptionPatchSchema (+31 more)

### Community 1 - "e2e/helpers.ts"
Cohesion: 0.09
Nodes (31): getActivationToken(), ADMIN, API, loginAs(), PASSWORD, USER, dependencies, next@^16.4.6 (+23 more)

### Community 2 - "importWriters.ts"
Cohesion: 0.13
Nodes (28): bugBatch(), Ctx, fetchFixtureBlob(), FIXTURE_BLOBS, importAttachments(), importBugs(), importTaxonomy(), importThroughBugs() (+20 more)

### Community 3 - "Typezilla Rebuild Plan"
Cohesion: 0.04
Nodes (35): Whine Scheduler, Permission Engine Design, Typezilla Rebuild Plan, Monorepo Layout, Test Strategy, Bug Workflow State Machine, M0-M1 Implementation Brief, mysql-memory-server Integration Testing (+27 more)

### Community 4 - "ref_vitest"
Cohesion: 0.12
Nodes (11): buildApp(), loggerConfig(), mk(), mkSelect(), keywordActivity(), collectEnumValues(), EXPECTED, login() (+3 more)

### Community 5 - "createUser"
Cohesion: 0.14
Nodes (17): addToGroup(), createGroupRow(), setControl(), seed(), setup(), setup(), setupOutsider(), productWithEntryGroup() (+9 more)

### Community 6 - "src/db.ts"
Cohesion: 0.11
Nodes (25): adapter, CORE_GROUPS, ensureCoreGroups(), prisma, runSeed(), BugChange, SUBJECT_LABEL, addCc() (+17 more)

### Community 7 - "customFieldSearch.test-int.ts"
Cohesion: 0.07
Nodes (9): authed(), cleanupProductIds, authed(), cleanupProductIds, chart, load(), NOW, transportControl (+1 more)

### Community 8 - "workflow.ts"
Cohesion: 0.12
Nodes (13): ACTIVITY_FIELD_NAMES, BugLookups, mapBug(), mapResolution(), mapStatus(), fields, lookups, row (+5 more)

### Community 9 - "firstParam"
Cohesion: 0.14
Nodes (26): ActivatePage(), CustomFieldsPage(), Named, FlagType, FlagTypesPage(), Keyword, KeywordsPage(), ControlSelect() (+18 more)

### Community 10 - "mysql"
Cohesion: 0.05
Nodes (37): context, dockerfile, mailpit, mysql, DATABASE_URL, HOST, MYSQL_DATABASE, MYSQL_PASSWORD (+29 more)

### Community 11 - "rest.ts"
Cohesion: 0.07
Nodes (28): addCommentBody, createWhineBody, csvExportQuery, id, idOrAliasParams, idParams, listBugsQuery, optionIdParams (+20 more)

### Community 12 - "restRoutes"
Cohesion: 0.14
Nodes (19): ForbiddenError, NotFoundError, sendBugMail(), activityEntry(), activityValue(), createAttachment(), getAttachment(), listAttachments() (+11 more)

### Community 13 - "writers/customFields.test.ts"
Cohesion: 0.11
Nodes (11): EntityCounts, ImportReport, ImportWarning, ReportBuilder, CUSTOMFIELDS_COLS, FIELDDEF_COLS, load(), plan() (+3 more)

### Community 14 - "bugs.ts"
Cohesion: 0.13
Nodes (17): ActivityLookups, ActivityRow, EMAIL_FIELDS, mapActivity(), mapAttachment(), BugRow, CommentRow, mapComment() (+9 more)

### Community 15 - "actions.ts"
Cohesion: 0.20
Nodes (31): addCcAction(), addCommentAction(), addDependencyAction(), controlField(), createCustomFieldAction(), createFlagTypeAction(), createKeywordAction(), createProductAction() (+23 more)

### Community 16 - "createTaxonomy"
Cohesion: 0.11
Nodes (29): createComponent(), createProduct(), createTaxonomy(), insertBug(), makeBugs(), makeBug(), makeBug(), twoBugs() (+21 more)

### Community 17 - "restRoutes"
Cohesion: 0.11
Nodes (35): ValidationError, clauseToCondition(), compileBugWhere(), getBug(), keywordNames(), listBugs(), withKeywords(), withMyVote() (+27 more)

### Community 18 - "bugRepository.ts"
Cohesion: 0.06
Nodes (25): InvalidReferenceError, ActivityChange, assertMilestoneInProduct(), assertOk(), assertReferencesExist(), BugListQuery, BugPatch, BugReferences (+17 more)

### Community 19 - "run.ts"
Cohesion: 0.10
Nodes (32): DRY_RUN_TABLES, ImportStageError, runImport(), AttachmentRow, FlagRow, FlagTypeRow, mapFlag(), mapFlagType() (+24 more)

### Community 20 - "cli.ts"
Cohesion: 0.12
Nodes (18): CliDeps, issueLines(), Out, printReport(), runCli(), Source, ImportOptions, parseImportArgs() (+10 more)

### Community 21 - "importRun.test-int.ts"
Cohesion: 0.09
Nodes (29): failingSource(), fakeSource(), FakeSourceOptions, fullColumns(), Row, SchemaColumn, fixtureSql(), FROZEN (+21 more)

### Community 22 - "migration20-parity-fields.test-int.ts"
Cohesion: 0.10
Nodes (18): dirs(), migrateAll(), MIGRATIONS_DIR, SCRATCH_DB, dirs(), migrateAll(), MIGRATIONS_DIR, SCRATCH_DB (+10 more)

### Community 23 - "helpers/db.ts"
Cohesion: 0.07
Nodes (38): mysql-memory-server@^1.17.0, FIXTURE_DIR, fixtureDbName(), loadBugzillaFixture(), bootStandalone(), bootWorkerDb(), defaultDeps, MySQLDB (+30 more)

### Community 24 - "authRepository.ts"
Cohesion: 0.14
Nodes (26): fastify, FastifyRequest, resolveUser(), activateUser(), AuthUser, bcryptRounds(), createApiKey(), getDummyHash() (+18 more)

### Community 25 - "shared/package.json"
Cohesion: 0.17
Nodes (14): dependencies, zod@^4.6.7, devDependencies, fast-check@^4.10.2, @types/node@^26.6.6, typescript@^5.9.3, exports, @types/node (+6 more)

### Community 26 - "writers/customFields.ts"
Cohesion: 0.14
Nodes (17): SourceReader, SourceRow, CustomFieldType, inferType(), isBoolean(), isDate(), mapFieldType(), MappedFieldType (+9 more)

### Community 27 - "MysqlSourceReader"
Cohesion: 0.12
Nodes (13): defaultSource(), SourceCharset, isCfName(), SOURCE_COLUMNS, SOURCE_KEYS, MysqlSourceReader, q(), SchemaInfo (+5 more)

### Community 28 - "product.ts"
Cohesion: 0.29
Nodes (7): createProductSchema, groupControlSchema, productGroupControlSchema, votePolicySchema, BugVoteCount, castVoteSchema, INT32_MAX

### Community 29 - "errors.ts"
Cohesion: 0.20
Nodes (11): UnauthorizedError, WatchError, errorEnvelope(), HttpError, registerErrorEnvelope(), toStatus(), addWatch(), getWatchers() (+3 more)

### Community 30 - "src/index.ts"
Cohesion: 0.21
Nodes (5): VERSION, VisibilityControl, NOTIFICATION_EVENTS, NotificationEvent, notificationEventSchema

### Community 31 - "permissions/index.ts"
Cohesion: 0.16
Nodes (13): canConfirmBug(), canEditBug(), canEnterBug(), ControlFlag, Controls, GroupIds, hasFlag(), ProductGroupControlRecord (+5 more)

### Community 32 - "ConflictError"
Cohesion: 0.12
Nodes (16): WorkflowError, recordActivity(), addDependency(), getDependencies(), reaches(), removeDependency(), TX, prismaCode() (+8 more)

### Community 33 - "createUser"
Cohesion: 0.13
Nodes (13): createUser(), setup(), file(), setup(), authHeaders(), NEW_FIELDS, seed(), seed() (+5 more)

### Community 34 - "api.ts"
Cohesion: 0.19
Nodes (12): GET(), GET(), metadata, RootLayout(), GET(), logoutAction(), api(), API_URL (+4 more)

### Community 35 - "users.ts"
Cohesion: 0.10
Nodes (22): CONTROL_VALUES, flattenGroups(), GroupGroupRow, GroupRow, mapControlValue(), mapGroup(), mapGroupName(), UserGroupRow (+14 more)

### Community 36 - "ConflictError"
Cohesion: 0.16
Nodes (17): ConflictError, requireAuth(), removeCustomFieldOption(), addMember(), createGroup(), removeMember(), createKeyword(), keywordName (+9 more)

### Community 37 - "steps"
Cohesion: 0.15
Nodes (16): runs-on, steps, jobs, e2e, test, name, on, pull_request (+8 more)

### Community 38 - "server/package.json"
Cohesion: 0.18
Nodes (14): devDependencies, @apidevtools/swagger-parser@^13.1.0, @types/bcrypt@^6.0.0, @types/nodemailer@^8.0.2, typescript@^5.9.3, vitest@^5.0.5, typescript, vitest (+6 more)

### Community 39 - "schemas/flag.ts"
Cohesion: 0.43
Nodes (5): CreateFlagTypeInput, createFlagTypeSchema, FlagStatus, flagStatusSchema, setFlagSchema

### Community 40 - "scheduler.ts"
Cohesion: 0.07
Nodes (32): clearSentMails(), createCapturingTransport(), createSmtpTransport(), getSentMails(), getTransport(), MailTransport, sentMails, buildWhineMail() (+24 more)

### Community 41 - "bugParityCreate.test-int.ts"
Cohesion: 0.22
Nodes (4): Taxonomy, authHeaders(), makeBugViaRepo(), validInput()

### Community 42 - "package.json"
Cohesion: 0.14
Nodes (15): devDependencies, typescript@^5.9.3, vitest@^5.0.5, typescript, vitest, name, packageManager, private (+7 more)

### Community 43 - "schemas/customFields.ts"
Cohesion: 0.14
Nodes (14): CUSTOM_FIELD_TYPES, CustomFieldInput, customFieldInputSchema, customFieldNameSchema, CustomFieldOptionInput, customFieldOptionInputSchema, CustomFieldType, customFieldTypeSchema (+6 more)

### Community 44 - "compileChart"
Cohesion: 0.13
Nodes (14): booleanChartSchema, compileChart(), OPERATORS, one(), single(), chart, condition, field (+6 more)

### Community 45 - "workflow/index.ts"
Cohesion: 0.13
Nodes (14): BugStatus, isReopen(), REOPEN_TARGETS, RESOLVED_STATUSES, TRANSITIONS, validateResolution(), validateTransition(), ValidationResult (+6 more)

### Community 46 - "dependencies"
Cohesion: 0.14
Nodes (14): dependencies, bcrypt@^6.0.0, fastify@^5.12.7, @fastify/swagger@^9.9.2, mysql2@^3.24.6, nodemailer@^10.2.0, tsx@^4.23.15, @typezilla/shared@workspace:* (+6 more)

### Community 47 - "[id]/page.tsx"
Cohesion: 0.11
Nodes (25): CustomFieldInputs(), Activity, Attachment, Bug, BugPage(), Comment, Flag, ProductWithMilestones (+17 more)

### Community 48 - "booleanChart.ts"
Cohesion: 0.18
Nodes (14): BooleanChartGroup, BugWhere, CHART_FIELDS, compileCondition(), compileCustomCondition(), Condition, conditionSchema, customEqualsLeaf() (+6 more)

### Community 49 - "fixtures.ts"
Cohesion: 0.13
Nodes (11): createApiKeyFor(), createSessionFor(), createVersion(), loginAs(), TestUser, creds, post(), registered() (+3 more)

### Community 50 - "bugmail.test.ts"
Cohesion: 0.18
Nodes (6): BugForRecipients, resolveRecipients(), sendMail, state, bug, base

### Community 51 - "next"
Cohesion: 0.17
Nodes (7): config, BUG_SORTS, BugListPage(), BugRow, toInt(), fetchMock, next

### Community 52 - "restApi.test-int.ts"
Cohesion: 0.29
Nodes (7): authed(), body(), editbugsUser(), flagSetup(), multipart(), setup(), upload()

### Community 54 - "M2 Importer Implementation Brief"
Cohesion: 0.18
Nodes (9): Bugzilla 5 Test Fixture, Golden Import Snapshot, ImportMap Id Mapping, Import Report, M2 Importer Implementation Brief, M2 Outcome Notes, Import Preflight Checks, Source Charset Modes (+1 more)

### Community 55 - "savedSearch.ts"
Cohesion: 0.18
Nodes (8): Condition, convertSavedSearch(), FIELDS, IGNORED, NamedQueryRow, SavedSearchesInput, expectedChart(), lookups

### Community 56 - "schemas/bug.ts"
Cohesion: 0.17
Nodes (6): alias, CreateBugInput, createBugSchema, isoDate, validPayload, base

### Community 57 - "buildCustomFieldsSchema.test.ts"
Cohesion: 0.20
Nodes (10): buildCustomFieldsSchema(), isClear(), all, create(), due, flag, tags, team (+2 more)

### Community 58 - "schemas/comment.ts"
Cohesion: 0.33
Nodes (4): EditCommentInput, editCommentSchema, ListCommentsQuery, listCommentsQuerySchema

### Community 59 - "prisma.config.ts"
Cohesion: 0.50
Nodes (3): prisma@^7.10.1, getDatabaseUrl(), prisma

### Community 60 - "run/page.tsx"
Cohesion: 0.29
Nodes (7): BugRow, RunSavedSearchPage(), BugRow, SearchPage(), numericIdOrNotFound(), CsvExportQuery, exportCsvHref()

### Community 61 - "compilerOptions"
Cohesion: 0.18
Nodes (10): compilerOptions, allowJs, incremental, jsx, moduleResolution, plugins, exclude, extends (+2 more)

### Community 62 - "Typezilla Status"
Cohesion: 0.22
Nodes (6): Ops 015 Harness and Hygiene, Phase 5 Cost Results, Parallel Integration Suite, Per-worker Database Schemas, Milestone Table, Typezilla Status

### Community 63 - "search/report.ts"
Cohesion: 0.29
Nodes (7): FieldDef, GROUP_BY_FIELDS, GROUPABLE_CUSTOM_TYPES, groupRows(), ReportGroup, validateGroupBy(), defs

### Community 64 - "cadence.ts"
Cohesion: 0.27
Nodes (7): isDue(), isoDayOfWeek(), nextDueAfter(), slotOn(), WhineScheduleSpec, daily, load()

### Community 65 - "compilerOptions"
Cohesion: 0.20
Nodes (9): compilerOptions, esModuleInterop, forceConsistentCasingInFileNames, module, moduleResolution, noEmit, skipLibCheck, strict (+1 more)

### Community 66 - "reports/page.tsx"
Cohesion: 0.31
Nodes (6): GROUP_BY_FIELDS, Report, ReportGroup, ReportsPage(), SavedSearch, barWidth()

### Community 67 - "scripts"
Cohesion: 0.40
Nodes (5): scripts, dev, import, seed, test:integration

### Community 68 - "Typezilla"
Cohesion: 0.22
Nodes (3): Bugzilla 5 Importer, Custom Fields, Typezilla

### Community 69 - "server.ts"
Cohesion: 0.12
Nodes (12): SEED_PASSWORD, StartOptions, startServer(), startMysqlOnce(), findForbiddenImports(), IMPORT_DIR, specifiers(), tsFiles() (+4 more)

### Community 71 - "voteSearch.test-int.ts"
Cohesion: 0.36
Nodes (5): authed(), marker(), setup(), setVotes(), votesSum()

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

### Community 78 - "votes.test.ts"
Cohesion: 0.60
Nodes (4): canCast(), exceedsBudget(), remainingBudget(), shouldAutoConfirm()

### Community 80 - "csv.properties.test.ts"
Cohesion: 0.23
Nodes (6): bugsToCSV(), cell(), RFC-4180, cell, RFC-4180, RFC-4180

### Community 81 - "Post-v1 Implementation Plan"
Cohesion: 0.47
Nodes (4): M1 Parity Fields and Audit Completeness, M2 Bugzilla 5 Importer, M5 Voting, Post-v1 Implementation Plan

### Community 82 - "BugVote Model"
Cohesion: 0.33
Nodes (4): Vote-based Auto-confirm, BugVote Model, M5 Review Follow-ups, M5 Voting Brief

### Community 86 - "ref_zod"
Cohesion: 0.22
Nodes (5): CreateAttachmentInput, createAttachmentSchema, addMemberSchema, createGroupSchema, base

### Community 87 - "pagination.ts"
Cohesion: 0.40
Nodes (4): MAX_PAGE_SIZE, paginated(), Pagination, paginationSchema

### Community 88 - "migration22-custom-fields.test-int.ts"
Cohesion: 0.50
Nodes (4): dirs(), migrateAll(), MIGRATIONS_DIR, SCRATCH_DB

### Community 90 - "server/tsconfig.json"
Cohesion: 0.50
Nodes (3): extends, include, ../../tsconfig.base.json

### Community 91 - "M4 Reports and Whining Brief"
Cohesion: 0.50
Nodes (3): M4 Reports and Whining, M4 Outcome Notes, M4 Reports and Whining Brief

### Community 92 - "shared/tsconfig.json"
Cohesion: 0.50
Nodes (3): extends, include, ../../tsconfig.base.json

### Community 94 - "@fastify/swagger-ui"
Cohesion: 0.33
Nodes (4): @fastify/swagger-ui@^6.1.2, openapi-types@^12.1.3, @fastify/swagger-ui, openapi-types

## Knowledge Gaps
- **39 isolated node(s):** `../../tsconfig.base.json`, `RFC-4180`, `RFC-4180`, `RFC-4180`, `../../tsconfig.base.json` (+34 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 629 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **12 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `prisma` connect `src/db.ts` to `customFieldRepository.ts`, `importWriters.ts`, `ref_vitest`, `createUser`, `customFieldSearch.test-int.ts`, `rest.ts`, `restRoutes`, `createTaxonomy`, `restRoutes`, `bugRepository.ts`, `run.ts`, `cli.ts`, `importRun.test-int.ts`, `helpers/db.ts`, `authRepository.ts`, `errors.ts`, `ConflictError`, `createUser`, `ConflictError`, `scheduler.ts`, `bugParityCreate.test-int.ts`, `fixtures.ts`, `restApi.test-int.ts`, `server.ts`, `voteSearch.test-int.ts`?**
  _High betweenness centrality (0.070) - this node is a cross-community bridge._
- **Are the 5 inferred relationships involving `insertBug()` (e.g. with `makeBug()` and `makeBug()`) actually correct?**
  _`insertBug()` has 5 INFERRED edges - model-reasoned connections that need verification._
- **What connects `../../tsconfig.base.json`, `RFC-4180`, `RFC-4180` to the rest of the system?**
  _39 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `customFieldRepository.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.06203007518796992 - nodes in this community are weakly interconnected._
- **Why does `ReportBuilder` connect `writers/customFields.test.ts` to `workflow.ts`, `importWriters.ts`, `run.ts`?**
  _High betweenness centrality (0.021) - this node is a cross-community bridge._
- **Should `e2e/helpers.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.08571428571428572 - nodes in this community are weakly interconnected._
- **Why does `MysqlSourceReader` connect `MysqlSourceReader` to `importWriters.ts`, `cli.ts`, `importRun.test-int.ts`?**
  _High betweenness centrality (0.021) - this node is a cross-community bridge._