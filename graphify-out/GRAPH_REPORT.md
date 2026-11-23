# Graph Report - typezilla  (2026-11-22)

## Corpus Check
- 604 files · ~391,069 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 12 file(s) not represented in the graph (top: (none) 6, .example 2, .toml 1)

## Summary
- 3411 nodes · 10018 edges · 164 communities (152 shown, 12 thin omitted)
- Extraction: 97% EXTRACTED · 3% INFERRED · 0% AMBIGUOUS · INFERRED: 279 edges (avg confidence: 0.9)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `6925d905`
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
- ref_vitest
- ReportBuilder
- bugs.ts
- actions.ts
- bugGroupsDerivedRead.test-int.ts
- customFieldWrite.test-int.ts
- transport.ts
- mfaRepository.ts
- importRun.ts
- migration29-user-locale.test-int.ts
- flags.ts
- voteRepository.ts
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
- context.ts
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
- ValidationError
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
- restRoutes
- exports
- Typezilla Status
- BugVote Model
- M1–M8 task index (from `docs/plans/pv3-019-parallel-plan.md`)
- search/report.ts
- ref_node_path
- AGENTS.md
- mfaLockEnforcement.test-int.ts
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
- recoveryCounter.test-int.ts
- shared/package.json
- migration30-whine-claim.test-int.ts
- openapi.test-int.ts
- M7 Notifications Brief
- buildCustomFieldsSchema.test.ts
- bugVisibility.test.ts
- 2026-11-20 — M0 Wave 1
- loginAs
- ldapClient.test.ts
- mail.ts
- authSecurityHardening.test-int.ts
- bugmail.ts
- voteSearch.test-int.ts
- importWriters.ts
- dependencyRepository.ts
- importGuard.test.ts
- API contract harness (Bugzilla 5.2 parity)
- fieldValues.ts
- workflowRepository.ts
- impersonation.test.ts
- helpers/db.ts
- schemas/flag.ts
- migration22-custom-fields.test-int.ts
- seeAlsoUpdate.test-int.ts
- siteParams.ts
- ValidationError
- M6 — API contracts
- Bugzilla 5.2 Parity Matrix — Index
- customFieldRoutes.test-int.ts
- run.ts
- shadowDb.ts
- migration27-user-role-stop.test-int.ts
- M5 — Mail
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
- getDatabaseUrl
- columns.test.ts
- systemParameterRepository.ts
- createTaxonomy
- importWriters.ts
- setBugCustomValues
- quicksearch.ts
- bugs/page.tsx
- fixtures.ts
- pv2-018 Task 23 — Bugzilla REST v1 compatibility layer
- Typezilla Parallel Plan — Full Bugzilla 5.2 Parity (pv3)
- web/src/i18n/index.ts
- ref_node_fs
- schemas/customFields.test.ts
- groups/page.tsx
- actorContext.ts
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
- `Remaining review follow-ups` --references--> `BugChildTable`  [INFERRED]
  docs/plans/pv3-019-execution.md → apps/server/src/sanity/queries.ts
- `Remaining review follow-ups` --references--> `BugIdColumn`  [INFERRED]
  docs/plans/pv3-019-execution.md → apps/server/src/sanity/queries.ts
- `Playwright e2e tests (`apps/web/e2e/`)` --references--> `runSeed()`  [INFERRED]
  docs/plans/v1-010-m9-brief.md → apps/server/src/db/seed.ts
- `M1 — Security and data model (tasks 8–21)` --references--> `canSeeBug()`  [INFERRED]
  docs/parity/bugzilla-5.2-matrix.md → packages/shared/src/permissions/bugVisibility.ts
- `Wave 37 (depends on 112)` --references--> `canSeeBug()`  [INFERRED]
  docs/plans/pv3-019-parallel-plan.md → packages/shared/src/permissions/bugVisibility.ts

## Import Cycles
- 2-file cycle: `packages/shared/src/permissions/bugVisibility.ts -> packages/shared/src/permissions/index.ts -> packages/shared/src/permissions/bugVisibility.ts`

## Hyperedges (group relationships)
- **Post-v1 milestone sequence M1-M5** — docs_plans_pv1_011_post_v1_brief_m1_parity_fields, docs_plans_pv1_011_post_v1_brief_m2_importer, docs_plans_pv1_011_post_v1_brief_m3_custom_fields, docs_plans_pv1_011_post_v1_brief_m4_reports_whining, docs_plans_pv1_011_post_v1_brief_m5_voting [EXTRACTED 1.00]
- **v1 rebuild milestone briefs implementing the rebuild plan** — docs_plans_v1_001_typezilla_rebuild_rebuild_plan, docs_plans_v1_002_m0_m1_brief_m0_m1_brief, docs_plans_v1_003_m2_brief_identity_sessions, docs_plans_v1_004_m3_brief_permission_engine_brief, docs_plans_v1_005_m4_brief_bug_lifecycle_brief, docs_plans_v1_006_m5_brief_attachments_flags_brief, docs_plans_v1_007_m6_brief_search_brief, docs_plans_v1_008_m7_brief_notifications_brief, docs_plans_v1_009_m8_brief_rest_hardening_brief [EXTRACTED 1.00]
- **Whining feature stack: scheduler, at-most-once sends, user-facing docs** — readme_whining, docs_plans_pv1_014_m4_brief_whine_scheduler, docs_plans_pv1_014_m4_brief_at_most_once_sends [INFERRED 0.85]

## Communities (164 total, 12 thin omitted)

### Community 0 - "ref_vitest"
Cohesion: 0.08
Nodes (22): buildApp(), firstHeader(), loggerConfig(), normalize(), resolveClientIp(), FIXTURES_DIR, SeedContext, SEEDS (+14 more)

### Community 1 - "web/package.json"
Cohesion: 0.10
Nodes (25): dependencies, next@^16.4.6, react@^19.3.1, react-dom@^19.3.1, @typezilla/shared@workspace:*, devDependencies, mysql2@^3.24.6, @playwright/test@^1.64.1 (+17 more)

### Community 2 - "cli.ts"
Cohesion: 0.05
Nodes (40): CliDeps, defaultSource(), errorText(), issueLines(), Out, printReport(), runCli(), Source (+32 more)

### Community 3 - "Typezilla Rebuild Plan"
Cohesion: 0.09
Nodes (18): Permission Engine Design, Typezilla Rebuild Plan, Monorepo Layout, Test Strategy, Bug Workflow State Machine, M2 Identity and Sessions Brief, Permission Property Invariants, M3 Permission Engine Brief (+10 more)

### Community 4 - "compat.ts"
Cohesion: 0.11
Nodes (45): getAttachment(), listCc(), withKeywords(), withMyVote(), listComments(), getVoteState(), body(), bugNames() (+37 more)

### Community 5 - "NotFoundError"
Cohesion: 0.13
Nodes (32): NotFoundError, createClassification(), deleteClassification(), listClassifications(), updateClassification(), assertComponent(), assertProduct(), componentInclude (+24 more)

### Community 6 - "customFieldsParity.test-int.ts"
Cohesion: 0.40
Nodes (3): adminPost(), LARGE, mkController()

### Community 7 - "bugExportRepository.ts"
Cohesion: 0.11
Nodes (30): ActivityRow, AttachmentRow, CommentRow, findBug(), isInsider(), loadBugExport(), getDependencies(), BUG_VISIBILITY_SELECT (+22 more)

### Community 8 - "ldapClient.ts"
Cohesion: 0.07
Nodes (40): INVALID_CREDENTIALS, bind(), boundConnections, cacheKey(), Connection, encodeLength(), enumerated(), integer() (+32 more)

### Community 9 - "firstParam"
Cohesion: 0.15
Nodes (34): ActivatePage(), Classification, ClassificationsPage(), CustomFieldsPage(), Named, FlagTypesPage(), Keyword, KeywordsPage() (+26 more)

### Community 10 - "mysql"
Cohesion: 0.05
Nodes (37): context, dockerfile, mailpit, mysql, DATABASE_URL, HOST, MYSQL_DATABASE, MYSQL_PASSWORD (+29 more)

### Community 11 - "rest.ts"
Cohesion: 0.04
Nodes (39): listFieldValues(), addCommentBody, createWhineBody, csvExportQuery, id, idOrAliasParams, idParams, listBugsQuery (+31 more)

### Community 12 - "ref_vitest"
Cohesion: 0.05
Nodes (47): adapter, CORE_GROUPS, ensureCoreGroups(), primary, prisma, runSeed(), clearSentMails(), getSentMails() (+39 more)

### Community 13 - "ReportBuilder"
Cohesion: 0.05
Nodes (27): EntityCounts, ImportReport, ImportWarning, ReportBuilder, stubContext(), harness(), loadParamsTransform(), loadParamsWriter() (+19 more)

### Community 14 - "bugs.ts"
Cohesion: 0.09
Nodes (26): ACTIVITY_FIELD_NAMES, ActivityLookups, ActivityRow, EMAIL_FIELDS, mapActivity(), BugRow, attachIdFromExtraData(), CommentRow (+18 more)

### Community 15 - "actions.ts"
Cohesion: 0.17
Nodes (50): addCcAction(), addCommentAction(), addDependencyAction(), adminCrud(), adoptSessionCookie(), controlField(), createBugAction(), createClassificationAction() (+42 more)

### Community 16 - "bugGroupsDerivedRead.test-int.ts"
Cohesion: 0.06
Nodes (31): createSavedSearch(), assertKnownRecipients(), createWhine(), CreateWhineInput, dedupeRecipients(), deleteWhine(), isAdmin(), listWhines() (+23 more)

### Community 17 - "customFieldWrite.test-int.ts"
Cohesion: 0.07
Nodes (13): createCustomField(), invalidate(), seed(), mkFields(), mkFields(), seedShapes(), ExplainRow, mkBool() (+5 more)

### Community 18 - "transport.ts"
Cohesion: 0.14
Nodes (21): ascending(), bugIdsWhere(), runSanityChecks(), SanityProblem, BUG_CHILD_TABLES, BugChildTable, BugIdColumn, deleteOrphanedRows() (+13 more)

### Community 19 - "mfaRepository.ts"
Cohesion: 0.12
Nodes (35): base32Decode(), base32Encode(), generateTotpSecret(), otpauthUrl(), totpAt(), RFC-6238, verifyTotp(), verifyTotpStep() (+27 more)

### Community 20 - "importRun.ts"
Cohesion: 0.12
Nodes (12): fixtureSql(), FROZEN, runFixtureImport(), snapshotTarget(), tableCounts(), tableNames(), Fixture, Fixture (+4 more)

### Community 21 - "migration29-user-locale.test-int.ts"
Cohesion: 0.40
Nodes (5): dirs(), migrateAll(), MIGRATIONS_DIR, SCHEMA_FILE, SCRATCH_DB

### Community 22 - "flags.ts"
Cohesion: 0.22
Nodes (12): FlagRow, FlagTargetRow, FlagTypeRow, mapFlag(), mapFlagType(), FlagsInput, FlagTargetsInput, writeFlags() (+4 more)

### Community 23 - "voteRepository.ts"
Cohesion: 0.17
Nodes (14): castVote(), CastVoteResult, mapTxError(), VoteState, expectTotalsInSync(), reloadBug(), votesSum(), BugVoteCount (+6 more)

### Community 24 - "errorEnvelope.ts"
Cohesion: 0.17
Nodes (22): errorEnvelope(), HttpError, registerErrorEnvelope(), showsDebug(), toStatus(), applyCreateParams(), inGroupParam(), paramFlag() (+14 more)

### Community 25 - "requireAdmin"
Cohesion: 0.22
Nodes (17): addMember(), assertNoInheritanceCycle(), createGroup(), grantMembership(), removeMember(), requireBless(), setGroupMfaRequirement(), setGroupVisibility() (+9 more)

### Community 26 - "importRun.ts"
Cohesion: 0.11
Nodes (21): failingSource(), fakeSource(), FakeSourceOptions, fullColumns(), Row, SchemaColumn, importOptions(), loadCli() (+13 more)

### Community 27 - "writers/customFields.ts"
Cohesion: 0.11
Nodes (20): SourceReader, CustomFieldType, inferType(), isBoolean(), isDate(), mapFieldType(), MappedFieldType, MergedOption (+12 more)

### Community 28 - "services.test-int.ts"
Cohesion: 0.12
Nodes (5): resolveWorkerId(), ENV_VARS, PARAMS, radiusAccept(), startRadiusServer()

### Community 29 - "xml.ts"
Cohesion: 0.09
Nodes (35): ATTACHMENT_CONTAINERS, ATTACHMENT_SCALARS, AttachmentRow, BUG_CONTAINERS, BUG_SCALARS, BugRow, buildTree(), CcRow (+27 more)

### Community 30 - "booleanChartCustomFields.test.ts"
Cohesion: 0.19
Nodes (10): booleanChartSchema, compileChart(), OPERATORS, one(), single(), one(), single(), cf() (+2 more)

### Community 31 - "permissions/index.ts"
Cohesion: 0.09
Nodes (28): M1 — Security and data model, Wave 2 (depends on 3, 5, 7), Wave 3 (depends on 8–13), Wave 4 (depends on 14, 15), Wave 5 (depends on 17), Wave 6 (depends on 16–20), BugVisibilityContext, canSeeBug() (+20 more)

### Community 32 - "workflow.ts"
Cohesion: 0.06
Nodes (26): BugLookups, mapBug(), mapBugTime(), Condition, FIELDS, IGNORED, MappedSeeAlso, SeeAlsoRow (+18 more)

### Community 33 - "recorder.ts"
Cohesion: 0.17
Nodes (14): ContractCase, ContractFixture, loadFixtures(), normalizeVolatile(), typezillaPath(), VOLATILE, VOLATILE_KEYS, ADMIN (+6 more)

### Community 34 - "mail.locale.test.ts"
Cohesion: 0.07
Nodes (30): WorkflowError, bugAfterUpdate, BugAfterUpdateContext, bugBeforeUpdate, BugBeforeUpdateContext, HookHandler, hooks, HookUnregister (+22 more)

### Community 35 - "transform/groups.ts"
Cohesion: 0.12
Nodes (18): CONTROL_VALUES, flattenGroups(), GroupGroupRow, GroupRow, mapBugGroupMap(), mapGroup(), mapGroupName(), UserGroupRow (+10 more)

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
Cohesion: 0.12
Nodes (25): addCustomFieldOption(), assertField(), assertProductsExist(), assertVisibilityControl(), CustomFieldOptionPatch, customFieldOptionPatchSchema, CustomFieldOptionView, CustomFieldPatch (+17 more)

### Community 40 - "scheduler.ts"
Cohesion: 0.14
Nodes (23): Session, getPreferencesForUsers(), buildWhineMail(), claimTick(), MAIL_COLUMNS, nagStaleAssignees(), periodSlot(), releaseTick() (+15 more)

### Community 41 - "src/index.ts"
Cohesion: 0.08
Nodes (15): VERSION, createAttachmentSchema, alias, CreateBugInput, createBugSchema, isoDate, EditCommentInput, editCommentSchema (+7 more)

### Community 42 - "package.json"
Cohesion: 0.12
Nodes (17): devDependencies, typescript@^5.9.3, vitest@^5.0.5, typescript, vitest, name, packageManager, private (+9 more)

### Community 43 - "context.ts"
Cohesion: 0.12
Nodes (21): AttachmentRow, mapAttachment(), convertSavedSearch(), NamedQueryRow, AttachmentInput, writeAttachment(), lookupMap(), MapDb (+13 more)

### Community 44 - "bugRepository.ts"
Cohesion: 0.05
Nodes (39): InvalidReferenceError, assertReferencesExist(), BugListQuery, BugPatch, BugReferences, BugRow, clauseToCondition(), COLUMN_DB_FIELD (+31 more)

### Community 45 - "authRepository.ts"
Cohesion: 0.09
Nodes (49): applyRegistrationPolicy(), Complexity, COMPLEXITY_RULES, configuredComplexity(), loginPasswordNeedsChange(), parseRegexpParam(), sessionCookieSettings(), activateUser() (+41 more)

### Community 46 - "dependencies"
Cohesion: 0.08
Nodes (33): dependencies, bcrypt@^6.0.0, fastify@^5.12.7, @fastify/cookie@^11.1.3, @fastify/multipart@^10.1.5, @fastify/rate-limit@^11.2.1, @fastify/swagger@^9.9.2, @fastify/swagger-ui@^6.1.2 (+25 more)

### Community 47 - "t.ts"
Cohesion: 0.19
Nodes (11): Catalog, catalog, en, localeSchema, UserLocale, mailCatalog, mailEn, mailNo (+3 more)

### Community 48 - "cadence.ts"
Cohesion: 0.21
Nodes (7): isDue(), isoDayOfWeek(), nextDueAfter(), slotOn(), WhineScheduleSpec, daily, load()

### Community 49 - "createUser"
Cohesion: 0.06
Nodes (72): createAttachment(), seedUser(), addToGroup(), createApiKeyFor(), createGroupRow(), createUser(), setControl(), setup() (+64 more)

### Community 50 - "usersAdmin.ts"
Cohesion: 0.20
Nodes (17): getSetting(), getSettingValue(), listSettings(), SELECT, setSettingDefault(), deleteUser(), present(), searchUsers() (+9 more)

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
Cohesion: 0.12
Nodes (17): mapControlValue(), diffVisibility(), GroupControlRow, mapGroupControl(), ClassificationRow, mapClassification(), Named, TaxonomyInput (+9 more)

### Community 56 - "reports/page.tsx"
Cohesion: 0.31
Nodes (6): GROUP_BY_FIELDS, Report, ReportGroup, ReportsPage(), SavedSearch, barWidth()

### Community 57 - "releaseCheck.ts"
Cohesion: 0.29
Nodes (9): CacheConfig, cacheGet(), cacheKey(), cacheSet(), exchange(), pickServer(), fetchText(), lastAttempt (+1 more)

### Community 58 - "server.ts"
Cohesion: 0.24
Nodes (5): StartOptions, startServer(), Running, flushMailQueue, Running

### Community 59 - "seeAlsoRepository.ts"
Cohesion: 0.15
Nodes (34): recordActivity(), createBug(), getProductControls(), addSeeAlsoUrl(), applyCreateSeeAlso(), assertCanEditAll(), BugLock, canEditLocalBug() (+26 more)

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

### Community 64 - "ValidationError"
Cohesion: 0.13
Nodes (13): fastify, FastifyInstance, getAuthProvider(), ldapEnvConfig(), parseRoleMap(), LdapAuthProvider, ValidationError, assertAttachmentSize() (+5 more)

### Community 65 - "compilerOptions"
Cohesion: 0.20
Nodes (9): compilerOptions, esModuleInterop, forceConsistentCasingInFileNames, module, moduleResolution, noEmit, skipLibCheck, strict (+1 more)

### Community 66 - "csv.properties.test.ts"
Cohesion: 0.23
Nodes (6): bugsToCSV(), cell(), RFC-4180, cell, RFC-4180, RFC-4180

### Community 67 - "api.ts"
Cohesion: 0.13
Nodes (15): GET(), GET(), ImpersonationBanner(), metadata, RootLayout(), ProfilePage(), GET(), logoutAction() (+7 more)

### Community 68 - "Typezilla"
Cohesion: 0.22
Nodes (3): Bugzilla 5 Importer, Custom Fields, Typezilla

### Community 69 - "bz52.web"
Cohesion: 0.09
Nodes (22): context, dockerfile, build, environment, image, tmpfs, volumes, build (+14 more)

### Community 70 - "importPrerequisites.test-int.ts"
Cohesion: 0.14
Nodes (12): SEED_PASSWORD, startMysqlOnce(), API_PORT, globalSetup(), Conventions, Environment variables for apps/web, M9 Implementation Brief — Web UI, New packages in apps/web (+4 more)

### Community 71 - "errors.ts"
Cohesion: 0.11
Nodes (26): headerName(), headerValue(), resolveEnvUser(), USER_SELECT, runWithActor(), fastify, FastifyRequest, requireAuth() (+18 more)

### Community 72 - "schemas/customFields.ts"
Cohesion: 0.18
Nodes (11): CUSTOM_FIELD_TYPES, CustomFieldInput, CustomFieldOptionInput, customFieldOptionInputSchema, CustomFieldType, customFieldTypeSchema, fieldValueSchema(), httpUrl (+3 more)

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
Cohesion: 0.17
Nodes (19): claimable(), createEnvTransport(), deliver(), flushMailQueue(), getTransport(), isOn(), MailTransport, readParam() (+11 more)

### Community 77 - "allowBuilds"
Cohesion: 0.29
Nodes (6): allowBuilds, bcrypt, esbuild, prisma, @prisma/engines, packages

### Community 78 - "ConflictError"
Cohesion: 0.17
Nodes (18): ConflictError, mapAliasConflict(), removeCustomFieldOption(), assertVisibilityValue(), BUG_COLUMN, createFieldValue(), deleteFieldValue(), findOrThrow() (+10 more)

### Community 79 - "restRoutes"
Cohesion: 0.09
Nodes (44): ForbiddenError, currentActor(), ActivityChange, activityEntry(), activityValue(), assertAttachmentVisible(), authorizeAttachmentEdit(), deleteAttachment() (+36 more)

### Community 80 - "exports"
Cohesion: 0.18
Nodes (11): exports, ./i18n, ./import/xml, ./params, ./permissions, ./permissions/bugVisibility, ./search, ./seeAlso (+3 more)

### Community 81 - "Typezilla Status"
Cohesion: 0.17
Nodes (11): M1 Parity Fields and Audit Completeness, M2 Bugzilla 5 Importer, M4 Reports and Whining, M5 Voting, Post-v1 Implementation Plan, M4 Outcome Notes, M4 Reports and Whining Brief, M5 Review Follow-ups (+3 more)

### Community 83 - "M1–M8 task index (from `docs/plans/pv3-019-parallel-plan.md`)"
Cohesion: 0.20
Nodes (10): M0 — Specification and harnesses (tasks 1–7), M1–M8 task index (from `docs/plans/pv3-019-parallel-plan.md`), M1 — Security and data model (tasks 8–21), M2 — Admin configuration (tasks 22–44), M3 — Bug features (tasks 45–63), M4 — Search, lists and reports (tasks 64–82), M5 — Mail (tasks 83–94), M6 — API contracts (tasks 95–107) (+2 more)

### Community 84 - "search/report.ts"
Cohesion: 0.32
Nodes (5): FieldDef, GROUP_BY_FIELDS, GROUPABLE_CUSTOM_TYPES, ReportGroup, defs

### Community 85 - "ref_node_path"
Cohesion: 0.10
Nodes (9): root, here, referencedKeys(), SRC_ROOTS, tsFiles(), pages, pages, here (+1 more)

### Community 87 - "mfaLockEnforcement.test-int.ts"
Cohesion: 0.26
Nodes (10): base32Decode(), codeFor(), enrollAndActivate(), lockOutViaWrongTotp(), passwordLoginForMfa(), post(), STEP, T0 (+2 more)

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
Cohesion: 0.11
Nodes (24): CustomFieldInputs(), Activity, BugPage(), Comment, Flag, ProductWithMilestones, inFlightPolicy, productPolicy() (+16 more)

### Community 92 - "shared/tsconfig.json"
Cohesion: 0.50
Nodes (3): extends, include, ../../tsconfig.base.json

### Community 93 - "booleanChart.ts"
Cohesion: 0.18
Nodes (14): BooleanChartGroup, BugWhere, CHART_FIELDS, compileCondition(), compileCustomCondition(), Condition, conditionSchema, customEqualsLeaf() (+6 more)

### Community 94 - "FlagType"
Cohesion: 0.32
Nodes (8): FlagType, Component, Named, Bug, Fragment summary, Owning-task mapping (plan `docs/plans/pv3-019-parallel-plan.md`), Summary, Transport surface notes

### Community 95 - "pv2-018 Task 8 — Extension / REST compatibility recon"
Cohesion: 0.14
Nodes (13): 1.2 `/rest/*` in `apps/server/src/routes/products.ts`, 1.3 Non-`/rest` in `apps/server/src/routes/auth.ts`, 1. Current HTTP surface (authoritative line numbers), 2.1 Error envelope — incompatible code space, 2.3 Field naming — camelCase vs Bugzilla snake_case, 2.5 Login — `/rest/login` does not exist, 2. Cross-cutting shape deltas (the expensive ones), 6. Recommendations (cheap aliases vs intentional deviations) (+5 more)

### Community 96 - "nav/registry.ts"
Cohesion: 0.36
Nodes (6): navItems, loadNavItems(), NavItemModule, navItemsFor(), NavAudience, NavItem

### Community 97 - "ref_mysql2"
Cohesion: 0.08
Nodes (28): FIXTURE_DIR, fixtureDbName(), loadBugzillaFixture(), scratchDbName(), startMysqlOnceForWorker(), BRIEF_TABLES, Fixture, load() (+20 more)

### Community 102 - "recoveryCounter.test-int.ts"
Cohesion: 0.24
Nodes (9): base32Decode(), codeFor(), enrollAndActivate(), passwordLoginForMfa(), post(), STEP, T0, totpAt() (+1 more)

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

### Community 107 - "buildCustomFieldsSchema.test.ts"
Cohesion: 0.20
Nodes (10): buildCustomFieldsSchema(), isClear(), all, create(), due, flag, tags, team (+2 more)

### Community 108 - "bugVisibility.test.ts"
Cohesion: 0.24
Nodes (5): VisibilityControl, CONTROL_VALUES, distinctIds(), groupsAndOutsideUser(), userIdOutsideGroups()

### Community 109 - "2026-11-20 — M0 Wave 1"
Cohesion: 0.07
Nodes (26): 2026-11-20 — M0 Wave 1, Corrections made during orchestrator verification, Delegation outcomes, M1 execution and first gate, M2 implementation and working gate, Next work, Next work, pv3 execution log (+18 more)

### Community 110 - "loginAs"
Cohesion: 0.04
Nodes (49): loginAs(), TestUser, authorOwnsAttachment(), editorAuthoredAttachmentOnOthersBug(), insertAttachment(), spies, login(), restrictedFixture() (+41 more)

### Community 111 - "ldapClient.test.ts"
Cohesion: 0.33
Nodes (12): encodeLength(), enumerated(), ldapMessage(), ldapResult(), octetString(), parseChildren(), parseTlv(), SearchEvent (+4 more)

### Community 112 - "mail.ts"
Cohesion: 0.25
Nodes (5): BuildWhineMailInput, MAIL_ROW_CAP, WhineRow, base, load()

### Community 113 - "authSecurityHardening.test-int.ts"
Cohesion: 0.24
Nodes (9): base32Decode(), codeFor(), enrollAndActivate(), passwordLoginForMfa(), post(), STEP, T0, totpAt() (+1 more)

### Community 114 - "bugmail.ts"
Cohesion: 0.06
Nodes (25): WatchError, runMailBeforeSendHooks(), BugChange, sendBugMail(), BugForRecipients, resolveRecipients(), Viewer, addWatch() (+17 more)

### Community 115 - "voteSearch.test-int.ts"
Cohesion: 0.43
Nodes (4): marker(), setup(), setVotes(), votesSum()

### Community 116 - "importWriters.ts"
Cohesion: 0.19
Nodes (17): bugBatch(), Ctx, importBugs(), importTaxonomy(), importUsers(), newCtx(), warningCodes(), writer() (+9 more)

### Community 117 - "dependencyRepository.ts"
Cohesion: 0.31
Nodes (4): addDependency(), reaches(), removeDependency(), TX

### Community 118 - "importGuard.test.ts"
Cohesion: 0.33
Nodes (5): findForbiddenImports(), IMPORT_DIR, specifiers(), tsFiles(), WORKFLOW_VALIDATORS

### Community 119 - "API contract harness (Bugzilla 5.2 parity)"
Cohesion: 0.33
Nodes (5): API contract harness (Bugzilla 5.2 parity), Fixtures, Layout, Recording fixtures from the live 5.2 reference, Running the replay (offline, deterministic)

### Community 120 - "fieldValues.ts"
Cohesion: 0.38
Nodes (5): EDITABLE_FIELD_NAMES, EditableFieldName, editableFieldNameSchema, FieldValueInput, fieldValueInputSchema

### Community 121 - "workflowRepository.ts"
Cohesion: 0.15
Nodes (17): assertNoStrandedBugs(), findTransition(), getWorkflowDefinition(), pairKey(), saveWorkflowDefinition(), WorkflowDb, DEFAULT_WORKFLOW, ParsedWorkflowDefinition (+9 more)

### Community 122 - "impersonation.test.ts"
Cohesion: 0.25
Nodes (6): ADMIN, adminSession, db, impersonationSession, inject(), TARGET

### Community 123 - "helpers/db.ts"
Cohesion: 0.13
Nodes (19): mysql-memory-server@^1.17.0, bootStandalone(), bootWorkerDb(), defaultDeps, MySQLDB, schemaNameForWorker(), schemaNameFromUrl(), SqlConnection (+11 more)

### Community 124 - "schemas/flag.ts"
Cohesion: 0.43
Nodes (5): CreateFlagTypeInput, createFlagTypeSchema, FlagStatus, flagStatusSchema, setFlagSchema

### Community 125 - "migration22-custom-fields.test-int.ts"
Cohesion: 0.47
Nodes (5): dirs(), migrateAll(), migrateThrough(), MIGRATIONS_DIR, SCRATCH_DB

### Community 126 - "seeAlsoUpdate.test-int.ts"
Cohesion: 0.28
Nodes (3): authHeaders(), getBug(), putBug()

### Community 127 - "siteParams.ts"
Cohesion: 0.21
Nodes (12): DISPLAY_PARAMS, escapeHtml(), fastify, FastifyRequest, isAdmin(), maskEmails(), pathOf(), PUBLIC_PREFIXES (+4 more)

### Community 128 - "ValidationError"
Cohesion: 0.10
Nodes (26): isLocalAccount(), signInDirectoryAccount(), AuthProvider, LDAP_PARAMS, ldapOverrides(), RADIUS_PARAMS, withVerifyClasses(), localAuthProvider (+18 more)

### Community 129 - "M6 — API contracts"
Cohesion: 0.29
Nodes (7): M6 — API contracts, Wave 28 (depends on 94; extends task 2), Wave 29 (depends on 95–99), Wave 30 (depends on 100), Wave 31 (depends on 102, 103), Wave 32 (depends on 104, 105), Wave 33 (depends on 101, 106)

### Community 130 - "Bugzilla 5.2 Parity Matrix — Index"
Cohesion: 0.40
Nodes (5): Assessment progress, Bugzilla 5.2 Parity Matrix — Index, Owning milestone/task explanation, Scope definitions, Status of this index

### Community 131 - "customFieldRoutes.test-int.ts"
Cohesion: 0.50
Nodes (3): mk(), mkSelect(), useValue()

### Community 132 - "run.ts"
Cohesion: 0.12
Nodes (28): PreflightError, DRY_RUN_TABLES, ImportStageError, runImport(), mapCommentTags(), mapFlagTarget(), mapGroupInheritance(), planParameters() (+20 more)

### Community 133 - "shadowDb.ts"
Cohesion: 0.17
Nodes (14): registerInfraEffects(), INFRA_PARAMS, InfraParams, loadInfraParams(), perRequest, readInfraParams(), clients, closeShadowClients() (+6 more)

### Community 134 - "migration27-user-role-stop.test-int.ts"
Cohesion: 0.50
Nodes (4): dirs(), migrateAll(), MIGRATIONS_DIR, SCRATCH_DB

### Community 135 - "M5 — Mail"
Cohesion: 0.33
Nodes (6): M5 — Mail, Wave 23 (depends on 82), Wave 24 (depends on 83–87), Wave 25 (depends on 88), Wave 26 (depends on 89), Wave 27 (depends on 90–93)

### Community 137 - "resolveRecipients"
Cohesion: 0.20
Nodes (9): Context for the executing session, Execution notes for the orchestrating session, The plan, Typezilla Parallel Plan — Full Bugzilla Parity (pv2), Wave 1 (parallel — all red tests + recon; no two tasks touch the same file), Wave 2 (depends on 1 — green for wave-1 behaviors; builders need their red tests to exist), Wave 4 (depends on 3), Wave 5 (depends on 4 and on the task-8 recon report) (+1 more)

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
Cohesion: 0.27
Nodes (13): addFlagExclusion(), addFlagInclusion(), addTarget(), FlagTypePatch, removeFlagExclusion(), removeFlagInclusion(), removeTarget(), TargetList (+5 more)

### Community 146 - "getDatabaseUrl"
Cohesion: 0.50
Nodes (3): prisma@^7.10.1, getDatabaseUrl(), prisma

### Community 147 - "columns.test.ts"
Cohesion: 0.60
Nodes (3): COLUMNS, DEFAULT_COLUMNS, SORTABLE_COLUMNS

### Community 148 - "systemParameterRepository.ts"
Cohesion: 0.10
Nodes (30): writeParameters(), cachedValues, canonicalDefault(), getCachedStoredValues(), getSystemParameterValuesFresh(), invalidateParameterCache(), listSystemParameters(), setSystemParameter() (+22 more)

### Community 149 - "createTaxonomy"
Cohesion: 0.05
Nodes (44): createTaxonomy(), insertBug(), makeBugs(), hiddenBug(), makeBug(), multipart(), upload(), file() (+36 more)

### Community 150 - "importWriters.ts"
Cohesion: 0.15
Nodes (11): fetchFixtureBlob(), FIXTURE_BLOBS, importAttachments(), importThroughBugs(), readSource(), Row, Source, row() (+3 more)

### Community 151 - "setBugCustomValues"
Cohesion: 0.40
Nodes (5): afterValue(), beforeValue(), readValueRows(), setBugCustomValues(), valueRows()

### Community 152 - "quicksearch.ts"
Cohesion: 0.32
Nodes (5): ChartField, FIELDS, isField(), parseQuickSearch(), SearchClause

### Community 153 - "bugs/page.tsx"
Cohesion: 0.50
Nodes (4): BUG_SORTS, BugListPage(), BugRow, toInt()

### Community 154 - "fixtures.ts"
Cohesion: 0.06
Nodes (17): listActivity(), createComponent(), createProduct(), createSessionFor(), createVersion(), Taxonomy, resolvedDuplicate(), setState() (+9 more)

### Community 155 - "pv2-018 Task 23 — Bugzilla REST v1 compatibility layer"
Cohesion: 0.29
Nodes (6): 1. Auth (Bugzilla credential forms), 2. login / logout / valid_login, 3. Bug routes and response shapes, 4. cc / votes adapters, product / user / field, 5. Intentional deviations (documented, not chased), pv2-018 Task 23 — Bugzilla REST v1 compatibility layer

### Community 156 - "Typezilla Parallel Plan — Full Bugzilla 5.2 Parity (pv3)"
Cohesion: 0.06
Nodes (30): M2 — Admin configuration, M3 — Bug features, M4 — Search, lists and reports, M7 — Importer and XML completeness, M8 — Final checks, Risks and mitigations, Rules for every subagent prompt, Scope and acceptance criteria (+22 more)

### Community 157 - "web/src/i18n/index.ts"
Cohesion: 0.70
Nodes (3): FeatureCatalog, loadFeatureCatalogs(), mergeFeatureCatalogs()

### Community 158 - "ref_node_fs"
Cohesion: 0.11
Nodes (14): FeatureRouteModule, featureRoutes(), loadFeatureRouteModules(), fixtureDir, readme, FIXTURE_README, README, compose() (+6 more)

### Community 159 - "schemas/customFields.test.ts"
Cohesion: 0.40
Nodes (4): customFieldInputSchema, customFieldNameSchema, base, opts

### Community 160 - "groups/page.tsx"
Cohesion: 0.15
Nodes (12): config, ControlSelect(), GroupControl, GroupControlsPage(), BugRow, RunSavedSearchPage(), BugRow, SearchPage() (+4 more)

### Community 162 - "votes.test.ts"
Cohesion: 0.43
Nodes (5): createProductSchema, GROUP_CONTROLS, groupControlSchema, productGroupControlSchema, votePolicySchema

### Community 170 - "booleanChart.properties.test.ts"
Cohesion: 0.40
Nodes (4): chart, condition, field, operator

## Knowledge Gaps
- **52 isolated node(s):** `RFC-6238`, `RFC-6238`, `RFC-6238`, `RFC-6238`, `RFC-6238` (+47 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 1219 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **12 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `prisma` connect `ref_vitest` to `ValidationError`, `ref_vitest`, `cli.ts`, `customFieldRoutes.test-int.ts`, `run.ts`, `shadowDb.ts`, `NotFoundError`, `bugExportRepository.ts`, `compat.ts`, `customFieldsParity.test-int.ts`, `ldapClient.ts`, `rest.ts`, `fidelity.test-int.ts`, `flagTypeAdmin.test-int.ts`, `bugGroupsDerivedRead.test-int.ts`, `transport.ts`, `mfaRepository.ts`, `systemParameterRepository.ts`, `importRun.ts`, `importWriters.ts`, `voteRepository.ts`, `errorEnvelope.ts`, `requireAdmin`, `fixtures.ts`, `createTaxonomy`, `services.test-int.ts`, `mail.locale.test.ts`, `ValidationError`, `scheduler.ts`, `context.ts`, `bugRepository.ts`, `authRepository.ts`, `createUser`, `usersAdmin.ts`, `seeAlsoRepository.ts`, `ValidationError`, `importPrerequisites.test-int.ts`, `errors.ts`, `transport.ts`, `ConflictError`, `restRoutes`, `customFieldWrite.test-int.ts`, `mfaLockEnforcement.test-int.ts`, `ref_mysql2`, `recoveryCounter.test-int.ts`, `loginAs`, `authSecurityHardening.test-int.ts`, `bugmail.ts`, `voteSearch.test-int.ts`, `importWriters.ts`, `dependencyRepository.ts`, `workflowRepository.ts`, `seeAlsoUpdate.test-int.ts`, `siteParams.ts`?**
  _High betweenness centrality (0.079) - this node is a cross-community bridge._
- **Are the 10 inferred relationships involving `insertBug()` (e.g. with `makeBug()` and `makeBug()`) actually correct?**
  _`insertBug()` has 10 INFERRED edges - model-reasoned connections that need verification._
- **What connects `RFC-6238`, `RFC-6238`, `RFC-6238` to the rest of the system?**
  _52 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `ref_vitest` be split into smaller, more focused modules?**
  _Cohesion score 0.0753045404208195 - nodes in this community are weakly interconnected._
- **Why does `canSeeBug()` connect `permissions/index.ts` to `run.ts`, `bugExportRepository.ts`, `bugVisibility.test.ts`, `M1–M8 task index (from `docs/plans/pv3-019-parallel-plan.md`)`, `Typezilla Parallel Plan — Full Bugzilla 5.2 Parity (pv3)`?**
  _High betweenness centrality (0.035) - this node is a cross-community bridge._
- **Should `web/package.json` be split into smaller, more focused modules?**
  _Cohesion score 0.09846153846153846 - nodes in this community are weakly interconnected._
- **Why does `Bugzilla 5.2 Database Table Inventory` connect `run.ts` to `transform/groups.ts`, `bugzilla-5.2-matrix.md`, `flags.ts`, `writers/taxonomy.ts`, `permissions/index.ts`?**
  _High betweenness centrality (0.026) - this node is a cross-community bridge._