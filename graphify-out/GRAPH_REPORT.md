# Graph Report - typezilla  (2026-11-22)

## Corpus Check
- 593 files · ~381,148 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 12 file(s) not represented in the graph (top: (none) 6, .example 2, .toml 1)

## Summary
- 3362 nodes · 9715 edges · 142 communities (131 shown, 11 thin omitted)
- Extraction: 97% EXTRACTED · 3% INFERRED · 0% AMBIGUOUS · INFERRED: 270 edges (avg confidence: 0.9)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `7c07dec4`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- ValidationError
- e2e/helpers.ts
- importWriters.ts
- Typezilla Rebuild Plan
- compat.ts
- ConflictError
- src/index.ts
- bugExportRepository.ts
- ldapClient.ts
- firstParam
- mysql
- rest.ts
- fixtures.ts
- ReportBuilder
- bugs.ts
- actions.ts
- context.ts
- bugGroupsDerivedRead.test-int.ts
- transport.ts
- mfaRepository.ts
- transform/activity.ts
- workflow.ts
- loginAs
- ldapClient.test.ts
- attachmentRepository.ts
- shared/package.json
- importRun.ts
- writers/customFields.ts
- services.test-int.ts
- xml.ts
- booleanChartCustomFields.test.ts
- permissions/index.ts
- ldap.ts
- server.ts
- mail.locale.test.ts
- transform/groups.ts
- writers/taxonomy.ts
- steps
- server/package.json
- bugRepository.ts
- scheduler.ts
- schemas/bug.ts
- package.json
- mail.locale.test.ts
- booleanChart.ts
- authRepository.ts
- dependencies
- t.ts
- product.ts
- NotFoundError
- bugmail.ts
- M6 Search and Bug Lists Brief
- Bugzilla 5.2 WebService Method Inventory (M0 task 1c)
- InMemoryImportMap
- M2 Importer Implementation Brief
- restRoutes
- reports/page.tsx
- releaseCheck.ts
- recoveryCounter.test-int.ts
- schemas/flag.ts
- MysqlSourceReader
- compilerOptions
- Typezilla Status
- Bugzilla 5.2 Parameter Inventory (Reference Only)
- cadence.ts
- compilerOptions
- bugVisibility.test.ts
- groups/page.tsx
- Typezilla
- bz52.web
- M9 Implementation Brief — Web UI
- 2026-11-20 — M0 Wave 1
- schemas/customFields.ts
- paramAuth.ts
- Custom Field EAV Storage
- install.sh
- transport.ts
- allowBuilds
- adminUsers.test.ts
- impersonation.test.ts
- search/report.ts
- Typezilla Status
- BugVote Model
- M1–M8 task index (from `docs/plans/pv3-019-parallel-plan.md`)
- customFieldsParity.test-int.ts
- importGuard.test.ts
- AGENTS.md
- mail.ts
- M0-M1 Implementation Plan
- scripts
- server/tsconfig.json
- t
- shared/tsconfig.json
- schemas/auth.ts
- FlagType
- M6 — API contracts
- nav/registry.ts
- migration20-parity-fields.test-int.ts
- Breaking Next.js Changes Warning
- Agent Model Pins
- Test Gate Commands
- pv2-018 Task 23 — Bugzilla REST v1 compatibility layer
- csv.properties.test.ts
- Typezilla Parallel Plan — Full Bugzilla 5.2 Parity (pv3)
- flags.ts
- M7 Notifications Brief
- migration29-user-locale.test-int.ts
- mfaLockEnforcement.test-int.ts
- authSecurityHardening.test-int.ts
- api.ts
- buildCustomFieldsSchema.test.ts
- recoveryAfterFailures.test-int.ts
- fieldValues.ts
- radiusClient.ts
- API contract harness (Bugzilla 5.2 parity)
- dataDriven.ts
- helpers/db.ts
- ref_node_fs
- migration31-auth-provider.test-int.ts
- params/registry.ts
- quicksearch.ts
- Bugzilla 5.2 Parity Matrix — Index
- run.ts
- shadowDb.ts
- booleanChart.properties.test.ts
- enabled.test.ts
- feature.ts
- Typezilla Parallel Plan — Full Bugzilla Parity (pv2)
- Importer fidelity harness (M0 task 3)
- fidelity.test-int.ts
- bugzilla-5.2-matrix.md
- noDefaultExport.ts
- noItems.ts
- whines.ts
- envAuth.ts
- createTaxonomy
- createUser
- ref_node_url
- ref_vitest
- requireAuth
- locale.test.ts

## God Nodes (most connected - your core abstractions)
1. `prisma` - 175 edges
2. `createUser()` - 157 edges
3. `createTaxonomy()` - 145 edges
4. `insertBug()` - 124 edges
5. `NotFoundError` - 116 edges
6. `createGroupRow()` - 99 edges
7. `ValidationError` - 98 edges
8. `buildApp()` - 97 edges
9. `addToGroup()` - 84 edges
10. `restRoutes()` - 77 edges

## Surprising Connections (you probably didn't know these)
- `Remaining review follow-ups` --references--> `BugChildTable`  [INFERRED]
  docs/plans/pv3-019-execution.md → apps/server/src/sanity/queries.ts
- `Remaining review follow-ups` --references--> `BugIdColumn`  [INFERRED]
  docs/plans/pv3-019-execution.md → apps/server/src/sanity/queries.ts
- `Wave 1 (parallel)` --references--> `validateTransition()`  [INFERRED]
  docs/plans/pv3-019-parallel-plan.md → packages/shared/src/workflow/index.ts
- `Playwright setup notes` --references--> `startMysqlOnce()`  [INFERRED]
  docs/plans/v1-010-m9-brief.md → apps/server/test/helpers/db.ts
- `M1 — Security and data model (tasks 8–21)` --references--> `canSeeBug()`  [INFERRED]
  docs/parity/bugzilla-5.2-matrix.md → packages/shared/src/permissions/bugVisibility.ts

## Import Cycles
- 2-file cycle: `packages/shared/src/permissions/bugVisibility.ts -> packages/shared/src/permissions/index.ts -> packages/shared/src/permissions/bugVisibility.ts`

## Hyperedges (group relationships)
- **Post-v1 milestone sequence M1-M5** — docs_plans_pv1_011_post_v1_brief_m1_parity_fields, docs_plans_pv1_011_post_v1_brief_m2_importer, docs_plans_pv1_011_post_v1_brief_m3_custom_fields, docs_plans_pv1_011_post_v1_brief_m4_reports_whining, docs_plans_pv1_011_post_v1_brief_m5_voting [EXTRACTED 1.00]
- **v1 rebuild milestone briefs implementing the rebuild plan** — docs_plans_v1_001_typezilla_rebuild_rebuild_plan, docs_plans_v1_002_m0_m1_brief_m0_m1_brief, docs_plans_v1_003_m2_brief_identity_sessions, docs_plans_v1_004_m3_brief_permission_engine_brief, docs_plans_v1_005_m4_brief_bug_lifecycle_brief, docs_plans_v1_006_m5_brief_attachments_flags_brief, docs_plans_v1_007_m6_brief_search_brief, docs_plans_v1_008_m7_brief_notifications_brief, docs_plans_v1_009_m8_brief_rest_hardening_brief [EXTRACTED 1.00]
- **Whining feature stack: scheduler, at-most-once sends, user-facing docs** — readme_whining, docs_plans_pv1_014_m4_brief_whine_scheduler, docs_plans_pv1_014_m4_brief_at_most_once_sends [INFERRED 0.85]

## Communities (142 total, 11 thin omitted)

### Community 0 - "ValidationError"
Cohesion: 0.08
Nodes (42): ValidationError, addCustomFieldOption(), afterValue(), assertField(), assertProductsExist(), assertVisibilityControl(), beforeValue(), createCustomField() (+34 more)

### Community 1 - "e2e/helpers.ts"
Cohesion: 0.08
Nodes (32): getActivationToken(), ADMIN, API, loginAs(), PASSWORD, USER, dependencies, next@^16.4.6 (+24 more)

### Community 2 - "importWriters.ts"
Cohesion: 0.11
Nodes (31): convertSavedSearch(), bugBatch(), Ctx, fetchFixtureBlob(), FIXTURE_BLOBS, importAttachments(), importBugs(), importTaxonomy() (+23 more)

### Community 3 - "Typezilla Rebuild Plan"
Cohesion: 0.09
Nodes (18): Permission Engine Design, Typezilla Rebuild Plan, Monorepo Layout, Test Strategy, Bug Workflow State Machine, M2 Identity and Sessions Brief, Permission Property Invariants, M3 Permission Engine Brief (+10 more)

### Community 4 - "compat.ts"
Cohesion: 0.11
Nodes (43): listActivity(), readAttachmentUpload(), body(), bugNames(), COMPAT_COLUMNS, compatRoutes(), parseIdOrAlias(), Query (+35 more)

### Community 5 - "ConflictError"
Cohesion: 0.07
Nodes (64): ConflictError, NotFoundError, mapAliasConflict(), createClassification(), deleteClassification(), listClassifications(), updateClassification(), assertComponent() (+56 more)

### Community 6 - "src/index.ts"
Cohesion: 0.09
Nodes (15): VERSION, createAttachmentSchema, addMemberSchema, createGroupSchema, NOTIFICATION_EVENTS, NotificationEvent, notificationEventSchema, MAX_PAGE_SIZE (+7 more)

### Community 7 - "bugExportRepository.ts"
Cohesion: 0.18
Nodes (16): ActivityRow, AttachmentRow, CommentRow, findBug(), isInsider(), loadBugExport(), exportParams, xmlExportRoutes() (+8 more)

### Community 8 - "ldapClient.ts"
Cohesion: 0.12
Nodes (24): bind(), boundConnections, cacheKey(), Connection, encodeLength(), enumerated(), integer(), ldapMessage() (+16 more)

### Community 9 - "firstParam"
Cohesion: 0.13
Nodes (37): ActivatePage(), Classification, ClassificationsPage(), CustomFieldsPage(), Named, FlagTypesPage(), Keyword, KeywordsPage() (+29 more)

### Community 10 - "mysql"
Cohesion: 0.05
Nodes (37): context, dockerfile, mailpit, mysql, DATABASE_URL, HOST, MYSQL_DATABASE, MYSQL_PASSWORD (+29 more)

### Community 11 - "rest.ts"
Cohesion: 0.04
Nodes (45): WatchError, listFieldValues(), addWatch(), getWatchers(), getWatching(), removeWatch(), assertNoStrandedBugs(), findTransition() (+37 more)

### Community 12 - "fixtures.ts"
Cohesion: 0.11
Nodes (10): createComponent(), createVersion(), Taxonomy, TestUser, makeBugViaRepo(), validInput(), anyVersion(), authed() (+2 more)

### Community 13 - "ReportBuilder"
Cohesion: 0.08
Nodes (15): EntityCounts, ImportReport, ImportWarning, ReportBuilder, stubContext(), loadParamsWriter(), loadValuesWriter(), statusRows (+7 more)

### Community 14 - "bugs.ts"
Cohesion: 0.10
Nodes (23): ActivityRow, mapAttachment(), BugRow, attachIdFromExtraData(), CommentRow, mapComment(), foldEmail(), BugGroupMapRow (+15 more)

### Community 15 - "actions.ts"
Cohesion: 0.16
Nodes (50): addCcAction(), addCommentAction(), addDependencyAction(), adminCrud(), adoptSessionCookie(), controlField(), createBugAction(), createClassificationAction() (+42 more)

### Community 16 - "context.ts"
Cohesion: 0.15
Nodes (16): AttachmentRow, NamedQueryRow, AttachmentInput, writeAttachment(), lookupMap(), MapDb, recordMap(), WriterContext (+8 more)

### Community 17 - "bugGroupsDerivedRead.test-int.ts"
Cohesion: 0.05
Nodes (29): createSavedSearch(), createWhine(), assignBugToGroup(), createBugGroupRow(), restrictedPairFixture(), seedDueWhineOn(), authed(), cleanupProductIds (+21 more)

### Community 18 - "transport.ts"
Cohesion: 0.14
Nodes (21): ascending(), bugIdsWhere(), runSanityChecks(), SanityProblem, BUG_CHILD_TABLES, BugChildTable, BugIdColumn, deleteOrphanedRows() (+13 more)

### Community 19 - "mfaRepository.ts"
Cohesion: 0.12
Nodes (37): base32Decode(), base32Encode(), generateTotpSecret(), otpauthUrl(), totpAt(), RFC-6238, verifyTotp(), verifyTotpStep() (+29 more)

### Community 20 - "transform/activity.ts"
Cohesion: 0.11
Nodes (11): ACTIVITY_FIELD_NAMES, ActivityLookups, EMAIL_FIELDS, mapActivity(), fields, lookups, row, users (+3 more)

### Community 21 - "workflow.ts"
Cohesion: 0.09
Nodes (17): BugLookups, mapBug(), Condition, FIELDS, IGNORED, KNOWN_RESOLUTIONS, KNOWN_STATUSES, mapResolution() (+9 more)

### Community 22 - "loginAs"
Cohesion: 0.06
Nodes (38): loginAs(), authorOwnsAttachment(), editorAuthoredAttachmentOnOthersBug(), insertAttachment(), spies, login(), restrictedFixture(), setBugAccessFlags() (+30 more)

### Community 23 - "ldapClient.test.ts"
Cohesion: 0.33
Nodes (12): encodeLength(), enumerated(), ldapMessage(), ldapResult(), octetString(), parseChildren(), parseTlv(), SearchEvent (+4 more)

### Community 24 - "attachmentRepository.ts"
Cohesion: 0.10
Nodes (32): assertAttachmentSize(), assertAttachmentVisible(), authorizeAttachmentEdit(), createAttachment(), deleteAttachment(), FIELD_NAMES, getAttachment(), isAdminMember() (+24 more)

### Community 25 - "shared/package.json"
Cohesion: 0.10
Nodes (22): dependencies, zod@^4.6.7, devDependencies, fast-check@^4.10.2, @types/node@^26.6.6, typescript@^5.9.3, exports, ./i18n (+14 more)

### Community 26 - "importRun.ts"
Cohesion: 0.06
Nodes (34): failingSource(), fakeSource(), FakeSourceOptions, fullColumns(), Row, SchemaColumn, fixtureSql(), FROZEN (+26 more)

### Community 27 - "writers/customFields.ts"
Cohesion: 0.07
Nodes (28): existing(), ids(), runPreflight(), SourceReader, CustomFieldType, inferType(), isBoolean(), isDate() (+20 more)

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
Nodes (29): M1 — Security and data model, Wave 2 (depends on 3, 5, 7), Wave 3 (depends on 8–13), Wave 4 (depends on 14, 15), Wave 5 (depends on 17), Wave 6 (depends on 16–20), BugVisibilityContext, canSeeBug() (+21 more)

### Community 32 - "ldap.ts"
Cohesion: 0.16
Nodes (14): filterAttributes(), LdapFilter, matchesFilter(), parseLdapFilter(), parseOne(), unescapeValue(), values(), attribute() (+6 more)

### Community 33 - "server.ts"
Cohesion: 0.15
Nodes (9): SEED_PASSWORD, StartOptions, startServer(), startMysqlOnce(), Running, flushMailQueue, Running, API_PORT (+1 more)

### Community 34 - "mail.locale.test.ts"
Cohesion: 0.12
Nodes (15): bugAfterUpdate, BugAfterUpdateContext, bugBeforeUpdate, BugBeforeUpdateContext, HookHandler, hooks, HookUnregister, HookVetoError (+7 more)

### Community 35 - "transform/groups.ts"
Cohesion: 0.18
Nodes (14): CONTROL_VALUES, flattenGroups(), GroupGroupRow, GroupRow, mapControlValue(), mapGroup(), mapGroupName(), UserGroupRow (+6 more)

### Community 36 - "writers/taxonomy.ts"
Cohesion: 0.21
Nodes (10): diffVisibility(), GroupControlRow, mapGroupControl(), ClassificationRow, mapClassification(), Named, TaxonomyInput, writeGroupControls() (+2 more)

### Community 37 - "steps"
Cohesion: 0.15
Nodes (16): runs-on, steps, jobs, e2e, test, name, on, pull_request (+8 more)

### Community 38 - "server/package.json"
Cohesion: 0.12
Nodes (14): devDependencies, @apidevtools/swagger-parser@^13.1.0, mysql-memory-server@^1.17.0, @types/bcrypt@^6.0.0, @types/nodemailer@^8.0.2, typescript@^5.9.3, vitest@^5.0.5, typescript (+6 more)

### Community 39 - "bugRepository.ts"
Cohesion: 0.03
Nodes (93): CORE_GROUPS, ensureCoreGroups(), runSeed(), InvalidReferenceError, WorkflowError, errorEnvelope(), HttpError, registerErrorEnvelope() (+85 more)

### Community 40 - "scheduler.ts"
Cohesion: 0.23
Nodes (17): getPreferencesForUsers(), buildWhineMail(), claimTick(), MAIL_COLUMNS, nagStaleAssignees(), periodSlot(), releaseTick(), runDueWhines() (+9 more)

### Community 41 - "schemas/bug.ts"
Cohesion: 0.17
Nodes (6): alias, CreateBugInput, createBugSchema, isoDate, validPayload, base

### Community 42 - "package.json"
Cohesion: 0.12
Nodes (17): devDependencies, typescript@^5.9.3, vitest@^5.0.5, typescript, vitest, name, packageManager, private (+9 more)

### Community 43 - "mail.locale.test.ts"
Cohesion: 0.29
Nodes (3): { fakeT, stamp }, sent, state

### Community 44 - "booleanChart.ts"
Cohesion: 0.18
Nodes (14): BooleanChartGroup, BugWhere, CHART_FIELDS, compileCondition(), compileCustomCondition(), Condition, conditionSchema, customEqualsLeaf() (+6 more)

### Community 45 - "authRepository.ts"
Cohesion: 0.10
Nodes (39): applyRegistrationPolicy(), Complexity, COMPLEXITY_RULES, configuredComplexity(), loginPasswordNeedsChange(), parseRegexpParam(), sessionCookieSettings(), activateUser() (+31 more)

### Community 46 - "dependencies"
Cohesion: 0.08
Nodes (35): dependencies, bcrypt@^6.0.0, fastify@^5.12.7, @fastify/cookie@^11.1.3, @fastify/multipart@^10.1.5, @fastify/rate-limit@^11.2.1, @fastify/swagger@^9.9.2, @fastify/swagger-ui@^6.1.2 (+27 more)

### Community 47 - "t.ts"
Cohesion: 0.11
Nodes (16): fromAcceptLanguage(), resolveLocale(), here, tsFilesUnderApp(), Catalog, catalog, en, Locale (+8 more)

### Community 48 - "product.ts"
Cohesion: 0.20
Nodes (10): createProductSchema, groupControlSchema, productGroupControlSchema, votePolicySchema, BugVoteCount, castVoteSchema, canCast(), exceedsBudget() (+2 more)

### Community 49 - "NotFoundError"
Cohesion: 0.13
Nodes (24): getSetting(), getSettingValue(), listSettings(), SELECT, setSettingDefault(), deleteUser(), present(), searchUsers() (+16 more)

### Community 50 - "bugmail.ts"
Cohesion: 0.04
Nodes (37): runMailBeforeSendHooks(), BugChange, sendBugMail(), BugForRecipients, resolveRecipients(), addComment(), Viewer, commentBy() (+29 more)

### Community 51 - "M6 Search and Bug Lists Brief"
Cohesion: 0.15
Nodes (9): Whine Scheduler, Boolean Chart Query Builder, CSV Export Function, Quicksearch Parser, Saved Searches, M6 Search and Bug Lists Brief, CSV Export, Grouped-Count Reports (+1 more)

### Community 52 - "Bugzilla 5.2 WebService Method Inventory (M0 task 1c)"
Cohesion: 0.15
Nodes (13): Bugzilla 5.2 WebService Method Inventory (M0 task 1c), Bugzilla::WebService::Bug, Bugzilla::WebService::BugUserLastVisit, Bugzilla::WebService::Bugzilla, Bugzilla::WebService::Classification, Bugzilla::WebService::Component, Bugzilla::WebService::FlagType, Bugzilla::WebService::Group (+5 more)

### Community 54 - "M2 Importer Implementation Brief"
Cohesion: 0.18
Nodes (9): Bugzilla 5 Test Fixture, Golden Import Snapshot, ImportMap Id Mapping, Import Report, M2 Importer Implementation Brief, M2 Outcome Notes, Import Preflight Checks, Source Charset Modes (+1 more)

### Community 55 - "restRoutes"
Cohesion: 0.06
Nodes (52): ActorContext, currentActor(), storage, ActivityChange, activityEntry(), activityValue(), recordActivity(), addCc() (+44 more)

### Community 56 - "reports/page.tsx"
Cohesion: 0.31
Nodes (6): GROUP_BY_FIELDS, Report, ReportGroup, ReportsPage(), SavedSearch, barWidth()

### Community 57 - "releaseCheck.ts"
Cohesion: 0.29
Nodes (9): CacheConfig, cacheGet(), cacheKey(), cacheSet(), exchange(), pickServer(), fetchText(), lastAttempt (+1 more)

### Community 58 - "recoveryCounter.test-int.ts"
Cohesion: 0.24
Nodes (9): base32Decode(), codeFor(), enrollAndActivate(), passwordLoginForMfa(), post(), STEP, T0, totpAt() (+1 more)

### Community 59 - "schemas/flag.ts"
Cohesion: 0.43
Nodes (5): CreateFlagTypeInput, createFlagTypeSchema, FlagStatus, flagStatusSchema, setFlagSchema

### Community 60 - "MysqlSourceReader"
Cohesion: 0.07
Nodes (24): defaultSource(), SourceCharset, EXPECTED_CHARSET, PreflightResult, COLUMN_ALTERNATES, isCfName(), OPTIONAL_FIELDDEFS_COLUMNS, OPTIONAL_SOURCE_COLUMNS (+16 more)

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

### Community 66 - "bugVisibility.test.ts"
Cohesion: 0.24
Nodes (5): VisibilityControl, CONTROL_VALUES, distinctIds(), groupsAndOutsideUser(), userIdOutsideGroups()

### Community 67 - "groups/page.tsx"
Cohesion: 0.18
Nodes (12): Classification, Component, Named, Product, ProductEditPage(), BugRow, RunSavedSearchPage(), BugRow (+4 more)

### Community 68 - "Typezilla"
Cohesion: 0.22
Nodes (3): Bugzilla 5 Importer, Custom Fields, Typezilla

### Community 69 - "bz52.web"
Cohesion: 0.09
Nodes (22): context, dockerfile, build, environment, image, tmpfs, volumes, build (+14 more)

### Community 70 - "M9 Implementation Brief — Web UI"
Cohesion: 0.22
Nodes (8): Conventions, Environment variables for apps/web, M9 Implementation Brief — Web UI, New packages in apps/web, Next.js app setup in `apps/web/`, Playwright e2e tests (`apps/web/e2e/`), Playwright setup notes, Scope

### Community 71 - "2026-11-20 — M0 Wave 1"
Cohesion: 0.22
Nodes (8): 2026-11-20 — M0 Wave 1, M1 execution and first gate, M2 implementation and working gate, Next work, Next work, pv3 execution log, Reference environment, Verification

### Community 72 - "schemas/customFields.ts"
Cohesion: 0.13
Nodes (15): CUSTOM_FIELD_TYPES, CustomFieldInput, customFieldInputSchema, customFieldNameSchema, CustomFieldOptionInput, customFieldOptionInputSchema, CustomFieldType, customFieldTypeSchema (+7 more)

### Community 73 - "paramAuth.ts"
Cohesion: 0.07
Nodes (29): AuthProvider, fastify, FastifyInstance, getAuthProvider(), ldapEnvConfig(), parseRoleMap(), LDAP_PARAMS, ldapOverrides() (+21 more)

### Community 74 - "Custom Field EAV Storage"
Cohesion: 0.29
Nodes (5): M3 Custom Fields, Runtime Zod Schema Builder, Custom Field EAV Storage, M3 Custom Fields Implementation Brief, M3 Outcome Notes

### Community 75 - "install.sh"
Cohesion: 0.52
Nodes (6): die(), info(), prompt(), install.sh script, success(), warn()

### Community 76 - "transport.ts"
Cohesion: 0.05
Nodes (62): adapter, primary, prisma, claimable(), clearSentMails(), createEnvTransport(), deliver(), flushMailQueue() (+54 more)

### Community 77 - "allowBuilds"
Cohesion: 0.29
Nodes (6): allowBuilds, bcrypt, esbuild, prisma, @prisma/engines, packages

### Community 78 - "adminUsers.test.ts"
Cohesion: 0.25
Nodes (6): ADMIN, adminSession, db, inject(), plebSession, USER

### Community 79 - "impersonation.test.ts"
Cohesion: 0.25
Nodes (6): ADMIN, adminSession, db, impersonationSession, inject(), TARGET

### Community 80 - "search/report.ts"
Cohesion: 0.29
Nodes (7): FieldDef, GROUP_BY_FIELDS, GROUPABLE_CUSTOM_TYPES, groupRows(), ReportGroup, validateGroupBy(), defs

### Community 81 - "Typezilla Status"
Cohesion: 0.17
Nodes (11): M1 Parity Fields and Audit Completeness, M2 Bugzilla 5 Importer, M4 Reports and Whining, M5 Voting, Post-v1 Implementation Plan, M4 Outcome Notes, M4 Reports and Whining Brief, M5 Review Follow-ups (+3 more)

### Community 83 - "M1–M8 task index (from `docs/plans/pv3-019-parallel-plan.md`)"
Cohesion: 0.20
Nodes (10): M0 — Specification and harnesses (tasks 1–7), M1–M8 task index (from `docs/plans/pv3-019-parallel-plan.md`), M1 — Security and data model (tasks 8–21), M2 — Admin configuration (tasks 22–44), M3 — Bug features (tasks 45–63), M4 — Search, lists and reports (tasks 64–82), M5 — Mail (tasks 83–94), M6 — API contracts (tasks 95–107) (+2 more)

### Community 84 - "customFieldsParity.test-int.ts"
Cohesion: 0.38
Nodes (4): adminPost(), authed(), LARGE, mkController()

### Community 85 - "importGuard.test.ts"
Cohesion: 0.33
Nodes (5): findForbiddenImports(), IMPORT_DIR, specifiers(), tsFiles(), WORKFLOW_VALIDATORS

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
Cohesion: 0.13
Nodes (22): CustomFieldInputs(), Activity, BugPage(), Comment, Flag, ProductWithMilestones, inFlightPolicy, productPolicy() (+14 more)

### Community 92 - "shared/tsconfig.json"
Cohesion: 0.50
Nodes (3): extends, include, ../../tsconfig.base.json

### Community 93 - "schemas/auth.ts"
Cohesion: 0.17
Nodes (13): activateSchema, createApiKeySchema, emailChangeSchema, forgotPasswordSchema, LoginInput, loginSchema, passwordPolicy(), RegisterInput (+5 more)

### Community 94 - "FlagType"
Cohesion: 0.38
Nodes (7): FlagType, Product, Bug, Fragment summary, Owning-task mapping (plan `docs/plans/pv3-019-parallel-plan.md`), Summary, Transport surface notes

### Community 95 - "M6 — API contracts"
Cohesion: 0.29
Nodes (7): M6 — API contracts, Wave 28 (depends on 94; extends task 2), Wave 29 (depends on 95–99), Wave 30 (depends on 100), Wave 31 (depends on 102, 103), Wave 32 (depends on 104, 105), Wave 33 (depends on 101, 106)

### Community 96 - "nav/registry.ts"
Cohesion: 0.36
Nodes (6): navItems, loadNavItems(), NavItemModule, navItemsFor(), NavAudience, NavItem

### Community 97 - "migration20-parity-fields.test-int.ts"
Cohesion: 0.40
Nodes (4): migrationDirs(), MIGRATIONS_DIR, SCRATCH_DB, seedAtMigration19()

### Community 102 - "pv2-018 Task 23 — Bugzilla REST v1 compatibility layer"
Cohesion: 0.29
Nodes (6): 2. login / logout / valid_login, 3. Bug routes and response shapes, 4. cc / votes adapters, product / user / field, 5. Intentional deviations (documented, not chased), 6. Test/verification record, pv2-018 Task 23 — Bugzilla REST v1 compatibility layer

### Community 103 - "csv.properties.test.ts"
Cohesion: 0.23
Nodes (6): bugsToCSV(), cell(), RFC-4180, cell, RFC-4180, RFC-4180

### Community 104 - "Typezilla Parallel Plan — Full Bugzilla 5.2 Parity (pv3)"
Cohesion: 0.05
Nodes (38): M0 — Specification and harnesses, M2 — Admin configuration, M3 — Bug features, M4 — Search, lists and reports, M5 — Mail, M7 — Importer and XML completeness, M8 — Final checks, Risks and mitigations (+30 more)

### Community 105 - "flags.ts"
Cohesion: 0.12
Nodes (19): FlagRow, FlagTargetRow, FlagTypeRow, mapFlag(), mapFlagType(), FlagsInput, FlagTargetsInput, writeFlags() (+11 more)

### Community 106 - "M7 Notifications Brief"
Cohesion: 0.50
Nodes (3): Bugmail Composer, Email Preferences, M7 Notifications Brief

### Community 107 - "migration29-user-locale.test-int.ts"
Cohesion: 0.40
Nodes (5): dirs(), migrateAll(), MIGRATIONS_DIR, SCHEMA_FILE, SCRATCH_DB

### Community 109 - "mfaLockEnforcement.test-int.ts"
Cohesion: 0.26
Nodes (10): base32Decode(), codeFor(), enrollAndActivate(), lockOutViaWrongTotp(), passwordLoginForMfa(), post(), STEP, T0 (+2 more)

### Community 110 - "authSecurityHardening.test-int.ts"
Cohesion: 0.24
Nodes (9): base32Decode(), codeFor(), enrollAndActivate(), passwordLoginForMfa(), post(), STEP, T0, totpAt() (+1 more)

### Community 111 - "api.ts"
Cohesion: 0.11
Nodes (17): config, GET(), GET(), ImpersonationBanner(), metadata, RootLayout(), ProfilePage(), GET() (+9 more)

### Community 113 - "buildCustomFieldsSchema.test.ts"
Cohesion: 0.20
Nodes (10): buildCustomFieldsSchema(), isClear(), all, create(), due, flag, tags, team (+2 more)

### Community 114 - "recoveryAfterFailures.test-int.ts"
Cohesion: 0.26
Nodes (10): base32Decode(), codeFor(), enrollAndActivate(), fourWrongTotp(), passwordLoginForMfa(), post(), STEP, T0 (+2 more)

### Community 117 - "fieldValues.ts"
Cohesion: 0.38
Nodes (5): EDITABLE_FIELD_NAMES, EditableFieldName, editableFieldNameSchema, FieldValueInput, fieldValueInputSchema

### Community 118 - "radiusClient.ts"
Cohesion: 0.16
Nodes (16): INVALID_CREDENTIALS, isLocalAccount(), signInDirectoryAccount(), authenticateRadius(), loginInput, RadiusConfig, attribute(), hidePassword() (+8 more)

### Community 119 - "API contract harness (Bugzilla 5.2 parity)"
Cohesion: 0.33
Nodes (5): API contract harness (Bugzilla 5.2 parity), Fixtures, Layout, Recording fixtures from the live 5.2 reference, Running the replay (offline, deterministic)

### Community 121 - "dataDriven.ts"
Cohesion: 0.07
Nodes (27): Corrections made during orchestrator verification, Delegation outcomes, DEFAULT_WORKFLOW, ParsedWorkflowDefinition, statusDefSchema, transitionDefSchema, transitionMatrix(), validateWorkflowDefinition() (+19 more)

### Community 123 - "helpers/db.ts"
Cohesion: 0.06
Nodes (53): FIXTURE_DIR, fixtureDbName(), loadBugzillaFixture(), bootStandalone(), bootWorkerDb(), defaultDeps, MySQLDB, schemaNameForWorker() (+45 more)

### Community 124 - "ref_node_fs"
Cohesion: 0.06
Nodes (28): FeatureRouteModule, featureRoutes(), loadFeatureRouteModules(), ContractCase, ContractFixture, loadFixtures(), normalizeVolatile(), typezillaPath() (+20 more)

### Community 125 - "migration31-auth-provider.test-int.ts"
Cohesion: 0.40
Nodes (5): dirs(), migrateAll(), MIGRATIONS_DIR, SCHEMA_FILE, SCRATCH_DB

### Community 127 - "params/registry.ts"
Cohesion: 0.07
Nodes (34): writeParameters(), DISPLAY_PARAMS, escapeHtml(), fastify, FastifyRequest, isAdmin(), maskEmails(), pathOf() (+26 more)

### Community 129 - "quicksearch.ts"
Cohesion: 0.38
Nodes (5): ChartField, FIELDS, isField(), parseQuickSearch(), SearchClause

### Community 130 - "Bugzilla 5.2 Parity Matrix — Index"
Cohesion: 0.40
Nodes (5): Assessment progress, Bugzilla 5.2 Parity Matrix — Index, Owning milestone/task explanation, Scope definitions, Status of this index

### Community 132 - "run.ts"
Cohesion: 0.09
Nodes (35): CliDeps, errorText(), issueLines(), Out, printReport(), runCli(), Source, ImportOptions (+27 more)

### Community 133 - "shadowDb.ts"
Cohesion: 0.15
Nodes (15): getDatabaseUrl(), registerInfraEffects(), INFRA_PARAMS, InfraParams, loadInfraParams(), perRequest, readInfraParams(), clients (+7 more)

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

### Community 140 - "fidelity.test-int.ts"
Cohesion: 0.29
Nodes (4): SQL_PATH, statusMappings, targetRows(), targetTables()

### Community 141 - "bugzilla-5.2-matrix.md"
Cohesion: 0.22
Nodes (4): Bugzilla 5.2 Reference Inventory — CGI Scripts, email_in.pl, and User Settings, Root CGI scripts and email_in.pl, Row counts, User setting definitions

### Community 148 - "envAuth.ts"
Cohesion: 0.47
Nodes (5): headerName(), headerValue(), resolveEnvUser(), USER_SELECT, AUTH_PROVIDER_ENV

### Community 149 - "createTaxonomy"
Cohesion: 0.06
Nodes (74): addToGroup(), createGroupRow(), createProduct(), createTaxonomy(), insertBug(), setControl(), decoyFixture(), file() (+66 more)

### Community 150 - "createUser"
Cohesion: 0.05
Nodes (28): FIXTURES_DIR, SeedContext, SEEDS, seedUser(), createApiKeyFor(), createUser(), authed(), authHeaders() (+20 more)

### Community 155 - "ref_node_url"
Cohesion: 0.11
Nodes (14): dirs(), migrateAll(), MIGRATIONS_DIR, SCRATCH_DB, readme, FIXTURE_README, README, compose() (+6 more)

### Community 159 - "ref_vitest"
Cohesion: 0.09
Nodes (21): buildApp(), firstHeader(), loggerConfig(), normalize(), resolveClientIp(), createSessionFor(), creds, post() (+13 more)

### Community 163 - "requireAuth"
Cohesion: 0.07
Nodes (37): ForbiddenError, runWithActor(), fastify, FastifyRequest, requireAuth(), resolveUser(), resolveApiKeyUser(), deleteBug() (+29 more)

### Community 166 - "locale.test.ts"
Cohesion: 0.50
Nodes (3): NOW, sent, state

## Knowledge Gaps
- **52 isolated node(s):** `RFC-4180`, `RFC-4180`, `RFC-4180`, `RFC-6238`, `RFC-6238` (+47 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 1219 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **11 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `prisma` connect `transport.ts` to `ValidationError`, `importWriters.ts`, `run.ts`, `shadowDb.ts`, `ConflictError`, `bugExportRepository.ts`, `compat.ts`, `ldapClient.ts`, `rest.ts`, `fidelity.test-int.ts`, `fixtures.ts`, `context.ts`, `bugGroupsDerivedRead.test-int.ts`, `transport.ts`, `mfaRepository.ts`, `envAuth.ts`, `createTaxonomy`, `createUser`, `loginAs`, `attachmentRepository.ts`, `importRun.ts`, `services.test-int.ts`, `ref_vitest`, `server.ts`, `mail.locale.test.ts`, `requireAuth`, `bugRepository.ts`, `scheduler.ts`, `authRepository.ts`, `NotFoundError`, `bugmail.ts`, `restRoutes`, `recoveryCounter.test-int.ts`, `MysqlSourceReader`, `paramAuth.ts`, `customFieldsParity.test-int.ts`, `migration20-parity-fields.test-int.ts`, `mfaLockEnforcement.test-int.ts`, `authSecurityHardening.test-int.ts`, `recoveryAfterFailures.test-int.ts`, `radiusClient.ts`, `params/registry.ts`?**
  _High betweenness centrality (0.091) - this node is a cross-community bridge._
- **Are the 10 inferred relationships involving `insertBug()` (e.g. with `makeBug()` and `makeBug()`) actually correct?**
  _`insertBug()` has 10 INFERRED edges - model-reasoned connections that need verification._
- **What connects `RFC-4180`, `RFC-4180`, `RFC-4180` to the rest of the system?**
  _52 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `ValidationError` be split into smaller, more focused modules?**
  _Cohesion score 0.07744107744107744 - nodes in this community are weakly interconnected._
- **Why does `zod` connect `requireAuth` to `ValidationError`, `ConflictError`, `src/index.ts`, `bugExportRepository.ts`, `rest.ts`, `mfaRepository.ts`, `envAuth.ts`, `attachmentRepository.ts`, `shared/package.json`, `xml.ts`, `ldap.ts`, `bugRepository.ts`, `schemas/bug.ts`, `booleanChart.ts`, `authRepository.ts`, `t.ts`, `product.ts`, `NotFoundError`, `restRoutes`, `schemas/flag.ts`, `schemas/customFields.ts`, `schemas/auth.ts`, `fieldValues.ts`, `radiusClient.ts`, `dataDriven.ts`?**
  _High betweenness centrality (0.028) - this node is a cross-community bridge._
- **Should `e2e/helpers.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.08490566037735849 - nodes in this community are weakly interconnected._
- **Why does `canSeeBug()` connect `permissions/index.ts` to `Typezilla Parallel Plan — Full Bugzilla 5.2 Parity (pv3)`, `bugVisibility.test.ts`, `M1–M8 task index (from `docs/plans/pv3-019-parallel-plan.md`)`, `run.ts`?**
  _High betweenness centrality (0.021) - this node is a cross-community bridge._