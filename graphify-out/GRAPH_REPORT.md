# Graph Report - typezilla  (2026-11-21)

## Corpus Check
- 588 files · ~377,627 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 12 file(s) not represented in the graph (top: (none) 6, .example 2, .toml 1)

## Summary
- 3338 nodes · 9627 edges · 161 communities (147 shown, 14 thin omitted)
- Extraction: 97% EXTRACTED · 3% INFERRED · 0% AMBIGUOUS · INFERRED: 262 edges (avg confidence: 0.9)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `36d15bec`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- customFieldRepository.ts
- e2e/helpers.ts
- importWriters.ts
- Typezilla Rebuild Plan
- compat.ts
- ConflictError
- ref_zod
- bugExportRepository.ts
- ldapClient.ts
- firstParam
- mysql
- rest.ts
- createTaxonomy
- ReportBuilder
- bugs.ts
- actions.ts
- importRun.ts
- bugGroupsDerivedRead.test-int.ts
- repairs.ts
- mfaRepository.ts
- MysqlSourceReader
- workflow.ts
- siteParams.ts
- helpers/db.ts
- cli.ts
- shared/package.json
- importRun.ts
- writers/customFields.ts
- services.test-int.ts
- xml.ts
- booleanChartCustomFields.test.ts
- permissions/index.ts
- watchUserRepository.ts
- sendBugMail
- mail.locale.test.ts
- transform/groups.ts
- subpathExports.test.ts
- steps
- server/package.json
- bugRepository.ts
- scheduler.ts
- mysqlReader.ts
- package.json
- writers/taxonomy.ts
- booleanChart.ts
- authRepository.ts
- dependencies
- t.ts
- xmlReader.ts
- NotFoundError
- bugmail.ts
- M6 Search and Bug Lists Brief
- Bugzilla 5.2 WebService Method Inventory (M0 task 1c)
- InMemoryImportMap
- M2 Importer Implementation Brief
- permissionRepository.ts
- reports/page.tsx
- ref_node_path
- recoveryCounter.test-int.ts
- flagRepository.ts
- products/[id]/page.tsx
- compilerOptions
- Typezilla Status
- Bugzilla 5.2 Parameter Inventory (Reference Only)
- cadence.ts
- compilerOptions
- m1Attachments.test.ts
- search/page.tsx
- Typezilla
- bz52.web
- transport.ts
- 2026-11-20 — M0 Wave 1
- schemas/customFields.ts
- paramAuth.ts
- Custom Field EAV Storage
- install.sh
- flagRepository.test-int.ts
- allowBuilds
- src/index.ts
- ref_vitest
- search/report.ts
- Typezilla Status
- BugVote Model
- M1–M8 task index (from `docs/plans/pv3-019-parallel-plan.md`)
- shadowDb.ts
- mfaLockEnforcement.test-int.ts
- AGENTS.md
- mail.ts
- M0-M1 Implementation Plan
- scripts
- server/tsconfig.json
- t
- shared/tsconfig.json
- schemas/auth.ts
- FlagType
- mfaPersistence.test-int.ts
- nav/registry.ts
- releaseCheck.ts
- Breaking Next.js Changes Warning
- Agent Model Pins
- Test Gate Commands
- siteParams.ts
- csv.properties.test.ts
- Typezilla Parallel Plan — Full Bugzilla 5.2 Parity (pv3)
- flags.ts
- M7 Notifications Brief
- bugmailVisibility.test.ts
- recoveryAfterFailures.test-int.ts
- M9 Implementation Brief — Web UI
- mfaLockEnforcement.test-int.ts
- sessionHeaders
- customFieldsParity.test-int.ts
- buildCustomFieldsSchema.test.ts
- layout.tsx
- importGuard.test.ts
- flagTypeAdmin.test-int.ts
- fieldValues.ts
- radiusClient.ts
- API contract harness (Bugzilla 5.2 parity)
- openapi.test-int.ts
- dataDriven.ts
- exports
- ref_mysql2
- ref_node_fs
- migration31-auth-provider.test-int.ts
- schemas/flag.ts
- systemParameterRepository.ts
- infra/params.ts
- quicksearch.ts
- Bugzilla 5.2 Parity Matrix — Index
- migration22-custom-fields.test-int.ts
- run.ts
- server.ts
- booleanChart.properties.test.ts
- enabled.test.ts
- feature.ts
- The plan
- Importer fidelity harness (M0 task 3)
- voteSearch.test-int.ts
- fidelity.test-int.ts
- bugzilla-5.2-matrix.md
- noDefaultExport.ts
- noItems.ts
- migration29-user-locale.test-int.ts
- whines.ts
- adminUsers.test.ts
- m1GroupsUsers.test.ts
- ref_vitest
- coreAuth.test-int.ts
- bugGroupsRead.test-int.ts
- whines/page.tsx
- M2 — Admin configuration
- migration20-parity-fields.test-int.ts
- importMapMigration.test-int.ts
- whineSchema.test-int.ts
- web/src/i18n/index.ts
- next.config.ts
- createUser
- ForbiddenError

## God Nodes (most connected - your core abstractions)
1. `prisma` - 171 edges
2. `createUser()` - 155 edges
3. `createTaxonomy()` - 143 edges
4. `insertBug()` - 122 edges
5. `NotFoundError` - 115 edges
6. `createGroupRow()` - 99 edges
7. `ValidationError` - 98 edges
8. `buildApp()` - 97 edges
9. `addToGroup()` - 84 edges
10. `restRoutes()` - 77 edges

## Surprising Connections (you probably didn't know these)
- `M1 — Security and data model (tasks 8–21)` --references--> `canSeeBug()`  [INFERRED]
  docs/parity/bugzilla-5.2-matrix.md → packages/shared/src/permissions/bugVisibility.ts
- `Wave 37 (depends on 112)` --references--> `canSeeBug()`  [INFERRED]
  docs/plans/pv3-019-parallel-plan.md → packages/shared/src/permissions/bugVisibility.ts
- `Playwright setup notes` --references--> `startMysqlOnce()`  [INFERRED]
  docs/plans/v1-010-m9-brief.md → apps/server/test/helpers/db.ts
- `3. Bug routes and response shapes` --references--> `fromBugzillaBugInput()`  [INFERRED]
  docs/plans/pv2-018-task23-compat.md → apps/server/src/routes/compatAdapters.ts
- `2.5 Login — `/rest/login` does not exist` --references--> `createApiKey()`  [INFERRED]
  docs/plans/pv2-018-extension-compat-recon.md → apps/server/src/repositories/authRepository.ts

## Import Cycles
- 2-file cycle: `packages/shared/src/permissions/bugVisibility.ts -> packages/shared/src/permissions/index.ts -> packages/shared/src/permissions/bugVisibility.ts`

## Hyperedges (group relationships)
- **Post-v1 milestone sequence M1-M5** — docs_plans_pv1_011_post_v1_brief_m1_parity_fields, docs_plans_pv1_011_post_v1_brief_m2_importer, docs_plans_pv1_011_post_v1_brief_m3_custom_fields, docs_plans_pv1_011_post_v1_brief_m4_reports_whining, docs_plans_pv1_011_post_v1_brief_m5_voting [EXTRACTED 1.00]
- **v1 rebuild milestone briefs implementing the rebuild plan** — docs_plans_v1_001_typezilla_rebuild_rebuild_plan, docs_plans_v1_002_m0_m1_brief_m0_m1_brief, docs_plans_v1_003_m2_brief_identity_sessions, docs_plans_v1_004_m3_brief_permission_engine_brief, docs_plans_v1_005_m4_brief_bug_lifecycle_brief, docs_plans_v1_006_m5_brief_attachments_flags_brief, docs_plans_v1_007_m6_brief_search_brief, docs_plans_v1_008_m7_brief_notifications_brief, docs_plans_v1_009_m8_brief_rest_hardening_brief [EXTRACTED 1.00]
- **Whining feature stack: scheduler, at-most-once sends, user-facing docs** — readme_whining, docs_plans_pv1_014_m4_brief_whine_scheduler, docs_plans_pv1_014_m4_brief_at_most_once_sends [INFERRED 0.85]

## Communities (161 total, 14 thin omitted)

### Community 0 - "customFieldRepository.ts"
Cohesion: 0.06
Nodes (47): ValidationError, assertAttachmentSize(), addCustomFieldOption(), afterValue(), assertField(), assertProductsExist(), assertVisibilityControl(), beforeValue() (+39 more)

### Community 1 - "e2e/helpers.ts"
Cohesion: 0.08
Nodes (32): getActivationToken(), ADMIN, API, loginAs(), PASSWORD, USER, dependencies, next@^16.4.6 (+24 more)

### Community 2 - "importWriters.ts"
Cohesion: 0.12
Nodes (27): bugBatch(), Ctx, fetchFixtureBlob(), FIXTURE_BLOBS, importAttachments(), importBugs(), importTaxonomy(), importThroughBugs() (+19 more)

### Community 3 - "Typezilla Rebuild Plan"
Cohesion: 0.09
Nodes (18): Permission Engine Design, Typezilla Rebuild Plan, Monorepo Layout, Test Strategy, Bug Workflow State Machine, M2 Identity and Sessions Brief, Permission Property Invariants, M3 Permission Engine Brief (+10 more)

### Community 4 - "compat.ts"
Cohesion: 0.12
Nodes (41): withKeywords(), getVisibleProductIds(), body(), bugNames(), COMPAT_COLUMNS, compatRoutes(), parseIdOrAlias(), Query (+33 more)

### Community 5 - "ConflictError"
Cohesion: 0.09
Nodes (45): ConflictError, mapAliasConflict(), createClassification(), deleteClassification(), listClassifications(), updateClassification(), assertComponent(), assertProduct() (+37 more)

### Community 6 - "ref_zod"
Cohesion: 0.29
Nodes (7): createProductSchema, groupControlSchema, productGroupControlSchema, votePolicySchema, BugVoteCount, castVoteSchema, INT32_MAX

### Community 7 - "bugExportRepository.ts"
Cohesion: 0.17
Nodes (17): ActivityRow, AttachmentRow, CommentRow, findBug(), isInsider(), loadBugExport(), exportParams, xmlExportRoutes() (+9 more)

### Community 8 - "ldapClient.ts"
Cohesion: 0.11
Nodes (31): bind(), boundConnections, cacheKey(), Connection, encodeLength(), enumerated(), integer(), ldapMessage() (+23 more)

### Community 9 - "firstParam"
Cohesion: 0.14
Nodes (37): ActivatePage(), Classification, ClassificationsPage(), CustomFieldsPage(), Named, FlagTypesPage(), Keyword, KeywordsPage() (+29 more)

### Community 10 - "mysql"
Cohesion: 0.05
Nodes (37): context, dockerfile, mailpit, mysql, DATABASE_URL, HOST, MYSQL_DATABASE, MYSQL_PASSWORD (+29 more)

### Community 11 - "rest.ts"
Cohesion: 0.05
Nodes (64): recordActivity(), getAttachment(), listAttachments(), addCc(), listCc(), removeCc(), customFieldValues(), getBug() (+56 more)

### Community 12 - "createTaxonomy"
Cohesion: 0.05
Nodes (85): createAttachment(), addComment(), setSystemParameter(), addToGroup(), createGroupRow(), createTaxonomy(), insertBug(), setControl() (+77 more)

### Community 13 - "ReportBuilder"
Cohesion: 0.07
Nodes (21): EntityCounts, ImportReport, ImportWarning, ReportBuilder, loadParamsTransform(), loadValuesWriter(), statusRows, fakeDb() (+13 more)

### Community 14 - "bugs.ts"
Cohesion: 0.09
Nodes (26): ACTIVITY_FIELD_NAMES, ActivityLookups, ActivityRow, EMAIL_FIELDS, mapActivity(), BugRow, attachIdFromExtraData(), CommentRow (+18 more)

### Community 15 - "actions.ts"
Cohesion: 0.16
Nodes (48): addCcAction(), addCommentAction(), addDependencyAction(), adminCrud(), adoptSessionCookie(), controlField(), createBugAction(), createClassificationAction() (+40 more)

### Community 16 - "importRun.ts"
Cohesion: 0.11
Nodes (13): fixtureSql(), FROZEN, runFixtureImport(), snapshotTarget(), tableCounts(), tableNames(), Fixture, Fixture (+5 more)

### Community 17 - "bugGroupsDerivedRead.test-int.ts"
Cohesion: 0.09
Nodes (23): createSavedSearch(), createWhine(), assignBugToGroup(), createBugGroupRow(), restrictedPairFixture(), seedDueWhineOn(), authed(), chart (+15 more)

### Community 18 - "repairs.ts"
Cohesion: 0.16
Nodes (20): repairBody, sanityCheckRoutes(), ascending(), bugIdsWhere(), runSanityChecks(), SanityProblem, BUG_CHILD_TABLES, deleteOrphanedRows() (+12 more)

### Community 19 - "mfaRepository.ts"
Cohesion: 0.10
Nodes (42): isLocalAccount(), signInDirectoryAccount(), base32Decode(), base32Encode(), generateTotpSecret(), otpauthUrl(), totpAt(), RFC-6238 (+34 more)

### Community 20 - "MysqlSourceReader"
Cohesion: 0.20
Nodes (5): isCfName(), MysqlSourceReader, q(), SchemaInfo, readSource()

### Community 21 - "workflow.ts"
Cohesion: 0.07
Nodes (24): BugLookups, mapBug(), Condition, convertSavedSearch(), FIELDS, IGNORED, KNOWN_RESOLUTIONS, KNOWN_STATUSES (+16 more)

### Community 22 - "siteParams.ts"
Cohesion: 0.08
Nodes (27): headerName(), headerValue(), resolveEnvUser(), USER_SELECT, ActorContext, runWithActor(), storage, fastify (+19 more)

### Community 23 - "helpers/db.ts"
Cohesion: 0.13
Nodes (20): mysql-memory-server@^1.17.0, bootStandalone(), bootWorkerDb(), defaultDeps, MySQLDB, schemaNameForWorker(), schemaNameFromUrl(), scratchDbName() (+12 more)

### Community 24 - "cli.ts"
Cohesion: 0.18
Nodes (13): CliDeps, errorText(), issueLines(), Out, printReport(), runCli(), Source, ImportOptions (+5 more)

### Community 25 - "shared/package.json"
Cohesion: 0.19
Nodes (12): dependencies, zod@^4.6.7, devDependencies, fast-check@^4.10.2, @types/node@^26.6.6, typescript@^5.9.3, name, private (+4 more)

### Community 26 - "importRun.ts"
Cohesion: 0.11
Nodes (22): failingSource(), fakeSource(), FakeSourceOptions, fullColumns(), Row, SchemaColumn, importOptions(), loadCli() (+14 more)

### Community 27 - "writers/customFields.ts"
Cohesion: 0.14
Nodes (20): CustomFieldType, inferType(), isBoolean(), isDate(), mapFieldType(), MappedFieldType, MergedOption, mergeOptions() (+12 more)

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
Cohesion: 0.07
Nodes (34): M1 — Security and data model, Wave 2 (depends on 3, 5, 7), Wave 3 (depends on 8–13), Wave 4 (depends on 14, 15), Wave 5 (depends on 17), Wave 6 (depends on 16–20), BugVisibilityContext, canSeeBug() (+26 more)

### Community 32 - "watchUserRepository.ts"
Cohesion: 0.46
Nodes (5): WatchError, addWatch(), getWatchers(), getWatching(), removeWatch()

### Community 33 - "sendBugMail"
Cohesion: 0.09
Nodes (18): runMailBeforeSendHooks(), sendBugMail(), sendMail, state, 1.2 `/rest/*` in `apps/server/src/routes/products.ts`, 1.3 Non-`/rest` in `apps/server/src/routes/auth.ts`, 1. Current HTTP surface (authoritative line numbers), 4. Extension-hook seams (the shortlist for Task 18) (+10 more)

### Community 34 - "mail.locale.test.ts"
Cohesion: 0.09
Nodes (18): bugAfterUpdate, BugAfterUpdateContext, bugBeforeUpdate, BugBeforeUpdateContext, HookHandler, hooks, HookUnregister, HookVetoError (+10 more)

### Community 35 - "transform/groups.ts"
Cohesion: 0.18
Nodes (14): CONTROL_VALUES, flattenGroups(), GroupGroupRow, GroupRow, mapControlValue(), mapGroup(), mapGroupName(), UserGroupRow (+6 more)

### Community 36 - "subpathExports.test.ts"
Cohesion: 0.39
Nodes (4): canCast(), exceedsBudget(), remainingBudget(), shouldAutoConfirm()

### Community 37 - "steps"
Cohesion: 0.15
Nodes (16): runs-on, steps, jobs, e2e, test, name, on, pull_request (+8 more)

### Community 38 - "server/package.json"
Cohesion: 0.22
Nodes (9): devDependencies, @types/bcrypt@^6.0.0, @types/nodemailer@^8.0.2, typescript@^5.9.3, vitest@^5.0.5, typescript, vitest, @types/bcrypt (+1 more)

### Community 39 - "bugRepository.ts"
Cohesion: 0.05
Nodes (34): InvalidReferenceError, WorkflowError, applyCreateParams(), assertChangeParams(), assertMilestoneInProduct(), assertOk(), assertReferencesExist(), BugListQuery (+26 more)

### Community 40 - "scheduler.ts"
Cohesion: 0.17
Nodes (20): getPreferencesForUsers(), buildWhineMail(), claimTick(), MAIL_COLUMNS, nagStaleAssignees(), periodSlot(), releaseTick(), runDueWhines() (+12 more)

### Community 41 - "mysqlReader.ts"
Cohesion: 0.22
Nodes (9): OPTIONAL_SOURCE_COLUMNS, OPTIONAL_SOURCE_TABLES, SELECT_ALTERNATES, SOURCE_COLUMNS, SOURCE_KEYS, decodeText(), SourceCharset, Fixture (+1 more)

### Community 42 - "package.json"
Cohesion: 0.12
Nodes (17): devDependencies, typescript@^5.9.3, vitest@^5.0.5, typescript, vitest, name, packageManager, private (+9 more)

### Community 43 - "writers/taxonomy.ts"
Cohesion: 0.21
Nodes (10): diffVisibility(), GroupControlRow, mapGroupControl(), ClassificationRow, mapClassification(), Named, TaxonomyInput, writeGroupControls() (+2 more)

### Community 44 - "booleanChart.ts"
Cohesion: 0.18
Nodes (14): BooleanChartGroup, BugWhere, CHART_FIELDS, compileCondition(), compileCustomCondition(), Condition, conditionSchema, customEqualsLeaf() (+6 more)

### Community 45 - "authRepository.ts"
Cohesion: 0.10
Nodes (38): applyRegistrationPolicy(), Complexity, COMPLEXITY_RULES, configuredComplexity(), loginPasswordNeedsChange(), parseRegexpParam(), sessionCookieSettings(), activateUser() (+30 more)

### Community 46 - "dependencies"
Cohesion: 0.08
Nodes (34): dependencies, bcrypt@^6.0.0, fastify@^5.12.7, @fastify/cookie@^11.1.3, @fastify/multipart@^10.1.5, @fastify/rate-limit@^11.2.1, @fastify/swagger@^9.9.2, @fastify/swagger-ui@^6.1.2 (+26 more)

### Community 47 - "t.ts"
Cohesion: 0.19
Nodes (11): Catalog, catalog, en, localeSchema, UserLocale, mailCatalog, mailEn, mailNo (+3 more)

### Community 48 - "xmlReader.ts"
Cohesion: 0.21
Nodes (5): defaultSource(), XmlSourceReader, DEFAULT_KEYWORD_IDS, DependencyRow, ParsedBug

### Community 49 - "NotFoundError"
Cohesion: 0.08
Nodes (44): NotFoundError, deleteBug(), addMember(), assertNoInheritanceCycle(), createGroup(), grantMembership(), removeMember(), requireBless() (+36 more)

### Community 50 - "bugmail.ts"
Cohesion: 0.15
Nodes (8): BugChange, BugForRecipients, resolveRecipients(), sendMail, state, bug, base, base

### Community 51 - "M6 Search and Bug Lists Brief"
Cohesion: 0.15
Nodes (9): Whine Scheduler, Boolean Chart Query Builder, CSV Export Function, Quicksearch Parser, Saved Searches, M6 Search and Bug Lists Brief, CSV Export, Grouped-Count Reports (+1 more)

### Community 52 - "Bugzilla 5.2 WebService Method Inventory (M0 task 1c)"
Cohesion: 0.15
Nodes (13): Bugzilla 5.2 WebService Method Inventory (M0 task 1c), Bugzilla::WebService::Bug, Bugzilla::WebService::BugUserLastVisit, Bugzilla::WebService::Bugzilla, Bugzilla::WebService::Classification, Bugzilla::WebService::Component, Bugzilla::WebService::FlagType, Bugzilla::WebService::Group (+5 more)

### Community 54 - "M2 Importer Implementation Brief"
Cohesion: 0.18
Nodes (9): Bugzilla 5 Test Fixture, Golden Import Snapshot, ImportMap Id Mapping, Import Report, M2 Importer Implementation Brief, M2 Outcome Notes, Import Preflight Checks, Source Charset Modes (+1 more)

### Community 55 - "permissionRepository.ts"
Cohesion: 0.07
Nodes (40): currentActor(), ActivityChange, activityEntry(), activityValue(), assertAttachmentVisible(), authorizeAttachmentEdit(), deleteAttachment(), FIELD_NAMES (+32 more)

### Community 56 - "reports/page.tsx"
Cohesion: 0.32
Nodes (5): GROUP_BY_FIELDS, Report, ReportGroup, SavedSearch, barWidth()

### Community 57 - "ref_node_path"
Cohesion: 0.17
Nodes (14): ContractCase, ContractFixture, loadFixtures(), normalizeVolatile(), typezillaPath(), VOLATILE, VOLATILE_KEYS, ADMIN (+6 more)

### Community 58 - "recoveryCounter.test-int.ts"
Cohesion: 0.24
Nodes (9): base32Decode(), codeFor(), enrollAndActivate(), passwordLoginForMfa(), post(), STEP, T0, totpAt() (+1 more)

### Community 59 - "flagRepository.ts"
Cohesion: 0.16
Nodes (17): addFlagExclusion(), addFlagInclusion(), addTarget(), assertApplies(), ccAddresses(), FlagTypePatch, isMemberOf(), removeFlagExclusion() (+9 more)

### Community 60 - "products/[id]/page.tsx"
Cohesion: 0.40
Nodes (5): Classification, Component, Named, Product, saveProductSettingsAction()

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

### Community 66 - "m1Attachments.test.ts"
Cohesion: 0.13
Nodes (18): AttachmentRow, mapAttachment(), NamedQueryRow, AttachmentInput, writeAttachment(), lookupMap(), MapDb, recordMap() (+10 more)

### Community 67 - "search/page.tsx"
Cohesion: 0.43
Nodes (4): BugRow, SearchPage(), CsvExportQuery, exportCsvHref()

### Community 68 - "Typezilla"
Cohesion: 0.22
Nodes (3): Bugzilla 5 Importer, Custom Fields, Typezilla

### Community 69 - "bz52.web"
Cohesion: 0.09
Nodes (22): context, dockerfile, build, environment, image, tmpfs, volumes, build (+14 more)

### Community 70 - "transport.ts"
Cohesion: 0.17
Nodes (18): nodemailer@^10.2.0, createEnvTransport(), deliver(), flushMailQueue(), getTransport(), isOn(), MailTransport, queue (+10 more)

### Community 71 - "2026-11-20 — M0 Wave 1"
Cohesion: 0.22
Nodes (8): 2026-11-20 — M0 Wave 1, M1 execution and first gate, M2 implementation and working gate, Next work, pv3 execution log, Reference environment, Remaining review follow-ups, Verification

### Community 72 - "schemas/customFields.ts"
Cohesion: 0.13
Nodes (15): CUSTOM_FIELD_TYPES, CustomFieldInput, customFieldInputSchema, customFieldNameSchema, CustomFieldOptionInput, customFieldOptionInputSchema, CustomFieldType, customFieldTypeSchema (+7 more)

### Community 73 - "paramAuth.ts"
Cohesion: 0.06
Nodes (41): AuthProvider, fastify, FastifyInstance, getAuthProvider(), ldapEnvConfig(), parseRoleMap(), filterAttributes(), LdapFilter (+33 more)

### Community 74 - "Custom Field EAV Storage"
Cohesion: 0.29
Nodes (5): M3 Custom Fields, Runtime Zod Schema Builder, Custom Field EAV Storage, M3 Custom Fields Implementation Brief, M3 Outcome Notes

### Community 75 - "install.sh"
Cohesion: 0.52
Nodes (6): die(), info(), prompt(), install.sh script, success(), warn()

### Community 76 - "flagRepository.test-int.ts"
Cohesion: 0.07
Nodes (22): clearSentMails(), getSentMails(), changeEmail(), post(), T0, changeEmail(), failLogins(), login() (+14 more)

### Community 77 - "allowBuilds"
Cohesion: 0.29
Nodes (6): allowBuilds, bcrypt, esbuild, prisma, @prisma/engines, packages

### Community 78 - "src/index.ts"
Cohesion: 0.07
Nodes (18): VERSION, createAttachmentSchema, alias, CreateBugInput, createBugSchema, isoDate, addMemberSchema, createGroupSchema (+10 more)

### Community 79 - "ref_vitest"
Cohesion: 0.08
Nodes (24): adapter, CORE_GROUPS, ensureCoreGroups(), primary, prisma, runSeed(), getPreferences(), setPreference() (+16 more)

### Community 80 - "search/report.ts"
Cohesion: 0.29
Nodes (7): FieldDef, GROUP_BY_FIELDS, GROUPABLE_CUSTOM_TYPES, groupRows(), ReportGroup, validateGroupBy(), defs

### Community 81 - "Typezilla Status"
Cohesion: 0.17
Nodes (11): M1 Parity Fields and Audit Completeness, M2 Bugzilla 5 Importer, M4 Reports and Whining, M5 Voting, Post-v1 Implementation Plan, M4 Outcome Notes, M4 Reports and Whining Brief, M5 Review Follow-ups (+3 more)

### Community 83 - "M1–M8 task index (from `docs/plans/pv3-019-parallel-plan.md`)"
Cohesion: 0.20
Nodes (10): M0 — Specification and harnesses (tasks 1–7), M1–M8 task index (from `docs/plans/pv3-019-parallel-plan.md`), M1 — Security and data model (tasks 8–21), M2 — Admin configuration (tasks 22–44), M3 — Bug features (tasks 45–63), M4 — Search, lists and reports (tasks 64–82), M5 — Mail (tasks 83–94), M6 — API contracts (tasks 95–107) (+2 more)

### Community 84 - "shadowDb.ts"
Cohesion: 0.22
Nodes (10): getDatabaseUrl(), registerInfraEffects(), clients, closeShadowClients(), runWithShadow(), SHADOW_MODELS, shadowClientFor(), ShadowConfig (+2 more)

### Community 85 - "mfaLockEnforcement.test-int.ts"
Cohesion: 0.26
Nodes (10): base32Decode(), codeFor(), enrollAndActivate(), lockOutViaWrongTotp(), passwordLoginForMfa(), post(), STEP, T0 (+2 more)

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

### Community 91 - "t"
Cohesion: 0.09
Nodes (27): CustomFieldInputs(), Activity, BugPage(), Comment, Flag, ProductWithMilestones, inFlightPolicy, productPolicy() (+19 more)

### Community 92 - "shared/tsconfig.json"
Cohesion: 0.50
Nodes (3): extends, include, ../../tsconfig.base.json

### Community 93 - "schemas/auth.ts"
Cohesion: 0.17
Nodes (13): activateSchema, createApiKeySchema, emailChangeSchema, forgotPasswordSchema, LoginInput, loginSchema, passwordPolicy(), RegisterInput (+5 more)

### Community 94 - "FlagType"
Cohesion: 0.38
Nodes (7): FlagType, Product, Bug, Fragment summary, Owning-task mapping (plan `docs/plans/pv3-019-parallel-plan.md`), Summary, Transport surface notes

### Community 95 - "mfaPersistence.test-int.ts"
Cohesion: 0.24
Nodes (9): base32Decode(), codeFor(), enrollAndActivate(), passwordLoginForMfa(), post(), STEP, T0, totpAt() (+1 more)

### Community 96 - "nav/registry.ts"
Cohesion: 0.36
Nodes (6): navItems, loadNavItems(), NavItemModule, navItemsFor(), NavAudience, NavItem

### Community 97 - "releaseCheck.ts"
Cohesion: 0.29
Nodes (9): CacheConfig, cacheGet(), cacheKey(), cacheSet(), exchange(), pickServer(), fetchText(), lastAttempt (+1 more)

### Community 102 - "siteParams.ts"
Cohesion: 0.25
Nodes (10): escapeHtml(), fastify, FastifyRequest, isAdmin(), maskEmails(), pathOf(), PUBLIC_PREFIXES, registerSiteParams() (+2 more)

### Community 103 - "csv.properties.test.ts"
Cohesion: 0.23
Nodes (6): bugsToCSV(), cell(), RFC-4180, cell, RFC-4180, RFC-4180

### Community 104 - "Typezilla Parallel Plan — Full Bugzilla 5.2 Parity (pv3)"
Cohesion: 0.05
Nodes (38): M0 — Specification and harnesses, M3 — Bug features, M4 — Search, lists and reports, M5 — Mail, M6 — API contracts, M7 — Importer and XML completeness, M8 — Final checks, Risks and mitigations (+30 more)

### Community 105 - "flags.ts"
Cohesion: 0.22
Nodes (12): FlagRow, FlagTargetRow, FlagTypeRow, mapFlag(), mapFlagType(), FlagsInput, FlagTargetsInput, writeFlags() (+4 more)

### Community 106 - "M7 Notifications Brief"
Cohesion: 0.50
Nodes (3): Bugmail Composer, Email Preferences, M7 Notifications Brief

### Community 108 - "recoveryAfterFailures.test-int.ts"
Cohesion: 0.26
Nodes (10): base32Decode(), codeFor(), enrollAndActivate(), fourWrongTotp(), passwordLoginForMfa(), post(), STEP, T0 (+2 more)

### Community 109 - "M9 Implementation Brief — Web UI"
Cohesion: 0.22
Nodes (8): Conventions, Environment variables for apps/web, M9 Implementation Brief — Web UI, New packages in apps/web, Next.js app setup in `apps/web/`, Playwright e2e tests (`apps/web/e2e/`), Playwright setup notes, Scope

### Community 110 - "mfaLockEnforcement.test-int.ts"
Cohesion: 0.06
Nodes (38): loginAs(), TestUser, authorOwnsAttachment(), editorAuthoredAttachmentOnOthersBug(), insertAttachment(), spies, base32Decode(), codeFor() (+30 more)

### Community 111 - "sessionHeaders"
Cohesion: 0.24
Nodes (6): GET(), GET(), GET(), API_URL, sessionHeaders(), fetchMock

### Community 112 - "customFieldsParity.test-int.ts"
Cohesion: 0.38
Nodes (4): adminPost(), authed(), LARGE, mkController()

### Community 113 - "buildCustomFieldsSchema.test.ts"
Cohesion: 0.20
Nodes (10): buildCustomFieldsSchema(), isClear(), all, create(), due, flag, tags, team (+2 more)

### Community 114 - "layout.tsx"
Cohesion: 0.24
Nodes (8): ImpersonationBanner(), metadata, RootLayout(), ProfilePage(), removeWatchAction(), savePreferenceAction(), CurrentUser, currentUser

### Community 115 - "importGuard.test.ts"
Cohesion: 0.33
Nodes (5): findForbiddenImports(), IMPORT_DIR, specifiers(), tsFiles(), WORKFLOW_VALIDATORS

### Community 116 - "flagTypeAdmin.test-int.ts"
Cohesion: 0.16
Nodes (6): createVersion(), Taxonomy, anyVersion(), authed(), makeGroupedType(), makeType()

### Community 117 - "fieldValues.ts"
Cohesion: 0.38
Nodes (5): EDITABLE_FIELD_NAMES, EditableFieldName, editableFieldNameSchema, FieldValueInput, fieldValueInputSchema

### Community 118 - "radiusClient.ts"
Cohesion: 0.20
Nodes (12): INVALID_CREDENTIALS, authenticateRadius(), loginInput, RadiusConfig, attribute(), hidePassword(), md5(), parseServer() (+4 more)

### Community 119 - "API contract harness (Bugzilla 5.2 parity)"
Cohesion: 0.33
Nodes (5): API contract harness (Bugzilla 5.2 parity), Fixtures, Layout, Recording fixtures from the live 5.2 reference, Running the replay (offline, deterministic)

### Community 120 - "openapi.test-int.ts"
Cohesion: 0.33
Nodes (4): @apidevtools/swagger-parser@^13.1.0, collectEnumValues(), EXPECTED, @apidevtools/swagger-parser

### Community 121 - "dataDriven.ts"
Cohesion: 0.07
Nodes (33): assertNoStrandedBugs(), findTransition(), getWorkflowDefinition(), pairKey(), saveWorkflowDefinition(), WorkflowDb, Corrections made during orchestrator verification, Delegation outcomes (+25 more)

### Community 122 - "exports"
Cohesion: 0.20
Nodes (10): exports, ./i18n, ./import/xml, ./params, ./permissions, ./permissions/bugVisibility, ./search, ./votes (+2 more)

### Community 123 - "ref_mysql2"
Cohesion: 0.11
Nodes (21): FIXTURE_DIR, fixtureDbName(), loadBugzillaFixture(), startMysqlOnceForWorker(), BRIEF_TABLES, Fixture, load(), schemaExists() (+13 more)

### Community 124 - "ref_node_fs"
Cohesion: 0.06
Nodes (27): FeatureRouteModule, featureRoutes(), loadFeatureRouteModules(), dirs(), migrateAll(), MIGRATIONS_DIR, SCRATCH_DB, fixtureDir (+19 more)

### Community 125 - "migration31-auth-provider.test-int.ts"
Cohesion: 0.40
Nodes (5): dirs(), migrateAll(), MIGRATIONS_DIR, SCHEMA_FILE, SCRATCH_DB

### Community 126 - "schemas/flag.ts"
Cohesion: 0.43
Nodes (5): CreateFlagTypeInput, createFlagTypeSchema, FlagStatus, flagStatusSchema, setFlagSchema

### Community 127 - "systemParameterRepository.ts"
Cohesion: 0.08
Nodes (22): canonicalDefault(), listSystemParameters(), esc(), isSecret(), MASKED_SECRET, nameParams, paramsFeatureRoutes(), putBody (+14 more)

### Community 128 - "infra/params.ts"
Cohesion: 0.40
Nodes (5): INFRA_PARAMS, InfraParams, loadInfraParams(), perRequest, readInfraParams()

### Community 129 - "quicksearch.ts"
Cohesion: 0.21
Nodes (8): ChartField, COLUMNS, DEFAULT_COLUMNS, SORTABLE_COLUMNS, FIELDS, isField(), parseQuickSearch(), SearchClause

### Community 130 - "Bugzilla 5.2 Parity Matrix — Index"
Cohesion: 0.40
Nodes (5): Assessment progress, Bugzilla 5.2 Parity Matrix — Index, Owning milestone/task explanation, Scope definitions, Status of this index

### Community 131 - "migration22-custom-fields.test-int.ts"
Cohesion: 0.47
Nodes (5): dirs(), migrateAll(), migrateThrough(), MIGRATIONS_DIR, SCRATCH_DB

### Community 132 - "run.ts"
Cohesion: 0.12
Nodes (26): PreflightError, DRY_RUN_TABLES, ImportStageError, runImport(), mapFlagTarget(), mapGroupInheritance(), planParameters(), MappedFieldValue (+18 more)

### Community 133 - "server.ts"
Cohesion: 0.18
Nodes (7): SEED_PASSWORD, StartOptions, startServer(), startMysqlOnce(), Running, API_PORT, globalSetup()

### Community 134 - "booleanChart.properties.test.ts"
Cohesion: 0.40
Nodes (4): chart, condition, field, operator

### Community 135 - "enabled.test.ts"
Cohesion: 0.50
Nodes (3): ENV_KEYS, load(), saved

### Community 137 - "The plan"
Cohesion: 0.20
Nodes (9): Context for the executing session, Execution notes for the orchestrating session, The plan, Typezilla Parallel Plan — Full Bugzilla Parity (pv2), Wave 1 (parallel — all red tests + recon; no two tasks touch the same file), Wave 2 (depends on 1 — green for wave-1 behaviors; builders need their red tests to exist), Wave 4 (depends on 3), Wave 5 (depends on 4 and on the task-8 recon report) (+1 more)

### Community 138 - "Importer fidelity harness (M0 task 3)"
Cohesion: 0.40
Nodes (4): Current state: MINIMAL DEV FIXTURE (intentionally red), Importer fidelity harness (M0 task 3), Regenerating the reference dump, Running

### Community 139 - "voteSearch.test-int.ts"
Cohesion: 0.36
Nodes (5): authed(), marker(), setup(), setVotes(), votesSum()

### Community 140 - "fidelity.test-int.ts"
Cohesion: 0.29
Nodes (4): SQL_PATH, statusMappings, targetRows(), targetTables()

### Community 141 - "bugzilla-5.2-matrix.md"
Cohesion: 0.22
Nodes (4): Bugzilla 5.2 Reference Inventory — CGI Scripts, email_in.pl, and User Settings, Root CGI scripts and email_in.pl, Row counts, User setting definitions

### Community 144 - "migration29-user-locale.test-int.ts"
Cohesion: 0.40
Nodes (5): dirs(), migrateAll(), MIGRATIONS_DIR, SCHEMA_FILE, SCRATCH_DB

### Community 146 - "adminUsers.test.ts"
Cohesion: 0.25
Nodes (6): ADMIN, adminSession, db, inject(), plebSession, USER

### Community 147 - "m1GroupsUsers.test.ts"
Cohesion: 0.10
Nodes (15): existing(), EXPECTED_CHARSET, ids(), PreflightIssue, PreflightResult, runPreflight(), COLUMN_ALTERNATES, OPTIONAL_FIELDDEFS_COLUMNS (+7 more)

### Community 148 - "ref_vitest"
Cohesion: 0.06
Nodes (23): buildApp(), firstHeader(), loggerConfig(), normalize(), resolveClientIp(), ENV_VARS, setupOutsider(), authed() (+15 more)

### Community 149 - "coreAuth.test-int.ts"
Cohesion: 0.40
Nodes (4): makeAdmin(), multipart(), PARAMS, upload()

### Community 150 - "bugGroupsRead.test-int.ts"
Cohesion: 0.60
Nodes (3): assignBugToGroup(), createBugGroupRow(), restrictedFixture()

### Community 151 - "whines/page.tsx"
Cohesion: 0.33
Nodes (6): cadenceLabel(), DAY_KEYS, SavedSearch, Whine, WhinesPage(), Translate

### Community 152 - "M2 — Admin configuration"
Cohesion: 0.29
Nodes (7): M2 — Admin configuration, Wave 10 (depends on 33–39), Wave 11 (depends on 40, 41), Wave 12 (depends on 42, 43), Wave 7 (depends on 21; uses task 6), Wave 8 (depends on 22–29), Wave 9 (depends on 30–32)

### Community 153 - "migration20-parity-fields.test-int.ts"
Cohesion: 0.40
Nodes (4): migrationDirs(), MIGRATIONS_DIR, SCRATCH_DB, seedAtMigration19()

### Community 154 - "importMapMigration.test-int.ts"
Cohesion: 0.50
Nodes (4): dirs(), migrateAll(), MIGRATIONS_DIR, SCRATCH_DB

### Community 155 - "whineSchema.test-int.ts"
Cohesion: 0.50
Nodes (4): dirs(), migrateAll(), MIGRATIONS_DIR, SCRATCH_DB

### Community 156 - "web/src/i18n/index.ts"
Cohesion: 0.70
Nodes (3): FeatureCatalog, loadFeatureCatalogs(), mergeFeatureCatalogs()

### Community 159 - "createUser"
Cohesion: 0.04
Nodes (36): FIXTURES_DIR, SeedContext, SEEDS, seedUser(), createApiKeyFor(), createUser(), authed(), authHeaders() (+28 more)

### Community 163 - "ForbiddenError"
Cohesion: 0.07
Nodes (48): ForbiddenError, errorEnvelope(), HttpError, registerErrorEnvelope(), showsDebug(), toStatus(), assertGroupChangeAllowed(), editComment() (+40 more)

## Knowledge Gaps
- **52 isolated node(s):** `RFC-6238`, `RFC-4180`, `RFC-4180`, `RFC-4180`, `RFC-6238` (+47 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 1208 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **14 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `prisma` connect `ref_vitest` to `infra/params.ts`, `customFieldRepository.ts`, `importWriters.ts`, `run.ts`, `server.ts`, `ConflictError`, `bugExportRepository.ts`, `compat.ts`, `ldapClient.ts`, `rest.ts`, `fidelity.test-int.ts`, `createTaxonomy`, `voteSearch.test-int.ts`, `importRun.ts`, `bugGroupsDerivedRead.test-int.ts`, `repairs.ts`, `mfaRepository.ts`, `m1GroupsUsers.test.ts`, `ref_vitest`, `siteParams.ts`, `bugGroupsRead.test-int.ts`, `cli.ts`, `migration20-parity-fields.test-int.ts`, `importRun.ts`, `coreAuth.test-int.ts`, `services.test-int.ts`, `createUser`, `watchUserRepository.ts`, `mail.locale.test.ts`, `ForbiddenError`, `bugRepository.ts`, `scheduler.ts`, `authRepository.ts`, `NotFoundError`, `bugmail.ts`, `permissionRepository.ts`, `recoveryCounter.test-int.ts`, `flagRepository.ts`, `m1Attachments.test.ts`, `paramAuth.ts`, `flagRepository.test-int.ts`, `mfaLockEnforcement.test-int.ts`, `mfaPersistence.test-int.ts`, `siteParams.ts`, `recoveryAfterFailures.test-int.ts`, `mfaLockEnforcement.test-int.ts`, `customFieldsParity.test-int.ts`, `flagTypeAdmin.test-int.ts`, `dataDriven.ts`, `systemParameterRepository.ts`?**
  _High betweenness centrality (0.080) - this node is a cross-community bridge._
- **Are the 10 inferred relationships involving `insertBug()` (e.g. with `makeBug()` and `makeBug()`) actually correct?**
  _`insertBug()` has 10 INFERRED edges - model-reasoned connections that need verification._
- **What connects `RFC-6238`, `RFC-4180`, `RFC-4180` to the rest of the system?**
  _52 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `customFieldRepository.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.0625 - nodes in this community are weakly interconnected._
- **Why does `Typezilla Parallel Plan — Full Bugzilla 5.2 Parity (pv3)` connect `Typezilla Parallel Plan — Full Bugzilla 5.2 Parity (pv3)` to `M2 — Admin configuration`, `permissions/index.ts`?**
  _High betweenness centrality (0.030) - this node is a cross-community bridge._
- **Should `e2e/helpers.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.08490566037735849 - nodes in this community are weakly interconnected._
- **Why does `fastify` connect `siteParams.ts` to `infra/params.ts`, `ForbiddenError`, `compat.ts`, `ConflictError`, `siteParams.ts`, `bugExportRepository.ts`, `rest.ts`, `authRepository.ts`, `dependencies`, `NotFoundError`, `repairs.ts`, `mfaRepository.ts`, `ref_vitest`, `shadowDb.ts`, `permissionRepository.ts`, `flagRepository.ts`, `ref_node_fs`, `systemParameterRepository.ts`?**
  _High betweenness centrality (0.029) - this node is a cross-community bridge._