# Graph Report - typezilla  (2026-11-24)

## Corpus Check
- 677 files · ~436,056 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 12 file(s) not represented in the graph (top: (none) 6, .example 2, .toml 1)

## Summary
- 3774 nodes · 11218 edges · 184 communities (162 shown, 22 thin omitted)
- Extraction: 97% EXTRACTED · 3% INFERRED · 0% AMBIGUOUS · INFERRED: 286 edges (avg confidence: 0.9)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `1dafab33`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- createUser
- attachmentTools.ts
- cli.ts
- Typezilla Rebuild Plan
- compat.ts
- ConflictError
- src/db.ts
- zod
- ldap.ts
- firstParam
- mysql
- rest.ts
- createTaxonomy
- ReportBuilder
- bugs.ts
- actions.ts
- NotFoundError
- web/package.json
- transport.ts
- mfaRepository.ts
- writers/taxonomy.ts
- dataDriven.ts
- timeTrackingRepository.ts
- services.test-int.ts
- 2026-11-20 — M0 Wave 1
- envAuth.ts
- importRun.ts
- writers/customFields.ts
- transport.ts
- xml.ts
- booleanChart.ts
- params/registry.ts
- workflow.ts
- importWritersAttachments.test-int.ts
- extensions/registry.ts
- workflow.ts
- e2e/helpers.ts
- steps
- devDependencies
- customFieldRepository.ts
- permissionRepository.ts
- customFieldRepository.test-int.ts
- package.json
- prismaCode
- markdown.test.ts
- authRepository.ts
- dependencies
- bugs/[id]/page.tsx
- schemas/auth.ts
- next
- ref_node_fs
- M6 Search and Bug Lists Brief
- Bugzilla 5.2 WebService Method Inventory (M0 task 1c)
- InMemoryImportMap
- M2 Importer Implementation Brief
- flags.ts
- reports/page.tsx
- ref_vitest
- siteParams.ts
- importRun.ts
- startMysqlOnceForWorker
- compilerOptions
- Typezilla Status
- Bugzilla 5.2 Parameter Inventory (Reference Only)
- importGuard.test.ts
- compilerOptions
- The plan
- customFieldWrite.test-int.ts
- Typezilla
- bz52.web
- seeAlsoUpdate.test-int.ts
- cadence.ts
- schemas/customFields.ts
- usersAdmin.ts
- Custom Field EAV Storage
- install.sh
- helpers/db.ts
- allowBuilds
- shared/package.json
- attachmentTools.ts
- exports
- Typezilla Status
- BugVote Model
- M1–M8 task index (from `docs/plans/pv3-019-parallel-plan.md`)
- search/report.ts
- csv.properties.test.ts
- AGENTS.md
- depTree.test-int.ts
- M0-M1 Implementation Plan
- next
- server/tsconfig.json
- compileChart
- shared/tsconfig.json
- mfaPersistence.test-int.ts
- FlagType
- pv2-018 Task 8 — Extension / REST compatibility recon
- nav/registry.ts
- requireAdmin
- Breaking Next.js Changes Warning
- Agent Model Pins
- Test Gate Commands
- enabled.test.ts
- savedSearch.ts
- attachmentBase.ts
- src/index.ts
- M7 Notifications Brief
- m1Attachments.test.ts
- adminUsers.test.ts
- flagTypeAdmin.test-int.ts
- mfaPolicy.test-int.ts
- bugRepository.ts
- ValidationError
- importPrerequisites.test-int.ts
- createUser
- ProductGroupControlRecord
- importWriters.ts
- bugExportRepository.ts
- mfaLockEnforcement.test-int.ts
- API contract harness (Bugzilla 5.2 parity)
- sessionHeaders
- schemas/flag.ts
- bugmailTimeRedaction.test.ts
- openapi.test-int.ts
- seeAlsoUpdate.test-int.ts
- releaseCheck.ts
- buildCustomFieldsSchema.test.ts
- flagRepository.ts
- markdown.ts
- privateOnlyBugmail.test.ts
- Bugzilla 5.2 Parity Matrix — Index
- fidelity.test-int.ts
- run.ts
- pv2-018 Task 23 — Bugzilla REST v1 compatibility layer
- bugVisibility.test.ts
- fieldValues.ts
- feature.ts
- votes.test.ts
- Importer fidelity harness (M0 task 3)
- voteSearch.test-int.ts
- bugGroupsDerivedRead.test-int.ts
- bugzilla-5.2-matrix.md
- noDefaultExport.ts
- noItems.ts
- M6 — API contracts
- bugmailVisibility.test.ts
- infra/params.ts
- migration20-parity-fields.test-int.ts
- shadowDb.ts
- M1 — Security and data model
- resolveRecipients
- workflowRepository.ts
- bugParityUpdate.test-int.ts
- scheduler.ts
- whines.ts
- M3 — Bug features
- Typezilla Parallel Plan — Full Bugzilla 5.2 Parity (pv3)
- impersonation.test.ts
- migration30-whine-claim.test-int.ts
- scripts
- quicksearch.ts
- booleanChartCustomFields.test.ts
- M2 — Admin configuration
- M5 — Mail
- bugmail.test.ts
- properties.test.ts
- mail.ts
- M7 — Importer and XML completeness
- permissions/index.ts
- bugs/page.tsx
- massChange.ts
- ref_node_fs
- 2. Cross-cutting shape deltas (the expensive ones)
- @fastify/swagger-ui
- columns.test.ts
- booleanChart.properties.test.ts
- params/registry.test.ts
- transitions.test.ts
- @fastify/cookie
- @fastify/rate-limit
- @fastify/swagger
- fastify-type-provider-zod
- openapi-types@^12.1.3
- @prisma/adapter-mariadb

## God Nodes (most connected - your core abstractions)
1. `prisma` - 190 edges
2. `createUser()` - 188 edges
3. `createTaxonomy()` - 166 edges
4. `insertBug()` - 146 edges
5. `NotFoundError` - 123 edges
6. `ValidationError` - 119 edges
7. `createGroupRow()` - 119 edges
8. `buildApp()` - 116 edges
9. `addToGroup()` - 102 edges
10. `restRoutes()` - 96 edges

## Surprising Connections (you probably didn't know these)
- `7. Open questions for the orchestrator / Task 23` --references--> `sendBugMail()`  [INFERRED]
  docs/plans/pv2-018-extension-compat-recon.md → apps/server/src/notifications/bugmail.ts
- `M3 task 53 + 52 — schema slice and importer M3 (2026-11-22)` --references--> `toApiBug()`  [INFERRED]
  docs/plans/pv3-019-execution.md → apps/server/src/repositories/bugRepository.ts
- `Recon already done (paste into task prompts where noted)` --references--> `Session`  [INFERRED]
  docs/plans/pv2-018-parallel-plan.md → apps/server/src/auth/paramAuth.ts
- `Wave 4 (depends on 3)` --references--> `LdapAuthProvider`  [INFERRED]
  docs/plans/pv2-018-parallel-plan.md → apps/server/src/auth/providers/ldap.ts
- `Remaining review follow-ups` --references--> `BugChildTable`  [INFERRED]
  docs/plans/pv3-019-execution.md → apps/server/src/sanity/queries.ts

## Import Cycles
- 2-file cycle: `apps/server/src/repositories/bugRepository.ts -> apps/server/src/repositories/timeTrackingRepository.ts -> apps/server/src/repositories/bugRepository.ts`
- 2-file cycle: `packages/shared/src/permissions/bugVisibility.ts -> packages/shared/src/permissions/index.ts -> packages/shared/src/permissions/bugVisibility.ts`
- 3-file cycle: `apps/server/src/notifications/bugmail.ts -> apps/server/src/repositories/timeTrackingRepository.ts -> apps/server/src/repositories/bugRepository.ts -> apps/server/src/notifications/bugmail.ts`
- 3-file cycle: `apps/server/src/repositories/bugRepository.ts -> apps/server/src/repositories/timeTrackingRepository.ts -> apps/server/src/repositories/reportRepository.ts -> apps/server/src/repositories/bugRepository.ts`
- 3-file cycle: `apps/server/src/repositories/bugRepository.ts -> apps/server/src/repositories/timeTrackingRepository.ts -> apps/server/src/repositories/savedSearchRepository.ts -> apps/server/src/repositories/bugRepository.ts`
- 4-file cycle: `apps/server/src/notifications/bugmail.ts -> apps/server/src/repositories/timeTrackingRepository.ts -> apps/server/src/repositories/reportRepository.ts -> apps/server/src/repositories/bugRepository.ts -> apps/server/src/notifications/bugmail.ts`
- 4-file cycle: `apps/server/src/repositories/bugRepository.ts -> apps/server/src/repositories/timeTrackingRepository.ts -> apps/server/src/repositories/reportRepository.ts -> apps/server/src/repositories/savedSearchRepository.ts -> apps/server/src/repositories/bugRepository.ts`
- 4-file cycle: `apps/server/src/notifications/bugmail.ts -> apps/server/src/repositories/timeTrackingRepository.ts -> apps/server/src/repositories/savedSearchRepository.ts -> apps/server/src/repositories/bugRepository.ts -> apps/server/src/notifications/bugmail.ts`
- 5-file cycle: `apps/server/src/notifications/bugmail.ts -> apps/server/src/repositories/timeTrackingRepository.ts -> apps/server/src/repositories/reportRepository.ts -> apps/server/src/repositories/savedSearchRepository.ts -> apps/server/src/repositories/bugRepository.ts -> apps/server/src/notifications/bugmail.ts`

## Hyperedges (group relationships)
- **Post-v1 milestone sequence M1-M5** — docs_plans_pv1_011_post_v1_brief_m1_parity_fields, docs_plans_pv1_011_post_v1_brief_m2_importer, docs_plans_pv1_011_post_v1_brief_m3_custom_fields, docs_plans_pv1_011_post_v1_brief_m4_reports_whining, docs_plans_pv1_011_post_v1_brief_m5_voting [EXTRACTED 1.00]
- **v1 rebuild milestone briefs implementing the rebuild plan** — docs_plans_v1_001_typezilla_rebuild_rebuild_plan, docs_plans_v1_002_m0_m1_brief_m0_m1_brief, docs_plans_v1_003_m2_brief_identity_sessions, docs_plans_v1_004_m3_brief_permission_engine_brief, docs_plans_v1_005_m4_brief_bug_lifecycle_brief, docs_plans_v1_006_m5_brief_attachments_flags_brief, docs_plans_v1_007_m6_brief_search_brief, docs_plans_v1_008_m7_brief_notifications_brief, docs_plans_v1_009_m8_brief_rest_hardening_brief [EXTRACTED 1.00]
- **Whining feature stack: scheduler, at-most-once sends, user-facing docs** — readme_whining, docs_plans_pv1_014_m4_brief_whine_scheduler, docs_plans_pv1_014_m4_brief_at_most_once_sends [INFERRED 0.85]

## Communities (184 total, 22 thin omitted)

### Community 0 - "createUser"
Cohesion: 0.04
Nodes (35): FIXTURES_DIR, SeedContext, SEEDS, seedUser(), createApiKeyFor(), createUser(), authed(), authHeaders() (+27 more)

### Community 1 - "attachmentTools.ts"
Cohesion: 0.09
Nodes (24): byteLength(), diffPostImages(), displayPath(), escapeHtml(), fileKey(), FileState, hunkHeader(), InterdiffOptions (+16 more)

### Community 2 - "cli.ts"
Cohesion: 0.05
Nodes (41): CliDeps, defaultSource(), errorText(), issueLines(), Out, printReport(), runCli(), Source (+33 more)

### Community 3 - "Typezilla Rebuild Plan"
Cohesion: 0.09
Nodes (18): Permission Engine Design, Typezilla Rebuild Plan, Monorepo Layout, Test Strategy, Bug Workflow State Machine, M2 Identity and Sessions Brief, Permission Property Invariants, M3 Permission Engine Brief (+10 more)

### Community 4 - "compat.ts"
Cohesion: 0.08
Nodes (62): recordActivity(), getAttachment(), listAttachments(), addCc(), listCc(), removeCc(), withCustomFields(), withKeywords() (+54 more)

### Community 5 - "ConflictError"
Cohesion: 0.09
Nodes (40): ConflictError, createClassification(), deleteClassification(), listClassifications(), updateClassification(), assertComponent(), assertProduct(), componentInclude (+32 more)

### Community 6 - "src/db.ts"
Cohesion: 0.05
Nodes (35): adapter, primary, prisma, clearSentMails(), getSentMails(), invalidate(), setPreference(), changeEmail() (+27 more)

### Community 7 - "zod"
Cohesion: 0.09
Nodes (31): ActorContext, runWithActor(), storage, fastify, FastifyRequest, requireAuth(), addFlagExclusion(), addFlagInclusion() (+23 more)

### Community 8 - "ldap.ts"
Cohesion: 0.06
Nodes (51): bind(), boundConnections, cacheKey(), Connection, encodeLength(), enumerated(), integer(), ldapMessage() (+43 more)

### Community 9 - "firstParam"
Cohesion: 0.11
Nodes (44): ActivatePage(), Classification, ClassificationsPage(), CustomFieldsPage(), Named, FlagTypesPage(), Keyword, KeywordsPage() (+36 more)

### Community 10 - "mysql"
Cohesion: 0.05
Nodes (37): context, dockerfile, mailpit, mysql, DATABASE_URL, HOST, MYSQL_DATABASE, MYSQL_PASSWORD (+29 more)

### Community 11 - "rest.ts"
Cohesion: 0.04
Nodes (63): MidairCollisionError, WatchError, findMidairChanges(), getBugVersion(), withSeeAlso(), listApplicableCustomFields(), getPreferences(), assertVisibilityValue() (+55 more)

### Community 12 - "createTaxonomy"
Cohesion: 0.05
Nodes (48): createComponent(), createProduct(), createTaxonomy(), insertBug(), makeBugs(), setup(), authorOwnsAttachment(), editorAuthoredAttachmentOnOthersBug() (+40 more)

### Community 13 - "ReportBuilder"
Cohesion: 0.05
Nodes (24): EntityCounts, ImportReport, ImportWarning, ReportBuilder, loadParamsWriter(), loadValuesTransform(), loadValuesWriter(), statusRows (+16 more)

### Community 14 - "bugs.ts"
Cohesion: 0.08
Nodes (28): ACTIVITY_FIELD_NAMES, ActivityLookups, ActivityRow, EMAIL_FIELDS, mapActivity(), BugRow, attachIdFromExtraData(), CommentRow (+20 more)

### Community 15 - "actions.ts"
Cohesion: 0.12
Nodes (53): addCcAction(), addCommentAction(), addDependencyAction(), adminCrud(), adoptSessionCookie(), controlField(), createBugAction(), createClassificationAction() (+45 more)

### Community 16 - "NotFoundError"
Cohesion: 0.07
Nodes (49): NotFoundError, ValidationError, assertAttachmentSize(), assertAttachmentVisible(), authorizeAttachmentEdit(), deleteAttachment(), FIELD_NAMES, isAdminMember() (+41 more)

### Community 17 - "web/package.json"
Cohesion: 0.12
Nodes (20): @typezilla/shared@workspace:*, devDependencies, mysql2@^3.24.6, @playwright/test@^1.64.1, @types/node@^26.6.5, @types/react@^19.3.0, @types/react-dom@^19.3.0, typescript@^5.9.3 (+12 more)

### Community 18 - "transport.ts"
Cohesion: 0.14
Nodes (21): ascending(), bugIdsWhere(), runSanityChecks(), SanityProblem, BUG_CHILD_TABLES, BugChildTable, BugIdColumn, deleteOrphanedRows() (+13 more)

### Community 19 - "mfaRepository.ts"
Cohesion: 0.12
Nodes (37): base32Decode(), base32Encode(), generateTotpSecret(), otpauthUrl(), totpAt(), RFC-6238, verifyTotp(), verifyTotpStep() (+29 more)

### Community 20 - "writers/taxonomy.ts"
Cohesion: 0.22
Nodes (9): mapControlValue(), diffVisibility(), GroupControlRow, mapGroupControl(), ClassificationRow, mapClassification(), Named, TaxonomyInput (+1 more)

### Community 21 - "dataDriven.ts"
Cohesion: 0.19
Nodes (11): DEFAULT_WORKFLOW, ParsedWorkflowDefinition, statusDefSchema, transitionDefSchema, transitionMatrix(), validateWorkflowDefinition(), WorkflowDefinition, workflowDefinitionSchema (+3 more)

### Community 22 - "timeTrackingRepository.ts"
Cohesion: 0.08
Nodes (35): BugListQuery, clauseToCondition(), compileBugWhere(), ListBugsOptions, CustomFieldView, getViewer(), buildReportSelect(), customGroupValue() (+27 more)

### Community 23 - "services.test-int.ts"
Cohesion: 0.12
Nodes (5): resolveWorkerId(), ENV_VARS, PARAMS, radiusAccept(), startRadiusServer()

### Community 24 - "2026-11-20 — M0 Wave 1"
Cohesion: 0.18
Nodes (10): 2026-11-20 — M0 Wave 1, Corrections made during orchestrator verification, M1 execution and first gate, M2 implementation and working gate, M3 task 53 + 52 — schema slice and importer M3 (2026-11-22), Next work, Next work, pv3 execution log (+2 more)

### Community 25 - "envAuth.ts"
Cohesion: 0.47
Nodes (5): headerName(), headerValue(), resolveEnvUser(), USER_SELECT, AUTH_PROVIDER_ENV

### Community 26 - "importRun.ts"
Cohesion: 0.11
Nodes (22): failingSource(), fakeSource(), FakeSourceOptions, fullColumns(), Row, SchemaColumn, importOptions(), loadCli() (+14 more)

### Community 27 - "writers/customFields.ts"
Cohesion: 0.09
Nodes (23): existing(), ids(), runPreflight(), SourceReader, CustomFieldType, inferType(), isBoolean(), isDate() (+15 more)

### Community 28 - "transport.ts"
Cohesion: 0.16
Nodes (20): claimable(), createEnvTransport(), deliver(), flushMailQueue(), getTransport(), isOn(), MailTransport, readParam() (+12 more)

### Community 29 - "xml.ts"
Cohesion: 0.09
Nodes (35): ATTACHMENT_CONTAINERS, ATTACHMENT_SCALARS, AttachmentRow, BUG_CONTAINERS, BUG_SCALARS, BugRow, buildTree(), CcRow (+27 more)

### Community 30 - "booleanChart.ts"
Cohesion: 0.17
Nodes (15): BooleanChartGroup, BugWhere, compileCondition(), compileCustomCondition(), Condition, conditionSchema, customEqualsLeaf(), customRangeLeaf() (+7 more)

### Community 31 - "params/registry.ts"
Cohesion: 0.13
Nodes (24): writeParameters(), cachedValues, canonicalDefault(), invalidateParameterCache(), listSystemParameters(), esc(), isSecret(), MASKED_SECRET (+16 more)

### Community 32 - "workflow.ts"
Cohesion: 0.07
Nodes (23): BugLookups, mapBug(), mapBugTime(), MappedSeeAlso, SeeAlsoRow, KNOWN_RESOLUTIONS, KNOWN_STATUSES, mapResolution() (+15 more)

### Community 33 - "importWritersAttachments.test-int.ts"
Cohesion: 0.28
Nodes (5): fetchFixtureBlob(), FIXTURE_BLOBS, readSource(), row(), write()

### Community 34 - "extensions/registry.ts"
Cohesion: 0.10
Nodes (17): bugAfterUpdate, BugAfterUpdateContext, bugBeforeUpdate, BugBeforeUpdateContext, HookHandler, hooks, HookUnregister, HookVetoError (+9 more)

### Community 35 - "workflow.ts"
Cohesion: 0.18
Nodes (12): CONTROL_VALUES, flattenGroups(), GroupGroupRow, GroupRow, mapGroup(), mapGroupName(), UserGroupRow, mapUser() (+4 more)

### Community 36 - "e2e/helpers.ts"
Cohesion: 0.11
Nodes (10): ADMIN, API, loginAs(), PASSWORD, USER, bugIds, bugIds, db() (+2 more)

### Community 37 - "steps"
Cohesion: 0.15
Nodes (16): runs-on, steps, jobs, e2e, test, name, on, pull_request (+8 more)

### Community 38 - "devDependencies"
Cohesion: 0.21
Nodes (12): devDependencies, @types/bcrypt@^6.0.0, @types/nodemailer@^8.0.2, typescript@^5.9.3, vitest@^5.0.5, typescript, vitest, name (+4 more)

### Community 39 - "customFieldRepository.ts"
Cohesion: 0.13
Nodes (19): afterValue(), beforeValue(), CustomFieldOptionPatch, customFieldOptionPatchSchema, CustomFieldOptionView, CustomFieldPatch, customFieldPatchSchema, CustomValueChange (+11 more)

### Community 40 - "permissionRepository.ts"
Cohesion: 0.10
Nodes (33): errorEnvelope(), HttpError, registerErrorEnvelope(), showsDebug(), toStatus(), applyCreateParams(), paramFlag(), paramInt() (+25 more)

### Community 41 - "customFieldRepository.test-int.ts"
Cohesion: 0.24
Nodes (9): addCustomFieldOption(), assertField(), assertProductsExist(), assertVisibilityControl(), optionView(), parse(), removeCustomField(), updateCustomField() (+1 more)

### Community 42 - "package.json"
Cohesion: 0.12
Nodes (17): devDependencies, typescript@^5.9.3, vitest@^5.0.5, typescript, vitest, name, packageManager, private (+9 more)

### Community 43 - "prismaCode"
Cohesion: 0.15
Nodes (32): prismaCode(), addSeeAlsoUrl(), applyCreateSeeAlso(), assertCanEditAll(), BugLock, canEditLocalBug(), isAppError(), listInTx() (+24 more)

### Community 44 - "markdown.test.ts"
Cohesion: 0.15
Nodes (5): react-dom@^19.3.1, Comment(), CommentBody(), CommentData, react-dom

### Community 45 - "authRepository.ts"
Cohesion: 0.11
Nodes (44): applyRegistrationPolicy(), Complexity, COMPLEXITY_RULES, configuredComplexity(), loginPasswordNeedsChange(), parseRegexpParam(), sessionCookieSettings(), ldapOverrides() (+36 more)

### Community 46 - "dependencies"
Cohesion: 0.13
Nodes (15): dependencies, bcrypt@^6.0.0, fastify@^5.12.7, @fastify/multipart@^10.1.5, nodemailer@^10.2.0, prisma@^7.10.1, @prisma/client@^7.10.1, tsx@^4.23.15 (+7 more)

### Community 47 - "bugs/[id]/page.tsx"
Cohesion: 0.08
Nodes (35): dependencies, next@^16.4.6, react@^19.3.1, CustomFieldInputs(), EDITABLE_RESOLUTIONS, EditBug, EditForm(), EditProductOption (+27 more)

### Community 48 - "schemas/auth.ts"
Cohesion: 0.17
Nodes (13): activateSchema, createApiKeySchema, emailChangeSchema, forgotPasswordSchema, LoginInput, loginSchema, passwordPolicy(), RegisterInput (+5 more)

### Community 49 - "next"
Cohesion: 0.08
Nodes (26): BugTreePage(), DependencyTree, TreeBranch(), TreeNode, TreeControls(), fromAcceptLanguage(), resolveLocale(), BugDescriptionInput (+18 more)

### Community 50 - "ref_node_fs"
Cohesion: 0.06
Nodes (27): FeatureRouteModule, featureRoutes(), loadFeatureRouteModules(), ContractCase, ContractFixture, loadFixtures(), normalizeVolatile(), typezillaPath() (+19 more)

### Community 51 - "M6 Search and Bug Lists Brief"
Cohesion: 0.15
Nodes (9): Whine Scheduler, Boolean Chart Query Builder, CSV Export Function, Quicksearch Parser, Saved Searches, M6 Search and Bug Lists Brief, CSV Export, Grouped-Count Reports (+1 more)

### Community 52 - "Bugzilla 5.2 WebService Method Inventory (M0 task 1c)"
Cohesion: 0.15
Nodes (13): Bugzilla 5.2 WebService Method Inventory (M0 task 1c), Bugzilla::WebService::Bug, Bugzilla::WebService::BugUserLastVisit, Bugzilla::WebService::Bugzilla, Bugzilla::WebService::Classification, Bugzilla::WebService::Component, Bugzilla::WebService::FlagType, Bugzilla::WebService::Group (+5 more)

### Community 54 - "M2 Importer Implementation Brief"
Cohesion: 0.18
Nodes (9): Bugzilla 5 Test Fixture, Golden Import Snapshot, ImportMap Id Mapping, Import Report, M2 Importer Implementation Brief, M2 Outcome Notes, Import Preflight Checks, Source Charset Modes (+1 more)

### Community 55 - "flags.ts"
Cohesion: 0.12
Nodes (18): FlagRow, FlagTargetRow, FlagTypeRow, mapFlag(), mapFlagType(), FlagsInput, FlagTargetsInput, fakeDb() (+10 more)

### Community 56 - "reports/page.tsx"
Cohesion: 0.25
Nodes (8): GROUP_BY_FIELDS, Report, ReportGroup, ReportsPage(), SavedSearch, TimeReport, TimeReportGroup, barWidth()

### Community 57 - "ref_vitest"
Cohesion: 0.08
Nodes (31): buildApp(), firstHeader(), loggerConfig(), normalize(), resolveClientIp(), createSessionFor(), loginAs(), post() (+23 more)

### Community 58 - "siteParams.ts"
Cohesion: 0.21
Nodes (12): DISPLAY_PARAMS, escapeHtml(), fastify, FastifyRequest, isAdmin(), maskEmails(), pathOf(), PUBLIC_PREFIXES (+4 more)

### Community 59 - "importRun.ts"
Cohesion: 0.11
Nodes (13): fixtureSql(), FROZEN, runFixtureImport(), snapshotTarget(), tableCounts(), tableNames(), Fixture, Fixture (+5 more)

### Community 60 - "startMysqlOnceForWorker"
Cohesion: 0.06
Nodes (41): FIXTURE_DIR, fixtureDbName(), loadBugzillaFixture(), scratchDbName(), startMysqlOnceForWorker(), BRIEF_TABLES, Fixture, load() (+33 more)

### Community 61 - "compilerOptions"
Cohesion: 0.18
Nodes (10): compilerOptions, allowJs, incremental, jsx, moduleResolution, plugins, exclude, extends (+2 more)

### Community 62 - "Typezilla Status"
Cohesion: 0.29
Nodes (4): Ops 015 Harness and Hygiene, Phase 5 Cost Results, Parallel Integration Suite, Per-worker Database Schemas

### Community 63 - "Bugzilla 5.2 Parameter Inventory (Reference Only)"
Cohesion: 0.11
Nodes (19): Bugzilla 5.2 Parameter Inventory (Reference Only), Counts, Panel: Admin (`Bugzilla/Config/Admin.pm`, sortkey 200) — 4 parameters, Panel: Advanced (`Bugzilla/Config/Advanced.pm`, sortkey 1700) — 4 parameters, Panel: Attachment (`Bugzilla/Config/Attachment.pm`, sortkey 400) — 5 parameters, Panel: Auth (`Bugzilla/Config/Auth.pm`, sortkey 300) — 14 parameters, Panel: BugChange (`Bugzilla/Config/BugChange.pm`, sortkey 500) — 7 parameters, Panel: BugFields (`Bugzilla/Config/BugFields.pm`, sortkey 600) — 10 parameters (+11 more)

### Community 64 - "importGuard.test.ts"
Cohesion: 0.33
Nodes (5): findForbiddenImports(), IMPORT_DIR, specifiers(), tsFiles(), WORKFLOW_VALIDATORS

### Community 65 - "compilerOptions"
Cohesion: 0.20
Nodes (9): compilerOptions, esModuleInterop, forceConsistentCasingInFileNames, module, moduleResolution, noEmit, skipLibCheck, strict (+1 more)

### Community 66 - "The plan"
Cohesion: 0.22
Nodes (8): Context for the executing session, Execution notes for the orchestrating session, The plan, Typezilla Parallel Plan — Full Bugzilla Parity (pv2), Wave 3 (depends on 2), Wave 4 (depends on 3), Wave 5 (depends on 4 and on the task-8 recon report), Wave 6 (depends on all)

### Community 67 - "customFieldWrite.test-int.ts"
Cohesion: 0.22
Nodes (9): createCustomField(), mkFields(), mkFields(), cfActivity(), mkBool(), mkDate(), mkMulti(), mkSelect() (+1 more)

### Community 68 - "Typezilla"
Cohesion: 0.22
Nodes (3): Bugzilla 5 Importer, Custom Fields, Typezilla

### Community 69 - "bz52.web"
Cohesion: 0.09
Nodes (22): context, dockerfile, build, environment, image, tmpfs, volumes, build (+14 more)

### Community 70 - "seeAlsoUpdate.test-int.ts"
Cohesion: 0.09
Nodes (26): TestUser, changeEmail(), failLogins(), login(), loginAsAdmin(), post(), T0, base32Decode() (+18 more)

### Community 71 - "cadence.ts"
Cohesion: 0.27
Nodes (7): isDue(), isoDayOfWeek(), nextDueAfter(), slotOn(), WhineScheduleSpec, daily, load()

### Community 72 - "schemas/customFields.ts"
Cohesion: 0.13
Nodes (15): CUSTOM_FIELD_TYPES, CustomFieldInput, customFieldInputSchema, customFieldNameSchema, CustomFieldOptionInput, customFieldOptionInputSchema, CustomFieldType, customFieldTypeSchema (+7 more)

### Community 73 - "usersAdmin.ts"
Cohesion: 0.19
Nodes (18): getSetting(), getSettingValue(), listSettings(), SELECT, setSettingDefault(), deleteUser(), present(), searchUsers() (+10 more)

### Community 74 - "Custom Field EAV Storage"
Cohesion: 0.29
Nodes (5): M3 Custom Fields, Runtime Zod Schema Builder, Custom Field EAV Storage, M3 Custom Fields Implementation Brief, M3 Outcome Notes

### Community 75 - "install.sh"
Cohesion: 0.52
Nodes (6): die(), info(), prompt(), install.sh script, success(), warn()

### Community 76 - "helpers/db.ts"
Cohesion: 0.14
Nodes (19): mysql-memory-server@^1.17.0, bootStandalone(), bootWorkerDb(), defaultDeps, MySQLDB, schemaNameForWorker(), schemaNameFromUrl(), SqlConnection (+11 more)

### Community 77 - "allowBuilds"
Cohesion: 0.29
Nodes (6): allowBuilds, bcrypt, esbuild, prisma, @prisma/engines, packages

### Community 78 - "shared/package.json"
Cohesion: 0.19
Nodes (12): dependencies, zod@^4.6.7, devDependencies, fast-check@^4.10.2, @types/node@^26.6.6, typescript@^5.9.3, name, private (+4 more)

### Community 79 - "attachmentTools.ts"
Cohesion: 0.20
Nodes (16): CodedHttpError, resolveUser(), getSystemParameterValuesFresh(), AttachmentBaseConfig, assertAttachmentVisible(), attachmentMeta(), attachmentToolsRoutes(), authorizeContentViewer() (+8 more)

### Community 80 - "exports"
Cohesion: 0.17
Nodes (12): exports, ./i18n, ./import/xml, ./params, ./patch, ./permissions, ./permissions/bugVisibility, ./search (+4 more)

### Community 81 - "Typezilla Status"
Cohesion: 0.17
Nodes (11): M1 Parity Fields and Audit Completeness, M2 Bugzilla 5 Importer, M4 Reports and Whining, M5 Voting, Post-v1 Implementation Plan, M4 Outcome Notes, M4 Reports and Whining Brief, M5 Review Follow-ups (+3 more)

### Community 83 - "M1–M8 task index (from `docs/plans/pv3-019-parallel-plan.md`)"
Cohesion: 0.20
Nodes (10): M0 — Specification and harnesses (tasks 1–7), M1–M8 task index (from `docs/plans/pv3-019-parallel-plan.md`), M1 — Security and data model (tasks 8–21), M2 — Admin configuration (tasks 22–44), M3 — Bug features (tasks 45–63), M4 — Search, lists and reports (tasks 64–82), M5 — Mail (tasks 83–94), M6 — API contracts (tasks 95–107) (+2 more)

### Community 84 - "search/report.ts"
Cohesion: 0.32
Nodes (5): FieldDef, GROUP_BY_FIELDS, GROUPABLE_CUSTOM_TYPES, ReportGroup, defs

### Community 85 - "csv.properties.test.ts"
Cohesion: 0.23
Nodes (6): bugsToCSV(), cell(), RFC-4180, cell, RFC-4180, RFC-4180

### Community 87 - "depTree.test-int.ts"
Cohesion: 0.36
Nodes (7): configureDot(), link(), makeBugs(), makeFakeDot(), restrictedDependencyFixture(), threeLevelChain(), twoDeepChain()

### Community 88 - "M0-M1 Implementation Plan"
Cohesion: 0.29
Nodes (5): M0-M1 Implementation Brief, mysql-memory-server Integration Testing, BugActivity Audit Rows, M0-M1 Implementation Plan, truncateAll Per-test Reset

### Community 89 - "next"
Cohesion: 0.08
Nodes (14): config, AttachmentPage(), SiblingPatch, ToolAttachment, ToolsResponse, GET(), EditBugSnapshot, fetchMock (+6 more)

### Community 90 - "server/tsconfig.json"
Cohesion: 0.50
Nodes (3): extends, include, ../../tsconfig.base.json

### Community 91 - "compileChart"
Cohesion: 0.23
Nodes (8): booleanChartSchema, CHART_FIELDS, compileChart(), one(), single(), one(), single(), TIME_FIELDS

### Community 92 - "shared/tsconfig.json"
Cohesion: 0.50
Nodes (3): extends, include, ../../tsconfig.base.json

### Community 93 - "mfaPersistence.test-int.ts"
Cohesion: 0.06
Nodes (35): attribute(), hidePassword(), md5(), parseServer(), radiusAuthenticate(), RadiusOptions, base32Decode(), codeFor() (+27 more)

### Community 94 - "FlagType"
Cohesion: 0.32
Nodes (8): FlagType, Component, Named, Bug, Fragment summary, Owning-task mapping (plan `docs/plans/pv3-019-parallel-plan.md`), Summary, Transport surface notes

### Community 95 - "pv2-018 Task 8 — Extension / REST compatibility recon"
Cohesion: 0.20
Nodes (9): 1.2 `/rest/*` in `apps/server/src/routes/products.ts`, 1.3 Non-`/rest` in `apps/server/src/routes/auth.ts`, 1. Current HTTP surface (authoritative line numbers), 6. Recommendations (cheap aliases vs intentional deviations), 7. Open questions for the orchestrator / Task 23, 8. Task 23 outcome (implemented), Explicitly out of scope (per the parallel plan), Keep as intentional deviations (document, don't implement) (+1 more)

### Community 96 - "nav/registry.ts"
Cohesion: 0.36
Nodes (6): navItems, loadNavItems(), NavItemModule, navItemsFor(), NavAudience, NavItem

### Community 97 - "requireAdmin"
Cohesion: 0.18
Nodes (19): addMember(), assertNoInheritanceCycle(), createGroup(), grantMembership(), removeMember(), requireBless(), setGroupMfaRequirement(), setGroupVisibility() (+11 more)

### Community 102 - "enabled.test.ts"
Cohesion: 0.50
Nodes (3): ENV_KEYS, load(), saved

### Community 103 - "savedSearch.ts"
Cohesion: 0.13
Nodes (11): Condition, convertSavedSearch(), FIELDS, IGNORED, NamedQueryRow, SavedSearchesInput, expectedChart(), load() (+3 more)

### Community 104 - "attachmentBase.ts"
Cohesion: 0.24
Nodes (12): AttachmentBaseRequest, buildAppBaseRedirect(), buildAttachmentBaseRedirect(), DEFAULT_PORTS, isAttachmentBaseHost(), sameHost(), splitHost(), stripTrailingSlash() (+4 more)

### Community 105 - "src/index.ts"
Cohesion: 0.10
Nodes (17): VERSION, createAttachmentSchema, NOTIFICATION_EVENTS, NotificationEvent, notificationEventSchema, MAX_PAGE_SIZE, paginated(), Pagination (+9 more)

### Community 106 - "M7 Notifications Brief"
Cohesion: 0.50
Nodes (3): Bugmail Composer, Email Preferences, M7 Notifications Brief

### Community 107 - "m1Attachments.test.ts"
Cohesion: 0.20
Nodes (7): AttachmentRow, mapAttachment(), AttachmentInput, harness(), lookups, lookups, row

### Community 108 - "adminUsers.test.ts"
Cohesion: 0.25
Nodes (6): ADMIN, adminSession, db, inject(), plebSession, USER

### Community 109 - "flagTypeAdmin.test-int.ts"
Cohesion: 0.19
Nodes (8): createVersion(), anyVersion(), authed(), makeGroupedType(), makeType(), editorFixture(), mass(), token()

### Community 110 - "mfaPolicy.test-int.ts"
Cohesion: 0.23
Nodes (11): base32Decode(), codeFor(), createAdmin(), enrollAndActivate(), post(), put(), requireMfa(), STEP (+3 more)

### Community 111 - "bugRepository.ts"
Cohesion: 0.05
Nodes (70): ForbiddenError, InvalidReferenceError, WorkflowError, runBugAfterUpdateHooks(), runMailBeforeSendHooks(), BugChange, sendBugMail(), applyBugUpdate() (+62 more)

### Community 112 - "ValidationError"
Cohesion: 0.09
Nodes (27): INVALID_CREDENTIALS, isLocalAccount(), signInDirectoryAccount(), AuthProvider, fastify, FastifyInstance, getAuthProvider(), ldapEnvConfig() (+19 more)

### Community 113 - "importPrerequisites.test-int.ts"
Cohesion: 0.08
Nodes (20): CORE_GROUPS, ensureCoreGroups(), runSeed(), SEED_PASSWORD, StartOptions, startMysqlOnce(), CORE, Running (+12 more)

### Community 114 - "createUser"
Cohesion: 0.04
Nodes (66): createAttachment(), setSystemParameter(), addToGroup(), createGroupRow(), setControl(), Taxonomy, decoyFixture(), file() (+58 more)

### Community 115 - "ProductGroupControlRecord"
Cohesion: 0.28
Nodes (5): ProductGroupControlRecord, BugVisibilityContext, Ctx, ctx(), reporterAndCc()

### Community 116 - "importWriters.ts"
Cohesion: 0.14
Nodes (23): bugBatch(), Ctx, importAttachments(), importBugs(), importTaxonomy(), importThroughBugs(), importUsers(), newCtx() (+15 more)

### Community 117 - "bugExportRepository.ts"
Cohesion: 0.18
Nodes (16): ActivityRow, AttachmentRow, CommentRow, findBug(), isInsider(), loadBugExport(), exportParams, xmlExportRoutes() (+8 more)

### Community 118 - "mfaLockEnforcement.test-int.ts"
Cohesion: 0.26
Nodes (10): base32Decode(), codeFor(), enrollAndActivate(), lockOutViaWrongTotp(), passwordLoginForMfa(), post(), STEP, T0 (+2 more)

### Community 119 - "API contract harness (Bugzilla 5.2 parity)"
Cohesion: 0.33
Nodes (5): API contract harness (Bugzilla 5.2 parity), Fixtures, Layout, Recording fixtures from the live 5.2 reference, Running the replay (offline, deterministic)

### Community 120 - "sessionHeaders"
Cohesion: 0.15
Nodes (16): GET(), GET(), ImpersonationBanner(), metadata, RootLayout(), ProfilePage(), POST(), POST() (+8 more)

### Community 121 - "schemas/flag.ts"
Cohesion: 0.43
Nodes (5): CreateFlagTypeInput, createFlagTypeSchema, FlagStatus, flagStatusSchema, setFlagSchema

### Community 123 - "openapi.test-int.ts"
Cohesion: 0.33
Nodes (4): @apidevtools/swagger-parser@^13.1.0, collectEnumValues(), EXPECTED, @apidevtools/swagger-parser

### Community 124 - "seeAlsoUpdate.test-int.ts"
Cohesion: 0.24
Nodes (4): authHeaders(), editorFixture(), getBug(), putBug()

### Community 125 - "releaseCheck.ts"
Cohesion: 0.29
Nodes (9): CacheConfig, cacheGet(), cacheKey(), cacheSet(), exchange(), pickServer(), fetchText(), lastAttempt (+1 more)

### Community 126 - "buildCustomFieldsSchema.test.ts"
Cohesion: 0.20
Nodes (10): buildCustomFieldsSchema(), isClear(), all, create(), due, flag, tags, team (+2 more)

### Community 127 - "flagRepository.ts"
Cohesion: 0.16
Nodes (15): currentActor(), ActivityChange, activityEntry(), activityValue(), addTarget(), assertApplies(), ccAddresses(), clearFlag() (+7 more)

### Community 128 - "markdown.ts"
Cohesion: 0.31
Nodes (10): codeToken(), escapeHtml(), isBlockStart(), renderBlocks(), renderCommentMarkdown(), renderInline(), renderLinks(), stripDangerousMarkup() (+2 more)

### Community 130 - "Bugzilla 5.2 Parity Matrix — Index"
Cohesion: 0.40
Nodes (5): Assessment progress, Bugzilla 5.2 Parity Matrix — Index, Owning milestone/task explanation, Scope definitions, Status of this index

### Community 131 - "fidelity.test-int.ts"
Cohesion: 0.29
Nodes (4): SQL_PATH, statusMappings, targetRows(), targetTables()

### Community 132 - "run.ts"
Cohesion: 0.09
Nodes (42): PreflightError, DRY_RUN_TABLES, ImportStageError, runImport(), mapCommentTags(), mapFlagTarget(), mapGroupInheritance(), planParameters() (+34 more)

### Community 133 - "pv2-018 Task 23 — Bugzilla REST v1 compatibility layer"
Cohesion: 0.29
Nodes (6): 2. login / logout / valid_login, 3. Bug routes and response shapes, 4. cc / votes adapters, product / user / field, 5. Intentional deviations (documented, not chased), 6. Test/verification record, pv2-018 Task 23 — Bugzilla REST v1 compatibility layer

### Community 134 - "bugVisibility.test.ts"
Cohesion: 0.24
Nodes (5): VisibilityControl, CONTROL_VALUES, distinctIds(), groupsAndOutsideUser(), userIdOutsideGroups()

### Community 135 - "fieldValues.ts"
Cohesion: 0.38
Nodes (5): EDITABLE_FIELD_NAMES, EditableFieldName, editableFieldNameSchema, FieldValueInput, fieldValueInputSchema

### Community 137 - "votes.test.ts"
Cohesion: 0.48
Nodes (4): canCast(), exceedsBudget(), remainingBudget(), shouldAutoConfirm()

### Community 138 - "Importer fidelity harness (M0 task 3)"
Cohesion: 0.40
Nodes (4): Current state: MINIMAL DEV FIXTURE (intentionally red), Importer fidelity harness (M0 task 3), Regenerating the reference dump, Running

### Community 139 - "voteSearch.test-int.ts"
Cohesion: 0.36
Nodes (5): authed(), marker(), setup(), setVotes(), votesSum()

### Community 140 - "bugGroupsDerivedRead.test-int.ts"
Cohesion: 0.06
Nodes (30): createSavedSearch(), createWhine(), assignBugToGroup(), createBugGroupRow(), restrictedPairFixture(), seedDueWhineOn(), authed(), cleanupProductIds (+22 more)

### Community 141 - "bugzilla-5.2-matrix.md"
Cohesion: 0.22
Nodes (4): Bugzilla 5.2 Reference Inventory — CGI Scripts, email_in.pl, and User Settings, Root CGI scripts and email_in.pl, Row counts, User setting definitions

### Community 144 - "M6 — API contracts"
Cohesion: 0.29
Nodes (7): M6 — API contracts, Wave 28 (depends on 94; extends task 2), Wave 29 (depends on 95–99), Wave 30 (depends on 100), Wave 31 (depends on 102, 103), Wave 32 (depends on 104, 105), Wave 33 (depends on 101, 106)

### Community 146 - "infra/params.ts"
Cohesion: 0.40
Nodes (5): INFRA_PARAMS, InfraParams, loadInfraParams(), perRequest, readInfraParams()

### Community 147 - "migration20-parity-fields.test-int.ts"
Cohesion: 0.40
Nodes (4): migrationDirs(), MIGRATIONS_DIR, SCRATCH_DB, seedAtMigration19()

### Community 148 - "shadowDb.ts"
Cohesion: 0.17
Nodes (12): getDatabaseUrl(), registerInfraEffects(), clients, closeShadowClients(), runWithShadow(), SHADOW_MODELS, shadowClientFor(), ShadowConfig (+4 more)

### Community 149 - "M1 — Security and data model"
Cohesion: 0.33
Nodes (6): M1 — Security and data model, Wave 2 (depends on 3, 5, 7), Wave 3 (depends on 8–13), Wave 4 (depends on 14, 15), Wave 5 (depends on 17), Wave 6 (depends on 16–20)

### Community 150 - "resolveRecipients"
Cohesion: 0.24
Nodes (7): BugForRecipients, resolveRecipients(), bug, base, base, Wave 1 (parallel — all red tests + recon; no two tasks touch the same file), Wave 2 (depends on 1 — green for wave-1 behaviors; builders need their red tests to exist)

### Community 151 - "workflowRepository.ts"
Cohesion: 0.60
Nodes (5): assertNoStrandedBugs(), getWorkflowDefinition(), pairKey(), saveWorkflowDefinition(), WorkflowDb

### Community 153 - "scheduler.ts"
Cohesion: 0.17
Nodes (20): getPreferencesForUsers(), buildWhineMail(), claimTick(), MAIL_COLUMNS, nagStaleAssignees(), periodSlot(), releaseTick(), runDueWhines() (+12 more)

### Community 155 - "M3 — Bug features"
Cohesion: 0.29
Nodes (7): M3 — Bug features, Wave 13 (depends on 44), Wave 14 (depends on 45–52), Wave 15 (depends on 53), Wave 16 (depends on 56–59), Wave 17 (depends on 60), Wave 18 (depends on 54–62)

### Community 156 - "Typezilla Parallel Plan — Full Bugzilla 5.2 Parity (pv3)"
Cohesion: 0.13
Nodes (14): M0 — Specification and harnesses, M4 — Search, lists and reports, M8 — Final checks, Risks and mitigations, Rules for every subagent prompt, Scope and acceptance criteria, Typezilla Parallel Plan — Full Bugzilla 5.2 Parity (pv3), Wave 19 (depends on 63) (+6 more)

### Community 157 - "impersonation.test.ts"
Cohesion: 0.25
Nodes (6): ADMIN, adminSession, db, impersonationSession, inject(), TARGET

### Community 158 - "migration30-whine-claim.test-int.ts"
Cohesion: 0.40
Nodes (5): dirs(), migrateAll(), MIGRATIONS_DIR, SCHEMA_FILE, SCRATCH_DB

### Community 159 - "scripts"
Cohesion: 0.40
Nodes (5): scripts, dev, import, seed, test:integration

### Community 160 - "quicksearch.ts"
Cohesion: 0.38
Nodes (5): ChartField, FIELDS, isField(), parseQuickSearch(), SearchClause

### Community 161 - "booleanChartCustomFields.test.ts"
Cohesion: 0.33
Nodes (4): OPERATORS, cf(), customFields, one()

### Community 162 - "M2 — Admin configuration"
Cohesion: 0.29
Nodes (7): M2 — Admin configuration, Wave 10 (depends on 33–39), Wave 11 (depends on 40, 41), Wave 12 (depends on 42, 43), Wave 7 (depends on 21; uses task 6), Wave 8 (depends on 22–29), Wave 9 (depends on 30–32)

### Community 163 - "M5 — Mail"
Cohesion: 0.33
Nodes (6): M5 — Mail, Wave 23 (depends on 82), Wave 24 (depends on 83–87), Wave 25 (depends on 88), Wave 26 (depends on 89), Wave 27 (depends on 90–93)

### Community 165 - "properties.test.ts"
Cohesion: 0.22
Nodes (8): canConfirmBug(), canEnterBug(), hasFlag(), Flag, control, controls, flagFns, groupIds

### Community 166 - "mail.ts"
Cohesion: 0.25
Nodes (5): BuildWhineMailInput, MAIL_ROW_CAP, WhineRow, base, load()

### Community 167 - "M7 — Importer and XML completeness"
Cohesion: 0.50
Nodes (4): M7 — Importer and XML completeness, Wave 34 (depends on 107), Wave 35 (depends on 108, 109), Wave 36 (depends on 110, 111)

### Community 168 - "permissions/index.ts"
Cohesion: 0.27
Nodes (9): BugVisibilityContext, canSeeBug(), isMemberOf(), canSeeComment(), canSeeProduct(), ControlFlag, Controls, GroupIds (+1 more)

### Community 169 - "bugs/page.tsx"
Cohesion: 0.47
Nodes (4): MassChangeTable(), BUG_SORTS, BugListPage(), toInt()

### Community 170 - "massChange.ts"
Cohesion: 0.08
Nodes (26): canonicalIds(), decode(), encode(), expiresAt(), issueMassToken(), issueUpdateToken(), sign(), TokenPayload (+18 more)

### Community 171 - "ref_node_fs"
Cohesion: 0.12
Nodes (13): readme, FIXTURE_README, README, compose(), install(), read(), readme(), around() (+5 more)

### Community 172 - "2. Cross-cutting shape deltas (the expensive ones)"
Cohesion: 0.40
Nodes (5): 2.2 List envelope — `{data,total,limit,offset}` vs `{bugs:[...]}`, 2.3 Field naming — camelCase vs Bugzilla snake_case, 2.4 Auth — `ApiKey` header vs Bugzilla token/key params, 2.5 Login — `/rest/login` does not exist, 2. Cross-cutting shape deltas (the expensive ones)

### Community 173 - "@fastify/swagger-ui"
Cohesion: 0.33
Nodes (4): @fastify/swagger-ui@^6.1.2, mysql2@^3.24.6, mysql2, @fastify/swagger-ui

### Community 174 - "columns.test.ts"
Cohesion: 0.47
Nodes (3): COLUMNS, DEFAULT_COLUMNS, SORTABLE_COLUMNS

### Community 175 - "booleanChart.properties.test.ts"
Cohesion: 0.40
Nodes (4): chart, condition, field, operator

### Community 176 - "params/registry.test.ts"
Cohesion: 0.50
Nodes (3): EXPECTED, EXPECTED_PANELS, load()

### Community 177 - "transitions.test.ts"
Cohesion: 0.15
Nodes (11): Delegation outcomes, isReopen(), REOPEN_TARGETS, RESOLVED_STATUSES, TRANSITIONS, validateTransition(), ValidationResult, ALL (+3 more)

## Knowledge Gaps
- **52 isolated node(s):** `RFC-6238`, `RFC-6238`, `RFC-6238`, `RFC-2865`, `RFC-6238` (+47 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 1346 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **22 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `prisma` connect `src/db.ts` to `createUser`, `cli.ts`, `fidelity.test-int.ts`, `run.ts`, `compat.ts`, `ConflictError`, `zod`, `ldap.ts`, `rest.ts`, `createTaxonomy`, `bugGroupsDerivedRead.test-int.ts`, `voteSearch.test-int.ts`, `NotFoundError`, `infra/params.ts`, `mfaRepository.ts`, `transport.ts`, `migration20-parity-fields.test-int.ts`, `timeTrackingRepository.ts`, `workflowRepository.ts`, `bugParityUpdate.test-int.ts`, `envAuth.ts`, `scheduler.ts`, `importRun.ts`, `transport.ts`, `services.test-int.ts`, `params/registry.ts`, `importWritersAttachments.test-int.ts`, `extensions/registry.ts`, `customFieldRepository.ts`, `permissionRepository.ts`, `customFieldRepository.test-int.ts`, `prismaCode`, `authRepository.ts`, `ref_vitest`, `siteParams.ts`, `importRun.ts`, `customFieldWrite.test-int.ts`, `seeAlsoUpdate.test-int.ts`, `usersAdmin.ts`, `depTree.test-int.ts`, `mfaPersistence.test-int.ts`, `requireAdmin`, `flagTypeAdmin.test-int.ts`, `mfaPolicy.test-int.ts`, `bugRepository.ts`, `ValidationError`, `importPrerequisites.test-int.ts`, `createUser`, `importWriters.ts`, `bugExportRepository.ts`, `mfaLockEnforcement.test-int.ts`, `seeAlsoUpdate.test-int.ts`, `flagRepository.ts`?**
  _High betweenness centrality (0.085) - this node is a cross-community bridge._
- **Are the 11 inferred relationships involving `insertBug()` (e.g. with `makeBug()` and `makeBug()`) actually correct?**
  _`insertBug()` has 11 INFERRED edges - model-reasoned connections that need verification._
- **What connects `RFC-6238`, `RFC-6238`, `RFC-6238` to the rest of the system?**
  _52 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `createUser` be split into smaller, more focused modules?**
  _Cohesion score 0.04203691045796309 - nodes in this community are weakly interconnected._
- **Why does `canSeeBug()` connect `permissions/index.ts` to `run.ts`, `bugVisibility.test.ts`, `permissionRepository.ts`, `bugRepository.ts`, `M1–M8 task index (from `docs/plans/pv3-019-parallel-plan.md`)`, `ProductGroupControlRecord`, `M1 — Security and data model`, `Typezilla Parallel Plan — Full Bugzilla 5.2 Parity (pv3)`?**
  _High betweenness centrality (0.036) - this node is a cross-community bridge._
- **Should `attachmentTools.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.08819345661450925 - nodes in this community are weakly interconnected._
- **Why does `Typezilla Parallel Plan — Full Bugzilla 5.2 Parity (pv3)` connect `Typezilla Parallel Plan — Full Bugzilla 5.2 Parity (pv3)` to `M2 — Admin configuration`, `M5 — Mail`, `M7 — Importer and XML completeness`, `M6 — API contracts`, `M1 — Security and data model`, `M3 — Bug features`?**
  _High betweenness centrality (0.028) - this node is a cross-community bridge._