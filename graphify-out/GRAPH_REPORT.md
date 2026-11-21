# Graph Report - typezilla  (2026-11-21)

## Corpus Check
- 587 files · ~373,582 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 12 file(s) not represented in the graph (top: (none) 6, .example 2, .toml 1)

## Summary
- 3344 nodes · 9562 edges · 154 communities (142 shown, 12 thin omitted)
- Extraction: 97% EXTRACTED · 3% INFERRED · 0% AMBIGUOUS · INFERRED: 247 edges (avg confidence: 0.9)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `c763b127`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- customFieldRepository.ts
- bugGroupsDerivedRead.test-int.ts
- importWriters.ts
- Typezilla Rebuild Plan
- compat.ts
- prismaCode
- ref_zod
- permissionRepository.ts
- ldapClient.ts
- firstParam
- mysql
- rest.ts
- createTaxonomy
- ReportBuilder
- bugs.ts
- actions.ts
- ref_mysql2
- restRoutes
- loginAs
- mfaRepository.ts
- customFieldWrite.test-int.ts
- savedSearch.test.ts
- systemParameterRepository.ts
- ldap.ts
- sendBugMail
- shared/package.json
- importRun.ts
- writers/customFields.ts
- helpers/db.ts
- xml.ts
- booleanChartCustomFields.test.ts
- permissions/index.ts
- errors.ts
- sendBugMail
- mail.locale.test.ts
- transform/groups.ts
- ValidationError
- steps
- server/package.json
- bugRepository.ts
- scheduler.ts
- bugVisibility.test.ts
- package.json
- writers/taxonomy.ts
- booleanChart.ts
- authRepository.ts
- dependencies
- errorEnvelope.ts
- runtimeContracts.test.ts
- savedSearchRepository.ts
- resolveRecipients
- M6 Search and Bug Lists Brief
- Bugzilla 5.2 WebService Method Inventory (M0 task 1c)
- InMemoryImportMap
- M2 Importer Implementation Brief
- reportRepository.ts
- reports/page.tsx
- ref_node_path
- flagRepository.ts
- NotFoundError
- products.ts
- compilerOptions
- Typezilla Status
- Bugzilla 5.2 Parameter Inventory (Reference Only)
- cadence.ts
- compilerOptions
- m1Attachments.test.ts
- run/page.tsx
- Typezilla
- bz52.web
- transport.ts
- releaseCheck.ts
- schemas/customFields.ts
- paramAuth.ts
- Custom Field EAV Storage
- install.sh
- createTaxonomy
- allowBuilds
- src/index.ts
- src/db.ts
- search/report.ts
- Typezilla Status
- BugVote Model
- M1–M8 task index (from `docs/plans/pv3-019-parallel-plan.md`)
- shadowDb.ts
- fixtures.ts
- AGENTS.md
- mail.ts
- M0-M1 Implementation Plan
- scripts
- server/tsconfig.json
- catalog.ts
- shared/tsconfig.json
- schemas/auth.ts
- FlagType
- mfaPersistence.test-int.ts
- nav/registry.ts
- ConflictError
- Breaking Next.js Changes Warning
- Agent Model Pins
- Test Gate Commands
- [id]/page.tsx
- csv.properties.test.ts
- Typezilla Parallel Plan — Full Bugzilla 5.2 Parity (pv3)
- flags.ts
- M7 Notifications Brief
- exports
- canSeeBug
- subpathExports.test.ts
- mfaLockEnforcement.test-int.ts
- fieldValues.ts
- schemas/bug.ts
- buildCustomFieldsSchema.test.ts
- api.ts
- M9 Implementation Brief — Web UI
- impersonation.test.ts
- bugVisibilityOverrides.test.ts
- radiusClient.ts
- API contract harness (Bugzilla 5.2 parity)
- openapi.test-int.ts
- dataDriven.ts
- cli.ts
- ref_node_url
- ref_node_fs
- pv2-018 Task 23 — Bugzilla REST v1 compatibility layer
- schemas/flag.ts
- params/registry.ts
- infra/params.ts
- quicksearch.ts
- Bugzilla 5.2 Parity Matrix — Index
- M3 — Bug features
- run.ts
- server.ts
- booleanChart.properties.test.ts
- enabled.test.ts
- feature.ts
- Typezilla Parallel Plan — Full Bugzilla Parity (pv2)
- Importer fidelity harness (M0 task 3)
- voteSearch.test-int.ts
- fidelity.test-int.ts
- bugzilla-5.2-matrix.md
- noDefaultExport.ts
- noItems.ts
- M6 — API contracts
- whines.ts
- M2 — Admin configuration
- MysqlSourceReader
- ref_vitest
- M4 — Search, lists and reports
- compose.test.ts
- locale.test.ts
- createUser
- requireAuth

## God Nodes (most connected - your core abstractions)
1. `prisma` - 171 edges
2. `createUser()` - 155 edges
3. `createTaxonomy()` - 143 edges
4. `insertBug()` - 122 edges
5. `NotFoundError` - 115 edges
6. `createGroupRow()` - 99 edges
7. `ValidationError` - 97 edges
8. `buildApp()` - 97 edges
9. `addToGroup()` - 84 edges
10. `restRoutes()` - 78 edges

## Surprising Connections (you probably didn't know these)
- `Wave 1 (parallel)` --references--> `validateTransition()`  [INFERRED]
  docs/plans/pv3-019-parallel-plan.md → packages/shared/src/workflow/index.ts
- `Playwright setup notes` --references--> `startMysqlOnce()`  [INFERRED]
  docs/plans/v1-010-m9-brief.md → apps/server/test/helpers/db.ts
- `4. cc / votes adapters, product / user / field` --references--> `removeVote()`  [INFERRED]
  docs/plans/pv2-018-task23-compat.md → apps/server/src/repositories/voteRepository.ts
- `M1 — Security and data model (tasks 8–21)` --references--> `canSeeBug()`  [INFERRED]
  docs/parity/bugzilla-5.2-matrix.md → packages/shared/src/permissions/bugVisibility.ts
- `3. Bug routes and response shapes` --references--> `fromBugzillaBugInput()`  [INFERRED]
  docs/plans/pv2-018-task23-compat.md → apps/server/src/routes/compatAdapters.ts

## Import Cycles
- 2-file cycle: `packages/shared/src/permissions/bugVisibility.ts -> packages/shared/src/permissions/index.ts -> packages/shared/src/permissions/bugVisibility.ts`

## Hyperedges (group relationships)
- **Post-v1 milestone sequence M1-M5** — docs_plans_pv1_011_post_v1_brief_m1_parity_fields, docs_plans_pv1_011_post_v1_brief_m2_importer, docs_plans_pv1_011_post_v1_brief_m3_custom_fields, docs_plans_pv1_011_post_v1_brief_m4_reports_whining, docs_plans_pv1_011_post_v1_brief_m5_voting [EXTRACTED 1.00]
- **v1 rebuild milestone briefs implementing the rebuild plan** — docs_plans_v1_001_typezilla_rebuild_rebuild_plan, docs_plans_v1_002_m0_m1_brief_m0_m1_brief, docs_plans_v1_003_m2_brief_identity_sessions, docs_plans_v1_004_m3_brief_permission_engine_brief, docs_plans_v1_005_m4_brief_bug_lifecycle_brief, docs_plans_v1_006_m5_brief_attachments_flags_brief, docs_plans_v1_007_m6_brief_search_brief, docs_plans_v1_008_m7_brief_notifications_brief, docs_plans_v1_009_m8_brief_rest_hardening_brief [EXTRACTED 1.00]
- **Whining feature stack: scheduler, at-most-once sends, user-facing docs** — readme_whining, docs_plans_pv1_014_m4_brief_whine_scheduler, docs_plans_pv1_014_m4_brief_at_most_once_sends [INFERRED 0.85]

## Communities (154 total, 12 thin omitted)

### Community 0 - "customFieldRepository.ts"
Cohesion: 0.08
Nodes (34): ValidationError, assertAttachmentSize(), addCustomFieldOption(), afterValue(), assertField(), assertProductsExist(), assertVisibilityControl(), beforeValue() (+26 more)

### Community 1 - "bugGroupsDerivedRead.test-int.ts"
Cohesion: 0.10
Nodes (21): createSavedSearch(), createWhine(), assignBugToGroup(), createBugGroupRow(), restrictedPairFixture(), seedDueWhineOn(), authed(), chart (+13 more)

### Community 2 - "importWriters.ts"
Cohesion: 0.13
Nodes (28): bugBatch(), Ctx, fetchFixtureBlob(), FIXTURE_BLOBS, importAttachments(), importBugs(), importTaxonomy(), importThroughBugs() (+20 more)

### Community 3 - "Typezilla Rebuild Plan"
Cohesion: 0.09
Nodes (18): Permission Engine Design, Typezilla Rebuild Plan, Monorepo Layout, Test Strategy, Bug Workflow State Machine, M2 Identity and Sessions Brief, Permission Property Invariants, M3 Permission Engine Brief (+10 more)

### Community 4 - "compat.ts"
Cohesion: 0.12
Nodes (40): getVoteState(), body(), bugNames(), COMPAT_COLUMNS, compatRoutes(), parseIdOrAlias(), Query, queryInt() (+32 more)

### Community 5 - "prismaCode"
Cohesion: 0.16
Nodes (24): createClassification(), deleteClassification(), listClassifications(), updateClassification(), assertProduct(), createMilestone(), deleteMilestone(), MilestoneInput (+16 more)

### Community 6 - "ref_zod"
Cohesion: 0.27
Nodes (7): createProductSchema, GROUP_CONTROLS, groupControlSchema, productGroupControlSchema, votePolicySchema, BugVoteCount, castVoteSchema

### Community 7 - "permissionRepository.ts"
Cohesion: 0.07
Nodes (31): BugChange, ActivityRow, AttachmentRow, CommentRow, findBug(), isInsider(), loadBugExport(), clauseToCondition() (+23 more)

### Community 8 - "ldapClient.ts"
Cohesion: 0.11
Nodes (30): bind(), boundConnections, cacheKey(), Connection, encodeLength(), enumerated(), integer(), ldapMessage() (+22 more)

### Community 9 - "firstParam"
Cohesion: 0.15
Nodes (33): ActivatePage(), Classification, ClassificationsPage(), CustomFieldsPage(), Named, FlagTypesPage(), Keyword, KeywordsPage() (+25 more)

### Community 10 - "mysql"
Cohesion: 0.05
Nodes (37): context, dockerfile, mailpit, mysql, DATABASE_URL, HOST, MYSQL_DATABASE, MYSQL_PASSWORD (+29 more)

### Community 11 - "rest.ts"
Cohesion: 0.05
Nodes (38): getPreferences(), assertNoStrandedBugs(), findTransition(), getWorkflowDefinition(), pairKey(), saveWorkflowDefinition(), WorkflowDb, addCommentBody (+30 more)

### Community 12 - "createTaxonomy"
Cohesion: 0.06
Nodes (53): createAttachment(), setSystemParameter(), addToGroup(), createGroupRow(), setControl(), decoyFixture(), file(), adminGroup() (+45 more)

### Community 13 - "ReportBuilder"
Cohesion: 0.07
Nodes (19): EntityCounts, ImportReport, ImportWarning, ReportBuilder, BUG, lookups, Recorded, run() (+11 more)

### Community 14 - "bugs.ts"
Cohesion: 0.05
Nodes (40): ACTIVITY_FIELD_NAMES, ActivityLookups, ActivityRow, EMAIL_FIELDS, mapActivity(), BugLookups, BugRow, mapBug() (+32 more)

### Community 15 - "actions.ts"
Cohesion: 0.15
Nodes (50): addCcAction(), addCommentAction(), addDependencyAction(), adminCrud(), adoptSessionCookie(), controlField(), createBugAction(), createClassificationAction() (+42 more)

### Community 16 - "ref_mysql2"
Cohesion: 0.08
Nodes (32): getActivationToken(), ADMIN, API, loginAs(), PASSWORD, USER, dependencies, next@^16.4.6 (+24 more)

### Community 17 - "restRoutes"
Cohesion: 0.12
Nodes (34): recordActivity(), addCc(), listCc(), removeCc(), BugListQuery, customFieldValue(), customFieldValues(), getBug() (+26 more)

### Community 18 - "loginAs"
Cohesion: 0.07
Nodes (29): loginAs(), authorOwnsAttachment(), editorAuthoredAttachmentOnOthersBug(), insertAttachment(), spies, base32Decode(), codeFor(), enrollAndActivate() (+21 more)

### Community 19 - "mfaRepository.ts"
Cohesion: 0.12
Nodes (37): base32Decode(), base32Encode(), generateTotpSecret(), otpauthUrl(), totpAt(), RFC-6238, verifyTotp(), verifyTotpStep() (+29 more)

### Community 20 - "customFieldWrite.test-int.ts"
Cohesion: 0.07
Nodes (17): createCustomField(), invalidate(), authedHeaders(), seed(), mkFields(), authHeaders(), mkFields(), seedShapes() (+9 more)

### Community 21 - "savedSearch.test.ts"
Cohesion: 0.15
Nodes (8): convertSavedSearch(), expectedChart(), row, users, load(), collectWarnings(), Warning, lookups

### Community 22 - "systemParameterRepository.ts"
Cohesion: 0.13
Nodes (24): applyRegistrationPolicy(), Complexity, COMPLEXITY_RULES, configuredComplexity(), loginPasswordNeedsChange(), parseRegexpParam(), escapeHtml(), fastify (+16 more)

### Community 23 - "ldap.ts"
Cohesion: 0.09
Nodes (25): INVALID_CREDENTIALS, isLocalAccount(), signInDirectoryAccount(), filterAttributes(), LdapFilter, matchesFilter(), parseLdapFilter(), parseOne() (+17 more)

### Community 24 - "sendBugMail"
Cohesion: 0.09
Nodes (6): sendMail, state, sendMail, state, sendMail, state

### Community 25 - "shared/package.json"
Cohesion: 0.19
Nodes (13): dependencies, zod@^4.6.7, devDependencies, fast-check@^4.10.2, @types/node@^26.6.6, typescript@^5.9.3, @types/node, typescript (+5 more)

### Community 26 - "importRun.ts"
Cohesion: 0.06
Nodes (34): failingSource(), fakeSource(), FakeSourceOptions, fullColumns(), Row, SchemaColumn, fixtureSql(), FROZEN (+26 more)

### Community 27 - "writers/customFields.ts"
Cohesion: 0.11
Nodes (19): SourceReader, CustomFieldType, inferType(), isBoolean(), isDate(), mapFieldType(), MappedFieldType, MergedOption (+11 more)

### Community 28 - "helpers/db.ts"
Cohesion: 0.07
Nodes (24): mysql-memory-server@^1.17.0, bootStandalone(), bootWorkerDb(), defaultDeps, MySQLDB, resolveWorkerId(), schemaNameForWorker(), schemaNameFromUrl() (+16 more)

### Community 29 - "xml.ts"
Cohesion: 0.09
Nodes (35): ATTACHMENT_CONTAINERS, ATTACHMENT_SCALARS, AttachmentRow, BUG_CONTAINERS, BUG_SCALARS, BugRow, buildTree(), CcRow (+27 more)

### Community 30 - "booleanChartCustomFields.test.ts"
Cohesion: 0.19
Nodes (10): booleanChartSchema, compileChart(), OPERATORS, one(), single(), one(), single(), cf() (+2 more)

### Community 31 - "permissions/index.ts"
Cohesion: 0.16
Nodes (15): canConfirmBug(), canEditBug(), canEnterBug(), canSeeComment(), canSeeProduct(), ControlFlag, Controls, GroupIds (+7 more)

### Community 32 - "errors.ts"
Cohesion: 0.15
Nodes (13): WatchError, addWatch(), getWatchers(), getWatching(), removeWatch(), assertKnownRecipients(), CreateWhineInput, dedupeRecipients() (+5 more)

### Community 33 - "sendBugMail"
Cohesion: 0.14
Nodes (16): sendBugMail(), addComment(), 1.2 `/rest/*` in `apps/server/src/routes/products.ts`, 1.3 Non-`/rest` in `apps/server/src/routes/auth.ts`, 1. Current HTTP surface (authoritative line numbers), 4. Extension-hook seams (the shortlist for Task 18), 6. Recommendations (cheap aliases vs intentional deviations), 7. Open questions for the orchestrator / Task 23 (+8 more)

### Community 34 - "mail.locale.test.ts"
Cohesion: 0.09
Nodes (18): bugAfterUpdate, BugAfterUpdateContext, bugBeforeUpdate, BugBeforeUpdateContext, HookHandler, hooks, HookUnregister, HookVetoError (+10 more)

### Community 35 - "transform/groups.ts"
Cohesion: 0.18
Nodes (14): CONTROL_VALUES, flattenGroups(), GroupGroupRow, GroupRow, mapGroup(), mapGroupName(), UserGroupRow, mapUser() (+6 more)

### Community 36 - "ValidationError"
Cohesion: 0.22
Nodes (14): addMember(), createGroup(), grantMembership(), removeMember(), requireBless(), setGroupMfaRequirement(), setGroupVisibility(), updateGroup() (+6 more)

### Community 37 - "steps"
Cohesion: 0.15
Nodes (16): runs-on, steps, jobs, e2e, test, name, on, pull_request (+8 more)

### Community 38 - "server/package.json"
Cohesion: 0.13
Nodes (18): @fastify/swagger@^9.9.2, tsx@^4.23.15, devDependencies, @apidevtools/swagger-parser@^13.1.0, @types/bcrypt@^6.0.0, @types/nodemailer@^8.0.2, typescript@^5.9.3, vitest@^5.0.5 (+10 more)

### Community 39 - "bugRepository.ts"
Cohesion: 0.06
Nodes (30): InvalidReferenceError, WorkflowError, runBugAfterUpdateHooks(), assertChangeParams(), assertMilestoneInProduct(), assertOk(), assertReferencesExist(), BugPatch (+22 more)

### Community 40 - "scheduler.ts"
Cohesion: 0.23
Nodes (17): getPreferencesForUsers(), buildWhineMail(), claimTick(), MAIL_COLUMNS, nagStaleAssignees(), periodSlot(), releaseTick(), runDueWhines() (+9 more)

### Community 41 - "bugVisibility.test.ts"
Cohesion: 0.22
Nodes (6): VisibilityControl, BugVisibilityContext, CONTROL_VALUES, distinctIds(), groupsAndOutsideUser(), userIdOutsideGroups()

### Community 42 - "package.json"
Cohesion: 0.12
Nodes (17): devDependencies, typescript@^5.9.3, vitest@^5.0.5, typescript, vitest, name, packageManager, private (+9 more)

### Community 43 - "writers/taxonomy.ts"
Cohesion: 0.20
Nodes (10): mapControlValue(), diffVisibility(), GroupControlRow, mapGroupControl(), ClassificationRow, mapClassification(), Named, TaxonomyInput (+2 more)

### Community 44 - "booleanChart.ts"
Cohesion: 0.18
Nodes (14): BooleanChartGroup, BugWhere, CHART_FIELDS, compileCondition(), compileCustomCondition(), Condition, conditionSchema, customEqualsLeaf() (+6 more)

### Community 45 - "authRepository.ts"
Cohesion: 0.11
Nodes (32): sessionCookieSettings(), activateUser(), AUTH_PROVIDER_LOCAL, bcryptRounds(), confirmEmailChange(), createApiKey(), forgotPassword(), getDummyHash() (+24 more)

### Community 46 - "dependencies"
Cohesion: 0.09
Nodes (23): dependencies, bcrypt@^6.0.0, fastify@^5.12.7, @fastify/cookie@^11.1.3, @fastify/multipart@^10.1.5, @fastify/rate-limit@^11.2.1, @fastify/swagger-ui@^6.1.2, fastify-type-provider-zod@^7.0.0 (+15 more)

### Community 47 - "errorEnvelope.ts"
Cohesion: 0.13
Nodes (23): errorEnvelope(), HttpError, registerErrorEnvelope(), showsDebug(), toStatus(), applyCreateParams(), assertGroupChangeAllowed(), inGroupParam() (+15 more)

### Community 48 - "runtimeContracts.test.ts"
Cohesion: 0.12
Nodes (8): here, referencedKeys(), SRC_ROOTS, tsFiles(), here, tsFilesUnderApp(), catalog, en

### Community 49 - "savedSearchRepository.ts"
Cohesion: 0.19
Nodes (18): getSetting(), getSettingValue(), listSettings(), SELECT, setSettingDefault(), deleteUser(), present(), searchUsers() (+10 more)

### Community 50 - "resolveRecipients"
Cohesion: 0.17
Nodes (11): BugForRecipients, resolveRecipients(), bug, base, base, The plan, Wave 1 (parallel — all red tests + recon; no two tasks touch the same file), Wave 2 (depends on 1 — green for wave-1 behaviors; builders need their red tests to exist) (+3 more)

### Community 51 - "M6 Search and Bug Lists Brief"
Cohesion: 0.15
Nodes (9): Whine Scheduler, Boolean Chart Query Builder, CSV Export Function, Quicksearch Parser, Saved Searches, M6 Search and Bug Lists Brief, CSV Export, Grouped-Count Reports (+1 more)

### Community 52 - "Bugzilla 5.2 WebService Method Inventory (M0 task 1c)"
Cohesion: 0.15
Nodes (13): Bugzilla 5.2 WebService Method Inventory (M0 task 1c), Bugzilla::WebService::Bug, Bugzilla::WebService::BugUserLastVisit, Bugzilla::WebService::Bugzilla, Bugzilla::WebService::Classification, Bugzilla::WebService::Component, Bugzilla::WebService::FlagType, Bugzilla::WebService::Group (+5 more)

### Community 54 - "M2 Importer Implementation Brief"
Cohesion: 0.18
Nodes (9): Bugzilla 5 Test Fixture, Golden Import Snapshot, ImportMap Id Mapping, Import Report, M2 Importer Implementation Brief, M2 Outcome Notes, Import Preflight Checks, Source Charset Modes (+1 more)

### Community 55 - "reportRepository.ts"
Cohesion: 0.10
Nodes (17): currentActor(), ActivityChange, activityEntry(), activityValue(), CustomFieldView, customGroupValue(), CustomValueRow, Report (+9 more)

### Community 56 - "reports/page.tsx"
Cohesion: 0.31
Nodes (6): GROUP_BY_FIELDS, Report, ReportGroup, ReportsPage(), SavedSearch, barWidth()

### Community 57 - "ref_node_path"
Cohesion: 0.07
Nodes (22): ContractCase, ContractFixture, loadFixtures(), normalizeVolatile(), typezillaPath(), VOLATILE, VOLATILE_KEYS, ADMIN (+14 more)

### Community 58 - "flagRepository.ts"
Cohesion: 0.14
Nodes (17): addFlagExclusion(), addFlagInclusion(), addTarget(), FlagTypePatch, removeFlagExclusion(), removeFlagInclusion(), removeTarget(), TargetList (+9 more)

### Community 59 - "NotFoundError"
Cohesion: 0.11
Nodes (30): ForbiddenError, NotFoundError, assertAttachmentVisible(), authorizeAttachmentEdit(), deleteAttachment(), FIELD_NAMES, getAttachment(), isAdminMember() (+22 more)

### Community 60 - "products.ts"
Cohesion: 0.19
Nodes (12): assertComponent(), assertProduct(), componentInclude, ComponentInput, createComponent(), deleteComponent(), serializeComponent(), updateComponent() (+4 more)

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
Cohesion: 0.20
Nodes (7): AttachmentRow, mapAttachment(), AttachmentInput, harness(), lookups, lookups, row

### Community 67 - "run/page.tsx"
Cohesion: 0.18
Nodes (12): Classification, Component, Named, Product, ProductEditPage(), BugRow, RunSavedSearchPage(), BugRow (+4 more)

### Community 68 - "Typezilla"
Cohesion: 0.22
Nodes (3): Bugzilla 5 Importer, Custom Fields, Typezilla

### Community 69 - "bz52.web"
Cohesion: 0.09
Nodes (22): context, dockerfile, build, environment, image, tmpfs, volumes, build (+14 more)

### Community 70 - "transport.ts"
Cohesion: 0.09
Nodes (35): nodemailer@^10.2.0, createEnvTransport(), deliver(), flushMailQueue(), getTransport(), isOn(), MailTransport, queue (+27 more)

### Community 71 - "releaseCheck.ts"
Cohesion: 0.29
Nodes (9): CacheConfig, cacheGet(), cacheKey(), cacheSet(), exchange(), pickServer(), fetchText(), lastAttempt (+1 more)

### Community 72 - "schemas/customFields.ts"
Cohesion: 0.13
Nodes (15): CUSTOM_FIELD_TYPES, CustomFieldInput, customFieldInputSchema, customFieldNameSchema, CustomFieldOptionInput, customFieldOptionInputSchema, CustomFieldType, customFieldTypeSchema (+7 more)

### Community 73 - "paramAuth.ts"
Cohesion: 0.10
Nodes (22): AuthProvider, fastify, FastifyInstance, getAuthProvider(), ldapEnvConfig(), parseRoleMap(), LDAP_PARAMS, ldapOverrides() (+14 more)

### Community 74 - "Custom Field EAV Storage"
Cohesion: 0.29
Nodes (5): M3 Custom Fields, Runtime Zod Schema Builder, Custom Field EAV Storage, M3 Custom Fields Implementation Brief, M3 Outcome Notes

### Community 75 - "install.sh"
Cohesion: 0.52
Nodes (6): die(), info(), prompt(), install.sh script, success(), warn()

### Community 76 - "createTaxonomy"
Cohesion: 0.06
Nodes (41): createComponent(), createTaxonomy(), insertBug(), makeBugs(), setup(), file(), makeBug(), setup() (+33 more)

### Community 77 - "allowBuilds"
Cohesion: 0.29
Nodes (6): allowBuilds, bcrypt, esbuild, prisma, @prisma/engines, packages

### Community 78 - "src/index.ts"
Cohesion: 0.09
Nodes (16): VERSION, createAttachmentSchema, EditCommentInput, editCommentSchema, ListCommentsQuery, listCommentsQuerySchema, addMemberSchema, createGroupSchema (+8 more)

### Community 79 - "src/db.ts"
Cohesion: 0.05
Nodes (41): adapter, CORE_GROUPS, ensureCoreGroups(), primary, prisma, runSeed(), clearSentMails(), getSentMails() (+33 more)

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
Cohesion: 0.18
Nodes (12): @prisma/adapter-mariadb@^7.10.1, getDatabaseUrl(), registerInfraEffects(), clients, closeShadowClients(), runWithShadow(), SHADOW_MODELS, shadowClientFor() (+4 more)

### Community 85 - "fixtures.ts"
Cohesion: 0.10
Nodes (12): createProduct(), createSessionFor(), Taxonomy, authHeaders(), authed(), mk(), mkSelect(), useValue() (+4 more)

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
Cohesion: 0.13
Nodes (16): FeatureCatalog, loadFeatureCatalogs(), mergeFeatureCatalogs(), fromAcceptLanguage(), resolveLocale(), Catalog, Locale, localeSchema (+8 more)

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
Cohesion: 0.21
Nodes (10): base32Decode(), challengeRow(), codeFor(), enrollAndActivate(), passwordLoginForMfa(), post(), STEP, T0 (+2 more)

### Community 96 - "nav/registry.ts"
Cohesion: 0.36
Nodes (6): navItems, loadNavItems(), NavItemModule, navItemsFor(), NavAudience, NavItem

### Community 97 - "ConflictError"
Cohesion: 0.24
Nodes (9): ConflictError, assertVisibilityValue(), BUG_COLUMN, createFieldValue(), deleteFieldValue(), findOrThrow(), listFieldValues(), updateFieldValue() (+1 more)

### Community 102 - "[id]/page.tsx"
Cohesion: 0.13
Nodes (20): CustomFieldInputs(), Activity, BugPage(), Comment, Flag, ProductWithMilestones, inFlightPolicy, productPolicy() (+12 more)

### Community 103 - "csv.properties.test.ts"
Cohesion: 0.23
Nodes (6): bugsToCSV(), cell(), RFC-4180, cell, RFC-4180, RFC-4180

### Community 104 - "Typezilla Parallel Plan — Full Bugzilla 5.2 Parity (pv3)"
Cohesion: 0.12
Nodes (16): M0 — Specification and harnesses, M5 — Mail, M7 — Importer and XML completeness, Risks and mitigations, Rules for every subagent prompt, Scope and acceptance criteria, Typezilla Parallel Plan — Full Bugzilla 5.2 Parity (pv3), Wave 1 (parallel) (+8 more)

### Community 105 - "flags.ts"
Cohesion: 0.13
Nodes (17): FlagRow, FlagTargetRow, FlagTypeRow, mapFlag(), mapFlagType(), FlagsInput, FlagTargetsInput, fakeDb() (+9 more)

### Community 106 - "M7 Notifications Brief"
Cohesion: 0.50
Nodes (3): Bugmail Composer, Email Preferences, M7 Notifications Brief

### Community 107 - "exports"
Cohesion: 0.20
Nodes (10): exports, ./i18n, ./import/xml, ./params, ./permissions, ./permissions/bugVisibility, ./search, ./votes (+2 more)

### Community 108 - "canSeeBug"
Cohesion: 0.18
Nodes (12): M1 — Security and data model, M8 — Final checks, Wave 2 (depends on 3, 5, 7), Wave 37 (depends on 112), Wave 38 (depends on 113–116), Wave 3 (depends on 8–13), Wave 4 (depends on 14, 15), Wave 5 (depends on 17) (+4 more)

### Community 109 - "subpathExports.test.ts"
Cohesion: 0.23
Nodes (7): COLUMNS, DEFAULT_COLUMNS, SORTABLE_COLUMNS, canCast(), exceedsBudget(), remainingBudget(), shouldAutoConfirm()

### Community 110 - "mfaLockEnforcement.test-int.ts"
Cohesion: 0.06
Nodes (39): TestUser, base32Decode(), codeFor(), enrollAndActivate(), passwordLoginForMfa(), post(), STEP, T0 (+31 more)

### Community 111 - "fieldValues.ts"
Cohesion: 0.38
Nodes (5): EDITABLE_FIELD_NAMES, EditableFieldName, editableFieldNameSchema, FieldValueInput, fieldValueInputSchema

### Community 112 - "schemas/bug.ts"
Cohesion: 0.17
Nodes (6): alias, CreateBugInput, createBugSchema, isoDate, validPayload, base

### Community 113 - "buildCustomFieldsSchema.test.ts"
Cohesion: 0.20
Nodes (10): buildCustomFieldsSchema(), isClear(), all, create(), due, flag, tags, team (+2 more)

### Community 114 - "api.ts"
Cohesion: 0.09
Nodes (21): config, GET(), GET(), BUG_SORTS, BugListPage(), BugRow, toInt(), ImpersonationBanner() (+13 more)

### Community 115 - "M9 Implementation Brief — Web UI"
Cohesion: 0.22
Nodes (8): Conventions, Environment variables for apps/web, M9 Implementation Brief — Web UI, New packages in apps/web, Next.js app setup in `apps/web/`, Playwright e2e tests (`apps/web/e2e/`), Playwright setup notes, Scope

### Community 116 - "impersonation.test.ts"
Cohesion: 0.25
Nodes (6): ADMIN, adminSession, db, impersonationSession, inject(), TARGET

### Community 117 - "bugVisibilityOverrides.test.ts"
Cohesion: 0.32
Nodes (4): ProductGroupControlRecord, Ctx, ctx(), reporterAndCc()

### Community 118 - "radiusClient.ts"
Cohesion: 0.22
Nodes (11): authenticateRadius(), loginInput, RadiusConfig, attribute(), hidePassword(), md5(), parseServer(), radiusAuthenticate() (+3 more)

### Community 119 - "API contract harness (Bugzilla 5.2 parity)"
Cohesion: 0.33
Nodes (5): API contract harness (Bugzilla 5.2 parity), Fixtures, Layout, Recording fixtures from the live 5.2 reference, Running the replay (offline, deterministic)

### Community 121 - "dataDriven.ts"
Cohesion: 0.06
Nodes (35): 2026-11-20 — M0 Wave 1, Corrections made during orchestrator verification, Delegation outcomes, M1 execution and first gate, M2 implementation and working gate, Next work, pv3 execution log, Reference environment (+27 more)

### Community 122 - "cli.ts"
Cohesion: 0.08
Nodes (23): CliDeps, defaultSource(), errorText(), issueLines(), Out, printReport(), runCli(), Source (+15 more)

### Community 123 - "ref_node_url"
Cohesion: 0.05
Nodes (51): FIXTURE_DIR, fixtureDbName(), loadBugzillaFixture(), scratchDbName(), startMysqlOnceForWorker(), BRIEF_TABLES, Fixture, load() (+43 more)

### Community 124 - "ref_node_fs"
Cohesion: 0.43
Nodes (4): FeatureRouteModule, featureRoutes(), loadFeatureRouteModules(), fixtureDir

### Community 125 - "pv2-018 Task 23 — Bugzilla REST v1 compatibility layer"
Cohesion: 0.29
Nodes (6): 1. Auth (Bugzilla credential forms), 2. login / logout / valid_login, 3. Bug routes and response shapes, 4. cc / votes adapters, product / user / field, 5. Intentional deviations (documented, not chased), pv2-018 Task 23 — Bugzilla REST v1 compatibility layer

### Community 126 - "schemas/flag.ts"
Cohesion: 0.43
Nodes (5): CreateFlagTypeInput, createFlagTypeSchema, FlagStatus, flagStatusSchema, setFlagSchema

### Community 127 - "params/registry.ts"
Cohesion: 0.15
Nodes (11): loadParamsTransform(), PARAM_NAMES, PARAM_PANELS, PARAM_REGISTRY, PARAMS, ParamSpec, ParamType, ValidatedParam (+3 more)

### Community 128 - "infra/params.ts"
Cohesion: 0.40
Nodes (5): INFRA_PARAMS, InfraParams, loadInfraParams(), perRequest, readInfraParams()

### Community 129 - "quicksearch.ts"
Cohesion: 0.38
Nodes (5): ChartField, FIELDS, isField(), parseQuickSearch(), SearchClause

### Community 130 - "Bugzilla 5.2 Parity Matrix — Index"
Cohesion: 0.40
Nodes (5): Assessment progress, Bugzilla 5.2 Parity Matrix — Index, Owning milestone/task explanation, Scope definitions, Status of this index

### Community 131 - "M3 — Bug features"
Cohesion: 0.29
Nodes (7): M3 — Bug features, Wave 13 (depends on 44), Wave 14 (depends on 45–52), Wave 15 (depends on 53), Wave 16 (depends on 56–59), Wave 17 (depends on 60), Wave 18 (depends on 54–62)

### Community 132 - "run.ts"
Cohesion: 0.09
Nodes (37): PreflightError, DRY_RUN_TABLES, ImportStageError, runImport(), mapFlagTarget(), mapGroupInheritance(), planParameters(), NamedQueryRow (+29 more)

### Community 133 - "server.ts"
Cohesion: 0.18
Nodes (7): SEED_PASSWORD, StartOptions, startServer(), startMysqlOnce(), Running, API_PORT, globalSetup()

### Community 134 - "booleanChart.properties.test.ts"
Cohesion: 0.40
Nodes (4): chart, condition, field, operator

### Community 135 - "enabled.test.ts"
Cohesion: 0.50
Nodes (3): ENV_KEYS, load(), saved

### Community 137 - "Typezilla Parallel Plan — Full Bugzilla Parity (pv2)"
Cohesion: 0.50
Nodes (3): Context for the executing session, Execution notes for the orchestrating session, Typezilla Parallel Plan — Full Bugzilla Parity (pv2)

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

### Community 144 - "M6 — API contracts"
Cohesion: 0.29
Nodes (7): M6 — API contracts, Wave 28 (depends on 94; extends task 2), Wave 29 (depends on 95–99), Wave 30 (depends on 100), Wave 31 (depends on 102, 103), Wave 32 (depends on 104, 105), Wave 33 (depends on 101, 106)

### Community 146 - "M2 — Admin configuration"
Cohesion: 0.29
Nodes (7): M2 — Admin configuration, Wave 10 (depends on 33–39), Wave 11 (depends on 40, 41), Wave 12 (depends on 42, 43), Wave 7 (depends on 21; uses task 6), Wave 8 (depends on 22–29), Wave 9 (depends on 30–32)

### Community 147 - "MysqlSourceReader"
Cohesion: 0.09
Nodes (21): SourceCharset, existing(), EXPECTED_CHARSET, ids(), PreflightResult, runPreflight(), COLUMN_ALTERNATES, isCfName() (+13 more)

### Community 148 - "ref_vitest"
Cohesion: 0.08
Nodes (25): buildApp(), firstHeader(), loggerConfig(), normalize(), resolveClientIp(), creds, post(), registered() (+17 more)

### Community 149 - "M4 — Search, lists and reports"
Cohesion: 0.40
Nodes (5): M4 — Search, lists and reports, Wave 19 (depends on 63), Wave 20 (depends on 64–71), Wave 21 (depends on 72–75), Wave 22 (depends on 76–81)

### Community 150 - "compose.test.ts"
Cohesion: 0.27
Nodes (7): compose(), install(), read(), readme(), around(), README, text()

### Community 151 - "locale.test.ts"
Cohesion: 0.50
Nodes (3): NOW, sent, state

### Community 159 - "createUser"
Cohesion: 0.06
Nodes (30): FIXTURES_DIR, SeedContext, SEEDS, seedUser(), createApiKeyFor(), createUser(), authed(), many() (+22 more)

### Community 163 - "requireAuth"
Cohesion: 0.06
Nodes (39): headerName(), headerValue(), resolveEnvUser(), USER_SELECT, ActorContext, runWithActor(), storage, fastify (+31 more)

## Knowledge Gaps
- **52 isolated node(s):** `RFC-4180`, `RFC-4180`, `RFC-4180`, `RFC-6238`, `RFC-2865` (+47 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 1230 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **12 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `prisma` connect `src/db.ts` to `infra/params.ts`, `customFieldRepository.ts`, `importWriters.ts`, `bugGroupsDerivedRead.test-int.ts`, `run.ts`, `server.ts`, `prismaCode`, `permissionRepository.ts`, `compat.ts`, `rest.ts`, `fidelity.test-int.ts`, `createTaxonomy`, `voteSearch.test-int.ts`, `restRoutes`, `loginAs`, `MysqlSourceReader`, `mfaRepository.ts`, `ref_vitest`, `systemParameterRepository.ts`, `ldap.ts`, `customFieldWrite.test-int.ts`, `importRun.ts`, `helpers/db.ts`, `createUser`, `errors.ts`, `mail.locale.test.ts`, `requireAuth`, `ValidationError`, `bugRepository.ts`, `scheduler.ts`, `authRepository.ts`, `errorEnvelope.ts`, `savedSearchRepository.ts`, `reportRepository.ts`, `flagRepository.ts`, `NotFoundError`, `products.ts`, `transport.ts`, `paramAuth.ts`, `createTaxonomy`, `fixtures.ts`, `mfaPersistence.test-int.ts`, `ConflictError`, `mfaLockEnforcement.test-int.ts`, `cli.ts`?**
  _High betweenness centrality (0.070) - this node is a cross-community bridge._
- **Are the 10 inferred relationships involving `insertBug()` (e.g. with `makeBug()` and `makeBug()`) actually correct?**
  _`insertBug()` has 10 INFERRED edges - model-reasoned connections that need verification._
- **What connects `RFC-4180`, `RFC-4180`, `RFC-4180` to the rest of the system?**
  _52 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `customFieldRepository.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.07536231884057971 - nodes in this community are weakly interconnected._
- **Why does `canSeeBug()` connect `canSeeBug` to `bugVisibility.test.ts`, `bugs.ts`, `M1–M8 task index (from `docs/plans/pv3-019-parallel-plan.md`)`, `bugVisibilityOverrides.test.ts`, `permissions/index.ts`?**
  _High betweenness centrality (0.054) - this node is a cross-community bridge._
- **Should `bugGroupsDerivedRead.test-int.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.10114942528735632 - nodes in this community are weakly interconnected._
- **Why does `Typezilla Parallel Plan — Full Bugzilla 5.2 Parity (pv3)` connect `Typezilla Parallel Plan — Full Bugzilla 5.2 Parity (pv3)` to `M3 — Bug features`, `canSeeBug`, `M6 — API contracts`, `M2 — Admin configuration`, `M4 — Search, lists and reports`?**
  _High betweenness centrality (0.039) - this node is a cross-community bridge._