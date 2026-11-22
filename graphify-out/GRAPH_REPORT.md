# Graph Report - typezilla  (2026-11-22)

## Corpus Check
- 598 files · ~386,541 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 12 file(s) not represented in the graph (top: (none) 6, .example 2, .toml 1)

## Summary
- 3363 nodes · 9912 edges · 167 communities (154 shown, 13 thin omitted)
- Extraction: 97% EXTRACTED · 3% INFERRED · 0% AMBIGUOUS · INFERRED: 273 edges (avg confidence: 0.9)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `fd5560e2`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- fixtures.ts
- e2e/helpers.ts
- importWriters.ts
- Typezilla Rebuild Plan
- compat.ts
- prismaCode
- product.ts
- bugExportRepository.ts
- ldapClient.ts
- firstParam
- mysql
- rest.ts
- fieldValues.ts
- ReportBuilder
- bugs.ts
- actions.ts
- m1Attachments.test.ts
- ref_vitest
- transport.ts
- mfaRepository.ts
- workflow/index.ts
- resolveUser
- schemas/auth.ts
- seeAlso/index.ts
- mfaPolicy.test-int.ts
- shared/package.json
- importRun.ts
- writers/customFields.ts
- services.test-int.ts
- xml.ts
- booleanChart.ts
- permissions/index.ts
- m1BugAccess.test.ts
- server.ts
- mail.locale.test.ts
- transform/groups.ts
- MysqlSourceReader
- steps
- server/package.json
- customFieldRepository.ts
- scheduler.ts
- src/index.ts
- package.json
- flagRepository.ts
- bugRepository.ts
- authRepository.ts
- dependencies
- t.ts
- cadence.ts
- customFieldSearch.test-int.ts
- customFieldRepository.test-int.ts
- M6 Search and Bug Lists Brief
- Bugzilla 5.2 WebService Method Inventory (M0 task 1c)
- InMemoryImportMap
- M2 Importer Implementation Brief
- writers/taxonomy.ts
- reports/page.tsx
- releaseCheck.ts
- ForbiddenError
- ValidationError
- mfa.test-int.ts
- compilerOptions
- Typezilla Status
- Bugzilla 5.2 Parameter Inventory (Reference Only)
- cli.ts
- compilerOptions
- bugVisibility.test.ts
- run/page.tsx
- Typezilla
- bz52.web
- importPrerequisites.test-int.ts
- requireAuth
- schemas/customFields.ts
- paramAuth.ts
- Custom Field EAV Storage
- install.sh
- transport.ts
- allowBuilds
- params/registry.ts
- customFieldWrite.test-int.ts
- search/report.ts
- Typezilla Status
- BugVote Model
- M1–M8 task index (from `docs/plans/pv3-019-parallel-plan.md`)
- recorder.ts
- bugmail.ts
- AGENTS.md
- mail.ts
- M0-M1 Implementation Plan
- scripts
- server/tsconfig.json
- bugs/[id]/page.tsx
- shared/tsconfig.json
- layout.tsx
- FlagType
- pv2-018 Task 8 — Extension / REST compatibility recon
- nav/registry.ts
- ref_mysql2
- Breaking Next.js Changes Warning
- Agent Model Pins
- Test Gate Commands
- canSeeBug
- csv.properties.test.ts
- Typezilla Parallel Plan — Full Bugzilla 5.2 Parity (pv3)
- flags.ts
- M7 Notifications Brief
- ref_node_url
- mfaPersistence.test-int.ts
- 2026-11-20 — M0 Wave 1
- loginAs
- sessionHeaders
- ldapClient.test.ts
- buildCustomFieldsSchema.test.ts
- watchUserRepository.ts
- voteSearch.test-int.ts
- attachmentSecurity.test-int.ts
- exports
- ldap.ts
- API contract harness (Bugzilla 5.2 parity)
- attachmentLifecycle.test-int.ts
- workflowRepository.ts
- impersonation.test.ts
- helpers/db.ts
- cli.test.ts
- migration31-auth-provider.test-int.ts
- seeAlsoUpdate.test-int.ts
- siteParams.ts
- radiusClient.ts
- ProductGroupControlRecord
- Bugzilla 5.2 Parity Matrix — Index
- subpathExports.test.ts
- run.ts
- shadowDb.ts
- privateOnlyBugmail.test.ts
- createTaxonomy
- feature.ts
- resolveRecipients
- Importer fidelity harness (M0 task 3)
- openapi.test-int.ts
- fidelity.test-int.ts
- bugzilla-5.2-matrix.md
- noDefaultExport.ts
- noItems.ts
- infra/params.ts
- whines.ts
- migration20-parity-fields.test-int.ts
- migration30-whine-claim.test-int.ts
- systemParameterRepository.ts
- createUser
- ref_vitest
- customFieldsParity.test-int.ts
- importGuard.test.ts
- M6 — API contracts
- envAuth.ts
- pv2-018 Task 23 — Bugzilla REST v1 compatibility layer
- M5 — Mail
- commentRepository.test-int.ts
- ref_node_fs
- M3 — Bug features
- enabled.test.ts
- schemas/flag.ts
- votes.test.ts
- whineSchema.test-int.ts
- bugs/page.tsx
- M4 — Search, lists and reports
- NOTIFICATION_EVENTS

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
10. `restRoutes()` - 85 edges

## Surprising Connections (you probably didn't know these)
- `Remaining review follow-ups` --references--> `BugChildTable`  [INFERRED]
  docs/plans/pv3-019-execution.md → apps/server/src/sanity/queries.ts
- `Remaining review follow-ups` --references--> `BugIdColumn`  [INFERRED]
  docs/plans/pv3-019-execution.md → apps/server/src/sanity/queries.ts
- `M1 — Security and data model (tasks 8–21)` --references--> `canSeeBug()`  [INFERRED]
  docs/parity/bugzilla-5.2-matrix.md → packages/shared/src/permissions/bugVisibility.ts
- `1. Auth (Bugzilla credential forms)` --references--> `resolveUser()`  [INFERRED]
  docs/plans/pv2-018-task23-compat.md → apps/server/src/middleware/auth.ts
- `Playwright e2e tests (`apps/web/e2e/`)` --references--> `runSeed()`  [INFERRED]
  docs/plans/v1-010-m9-brief.md → apps/server/src/db/seed.ts

## Import Cycles
- 2-file cycle: `packages/shared/src/permissions/bugVisibility.ts -> packages/shared/src/permissions/index.ts -> packages/shared/src/permissions/bugVisibility.ts`

## Hyperedges (group relationships)
- **Post-v1 milestone sequence M1-M5** — docs_plans_pv1_011_post_v1_brief_m1_parity_fields, docs_plans_pv1_011_post_v1_brief_m2_importer, docs_plans_pv1_011_post_v1_brief_m3_custom_fields, docs_plans_pv1_011_post_v1_brief_m4_reports_whining, docs_plans_pv1_011_post_v1_brief_m5_voting [EXTRACTED 1.00]
- **v1 rebuild milestone briefs implementing the rebuild plan** — docs_plans_v1_001_typezilla_rebuild_rebuild_plan, docs_plans_v1_002_m0_m1_brief_m0_m1_brief, docs_plans_v1_003_m2_brief_identity_sessions, docs_plans_v1_004_m3_brief_permission_engine_brief, docs_plans_v1_005_m4_brief_bug_lifecycle_brief, docs_plans_v1_006_m5_brief_attachments_flags_brief, docs_plans_v1_007_m6_brief_search_brief, docs_plans_v1_008_m7_brief_notifications_brief, docs_plans_v1_009_m8_brief_rest_hardening_brief [EXTRACTED 1.00]
- **Whining feature stack: scheduler, at-most-once sends, user-facing docs** — readme_whining, docs_plans_pv1_014_m4_brief_whine_scheduler, docs_plans_pv1_014_m4_brief_at_most_once_sends [INFERRED 0.85]

## Communities (167 total, 13 thin omitted)

### Community 0 - "fixtures.ts"
Cohesion: 0.05
Nodes (26): FIXTURES_DIR, SeedContext, SEEDS, seedUser(), createApiKeyFor(), createProduct(), createSessionFor(), authHeaders() (+18 more)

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
Cohesion: 0.09
Nodes (49): listCc(), getBug(), keywordNames(), listActivity(), withKeywords(), withMyVote(), getVoteState(), AttachmentUpload (+41 more)

### Community 5 - "prismaCode"
Cohesion: 0.08
Nodes (50): ConflictError, mapAliasConflict(), createClassification(), deleteClassification(), listClassifications(), updateClassification(), assertComponent(), assertProduct() (+42 more)

### Community 6 - "product.ts"
Cohesion: 0.31
Nodes (6): createProductSchema, groupControlSchema, productGroupControlSchema, votePolicySchema, BugVoteCount, castVoteSchema

### Community 7 - "bugExportRepository.ts"
Cohesion: 0.18
Nodes (16): ActivityRow, AttachmentRow, CommentRow, findBug(), isInsider(), loadBugExport(), exportParams, xmlExportRoutes() (+8 more)

### Community 8 - "ldapClient.ts"
Cohesion: 0.15
Nodes (19): bind(), boundConnections, cacheKey(), Connection, encodeLength(), enumerated(), integer(), ldapMessage() (+11 more)

### Community 9 - "firstParam"
Cohesion: 0.14
Nodes (33): ActivatePage(), Classification, ClassificationsPage(), CustomFieldsPage(), Named, FlagTypesPage(), Keyword, KeywordsPage() (+25 more)

### Community 10 - "mysql"
Cohesion: 0.05
Nodes (37): context, dockerfile, mailpit, mysql, DATABASE_URL, HOST, MYSQL_DATABASE, MYSQL_PASSWORD (+29 more)

### Community 11 - "rest.ts"
Cohesion: 0.05
Nodes (76): fastify-type-provider-zod@^7.0.0, ForbiddenError, customFieldValue(), customFieldValues(), listBugs(), withCustomFields(), listApplicableCustomFields(), listCustomFields() (+68 more)

### Community 12 - "fieldValues.ts"
Cohesion: 0.38
Nodes (5): EDITABLE_FIELD_NAMES, EditableFieldName, editableFieldNameSchema, FieldValueInput, fieldValueInputSchema

### Community 13 - "ReportBuilder"
Cohesion: 0.06
Nodes (22): EntityCounts, ImportReport, ImportWarning, ReportBuilder, loadParamsTransform(), loadValuesTransform(), loadValuesWriter(), statusRows (+14 more)

### Community 14 - "bugs.ts"
Cohesion: 0.09
Nodes (26): ACTIVITY_FIELD_NAMES, ActivityLookups, ActivityRow, EMAIL_FIELDS, mapActivity(), BugRow, attachIdFromExtraData(), CommentRow (+18 more)

### Community 15 - "actions.ts"
Cohesion: 0.16
Nodes (52): addCcAction(), addCommentAction(), addDependencyAction(), adminCrud(), adoptSessionCookie(), controlField(), createBugAction(), createClassificationAction() (+44 more)

### Community 16 - "m1Attachments.test.ts"
Cohesion: 0.20
Nodes (7): AttachmentRow, mapAttachment(), AttachmentInput, harness(), lookups, lookups, row

### Community 17 - "ref_vitest"
Cohesion: 0.05
Nodes (42): adapter, CORE_GROUPS, ensureCoreGroups(), primary, prisma, runSeed(), clearSentMails(), getSentMails() (+34 more)

### Community 18 - "transport.ts"
Cohesion: 0.14
Nodes (21): ascending(), bugIdsWhere(), runSanityChecks(), SanityProblem, BUG_CHILD_TABLES, BugChildTable, BugIdColumn, deleteOrphanedRows() (+13 more)

### Community 19 - "mfaRepository.ts"
Cohesion: 0.12
Nodes (35): base32Decode(), base32Encode(), generateTotpSecret(), otpauthUrl(), totpAt(), RFC-6238, verifyTotp(), verifyTotpStep() (+27 more)

### Community 20 - "workflow/index.ts"
Cohesion: 0.10
Nodes (18): Corrections made during orchestrator verification, Delegation outcomes, M0 — Specification and harnesses, Wave 1 (parallel), BugStatus, isReopen(), REOPEN_TARGETS, RESOLVED_STATUSES (+10 more)

### Community 21 - "resolveUser"
Cohesion: 0.25
Nodes (9): resolveUser(), toStatus(), resolveApiKeyUser(), 2.1 Error envelope — incompatible code space, 2.2 List envelope — `{data,total,limit,offset}` vs `{bugs:[...]}`, 2.3 Field naming — camelCase vs Bugzilla snake_case, 2.4 Auth — `ApiKey` header vs Bugzilla token/key params, 2.5 Login — `/rest/login` does not exist (+1 more)

### Community 22 - "schemas/auth.ts"
Cohesion: 0.17
Nodes (13): activateSchema, createApiKeySchema, emailChangeSchema, forgotPasswordSchema, LoginInput, loginSchema, passwordPolicy(), RegisterInput (+5 more)

### Community 23 - "seeAlso/index.ts"
Cohesion: 0.26
Nodes (12): classifyTracker(), invalid(), isSeeAlsoUrl(), NormalizedSeeAlsoUrl, normalizeSeeAlsoUrl(), positiveInt(), seeAlsoMutationBodySchema, seeAlsoReplacementSchema (+4 more)

### Community 24 - "mfaPolicy.test-int.ts"
Cohesion: 0.23
Nodes (11): base32Decode(), codeFor(), createAdmin(), enrollAndActivate(), post(), put(), requireMfa(), STEP (+3 more)

### Community 25 - "shared/package.json"
Cohesion: 0.19
Nodes (13): dependencies, zod@^4.6.7, devDependencies, fast-check@^4.10.2, @types/node@^26.6.6, typescript@^5.9.3, @types/node, typescript (+5 more)

### Community 26 - "importRun.ts"
Cohesion: 0.08
Nodes (27): failingSource(), fakeSource(), FakeSourceOptions, fullColumns(), Row, SchemaColumn, fixtureSql(), FROZEN (+19 more)

### Community 27 - "writers/customFields.ts"
Cohesion: 0.14
Nodes (19): CustomFieldType, inferType(), isBoolean(), isDate(), mapFieldType(), MappedFieldType, MergedOption, mergeOptions() (+11 more)

### Community 28 - "services.test-int.ts"
Cohesion: 0.12
Nodes (5): resolveWorkerId(), ENV_VARS, PARAMS, radiusAccept(), startRadiusServer()

### Community 29 - "xml.ts"
Cohesion: 0.09
Nodes (35): ATTACHMENT_CONTAINERS, ATTACHMENT_SCALARS, AttachmentRow, BUG_CONTAINERS, BUG_SCALARS, BugRow, buildTree(), CcRow (+27 more)

### Community 30 - "booleanChart.ts"
Cohesion: 0.07
Nodes (32): BooleanChartGroup, booleanChartSchema, BugWhere, CHART_FIELDS, ChartField, compileChart(), compileCondition(), compileCustomCondition() (+24 more)

### Community 31 - "permissions/index.ts"
Cohesion: 0.17
Nodes (13): BugVisibilityContext, canConfirmBug(), canEditBug(), canEnterBug(), ControlFlag, Controls, GroupIds, hasFlag() (+5 more)

### Community 32 - "m1BugAccess.test.ts"
Cohesion: 0.07
Nodes (23): BugLookups, mapBug(), Condition, FIELDS, IGNORED, KNOWN_RESOLUTIONS, KNOWN_STATUSES, mapResolution() (+15 more)

### Community 33 - "server.ts"
Cohesion: 0.19
Nodes (6): SEED_PASSWORD, StartOptions, startMysqlOnce(), Running, API_PORT, globalSetup()

### Community 34 - "mail.locale.test.ts"
Cohesion: 0.09
Nodes (18): bugAfterUpdate, BugAfterUpdateContext, bugBeforeUpdate, BugBeforeUpdateContext, HookHandler, hooks, HookUnregister, HookVetoError (+10 more)

### Community 35 - "transform/groups.ts"
Cohesion: 0.18
Nodes (13): CONTROL_VALUES, flattenGroups(), GroupGroupRow, GroupRow, mapControlValue(), mapGroup(), mapGroupName(), UserGroupRow (+5 more)

### Community 36 - "MysqlSourceReader"
Cohesion: 0.12
Nodes (14): SourceCharset, isCfName(), OPTIONAL_SOURCE_COLUMNS, OPTIONAL_SOURCE_TABLES, SELECT_ALTERNATES, SOURCE_COLUMNS, SOURCE_KEYS, MysqlSourceReader (+6 more)

### Community 37 - "steps"
Cohesion: 0.15
Nodes (16): runs-on, steps, jobs, e2e, test, name, on, pull_request (+8 more)

### Community 38 - "server/package.json"
Cohesion: 0.22
Nodes (9): devDependencies, @types/bcrypt@^6.0.0, @types/nodemailer@^8.0.2, typescript@^5.9.3, vitest@^5.0.5, typescript, vitest, @types/bcrypt (+1 more)

### Community 39 - "customFieldRepository.ts"
Cohesion: 0.12
Nodes (20): afterValue(), beforeValue(), CustomFieldOptionPatch, customFieldOptionPatchSchema, CustomFieldOptionView, CustomFieldPatch, customFieldPatchSchema, CustomFieldView (+12 more)

### Community 40 - "scheduler.ts"
Cohesion: 0.16
Nodes (20): Session, getPreferencesForUsers(), buildWhineMail(), claimTick(), MAIL_COLUMNS, periodSlot(), releaseTick(), runDueWhines() (+12 more)

### Community 41 - "src/index.ts"
Cohesion: 0.07
Nodes (16): VERSION, createAttachmentSchema, alias, CreateBugInput, isoDate, EditCommentInput, ListCommentsQuery, listCommentsQuerySchema (+8 more)

### Community 42 - "package.json"
Cohesion: 0.12
Nodes (17): devDependencies, typescript@^5.9.3, vitest@^5.0.5, typescript, vitest, name, packageManager, private (+9 more)

### Community 43 - "flagRepository.ts"
Cohesion: 0.08
Nodes (30): ActorContext, currentActor(), storage, ActivityChange, activityEntry(), activityValue(), addFlagExclusion(), addFlagInclusion() (+22 more)

### Community 44 - "bugRepository.ts"
Cohesion: 0.05
Nodes (64): InvalidReferenceError, WorkflowError, errorEnvelope(), HttpError, registerErrorEnvelope(), showsDebug(), applyCreateParams(), assertChangeParams() (+56 more)

### Community 45 - "authRepository.ts"
Cohesion: 0.10
Nodes (45): applyRegistrationPolicy(), Complexity, COMPLEXITY_RULES, configuredComplexity(), loginPasswordNeedsChange(), parseRegexpParam(), sessionCookieSettings(), ldapOverrides() (+37 more)

### Community 46 - "dependencies"
Cohesion: 0.08
Nodes (33): dependencies, bcrypt@^6.0.0, fastify@^5.12.7, @fastify/cookie@^11.1.3, @fastify/multipart@^10.1.5, @fastify/rate-limit@^11.2.1, @fastify/swagger@^9.9.2, @fastify/swagger-ui@^6.1.2 (+25 more)

### Community 47 - "t.ts"
Cohesion: 0.14
Nodes (15): fromAcceptLanguage(), resolveLocale(), Catalog, catalog, en, Locale, localeSchema, SUPPORTED_LOCALES (+7 more)

### Community 48 - "cadence.ts"
Cohesion: 0.27
Nodes (7): isDue(), isoDayOfWeek(), nextDueAfter(), slotOn(), WhineScheduleSpec, daily, load()

### Community 49 - "customFieldSearch.test-int.ts"
Cohesion: 0.08
Nodes (9): authed(), cleanupProductIds, authHeaders(), seedShapes(), authed(), chart, makeWhine(), post() (+1 more)

### Community 50 - "customFieldRepository.test-int.ts"
Cohesion: 0.35
Nodes (8): addCustomFieldOption(), assertField(), invalidate(), optionView(), parse(), removeCustomField(), updateCustomField(), updateCustomFieldOption()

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
Cohesion: 0.22
Nodes (9): diffVisibility(), GroupControlRow, mapGroupControl(), ClassificationRow, Named, TaxonomyInput, writeGroupControls(), loadTaxonomyTransform() (+1 more)

### Community 56 - "reports/page.tsx"
Cohesion: 0.31
Nodes (6): GROUP_BY_FIELDS, Report, ReportGroup, ReportsPage(), SavedSearch, barWidth()

### Community 57 - "releaseCheck.ts"
Cohesion: 0.29
Nodes (9): CacheConfig, cacheGet(), cacheKey(), cacheSet(), exchange(), pickServer(), fetchText(), lastAttempt (+1 more)

### Community 58 - "ForbiddenError"
Cohesion: 0.08
Nodes (49): NotFoundError, sendBugMail(), recordActivity(), assertAttachmentSize(), assertAttachmentVisible(), authorizeAttachmentEdit(), createAttachment(), deleteAttachment() (+41 more)

### Community 59 - "ValidationError"
Cohesion: 0.21
Nodes (20): ValidationError, addSeeAlsoUrl(), assertCanEditAll(), BugLock, canEditLocalBug(), isAppError(), listInTx(), listSeeAlso() (+12 more)

### Community 60 - "mfa.test-int.ts"
Cohesion: 0.27
Nodes (9): base32Decode(), codeFor(), enrollAndActivate(), passwordLoginForMfa(), post(), STEP, T0, totpAt() (+1 more)

### Community 61 - "compilerOptions"
Cohesion: 0.18
Nodes (10): compilerOptions, allowJs, incremental, jsx, moduleResolution, plugins, exclude, extends (+2 more)

### Community 62 - "Typezilla Status"
Cohesion: 0.29
Nodes (4): Ops 015 Harness and Hygiene, Phase 5 Cost Results, Parallel Integration Suite, Per-worker Database Schemas

### Community 63 - "Bugzilla 5.2 Parameter Inventory (Reference Only)"
Cohesion: 0.11
Nodes (19): Bugzilla 5.2 Parameter Inventory (Reference Only), Counts, Panel: Admin (`Bugzilla/Config/Admin.pm`, sortkey 200) — 4 parameters, Panel: Advanced (`Bugzilla/Config/Advanced.pm`, sortkey 1700) — 4 parameters, Panel: Attachment (`Bugzilla/Config/Attachment.pm`, sortkey 400) — 5 parameters, Panel: Auth (`Bugzilla/Config/Auth.pm`, sortkey 300) — 14 parameters, Panel: BugChange (`Bugzilla/Config/BugChange.pm`, sortkey 500) — 7 parameters, Panel: BugFields (`Bugzilla/Config/BugFields.pm`, sortkey 600) — 10 parameters (+11 more)

### Community 64 - "cli.ts"
Cohesion: 0.06
Nodes (31): CliDeps, defaultSource(), errorText(), issueLines(), Out, printReport(), runCli(), Source (+23 more)

### Community 65 - "compilerOptions"
Cohesion: 0.20
Nodes (9): compilerOptions, esModuleInterop, forceConsistentCasingInFileNames, module, moduleResolution, noEmit, skipLibCheck, strict (+1 more)

### Community 66 - "bugVisibility.test.ts"
Cohesion: 0.24
Nodes (5): VisibilityControl, CONTROL_VALUES, distinctIds(), groupsAndOutsideUser(), userIdOutsideGroups()

### Community 67 - "run/page.tsx"
Cohesion: 0.14
Nodes (13): config, ControlSelect(), GroupControl, GroupControlsPage(), BugRow, RunSavedSearchPage(), BugRow, SearchPage() (+5 more)

### Community 68 - "Typezilla"
Cohesion: 0.22
Nodes (3): Bugzilla 5 Importer, Custom Fields, Typezilla

### Community 69 - "bz52.web"
Cohesion: 0.09
Nodes (22): context, dockerfile, build, environment, image, tmpfs, volumes, build (+14 more)

### Community 70 - "importPrerequisites.test-int.ts"
Cohesion: 0.22
Nodes (8): Conventions, Environment variables for apps/web, M9 Implementation Brief — Web UI, New packages in apps/web, Next.js app setup in `apps/web/`, Playwright e2e tests (`apps/web/e2e/`), Playwright setup notes, Scope

### Community 71 - "requireAuth"
Cohesion: 0.06
Nodes (58): runWithActor(), fastify, FastifyRequest, requireAuth(), deleteBug(), addMember(), assertNoInheritanceCycle(), createGroup() (+50 more)

### Community 72 - "schemas/customFields.ts"
Cohesion: 0.13
Nodes (15): CUSTOM_FIELD_TYPES, CustomFieldInput, customFieldInputSchema, customFieldNameSchema, CustomFieldOptionInput, customFieldOptionInputSchema, CustomFieldType, customFieldTypeSchema (+7 more)

### Community 73 - "paramAuth.ts"
Cohesion: 0.12
Nodes (17): AuthProvider, fastify, FastifyInstance, getAuthProvider(), ldapEnvConfig(), parseRoleMap(), LDAP_PARAMS, RADIUS_PARAMS (+9 more)

### Community 74 - "Custom Field EAV Storage"
Cohesion: 0.29
Nodes (5): M3 Custom Fields, Runtime Zod Schema Builder, Custom Field EAV Storage, M3 Custom Fields Implementation Brief, M3 Outcome Notes

### Community 75 - "install.sh"
Cohesion: 0.52
Nodes (6): die(), info(), prompt(), install.sh script, success(), warn()

### Community 76 - "transport.ts"
Cohesion: 0.16
Nodes (20): claimable(), createEnvTransport(), deliver(), flushMailQueue(), getTransport(), isOn(), MailTransport, readParam() (+12 more)

### Community 77 - "allowBuilds"
Cohesion: 0.29
Nodes (6): allowBuilds, bcrypt, esbuild, prisma, @prisma/engines, packages

### Community 78 - "params/registry.ts"
Cohesion: 0.18
Nodes (9): PARAM_PANELS, PARAMS, ParamSpec, ParamType, SELECT_CHOICES, ValidatedParam, EXPECTED, EXPECTED_PANELS (+1 more)

### Community 79 - "customFieldWrite.test-int.ts"
Cohesion: 0.18
Nodes (11): assertProductsExist(), assertVisibilityControl(), createCustomField(), mkFields(), mkFields(), cfActivity(), mkBool(), mkDate() (+3 more)

### Community 80 - "search/report.ts"
Cohesion: 0.32
Nodes (5): FieldDef, GROUP_BY_FIELDS, GROUPABLE_CUSTOM_TYPES, ReportGroup, defs

### Community 81 - "Typezilla Status"
Cohesion: 0.17
Nodes (11): M1 Parity Fields and Audit Completeness, M2 Bugzilla 5 Importer, M4 Reports and Whining, M5 Voting, Post-v1 Implementation Plan, M4 Outcome Notes, M4 Reports and Whining Brief, M5 Review Follow-ups (+3 more)

### Community 83 - "M1–M8 task index (from `docs/plans/pv3-019-parallel-plan.md`)"
Cohesion: 0.20
Nodes (10): M0 — Specification and harnesses (tasks 1–7), M1–M8 task index (from `docs/plans/pv3-019-parallel-plan.md`), M1 — Security and data model (tasks 8–21), M2 — Admin configuration (tasks 22–44), M3 — Bug features (tasks 45–63), M4 — Search, lists and reports (tasks 64–82), M5 — Mail (tasks 83–94), M6 — API contracts (tasks 95–107) (+2 more)

### Community 84 - "recorder.ts"
Cohesion: 0.17
Nodes (14): ContractCase, ContractFixture, loadFixtures(), normalizeVolatile(), typezillaPath(), VOLATILE, VOLATILE_KEYS, ADMIN (+6 more)

### Community 85 - "bugmail.ts"
Cohesion: 0.10
Nodes (12): runMailBeforeSendHooks(), BugChange, BugForRecipients, resolveRecipients(), Viewer, sendMail, state, sendMail (+4 more)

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

### Community 91 - "bugs/[id]/page.tsx"
Cohesion: 0.14
Nodes (22): CustomFieldInputs(), Activity, BugPage(), Comment, Flag, ProductWithMilestones, inFlightPolicy, productPolicy() (+14 more)

### Community 92 - "shared/tsconfig.json"
Cohesion: 0.50
Nodes (3): extends, include, ../../tsconfig.base.json

### Community 93 - "layout.tsx"
Cohesion: 0.31
Nodes (6): ImpersonationBanner(), metadata, RootLayout(), ProfilePage(), CurrentUser, currentUser

### Community 94 - "FlagType"
Cohesion: 0.32
Nodes (8): FlagType, Component, Named, Bug, Fragment summary, Owning-task mapping (plan `docs/plans/pv3-019-parallel-plan.md`), Summary, Transport surface notes

### Community 95 - "pv2-018 Task 8 — Extension / REST compatibility recon"
Cohesion: 0.20
Nodes (9): 1.2 `/rest/*` in `apps/server/src/routes/products.ts`, 1.3 Non-`/rest` in `apps/server/src/routes/auth.ts`, 1. Current HTTP surface (authoritative line numbers), 6. Recommendations (cheap aliases vs intentional deviations), 7. Open questions for the orchestrator / Task 23, 8. Task 23 outcome (implemented), Explicitly out of scope (per the parallel plan), Keep as intentional deviations (document, don't implement) (+1 more)

### Community 96 - "nav/registry.ts"
Cohesion: 0.36
Nodes (6): navItems, loadNavItems(), NavItemModule, navItemsFor(), NavAudience, NavItem

### Community 97 - "ref_mysql2"
Cohesion: 0.07
Nodes (35): FIXTURE_DIR, fixtureDbName(), loadBugzillaFixture(), scratchDbName(), startMysqlOnceForWorker(), BRIEF_TABLES, Fixture, load() (+27 more)

### Community 102 - "canSeeBug"
Cohesion: 0.20
Nodes (11): M1 — Security and data model, M8 — Final checks, Wave 2 (depends on 3, 5, 7), Wave 37 (depends on 112), Wave 38 (depends on 113–116), Wave 3 (depends on 8–13), Wave 4 (depends on 14, 15), Wave 5 (depends on 17) (+3 more)

### Community 103 - "csv.properties.test.ts"
Cohesion: 0.23
Nodes (6): bugsToCSV(), cell(), RFC-4180, cell, RFC-4180, RFC-4180

### Community 104 - "Typezilla Parallel Plan — Full Bugzilla 5.2 Parity (pv3)"
Cohesion: 0.12
Nodes (15): M2 — Admin configuration, M7 — Importer and XML completeness, Risks and mitigations, Rules for every subagent prompt, Scope and acceptance criteria, Typezilla Parallel Plan — Full Bugzilla 5.2 Parity (pv3), Wave 10 (depends on 33–39), Wave 11 (depends on 40, 41) (+7 more)

### Community 105 - "flags.ts"
Cohesion: 0.22
Nodes (12): FlagRow, FlagTargetRow, FlagTypeRow, mapFlag(), mapFlagType(), FlagsInput, FlagTargetsInput, writeFlags() (+4 more)

### Community 106 - "M7 Notifications Brief"
Cohesion: 0.50
Nodes (3): Bugmail Composer, Email Preferences, M7 Notifications Brief

### Community 107 - "ref_node_url"
Cohesion: 0.12
Nodes (13): readme, FIXTURE_README, README, compose(), install(), read(), readme(), around() (+5 more)

### Community 108 - "mfaPersistence.test-int.ts"
Cohesion: 0.06
Nodes (36): TestUser, changeEmail(), failLogins(), login(), loginAsAdmin(), post(), T0, base32Decode() (+28 more)

### Community 109 - "2026-11-20 — M0 Wave 1"
Cohesion: 0.22
Nodes (8): 2026-11-20 — M0 Wave 1, M1 execution and first gate, M2 implementation and working gate, Next work, Next work, pv3 execution log, Reference environment, Verification

### Community 110 - "loginAs"
Cohesion: 0.06
Nodes (29): loginAs(), authorOwnsAttachment(), editorAuthoredAttachmentOnOthersBug(), insertAttachment(), spies, base32Decode(), codeFor(), enrollAndActivate() (+21 more)

### Community 111 - "sessionHeaders"
Cohesion: 0.24
Nodes (6): GET(), GET(), GET(), API_URL, sessionHeaders(), fetchMock

### Community 112 - "ldapClient.test.ts"
Cohesion: 0.33
Nodes (12): encodeLength(), enumerated(), ldapMessage(), ldapResult(), octetString(), parseChildren(), parseTlv(), SearchEvent (+4 more)

### Community 113 - "buildCustomFieldsSchema.test.ts"
Cohesion: 0.20
Nodes (10): buildCustomFieldsSchema(), isClear(), all, create(), due, flag, tags, team (+2 more)

### Community 114 - "watchUserRepository.ts"
Cohesion: 0.46
Nodes (5): WatchError, addWatch(), getWatchers(), getWatching(), removeWatch()

### Community 115 - "voteSearch.test-int.ts"
Cohesion: 0.36
Nodes (5): authed(), marker(), setup(), setVotes(), votesSum()

### Community 116 - "attachmentSecurity.test-int.ts"
Cohesion: 0.29
Nodes (5): hiddenBug(), insiderAndOutsider(), makeBug(), multipart(), upload()

### Community 117 - "exports"
Cohesion: 0.18
Nodes (11): exports, ./i18n, ./import/xml, ./params, ./permissions, ./permissions/bugVisibility, ./search, ./seeAlso (+3 more)

### Community 118 - "ldap.ts"
Cohesion: 0.09
Nodes (29): INVALID_CREDENTIALS, isLocalAccount(), signInDirectoryAccount(), filterAttributes(), LdapFilter, matchesFilter(), parseLdapFilter(), parseOne() (+21 more)

### Community 119 - "API contract harness (Bugzilla 5.2 parity)"
Cohesion: 0.33
Nodes (5): API contract harness (Bugzilla 5.2 parity), Fixtures, Layout, Recording fixtures from the live 5.2 reference, Running the replay (offline, deterministic)

### Community 120 - "attachmentLifecycle.test-int.ts"
Cohesion: 0.14
Nodes (15): adminGroup(), editbugsGroup(), file(), makeAuthorAndBug(), makeBug(), setup(), file(), makeBug() (+7 more)

### Community 121 - "workflowRepository.ts"
Cohesion: 0.15
Nodes (17): assertNoStrandedBugs(), findTransition(), getWorkflowDefinition(), pairKey(), saveWorkflowDefinition(), WorkflowDb, DEFAULT_WORKFLOW, ParsedWorkflowDefinition (+9 more)

### Community 122 - "impersonation.test.ts"
Cohesion: 0.25
Nodes (6): ADMIN, adminSession, db, impersonationSession, inject(), TARGET

### Community 123 - "helpers/db.ts"
Cohesion: 0.13
Nodes (19): mysql-memory-server@^1.17.0, bootStandalone(), bootWorkerDb(), defaultDeps, MySQLDB, schemaNameForWorker(), schemaNameFromUrl(), SqlConnection (+11 more)

### Community 124 - "cli.test.ts"
Cohesion: 0.27
Nodes (7): loadCli(), ARGV, BLOCKER, exec(), execXml(), harness(), REPORT

### Community 125 - "migration31-auth-provider.test-int.ts"
Cohesion: 0.40
Nodes (5): dirs(), migrateAll(), MIGRATIONS_DIR, SCHEMA_FILE, SCRATCH_DB

### Community 126 - "seeAlsoUpdate.test-int.ts"
Cohesion: 0.24
Nodes (4): authHeaders(), editorFixture(), getBug(), putBug()

### Community 127 - "siteParams.ts"
Cohesion: 0.21
Nodes (12): DISPLAY_PARAMS, escapeHtml(), fastify, FastifyRequest, isAdmin(), maskEmails(), pathOf(), PUBLIC_PREFIXES (+4 more)

### Community 128 - "radiusClient.ts"
Cohesion: 0.36
Nodes (7): attribute(), hidePassword(), md5(), parseServer(), radiusAuthenticate(), RadiusOptions, RFC-2865

### Community 129 - "ProductGroupControlRecord"
Cohesion: 0.28
Nodes (5): ProductGroupControlRecord, BugVisibilityContext, Ctx, ctx(), reporterAndCc()

### Community 130 - "Bugzilla 5.2 Parity Matrix — Index"
Cohesion: 0.40
Nodes (5): Assessment progress, Bugzilla 5.2 Parity Matrix — Index, Owning milestone/task explanation, Scope definitions, Status of this index

### Community 131 - "subpathExports.test.ts"
Cohesion: 0.32
Nodes (3): COLUMNS, DEFAULT_COLUMNS, SORTABLE_COLUMNS

### Community 132 - "run.ts"
Cohesion: 0.09
Nodes (39): PreflightError, DRY_RUN_TABLES, ImportStageError, runImport(), mapFlagTarget(), mapGroupInheritance(), planParameters(), NamedQueryRow (+31 more)

### Community 133 - "shadowDb.ts"
Cohesion: 0.22
Nodes (10): getDatabaseUrl(), registerInfraEffects(), clients, closeShadowClients(), runWithShadow(), SHADOW_MODELS, shadowClientFor(), ShadowConfig (+2 more)

### Community 135 - "createTaxonomy"
Cohesion: 0.06
Nodes (38): createComponent(), createTaxonomy(), insertBug(), makeBug(), twoBugs(), assignBugToGroup(), createBugGroupRow(), restrictedFixture() (+30 more)

### Community 137 - "resolveRecipients"
Cohesion: 0.20
Nodes (9): Context for the executing session, Execution notes for the orchestrating session, The plan, Typezilla Parallel Plan — Full Bugzilla Parity (pv2), Wave 1 (parallel — all red tests + recon; no two tasks touch the same file), Wave 2 (depends on 1 — green for wave-1 behaviors; builders need their red tests to exist), Wave 4 (depends on 3), Wave 5 (depends on 4 and on the task-8 recon report) (+1 more)

### Community 138 - "Importer fidelity harness (M0 task 3)"
Cohesion: 0.40
Nodes (4): Current state: MINIMAL DEV FIXTURE (intentionally red), Importer fidelity harness (M0 task 3), Regenerating the reference dump, Running

### Community 139 - "openapi.test-int.ts"
Cohesion: 0.33
Nodes (4): @apidevtools/swagger-parser@^13.1.0, collectEnumValues(), EXPECTED, @apidevtools/swagger-parser

### Community 140 - "fidelity.test-int.ts"
Cohesion: 0.29
Nodes (4): SQL_PATH, statusMappings, targetRows(), targetTables()

### Community 141 - "bugzilla-5.2-matrix.md"
Cohesion: 0.22
Nodes (4): Bugzilla 5.2 Reference Inventory — CGI Scripts, email_in.pl, and User Settings, Root CGI scripts and email_in.pl, Row counts, User setting definitions

### Community 144 - "infra/params.ts"
Cohesion: 0.40
Nodes (5): INFRA_PARAMS, InfraParams, loadInfraParams(), perRequest, readInfraParams()

### Community 146 - "migration20-parity-fields.test-int.ts"
Cohesion: 0.40
Nodes (4): migrationDirs(), MIGRATIONS_DIR, SCRATCH_DB, seedAtMigration19()

### Community 147 - "migration30-whine-claim.test-int.ts"
Cohesion: 0.40
Nodes (5): dirs(), migrateAll(), MIGRATIONS_DIR, SCHEMA_FILE, SCRATCH_DB

### Community 148 - "systemParameterRepository.ts"
Cohesion: 0.15
Nodes (21): getDependencies(), canViewBug(), cachedValues, canonicalDefault(), getSystemParameterValuesFresh(), listSystemParameters(), dependencyGraphRoutes(), idParams (+13 more)

### Community 149 - "createUser"
Cohesion: 0.07
Nodes (42): addToGroup(), createGroupRow(), createUser(), setControl(), Taxonomy, authed(), decoyFixture(), file() (+34 more)

### Community 150 - "ref_vitest"
Cohesion: 0.07
Nodes (26): buildApp(), firstHeader(), loggerConfig(), normalize(), resolveClientIp(), ENV_VARS, creds, post() (+18 more)

### Community 151 - "customFieldsParity.test-int.ts"
Cohesion: 0.38
Nodes (4): adminPost(), authed(), LARGE, mkController()

### Community 152 - "importGuard.test.ts"
Cohesion: 0.33
Nodes (5): findForbiddenImports(), IMPORT_DIR, specifiers(), tsFiles(), WORKFLOW_VALIDATORS

### Community 153 - "M6 — API contracts"
Cohesion: 0.29
Nodes (7): M6 — API contracts, Wave 28 (depends on 94; extends task 2), Wave 29 (depends on 95–99), Wave 30 (depends on 100), Wave 31 (depends on 102, 103), Wave 32 (depends on 104, 105), Wave 33 (depends on 101, 106)

### Community 154 - "envAuth.ts"
Cohesion: 0.47
Nodes (5): headerName(), headerValue(), resolveEnvUser(), USER_SELECT, AUTH_PROVIDER_ENV

### Community 155 - "pv2-018 Task 23 — Bugzilla REST v1 compatibility layer"
Cohesion: 0.29
Nodes (6): 1. Auth (Bugzilla credential forms), 2. login / logout / valid_login, 3. Bug routes and response shapes, 4. cc / votes adapters, product / user / field, 5. Intentional deviations (documented, not chased), pv2-018 Task 23 — Bugzilla REST v1 compatibility layer

### Community 156 - "M5 — Mail"
Cohesion: 0.33
Nodes (6): M5 — Mail, Wave 23 (depends on 82), Wave 24 (depends on 83–87), Wave 25 (depends on 88), Wave 26 (depends on 89), Wave 27 (depends on 90–93)

### Community 158 - "ref_node_fs"
Cohesion: 0.08
Nodes (13): FeatureRouteModule, featureRoutes(), loadFeatureRouteModules(), fixtureDir, root, here, referencedKeys(), SRC_ROOTS (+5 more)

### Community 159 - "M3 — Bug features"
Cohesion: 0.29
Nodes (7): M3 — Bug features, Wave 13 (depends on 44), Wave 14 (depends on 45–52), Wave 15 (depends on 53), Wave 16 (depends on 56–59), Wave 17 (depends on 60), Wave 18 (depends on 54–62)

### Community 160 - "enabled.test.ts"
Cohesion: 0.50
Nodes (3): ENV_KEYS, load(), saved

### Community 161 - "schemas/flag.ts"
Cohesion: 0.43
Nodes (5): CreateFlagTypeInput, createFlagTypeSchema, FlagStatus, flagStatusSchema, setFlagSchema

### Community 162 - "votes.test.ts"
Cohesion: 0.60
Nodes (4): canCast(), exceedsBudget(), remainingBudget(), shouldAutoConfirm()

### Community 163 - "whineSchema.test-int.ts"
Cohesion: 0.50
Nodes (4): dirs(), migrateAll(), MIGRATIONS_DIR, SCRATCH_DB

### Community 164 - "bugs/page.tsx"
Cohesion: 0.50
Nodes (4): BUG_SORTS, BugListPage(), BugRow, toInt()

### Community 165 - "M4 — Search, lists and reports"
Cohesion: 0.40
Nodes (5): M4 — Search, lists and reports, Wave 19 (depends on 63), Wave 20 (depends on 64–71), Wave 21 (depends on 72–75), Wave 22 (depends on 76–81)

### Community 166 - "NOTIFICATION_EVENTS"
Cohesion: 0.50
Nodes (3): NOTIFICATION_EVENTS, NotificationEvent, notificationEventSchema

## Knowledge Gaps
- **52 isolated node(s):** `RFC-4180`, `RFC-4180`, `RFC-4180`, `RFC-6238`, `RFC-6238` (+47 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 1199 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **13 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `prisma` connect `ref_vitest` to `fixtures.ts`, `importWriters.ts`, `run.ts`, `prismaCode`, `compat.ts`, `bugExportRepository.ts`, `createTaxonomy`, `ldapClient.ts`, `rest.ts`, `fidelity.test-int.ts`, `infra/params.ts`, `transport.ts`, `mfaRepository.ts`, `systemParameterRepository.ts`, `createUser`, `ref_vitest`, `customFieldsParity.test-int.ts`, `mfaPolicy.test-int.ts`, `migration20-parity-fields.test-int.ts`, `envAuth.ts`, `importRun.ts`, `services.test-int.ts`, `commentRepository.test-int.ts`, `server.ts`, `mail.locale.test.ts`, `customFieldRepository.ts`, `scheduler.ts`, `flagRepository.ts`, `bugRepository.ts`, `authRepository.ts`, `customFieldSearch.test-int.ts`, `customFieldRepository.test-int.ts`, `ForbiddenError`, `ValidationError`, `mfa.test-int.ts`, `cli.ts`, `requireAuth`, `paramAuth.ts`, `transport.ts`, `customFieldWrite.test-int.ts`, `bugmail.ts`, `mfaPersistence.test-int.ts`, `loginAs`, `watchUserRepository.ts`, `voteSearch.test-int.ts`, `attachmentSecurity.test-int.ts`, `ldap.ts`, `attachmentLifecycle.test-int.ts`, `workflowRepository.ts`, `seeAlsoUpdate.test-int.ts`, `siteParams.ts`?**
  _High betweenness centrality (0.080) - this node is a cross-community bridge._
- **Are the 10 inferred relationships involving `insertBug()` (e.g. with `makeBug()` and `makeBug()`) actually correct?**
  _`insertBug()` has 10 INFERRED edges - model-reasoned connections that need verification._
- **What connects `RFC-4180`, `RFC-4180`, `RFC-4180` to the rest of the system?**
  _52 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `fixtures.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.05194805194805195 - nodes in this community are weakly interconnected._
- **Why does `next` connect `run/page.tsx` to `e2e/helpers.ts`, `bugs/page.tsx`, `firstParam`, `actions.ts`, `t.ts`, `sessionHeaders`, `bugs/[id]/page.tsx`, `layout.tsx`?**
  _High betweenness centrality (0.024) - this node is a cross-community bridge._
- **Should `e2e/helpers.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.08490566037735849 - nodes in this community are weakly interconnected._
- **Why does `canSeeBug()` connect `canSeeBug` to `ProductGroupControlRecord`, `bugVisibility.test.ts`, `run.ts`, `bugRepository.ts`, `M1–M8 task index (from `docs/plans/pv3-019-parallel-plan.md`)`, `permissions/index.ts`?**
  _High betweenness centrality (0.022) - this node is a cross-community bridge._