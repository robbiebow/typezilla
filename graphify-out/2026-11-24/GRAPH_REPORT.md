# Graph Report - typezilla  (2026-11-24)

## Corpus Check
- 690 files · ~447,076 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 12 file(s) not represented in the graph (top: (none) 6, .example 2, .toml 1)

## Summary
- 3823 nodes · 11456 edges · 181 communities (164 shown, 17 thin omitted)
- Extraction: 97% EXTRACTED · 3% INFERRED · 0% AMBIGUOUS · INFERRED: 290 edges (avg confidence: 0.9)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `9db9ec12`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- permissions/index.ts
- createUser
- rest.ts
- bugRepository.ts
- ref_vitest
- errors.ts
- requireAuth
- firstParam
- actions.ts
- src/db.ts
- ConflictError
- ValidationError
- e2e/helpers.ts
- writers/customFields.ts
- xml.ts
- run.ts
- ref_mysql2
- bugs/[id]/page.tsx
- permissionRepository.ts
- ReportBuilder
- authRepository.ts
- server.ts
- repairs.ts
- bugs.ts
- compat.ts
- createApiKeyFor
- importWriters.ts
- ValidationError
- run.ts
- workflow.ts
- importRun.ts
- customFieldSearch.test-int.ts
- mfaLockEnforcement.test-int.ts
- mysql
- resolveRecipients
- flagRepository.ts
- ref_node_fs
- attachmentTools.ts
- server/package.json
- mfaRepository.ts
- replay.contract.test-int.ts
- cli.ts
- ldap.ts
- bugTokens.ts
- writers/taxonomy.ts
- timeTracking.test-int.ts
- mailQueueRetention.ts
- requireAdmin
- m1Attachments.test.ts
- bugmail.ts
- usersAdmin.ts
- product.ts
- ref_node_url
- radius.ts
- bz52.web
- Typezilla Rebuild Plan
- t.ts
- dependencyRepository.ts
- workflow.ts
- systemParameterRepository.ts
- mfaPersistence.test-int.ts
- foldEmail
- services.test-int.ts
- seeAlso/index.ts
- startMysqlOnceForWorker
- compileChart
- Bugzilla 5.2 Parameter Inventory (Reference Only)
- shadowDb.ts
- mfaPolicy.test-int.ts
- createTaxonomy
- recoveryCounter.test-int.ts
- package.json
- shared/package.json
- NotFoundError
- attachmentTools.ts
- steps
- schemas/customFields.ts
- workflow/index.ts
- api.ts
- quicksearch.ts
- bugExportRepository.ts
- Typezilla Status
- releaseCheck.ts
- Typezilla Parallel Plan — Full Bugzilla 5.2 Parity (pv3)
- authRepository.ts
- booleanChart.ts
- seeAlsoRepository.ts
- search/report.ts
- workflowRepository.ts
- transport.ts
- M6 Search and Bug Lists Brief
- flagTypeAdmin.test-int.ts
- next
- siteParams.ts
- services.test-int.ts
- Bugzilla 5.2 WebService Method Inventory (M0 task 1c)
- customFieldRoutes.test-int.ts
- M9 Implementation Brief — Web UI
- scheduler.ts
- M2 Importer Implementation Brief
- impersonation.test.ts
- ProductGroupControlRecord
- recoveryAfterFailures.test-int.ts
- exports
- activity.test.ts
- openapi.test-int.ts
- csv.properties.test.ts
- Typezilla Parallel Plan — Full Bugzilla Parity (pv2)
- schemas/bug.ts
- reports/page.tsx
- compilerOptions
- markdown.ts
- cadence.ts
- depTree.test-int.ts
- pv2-018 Task 23 — Bugzilla REST v1 compatibility layer
- 2026-11-20 — M0 Wave 1
- bugmailVisibility.test.ts
- nav/registry.ts
- M1–M8 task index (from `docs/plans/pv3-019-parallel-plan.md`)
- devDependencies
- fieldValues.ts
- compilerOptions
- buildCustomFieldsSchema.test.ts
- bugzilla-5.2-matrix.md
- bugVisibility.test.ts
- Typezilla
- scheduler.ts
- fidelity.test-int.ts
- seeAlsoUpdate.test-int.ts
- adminUsers.test.ts
- infra/params.ts
- FlagType
- booleanChartCustomFields.test.ts
- markdown.test.ts
- bugmail.ts
- migration20-parity-fields.test-int.ts
- bugmail.ts
- Typezilla Status
- Custom Field EAV Storage
- Typezilla Parallel Plan — Full Bugzilla 5.2 Parity (pv3)
- Typezilla Parallel Plan — Full Bugzilla 5.2 Parity (pv3)
- Typezilla Parallel Plan — Full Bugzilla 5.2 Parity (pv3)
- M0-M1 Implementation Plan
- install.sh
- migration30-whine-claim.test-int.ts
- allowBuilds
- migration29-user-locale.test-int.ts
- API contract harness (Bugzilla 5.2 parity)
- pv2-018 Task 8 — Extension / REST compatibility recon
- migration31-auth-provider.test-int.ts
- attachmentSecurity.test-int.ts
- bugGroupVisibilityHardening.test-int.ts
- schemas/flag.ts
- src/index.ts
- scripts
- Importer fidelity harness (M0 task 3)
- whines.ts
- Bugzilla 5.2 Parity Matrix — Index
- canSeeBug
- 2. Cross-cutting shape deltas (the expensive ones)
- scheduler.ts
- server/tsconfig.json
- BugVote Model
- PatchBudgetError
- M7 Notifications Brief
- M4 — Search, lists and reports
- shared/tsconfig.json
- feature.ts
- AGENTS.md
- noDefaultExport.ts
- Breaking Next.js Changes Warning
- noItems.ts
- Agent Model Pins
- Test Gate Commands
- current.md
- schemas/comment.ts
- columns.test.ts
- enabled.test.ts
- booleanChart.properties.test.ts
- attachmentBaseSecurity.test.ts

## God Nodes (most connected - your core abstractions)
1. `prisma` - 194 edges
2. `createUser()` - 191 edges
3. `createTaxonomy()` - 170 edges
4. `insertBug()` - 150 edges
5. `createGroupRow()` - 125 edges
6. `NotFoundError` - 123 edges
7. `ValidationError` - 119 edges
8. `buildApp()` - 118 edges
9. `addToGroup()` - 106 edges
10. `restRoutes()` - 98 edges

## Surprising Connections (you probably didn't know these)
- `Remaining review follow-ups` --references--> `BugChildTable`  [INFERRED]
  docs/plans/pv3-019-execution.md → apps/server/src/sanity/queries.ts
- `Remaining review follow-ups` --references--> `BugIdColumn`  [INFERRED]
  docs/plans/pv3-019-execution.md → apps/server/src/sanity/queries.ts
- `Corrections made during orchestrator verification` --references--> `BugStatus`  [INFERRED]
  docs/plans/pv3-019-execution.md → packages/shared/src/workflow/index.ts
- `M1 — Security and data model (tasks 8–21)` --references--> `canSeeBug()`  [INFERRED]
  docs/parity/bugzilla-5.2-matrix.md → packages/shared/src/permissions/bugVisibility.ts
- `7. Open questions for the orchestrator / Task 23` --references--> `sendBugMail()`  [INFERRED]
  docs/plans/pv2-018-extension-compat-recon.md → apps/server/src/notifications/bugmail.ts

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

## Communities (181 total, 17 thin omitted)

### Community 0 - "permissions/index.ts"
Cohesion: 0.16
Nodes (14): canConfirmBug(), canEditBug(), canEnterBug(), canSeeComment(), ControlFlag, Controls, GroupIds, hasFlag() (+6 more)

### Community 1 - "createUser"
Cohesion: 0.06
Nodes (55): setSystemParameter(), addToGroup(), createGroupRow(), createUser(), createVersion(), setControl(), Taxonomy, authed() (+47 more)

### Community 2 - "rest.ts"
Cohesion: 0.05
Nodes (62): WatchError, bugVersionIn(), getBugVersion(), withSeeAlso(), getPreferences(), assertVisibilityValue(), BUG_COLUMN, createFieldValue() (+54 more)

### Community 3 - "bugRepository.ts"
Cohesion: 0.04
Nodes (56): InvalidReferenceError, assertReferencesExist(), BugPatch, BugReferences, BugRow, BugVersion, clauseToCondition(), cloneCustomFieldValues() (+48 more)

### Community 4 - "ref_vitest"
Cohesion: 0.07
Nodes (33): buildApp(), firstHeader(), loggerConfig(), normalize(), resolveClientIp(), createSessionFor(), loginAs(), attachmentFixture() (+25 more)

### Community 5 - "errors.ts"
Cohesion: 0.10
Nodes (30): CodedHttpError, ForbiddenError, MidairCollisionError, errorEnvelope(), HttpError, registerErrorEnvelope(), showsDebug(), toStatus() (+22 more)

### Community 6 - "requireAuth"
Cohesion: 0.09
Nodes (27): headerName(), headerValue(), resolveEnvUser(), USER_SELECT, runWithActor(), fastify, FastifyRequest, requireAuth() (+19 more)

### Community 7 - "firstParam"
Cohesion: 0.10
Nodes (51): ActivatePage(), Classification, ClassificationsPage(), CustomFieldsPage(), Named, FlagTypesPage(), Keyword, KeywordsPage() (+43 more)

### Community 8 - "actions.ts"
Cohesion: 0.09
Nodes (59): addCcAction(), addCommentAction(), addDependencyAction(), adminCrud(), adoptSessionCookie(), controlField(), createBugAction(), createClassificationAction() (+51 more)

### Community 9 - "src/db.ts"
Cohesion: 0.05
Nodes (41): adapter, CORE_GROUPS, ensureCoreGroups(), primary, prisma, runSeed(), clearSentMails(), getSentMails() (+33 more)

### Community 10 - "ConflictError"
Cohesion: 0.08
Nodes (51): ConflictError, createClassification(), deleteClassification(), listClassifications(), updateClassification(), assertComponent(), assertProduct(), componentInclude (+43 more)

### Community 11 - "ValidationError"
Cohesion: 0.09
Nodes (41): ValidationError, addCustomFieldOption(), afterValue(), assertField(), assertProductsExist(), assertVisibilityControl(), beforeValue(), createCustomField() (+33 more)

### Community 12 - "e2e/helpers.ts"
Cohesion: 0.05
Nodes (37): getActivationToken(), ADMIN, API, loginAs(), PASSWORD, USER, bugIds, createdBugs (+29 more)

### Community 13 - "writers/customFields.ts"
Cohesion: 0.12
Nodes (20): CustomFieldType, inferType(), isBoolean(), isDate(), mapFieldType(), MappedFieldType, MergedOption, mergeOptions() (+12 more)

### Community 14 - "xml.ts"
Cohesion: 0.09
Nodes (35): ATTACHMENT_CONTAINERS, ATTACHMENT_SCALARS, AttachmentRow, BUG_CONTAINERS, BUG_SCALARS, BugRow, buildTree(), CcRow (+27 more)

### Community 15 - "run.ts"
Cohesion: 0.07
Nodes (32): CliDeps, errorText(), issueLines(), Out, printReport(), runCli(), Source, ImportOptions (+24 more)

### Community 16 - "ref_mysql2"
Cohesion: 0.11
Nodes (17): dirs(), migrateAll(), migrateThrough(), MIGRATIONS_DIR, SCRATCH_DB, dirs(), migrateAll(), MIGRATIONS_DIR (+9 more)

### Community 17 - "bugs/[id]/page.tsx"
Cohesion: 0.07
Nodes (44): CustomFieldInputs(), EDITABLE_RESOLUTIONS, EditBug, EditForm(), EditProductOption, Activity, BugPage(), CommentRow (+36 more)

### Community 18 - "permissionRepository.ts"
Cohesion: 0.07
Nodes (60): runBugAfterUpdateHooks(), runMailBeforeSendHooks(), BugChange, sendBugMail(), isInsider(), loadBugExport(), applyBugUpdate(), assertGroupChangeAllowed() (+52 more)

### Community 19 - "ReportBuilder"
Cohesion: 0.05
Nodes (24): EntityCounts, ImportReport, ImportWarning, ReportBuilder, harness(), loadValuesTransform(), loadValuesWriter(), statusRows (+16 more)

### Community 20 - "authRepository.ts"
Cohesion: 0.12
Nodes (42): applyRegistrationPolicy(), Complexity, COMPLEXITY_RULES, configuredComplexity(), loginPasswordNeedsChange(), parseRegexpParam(), sessionCookieSettings(), ldapOverrides() (+34 more)

### Community 21 - "server.ts"
Cohesion: 0.21
Nodes (6): StartOptions, startServer(), Running, flushMailQueue, Running, startRetentionScheduler

### Community 22 - "repairs.ts"
Cohesion: 0.16
Nodes (19): ascending(), bugIdsWhere(), runSanityChecks(), SanityProblem, BUG_CHILD_TABLES, BugChildTable, BugIdColumn, deleteOrphanedRows() (+11 more)

### Community 23 - "bugs.ts"
Cohesion: 0.08
Nodes (29): ACTIVITY_FIELD_NAMES, ActivityLookups, ActivityRow, EMAIL_FIELDS, mapActivity(), BugRow, attachIdFromExtraData(), CommentRow (+21 more)

### Community 24 - "compat.ts"
Cohesion: 0.11
Nodes (44): logout(), listCc(), removeCc(), AttachmentUpload, readAttachmentUpload(), body(), bugNames(), COMPAT_COLUMNS (+36 more)

### Community 25 - "createApiKeyFor"
Cohesion: 0.04
Nodes (28): FIXTURES_DIR, SeedContext, SEEDS, seedUser(), createApiKeyFor(), authHeaders(), Actor, actor() (+20 more)

### Community 26 - "importWriters.ts"
Cohesion: 0.12
Nodes (28): bugBatch(), Ctx, fetchFixtureBlob(), FIXTURE_BLOBS, importAttachments(), importBugs(), importTaxonomy(), importThroughBugs() (+20 more)

### Community 27 - "ValidationError"
Cohesion: 0.09
Nodes (25): AuthProvider, fastify, FastifyInstance, getAuthProvider(), ldapEnvConfig(), parseRoleMap(), LDAP_PARAMS, RADIUS_PARAMS (+17 more)

### Community 28 - "run.ts"
Cohesion: 0.09
Nodes (37): ImportStageError, runImport(), mapGroupInheritance(), convertSavedSearch(), NamedQueryRow, MappedFieldValue, mapStatusWorkflow(), mapValueListRow() (+29 more)

### Community 29 - "workflow.ts"
Cohesion: 0.07
Nodes (25): BugLookups, mapBug(), mapBugTime(), Condition, FIELDS, IGNORED, MappedSeeAlso, mapSeeAlso() (+17 more)

### Community 30 - "importRun.ts"
Cohesion: 0.09
Nodes (29): failingSource(), fakeSource(), FakeSourceOptions, fullColumns(), Row, SchemaColumn, FROZEN, importOptions() (+21 more)

### Community 31 - "customFieldSearch.test-int.ts"
Cohesion: 0.07
Nodes (14): authed(), cleanupProductIds, authHeaders(), seedShapes(), authed(), marker(), setup(), setVotes() (+6 more)

### Community 32 - "mfaLockEnforcement.test-int.ts"
Cohesion: 0.26
Nodes (10): base32Decode(), codeFor(), enrollAndActivate(), lockOutViaWrongTotp(), passwordLoginForMfa(), post(), STEP, T0 (+2 more)

### Community 33 - "mysql"
Cohesion: 0.05
Nodes (37): context, dockerfile, mailpit, mysql, DATABASE_URL, HOST, MYSQL_DATABASE, MYSQL_PASSWORD (+29 more)

### Community 34 - "resolveRecipients"
Cohesion: 0.16
Nodes (7): BugForRecipients, resolveRecipients(), sendMail, state, bug, base, base

### Community 35 - "flagRepository.ts"
Cohesion: 0.12
Nodes (19): ActorContext, currentActor(), currentRequestId(), storage, ActivityChange, activityEntry(), activityValue(), addTarget() (+11 more)

### Community 36 - "ref_node_fs"
Cohesion: 0.06
Nodes (20): FeatureRouteModule, featureRoutes(), loadFeatureRouteModules(), fixtureDir, findForbiddenImports(), IMPORT_DIR, specifiers(), tsFiles() (+12 more)

### Community 37 - "attachmentTools.ts"
Cohesion: 0.09
Nodes (24): byteLength(), diffPostImages(), displayPath(), escapeHtml(), fileKey(), FileState, hunkHeader(), InterdiffOptions (+16 more)

### Community 38 - "server/package.json"
Cohesion: 0.08
Nodes (36): dependencies, bcrypt@^6.0.0, fastify@^5.12.7, @fastify/cookie@^11.1.3, @fastify/multipart@^10.1.5, @fastify/rate-limit@^11.2.1, @fastify/swagger@^9.9.2, @fastify/swagger-ui@^6.1.2 (+28 more)

### Community 39 - "mfaRepository.ts"
Cohesion: 0.12
Nodes (37): base32Decode(), base32Encode(), generateTotpSecret(), otpauthUrl(), totpAt(), RFC-6238, verifyTotp(), verifyTotpStep() (+29 more)

### Community 40 - "replay.contract.test-int.ts"
Cohesion: 0.17
Nodes (14): ContractCase, ContractFixture, loadFixtures(), normalizeVolatile(), typezillaPath(), VOLATILE, VOLATILE_KEYS, ADMIN (+6 more)

### Community 41 - "cli.ts"
Cohesion: 0.08
Nodes (21): defaultSource(), SourceCharset, isCfName(), OPTIONAL_SOURCE_COLUMNS, OPTIONAL_SOURCE_TABLES, SELECT_ALTERNATES, SOURCE_COLUMNS, SOURCE_KEYS (+13 more)

### Community 42 - "ldap.ts"
Cohesion: 0.06
Nodes (50): bind(), boundConnections, cacheKey(), Connection, encodeLength(), enumerated(), integer(), ldapMessage() (+42 more)

### Community 43 - "bugTokens.ts"
Cohesion: 0.16
Nodes (22): assertTokenSecretConfigured(), canonicalIds(), decode(), encode(), expiresAt(), issueMassToken(), issueUpdateToken(), resolveTokenSecret() (+14 more)

### Community 44 - "writers/taxonomy.ts"
Cohesion: 0.20
Nodes (11): mapControlValue(), diffVisibility(), GroupControlRow, mapGroupControl(), ClassificationRow, mapClassification(), Named, TaxonomyInput (+3 more)

### Community 45 - "timeTracking.test-int.ts"
Cohesion: 0.09
Nodes (20): TestUser, changeEmail(), failLogins(), login(), loginAsAdmin(), mailTo(), post(), T0 (+12 more)

### Community 46 - "mailQueueRetention.ts"
Cohesion: 0.13
Nodes (17): cutoffFor(), parseRetentionDays(), pruneMailQueue(), pruneWhineNagState(), retentionEnabled(), runRetention(), startRetentionScheduler(), MAIL (+9 more)

### Community 47 - "requireAdmin"
Cohesion: 0.22
Nodes (17): addMember(), assertNoInheritanceCycle(), createGroup(), grantMembership(), removeMember(), requireBless(), setGroupMfaRequirement(), setGroupVisibility() (+9 more)

### Community 48 - "m1Attachments.test.ts"
Cohesion: 0.23
Nodes (7): AttachmentRow, mapAttachment(), AttachmentInput, writeAttachment(), lookups, lookups, row

### Community 49 - "bugmail.ts"
Cohesion: 0.10
Nodes (17): bugAfterUpdate, BugAfterUpdateContext, bugBeforeUpdate, BugBeforeUpdateContext, HookHandler, hooks, HookUnregister, HookVetoError (+9 more)

### Community 50 - "usersAdmin.ts"
Cohesion: 0.23
Nodes (14): getSetting(), getSettingValue(), listSettings(), SELECT, setSettingDefault(), searchUsers(), adminDeleteWhine(), adminUpdateWhine() (+6 more)

### Community 51 - "product.ts"
Cohesion: 0.43
Nodes (5): createProductSchema, GROUP_CONTROLS, groupControlSchema, productGroupControlSchema, votePolicySchema

### Community 52 - "ref_node_url"
Cohesion: 0.10
Nodes (17): dirs(), migrateAll(), MIGRATIONS_DIR, SCRATCH_DB, readme, FIXTURE_README, README, compose() (+9 more)

### Community 53 - "radius.ts"
Cohesion: 0.16
Nodes (15): INVALID_CREDENTIALS, isLocalAccount(), signInDirectoryAccount(), loginInput, RadiusConfig, attribute(), hidePassword(), md5() (+7 more)

### Community 54 - "bz52.web"
Cohesion: 0.09
Nodes (22): context, dockerfile, build, environment, image, tmpfs, volumes, build (+14 more)

### Community 55 - "Typezilla Rebuild Plan"
Cohesion: 0.09
Nodes (18): Permission Engine Design, Typezilla Rebuild Plan, Monorepo Layout, Test Strategy, Bug Workflow State Machine, M2 Identity and Sessions Brief, Permission Property Invariants, M3 Permission Engine Brief (+10 more)

### Community 56 - "t.ts"
Cohesion: 0.11
Nodes (17): BugDescriptionInput, formatBugDescription(), GUIDED_PLACEHOLDER_KEYS, GUIDED_SECTIONS, meaningful(), Catalog, catalog, en (+9 more)

### Community 57 - "dependencyRepository.ts"
Cohesion: 0.08
Nodes (33): WorkflowError, assertChangeParams(), assertOk(), addDependency(), buildDirectionTree(), deepestLevel(), DependencyTree, DependencyTreeNode (+25 more)

### Community 58 - "workflow.ts"
Cohesion: 0.23
Nodes (10): CONTROL_VALUES, flattenGroups(), GroupGroupRow, GroupRow, mapGroup(), mapGroupName(), UserGroupRow, ProfileRow (+2 more)

### Community 59 - "systemParameterRepository.ts"
Cohesion: 0.10
Nodes (26): cachedValues, canonicalDefault(), getCachedStoredValues(), listSystemParameters(), esc(), isSecret(), MASKED_SECRET, nameParams (+18 more)

### Community 60 - "mfaPersistence.test-int.ts"
Cohesion: 0.11
Nodes (19): base32Decode(), codeFor(), enrollAndActivate(), passwordLoginForMfa(), post(), STEP, T0, totpAt() (+11 more)

### Community 61 - "foldEmail"
Cohesion: 0.12
Nodes (18): FlagRow, FlagTargetRow, FlagTypeRow, mapFlag(), mapFlagTarget(), mapFlagType(), FlagsInput, FlagTargetsInput (+10 more)

### Community 62 - "services.test-int.ts"
Cohesion: 0.12
Nodes (5): resolveWorkerId(), ENV_VARS, PARAMS, radiusAccept(), startRadiusServer()

### Community 63 - "seeAlso/index.ts"
Cohesion: 0.26
Nodes (12): classifyTracker(), invalid(), isSeeAlsoUrl(), NormalizedSeeAlsoUrl, normalizeSeeAlsoUrl(), positiveInt(), seeAlsoMutationBodySchema, seeAlsoReplacementSchema (+4 more)

### Community 64 - "startMysqlOnceForWorker"
Cohesion: 0.14
Nodes (11): FIXTURE_DIR, fixtureDbName(), loadBugzillaFixture(), startMysqlOnceForWorker(), fixtureSql(), BRIEF_TABLES, Fixture, load() (+3 more)

### Community 65 - "compileChart"
Cohesion: 0.23
Nodes (8): booleanChartSchema, CHART_FIELDS, compileChart(), one(), single(), one(), single(), TIME_FIELDS

### Community 66 - "Bugzilla 5.2 Parameter Inventory (Reference Only)"
Cohesion: 0.11
Nodes (19): Bugzilla 5.2 Parameter Inventory (Reference Only), Counts, Panel: Admin (`Bugzilla/Config/Admin.pm`, sortkey 200) — 4 parameters, Panel: Advanced (`Bugzilla/Config/Advanced.pm`, sortkey 1700) — 4 parameters, Panel: Attachment (`Bugzilla/Config/Attachment.pm`, sortkey 400) — 5 parameters, Panel: Auth (`Bugzilla/Config/Auth.pm`, sortkey 300) — 14 parameters, Panel: BugChange (`Bugzilla/Config/BugChange.pm`, sortkey 500) — 7 parameters, Panel: BugFields (`Bugzilla/Config/BugFields.pm`, sortkey 600) — 10 parameters (+11 more)

### Community 67 - "shadowDb.ts"
Cohesion: 0.20
Nodes (11): getDatabaseUrl(), registerInfraEffects(), clients, closeShadowClients(), runWithShadow(), SHADOW_MODELS, shadowClientFor(), ShadowConfig (+3 more)

### Community 68 - "mfaPolicy.test-int.ts"
Cohesion: 0.23
Nodes (11): base32Decode(), codeFor(), createAdmin(), enrollAndActivate(), post(), put(), requireMfa(), STEP (+3 more)

### Community 69 - "createTaxonomy"
Cohesion: 0.05
Nodes (50): createComponent(), createTaxonomy(), insertBug(), authorOwnsAttachment(), editorAuthoredAttachmentOnOthersBug(), insertAttachment(), spies, makeBug() (+42 more)

### Community 70 - "recoveryCounter.test-int.ts"
Cohesion: 0.24
Nodes (9): base32Decode(), codeFor(), enrollAndActivate(), passwordLoginForMfa(), post(), STEP, T0, totpAt() (+1 more)

### Community 71 - "package.json"
Cohesion: 0.12
Nodes (17): devDependencies, typescript@^5.9.3, vitest@^5.0.5, typescript, vitest, name, packageManager, private (+9 more)

### Community 72 - "shared/package.json"
Cohesion: 0.19
Nodes (13): dependencies, zod@^4.6.7, devDependencies, fast-check@^4.10.2, @types/node@^26.6.6, typescript@^5.9.3, @types/node, typescript (+5 more)

### Community 73 - "NotFoundError"
Cohesion: 0.13
Nodes (28): NotFoundError, assertAttachmentSize(), assertAttachmentVisible(), authorizeAttachmentEdit(), createAttachment(), deleteAttachment(), FIELD_NAMES, getAttachment() (+20 more)

### Community 74 - "attachmentTools.ts"
Cohesion: 0.18
Nodes (21): getSystemParameterValuesFresh(), AttachmentBaseConfig, AttachmentBaseRequest, buildAppBaseRedirect(), buildAttachmentBaseRedirect(), DEFAULT_PORTS, isAttachmentBaseHost(), sameHost() (+13 more)

### Community 75 - "steps"
Cohesion: 0.15
Nodes (16): runs-on, steps, jobs, e2e, test, name, on, pull_request (+8 more)

### Community 76 - "schemas/customFields.ts"
Cohesion: 0.13
Nodes (15): CUSTOM_FIELD_TYPES, CustomFieldInput, customFieldInputSchema, customFieldNameSchema, CustomFieldOptionInput, customFieldOptionInputSchema, CustomFieldType, customFieldTypeSchema (+7 more)

### Community 77 - "workflow/index.ts"
Cohesion: 0.15
Nodes (11): Delegation outcomes, isReopen(), REOPEN_TARGETS, RESOLVED_STATUSES, TRANSITIONS, validateTransition(), ValidationResult, ALL (+3 more)

### Community 78 - "api.ts"
Cohesion: 0.16
Nodes (15): GET(), GET(), ImpersonationBanner(), metadata, RootLayout(), ProfilePage(), POST(), POST() (+7 more)

### Community 79 - "quicksearch.ts"
Cohesion: 0.38
Nodes (5): ChartField, FIELDS, isField(), parseQuickSearch(), SearchClause

### Community 80 - "bugExportRepository.ts"
Cohesion: 0.18
Nodes (15): resolveUser(), ActivityRow, AttachmentRow, CommentRow, findBug(), exportParams, xmlExportRoutes(), el() (+7 more)

### Community 81 - "Typezilla Status"
Cohesion: 0.17
Nodes (11): M1 Parity Fields and Audit Completeness, M2 Bugzilla 5 Importer, M4 Reports and Whining, M5 Voting, Post-v1 Implementation Plan, M4 Outcome Notes, M4 Reports and Whining Brief, M5 Review Follow-ups (+3 more)

### Community 82 - "releaseCheck.ts"
Cohesion: 0.29
Nodes (9): CacheConfig, cacheGet(), cacheKey(), cacheSet(), exchange(), pickServer(), fetchText(), lastAttempt (+1 more)

### Community 83 - "Typezilla Parallel Plan — Full Bugzilla 5.2 Parity (pv3)"
Cohesion: 0.12
Nodes (16): M0 — Specification and harnesses, M5 — Mail, M7 — Importer and XML completeness, Risks and mitigations, Rules for every subagent prompt, Scope and acceptance criteria, Typezilla Parallel Plan — Full Bugzilla 5.2 Parity (pv3), Wave 1 (parallel) (+8 more)

### Community 84 - "authRepository.ts"
Cohesion: 0.17
Nodes (13): activateSchema, createApiKeySchema, emailChangeSchema, forgotPasswordSchema, LoginInput, loginSchema, passwordPolicy(), RegisterInput (+5 more)

### Community 85 - "booleanChart.ts"
Cohesion: 0.18
Nodes (14): BooleanChartGroup, BugWhere, compileCondition(), compileCustomCondition(), conditionSchema, customEqualsLeaf(), customRangeLeaf(), Operator (+6 more)

### Community 86 - "seeAlsoRepository.ts"
Cohesion: 0.14
Nodes (35): recordActivity(), addCc(), applyCreateParams(), paramFlag(), paramInt(), paramText(), passesGroupParam(), applySearchDefaults() (+27 more)

### Community 87 - "search/report.ts"
Cohesion: 0.32
Nodes (5): FieldDef, GROUP_BY_FIELDS, GROUPABLE_CUSTOM_TYPES, ReportGroup, defs

### Community 88 - "workflowRepository.ts"
Cohesion: 0.16
Nodes (17): invalidateParameterCache(), assertNoStrandedBugs(), getWorkflowDefinition(), pairKey(), saveWorkflowDefinition(), WorkflowDb, DEFAULT_WORKFLOW, ParsedWorkflowDefinition (+9 more)

### Community 89 - "transport.ts"
Cohesion: 0.18
Nodes (18): claimable(), createEnvTransport(), deliver(), flushMailQueue(), getTransport(), isOn(), MailTransport, readParam() (+10 more)

### Community 90 - "M6 Search and Bug Lists Brief"
Cohesion: 0.15
Nodes (9): Whine Scheduler, Boolean Chart Query Builder, CSV Export Function, Quicksearch Parser, Saved Searches, M6 Search and Bug Lists Brief, CSV Export, Grouped-Count Reports (+1 more)

### Community 91 - "flagTypeAdmin.test-int.ts"
Cohesion: 0.19
Nodes (13): addFlagExclusion(), addFlagInclusion(), removeFlagExclusion(), removeFlagInclusion(), removeTarget(), updateFlagType(), flagTypeFeatureRoutes(), idParams (+5 more)

### Community 92 - "next"
Cohesion: 0.11
Nodes (11): config, BugTreePage(), DependencyTree, TreeBranch(), TreeNode, TreeControls(), GET(), fetchMock (+3 more)

### Community 93 - "siteParams.ts"
Cohesion: 0.21
Nodes (12): DISPLAY_PARAMS, escapeHtml(), fastify, FastifyRequest, isAdmin(), maskEmails(), pathOf(), PUBLIC_PREFIXES (+4 more)

### Community 94 - "services.test-int.ts"
Cohesion: 0.09
Nodes (27): SEED_PASSWORD, bootStandalone(), bootWorkerDb(), defaultDeps, MySQLDB, schemaNameForWorker(), schemaNameFromUrl(), scratchDbName() (+19 more)

### Community 95 - "Bugzilla 5.2 WebService Method Inventory (M0 task 1c)"
Cohesion: 0.15
Nodes (13): Bugzilla 5.2 WebService Method Inventory (M0 task 1c), Bugzilla::WebService::Bug, Bugzilla::WebService::BugUserLastVisit, Bugzilla::WebService::Bugzilla, Bugzilla::WebService::Classification, Bugzilla::WebService::Component, Bugzilla::WebService::FlagType, Bugzilla::WebService::Group (+5 more)

### Community 96 - "customFieldRoutes.test-int.ts"
Cohesion: 0.29
Nodes (5): createProduct(), authed(), mk(), mkSelect(), useValue()

### Community 97 - "M9 Implementation Brief — Web UI"
Cohesion: 0.22
Nodes (8): Conventions, Environment variables for apps/web, M9 Implementation Brief — Web UI, New packages in apps/web, Next.js app setup in `apps/web/`, Playwright e2e tests (`apps/web/e2e/`), Playwright setup notes, Scope

### Community 99 - "M2 Importer Implementation Brief"
Cohesion: 0.18
Nodes (9): Bugzilla 5 Test Fixture, Golden Import Snapshot, ImportMap Id Mapping, Import Report, M2 Importer Implementation Brief, M2 Outcome Notes, Import Preflight Checks, Source Charset Modes (+1 more)

### Community 100 - "impersonation.test.ts"
Cohesion: 0.25
Nodes (6): ADMIN, adminSession, db, impersonationSession, inject(), TARGET

### Community 101 - "ProductGroupControlRecord"
Cohesion: 0.28
Nodes (5): ProductGroupControlRecord, BugVisibilityContext, Ctx, ctx(), reporterAndCc()

### Community 102 - "recoveryAfterFailures.test-int.ts"
Cohesion: 0.26
Nodes (10): base32Decode(), codeFor(), enrollAndActivate(), fourWrongTotp(), passwordLoginForMfa(), post(), STEP, T0 (+2 more)

### Community 103 - "exports"
Cohesion: 0.17
Nodes (12): exports, ./i18n, ./import/xml, ./params, ./patch, ./permissions, ./permissions/bugVisibility, ./search (+4 more)

### Community 104 - "activity.test.ts"
Cohesion: 0.15
Nodes (7): fields, lookups, row, users, collectWarnings(), Warning, lookups

### Community 105 - "openapi.test-int.ts"
Cohesion: 0.33
Nodes (4): @apidevtools/swagger-parser@^13.1.0, collectEnumValues(), EXPECTED, @apidevtools/swagger-parser

### Community 106 - "csv.properties.test.ts"
Cohesion: 0.23
Nodes (6): bugsToCSV(), cell(), RFC-4180, cell, RFC-4180, RFC-4180

### Community 107 - "Typezilla Parallel Plan — Full Bugzilla Parity (pv2)"
Cohesion: 0.50
Nodes (3): Context for the executing session, Execution notes for the orchestrating session, Typezilla Parallel Plan — Full Bugzilla Parity (pv2)

### Community 108 - "schemas/bug.ts"
Cohesion: 0.12
Nodes (8): alias, CreateBugInput, createBugSchema, isoDate, timeInputSchema, validPayload, base, validBug

### Community 109 - "reports/page.tsx"
Cohesion: 0.27
Nodes (7): GROUP_BY_FIELDS, Report, ReportGroup, SavedSearch, TimeReport, TimeReportGroup, barWidth()

### Community 110 - "compilerOptions"
Cohesion: 0.18
Nodes (10): compilerOptions, allowJs, incremental, jsx, moduleResolution, plugins, exclude, extends (+2 more)

### Community 111 - "markdown.ts"
Cohesion: 0.20
Nodes (10): codeToken(), escapeHtml(), isBlockStart(), renderBlocks(), renderCommentMarkdown(), renderInline(), renderLinks(), stripDangerousMarkup() (+2 more)

### Community 112 - "cadence.ts"
Cohesion: 0.27
Nodes (7): isDue(), isoDayOfWeek(), nextDueAfter(), slotOn(), WhineScheduleSpec, daily, load()

### Community 113 - "depTree.test-int.ts"
Cohesion: 0.36
Nodes (7): configureDot(), link(), makeBugs(), makeFakeDot(), restrictedDependencyFixture(), threeLevelChain(), twoDeepChain()

### Community 114 - "pv2-018 Task 23 — Bugzilla REST v1 compatibility layer"
Cohesion: 0.25
Nodes (7): 1. Auth (Bugzilla credential forms), 2. login / logout / valid_login, 3. Bug routes and response shapes, 4. cc / votes adapters, product / user / field, 5. Intentional deviations (documented, not chased), 6. Test/verification record, pv2-018 Task 23 — Bugzilla REST v1 compatibility layer

### Community 115 - "2026-11-20 — M0 Wave 1"
Cohesion: 0.18
Nodes (10): 2026-11-20 — M0 Wave 1, Corrections made during orchestrator verification, M1 execution and first gate, M2 implementation and working gate, M3 task 53 + 52 — schema slice and importer M3 (2026-11-22), Next work, Next work, pv3 execution log (+2 more)

### Community 117 - "nav/registry.ts"
Cohesion: 0.36
Nodes (6): navItems, loadNavItems(), NavItemModule, navItemsFor(), NavAudience, NavItem

### Community 118 - "M1–M8 task index (from `docs/plans/pv3-019-parallel-plan.md`)"
Cohesion: 0.20
Nodes (10): M0 — Specification and harnesses (tasks 1–7), M1–M8 task index (from `docs/plans/pv3-019-parallel-plan.md`), M1 — Security and data model (tasks 8–21), M2 — Admin configuration (tasks 22–44), M3 — Bug features (tasks 45–63), M4 — Search, lists and reports (tasks 64–82), M5 — Mail (tasks 83–94), M6 — API contracts (tasks 95–107) (+2 more)

### Community 119 - "devDependencies"
Cohesion: 0.20
Nodes (10): devDependencies, mysql-memory-server@^1.17.0, @types/bcrypt@^6.0.0, @types/nodemailer@^8.0.2, typescript@^5.9.3, vitest@^5.0.5, typescript, vitest (+2 more)

### Community 120 - "fieldValues.ts"
Cohesion: 0.38
Nodes (5): EDITABLE_FIELD_NAMES, EditableFieldName, editableFieldNameSchema, FieldValueInput, fieldValueInputSchema

### Community 121 - "compilerOptions"
Cohesion: 0.20
Nodes (9): compilerOptions, esModuleInterop, forceConsistentCasingInFileNames, module, moduleResolution, noEmit, skipLibCheck, strict (+1 more)

### Community 122 - "buildCustomFieldsSchema.test.ts"
Cohesion: 0.20
Nodes (10): buildCustomFieldsSchema(), isClear(), all, create(), due, flag, tags, team (+2 more)

### Community 123 - "bugzilla-5.2-matrix.md"
Cohesion: 0.22
Nodes (4): Bugzilla 5.2 Reference Inventory — CGI Scripts, email_in.pl, and User Settings, Root CGI scripts and email_in.pl, Row counts, User setting definitions

### Community 124 - "bugVisibility.test.ts"
Cohesion: 0.24
Nodes (5): VisibilityControl, CONTROL_VALUES, distinctIds(), groupsAndOutsideUser(), userIdOutsideGroups()

### Community 125 - "Typezilla"
Cohesion: 0.22
Nodes (3): Bugzilla 5 Importer, Custom Fields, Typezilla

### Community 126 - "scheduler.ts"
Cohesion: 0.25
Nodes (5): BuildWhineMailInput, MAIL_ROW_CAP, WhineRow, base, load()

### Community 127 - "fidelity.test-int.ts"
Cohesion: 0.29
Nodes (4): SQL_PATH, statusMappings, targetRows(), targetTables()

### Community 128 - "seeAlsoUpdate.test-int.ts"
Cohesion: 0.24
Nodes (4): authHeaders(), editorFixture(), getBug(), putBug()

### Community 129 - "adminUsers.test.ts"
Cohesion: 0.25
Nodes (6): ADMIN, adminSession, db, inject(), plebSession, USER

### Community 130 - "infra/params.ts"
Cohesion: 0.40
Nodes (5): INFRA_PARAMS, InfraParams, loadInfraParams(), perRequest, readInfraParams()

### Community 131 - "FlagType"
Cohesion: 0.32
Nodes (8): FlagType, Component, Named, Bug, Fragment summary, Owning-task mapping (plan `docs/plans/pv3-019-parallel-plan.md`), Summary, Transport surface notes

### Community 132 - "booleanChartCustomFields.test.ts"
Cohesion: 0.33
Nodes (4): OPERATORS, cf(), customFields, one()

### Community 133 - "markdown.test.ts"
Cohesion: 0.27
Nodes (3): Comment(), CommentBody(), CommentData

### Community 135 - "migration20-parity-fields.test-int.ts"
Cohesion: 0.40
Nodes (4): migrationDirs(), MIGRATIONS_DIR, SCRATCH_DB, seedAtMigration19()

### Community 137 - "Typezilla Status"
Cohesion: 0.29
Nodes (4): Ops 015 Harness and Hygiene, Phase 5 Cost Results, Parallel Integration Suite, Per-worker Database Schemas

### Community 138 - "Custom Field EAV Storage"
Cohesion: 0.29
Nodes (5): M3 Custom Fields, Runtime Zod Schema Builder, Custom Field EAV Storage, M3 Custom Fields Implementation Brief, M3 Outcome Notes

### Community 139 - "Typezilla Parallel Plan — Full Bugzilla 5.2 Parity (pv3)"
Cohesion: 0.29
Nodes (7): M2 — Admin configuration, Wave 10 (depends on 33–39), Wave 11 (depends on 40, 41), Wave 12 (depends on 42, 43), Wave 7 (depends on 21; uses task 6), Wave 8 (depends on 22–29), Wave 9 (depends on 30–32)

### Community 140 - "Typezilla Parallel Plan — Full Bugzilla 5.2 Parity (pv3)"
Cohesion: 0.29
Nodes (7): M3 — Bug features, Wave 13 (depends on 44), Wave 14 (depends on 45–52), Wave 15 (depends on 53), Wave 16 (depends on 56–59), Wave 17 (depends on 60), Wave 18 (depends on 54–62)

### Community 141 - "Typezilla Parallel Plan — Full Bugzilla 5.2 Parity (pv3)"
Cohesion: 0.29
Nodes (7): M6 — API contracts, Wave 28 (depends on 94; extends task 2), Wave 29 (depends on 95–99), Wave 30 (depends on 100), Wave 31 (depends on 102, 103), Wave 32 (depends on 104, 105), Wave 33 (depends on 101, 106)

### Community 142 - "M0-M1 Implementation Plan"
Cohesion: 0.29
Nodes (5): M0-M1 Implementation Brief, mysql-memory-server Integration Testing, BugActivity Audit Rows, M0-M1 Implementation Plan, truncateAll Per-test Reset

### Community 143 - "install.sh"
Cohesion: 0.52
Nodes (6): die(), info(), prompt(), install.sh script, success(), warn()

### Community 144 - "migration30-whine-claim.test-int.ts"
Cohesion: 0.40
Nodes (5): dirs(), migrateAll(), MIGRATIONS_DIR, SCHEMA_FILE, SCRATCH_DB

### Community 145 - "allowBuilds"
Cohesion: 0.29
Nodes (6): allowBuilds, bcrypt, esbuild, prisma, @prisma/engines, packages

### Community 146 - "migration29-user-locale.test-int.ts"
Cohesion: 0.40
Nodes (5): dirs(), migrateAll(), MIGRATIONS_DIR, SCHEMA_FILE, SCRATCH_DB

### Community 147 - "API contract harness (Bugzilla 5.2 parity)"
Cohesion: 0.33
Nodes (5): API contract harness (Bugzilla 5.2 parity), Fixtures, Layout, Recording fixtures from the live 5.2 reference, Running the replay (offline, deterministic)

### Community 148 - "pv2-018 Task 8 — Extension / REST compatibility recon"
Cohesion: 0.20
Nodes (9): 1.2 `/rest/*` in `apps/server/src/routes/products.ts`, 1.3 Non-`/rest` in `apps/server/src/routes/auth.ts`, 1. Current HTTP surface (authoritative line numbers), 6. Recommendations (cheap aliases vs intentional deviations), 7. Open questions for the orchestrator / Task 23, 8. Task 23 outcome (implemented), Explicitly out of scope (per the parallel plan), Keep as intentional deviations (document, don't implement) (+1 more)

### Community 149 - "migration31-auth-provider.test-int.ts"
Cohesion: 0.40
Nodes (5): dirs(), migrateAll(), MIGRATIONS_DIR, SCHEMA_FILE, SCRATCH_DB

### Community 150 - "attachmentSecurity.test-int.ts"
Cohesion: 0.12
Nodes (14): hiddenBug(), insiderAndOutsider(), makeBug(), multipart(), upload(), file(), makeBug(), setup() (+6 more)

### Community 151 - "bugGroupVisibilityHardening.test-int.ts"
Cohesion: 0.33
Nodes (3): login(), restrictedFixture(), setBugAccessFlags()

### Community 152 - "schemas/flag.ts"
Cohesion: 0.43
Nodes (5): CreateFlagTypeInput, createFlagTypeSchema, FlagStatus, flagStatusSchema, setFlagSchema

### Community 153 - "src/index.ts"
Cohesion: 0.11
Nodes (13): VERSION, createAttachmentSchema, notificationEventSchema, MAX_PAGE_SIZE, Pagination, paginationSchema, BugVoteCount, castVoteSchema (+5 more)

### Community 154 - "scripts"
Cohesion: 0.40
Nodes (5): scripts, dev, import, seed, test:integration

### Community 155 - "Importer fidelity harness (M0 task 3)"
Cohesion: 0.40
Nodes (4): Current state: MINIMAL DEV FIXTURE (intentionally red), Importer fidelity harness (M0 task 3), Regenerating the reference dump, Running

### Community 157 - "Bugzilla 5.2 Parity Matrix — Index"
Cohesion: 0.40
Nodes (5): Assessment progress, Bugzilla 5.2 Parity Matrix — Index, Owning milestone/task explanation, Scope definitions, Status of this index

### Community 158 - "canSeeBug"
Cohesion: 0.18
Nodes (12): M1 — Security and data model, M8 — Final checks, Wave 2 (depends on 3, 5, 7), Wave 37 (depends on 112), Wave 38 (depends on 113–116), Wave 3 (depends on 8–13), Wave 4 (depends on 14, 15), Wave 5 (depends on 17) (+4 more)

### Community 159 - "2. Cross-cutting shape deltas (the expensive ones)"
Cohesion: 0.40
Nodes (5): 2.2 List envelope — `{data,total,limit,offset}` vs `{bugs:[...]}`, 2.3 Field naming — camelCase vs Bugzilla snake_case, 2.4 Auth — `ApiKey` header vs Bugzilla token/key params, 2.5 Login — `/rest/login` does not exist, 2. Cross-cutting shape deltas (the expensive ones)

### Community 160 - "scheduler.ts"
Cohesion: 0.17
Nodes (20): Session, getPreferencesForUsers(), buildWhineMail(), claimTick(), MAIL_COLUMNS, nagStaleAssignees(), periodSlot(), releaseTick() (+12 more)

### Community 161 - "server/tsconfig.json"
Cohesion: 0.50
Nodes (3): extends, include, ../../tsconfig.base.json

### Community 164 - "M7 Notifications Brief"
Cohesion: 0.50
Nodes (3): Bugmail Composer, Email Preferences, M7 Notifications Brief

### Community 165 - "M4 — Search, lists and reports"
Cohesion: 0.40
Nodes (5): M4 — Search, lists and reports, Wave 19 (depends on 63), Wave 20 (depends on 64–71), Wave 21 (depends on 72–75), Wave 22 (depends on 76–81)

### Community 166 - "shared/tsconfig.json"
Cohesion: 0.50
Nodes (3): extends, include, ../../tsconfig.base.json

### Community 176 - "schemas/comment.ts"
Cohesion: 0.40
Nodes (3): EditCommentInput, ListCommentsQuery, listCommentsQuerySchema

### Community 177 - "columns.test.ts"
Cohesion: 0.60
Nodes (3): COLUMNS, DEFAULT_COLUMNS, SORTABLE_COLUMNS

### Community 178 - "enabled.test.ts"
Cohesion: 0.50
Nodes (3): ENV_KEYS, load(), saved

### Community 179 - "booleanChart.properties.test.ts"
Cohesion: 0.40
Nodes (4): chart, condition, field, operator

## Knowledge Gaps
- **52 isolated node(s):** `RFC-6238`, `RFC-4180`, `RFC-4180`, `RFC-4180`, `../../tsconfig.base.json` (+47 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 1361 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **17 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `prisma` connect `src/db.ts` to `seeAlsoUpdate.test-int.ts`, `createUser`, `infra/params.ts`, `bugRepository.ts`, `rest.ts`, `errors.ts`, `requireAuth`, `ref_vitest`, `migration20-parity-fields.test-int.ts`, `ConflictError`, `ValidationError`, `run.ts`, `permissionRepository.ts`, `authRepository.ts`, `repairs.ts`, `attachmentSecurity.test-int.ts`, `compat.ts`, `bugGroupVisibilityHardening.test-int.ts`, `importWriters.ts`, `createApiKeyFor`, `run.ts`, `ValidationError`, `importRun.ts`, `customFieldSearch.test-int.ts`, `scheduler.ts`, `mfaLockEnforcement.test-int.ts`, `flagRepository.ts`, `mfaRepository.ts`, `ldap.ts`, `timeTracking.test-int.ts`, `mailQueueRetention.ts`, `requireAdmin`, `bugmail.ts`, `usersAdmin.ts`, `radius.ts`, `dependencyRepository.ts`, `systemParameterRepository.ts`, `mfaPersistence.test-int.ts`, `services.test-int.ts`, `startMysqlOnceForWorker`, `mfaPolicy.test-int.ts`, `createTaxonomy`, `recoveryCounter.test-int.ts`, `NotFoundError`, `bugExportRepository.ts`, `seeAlsoRepository.ts`, `workflowRepository.ts`, `transport.ts`, `flagTypeAdmin.test-int.ts`, `siteParams.ts`, `services.test-int.ts`, `customFieldRoutes.test-int.ts`, `recoveryAfterFailures.test-int.ts`, `depTree.test-int.ts`, `fidelity.test-int.ts`?**
  _High betweenness centrality (0.079) - this node is a cross-community bridge._
- **Are the 11 inferred relationships involving `insertBug()` (e.g. with `makeBug()` and `makeBug()`) actually correct?**
  _`insertBug()` has 11 INFERRED edges - model-reasoned connections that need verification._
- **What connects `RFC-6238`, `RFC-4180`, `RFC-4180` to the rest of the system?**
  _52 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `createUser` be split into smaller, more focused modules?**
  _Cohesion score 0.058678611422172455 - nodes in this community are weakly interconnected._
- **Why does `canSeeBug()` connect `canSeeBug` to `permissions/index.ts`, `ProductGroupControlRecord`, `run.ts`, `permissionRepository.ts`, `M1–M8 task index (from `docs/plans/pv3-019-parallel-plan.md`)`, `bugVisibility.test.ts`?**
  _High betweenness centrality (0.039) - this node is a cross-community bridge._
- **Should `rest.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.0525879917184265 - nodes in this community are weakly interconnected._
- **Why does `Typezilla Parallel Plan — Full Bugzilla 5.2 Parity (pv3)` connect `Typezilla Parallel Plan — Full Bugzilla 5.2 Parity (pv3)` to `M4 — Search, lists and reports`, `Typezilla Parallel Plan — Full Bugzilla 5.2 Parity (pv3)`, `Typezilla Parallel Plan — Full Bugzilla 5.2 Parity (pv3)`, `Typezilla Parallel Plan — Full Bugzilla 5.2 Parity (pv3)`, `canSeeBug`?**
  _High betweenness centrality (0.028) - this node is a cross-community bridge._