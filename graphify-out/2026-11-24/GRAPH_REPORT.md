# Graph Report - typezilla  (2026-11-24)

## Corpus Check
- 684 files · ~443,971 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 12 file(s) not represented in the graph (top: (none) 6, .example 2, .toml 1)

## Summary
- 3784 nodes · 11394 edges · 161 communities (147 shown, 14 thin omitted)
- Extraction: 97% EXTRACTED · 3% INFERRED · 0% AMBIGUOUS · INFERRED: 289 edges (avg confidence: 0.9)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `58fdbb62`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- permissions/index.ts
- createUser
- rest.ts
- createUser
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
- web/package.json
- ref_mysql2
- api.ts
- bugRepository.ts
- ReportBuilder
- authRepository.ts
- server.ts
- repairs.ts
- bugs.ts
- restRoutes
- bugGroupsDerivedRead.test-int.ts
- importWriters.ts
- ValidationError
- run.ts
- workflow.ts
- importRun.ts
- ForbiddenError
- seeAlsoUpdate.test-int.ts
- mysql
- Typezilla Parallel Plan — Full Bugzilla Parity (pv2)
- next
- ref_node_fs
- attachmentTools.ts
- dependencies
- mfaRepository.ts
- bugs/[id]/page.tsx
- mysqlReader.ts
- ldapClient.ts
- bugTokens.ts
- writers/taxonomy.ts
- runImport
- src/index.ts
- ldapClient.test.ts
- m1Attachments.test.ts
- bugmail.ts
- params/registry.ts
- product.ts
- accountRecovery.test-int.ts
- radius.ts
- bz52.web
- Typezilla Rebuild Plan
- bugParityUpdate.test-int.ts
- dependencyRepository.ts
- workflow.ts
- auth/index.ts
- authSecurityHardening.test-int.ts
- foldEmail
- activity.test.ts
- replay.contract.test-int.ts
- mfaPersistence.test-int.ts
- compileChart
- Bugzilla 5.2 Parameter Inventory (Reference Only)
- shadowDb.ts
- mfaPolicy.test-int.ts
- createTaxonomy
- recoveryCounter.test-int.ts
- package.json
- shared/package.json
- flagRepository.ts
- attachmentTools.ts
- steps
- schemas/customFields.ts
- mfa.test-int.ts
- api.ts
- quicksearch.ts
- bugExportRepository.ts
- Typezilla Status
- pv2-018 Task 8 — Extension / REST compatibility recon
- Typezilla Parallel Plan — Full Bugzilla 5.2 Parity (pv3)
- authRepository.ts
- booleanChart.ts
- seeAlsoRepository.ts
- search/report.ts
- workflowRepository.ts
- MysqlSourceReader
- M6 Search and Bug Lists Brief
- ldapFilter.ts
- releaseCheck.ts
- siteParams.ts
- services.test-int.ts
- Bugzilla 5.2 WebService Method Inventory (M0 task 1c)
- flagTypeAdmin.test-int.ts
- M9 Implementation Brief — Web UI
- scheduler.ts
- M2 Importer Implementation Brief
- impersonation.test.ts
- ProductGroupControlRecord
- coreAuth.test-int.ts
- exports
- xmlReader.ts
- openapi.test-int.ts
- csv.properties.test.ts
- devDependencies
- migration26-impersonation.test-int.ts
- reports/page.tsx
- compilerOptions
- markdown.ts
- migration27-user-role-stop.test-int.ts
- depTree.test-int.ts
- nav/registry.ts
- M1–M8 task index (from `docs/plans/pv3-019-parallel-plan.md`)
- compilerOptions
- buildCustomFieldsSchema.test.ts
- bugzilla-5.2-matrix.md
- bugVisibility.test.ts
- Typezilla
- scheduler.ts
- fidelity.test-int.ts
- booleanChart.properties.test.ts
- adminUsers.test.ts
- FlagType
- bugmail.ts
- bugmail.ts
- Typezilla Status
- Custom Field EAV Storage
- Typezilla Parallel Plan — Full Bugzilla 5.2 Parity (pv3)
- Typezilla Parallel Plan — Full Bugzilla 5.2 Parity (pv3)
- Typezilla Parallel Plan — Full Bugzilla 5.2 Parity (pv3)
- M0-M1 Implementation Plan
- install.sh
- allowBuilds
- API contract harness (Bugzilla 5.2 parity)
- migration31-auth-provider.test-int.ts
- timeTracking.test-int.ts
- M1 — Security and data model
- Typezilla Parallel Plan — Full Bugzilla 5.2 Parity (pv3)
- scripts
- Importer fidelity harness (M0 task 3)
- whines.ts
- Bugzilla 5.2 Parity Matrix — Index
- scheduler.ts
- server/tsconfig.json
- BugVote Model
- voteSearch.test-int.ts
- M7 Notifications Brief
- shared/tsconfig.json
- feature.ts
- AGENTS.md
- noDefaultExport.ts
- Breaking Next.js Changes Warning
- noItems.ts
- Agent Model Pins
- Test Gate Commands
- infra/params.ts

## God Nodes (most connected - your core abstractions)
1. `prisma` - 192 edges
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
- `3.1 Deltas that are *bugs waiting to happen* (not just shape)` --references--> `updateBug()`  [INFERRED]
  docs/plans/pv2-018-extension-compat-recon.md → apps/server/src/repositories/bugRepository.ts
- `Corrections made during orchestrator verification` --references--> `BugStatus`  [INFERRED]
  docs/plans/pv3-019-execution.md → packages/shared/src/workflow/index.ts
- `Remaining review follow-ups` --references--> `BugChildTable`  [INFERRED]
  docs/plans/pv3-019-execution.md → apps/server/src/sanity/queries.ts
- `Remaining review follow-ups` --references--> `BugIdColumn`  [INFERRED]
  docs/plans/pv3-019-execution.md → apps/server/src/sanity/queries.ts
- `Recon already done (paste into task prompts where noted)` --references--> `Session`  [INFERRED]
  docs/plans/pv2-018-parallel-plan.md → apps/server/src/auth/paramAuth.ts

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

## Communities (161 total, 14 thin omitted)

### Community 0 - "permissions/index.ts"
Cohesion: 0.15
Nodes (15): BugVisibilityContext, canConfirmBug(), canEditBug(), canEnterBug(), canSeeComment(), ControlFlag, Controls, GroupIds (+7 more)

### Community 1 - "createUser"
Cohesion: 0.05
Nodes (60): createAttachment(), setSystemParameter(), addToGroup(), createGroupRow(), setControl(), Taxonomy, decoyFixture(), file() (+52 more)

### Community 2 - "rest.ts"
Cohesion: 0.05
Nodes (47): getPreferences(), listFieldValues(), addCommentBody, createWhineBody, csvExportQuery, id, idOrAliasParams, idParams (+39 more)

### Community 3 - "createUser"
Cohesion: 0.04
Nodes (35): FIXTURES_DIR, SeedContext, SEEDS, seedUser(), createApiKeyFor(), createUser(), authed(), authHeaders() (+27 more)

### Community 4 - "ref_vitest"
Cohesion: 0.08
Nodes (32): buildApp(), firstHeader(), loggerConfig(), normalize(), resolveClientIp(), createSessionFor(), loginAs(), attachmentFixture() (+24 more)

### Community 5 - "errors.ts"
Cohesion: 0.13
Nodes (15): WatchError, BugPatch, addWatch(), getWatchers(), getWatching(), removeWatch(), massIds, massPatchSchema (+7 more)

### Community 6 - "requireAuth"
Cohesion: 0.06
Nodes (52): ActorContext, runWithActor(), storage, fastify, FastifyRequest, requireAuth(), deleteBug(), getSetting() (+44 more)

### Community 7 - "firstParam"
Cohesion: 0.10
Nodes (53): ActivatePage(), Classification, ClassificationsPage(), CustomFieldsPage(), Named, FlagTypesPage(), Keyword, KeywordsPage() (+45 more)

### Community 8 - "actions.ts"
Cohesion: 0.10
Nodes (61): addCcAction(), addCommentAction(), addDependencyAction(), adminCrud(), adoptSessionCookie(), controlField(), createBugAction(), createClassificationAction() (+53 more)

### Community 9 - "src/db.ts"
Cohesion: 0.05
Nodes (49): adapter, CORE_GROUPS, ensureCoreGroups(), primary, prisma, runSeed(), clearSentMails(), getSentMails() (+41 more)

### Community 10 - "ConflictError"
Cohesion: 0.07
Nodes (71): ConflictError, NotFoundError, mapAliasConflict(), createClassification(), deleteClassification(), listClassifications(), updateClassification(), assertComponent() (+63 more)

### Community 11 - "ValidationError"
Cohesion: 0.08
Nodes (43): ValidationError, assertAttachmentSize(), addCustomFieldOption(), afterValue(), assertField(), assertProductsExist(), assertVisibilityControl(), beforeValue() (+35 more)

### Community 12 - "e2e/helpers.ts"
Cohesion: 0.10
Nodes (11): ADMIN, API, loginAs(), PASSWORD, USER, bugIds, createdBugs, bugIds (+3 more)

### Community 13 - "writers/customFields.ts"
Cohesion: 0.12
Nodes (20): CustomFieldType, inferType(), isBoolean(), isDate(), mapFieldType(), MappedFieldType, MergedOption, mergeOptions() (+12 more)

### Community 14 - "xml.ts"
Cohesion: 0.10
Nodes (32): ATTACHMENT_CONTAINERS, ATTACHMENT_SCALARS, AttachmentRow, BUG_CONTAINERS, BUG_SCALARS, BugRow, buildTree(), CcRow (+24 more)

### Community 15 - "web/package.json"
Cohesion: 0.12
Nodes (20): @typezilla/shared@workspace:*, devDependencies, mysql2@^3.24.6, @playwright/test@^1.64.1, @types/node@^26.6.5, @types/react@^19.3.0, @types/react-dom@^19.3.0, typescript@^5.9.3 (+12 more)

### Community 16 - "ref_mysql2"
Cohesion: 0.06
Nodes (42): FIXTURE_DIR, fixtureDbName(), loadBugzillaFixture(), scratchDbName(), startMysqlOnceForWorker(), BRIEF_TABLES, Fixture, load() (+34 more)

### Community 17 - "api.ts"
Cohesion: 0.12
Nodes (22): CustomFieldInputs(), EDITABLE_RESOLUTIONS, EditBug, EditForm(), EditProductOption, BugTimes, TimeTrackingFields(), BugForm() (+14 more)

### Community 18 - "bugRepository.ts"
Cohesion: 0.03
Nodes (91): InvalidReferenceError, MidairCollisionError, WorkflowError, runBugAfterUpdateHooks(), runMailBeforeSendHooks(), errorEnvelope(), HttpError, registerErrorEnvelope() (+83 more)

### Community 19 - "ReportBuilder"
Cohesion: 0.05
Nodes (24): EntityCounts, ImportReport, ImportWarning, ReportBuilder, harness(), loadValuesTransform(), loadValuesWriter(), statusRows (+16 more)

### Community 20 - "authRepository.ts"
Cohesion: 0.11
Nodes (41): applyRegistrationPolicy(), Complexity, COMPLEXITY_RULES, configuredComplexity(), loginPasswordNeedsChange(), parseRegexpParam(), sessionCookieSettings(), headerName() (+33 more)

### Community 21 - "server.ts"
Cohesion: 0.15
Nodes (9): SEED_PASSWORD, StartOptions, startServer(), startMysqlOnce(), Running, flushMailQueue, Running, API_PORT (+1 more)

### Community 22 - "repairs.ts"
Cohesion: 0.09
Nodes (32): claimable(), createEnvTransport(), deliver(), flushMailQueue(), getTransport(), isOn(), readParam(), send() (+24 more)

### Community 23 - "bugs.ts"
Cohesion: 0.08
Nodes (29): ACTIVITY_FIELD_NAMES, ActivityLookups, ActivityRow, EMAIL_FIELDS, mapActivity(), BugRow, attachIdFromExtraData(), CommentRow (+21 more)

### Community 24 - "restRoutes"
Cohesion: 0.06
Nodes (87): recordActivity(), assertAttachmentVisible(), authorizeAttachmentEdit(), deleteAttachment(), FIELD_NAMES, getAttachment(), isAdminMember(), listAttachments() (+79 more)

### Community 25 - "bugGroupsDerivedRead.test-int.ts"
Cohesion: 0.06
Nodes (26): createSavedSearch(), createWhine(), assignBugToGroup(), createBugGroupRow(), restrictedPairFixture(), seedDueWhineOn(), authed(), cleanupProductIds (+18 more)

### Community 26 - "importWriters.ts"
Cohesion: 0.13
Nodes (28): bugBatch(), Ctx, fetchFixtureBlob(), FIXTURE_BLOBS, importAttachments(), importBugs(), importTaxonomy(), importThroughBugs() (+20 more)

### Community 27 - "ValidationError"
Cohesion: 0.10
Nodes (20): AuthProvider, LDAP_PARAMS, ldapOverrides(), RADIUS_PARAMS, Session, withVerifyClasses(), LdapAuthProvider, localAuthProvider (+12 more)

### Community 28 - "run.ts"
Cohesion: 0.07
Nodes (33): CliDeps, errorText(), issueLines(), Out, printReport(), runCli(), Source, ImportOptions (+25 more)

### Community 29 - "workflow.ts"
Cohesion: 0.07
Nodes (25): BugLookups, mapBug(), mapBugTime(), Condition, FIELDS, IGNORED, MappedSeeAlso, mapSeeAlso() (+17 more)

### Community 30 - "importRun.ts"
Cohesion: 0.07
Nodes (31): failingSource(), fakeSource(), FakeSourceOptions, fullColumns(), Row, SchemaColumn, fixtureSql(), FROZEN (+23 more)

### Community 31 - "ForbiddenError"
Cohesion: 0.08
Nodes (43): ForbiddenError, BugListQuery, clauseToCondition(), compileBugWhere(), listBugs(), ListBugsOptions, orderByInput(), CustomFieldView (+35 more)

### Community 32 - "seeAlsoUpdate.test-int.ts"
Cohesion: 0.08
Nodes (25): TestUser, base32Decode(), codeFor(), enrollAndActivate(), lockOutViaWrongTotp(), passwordLoginForMfa(), post(), STEP (+17 more)

### Community 33 - "mysql"
Cohesion: 0.05
Nodes (37): context, dockerfile, mailpit, mysql, DATABASE_URL, HOST, MYSQL_DATABASE, MYSQL_PASSWORD (+29 more)

### Community 34 - "Typezilla Parallel Plan — Full Bugzilla Parity (pv2)"
Cohesion: 0.50
Nodes (3): Context for the executing session, Execution notes for the orchestrating session, Typezilla Parallel Plan — Full Bugzilla Parity (pv2)

### Community 35 - "next"
Cohesion: 0.11
Nodes (11): config, BugTreePage(), DependencyTree, TreeBranch(), TreeNode, TreeControls(), GET(), fetchMock (+3 more)

### Community 36 - "ref_node_fs"
Cohesion: 0.05
Nodes (33): FeatureRouteModule, featureRoutes(), loadFeatureRouteModules(), fixtureDir, readme, FIXTURE_README, README, findForbiddenImports() (+25 more)

### Community 37 - "attachmentTools.ts"
Cohesion: 0.09
Nodes (25): byteLength(), diffPostImages(), displayPath(), escapeHtml(), fileKey(), FileState, hunkHeader(), InterdiffOptions (+17 more)

### Community 38 - "dependencies"
Cohesion: 0.08
Nodes (33): dependencies, bcrypt@^6.0.0, fastify@^5.12.7, @fastify/cookie@^11.1.3, @fastify/multipart@^10.1.5, @fastify/rate-limit@^11.2.1, @fastify/swagger@^9.9.2, @fastify/swagger-ui@^6.1.2 (+25 more)

### Community 39 - "mfaRepository.ts"
Cohesion: 0.12
Nodes (36): base32Decode(), base32Encode(), generateTotpSecret(), otpauthUrl(), totpAt(), RFC-6238, verifyTotp(), verifyTotpStep() (+28 more)

### Community 40 - "bugs/[id]/page.tsx"
Cohesion: 0.08
Nodes (26): dependencies, next@^16.4.6, react@^19.3.1, react-dom@^19.3.1, Comment(), CommentBody(), CommentData, Activity (+18 more)

### Community 41 - "mysqlReader.ts"
Cohesion: 0.18
Nodes (10): SourceCharset, OPTIONAL_SOURCE_COLUMNS, OPTIONAL_SOURCE_TABLES, SELECT_ALTERNATES, SOURCE_COLUMNS, SOURCE_KEYS, decodeText(), SourceCharset (+2 more)

### Community 42 - "ldapClient.ts"
Cohesion: 0.09
Nodes (32): bind(), boundConnections, cacheKey(), Connection, encodeLength(), enumerated(), integer(), ldapMessage() (+24 more)

### Community 43 - "bugTokens.ts"
Cohesion: 0.18
Nodes (20): assertTokenSecretConfigured(), canonicalIds(), decode(), encode(), expiresAt(), issueMassToken(), issueUpdateToken(), resolveTokenSecret() (+12 more)

### Community 44 - "writers/taxonomy.ts"
Cohesion: 0.20
Nodes (11): mapControlValue(), diffVisibility(), GroupControlRow, mapGroupControl(), ClassificationRow, mapClassification(), Named, TaxonomyInput (+3 more)

### Community 45 - "runImport"
Cohesion: 0.09
Nodes (37): ImportStageError, runImport(), mapGroupInheritance(), convertSavedSearch(), NamedQueryRow, MappedFieldValue, mapStatusWorkflow(), mapValueListRow() (+29 more)

### Community 46 - "src/index.ts"
Cohesion: 0.05
Nodes (32): BugRow, MassChangeTable(), PRIORITIES, BUG_SORTS, BugListPage(), toInt(), Catalog, catalog (+24 more)

### Community 47 - "ldapClient.test.ts"
Cohesion: 0.33
Nodes (12): encodeLength(), enumerated(), ldapMessage(), ldapResult(), octetString(), parseChildren(), parseTlv(), SearchEvent (+4 more)

### Community 48 - "m1Attachments.test.ts"
Cohesion: 0.23
Nodes (7): AttachmentRow, mapAttachment(), AttachmentInput, writeAttachment(), lookups, lookups, row

### Community 49 - "bugmail.ts"
Cohesion: 0.10
Nodes (17): bugAfterUpdate, BugAfterUpdateContext, bugBeforeUpdate, BugBeforeUpdateContext, HookHandler, hooks, HookUnregister, HookVetoError (+9 more)

### Community 50 - "params/registry.ts"
Cohesion: 0.17
Nodes (10): PARAM_NAMES, PARAM_PANELS, PARAMS, ParamSpec, ParamType, SELECT_CHOICES, ValidatedParam, EXPECTED (+2 more)

### Community 51 - "product.ts"
Cohesion: 0.27
Nodes (7): createProductSchema, GROUP_CONTROLS, groupControlSchema, productGroupControlSchema, votePolicySchema, BugVoteCount, castVoteSchema

### Community 52 - "accountRecovery.test-int.ts"
Cohesion: 0.36
Nodes (7): changeEmail(), failLogins(), login(), loginAsAdmin(), mailTo(), post(), T0

### Community 53 - "radius.ts"
Cohesion: 0.14
Nodes (21): INVALID_CREDENTIALS, isLocalAccount(), signInDirectoryAccount(), authenticateRadius(), loginInput, RadiusConfig, attribute(), hidePassword() (+13 more)

### Community 54 - "bz52.web"
Cohesion: 0.09
Nodes (22): context, dockerfile, build, environment, image, tmpfs, volumes, build (+14 more)

### Community 55 - "Typezilla Rebuild Plan"
Cohesion: 0.09
Nodes (18): Permission Engine Design, Typezilla Rebuild Plan, Monorepo Layout, Test Strategy, Bug Workflow State Machine, M2 Identity and Sessions Brief, Permission Property Invariants, M3 Permission Engine Brief (+10 more)

### Community 56 - "bugParityUpdate.test-int.ts"
Cohesion: 0.16
Nodes (6): listActivity(), setup(), setupOutsider(), authed(), keywordActivity(), makeBug()

### Community 57 - "dependencyRepository.ts"
Cohesion: 0.07
Nodes (49): CodedHttpError, resolveUser(), resolveApiKeyUser(), applyCreateDependencies(), buildDirectionTree(), deepestLevel(), DependencyTree, DependencyTreeNode (+41 more)

### Community 58 - "workflow.ts"
Cohesion: 0.23
Nodes (10): CONTROL_VALUES, flattenGroups(), GroupGroupRow, GroupRow, mapGroup(), mapGroupName(), UserGroupRow, ProfileRow (+2 more)

### Community 59 - "auth/index.ts"
Cohesion: 0.19
Nodes (8): fastify, FastifyInstance, getAuthProvider(), ldapEnvConfig(), parseRoleMap(), ENV_VARS, LDAP_ENV, previousLdapEnv

### Community 60 - "authSecurityHardening.test-int.ts"
Cohesion: 0.24
Nodes (9): base32Decode(), codeFor(), enrollAndActivate(), passwordLoginForMfa(), post(), STEP, T0, totpAt() (+1 more)

### Community 61 - "foldEmail"
Cohesion: 0.12
Nodes (18): FlagRow, FlagTargetRow, FlagTypeRow, mapFlag(), mapFlagTarget(), mapFlagType(), FlagsInput, FlagTargetsInput (+10 more)

### Community 62 - "activity.test.ts"
Cohesion: 0.16
Nodes (7): fields, lookups, row, users, collectWarnings(), Warning, lookups

### Community 63 - "replay.contract.test-int.ts"
Cohesion: 0.17
Nodes (14): ContractCase, ContractFixture, loadFixtures(), normalizeVolatile(), typezillaPath(), VOLATILE, VOLATILE_KEYS, ADMIN (+6 more)

### Community 64 - "mfaPersistence.test-int.ts"
Cohesion: 0.24
Nodes (9): base32Decode(), codeFor(), enrollAndActivate(), passwordLoginForMfa(), post(), STEP, T0, totpAt() (+1 more)

### Community 65 - "compileChart"
Cohesion: 0.15
Nodes (12): booleanChartSchema, CHART_FIELDS, compileChart(), OPERATORS, one(), single(), one(), single() (+4 more)

### Community 66 - "Bugzilla 5.2 Parameter Inventory (Reference Only)"
Cohesion: 0.11
Nodes (19): Bugzilla 5.2 Parameter Inventory (Reference Only), Counts, Panel: Admin (`Bugzilla/Config/Admin.pm`, sortkey 200) — 4 parameters, Panel: Advanced (`Bugzilla/Config/Advanced.pm`, sortkey 1700) — 4 parameters, Panel: Attachment (`Bugzilla/Config/Attachment.pm`, sortkey 400) — 5 parameters, Panel: Auth (`Bugzilla/Config/Auth.pm`, sortkey 300) — 14 parameters, Panel: BugChange (`Bugzilla/Config/BugChange.pm`, sortkey 500) — 7 parameters, Panel: BugFields (`Bugzilla/Config/BugFields.pm`, sortkey 600) — 10 parameters (+11 more)

### Community 67 - "shadowDb.ts"
Cohesion: 0.22
Nodes (10): getDatabaseUrl(), registerInfraEffects(), clients, closeShadowClients(), runWithShadow(), SHADOW_MODELS, shadowClientFor(), ShadowConfig (+2 more)

### Community 68 - "mfaPolicy.test-int.ts"
Cohesion: 0.23
Nodes (11): base32Decode(), codeFor(), createAdmin(), enrollAndActivate(), post(), put(), requireMfa(), STEP (+3 more)

### Community 69 - "createTaxonomy"
Cohesion: 0.05
Nodes (50): createComponent(), createProduct(), createTaxonomy(), insertBug(), makeBugs(), setup(), authorOwnsAttachment(), editorAuthoredAttachmentOnOthersBug() (+42 more)

### Community 70 - "recoveryCounter.test-int.ts"
Cohesion: 0.24
Nodes (9): base32Decode(), codeFor(), enrollAndActivate(), passwordLoginForMfa(), post(), STEP, T0, totpAt() (+1 more)

### Community 71 - "package.json"
Cohesion: 0.12
Nodes (17): devDependencies, typescript@^5.9.3, vitest@^5.0.5, typescript, vitest, name, packageManager, private (+9 more)

### Community 72 - "shared/package.json"
Cohesion: 0.19
Nodes (13): dependencies, zod@^4.6.7, devDependencies, fast-check@^4.10.2, @types/node@^26.6.6, typescript@^5.9.3, @types/node, typescript (+5 more)

### Community 73 - "flagRepository.ts"
Cohesion: 0.08
Nodes (33): currentActor(), ActivityChange, activityEntry(), activityValue(), addFlagExclusion(), addFlagInclusion(), addTarget(), assertApplies() (+25 more)

### Community 74 - "attachmentTools.ts"
Cohesion: 0.22
Nodes (13): AttachmentBaseConfig, AttachmentBaseRequest, buildAppBaseRedirect(), buildAttachmentBaseRedirect(), DEFAULT_PORTS, isAttachmentBaseHost(), sameHost(), splitHost() (+5 more)

### Community 75 - "steps"
Cohesion: 0.15
Nodes (16): runs-on, steps, jobs, e2e, test, name, on, pull_request (+8 more)

### Community 76 - "schemas/customFields.ts"
Cohesion: 0.13
Nodes (14): CUSTOM_FIELD_TYPES, CustomFieldInput, customFieldNameSchema, CustomFieldOptionInput, customFieldOptionInputSchema, CustomFieldType, customFieldTypeSchema, fieldValueSchema() (+6 more)

### Community 77 - "mfa.test-int.ts"
Cohesion: 0.27
Nodes (9): base32Decode(), codeFor(), enrollAndActivate(), passwordLoginForMfa(), post(), STEP, T0, totpAt() (+1 more)

### Community 78 - "api.ts"
Cohesion: 0.16
Nodes (15): GET(), GET(), ImpersonationBanner(), metadata, RootLayout(), ProfilePage(), POST(), POST() (+7 more)

### Community 79 - "quicksearch.ts"
Cohesion: 0.21
Nodes (8): ChartField, COLUMNS, DEFAULT_COLUMNS, SORTABLE_COLUMNS, FIELDS, isField(), parseQuickSearch(), SearchClause

### Community 80 - "bugExportRepository.ts"
Cohesion: 0.16
Nodes (18): fastify-type-provider-zod@^7.0.0, ActivityRow, AttachmentRow, CommentRow, findBug(), isInsider(), loadBugExport(), exportParams (+10 more)

### Community 81 - "Typezilla Status"
Cohesion: 0.17
Nodes (11): M1 Parity Fields and Audit Completeness, M2 Bugzilla 5 Importer, M4 Reports and Whining, M5 Voting, Post-v1 Implementation Plan, M4 Outcome Notes, M4 Reports and Whining Brief, M5 Review Follow-ups (+3 more)

### Community 82 - "pv2-018 Task 8 — Extension / REST compatibility recon"
Cohesion: 0.13
Nodes (14): 1.2 `/rest/*` in `apps/server/src/routes/products.ts`, 1.3 Non-`/rest` in `apps/server/src/routes/auth.ts`, 1. Current HTTP surface (authoritative line numbers), 2.1 Error envelope — incompatible code space, 2.2 List envelope — `{data,total,limit,offset}` vs `{bugs:[...]}`, 2.3 Field naming — camelCase vs Bugzilla snake_case, 2.5 Login — `/rest/login` does not exist, 2. Cross-cutting shape deltas (the expensive ones) (+6 more)

### Community 83 - "Typezilla Parallel Plan — Full Bugzilla 5.2 Parity (pv3)"
Cohesion: 0.11
Nodes (18): M0 — Specification and harnesses, M4 — Search, lists and reports, M7 — Importer and XML completeness, M8 — Final checks, Risks and mitigations, Rules for every subagent prompt, Scope and acceptance criteria, Typezilla Parallel Plan — Full Bugzilla 5.2 Parity (pv3) (+10 more)

### Community 84 - "authRepository.ts"
Cohesion: 0.17
Nodes (13): activateSchema, createApiKeySchema, emailChangeSchema, forgotPasswordSchema, LoginInput, loginSchema, passwordPolicy(), RegisterInput (+5 more)

### Community 85 - "booleanChart.ts"
Cohesion: 0.17
Nodes (15): BooleanChartGroup, BugWhere, compileCondition(), compileCustomCondition(), Condition, conditionSchema, customEqualsLeaf(), customRangeLeaf() (+7 more)

### Community 86 - "seeAlsoRepository.ts"
Cohesion: 0.09
Nodes (41): addSeeAlsoUrl(), applyCreateSeeAlso(), assertCanEditAll(), BugLock, canEditLocalBug(), isAppError(), listInTx(), listSeeAlso() (+33 more)

### Community 87 - "search/report.ts"
Cohesion: 0.29
Nodes (7): FieldDef, GROUP_BY_FIELDS, GROUPABLE_CUSTOM_TYPES, groupRows(), ReportGroup, validateGroupBy(), defs

### Community 88 - "workflowRepository.ts"
Cohesion: 0.06
Nodes (40): toApiBug(), invalidateParameterCache(), assertNoStrandedBugs(), findTransition(), getWorkflowDefinition(), pairKey(), saveWorkflowDefinition(), WorkflowDb (+32 more)

### Community 89 - "MysqlSourceReader"
Cohesion: 0.19
Nodes (6): isCfName(), MysqlSourceReader, q(), SchemaInfo, runFixtureImport(), readSource()

### Community 90 - "M6 Search and Bug Lists Brief"
Cohesion: 0.15
Nodes (9): Whine Scheduler, Boolean Chart Query Builder, CSV Export Function, Quicksearch Parser, Saved Searches, M6 Search and Bug Lists Brief, CSV Export, Grouped-Count Reports (+1 more)

### Community 91 - "ldapFilter.ts"
Cohesion: 0.28
Nodes (7): LdapFilter, matchesFilter(), parseLdapFilter(), parseOne(), unescapeValue(), values(), RFC-4515

### Community 92 - "releaseCheck.ts"
Cohesion: 0.29
Nodes (9): CacheConfig, cacheGet(), cacheKey(), cacheSet(), exchange(), pickServer(), fetchText(), lastAttempt (+1 more)

### Community 93 - "siteParams.ts"
Cohesion: 0.21
Nodes (12): DISPLAY_PARAMS, escapeHtml(), fastify, FastifyRequest, isAdmin(), maskEmails(), pathOf(), PUBLIC_PREFIXES (+4 more)

### Community 94 - "services.test-int.ts"
Cohesion: 0.07
Nodes (24): mysql-memory-server@^1.17.0, bootStandalone(), bootWorkerDb(), defaultDeps, MySQLDB, resolveWorkerId(), schemaNameForWorker(), schemaNameFromUrl() (+16 more)

### Community 95 - "Bugzilla 5.2 WebService Method Inventory (M0 task 1c)"
Cohesion: 0.15
Nodes (13): Bugzilla 5.2 WebService Method Inventory (M0 task 1c), Bugzilla::WebService::Bug, Bugzilla::WebService::BugUserLastVisit, Bugzilla::WebService::Bugzilla, Bugzilla::WebService::Classification, Bugzilla::WebService::Component, Bugzilla::WebService::FlagType, Bugzilla::WebService::Group (+5 more)

### Community 96 - "flagTypeAdmin.test-int.ts"
Cohesion: 0.28
Nodes (5): createVersion(), anyVersion(), authed(), makeGroupedType(), makeType()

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
Cohesion: 0.32
Nodes (4): ProductGroupControlRecord, Ctx, ctx(), reporterAndCc()

### Community 102 - "coreAuth.test-int.ts"
Cohesion: 0.33
Nodes (5): makeAdmin(), makeBug(), multipart(), PARAMS, upload()

### Community 103 - "exports"
Cohesion: 0.17
Nodes (12): exports, ./i18n, ./import/xml, ./params, ./patch, ./permissions, ./permissions/bugVisibility, ./search (+4 more)

### Community 104 - "xmlReader.ts"
Cohesion: 0.17
Nodes (8): defaultSource(), XmlSourceReader, DEFAULT_KEYWORD_IDS, DependencyRow, parseBugzillaXml(), parseBugzillaXmlByBug(), ParsedBug, parse()

### Community 105 - "openapi.test-int.ts"
Cohesion: 0.33
Nodes (4): @apidevtools/swagger-parser@^13.1.0, collectEnumValues(), EXPECTED, @apidevtools/swagger-parser

### Community 106 - "csv.properties.test.ts"
Cohesion: 0.23
Nodes (6): bugsToCSV(), cell(), RFC-4180, cell, RFC-4180, RFC-4180

### Community 107 - "devDependencies"
Cohesion: 0.22
Nodes (9): devDependencies, @types/bcrypt@^6.0.0, @types/nodemailer@^8.0.2, typescript@^5.9.3, vitest@^5.0.5, typescript, vitest, @types/bcrypt (+1 more)

### Community 108 - "migration26-impersonation.test-int.ts"
Cohesion: 0.50
Nodes (4): dirs(), migrateAll(), MIGRATIONS_DIR, SCRATCH_DB

### Community 109 - "reports/page.tsx"
Cohesion: 0.27
Nodes (7): GROUP_BY_FIELDS, Report, ReportGroup, SavedSearch, TimeReport, TimeReportGroup, barWidth()

### Community 110 - "compilerOptions"
Cohesion: 0.18
Nodes (10): compilerOptions, allowJs, incremental, jsx, moduleResolution, plugins, exclude, extends (+2 more)

### Community 111 - "markdown.ts"
Cohesion: 0.31
Nodes (10): codeToken(), escapeHtml(), isBlockStart(), renderBlocks(), renderCommentMarkdown(), renderInline(), renderLinks(), stripDangerousMarkup() (+2 more)

### Community 112 - "migration27-user-role-stop.test-int.ts"
Cohesion: 0.50
Nodes (4): dirs(), migrateAll(), MIGRATIONS_DIR, SCRATCH_DB

### Community 113 - "depTree.test-int.ts"
Cohesion: 0.36
Nodes (7): configureDot(), link(), makeBugs(), makeFakeDot(), restrictedDependencyFixture(), threeLevelChain(), twoDeepChain()

### Community 117 - "nav/registry.ts"
Cohesion: 0.36
Nodes (6): navItems, loadNavItems(), NavItemModule, navItemsFor(), NavAudience, NavItem

### Community 118 - "M1–M8 task index (from `docs/plans/pv3-019-parallel-plan.md`)"
Cohesion: 0.20
Nodes (10): M0 — Specification and harnesses (tasks 1–7), M1–M8 task index (from `docs/plans/pv3-019-parallel-plan.md`), M1 — Security and data model (tasks 8–21), M2 — Admin configuration (tasks 22–44), M3 — Bug features (tasks 45–63), M4 — Search, lists and reports (tasks 64–82), M5 — Mail (tasks 83–94), M6 — API contracts (tasks 95–107) (+2 more)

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
Cohesion: 0.22
Nodes (6): VisibilityControl, BugVisibilityContext, CONTROL_VALUES, distinctIds(), groupsAndOutsideUser(), userIdOutsideGroups()

### Community 125 - "Typezilla"
Cohesion: 0.22
Nodes (3): Bugzilla 5 Importer, Custom Fields, Typezilla

### Community 126 - "scheduler.ts"
Cohesion: 0.25
Nodes (5): BuildWhineMailInput, MAIL_ROW_CAP, WhineRow, base, load()

### Community 127 - "fidelity.test-int.ts"
Cohesion: 0.29
Nodes (4): SQL_PATH, statusMappings, targetRows(), targetTables()

### Community 128 - "booleanChart.properties.test.ts"
Cohesion: 0.40
Nodes (4): chart, condition, field, operator

### Community 129 - "adminUsers.test.ts"
Cohesion: 0.25
Nodes (6): ADMIN, adminSession, db, inject(), plebSession, USER

### Community 131 - "FlagType"
Cohesion: 0.32
Nodes (8): FlagType, Component, Named, Bug, Fragment summary, Owning-task mapping (plan `docs/plans/pv3-019-parallel-plan.md`), Summary, Transport surface notes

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

### Community 145 - "allowBuilds"
Cohesion: 0.29
Nodes (6): allowBuilds, bcrypt, esbuild, prisma, @prisma/engines, packages

### Community 147 - "API contract harness (Bugzilla 5.2 parity)"
Cohesion: 0.33
Nodes (5): API contract harness (Bugzilla 5.2 parity), Fixtures, Layout, Recording fixtures from the live 5.2 reference, Running the replay (offline, deterministic)

### Community 149 - "migration31-auth-provider.test-int.ts"
Cohesion: 0.40
Nodes (5): dirs(), migrateAll(), MIGRATIONS_DIR, SCHEMA_FILE, SCRATCH_DB

### Community 150 - "timeTracking.test-int.ts"
Cohesion: 0.22
Nodes (5): Actor, actor(), NULL_TIMES, setupAccess(), TIME_FIELDS

### Community 151 - "M1 — Security and data model"
Cohesion: 0.27
Nodes (9): M1 — Security and data model, Wave 2 (depends on 3, 5, 7), Wave 3 (depends on 8–13), Wave 4 (depends on 14, 15), Wave 5 (depends on 17), Wave 6 (depends on 16–20), canSeeBug(), isMemberOf() (+1 more)

### Community 152 - "Typezilla Parallel Plan — Full Bugzilla 5.2 Parity (pv3)"
Cohesion: 0.33
Nodes (6): M5 — Mail, Wave 23 (depends on 82), Wave 24 (depends on 83–87), Wave 25 (depends on 88), Wave 26 (depends on 89), Wave 27 (depends on 90–93)

### Community 154 - "scripts"
Cohesion: 0.40
Nodes (5): scripts, dev, import, seed, test:integration

### Community 155 - "Importer fidelity harness (M0 task 3)"
Cohesion: 0.40
Nodes (4): Current state: MINIMAL DEV FIXTURE (intentionally red), Importer fidelity harness (M0 task 3), Regenerating the reference dump, Running

### Community 157 - "Bugzilla 5.2 Parity Matrix — Index"
Cohesion: 0.40
Nodes (5): Assessment progress, Bugzilla 5.2 Parity Matrix — Index, Owning milestone/task explanation, Scope definitions, Status of this index

### Community 160 - "scheduler.ts"
Cohesion: 0.14
Nodes (23): getPreferencesForUsers(), buildWhineMail(), claimTick(), MAIL_COLUMNS, nagStaleAssignees(), periodSlot(), releaseTick(), runDueWhines() (+15 more)

### Community 161 - "server/tsconfig.json"
Cohesion: 0.50
Nodes (3): extends, include, ../../tsconfig.base.json

### Community 163 - "voteSearch.test-int.ts"
Cohesion: 0.36
Nodes (5): authed(), marker(), setup(), setVotes(), votesSum()

### Community 164 - "M7 Notifications Brief"
Cohesion: 0.50
Nodes (3): Bugmail Composer, Email Preferences, M7 Notifications Brief

### Community 166 - "shared/tsconfig.json"
Cohesion: 0.50
Nodes (3): extends, include, ../../tsconfig.base.json

### Community 179 - "infra/params.ts"
Cohesion: 0.40
Nodes (5): INFRA_PARAMS, InfraParams, loadInfraParams(), perRequest, readInfraParams()

## Knowledge Gaps
- **52 isolated node(s):** `RFC-6238`, `RFC-4180`, `RFC-4180`, `RFC-4180`, `../../tsconfig.base.json` (+47 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 1339 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **14 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `prisma` connect `src/db.ts` to `createUser`, `rest.ts`, `createUser`, `ref_vitest`, `errors.ts`, `requireAuth`, `ConflictError`, `ValidationError`, `ref_mysql2`, `bugRepository.ts`, `authRepository.ts`, `server.ts`, `repairs.ts`, `timeTracking.test-int.ts`, `restRoutes`, `bugGroupsDerivedRead.test-int.ts`, `importWriters.ts`, `run.ts`, `importRun.ts`, `ForbiddenError`, `scheduler.ts`, `seeAlsoUpdate.test-int.ts`, `voteSearch.test-int.ts`, `mfaRepository.ts`, `ldapClient.ts`, `runImport`, `bugmail.ts`, `infra/params.ts`, `accountRecovery.test-int.ts`, `radius.ts`, `bugParityUpdate.test-int.ts`, `dependencyRepository.ts`, `auth/index.ts`, `authSecurityHardening.test-int.ts`, `mfaPersistence.test-int.ts`, `mfaPolicy.test-int.ts`, `createTaxonomy`, `recoveryCounter.test-int.ts`, `flagRepository.ts`, `mfa.test-int.ts`, `bugExportRepository.ts`, `seeAlsoRepository.ts`, `workflowRepository.ts`, `siteParams.ts`, `services.test-int.ts`, `flagTypeAdmin.test-int.ts`, `coreAuth.test-int.ts`, `depTree.test-int.ts`, `importWritersUsers.test-int.ts`, `fidelity.test-int.ts`?**
  _High betweenness centrality (0.072) - this node is a cross-community bridge._
- **Are the 11 inferred relationships involving `insertBug()` (e.g. with `makeBug()` and `makeBug()`) actually correct?**
  _`insertBug()` has 11 INFERRED edges - model-reasoned connections that need verification._
- **What connects `RFC-6238`, `RFC-4180`, `RFC-4180` to the rest of the system?**
  _52 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `createUser` be split into smaller, more focused modules?**
  _Cohesion score 0.05147563486616335 - nodes in this community are weakly interconnected._
- **Why does `canSeeBug()` connect `M1 — Security and data model` to `permissions/index.ts`, `ProductGroupControlRecord`, `runImport`, `bugRepository.ts`, `Typezilla Parallel Plan — Full Bugzilla 5.2 Parity (pv3)`, `M1–M8 task index (from `docs/plans/pv3-019-parallel-plan.md`)`, `bugVisibility.test.ts`?**
  _High betweenness centrality (0.058) - this node is a cross-community bridge._
- **Should `rest.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.05389610389610389 - nodes in this community are weakly interconnected._
- **Why does `Typezilla Parallel Plan — Full Bugzilla 5.2 Parity (pv3)` connect `Typezilla Parallel Plan — Full Bugzilla 5.2 Parity (pv3)` to `Typezilla Parallel Plan — Full Bugzilla 5.2 Parity (pv3)`, `Typezilla Parallel Plan — Full Bugzilla 5.2 Parity (pv3)`, `Typezilla Parallel Plan — Full Bugzilla 5.2 Parity (pv3)`, `M1 — Security and data model`, `Typezilla Parallel Plan — Full Bugzilla 5.2 Parity (pv3)`?**
  _High betweenness centrality (0.038) - this node is a cross-community bridge._