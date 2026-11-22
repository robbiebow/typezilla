# Graph Report - typezilla  (2026-11-22)

## Corpus Check
- 604 files · ~391,069 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 12 file(s) not represented in the graph (top: (none) 6, .example 2, .toml 1)

## Summary
- 3413 nodes · 10018 edges · 159 communities (144 shown, 15 thin omitted)
- Extraction: 97% EXTRACTED · 3% INFERRED · 0% AMBIGUOUS · INFERRED: 279 edges (avg confidence: 0.9)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `2216ee2d`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- ref_vitest
- web/package.json
- cli.ts
- Typezilla Rebuild Plan
- compat.ts
- NotFoundError
- customFieldsParity.test-int.ts
- bugExportRepository.ts
- ldapClient.ts
- firstParam
- mysql
- rest.ts
- getSentMails
- ReportBuilder
- bugs.ts
- actions.ts
- ForbiddenError
- src/db.ts
- transport.ts
- mfaRepository.ts
- importRun.ts
- migration29-user-locale.test-int.ts
- flags.ts
- subpathExports.test.ts
- errorEnvelope.ts
- requireAdmin
- importRun.ts
- writers/customFields.ts
- services.test-int.ts
- xml.ts
- booleanChartCustomFields.test.ts
- permissions/index.ts
- workflow.ts
- recorder.ts
- mail.locale.test.ts
- transform/groups.ts
- e2e/helpers.ts
- steps
- devDependencies
- ValidationError
- scheduler.ts
- src/index.ts
- package.json
- restRoutes
- bugRepository.ts
- authRepository.ts
- dependencies
- t.ts
- cadence.ts
- createUser
- usersAdmin.ts
- M6 Search and Bug Lists Brief
- Bugzilla 5.2 WebService Method Inventory (M0 task 1c)
- InMemoryImportMap
- M2 Importer Implementation Brief
- writers/taxonomy.ts
- reports/page.tsx
- releaseCheck.ts
- server.ts
- seeAlsoRepository.ts
- radiusClient.ts
- compilerOptions
- Typezilla Status
- Bugzilla 5.2 Parameter Inventory (Reference Only)
- transform/activity.ts
- compilerOptions
- csv.properties.test.ts
- api.ts
- Typezilla
- bz52.web
- importPrerequisites.test-int.ts
- errors.ts
- schemas/customFields.ts
- adminUsers.test.ts
- Custom Field EAV Storage
- install.sh
- transport.ts
- allowBuilds
- ConflictError
- permissionRepository.ts
- exports
- Typezilla Status
- BugVote Model
- M1–M8 task index (from `docs/plans/pv3-019-parallel-plan.md`)
- reportRepository.ts
- attachmentLifecycle.test-int.ts
- AGENTS.md
- M2 — Admin configuration
- M0-M1 Implementation Plan
- scripts
- server/tsconfig.json
- bugs/[id]/page.tsx
- shared/tsconfig.json
- booleanChart.ts
- FlagType
- pv2-018 Task 8 — Extension / REST compatibility recon
- nav/registry.ts
- ref_mysql2
- Breaking Next.js Changes Warning
- Agent Model Pins
- Test Gate Commands
- infra/params.ts
- shared/package.json
- migration30-whine-claim.test-int.ts
- openapi.test-int.ts
- M7 Notifications Brief
- compose.test.ts
- bugParityUpdate.test-int.ts
- 2026-11-20 — M0 Wave 1
- loginAs
- ldapClient.test.ts
- bugmail.test.ts
- authSecurityHardening.test-int.ts
- errors.test.ts
- recoveryAfterFailures.test-int.ts
- importWriters.ts
- dependencyRepository.ts
- schemas/bug.ts
- API contract harness (Bugzilla 5.2 parity)
- bugmailVisibility.test.ts
- workflowRepository.ts
- impersonation.test.ts
- helpers/db.ts
- privateOnlyBugmail.test.ts
- migration31-auth-provider.test-int.ts
- seeAlsoUpdate.test-int.ts
- siteParams.ts
- ValidationError
- M6 — API contracts
- Bugzilla 5.2 Parity Matrix — Index
- customFieldRoutes.test-int.ts
- run.ts
- shadowDb.ts
- migration27-user-role-stop.test-int.ts
- bugGroupVisibilityHardening.test-int.ts
- feature.ts
- resolveRecipients
- Importer fidelity harness (M0 task 3)
- whineSchema.test-int.ts
- fidelity.test-int.ts
- bugzilla-5.2-matrix.md
- noDefaultExport.ts
- noItems.ts
- flagTypeAdmin.test-int.ts
- whines.ts
- migration20-parity-fields.test-int.ts
- columns.test.ts
- systemParameterRepository.ts
- createTaxonomy
- quicksearch.ts
- fixtures.ts
- componentRepository.ts
- Typezilla Parallel Plan — Full Bugzilla 5.2 Parity (pv3)
- ref_node_fs
- groups/page.tsx
- votes.test.ts
- booleanChart.properties.test.ts

## God Nodes (most connected - your core abstractions)
1. `prisma` - 178 edges
2. `createUser()` - 161 edges
3. `createTaxonomy()` - 148 edges
4. `insertBug()` - 127 edges
5. `NotFoundError` - 118 edges
6. `ValidationError` - 103 edges
7. `createGroupRow()` - 102 edges
8. `buildApp()` - 99 edges
9. `addToGroup()` - 87 edges
10. `restRoutes()` - 83 edges

## Surprising Connections (you probably didn't know these)
- `M3 task 53 + 52 — schema slice and importer M3 (2026-11-22)` --references--> `toApiBug()`  [INFERRED]
  docs/plans/pv3-019-execution.md → apps/server/src/repositories/bugRepository.ts
- `Remaining review follow-ups` --references--> `BugChildTable`  [INFERRED]
  docs/plans/pv3-019-execution.md → apps/server/src/sanity/queries.ts
- `Remaining review follow-ups` --references--> `BugIdColumn`  [INFERRED]
  docs/plans/pv3-019-execution.md → apps/server/src/sanity/queries.ts
- `Playwright e2e tests (`apps/web/e2e/`)` --references--> `runSeed()`  [INFERRED]
  docs/plans/v1-010-m9-brief.md → apps/server/src/db/seed.ts
- `M1 — Security and data model (tasks 8–21)` --references--> `canSeeBug()`  [INFERRED]
  docs/parity/bugzilla-5.2-matrix.md → packages/shared/src/permissions/bugVisibility.ts

## Import Cycles
- 2-file cycle: `packages/shared/src/permissions/bugVisibility.ts -> packages/shared/src/permissions/index.ts -> packages/shared/src/permissions/bugVisibility.ts`

## Hyperedges (group relationships)
- **Post-v1 milestone sequence M1-M5** — docs_plans_pv1_011_post_v1_brief_m1_parity_fields, docs_plans_pv1_011_post_v1_brief_m2_importer, docs_plans_pv1_011_post_v1_brief_m3_custom_fields, docs_plans_pv1_011_post_v1_brief_m4_reports_whining, docs_plans_pv1_011_post_v1_brief_m5_voting [EXTRACTED 1.00]
- **v1 rebuild milestone briefs implementing the rebuild plan** — docs_plans_v1_001_typezilla_rebuild_rebuild_plan, docs_plans_v1_002_m0_m1_brief_m0_m1_brief, docs_plans_v1_003_m2_brief_identity_sessions, docs_plans_v1_004_m3_brief_permission_engine_brief, docs_plans_v1_005_m4_brief_bug_lifecycle_brief, docs_plans_v1_006_m5_brief_attachments_flags_brief, docs_plans_v1_007_m6_brief_search_brief, docs_plans_v1_008_m7_brief_notifications_brief, docs_plans_v1_009_m8_brief_rest_hardening_brief [EXTRACTED 1.00]
- **Whining feature stack: scheduler, at-most-once sends, user-facing docs** — readme_whining, docs_plans_pv1_014_m4_brief_whine_scheduler, docs_plans_pv1_014_m4_brief_at_most_once_sends [INFERRED 0.85]

## Communities (159 total, 15 thin omitted)

### Community 0 - "ref_vitest"
Cohesion: 0.08
Nodes (21): buildApp(), firstHeader(), loggerConfig(), normalize(), resolveClientIp(), ENV_VARS, creds, post() (+13 more)

### Community 1 - "web/package.json"
Cohesion: 0.10
Nodes (25): dependencies, next@^16.4.6, react@^19.3.1, react-dom@^19.3.1, @typezilla/shared@workspace:*, devDependencies, mysql2@^3.24.6, @playwright/test@^1.64.1 (+17 more)

### Community 2 - "cli.ts"
Cohesion: 0.05
Nodes (38): CliDeps, defaultSource(), errorText(), issueLines(), Out, printReport(), runCli(), Source (+30 more)

### Community 3 - "Typezilla Rebuild Plan"
Cohesion: 0.09
Nodes (18): Permission Engine Design, Typezilla Rebuild Plan, Monorepo Layout, Test Strategy, Bug Workflow State Machine, M2 Identity and Sessions Brief, Permission Property Invariants, M3 Permission Engine Brief (+10 more)

### Community 4 - "compat.ts"
Cohesion: 0.11
Nodes (42): withKeywords(), AttachmentUpload, readAttachmentUpload(), body(), bugNames(), COMPAT_COLUMNS, compatRoutes(), parseIdOrAlias() (+34 more)

### Community 5 - "NotFoundError"
Cohesion: 0.16
Nodes (24): NotFoundError, createClassification(), deleteClassification(), listClassifications(), updateClassification(), assertProduct(), createMilestone(), deleteMilestone() (+16 more)

### Community 6 - "customFieldsParity.test-int.ts"
Cohesion: 0.38
Nodes (4): adminPost(), authed(), LARGE, mkController()

### Community 7 - "bugExportRepository.ts"
Cohesion: 0.11
Nodes (28): resolveUser(), resolveApiKeyUser(), ActivityRow, AttachmentRow, CommentRow, findBug(), isInsider(), loadBugExport() (+20 more)

### Community 8 - "ldapClient.ts"
Cohesion: 0.08
Nodes (39): bind(), boundConnections, cacheKey(), Connection, encodeLength(), enumerated(), integer(), ldapMessage() (+31 more)

### Community 9 - "firstParam"
Cohesion: 0.13
Nodes (37): ActivatePage(), Classification, ClassificationsPage(), CustomFieldsPage(), Named, FlagTypesPage(), Keyword, KeywordsPage() (+29 more)

### Community 10 - "mysql"
Cohesion: 0.05
Nodes (37): context, dockerfile, mailpit, mysql, DATABASE_URL, HOST, MYSQL_DATABASE, MYSQL_PASSWORD (+29 more)

### Community 11 - "rest.ts"
Cohesion: 0.04
Nodes (40): listFieldValues(), listKeywords(), addCommentBody, createWhineBody, csvExportQuery, id, idOrAliasParams, idParams (+32 more)

### Community 12 - "getSentMails"
Cohesion: 0.07
Nodes (29): clearSentMails(), getSentMails(), getPreferences(), setPreference(), changeEmail(), post(), T0, changeEmail() (+21 more)

### Community 13 - "ReportBuilder"
Cohesion: 0.06
Nodes (20): EntityCounts, ImportReport, ImportWarning, ReportBuilder, harness(), loadParamsTransform(), loadValuesTransform(), loadValuesWriter() (+12 more)

### Community 14 - "bugs.ts"
Cohesion: 0.08
Nodes (26): ActivityRow, BugRow, attachIdFromExtraData(), CommentRow, CommentTagRow, mapComment(), mapCommentWorkTime(), BugGroupMapRow (+18 more)

### Community 15 - "actions.ts"
Cohesion: 0.14
Nodes (54): ImpersonationBanner(), metadata, RootLayout(), ProfilePage(), addCcAction(), addCommentAction(), addDependencyAction(), adminCrud() (+46 more)

### Community 16 - "ForbiddenError"
Cohesion: 0.13
Nodes (25): ForbiddenError, listBugs(), ListBugsOptions, createSavedSearch(), deleteSavedSearch(), getSavedSearch(), listSavedSearches(), runSavedSearch() (+17 more)

### Community 17 - "src/db.ts"
Cohesion: 0.09
Nodes (18): adapter, CORE_GROUPS, ensureCoreGroups(), primary, prisma, runSeed(), createComponent(), createProduct() (+10 more)

### Community 18 - "transport.ts"
Cohesion: 0.16
Nodes (19): ascending(), bugIdsWhere(), runSanityChecks(), SanityProblem, BUG_CHILD_TABLES, BugChildTable, BugIdColumn, deleteOrphanedRows() (+11 more)

### Community 19 - "mfaRepository.ts"
Cohesion: 0.12
Nodes (35): base32Decode(), base32Encode(), generateTotpSecret(), otpauthUrl(), totpAt(), RFC-6238, verifyTotp(), verifyTotpStep() (+27 more)

### Community 20 - "importRun.ts"
Cohesion: 0.10
Nodes (17): FIXTURE_DIR, fixtureDbName(), loadBugzillaFixture(), fixtureSql(), FROZEN, runFixtureImport(), snapshotTarget(), tableCounts() (+9 more)

### Community 21 - "migration29-user-locale.test-int.ts"
Cohesion: 0.40
Nodes (5): dirs(), migrateAll(), MIGRATIONS_DIR, SCHEMA_FILE, SCRATCH_DB

### Community 22 - "flags.ts"
Cohesion: 0.11
Nodes (19): foldEmail(), FlagRow, FlagTargetRow, FlagTypeRow, mapFlag(), mapFlagType(), Condition, convertSavedSearch() (+11 more)

### Community 23 - "subpathExports.test.ts"
Cohesion: 0.39
Nodes (4): canCast(), exceedsBudget(), remainingBudget(), shouldAutoConfirm()

### Community 24 - "errorEnvelope.ts"
Cohesion: 0.20
Nodes (15): errorEnvelope(), HttpError, registerErrorEnvelope(), showsDebug(), toStatus(), inGroupParam(), paramInt(), getSystemParameter() (+7 more)

### Community 25 - "requireAdmin"
Cohesion: 0.22
Nodes (17): addMember(), assertNoInheritanceCycle(), createGroup(), grantMembership(), removeMember(), requireBless(), setGroupMfaRequirement(), setGroupVisibility() (+9 more)

### Community 26 - "importRun.ts"
Cohesion: 0.11
Nodes (21): failingSource(), fakeSource(), FakeSourceOptions, fullColumns(), Row, SchemaColumn, importOptions(), loadCli() (+13 more)

### Community 27 - "writers/customFields.ts"
Cohesion: 0.09
Nodes (24): existing(), ids(), runPreflight(), SourceReader, CustomFieldType, inferType(), isBoolean(), isDate() (+16 more)

### Community 28 - "services.test-int.ts"
Cohesion: 0.12
Nodes (5): resolveWorkerId(), ENV_VARS, PARAMS, radiusAccept(), startRadiusServer()

### Community 29 - "xml.ts"
Cohesion: 0.08
Nodes (38): ATTACHMENT_CONTAINERS, ATTACHMENT_SCALARS, AttachmentRow, BUG_CONTAINERS, BUG_SCALARS, BugRow, buildTree(), CcRow (+30 more)

### Community 30 - "booleanChartCustomFields.test.ts"
Cohesion: 0.19
Nodes (10): booleanChartSchema, compileChart(), OPERATORS, one(), single(), one(), single(), cf() (+2 more)

### Community 31 - "permissions/index.ts"
Cohesion: 0.07
Nodes (33): M1 — Security and data model, Wave 2 (depends on 3, 5, 7), Wave 3 (depends on 8–13), Wave 4 (depends on 14, 15), Wave 5 (depends on 17), Wave 6 (depends on 16–20), BugVisibilityContext, canSeeBug() (+25 more)

### Community 32 - "workflow.ts"
Cohesion: 0.09
Nodes (17): BugLookups, mapBug(), mapBugTime(), MappedSeeAlso, SeeAlsoRow, Ctx, KNOWN_RESOLUTIONS, KNOWN_STATUSES (+9 more)

### Community 33 - "recorder.ts"
Cohesion: 0.17
Nodes (14): ContractCase, ContractFixture, loadFixtures(), normalizeVolatile(), typezillaPath(), VOLATILE, VOLATILE_KEYS, ADMIN (+6 more)

### Community 34 - "mail.locale.test.ts"
Cohesion: 0.08
Nodes (22): bugAfterUpdate, BugAfterUpdateContext, bugBeforeUpdate, BugBeforeUpdateContext, HookHandler, hooks, HookUnregister, HookVetoError (+14 more)

### Community 35 - "transform/groups.ts"
Cohesion: 0.19
Nodes (13): CONTROL_VALUES, flattenGroups(), GroupGroupRow, GroupRow, mapGroup(), mapGroupName(), UserGroupRow, mapUser() (+5 more)

### Community 36 - "e2e/helpers.ts"
Cohesion: 0.27
Nodes (6): ADMIN, API, loginAs(), PASSWORD, USER, @playwright/test

### Community 37 - "steps"
Cohesion: 0.15
Nodes (16): runs-on, steps, jobs, e2e, test, name, on, pull_request (+8 more)

### Community 38 - "devDependencies"
Cohesion: 0.22
Nodes (9): devDependencies, @types/bcrypt@^6.0.0, @types/nodemailer@^8.0.2, typescript@^5.9.3, vitest@^5.0.5, typescript, vitest, @types/bcrypt (+1 more)

### Community 39 - "ValidationError"
Cohesion: 0.08
Nodes (41): addCustomFieldOption(), afterValue(), assertField(), assertProductsExist(), assertVisibilityControl(), beforeValue(), createCustomField(), CustomFieldOptionPatch (+33 more)

### Community 40 - "scheduler.ts"
Cohesion: 0.09
Nodes (28): Session, getPreferencesForUsers(), buildWhineMail(), BuildWhineMailInput, MAIL_ROW_CAP, WhineRow, claimTick(), MAIL_COLUMNS (+20 more)

### Community 41 - "src/index.ts"
Cohesion: 0.08
Nodes (22): VERSION, createAttachmentSchema, EditCommentInput, editCommentSchema, ListCommentsQuery, listCommentsQuerySchema, EDITABLE_FIELD_NAMES, EditableFieldName (+14 more)

### Community 42 - "package.json"
Cohesion: 0.12
Nodes (17): devDependencies, typescript@^5.9.3, vitest@^5.0.5, typescript, vitest, name, packageManager, private (+9 more)

### Community 43 - "restRoutes"
Cohesion: 0.15
Nodes (27): recordActivity(), getAttachment(), addCc(), listCc(), removeCc(), withCustomFields(), withMyVote(), editComment() (+19 more)

### Community 44 - "bugRepository.ts"
Cohesion: 0.05
Nodes (46): InvalidReferenceError, WorkflowError, applyCreateParams(), assertChangeParams(), assertGroupChangeAllowed(), assertMilestoneInProduct(), assertOk(), assertReferencesExist() (+38 more)

### Community 45 - "authRepository.ts"
Cohesion: 0.09
Nodes (49): applyRegistrationPolicy(), Complexity, COMPLEXITY_RULES, configuredComplexity(), loginPasswordNeedsChange(), parseRegexpParam(), sessionCookieSettings(), activateUser() (+41 more)

### Community 46 - "dependencies"
Cohesion: 0.08
Nodes (35): dependencies, bcrypt@^6.0.0, fastify@^5.12.7, @fastify/cookie@^11.1.3, @fastify/multipart@^10.1.5, @fastify/rate-limit@^11.2.1, @fastify/swagger@^9.9.2, @fastify/swagger-ui@^6.1.2 (+27 more)

### Community 47 - "t.ts"
Cohesion: 0.15
Nodes (11): Catalog, catalog, en, localeSchema, UserLocale, mailCatalog, mailEn, mailNo (+3 more)

### Community 48 - "cadence.ts"
Cohesion: 0.27
Nodes (7): isDue(), isoDayOfWeek(), nextDueAfter(), slotOn(), WhineScheduleSpec, daily, load()

### Community 49 - "createUser"
Cohesion: 0.04
Nodes (39): FIXTURES_DIR, SeedContext, SEEDS, seedUser(), createApiKeyFor(), createUser(), authed(), many() (+31 more)

### Community 50 - "usersAdmin.ts"
Cohesion: 0.19
Nodes (18): getSetting(), getSettingValue(), listSettings(), SELECT, setSettingDefault(), deleteUser(), present(), searchUsers() (+10 more)

### Community 51 - "M6 Search and Bug Lists Brief"
Cohesion: 0.15
Nodes (9): Whine Scheduler, Boolean Chart Query Builder, CSV Export Function, Quicksearch Parser, Saved Searches, M6 Search and Bug Lists Brief, CSV Export, Grouped-Count Reports (+1 more)

### Community 52 - "Bugzilla 5.2 WebService Method Inventory (M0 task 1c)"
Cohesion: 0.15
Nodes (13): Bugzilla 5.2 WebService Method Inventory (M0 task 1c), Bugzilla::WebService::Bug, Bugzilla::WebService::BugUserLastVisit, Bugzilla::WebService::Bugzilla, Bugzilla::WebService::Classification, Bugzilla::WebService::Component, Bugzilla::WebService::FlagType, Bugzilla::WebService::Group (+5 more)

### Community 54 - "M2 Importer Implementation Brief"
Cohesion: 0.18
Nodes (9): Bugzilla 5 Test Fixture, Golden Import Snapshot, ImportMap Id Mapping, Import Report, M2 Importer Implementation Brief, M2 Outcome Notes, Import Preflight Checks, Source Charset Modes (+1 more)

### Community 55 - "writers/taxonomy.ts"
Cohesion: 0.13
Nodes (16): mapControlValue(), diffVisibility(), GroupControlRow, mapGroupControl(), ClassificationRow, Named, TaxonomyInput, writeGroupControls() (+8 more)

### Community 56 - "reports/page.tsx"
Cohesion: 0.31
Nodes (6): GROUP_BY_FIELDS, Report, ReportGroup, ReportsPage(), SavedSearch, barWidth()

### Community 57 - "releaseCheck.ts"
Cohesion: 0.29
Nodes (9): CacheConfig, cacheGet(), cacheKey(), cacheSet(), exchange(), pickServer(), fetchText(), lastAttempt (+1 more)

### Community 58 - "server.ts"
Cohesion: 0.15
Nodes (9): SEED_PASSWORD, StartOptions, startServer(), startMysqlOnce(), Running, flushMailQueue, Running, API_PORT (+1 more)

### Community 59 - "seeAlsoRepository.ts"
Cohesion: 0.14
Nodes (32): ValidationError, addSeeAlsoUrl(), applyCreateSeeAlso(), assertCanEditAll(), BugLock, canEditLocalBug(), isAppError(), listInTx() (+24 more)

### Community 60 - "radiusClient.ts"
Cohesion: 0.36
Nodes (7): attribute(), hidePassword(), md5(), parseServer(), radiusAuthenticate(), RadiusOptions, RFC-2865

### Community 61 - "compilerOptions"
Cohesion: 0.18
Nodes (10): compilerOptions, allowJs, incremental, jsx, moduleResolution, plugins, exclude, extends (+2 more)

### Community 62 - "Typezilla Status"
Cohesion: 0.29
Nodes (4): Ops 015 Harness and Hygiene, Phase 5 Cost Results, Parallel Integration Suite, Per-worker Database Schemas

### Community 63 - "Bugzilla 5.2 Parameter Inventory (Reference Only)"
Cohesion: 0.11
Nodes (19): Bugzilla 5.2 Parameter Inventory (Reference Only), Counts, Panel: Admin (`Bugzilla/Config/Admin.pm`, sortkey 200) — 4 parameters, Panel: Advanced (`Bugzilla/Config/Advanced.pm`, sortkey 1700) — 4 parameters, Panel: Attachment (`Bugzilla/Config/Attachment.pm`, sortkey 400) — 5 parameters, Panel: Auth (`Bugzilla/Config/Auth.pm`, sortkey 300) — 14 parameters, Panel: BugChange (`Bugzilla/Config/BugChange.pm`, sortkey 500) — 7 parameters, Panel: BugFields (`Bugzilla/Config/BugFields.pm`, sortkey 600) — 10 parameters (+11 more)

### Community 64 - "transform/activity.ts"
Cohesion: 0.11
Nodes (12): ACTIVITY_FIELD_NAMES, ActivityLookups, EMAIL_FIELDS, mapActivity(), fields, lookups, row, users (+4 more)

### Community 65 - "compilerOptions"
Cohesion: 0.20
Nodes (9): compilerOptions, esModuleInterop, forceConsistentCasingInFileNames, module, moduleResolution, noEmit, skipLibCheck, strict (+1 more)

### Community 66 - "csv.properties.test.ts"
Cohesion: 0.23
Nodes (6): bugsToCSV(), cell(), RFC-4180, cell, RFC-4180, RFC-4180

### Community 67 - "api.ts"
Cohesion: 0.20
Nodes (9): GET(), GET(), GET(), API_URL, ApiResult, CurrentUser, SESSION_COOKIE, sessionHeaders() (+1 more)

### Community 68 - "Typezilla"
Cohesion: 0.22
Nodes (3): Bugzilla 5 Importer, Custom Fields, Typezilla

### Community 69 - "bz52.web"
Cohesion: 0.09
Nodes (22): context, dockerfile, build, environment, image, tmpfs, volumes, build (+14 more)

### Community 70 - "importPrerequisites.test-int.ts"
Cohesion: 0.22
Nodes (8): Conventions, Environment variables for apps/web, M9 Implementation Brief — Web UI, New packages in apps/web, Next.js app setup in `apps/web/`, Playwright e2e tests (`apps/web/e2e/`), Playwright setup notes, Scope

### Community 71 - "errors.ts"
Cohesion: 0.12
Nodes (23): headerName(), headerValue(), resolveEnvUser(), USER_SELECT, runWithActor(), fastify, FastifyRequest, requireAuth() (+15 more)

### Community 72 - "schemas/customFields.ts"
Cohesion: 0.08
Nodes (25): buildCustomFieldsSchema(), CUSTOM_FIELD_TYPES, CustomFieldInput, customFieldInputSchema, customFieldNameSchema, CustomFieldOptionInput, customFieldOptionInputSchema, CustomFieldType (+17 more)

### Community 73 - "adminUsers.test.ts"
Cohesion: 0.25
Nodes (6): ADMIN, adminSession, db, inject(), plebSession, USER

### Community 74 - "Custom Field EAV Storage"
Cohesion: 0.29
Nodes (5): M3 Custom Fields, Runtime Zod Schema Builder, Custom Field EAV Storage, M3 Custom Fields Implementation Brief, M3 Outcome Notes

### Community 75 - "install.sh"
Cohesion: 0.52
Nodes (6): die(), info(), prompt(), install.sh script, success(), warn()

### Community 76 - "transport.ts"
Cohesion: 0.14
Nodes (22): claimable(), createEnvTransport(), deliver(), flushMailQueue(), getTransport(), isOn(), MailTransport, readParam() (+14 more)

### Community 77 - "allowBuilds"
Cohesion: 0.29
Nodes (6): allowBuilds, bcrypt, esbuild, prisma, @prisma/engines, packages

### Community 78 - "ConflictError"
Cohesion: 0.20
Nodes (15): ConflictError, assertVisibilityValue(), BUG_COLUMN, createFieldValue(), deleteFieldValue(), findOrThrow(), updateFieldValue(), createKeyword() (+7 more)

### Community 79 - "permissionRepository.ts"
Cohesion: 0.22
Nodes (18): assertAttachmentSize(), assertAttachmentVisible(), authorizeAttachmentEdit(), deleteAttachment(), FIELD_NAMES, isAdminMember(), listAttachments(), markObsolete() (+10 more)

### Community 80 - "exports"
Cohesion: 0.18
Nodes (11): exports, ./i18n, ./import/xml, ./params, ./permissions, ./permissions/bugVisibility, ./search, ./seeAlso (+3 more)

### Community 81 - "Typezilla Status"
Cohesion: 0.17
Nodes (11): M1 Parity Fields and Audit Completeness, M2 Bugzilla 5 Importer, M4 Reports and Whining, M5 Voting, Post-v1 Implementation Plan, M4 Outcome Notes, M4 Reports and Whining Brief, M5 Review Follow-ups (+3 more)

### Community 83 - "M1–M8 task index (from `docs/plans/pv3-019-parallel-plan.md`)"
Cohesion: 0.20
Nodes (10): M0 — Specification and harnesses (tasks 1–7), M1–M8 task index (from `docs/plans/pv3-019-parallel-plan.md`), M1 — Security and data model (tasks 8–21), M2 — Admin configuration (tasks 22–44), M3 — Bug features (tasks 45–63), M4 — Search, lists and reports (tasks 64–82), M5 — Mail (tasks 83–94), M6 — API contracts (tasks 95–107) (+2 more)

### Community 84 - "reportRepository.ts"
Cohesion: 0.11
Nodes (22): clauseToCondition(), compileBugWhere(), CustomFieldView, loadDefinitions(), paramText(), passesGroupParam(), getViewer(), insiderGroupName() (+14 more)

### Community 85 - "attachmentLifecycle.test-int.ts"
Cohesion: 0.14
Nodes (16): setSystemParameter(), adminGroup(), editbugsGroup(), file(), makeAuthorAndBug(), makeBug(), setup(), set() (+8 more)

### Community 87 - "M2 — Admin configuration"
Cohesion: 0.29
Nodes (7): M2 — Admin configuration, Wave 10 (depends on 33–39), Wave 11 (depends on 40, 41), Wave 12 (depends on 42, 43), Wave 7 (depends on 21; uses task 6), Wave 8 (depends on 22–29), Wave 9 (depends on 30–32)

### Community 88 - "M0-M1 Implementation Plan"
Cohesion: 0.29
Nodes (5): M0-M1 Implementation Brief, mysql-memory-server Integration Testing, BugActivity Audit Rows, M0-M1 Implementation Plan, truncateAll Per-test Reset

### Community 89 - "scripts"
Cohesion: 0.40
Nodes (5): scripts, dev, import, seed, test:integration

### Community 90 - "server/tsconfig.json"
Cohesion: 0.50
Nodes (3): extends, include, ../../tsconfig.base.json

### Community 91 - "bugs/[id]/page.tsx"
Cohesion: 0.10
Nodes (27): CustomFieldInputs(), Activity, BugPage(), Comment, Flag, ProductWithMilestones, inFlightPolicy, productPolicy() (+19 more)

### Community 92 - "shared/tsconfig.json"
Cohesion: 0.50
Nodes (3): extends, include, ../../tsconfig.base.json

### Community 93 - "booleanChart.ts"
Cohesion: 0.20
Nodes (13): BooleanChartGroup, BugWhere, CHART_FIELDS, compileCondition(), compileCustomCondition(), conditionSchema, customEqualsLeaf(), customRangeLeaf() (+5 more)

### Community 94 - "FlagType"
Cohesion: 0.32
Nodes (8): FlagType, Component, Named, Bug, Fragment summary, Owning-task mapping (plan `docs/plans/pv3-019-parallel-plan.md`), Summary, Transport surface notes

### Community 95 - "pv2-018 Task 8 — Extension / REST compatibility recon"
Cohesion: 0.14
Nodes (15): sendBugMail(), 1.2 `/rest/*` in `apps/server/src/routes/products.ts`, 1.3 Non-`/rest` in `apps/server/src/routes/auth.ts`, 1. Current HTTP surface (authoritative line numbers), 4. Extension-hook seams (the shortlist for Task 18), 6. Recommendations (cheap aliases vs intentional deviations), 7. Open questions for the orchestrator / Task 23, 8. Task 23 outcome (implemented) (+7 more)

### Community 96 - "nav/registry.ts"
Cohesion: 0.36
Nodes (6): navItems, loadNavItems(), NavItemModule, navItemsFor(), NavAudience, NavItem

### Community 97 - "ref_mysql2"
Cohesion: 0.09
Nodes (23): startMysqlOnceForWorker(), BRIEF_TABLES, Fixture, load(), schemaExists(), dirs(), migrateAll(), MIGRATIONS_DIR (+15 more)

### Community 102 - "infra/params.ts"
Cohesion: 0.40
Nodes (5): INFRA_PARAMS, InfraParams, loadInfraParams(), perRequest, readInfraParams()

### Community 103 - "shared/package.json"
Cohesion: 0.19
Nodes (12): dependencies, zod@^4.6.7, devDependencies, fast-check@^4.10.2, @types/node@^26.6.6, typescript@^5.9.3, name, private (+4 more)

### Community 104 - "migration30-whine-claim.test-int.ts"
Cohesion: 0.40
Nodes (5): dirs(), migrateAll(), MIGRATIONS_DIR, SCHEMA_FILE, SCRATCH_DB

### Community 105 - "openapi.test-int.ts"
Cohesion: 0.33
Nodes (4): @apidevtools/swagger-parser@^13.1.0, collectEnumValues(), EXPECTED, @apidevtools/swagger-parser

### Community 106 - "M7 Notifications Brief"
Cohesion: 0.50
Nodes (3): Bugmail Composer, Email Preferences, M7 Notifications Brief

### Community 107 - "compose.test.ts"
Cohesion: 0.53
Nodes (4): compose(), install(), read(), readme()

### Community 108 - "bugParityUpdate.test-int.ts"
Cohesion: 0.16
Nodes (6): listActivity(), setup(), setupOutsider(), authed(), keywordActivity(), makeBug()

### Community 109 - "2026-11-20 — M0 Wave 1"
Cohesion: 0.14
Nodes (13): 2026-11-20 — M0 Wave 1, Delegation outcomes, M1 execution and first gate, M2 implementation and working gate, M3 task 53 + 52 — schema slice and importer M3 (2026-11-22), Next work, Next work, pv3 execution log (+5 more)

### Community 110 - "loginAs"
Cohesion: 0.04
Nodes (56): loginAs(), TestUser, authorOwnsAttachment(), editorAuthoredAttachmentOnOthersBug(), insertAttachment(), spies, base32Decode(), codeFor() (+48 more)

### Community 111 - "ldapClient.test.ts"
Cohesion: 0.33
Nodes (12): encodeLength(), enumerated(), ldapMessage(), ldapResult(), octetString(), parseChildren(), parseTlv(), SearchEvent (+4 more)

### Community 113 - "authSecurityHardening.test-int.ts"
Cohesion: 0.24
Nodes (9): base32Decode(), codeFor(), enrollAndActivate(), passwordLoginForMfa(), post(), STEP, T0, totpAt() (+1 more)

### Community 114 - "errors.test.ts"
Cohesion: 0.29
Nodes (7): WatchError, addWatch(), getWatchers(), getWatching(), removeWatch(), logsFor(), respond()

### Community 115 - "recoveryAfterFailures.test-int.ts"
Cohesion: 0.26
Nodes (10): base32Decode(), codeFor(), enrollAndActivate(), fourWrongTotp(), passwordLoginForMfa(), post(), STEP, T0 (+2 more)

### Community 116 - "importWriters.ts"
Cohesion: 0.14
Nodes (27): bugBatch(), Ctx, fetchFixtureBlob(), FIXTURE_BLOBS, importAttachments(), importBugs(), importTaxonomy(), importThroughBugs() (+19 more)

### Community 117 - "dependencyRepository.ts"
Cohesion: 0.22
Nodes (7): ActorContext, currentActor(), storage, ActivityChange, activityEntry(), activityValue(), TX

### Community 118 - "schemas/bug.ts"
Cohesion: 0.17
Nodes (6): alias, CreateBugInput, createBugSchema, isoDate, validPayload, base

### Community 119 - "API contract harness (Bugzilla 5.2 parity)"
Cohesion: 0.33
Nodes (5): API contract harness (Bugzilla 5.2 parity), Fixtures, Layout, Recording fixtures from the live 5.2 reference, Running the replay (offline, deterministic)

### Community 121 - "workflowRepository.ts"
Cohesion: 0.08
Nodes (31): assertNoStrandedBugs(), findTransition(), getWorkflowDefinition(), pairKey(), saveWorkflowDefinition(), WorkflowDb, Corrections made during orchestrator verification, DEFAULT_WORKFLOW (+23 more)

### Community 122 - "impersonation.test.ts"
Cohesion: 0.25
Nodes (6): ADMIN, adminSession, db, impersonationSession, inject(), TARGET

### Community 123 - "helpers/db.ts"
Cohesion: 0.13
Nodes (20): mysql-memory-server@^1.17.0, bootStandalone(), bootWorkerDb(), defaultDeps, MySQLDB, schemaNameForWorker(), schemaNameFromUrl(), scratchDbName() (+12 more)

### Community 125 - "migration31-auth-provider.test-int.ts"
Cohesion: 0.40
Nodes (5): dirs(), migrateAll(), MIGRATIONS_DIR, SCHEMA_FILE, SCRATCH_DB

### Community 126 - "seeAlsoUpdate.test-int.ts"
Cohesion: 0.24
Nodes (4): authHeaders(), editorFixture(), getBug(), putBug()

### Community 127 - "siteParams.ts"
Cohesion: 0.21
Nodes (12): DISPLAY_PARAMS, escapeHtml(), fastify, FastifyRequest, isAdmin(), maskEmails(), pathOf(), PUBLIC_PREFIXES (+4 more)

### Community 128 - "ValidationError"
Cohesion: 0.08
Nodes (34): INVALID_CREDENTIALS, isLocalAccount(), signInDirectoryAccount(), AuthProvider, fastify, FastifyInstance, getAuthProvider(), ldapEnvConfig() (+26 more)

### Community 129 - "M6 — API contracts"
Cohesion: 0.29
Nodes (7): M6 — API contracts, Wave 28 (depends on 94; extends task 2), Wave 29 (depends on 95–99), Wave 30 (depends on 100), Wave 31 (depends on 102, 103), Wave 32 (depends on 104, 105), Wave 33 (depends on 101, 106)

### Community 130 - "Bugzilla 5.2 Parity Matrix — Index"
Cohesion: 0.40
Nodes (5): Assessment progress, Bugzilla 5.2 Parity Matrix — Index, Owning milestone/task explanation, Scope definitions, Status of this index

### Community 131 - "customFieldRoutes.test-int.ts"
Cohesion: 0.40
Nodes (4): authed(), mk(), mkSelect(), useValue()

### Community 132 - "run.ts"
Cohesion: 0.07
Nodes (49): PreflightError, DRY_RUN_TABLES, ImportStageError, runImport(), AttachmentRow, mapAttachment(), mapCommentTags(), mapFlagTarget() (+41 more)

### Community 133 - "shadowDb.ts"
Cohesion: 0.22
Nodes (10): getDatabaseUrl(), registerInfraEffects(), clients, closeShadowClients(), runWithShadow(), SHADOW_MODELS, shadowClientFor(), ShadowConfig (+2 more)

### Community 134 - "migration27-user-role-stop.test-int.ts"
Cohesion: 0.50
Nodes (4): dirs(), migrateAll(), MIGRATIONS_DIR, SCRATCH_DB

### Community 135 - "bugGroupVisibilityHardening.test-int.ts"
Cohesion: 0.33
Nodes (3): login(), restrictedFixture(), setBugAccessFlags()

### Community 137 - "resolveRecipients"
Cohesion: 0.14
Nodes (13): resolveRecipients(), bug, base, base, Context for the executing session, Execution notes for the orchestrating session, The plan, Typezilla Parallel Plan — Full Bugzilla Parity (pv2) (+5 more)

### Community 138 - "Importer fidelity harness (M0 task 3)"
Cohesion: 0.40
Nodes (4): Current state: MINIMAL DEV FIXTURE (intentionally red), Importer fidelity harness (M0 task 3), Regenerating the reference dump, Running

### Community 139 - "whineSchema.test-int.ts"
Cohesion: 0.50
Nodes (4): dirs(), migrateAll(), MIGRATIONS_DIR, SCRATCH_DB

### Community 140 - "fidelity.test-int.ts"
Cohesion: 0.29
Nodes (4): SQL_PATH, statusMappings, targetRows(), targetTables()

### Community 141 - "bugzilla-5.2-matrix.md"
Cohesion: 0.22
Nodes (4): Bugzilla 5.2 Reference Inventory — CGI Scripts, email_in.pl, and User Settings, Root CGI scripts and email_in.pl, Row counts, User setting definitions

### Community 144 - "flagTypeAdmin.test-int.ts"
Cohesion: 0.20
Nodes (17): addFlagExclusion(), addFlagInclusion(), addTarget(), assertApplies(), ccAddresses(), FlagTypePatch, isMemberOf(), removeFlagExclusion() (+9 more)

### Community 146 - "migration20-parity-fields.test-int.ts"
Cohesion: 0.40
Nodes (4): migrationDirs(), MIGRATIONS_DIR, SCRATCH_DB, seedAtMigration19()

### Community 147 - "columns.test.ts"
Cohesion: 0.60
Nodes (3): COLUMNS, DEFAULT_COLUMNS, SORTABLE_COLUMNS

### Community 148 - "systemParameterRepository.ts"
Cohesion: 0.12
Nodes (27): cachedValues, canonicalDefault(), getCachedStoredValues(), getSystemParameterValue(), getSystemParameterValuesFresh(), listSystemParameters(), esc(), isSecret() (+19 more)

### Community 149 - "createTaxonomy"
Cohesion: 0.04
Nodes (80): createAttachment(), addComment(), addToGroup(), createGroupRow(), createTaxonomy(), insertBug(), setControl(), makeBugs() (+72 more)

### Community 152 - "quicksearch.ts"
Cohesion: 0.32
Nodes (5): ChartField, FIELDS, isField(), parseQuickSearch(), SearchClause

### Community 154 - "fixtures.ts"
Cohesion: 0.14
Nodes (7): createVersion(), Taxonomy, authHeaders(), anyVersion(), authed(), makeGroupedType(), makeType()

### Community 155 - "componentRepository.ts"
Cohesion: 0.15
Nodes (16): assertComponent(), assertProduct(), componentInclude, ComponentInput, createComponent(), deleteComponent(), serializeComponent(), updateComponent() (+8 more)

### Community 156 - "Typezilla Parallel Plan — Full Bugzilla 5.2 Parity (pv3)"
Cohesion: 0.07
Nodes (29): M3 — Bug features, M4 — Search, lists and reports, M5 — Mail, M7 — Importer and XML completeness, M8 — Final checks, Risks and mitigations, Rules for every subagent prompt, Scope and acceptance criteria (+21 more)

### Community 158 - "ref_node_fs"
Cohesion: 0.06
Nodes (27): FeatureRouteModule, featureRoutes(), loadFeatureRouteModules(), fixtureDir, readme, FIXTURE_README, README, findForbiddenImports() (+19 more)

### Community 160 - "groups/page.tsx"
Cohesion: 0.14
Nodes (13): config, ControlSelect(), GroupControl, GroupControlsPage(), BugRow, RunSavedSearchPage(), BugRow, SearchPage() (+5 more)

### Community 162 - "votes.test.ts"
Cohesion: 0.29
Nodes (7): createProductSchema, groupControlSchema, productGroupControlSchema, votePolicySchema, BugVoteCount, castVoteSchema, INT32_MAX

### Community 170 - "booleanChart.properties.test.ts"
Cohesion: 0.40
Nodes (4): chart, condition, field, operator

## Knowledge Gaps
- **52 isolated node(s):** `RFC-6238`, `RFC-6238`, `RFC-6238`, `RFC-6238`, `RFC-6238` (+47 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 1221 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **15 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `prisma` connect `src/db.ts` to `ValidationError`, `ref_vitest`, `cli.ts`, `customFieldRoutes.test-int.ts`, `run.ts`, `NotFoundError`, `compat.ts`, `bugExportRepository.ts`, `bugGroupVisibilityHardening.test-int.ts`, `customFieldsParity.test-int.ts`, `ldapClient.ts`, `rest.ts`, `getSentMails`, `fidelity.test-int.ts`, `flagTypeAdmin.test-int.ts`, `ForbiddenError`, `transport.ts`, `mfaRepository.ts`, `systemParameterRepository.ts`, `importRun.ts`, `createTaxonomy`, `importWritersUsers.test-int.ts`, `errorEnvelope.ts`, `requireAdmin`, `fixtures.ts`, `componentRepository.ts`, `services.test-int.ts`, `mail.locale.test.ts`, `ValidationError`, `scheduler.ts`, `restRoutes`, `bugRepository.ts`, `authRepository.ts`, `createUser`, `usersAdmin.ts`, `server.ts`, `seeAlsoRepository.ts`, `errors.ts`, `transport.ts`, `ConflictError`, `permissionRepository.ts`, `reportRepository.ts`, `attachmentLifecycle.test-int.ts`, `migration20-parity-fields.test-int.ts`, `infra/params.ts`, `bugParityUpdate.test-int.ts`, `loginAs`, `authSecurityHardening.test-int.ts`, `errors.test.ts`, `recoveryAfterFailures.test-int.ts`, `importWriters.ts`, `dependencyRepository.ts`, `workflowRepository.ts`, `seeAlsoUpdate.test-int.ts`, `siteParams.ts`?**
  _High betweenness centrality (0.071) - this node is a cross-community bridge._
- **Are the 10 inferred relationships involving `insertBug()` (e.g. with `makeBug()` and `makeBug()`) actually correct?**
  _`insertBug()` has 10 INFERRED edges - model-reasoned connections that need verification._
- **What connects `RFC-6238`, `RFC-6238`, `RFC-6238` to the rest of the system?**
  _52 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `ref_vitest` be split into smaller, more focused modules?**
  _Cohesion score 0.0824524312896406 - nodes in this community are weakly interconnected._
- **Why does `canSeeBug()` connect `permissions/index.ts` to `run.ts`, `M1–M8 task index (from `docs/plans/pv3-019-parallel-plan.md`)`, `bugRepository.ts`, `Typezilla Parallel Plan — Full Bugzilla 5.2 Parity (pv3)`?**
  _High betweenness centrality (0.029) - this node is a cross-community bridge._
- **Should `web/package.json` be split into smaller, more focused modules?**
  _Cohesion score 0.09846153846153846 - nodes in this community are weakly interconnected._
- **Why does `zod` connect `errors.ts` to `ValidationError`, `NotFoundError`, `bugExportRepository.ts`, `ldapClient.ts`, `rest.ts`, `flagTypeAdmin.test-int.ts`, `mfaRepository.ts`, `systemParameterRepository.ts`, `requireAdmin`, `xml.ts`, `votes.test.ts`, `ValidationError`, `src/index.ts`, `authRepository.ts`, `t.ts`, `usersAdmin.ts`, `seeAlsoRepository.ts`, `schemas/customFields.ts`, `ConflictError`, `permissionRepository.ts`, `booleanChart.ts`, `shared/package.json`, `schemas/bug.ts`, `workflowRepository.ts`?**
  _High betweenness centrality (0.024) - this node is a cross-community bridge._