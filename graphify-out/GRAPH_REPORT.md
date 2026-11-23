# Graph Report - typezilla  (2026-11-23)

## Corpus Check
- 612 files · ~398,423 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 12 file(s) not represented in the graph (top: (none) 6, .example 2, .toml 1)

## Summary
- 3485 nodes · 10197 edges · 159 communities (146 shown, 13 thin omitted)
- Extraction: 97% EXTRACTED · 3% INFERRED · 0% AMBIGUOUS · INFERRED: 280 edges (avg confidence: 0.9)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `83319f6b`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- app.ts
- web/package.json
- cli.ts
- Typezilla Rebuild Plan
- compat.ts
- NotFoundError
- getSentMails
- systemParameterRepository.ts
- ldapClient.ts
- firstParam
- mysql
- rest.ts
- ref_vitest
- ReportBuilder
- bugs.ts
- actions.ts
- savedSearchRepository.ts
- customFieldWrite.test-int.ts
- transport.ts
- mfaRepository.ts
- ldap.ts
- migration29-user-locale.test-int.ts
- bugExportRepository.ts
- product.ts
- schemas/auth.ts
- MysqlSourceReader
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
- customFieldRepository.ts
- scheduler.ts
- src/index.ts
- package.json
- m1Attachments.test.ts
- bugRepository.ts
- authRepository.ts
- dependencies
- t.ts
- cadence.ts
- createUser
- recoveryAfterFailures.test-int.ts
- M6 Search and Bug Lists Brief
- Bugzilla 5.2 WebService Method Inventory (M0 task 1c)
- InMemoryImportMap
- M2 Importer Implementation Brief
- foldEmail
- reports/page.tsx
- schemas/bug.ts
- server.ts
- seeAlso/index.ts
- directoryAccount.ts
- compilerOptions
- Typezilla Status
- Bugzilla 5.2 Parameter Inventory (Reference Only)
- whineRepository.ts
- compilerOptions
- csv.properties.test.ts
- api.ts
- Typezilla
- bz52.web
- importPrerequisites.test-int.ts
- zod
- schemas/customFields.ts
- 2026-11-20 — M0 Wave 1
- Custom Field EAV Storage
- install.sh
- transport.ts
- allowBuilds
- bugmailVisibility.test.ts
- attachmentRepository.ts
- exports
- Typezilla Status
- BugVote Model
- M1–M8 task index (from `docs/plans/pv3-019-parallel-plan.md`)
- search/report.ts
- privateOnlyBugmail.test.ts
- AGENTS.md
- seeAlsoRepository.ts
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
- mfaPersistence.test-int.ts
- shared/package.json
- envAuth.ts
- openapi.test-int.ts
- M7 Notifications Brief
- buildCustomFieldsSchema.test.ts
- bugGroup.test-int.ts
- importPrivateActivity.test-int.ts
- loginAs
- ldapClient.test.ts
- mail.ts
- authSecurityHardening.test-int.ts
- ValidationError
- writers/taxonomy.ts
- importWriters.ts
- enabled.test.ts
- ref_node_fs
- API contract harness (Bugzilla 5.2 parity)
- fieldValues.ts
- workflowRepository.ts
- importWritersAttachments.test-int.ts
- helpers/db.ts
- schemas/flag.ts
- releaseCheck.ts
- seeAlsoUpdate.test-int.ts
- siteParams.ts
- paramAuth.ts
- M6 — API contracts
- Bugzilla 5.2 Parity Matrix — Index
- recoveryCounter.test-int.ts
- run.ts
- cli.test.ts
- adminUsers.test.ts
- impersonation.test.ts
- feature.ts
- whines/page.tsx
- Importer fidelity harness (M0 task 3)
- infra/params.ts
- fidelity.test-int.ts
- bugzilla-5.2-matrix.md
- noDefaultExport.ts
- noItems.ts
- flagRepository.ts
- whines.ts
- migration30-whine-claim.test-int.ts
- importMapMigration.test-int.ts
- shadowDb.ts
- createUser
- migration25-voting.test-int.ts
- migration27-user-role-stop.test-int.ts
- quicksearch.ts
- Typezilla Parallel Plan — Full Bugzilla Parity (pv2)
- params/registry.test.ts
- Typezilla Parallel Plan — Full Bugzilla 5.2 Parity (pv3)
- ref_node_fs
- search/page.tsx
- booleanChart.properties.test.ts

## God Nodes (most connected - your core abstractions)
1. `prisma` - 180 edges
2. `createUser()` - 163 edges
3. `createTaxonomy()` - 150 edges
4. `insertBug()` - 129 edges
5. `NotFoundError` - 118 edges
6. `ValidationError` - 107 edges
7. `createGroupRow()` - 104 edges
8. `buildApp()` - 100 edges
9. `addToGroup()` - 89 edges
10. `restRoutes()` - 81 edges

## Surprising Connections (you probably didn't know these)
- `Recon already done (paste into task prompts where noted)` --references--> `Session`  [INFERRED]
  docs/plans/pv2-018-parallel-plan.md → apps/server/src/auth/paramAuth.ts
- `Remaining review follow-ups` --references--> `BugChildTable`  [INFERRED]
  docs/plans/pv3-019-execution.md → apps/server/src/sanity/queries.ts
- `Remaining review follow-ups` --references--> `BugIdColumn`  [INFERRED]
  docs/plans/pv3-019-execution.md → apps/server/src/sanity/queries.ts
- `Playwright e2e tests (`apps/web/e2e/`)` --references--> `runSeed()`  [INFERRED]
  docs/plans/v1-010-m9-brief.md → apps/server/src/db/seed.ts
- `Wave 1 (parallel)` --references--> `validateTransition()`  [INFERRED]
  docs/plans/pv3-019-parallel-plan.md → packages/shared/src/workflow/index.ts

## Import Cycles
- 2-file cycle: `apps/server/src/repositories/bugRepository.ts -> apps/server/src/repositories/timeTrackingRepository.ts -> apps/server/src/repositories/bugRepository.ts`
- 2-file cycle: `packages/shared/src/permissions/bugVisibility.ts -> packages/shared/src/permissions/index.ts -> packages/shared/src/permissions/bugVisibility.ts`
- 3-file cycle: `apps/server/src/repositories/bugRepository.ts -> apps/server/src/repositories/timeTrackingRepository.ts -> apps/server/src/repositories/savedSearchRepository.ts -> apps/server/src/repositories/bugRepository.ts`
- 3-file cycle: `apps/server/src/repositories/bugRepository.ts -> apps/server/src/repositories/timeTrackingRepository.ts -> apps/server/src/repositories/reportRepository.ts -> apps/server/src/repositories/bugRepository.ts`
- 4-file cycle: `apps/server/src/repositories/bugRepository.ts -> apps/server/src/repositories/timeTrackingRepository.ts -> apps/server/src/repositories/reportRepository.ts -> apps/server/src/repositories/savedSearchRepository.ts -> apps/server/src/repositories/bugRepository.ts`

## Hyperedges (group relationships)
- **Post-v1 milestone sequence M1-M5** — docs_plans_pv1_011_post_v1_brief_m1_parity_fields, docs_plans_pv1_011_post_v1_brief_m2_importer, docs_plans_pv1_011_post_v1_brief_m3_custom_fields, docs_plans_pv1_011_post_v1_brief_m4_reports_whining, docs_plans_pv1_011_post_v1_brief_m5_voting [EXTRACTED 1.00]
- **v1 rebuild milestone briefs implementing the rebuild plan** — docs_plans_v1_001_typezilla_rebuild_rebuild_plan, docs_plans_v1_002_m0_m1_brief_m0_m1_brief, docs_plans_v1_003_m2_brief_identity_sessions, docs_plans_v1_004_m3_brief_permission_engine_brief, docs_plans_v1_005_m4_brief_bug_lifecycle_brief, docs_plans_v1_006_m5_brief_attachments_flags_brief, docs_plans_v1_007_m6_brief_search_brief, docs_plans_v1_008_m7_brief_notifications_brief, docs_plans_v1_009_m8_brief_rest_hardening_brief [EXTRACTED 1.00]
- **Whining feature stack: scheduler, at-most-once sends, user-facing docs** — readme_whining, docs_plans_pv1_014_m4_brief_whine_scheduler, docs_plans_pv1_014_m4_brief_at_most_once_sends [INFERRED 0.85]

## Communities (159 total, 13 thin omitted)

### Community 0 - "app.ts"
Cohesion: 0.07
Nodes (26): buildApp(), firstHeader(), loggerConfig(), normalize(), resolveClientIp(), post(), registerAndActivate(), creds (+18 more)

### Community 1 - "web/package.json"
Cohesion: 0.10
Nodes (25): dependencies, next@^16.4.6, react@^19.3.1, react-dom@^19.3.1, @typezilla/shared@workspace:*, devDependencies, mysql2@^3.24.6, @playwright/test@^1.64.1 (+17 more)

### Community 2 - "cli.ts"
Cohesion: 0.06
Nodes (30): CliDeps, defaultSource(), errorText(), issueLines(), Out, printReport(), runCli(), Source (+22 more)

### Community 3 - "Typezilla Rebuild Plan"
Cohesion: 0.09
Nodes (18): Permission Engine Design, Typezilla Rebuild Plan, Monorepo Layout, Test Strategy, Bug Workflow State Machine, M2 Identity and Sessions Brief, Permission Property Invariants, M3 Permission Engine Brief (+10 more)

### Community 4 - "compat.ts"
Cohesion: 0.07
Nodes (70): getAttachment(), listAttachments(), logout(), addCc(), listCc(), removeCc(), getBug(), keywordNames() (+62 more)

### Community 5 - "NotFoundError"
Cohesion: 0.08
Nodes (55): ConflictError, NotFoundError, mapAliasConflict(), createClassification(), deleteClassification(), listClassifications(), updateClassification(), assertComponent() (+47 more)

### Community 6 - "getSentMails"
Cohesion: 0.06
Nodes (30): clearSentMails(), getSentMails(), setSystemParameter(), changeEmail(), post(), T0, changeEmail(), failLogins() (+22 more)

### Community 7 - "systemParameterRepository.ts"
Cohesion: 0.04
Nodes (69): runMailBeforeSendHooks(), errorEnvelope(), HttpError, registerErrorEnvelope(), showsDebug(), toStatus(), BugChange, sendBugMail() (+61 more)

### Community 8 - "ldapClient.ts"
Cohesion: 0.15
Nodes (19): bind(), boundConnections, cacheKey(), Connection, encodeLength(), enumerated(), integer(), ldapMessage() (+11 more)

### Community 9 - "firstParam"
Cohesion: 0.14
Nodes (39): ActivatePage(), Classification, ClassificationsPage(), CustomFieldsPage(), Named, FlagTypesPage(), Keyword, KeywordsPage() (+31 more)

### Community 10 - "mysql"
Cohesion: 0.05
Nodes (37): context, dockerfile, mailpit, mysql, DATABASE_URL, HOST, MYSQL_DATABASE, MYSQL_PASSWORD (+29 more)

### Community 11 - "rest.ts"
Cohesion: 0.04
Nodes (42): WatchError, listFieldValues(), listKeywords(), addWatch(), getWatchers(), getWatching(), removeWatch(), addCommentBody (+34 more)

### Community 12 - "ref_vitest"
Cohesion: 0.05
Nodes (36): adapter, CORE_GROUPS, ensureCoreGroups(), primary, prisma, runSeed(), getPreferences(), setPreference() (+28 more)

### Community 13 - "ReportBuilder"
Cohesion: 0.06
Nodes (23): EntityCounts, ImportReport, ImportWarning, ReportBuilder, loadParamsTransform(), loadValuesTransform(), loadValuesWriter(), statusRows (+15 more)

### Community 14 - "bugs.ts"
Cohesion: 0.08
Nodes (26): ACTIVITY_FIELD_NAMES, ActivityLookups, ActivityRow, EMAIL_FIELDS, mapActivity(), BugRow, attachIdFromExtraData(), CommentRow (+18 more)

### Community 15 - "actions.ts"
Cohesion: 0.12
Nodes (52): addCcAction(), addCommentAction(), addDependencyAction(), adminCrud(), adoptSessionCookie(), controlField(), createBugAction(), createClassificationAction() (+44 more)

### Community 16 - "savedSearchRepository.ts"
Cohesion: 0.05
Nodes (35): createSavedSearch(), listSavedSearches(), createWhine(), assignBugToGroup(), createBugGroupRow(), restrictedPairFixture(), seedDueWhineOn(), authed() (+27 more)

### Community 17 - "customFieldWrite.test-int.ts"
Cohesion: 0.21
Nodes (9): createCustomField(), mkFields(), mkFields(), cfActivity(), mkBool(), mkDate(), mkMulti(), mkSelect() (+1 more)

### Community 18 - "transport.ts"
Cohesion: 0.14
Nodes (21): ascending(), bugIdsWhere(), runSanityChecks(), SanityProblem, BUG_CHILD_TABLES, BugChildTable, BugIdColumn, deleteOrphanedRows() (+13 more)

### Community 19 - "mfaRepository.ts"
Cohesion: 0.12
Nodes (36): base32Decode(), base32Encode(), generateTotpSecret(), otpauthUrl(), totpAt(), RFC-6238, verifyTotp(), verifyTotpStep() (+28 more)

### Community 20 - "ldap.ts"
Cohesion: 0.12
Nodes (19): filterAttributes(), LdapFilter, matchesFilter(), parseLdapFilter(), parseOne(), unescapeValue(), values(), attribute() (+11 more)

### Community 21 - "migration29-user-locale.test-int.ts"
Cohesion: 0.40
Nodes (5): dirs(), migrateAll(), MIGRATIONS_DIR, SCHEMA_FILE, SCRATCH_DB

### Community 22 - "bugExportRepository.ts"
Cohesion: 0.09
Nodes (32): resolveUser(), resolveApiKeyUser(), ActivityRow, AttachmentRow, CommentRow, findBug(), isInsider(), loadBugExport() (+24 more)

### Community 23 - "product.ts"
Cohesion: 0.18
Nodes (12): createProductSchema, GROUP_CONTROLS, groupControlSchema, productGroupControlSchema, votePolicySchema, BugVoteCount, castVoteSchema, INT32_MAX (+4 more)

### Community 24 - "schemas/auth.ts"
Cohesion: 0.17
Nodes (13): activateSchema, createApiKeySchema, emailChangeSchema, forgotPasswordSchema, LoginInput, loginSchema, passwordPolicy(), RegisterInput (+5 more)

### Community 25 - "MysqlSourceReader"
Cohesion: 0.12
Nodes (14): SourceCharset, isCfName(), OPTIONAL_SOURCE_COLUMNS, OPTIONAL_SOURCE_TABLES, SELECT_ALTERNATES, SOURCE_COLUMNS, SOURCE_KEYS, MysqlSourceReader (+6 more)

### Community 26 - "importRun.ts"
Cohesion: 0.12
Nodes (21): failingSource(), fakeSource(), FakeSourceOptions, fullColumns(), Row, SchemaColumn, FROZEN, importOptions() (+13 more)

### Community 27 - "writers/customFields.ts"
Cohesion: 0.09
Nodes (26): CustomFieldType, inferType(), isBoolean(), isDate(), mapFieldType(), MappedFieldType, MergedOption, mergeOptions() (+18 more)

### Community 28 - "services.test-int.ts"
Cohesion: 0.12
Nodes (5): resolveWorkerId(), ENV_VARS, PARAMS, radiusAccept(), startRadiusServer()

### Community 29 - "xml.ts"
Cohesion: 0.09
Nodes (37): ATTACHMENT_CONTAINERS, ATTACHMENT_SCALARS, AttachmentRow, BUG_CONTAINERS, BUG_SCALARS, BugRow, buildTree(), CcRow (+29 more)

### Community 30 - "booleanChartCustomFields.test.ts"
Cohesion: 0.19
Nodes (10): booleanChartSchema, compileChart(), OPERATORS, one(), single(), one(), single(), cf() (+2 more)

### Community 31 - "permissions/index.ts"
Cohesion: 0.06
Nodes (36): M1 — Security and data model, M8 — Final checks, Wave 2 (depends on 3, 5, 7), Wave 37 (depends on 112), Wave 38 (depends on 113–116), Wave 3 (depends on 8–13), Wave 4 (depends on 14, 15), Wave 5 (depends on 17) (+28 more)

### Community 32 - "workflow.ts"
Cohesion: 0.07
Nodes (23): BugLookups, mapBug(), mapBugTime(), MappedSeeAlso, SeeAlsoRow, KNOWN_RESOLUTIONS, KNOWN_STATUSES, mapResolution() (+15 more)

### Community 33 - "recorder.ts"
Cohesion: 0.17
Nodes (14): ContractCase, ContractFixture, loadFixtures(), normalizeVolatile(), typezillaPath(), VOLATILE, VOLATILE_KEYS, ADMIN (+6 more)

### Community 34 - "mail.locale.test.ts"
Cohesion: 0.09
Nodes (18): bugAfterUpdate, BugAfterUpdateContext, bugBeforeUpdate, BugBeforeUpdateContext, HookHandler, hooks, HookUnregister, HookVetoError (+10 more)

### Community 35 - "transform/groups.ts"
Cohesion: 0.23
Nodes (11): CONTROL_VALUES, flattenGroups(), GroupGroupRow, GroupRow, mapGroup(), mapGroupName(), UserGroupRow, ProfileRow (+3 more)

### Community 36 - "e2e/helpers.ts"
Cohesion: 0.20
Nodes (9): ADMIN, API, loginAs(), PASSWORD, USER, bugIds, db(), seedTimes() (+1 more)

### Community 37 - "steps"
Cohesion: 0.15
Nodes (16): runs-on, steps, jobs, e2e, test, name, on, pull_request (+8 more)

### Community 38 - "devDependencies"
Cohesion: 0.22
Nodes (9): devDependencies, @types/bcrypt@^6.0.0, @types/nodemailer@^8.0.2, typescript@^5.9.3, vitest@^5.0.5, typescript, vitest, @types/bcrypt (+1 more)

### Community 39 - "customFieldRepository.ts"
Cohesion: 0.13
Nodes (19): afterValue(), beforeValue(), CustomFieldOptionPatch, customFieldOptionPatchSchema, CustomFieldOptionView, CustomFieldPatch, customFieldPatchSchema, CustomValueChange (+11 more)

### Community 40 - "scheduler.ts"
Cohesion: 0.17
Nodes (20): getPreferencesForUsers(), buildWhineMail(), claimTick(), MAIL_COLUMNS, nagStaleAssignees(), periodSlot(), releaseTick(), runDueWhines() (+12 more)

### Community 41 - "src/index.ts"
Cohesion: 0.07
Nodes (17): VERSION, createAttachmentSchema, EditCommentInput, editCommentSchema, ListCommentsQuery, listCommentsQuerySchema, addMemberSchema, createGroupSchema (+9 more)

### Community 42 - "package.json"
Cohesion: 0.12
Nodes (17): devDependencies, typescript@^5.9.3, vitest@^5.0.5, typescript, vitest, name, packageManager, private (+9 more)

### Community 43 - "m1Attachments.test.ts"
Cohesion: 0.21
Nodes (8): AttachmentRow, mapAttachment(), AttachmentInput, writeAttachment(), harness(), lookups, lookups, row

### Community 44 - "bugRepository.ts"
Cohesion: 0.04
Nodes (62): ForbiddenError, InvalidReferenceError, WorkflowError, assertChangeParams(), assertGroupChangeAllowed(), assertMilestoneInProduct(), assertOk(), assertReferencesExist() (+54 more)

### Community 45 - "authRepository.ts"
Cohesion: 0.11
Nodes (43): applyRegistrationPolicy(), Complexity, COMPLEXITY_RULES, configuredComplexity(), loginPasswordNeedsChange(), parseRegexpParam(), sessionCookieSettings(), ldapOverrides() (+35 more)

### Community 46 - "dependencies"
Cohesion: 0.08
Nodes (36): dependencies, bcrypt@^6.0.0, fastify@^5.12.7, @fastify/cookie@^11.1.3, @fastify/multipart@^10.1.5, @fastify/rate-limit@^11.2.1, @fastify/swagger@^9.9.2, @fastify/swagger-ui@^6.1.2 (+28 more)

### Community 47 - "t.ts"
Cohesion: 0.10
Nodes (17): fromAcceptLanguage(), resolveLocale(), here, tsFilesUnderApp(), Catalog, catalog, en, Locale (+9 more)

### Community 48 - "cadence.ts"
Cohesion: 0.27
Nodes (7): isDue(), isoDayOfWeek(), nextDueAfter(), slotOn(), WhineScheduleSpec, daily, load()

### Community 49 - "createUser"
Cohesion: 0.05
Nodes (28): FIXTURES_DIR, SeedContext, SEEDS, seedUser(), createApiKeyFor(), createUser(), authed(), authHeaders() (+20 more)

### Community 50 - "recoveryAfterFailures.test-int.ts"
Cohesion: 0.26
Nodes (10): base32Decode(), codeFor(), enrollAndActivate(), fourWrongTotp(), passwordLoginForMfa(), post(), STEP, T0 (+2 more)

### Community 51 - "M6 Search and Bug Lists Brief"
Cohesion: 0.15
Nodes (9): Whine Scheduler, Boolean Chart Query Builder, CSV Export Function, Quicksearch Parser, Saved Searches, M6 Search and Bug Lists Brief, CSV Export, Grouped-Count Reports (+1 more)

### Community 52 - "Bugzilla 5.2 WebService Method Inventory (M0 task 1c)"
Cohesion: 0.15
Nodes (13): Bugzilla 5.2 WebService Method Inventory (M0 task 1c), Bugzilla::WebService::Bug, Bugzilla::WebService::BugUserLastVisit, Bugzilla::WebService::Bugzilla, Bugzilla::WebService::Classification, Bugzilla::WebService::Component, Bugzilla::WebService::FlagType, Bugzilla::WebService::Group (+5 more)

### Community 54 - "M2 Importer Implementation Brief"
Cohesion: 0.18
Nodes (9): Bugzilla 5 Test Fixture, Golden Import Snapshot, ImportMap Id Mapping, Import Report, M2 Importer Implementation Brief, M2 Outcome Notes, Import Preflight Checks, Source Charset Modes (+1 more)

### Community 55 - "foldEmail"
Cohesion: 0.10
Nodes (28): foldEmail(), FlagRow, FlagTargetRow, FlagTypeRow, mapFlag(), mapFlagType(), Condition, convertSavedSearch() (+20 more)

### Community 56 - "reports/page.tsx"
Cohesion: 0.27
Nodes (7): GROUP_BY_FIELDS, Report, ReportGroup, SavedSearch, TimeReport, TimeReportGroup, barWidth()

### Community 57 - "schemas/bug.ts"
Cohesion: 0.15
Nodes (7): alias, CreateBugInput, createBugSchema, isoDate, timeInputSchema, validPayload, base

### Community 58 - "server.ts"
Cohesion: 0.22
Nodes (4): StartOptions, Running, flushMailQueue, Running

### Community 59 - "seeAlso/index.ts"
Cohesion: 0.22
Nodes (12): classifyTracker(), invalid(), isSeeAlsoUrl(), NormalizedSeeAlsoUrl, normalizeSeeAlsoUrl(), positiveInt(), seeAlsoMutationBodySchema, seeAlsoReplacementSchema (+4 more)

### Community 60 - "directoryAccount.ts"
Cohesion: 0.15
Nodes (18): INVALID_CREDENTIALS, isLocalAccount(), signInDirectoryAccount(), authenticateRadius(), loginInput, RadiusConfig, attribute(), hidePassword() (+10 more)

### Community 61 - "compilerOptions"
Cohesion: 0.18
Nodes (10): compilerOptions, allowJs, incremental, jsx, moduleResolution, plugins, exclude, extends (+2 more)

### Community 62 - "Typezilla Status"
Cohesion: 0.29
Nodes (4): Ops 015 Harness and Hygiene, Phase 5 Cost Results, Parallel Integration Suite, Per-worker Database Schemas

### Community 63 - "Bugzilla 5.2 Parameter Inventory (Reference Only)"
Cohesion: 0.11
Nodes (19): Bugzilla 5.2 Parameter Inventory (Reference Only), Counts, Panel: Admin (`Bugzilla/Config/Admin.pm`, sortkey 200) — 4 parameters, Panel: Advanced (`Bugzilla/Config/Advanced.pm`, sortkey 1700) — 4 parameters, Panel: Attachment (`Bugzilla/Config/Attachment.pm`, sortkey 400) — 5 parameters, Panel: Auth (`Bugzilla/Config/Auth.pm`, sortkey 300) — 14 parameters, Panel: BugChange (`Bugzilla/Config/BugChange.pm`, sortkey 500) — 7 parameters, Panel: BugFields (`Bugzilla/Config/BugFields.pm`, sortkey 600) — 10 parameters (+11 more)

### Community 64 - "whineRepository.ts"
Cohesion: 0.14
Nodes (23): getSetting(), getSettingValue(), listSettings(), SELECT, setSettingDefault(), deleteUser(), present(), searchUsers() (+15 more)

### Community 65 - "compilerOptions"
Cohesion: 0.20
Nodes (9): compilerOptions, esModuleInterop, forceConsistentCasingInFileNames, module, moduleResolution, noEmit, skipLibCheck, strict (+1 more)

### Community 66 - "csv.properties.test.ts"
Cohesion: 0.23
Nodes (6): bugsToCSV(), cell(), RFC-4180, cell, RFC-4180, RFC-4180

### Community 67 - "api.ts"
Cohesion: 0.11
Nodes (16): config, GET(), GET(), ImpersonationBanner(), metadata, RootLayout(), ProfilePage(), GET() (+8 more)

### Community 68 - "Typezilla"
Cohesion: 0.22
Nodes (3): Bugzilla 5 Importer, Custom Fields, Typezilla

### Community 69 - "bz52.web"
Cohesion: 0.09
Nodes (22): context, dockerfile, build, environment, image, tmpfs, volumes, build (+14 more)

### Community 70 - "importPrerequisites.test-int.ts"
Cohesion: 0.14
Nodes (12): SEED_PASSWORD, startMysqlOnce(), API_PORT, globalSetup(), Conventions, Environment variables for apps/web, M9 Implementation Brief — Web UI, New packages in apps/web (+4 more)

### Community 71 - "zod"
Cohesion: 0.07
Nodes (46): runWithActor(), fastify, FastifyRequest, requireAuth(), deleteBug(), addMember(), assertNoInheritanceCycle(), createGroup() (+38 more)

### Community 72 - "schemas/customFields.ts"
Cohesion: 0.13
Nodes (15): CUSTOM_FIELD_TYPES, CustomFieldInput, customFieldInputSchema, customFieldNameSchema, CustomFieldOptionInput, customFieldOptionInputSchema, CustomFieldType, customFieldTypeSchema (+7 more)

### Community 73 - "2026-11-20 — M0 Wave 1"
Cohesion: 0.22
Nodes (8): 2026-11-20 — M0 Wave 1, M1 execution and first gate, M2 implementation and working gate, Next work, Next work, pv3 execution log, Reference environment, Verification

### Community 74 - "Custom Field EAV Storage"
Cohesion: 0.29
Nodes (5): M3 Custom Fields, Runtime Zod Schema Builder, Custom Field EAV Storage, M3 Custom Fields Implementation Brief, M3 Outcome Notes

### Community 75 - "install.sh"
Cohesion: 0.52
Nodes (6): die(), info(), prompt(), install.sh script, success(), warn()

### Community 76 - "transport.ts"
Cohesion: 0.22
Nodes (16): claimable(), createEnvTransport(), deliver(), flushMailQueue(), getTransport(), isOn(), MailTransport, readParam() (+8 more)

### Community 77 - "allowBuilds"
Cohesion: 0.29
Nodes (6): allowBuilds, bcrypt, esbuild, prisma, @prisma/engines, packages

### Community 79 - "attachmentRepository.ts"
Cohesion: 0.26
Nodes (15): assertAttachmentVisible(), authorizeAttachmentEdit(), deleteAttachment(), FIELD_NAMES, isAdminMember(), markObsolete(), setObsolete(), unmarkObsolete() (+7 more)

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
Cohesion: 0.29
Nodes (7): FieldDef, GROUP_BY_FIELDS, GROUPABLE_CUSTOM_TYPES, groupRows(), ReportGroup, validateGroupBy(), defs

### Community 87 - "seeAlsoRepository.ts"
Cohesion: 0.17
Nodes (28): ActorContext, currentActor(), storage, ActivityChange, activityEntry(), activityValue(), recordActivity(), createBug() (+20 more)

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
Cohesion: 0.13
Nodes (24): CustomFieldInputs(), Activity, BugPage(), Comment, Flag, ProductWithMilestones, BugTimes, isTimeMember() (+16 more)

### Community 92 - "shared/tsconfig.json"
Cohesion: 0.50
Nodes (3): extends, include, ../../tsconfig.base.json

### Community 93 - "booleanChart.ts"
Cohesion: 0.17
Nodes (15): BooleanChartGroup, BugWhere, CHART_FIELDS, compileCondition(), compileCustomCondition(), conditionSchema, customEqualsLeaf(), customRangeLeaf() (+7 more)

### Community 94 - "FlagType"
Cohesion: 0.32
Nodes (8): FlagType, Component, Named, Bug, Fragment summary, Owning-task mapping (plan `docs/plans/pv3-019-parallel-plan.md`), Summary, Transport surface notes

### Community 95 - "pv2-018 Task 8 — Extension / REST compatibility recon"
Cohesion: 0.14
Nodes (13): 1.2 `/rest/*` in `apps/server/src/routes/products.ts`, 1.3 Non-`/rest` in `apps/server/src/routes/auth.ts`, 1. Current HTTP surface (authoritative line numbers), 2.2 List envelope — `{data,total,limit,offset}` vs `{bugs:[...]}`, 2.3 Field naming — camelCase vs Bugzilla snake_case, 2.5 Login — `/rest/login` does not exist, 2. Cross-cutting shape deltas (the expensive ones), 6. Recommendations (cheap aliases vs intentional deviations) (+5 more)

### Community 96 - "nav/registry.ts"
Cohesion: 0.36
Nodes (6): navItems, loadNavItems(), NavItemModule, navItemsFor(), NavAudience, NavItem

### Community 97 - "ref_mysql2"
Cohesion: 0.12
Nodes (15): dirs(), migrateAll(), migrateThrough(), MIGRATIONS_DIR, SCRATCH_DB, dirs(), migrateAll(), MIGRATIONS_DIR (+7 more)

### Community 102 - "mfaPersistence.test-int.ts"
Cohesion: 0.24
Nodes (9): base32Decode(), codeFor(), enrollAndActivate(), passwordLoginForMfa(), post(), STEP, T0, totpAt() (+1 more)

### Community 103 - "shared/package.json"
Cohesion: 0.19
Nodes (12): dependencies, zod@^4.6.7, devDependencies, fast-check@^4.10.2, @types/node@^26.6.6, typescript@^5.9.3, name, private (+4 more)

### Community 104 - "envAuth.ts"
Cohesion: 0.47
Nodes (5): headerName(), headerValue(), resolveEnvUser(), USER_SELECT, AUTH_PROVIDER_ENV

### Community 105 - "openapi.test-int.ts"
Cohesion: 0.33
Nodes (4): @apidevtools/swagger-parser@^13.1.0, collectEnumValues(), EXPECTED, @apidevtools/swagger-parser

### Community 106 - "M7 Notifications Brief"
Cohesion: 0.50
Nodes (3): Bugmail Composer, Email Preferences, M7 Notifications Brief

### Community 107 - "buildCustomFieldsSchema.test.ts"
Cohesion: 0.20
Nodes (10): buildCustomFieldsSchema(), isClear(), all, create(), due, flag, tags, team (+2 more)

### Community 108 - "bugGroup.test-int.ts"
Cohesion: 0.09
Nodes (17): TestUser, base32Decode(), codeFor(), enrollAndActivate(), lockOutViaWrongTotp(), passwordLoginForMfa(), post(), STEP (+9 more)

### Community 109 - "importPrivateActivity.test-int.ts"
Cohesion: 0.14
Nodes (8): fixtureSql(), runFixtureImport(), readSource(), Fixture, Fixture, Fixture, importedFixture(), fullImport()

### Community 110 - "loginAs"
Cohesion: 0.07
Nodes (29): loginAs(), authorOwnsAttachment(), editorAuthoredAttachmentOnOthersBug(), insertAttachment(), spies, login(), restrictedFixture(), setBugAccessFlags() (+21 more)

### Community 111 - "ldapClient.test.ts"
Cohesion: 0.33
Nodes (12): encodeLength(), enumerated(), ldapMessage(), ldapResult(), octetString(), parseChildren(), parseTlv(), SearchEvent (+4 more)

### Community 112 - "mail.ts"
Cohesion: 0.25
Nodes (5): BuildWhineMailInput, MAIL_ROW_CAP, WhineRow, base, load()

### Community 113 - "authSecurityHardening.test-int.ts"
Cohesion: 0.24
Nodes (9): base32Decode(), codeFor(), enrollAndActivate(), passwordLoginForMfa(), post(), STEP, T0, totpAt() (+1 more)

### Community 114 - "ValidationError"
Cohesion: 0.22
Nodes (14): ValidationError, assertAttachmentSize(), addCustomFieldOption(), assertField(), assertProductsExist(), assertVisibilityControl(), invalidate(), optionView() (+6 more)

### Community 115 - "writers/taxonomy.ts"
Cohesion: 0.20
Nodes (11): mapControlValue(), diffVisibility(), GroupControlRow, mapGroupControl(), ClassificationRow, mapClassification(), Named, TaxonomyInput (+3 more)

### Community 116 - "importWriters.ts"
Cohesion: 0.16
Nodes (17): bugBatch(), Ctx, importBugs(), importTaxonomy(), importUsers(), newCtx(), Row, Source (+9 more)

### Community 117 - "enabled.test.ts"
Cohesion: 0.50
Nodes (3): ENV_KEYS, load(), saved

### Community 118 - "ref_node_fs"
Cohesion: 0.09
Nodes (16): FeatureRouteModule, featureRoutes(), loadFeatureRouteModules(), fixtureDir, findForbiddenImports(), IMPORT_DIR, specifiers(), tsFiles() (+8 more)

### Community 119 - "API contract harness (Bugzilla 5.2 parity)"
Cohesion: 0.33
Nodes (5): API contract harness (Bugzilla 5.2 parity), Fixtures, Layout, Recording fixtures from the live 5.2 reference, Running the replay (offline, deterministic)

### Community 120 - "fieldValues.ts"
Cohesion: 0.38
Nodes (5): EDITABLE_FIELD_NAMES, EditableFieldName, editableFieldNameSchema, FieldValueInput, fieldValueInputSchema

### Community 121 - "workflowRepository.ts"
Cohesion: 0.07
Nodes (33): assertNoStrandedBugs(), findTransition(), getWorkflowDefinition(), pairKey(), saveWorkflowDefinition(), WorkflowDb, Corrections made during orchestrator verification, Delegation outcomes (+25 more)

### Community 122 - "importWritersAttachments.test-int.ts"
Cohesion: 0.22
Nodes (10): fetchFixtureBlob(), FIXTURE_BLOBS, importAttachments(), importThroughBugs(), row(), write(), bump(), importAll() (+2 more)

### Community 123 - "helpers/db.ts"
Cohesion: 0.10
Nodes (28): mysql-memory-server@^1.17.0, FIXTURE_DIR, fixtureDbName(), loadBugzillaFixture(), bootStandalone(), bootWorkerDb(), defaultDeps, MySQLDB (+20 more)

### Community 124 - "schemas/flag.ts"
Cohesion: 0.43
Nodes (5): CreateFlagTypeInput, createFlagTypeSchema, FlagStatus, flagStatusSchema, setFlagSchema

### Community 125 - "releaseCheck.ts"
Cohesion: 0.29
Nodes (9): CacheConfig, cacheGet(), cacheKey(), cacheSet(), exchange(), pickServer(), fetchText(), lastAttempt (+1 more)

### Community 126 - "seeAlsoUpdate.test-int.ts"
Cohesion: 0.28
Nodes (3): authHeaders(), getBug(), putBug()

### Community 127 - "siteParams.ts"
Cohesion: 0.21
Nodes (12): DISPLAY_PARAMS, escapeHtml(), fastify, FastifyRequest, isAdmin(), maskEmails(), pathOf(), PUBLIC_PREFIXES (+4 more)

### Community 128 - "paramAuth.ts"
Cohesion: 0.09
Nodes (24): AuthProvider, fastify, FastifyInstance, getAuthProvider(), ldapEnvConfig(), parseRoleMap(), LDAP_PARAMS, RADIUS_PARAMS (+16 more)

### Community 129 - "M6 — API contracts"
Cohesion: 0.29
Nodes (7): M6 — API contracts, Wave 28 (depends on 94; extends task 2), Wave 29 (depends on 95–99), Wave 30 (depends on 100), Wave 31 (depends on 102, 103), Wave 32 (depends on 104, 105), Wave 33 (depends on 101, 106)

### Community 130 - "Bugzilla 5.2 Parity Matrix — Index"
Cohesion: 0.40
Nodes (5): Assessment progress, Bugzilla 5.2 Parity Matrix — Index, Owning milestone/task explanation, Scope definitions, Status of this index

### Community 131 - "recoveryCounter.test-int.ts"
Cohesion: 0.24
Nodes (9): base32Decode(), codeFor(), enrollAndActivate(), passwordLoginForMfa(), post(), STEP, T0, totpAt() (+1 more)

### Community 132 - "run.ts"
Cohesion: 0.09
Nodes (35): PreflightError, DRY_RUN_TABLES, ImportStageError, runImport(), mapCommentTags(), mapFlagTarget(), mapGroupInheritance(), planParameters() (+27 more)

### Community 133 - "cli.test.ts"
Cohesion: 0.27
Nodes (7): loadCli(), ARGV, BLOCKER, exec(), execXml(), harness(), REPORT

### Community 134 - "adminUsers.test.ts"
Cohesion: 0.25
Nodes (6): ADMIN, adminSession, db, inject(), plebSession, USER

### Community 135 - "impersonation.test.ts"
Cohesion: 0.25
Nodes (6): ADMIN, adminSession, db, impersonationSession, inject(), TARGET

### Community 137 - "whines/page.tsx"
Cohesion: 0.33
Nodes (6): cadenceLabel(), DAY_KEYS, SavedSearch, Whine, WhinesPage(), Translate

### Community 138 - "Importer fidelity harness (M0 task 3)"
Cohesion: 0.40
Nodes (4): Current state: MINIMAL DEV FIXTURE (intentionally red), Importer fidelity harness (M0 task 3), Regenerating the reference dump, Running

### Community 139 - "infra/params.ts"
Cohesion: 0.40
Nodes (5): INFRA_PARAMS, InfraParams, loadInfraParams(), perRequest, readInfraParams()

### Community 140 - "fidelity.test-int.ts"
Cohesion: 0.29
Nodes (4): SQL_PATH, statusMappings, targetRows(), targetTables()

### Community 141 - "bugzilla-5.2-matrix.md"
Cohesion: 0.22
Nodes (4): Bugzilla 5.2 Reference Inventory — CGI Scripts, email_in.pl, and User Settings, Root CGI scripts and email_in.pl, Row counts, User setting definitions

### Community 144 - "flagRepository.ts"
Cohesion: 0.19
Nodes (18): addFlagExclusion(), addFlagInclusion(), addTarget(), assertApplies(), ccAddresses(), clearFlag(), FlagTypePatch, isMemberOf() (+10 more)

### Community 146 - "migration30-whine-claim.test-int.ts"
Cohesion: 0.40
Nodes (5): dirs(), migrateAll(), MIGRATIONS_DIR, SCHEMA_FILE, SCRATCH_DB

### Community 147 - "importMapMigration.test-int.ts"
Cohesion: 0.50
Nodes (4): dirs(), migrateAll(), MIGRATIONS_DIR, SCRATCH_DB

### Community 148 - "shadowDb.ts"
Cohesion: 0.22
Nodes (10): getDatabaseUrl(), registerInfraEffects(), clients, closeShadowClients(), runWithShadow(), SHADOW_MODELS, shadowClientFor(), ShadowConfig (+2 more)

### Community 149 - "createUser"
Cohesion: 0.05
Nodes (91): createAttachment(), listActivity(), addToGroup(), createGroupRow(), createTaxonomy(), insertBug(), setControl(), decoyFixture() (+83 more)

### Community 150 - "migration25-voting.test-int.ts"
Cohesion: 0.50
Nodes (4): dirs(), migrateAll(), MIGRATIONS_DIR, SCRATCH_DB

### Community 151 - "migration27-user-role-stop.test-int.ts"
Cohesion: 0.50
Nodes (4): dirs(), migrateAll(), MIGRATIONS_DIR, SCRATCH_DB

### Community 152 - "quicksearch.ts"
Cohesion: 0.20
Nodes (8): ChartField, COLUMNS, DEFAULT_COLUMNS, SORTABLE_COLUMNS, FIELDS, isField(), parseQuickSearch(), SearchClause

### Community 153 - "Typezilla Parallel Plan — Full Bugzilla Parity (pv2)"
Cohesion: 0.50
Nodes (3): Context for the executing session, Execution notes for the orchestrating session, Typezilla Parallel Plan — Full Bugzilla Parity (pv2)

### Community 154 - "params/registry.test.ts"
Cohesion: 0.50
Nodes (3): EXPECTED, EXPECTED_PANELS, load()

### Community 156 - "Typezilla Parallel Plan — Full Bugzilla 5.2 Parity (pv3)"
Cohesion: 0.06
Nodes (35): M0 — Specification and harnesses, M2 — Admin configuration, M3 — Bug features, M4 — Search, lists and reports, M5 — Mail, M7 — Importer and XML completeness, Risks and mitigations, Rules for every subagent prompt (+27 more)

### Community 158 - "ref_node_fs"
Cohesion: 0.12
Nodes (13): readme, FIXTURE_README, README, compose(), install(), read(), readme(), around() (+5 more)

### Community 160 - "search/page.tsx"
Cohesion: 0.43
Nodes (4): BugRow, SearchPage(), CsvExportQuery, exportCsvHref()

### Community 170 - "booleanChart.properties.test.ts"
Cohesion: 0.40
Nodes (4): chart, condition, field, operator

## Knowledge Gaps
- **52 isolated node(s):** `RFC-6238`, `RFC-6238`, `RFC-6238`, `RFC-6238`, `RFC-6238` (+47 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 1253 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **13 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `prisma` connect `ref_vitest` to `app.ts`, `paramAuth.ts`, `cli.ts`, `recoveryCounter.test-int.ts`, `run.ts`, `compat.ts`, `NotFoundError`, `systemParameterRepository.ts`, `getSentMails`, `ldapClient.ts`, `infra/params.ts`, `rest.ts`, `fidelity.test-int.ts`, `flagRepository.ts`, `savedSearchRepository.ts`, `transport.ts`, `mfaRepository.ts`, `customFieldWrite.test-int.ts`, `createUser`, `bugExportRepository.ts`, `ldap.ts`, `importRun.ts`, `services.test-int.ts`, `mail.locale.test.ts`, `customFieldRepository.ts`, `scheduler.ts`, `bugRepository.ts`, `authRepository.ts`, `createUser`, `recoveryAfterFailures.test-int.ts`, `directoryAccount.ts`, `whineRepository.ts`, `importPrerequisites.test-int.ts`, `zod`, `transport.ts`, `attachmentRepository.ts`, `seeAlsoRepository.ts`, `mfaPersistence.test-int.ts`, `envAuth.ts`, `bugGroup.test-int.ts`, `importPrivateActivity.test-int.ts`, `loginAs`, `authSecurityHardening.test-int.ts`, `ValidationError`, `importWriters.ts`, `workflowRepository.ts`, `importWritersAttachments.test-int.ts`, `helpers/db.ts`, `seeAlsoUpdate.test-int.ts`, `siteParams.ts`?**
  _High betweenness centrality (0.080) - this node is a cross-community bridge._
- **Are the 10 inferred relationships involving `insertBug()` (e.g. with `makeBug()` and `makeBug()`) actually correct?**
  _`insertBug()` has 10 INFERRED edges - model-reasoned connections that need verification._
- **What connects `RFC-6238`, `RFC-6238`, `RFC-6238` to the rest of the system?**
  _52 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `app.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.07149758454106281 - nodes in this community are weakly interconnected._
- **Why does `canSeeBug()` connect `permissions/index.ts` to `M1–M8 task index (from `docs/plans/pv3-019-parallel-plan.md`)`, `run.ts`, `systemParameterRepository.ts`?**
  _High betweenness centrality (0.025) - this node is a cross-community bridge._
- **Should `web/package.json` be split into smaller, more focused modules?**
  _Cohesion score 0.09846153846153846 - nodes in this community are weakly interconnected._
- **Why does `buildApp()` connect `app.ts` to `paramAuth.ts`, `recoveryCounter.test-int.ts`, `compat.ts`, `NotFoundError`, `getSentMails`, `systemParameterRepository.ts`, `adminUsers.test.ts`, `impersonation.test.ts`, `infra/params.ts`, `ref_vitest`, `savedSearchRepository.ts`, `shadowDb.ts`, `createUser`, `bugExportRepository.ts`, `services.test-int.ts`, `authRepository.ts`, `createUser`, `recoveryAfterFailures.test-int.ts`, `zod`, `mfaPersistence.test-int.ts`, `openapi.test-int.ts`, `bugGroup.test-int.ts`, `importPrivateActivity.test-int.ts`, `loginAs`, `authSecurityHardening.test-int.ts`, `ref_node_fs`, `seeAlsoUpdate.test-int.ts`, `siteParams.ts`?**
  _High betweenness centrality (0.023) - this node is a cross-community bridge._