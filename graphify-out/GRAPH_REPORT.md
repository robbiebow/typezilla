# Graph Report - typezilla  (2026-11-26)

## Corpus Check
- 722 files · ~464,785 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 12 file(s) not represented in the graph (top: (none) 6, .example 2, .toml 1)

## Summary
- 4034 nodes · 12015 edges · 186 communities (164 shown, 22 thin omitted)
- Extraction: 97% EXTRACTED · 3% INFERRED · 0% AMBIGUOUS · INFERRED: 302 edges (avg confidence: 0.9)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `b10eac0a`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- M1 — Security and data model
- flagTypeAdmin.test-int.ts
- rest.ts
- timeTrackingRepository.ts
- ref_vitest
- buglistFormats.ts
- recordActivity
- firstParam
- actions.ts
- commentRepository.ts
- adminCrud.ts
- ValidationError
- e2e/helpers.ts
- shadowDb.ts
- xml.ts
- writers/customFields.ts
- helpers/db.ts
- bugs/[id]/page.tsx
- bugRepository.ts
- ReportBuilder
- requireAuth
- ldap.ts
- 2026-11-20 — M0 Wave 1
- bugs.ts
- compat.ts
- createApiKeyFor
- importWriters.ts
- writers/customFields.ts
- run.ts
- workflow.ts
- importRun.ts
- fixtures.ts
- ldap.ts
- mysql
- resolveRecipients
- errors.ts
- importPreflight.test-int.ts
- attachmentTools.ts
- server/package.json
- mfaRepository.ts
- mysqlReader.ts
- MysqlSourceReader
- ldapClient.ts
- massChange.ts
- attachmentTools.ts
- m1Attachments.test.ts
- authRepository.ts
- dependencyGraph.ts
- writers/taxonomy.ts
- bugmail.ts
- flagRepository.ts
- lookupMap
- ref_node_fs
- radiusClient.ts
- bz52.web
- Typezilla Rebuild Plan
- src/index.ts
- NotFoundError
- transform/groups.ts
- systemParameterRepository.ts
- mfaPersistence.test-int.ts
- recoveryAfterFailures.test-int.ts
- services.test-int.ts
- seeAlso/index.ts
- recorder.ts
- booleanChart.ts
- Bugzilla 5.2 Parameter Inventory (Reference Only)
- bugParityUpdate.test-int.ts
- mfaPolicy.test-int.ts
- createGroupRow
- flagRepository.ts
- package.json
- shared/package.json
- requireAdmin
- serializers/xmlExport.ts
- steps
- schemas/customFields.ts
- ldapClient.test.ts
- api.ts
- permissions/index.ts
- bugmailTimeRedaction.test.ts
- Typezilla Status
- mailQueueRetention.ts
- M2 — Admin configuration
- seeAlsoUpdate.test-int.ts
- compileChart
- seeAlsoRepository.ts
- releaseCheck.ts
- workflowRepository.ts
- flagTypes.ts
- M6 Search and Bug Lists Brief
- mfaLockEnforcement.test-int.ts
- next
- systemParameterRepository.ts
- ref_mysql2
- Bugzilla 5.2 WebService Method Inventory (M0 task 1c)
- pv3 M4 — search, lists, reports, charts, requests, user pages
- cli.test.ts
- scheduler.ts
- M2 Importer Implementation Brief
- buglistPreferencesRepository.ts
- retentionScheduler.test.ts
- usersAdmin.ts
- createTaxonomy
- M9 Implementation Brief — Web UI
- schemas/auth.ts
- features/buglistTimeSummary.ts
- bugsToCSV
- ref_zod
- reports/page.tsx
- compilerOptions
- markdown.ts
- bugParityUpdate.test-int.ts
- setSystemParameter
- buildCustomFieldsSchema.test.ts
- Typezilla Parallel Plan — Full Bugzilla Parity (pv2)
- properties.test.ts
- nav/registry.ts
- M1–M8 task index (from `docs/plans/pv3-019-parallel-plan.md`)
- server/package.json
- search/columns.ts
- compilerOptions
- bugs/page.tsx
- bugzilla-5.2-matrix.md
- buildCustomFieldsSchema.test.ts
- Typezilla
- mail.ts
- fidelity.test-int.ts
- schemas/flag.ts
- adminUsers.test.ts
- bugGroupsDerivedRead.test-int.ts
- FlagType
- standardReportRepository.ts
- ProductGroupControlRecord
- catalogReferences.test.ts
- server.ts
- migration29-user-locale.test-int.ts
- Typezilla Status
- Custom Field EAV Storage
- impersonation.test.ts
- pv2-018 Task 8 — Extension / REST compatibility recon
- migration30-whine-claim.test-int.ts
- M0-M1 Implementation Plan
- install.sh
- migration26-impersonation.test-int.ts
- allowBuilds
- properties.test.ts
- API contract harness (Bugzilla 5.2 parity)
- M7 — Importer and XML completeness
- PatchBudgetError
- bugmailVisibility.test.ts
- privateOnlyBugmail.test.ts
- M3 — Bug features
- M6 — API contracts
- scripts
- Importer fidelity harness (M0 task 3)
- whines.ts
- Bugzilla 5.2 Parity Matrix — Index
- bugVisibility.test.ts
- openapi.test-int.ts
- scheduler.ts
- server/tsconfig.json
- BugVote Model
- prisma
- M7 Notifications Brief
- quicksearch.ts
- shared/tsconfig.json
- feature.ts
- AGENTS.md
- noDefaultExport.ts
- Breaking Next.js Changes Warning
- noItems.ts
- Agent Model Pins
- Test Gate Commands
- current.md
- @prisma/adapter-mariadb
- enabled.test.ts
- infra/params.ts
- bugmail.test.ts
- compose.test.ts
- M5 — Mail
- permissionRepository.ts
- Typezilla Parallel Plan — Full Bugzilla 5.2 Parity (pv3)
- booleanChart.properties.test.ts

## God Nodes (most connected - your core abstractions)
1. `prisma` - 206 edges
2. `createUser()` - 201 edges
3. `createTaxonomy()` - 179 edges
4. `insertBug()` - 159 edges
5. `createGroupRow()` - 132 edges
6. `ValidationError` - 127 edges
7. `NotFoundError` - 125 edges
8. `buildApp()` - 125 edges
9. `addToGroup()` - 111 edges
10. `restRoutes()` - 97 edges

## Surprising Connections (you probably didn't know these)
- `M3 task 53 + 52 — schema slice and importer M3 (2026-11-22)` --references--> `toApiBug()`  [INFERRED]
  docs/plans/pv3-019-execution.md → apps/server/src/repositories/bugRepository.ts
- `Wave 3 — bug list feeds (2026-11-25)` --references--> `listBugs()`  [INFERRED]
  docs/plans/pv3-020-m4.md → apps/server/src/repositories/bugRepository.ts
- `Corrections made during orchestrator verification` --references--> `BugStatus`  [INFERRED]
  docs/plans/pv3-019-execution.md → packages/shared/src/workflow/index.ts
- `Remaining review follow-ups` --references--> `BugChildTable`  [INFERRED]
  docs/plans/pv3-019-execution.md → apps/server/src/sanity/queries.ts
- `Remaining review follow-ups` --references--> `BugIdColumn`  [INFERRED]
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

## Communities (186 total, 22 thin omitted)

### Community 0 - "M1 — Security and data model"
Cohesion: 0.33
Nodes (6): M1 — Security and data model, Wave 2 (depends on 3, 5, 7), Wave 3 (depends on 8–13), Wave 4 (depends on 14, 15), Wave 5 (depends on 17), Wave 6 (depends on 16–20)

### Community 1 - "flagTypeAdmin.test-int.ts"
Cohesion: 0.13
Nodes (8): createVersion(), duplicateFixture(), MoveFixture, moveFixture(), anyVersion(), authed(), makeGroupedType(), makeType()

### Community 2 - "rest.ts"
Cohesion: 0.05
Nodes (41): listAttachments(), listAllBugs(), getPreferences(), buglistLongFormatRoutes(), longFormatQuery, parseLongFormatChart(), addCommentBody, createWhineBody (+33 more)

### Community 3 - "timeTrackingRepository.ts"
Cohesion: 0.08
Nodes (48): ForbiddenError, clauseToCondition(), compileBugWhere(), listBugs(), CustomFieldView, loadDefinitions(), getViewer(), buildReportSelect() (+40 more)

### Community 4 - "ref_vitest"
Cohesion: 0.07
Nodes (33): buildApp(), firstHeader(), loggerConfig(), normalize(), resolveClientIp(), createSessionFor(), loginAs(), attachmentFixture() (+25 more)

### Community 5 - "buglistFormats.ts"
Cohesion: 0.09
Nodes (30): baseUrlFor(), buglistFormatRoutes(), contentType(), Format, formatQuery, FORMATS, parseChart(), REQUIRED_COLUMNS (+22 more)

### Community 6 - "recordActivity"
Cohesion: 0.12
Nodes (20): @typezilla/shared@workspace:*, devDependencies, mysql2@^3.24.6, @playwright/test@^1.64.1, @types/node@^26.6.5, @types/react@^19.3.0, @types/react-dom@^19.3.0, typescript@^5.9.3 (+12 more)

### Community 7 - "firstParam"
Cohesion: 0.09
Nodes (53): ActivatePage(), Classification, ClassificationsPage(), CustomFieldsPage(), Named, FlagTypesPage(), Keyword, KeywordsPage() (+45 more)

### Community 8 - "actions.ts"
Cohesion: 0.10
Nodes (60): ProfilePage(), addCcAction(), addCommentAction(), addDependencyAction(), addSeeAlsoAction(), adminCrud(), adoptSessionCookie(), controlField() (+52 more)

### Community 9 - "commentRepository.ts"
Cohesion: 0.05
Nodes (51): adapter, CORE_GROUPS, ensureCoreGroups(), primary, prisma, runSeed(), SEED_PASSWORD, clearSentMails() (+43 more)

### Community 10 - "adminCrud.ts"
Cohesion: 0.09
Nodes (41): createClassification(), deleteClassification(), listClassifications(), updateClassification(), assertComponent(), assertProduct(), componentInclude, ComponentInput (+33 more)

### Community 11 - "ValidationError"
Cohesion: 0.06
Nodes (50): ConflictError, ValidationError, assertAttachmentSize(), addCustomFieldOption(), afterValue(), assertField(), assertProductsExist(), assertVisibilityControl() (+42 more)

### Community 12 - "e2e/helpers.ts"
Cohesion: 0.10
Nodes (11): ADMIN, API, loginAs(), PASSWORD, USER, bugIds, createdBugs, bugIds (+3 more)

### Community 13 - "shadowDb.ts"
Cohesion: 0.18
Nodes (11): getDatabaseUrl(), registerInfraEffects(), clients, closeShadowClients(), runWithShadow(), SHADOW_MODELS, shadowClientFor(), ShadowConfig (+3 more)

### Community 14 - "xml.ts"
Cohesion: 0.09
Nodes (35): ATTACHMENT_CONTAINERS, ATTACHMENT_SCALARS, AttachmentRow, BUG_CONTAINERS, BUG_SCALARS, BugRow, buildTree(), CcRow (+27 more)

### Community 15 - "writers/customFields.ts"
Cohesion: 0.05
Nodes (39): CliDeps, defaultSource(), errorText(), issueLines(), Out, printReport(), runCli(), Source (+31 more)

### Community 16 - "helpers/db.ts"
Cohesion: 0.13
Nodes (20): bootStandalone(), bootWorkerDb(), defaultDeps, MySQLDB, schemaNameForWorker(), schemaNameFromUrl(), SqlConnection, startMysqlOnce() (+12 more)

### Community 17 - "bugs/[id]/page.tsx"
Cohesion: 0.07
Nodes (24): dependencies, next@^16.4.6, react@^19.3.1, react-dom@^19.3.1, Comment(), CommentBody(), CommentData, Activity (+16 more)

### Community 18 - "bugRepository.ts"
Cohesion: 0.05
Nodes (47): InvalidReferenceError, MidairCollisionError, WorkflowError, runBugAfterUpdateHooks(), applyBugUpdate(), assertChangeParams(), assertMilestoneInProduct(), assertMoveAllowed() (+39 more)

### Community 19 - "ReportBuilder"
Cohesion: 0.07
Nodes (18): EntityCounts, ImportReport, ImportWarning, ReportBuilder, harness(), loadParamsTransform(), loadValuesTransform(), loadValuesWriter() (+10 more)

### Community 20 - "requireAuth"
Cohesion: 0.10
Nodes (24): fastify, FastifyRequest, requireAuth(), listUsersForPicker(), HIDDEN, attachmentMetaSchema, idParams, updatePatchSchema (+16 more)

### Community 21 - "ldap.ts"
Cohesion: 0.09
Nodes (25): AuthProvider, fastify, FastifyInstance, getAuthProvider(), ldapEnvConfig(), parseRoleMap(), LDAP_PARAMS, RADIUS_PARAMS (+17 more)

### Community 22 - "2026-11-20 — M0 Wave 1"
Cohesion: 0.06
Nodes (45): claimable(), createEnvTransport(), deliver(), flushMailQueue(), getTransport(), isOn(), readParam(), send() (+37 more)

### Community 23 - "bugs.ts"
Cohesion: 0.08
Nodes (28): ACTIVITY_FIELD_NAMES, ActivityLookups, ActivityRow, EMAIL_FIELDS, mapActivity(), BugRow, attachIdFromExtraData(), CommentRow (+20 more)

### Community 24 - "compat.ts"
Cohesion: 0.11
Nodes (45): logout(), listActivity(), withKeywords(), parseId(), body(), bugNames(), COMPAT_COLUMNS, compatRoutes() (+37 more)

### Community 25 - "createApiKeyFor"
Cohesion: 0.04
Nodes (36): FIXTURES_DIR, SeedContext, SEEDS, seedUser(), createApiKeyFor(), createUser(), authed(), authed() (+28 more)

### Community 26 - "importWriters.ts"
Cohesion: 0.13
Nodes (28): bugBatch(), Ctx, fetchFixtureBlob(), FIXTURE_BLOBS, importAttachments(), importBugs(), importTaxonomy(), importThroughBugs() (+20 more)

### Community 27 - "writers/customFields.ts"
Cohesion: 0.09
Nodes (26): CustomFieldType, inferType(), isBoolean(), isDate(), mapFieldType(), MappedFieldType, MergedOption, mergeOptions() (+18 more)

### Community 28 - "run.ts"
Cohesion: 0.09
Nodes (37): PreflightError, DRY_RUN_TABLES, ImportStageError, runImport(), mapCommentTags(), mapFlagTarget(), mapGroupInheritance(), planParameters() (+29 more)

### Community 29 - "workflow.ts"
Cohesion: 0.06
Nodes (26): BugLookups, mapBug(), mapBugTime(), MappedSeeAlso, SeeAlsoRow, KNOWN_RESOLUTIONS, KNOWN_STATUSES, mapResolution() (+18 more)

### Community 30 - "importRun.ts"
Cohesion: 0.16
Nodes (6): runFixtureImport(), readSource(), Fixture, Fixture, importedFixture(), fullImport()

### Community 31 - "fixtures.ts"
Cohesion: 0.05
Nodes (24): createProduct(), setControl(), Taxonomy, setup(), resolvedDuplicate(), seed(), setState(), setup() (+16 more)

### Community 32 - "ldap.ts"
Cohesion: 0.16
Nodes (14): filterAttributes(), LdapFilter, matchesFilter(), parseLdapFilter(), parseOne(), unescapeValue(), values(), attribute() (+6 more)

### Community 33 - "mysql"
Cohesion: 0.05
Nodes (37): context, dockerfile, mailpit, mysql, DATABASE_URL, HOST, MYSQL_DATABASE, MYSQL_PASSWORD (+29 more)

### Community 34 - "resolveRecipients"
Cohesion: 0.31
Nodes (5): BugForRecipients, resolveRecipients(), bug, base, base

### Community 35 - "errors.ts"
Cohesion: 0.30
Nodes (7): WatchError, addWatch(), getWatchers(), getWatching(), removeWatch(), logsFor(), respond()

### Community 36 - "importPreflight.test-int.ts"
Cohesion: 0.10
Nodes (21): failingSource(), fakeSource(), FakeSourceOptions, fullColumns(), Row, SchemaColumn, fixtureSql(), FROZEN (+13 more)

### Community 37 - "attachmentTools.ts"
Cohesion: 0.09
Nodes (24): byteLength(), diffPostImages(), displayPath(), escapeHtml(), fileKey(), FileState, hunkHeader(), InterdiffOptions (+16 more)

### Community 38 - "server/package.json"
Cohesion: 0.08
Nodes (24): dependencies, bcrypt@^6.0.0, fastify@^5.12.7, @fastify/cookie@^11.1.3, @fastify/multipart@^10.1.5, @fastify/rate-limit@^11.2.1, @fastify/swagger@^9.9.2, @fastify/swagger-ui@^6.1.2 (+16 more)

### Community 39 - "mfaRepository.ts"
Cohesion: 0.12
Nodes (37): base32Decode(), base32Encode(), generateTotpSecret(), otpauthUrl(), totpAt(), RFC-6238, verifyTotp(), verifyTotpStep() (+29 more)

### Community 40 - "mysqlReader.ts"
Cohesion: 0.26
Nodes (14): CodedHttpError, resolveUser(), getSystemParameterValuesFresh(), buildAppBaseRedirect(), isAttachmentBaseHost(), attachmentMeta(), attachmentToolsRoutes(), authorizeContentViewer() (+6 more)

### Community 41 - "MysqlSourceReader"
Cohesion: 0.25
Nodes (4): isCfName(), MysqlSourceReader, q(), SchemaInfo

### Community 42 - "ldapClient.ts"
Cohesion: 0.12
Nodes (24): bind(), boundConnections, cacheKey(), Connection, encodeLength(), enumerated(), integer(), ldapMessage() (+16 more)

### Community 43 - "massChange.ts"
Cohesion: 0.08
Nodes (30): assertTokenSecretConfigured(), canonicalIds(), decode(), encode(), expiresAt(), issueMassToken(), issueUpdateToken(), resolveTokenSecret() (+22 more)

### Community 44 - "attachmentTools.ts"
Cohesion: 0.22
Nodes (11): AttachmentBaseConfig, AttachmentBaseRequest, buildAttachmentBaseRedirect(), DEFAULT_PORTS, sameHost(), splitHost(), stripTrailingSlash(), validAttachmentBase() (+3 more)

### Community 45 - "m1Attachments.test.ts"
Cohesion: 0.23
Nodes (7): AttachmentRow, mapAttachment(), AttachmentInput, writeAttachment(), lookups, lookups, row

### Community 46 - "authRepository.ts"
Cohesion: 0.12
Nodes (37): sessionCookieSettings(), activateUser(), AUTH_PROVIDER_LOCAL, bcryptRounds(), confirmEmailChange(), createApiKey(), forgotPassword(), getDummyHash() (+29 more)

### Community 47 - "dependencyGraph.ts"
Cohesion: 0.18
Nodes (15): deepestLevel(), DependencyTree, DependencyTreeNode, getDependencyTree(), MAX_TREE_BUGS, parseTreeControls(), buildDependencyGraphDot(), dependencyGraphRoutes() (+7 more)

### Community 48 - "writers/taxonomy.ts"
Cohesion: 0.12
Nodes (17): mapControlValue(), diffVisibility(), GroupControlRow, mapGroupControl(), ClassificationRow, mapClassification(), Named, TaxonomyInput (+9 more)

### Community 49 - "bugmail.ts"
Cohesion: 0.10
Nodes (17): bugAfterUpdate, BugAfterUpdateContext, bugBeforeUpdate, BugBeforeUpdateContext, HookHandler, hooks, HookUnregister, HookVetoError (+9 more)

### Community 50 - "flagRepository.ts"
Cohesion: 0.14
Nodes (16): ActorContext, currentActor(), currentRequestId(), runWithActor(), storage, ActivityChange, activityEntry(), activityValue() (+8 more)

### Community 51 - "lookupMap"
Cohesion: 0.10
Nodes (24): FlagRow, FlagTargetRow, FlagTypeRow, mapFlag(), mapFlagType(), Condition, convertSavedSearch(), FIELDS (+16 more)

### Community 52 - "ref_node_fs"
Cohesion: 0.06
Nodes (22): FeatureRouteModule, featureRoutes(), loadFeatureRouteModules(), fixtureDir, readme, FIXTURE_README, README, findForbiddenImports() (+14 more)

### Community 53 - "radiusClient.ts"
Cohesion: 0.16
Nodes (16): INVALID_CREDENTIALS, isLocalAccount(), signInDirectoryAccount(), authenticateRadius(), loginInput, RadiusConfig, attribute(), hidePassword() (+8 more)

### Community 54 - "bz52.web"
Cohesion: 0.09
Nodes (22): context, dockerfile, build, environment, image, tmpfs, volumes, build (+14 more)

### Community 55 - "Typezilla Rebuild Plan"
Cohesion: 0.09
Nodes (18): Permission Engine Design, Typezilla Rebuild Plan, Monorepo Layout, Test Strategy, Bug Workflow State Machine, M2 Identity and Sessions Brief, Permission Property Invariants, M3 Permission Engine Brief (+10 more)

### Community 56 - "src/index.ts"
Cohesion: 0.05
Nodes (41): CustomFieldInputs(), EDITABLE_RESOLUTIONS, EditBug, EditForm(), EditProductOption, BugTimes, TimeTrackingFields(), BugForm() (+33 more)

### Community 57 - "NotFoundError"
Cohesion: 0.08
Nodes (58): NotFoundError, recordActivity(), assertAttachmentVisible(), authorizeAttachmentEdit(), deleteAttachment(), FIELD_NAMES, getAttachment(), isAdminMember() (+50 more)

### Community 58 - "transform/groups.ts"
Cohesion: 0.19
Nodes (13): CONTROL_VALUES, flattenGroups(), GroupGroupRow, GroupRow, mapGroup(), mapGroupName(), UserGroupRow, mapUser() (+5 more)

### Community 59 - "systemParameterRepository.ts"
Cohesion: 0.12
Nodes (20): getSystemParameterValue(), esc(), isSecret(), MASKED_SECRET, nameParams, paramsFeatureRoutes(), putBody, readableValue() (+12 more)

### Community 60 - "mfaPersistence.test-int.ts"
Cohesion: 0.05
Nodes (40): TestUser, base32Decode(), codeFor(), enrollAndActivate(), passwordLoginForMfa(), post(), STEP, T0 (+32 more)

### Community 61 - "recoveryAfterFailures.test-int.ts"
Cohesion: 0.26
Nodes (10): base32Decode(), codeFor(), enrollAndActivate(), fourWrongTotp(), passwordLoginForMfa(), post(), STEP, T0 (+2 more)

### Community 62 - "services.test-int.ts"
Cohesion: 0.12
Nodes (5): resolveWorkerId(), ENV_VARS, PARAMS, radiusAccept(), startRadiusServer()

### Community 63 - "seeAlso/index.ts"
Cohesion: 0.26
Nodes (12): classifyTracker(), invalid(), isSeeAlsoUrl(), NormalizedSeeAlsoUrl, normalizeSeeAlsoUrl(), positiveInt(), seeAlsoMutationBodySchema, seeAlsoReplacementSchema (+4 more)

### Community 64 - "recorder.ts"
Cohesion: 0.17
Nodes (14): ContractCase, ContractFixture, loadFixtures(), normalizeVolatile(), typezillaPath(), VOLATILE, VOLATILE_KEYS, ADMIN (+6 more)

### Community 65 - "booleanChart.ts"
Cohesion: 0.18
Nodes (14): BooleanChartGroup, BugWhere, compileCondition(), compileCustomCondition(), conditionSchema, customEqualsLeaf(), customRangeLeaf(), Operator (+6 more)

### Community 66 - "Bugzilla 5.2 Parameter Inventory (Reference Only)"
Cohesion: 0.11
Nodes (19): Bugzilla 5.2 Parameter Inventory (Reference Only), Counts, Panel: Admin (`Bugzilla/Config/Admin.pm`, sortkey 200) — 4 parameters, Panel: Advanced (`Bugzilla/Config/Advanced.pm`, sortkey 1700) — 4 parameters, Panel: Attachment (`Bugzilla/Config/Attachment.pm`, sortkey 400) — 5 parameters, Panel: Auth (`Bugzilla/Config/Auth.pm`, sortkey 300) — 14 parameters, Panel: BugChange (`Bugzilla/Config/BugChange.pm`, sortkey 500) — 7 parameters, Panel: BugFields (`Bugzilla/Config/BugFields.pm`, sortkey 600) — 10 parameters (+11 more)

### Community 67 - "bugParityUpdate.test-int.ts"
Cohesion: 0.17
Nodes (14): GROUP_KEYS, groupKey(), isRequestGroup(), isRequestStatus(), listRequests(), RequestGroup, RequestQueue, RequestQueueQuery (+6 more)

### Community 68 - "mfaPolicy.test-int.ts"
Cohesion: 0.23
Nodes (11): base32Decode(), codeFor(), createAdmin(), enrollAndActivate(), post(), put(), requireMfa(), STEP (+3 more)

### Community 69 - "createGroupRow"
Cohesion: 0.06
Nodes (53): createAttachment(), setSystemParameter(), addToGroup(), createGroupRow(), decoyFixture(), file(), adminGroup(), editbugsGroup() (+45 more)

### Community 70 - "flagRepository.ts"
Cohesion: 0.22
Nodes (9): AttachmentPage(), SiblingPatch, ToolAttachment, ToolsResponse, BugRow, RunSavedSearchPage(), numericIdOrNotFound(), CsvExportQuery (+1 more)

### Community 71 - "package.json"
Cohesion: 0.12
Nodes (17): devDependencies, typescript@^5.9.3, vitest@^5.0.5, typescript, vitest, name, packageManager, private (+9 more)

### Community 72 - "shared/package.json"
Cohesion: 0.19
Nodes (13): dependencies, zod@^4.6.7, devDependencies, fast-check@^4.10.2, @types/node@^26.6.6, typescript@^5.9.3, @types/node, typescript (+5 more)

### Community 73 - "requireAdmin"
Cohesion: 0.18
Nodes (19): addMember(), assertNoInheritanceCycle(), createGroup(), grantMembership(), removeMember(), requireBless(), setGroupMfaRequirement(), setGroupVisibility() (+11 more)

### Community 74 - "serializers/xmlExport.ts"
Cohesion: 0.23
Nodes (10): exportParams, xmlExportRoutes(), el(), escapeXml(), serializeBugExport(), XmlExportActivity, XmlExportAttachment, XmlExportBug (+2 more)

### Community 75 - "steps"
Cohesion: 0.09
Nodes (28): runs-on, steps, jobs, e2e, security, test, name, on (+20 more)

### Community 76 - "schemas/customFields.ts"
Cohesion: 0.10
Nodes (20): CUSTOM_FIELD_TYPES, CustomFieldInput, customFieldInputSchema, customFieldNameSchema, CustomFieldOptionInput, customFieldOptionInputSchema, CustomFieldType, customFieldTypeSchema (+12 more)

### Community 77 - "ldapClient.test.ts"
Cohesion: 0.33
Nodes (12): encodeLength(), enumerated(), ldapMessage(), ldapResult(), octetString(), parseChildren(), parseTlv(), SearchEvent (+4 more)

### Community 78 - "api.ts"
Cohesion: 0.13
Nodes (16): GET(), GET(), FORMATS, GET(), ImpersonationBanner(), metadata, RootLayout(), POST() (+8 more)

### Community 79 - "permissions/index.ts"
Cohesion: 0.21
Nodes (12): BugVisibilityContext, canSeeBug(), isMemberOf(), canConfirmBug(), canEnterBug(), canSeeProduct(), ControlFlag, Controls (+4 more)

### Community 81 - "Typezilla Status"
Cohesion: 0.17
Nodes (11): M1 Parity Fields and Audit Completeness, M2 Bugzilla 5 Importer, M4 Reports and Whining, M5 Voting, Post-v1 Implementation Plan, M4 Outcome Notes, M4 Reports and Whining Brief, M5 Review Follow-ups (+3 more)

### Community 82 - "mailQueueRetention.ts"
Cohesion: 0.26
Nodes (10): cutoffFor(), parseRetentionDays(), pruneMailQueue(), pruneWhineNagState(), retentionEnabled(), runRetention(), startRetentionScheduler(), MAIL (+2 more)

### Community 83 - "M2 — Admin configuration"
Cohesion: 0.29
Nodes (7): M2 — Admin configuration, Wave 10 (depends on 33–39), Wave 11 (depends on 40, 41), Wave 12 (depends on 42, 43), Wave 7 (depends on 21; uses task 6), Wave 8 (depends on 22–29), Wave 9 (depends on 30–32)

### Community 84 - "seeAlsoUpdate.test-int.ts"
Cohesion: 0.24
Nodes (4): authHeaders(), editorFixture(), getBug(), putBug()

### Community 85 - "compileChart"
Cohesion: 0.15
Nodes (12): booleanChartSchema, CHART_FIELDS, compileChart(), OPERATORS, one(), single(), one(), single() (+4 more)

### Community 86 - "seeAlsoRepository.ts"
Cohesion: 0.13
Nodes (35): applyCreateParams(), assertGroupChangeAllowed(), paramFlag(), paramInt(), paramText(), passesGroupParam(), insiderGroupName(), applySearchDefaults() (+27 more)

### Community 87 - "releaseCheck.ts"
Cohesion: 0.29
Nodes (9): CacheConfig, cacheGet(), cacheKey(), cacheSet(), exchange(), pickServer(), fetchText(), lastAttempt (+1 more)

### Community 88 - "workflowRepository.ts"
Cohesion: 0.06
Nodes (38): assertNoStrandedBugs(), getWorkflowDefinition(), pairKey(), saveWorkflowDefinition(), WorkflowDb, Delegation outcomes, canCast(), exceedsBudget() (+30 more)

### Community 89 - "flagTypes.ts"
Cohesion: 0.31
Nodes (9): addFlagExclusion(), addFlagInclusion(), removeFlagExclusion(), removeFlagInclusion(), removeTarget(), flagTypeFeatureRoutes(), idParams, patchBody (+1 more)

### Community 90 - "M6 Search and Bug Lists Brief"
Cohesion: 0.15
Nodes (9): Whine Scheduler, Boolean Chart Query Builder, CSV Export Function, Quicksearch Parser, Saved Searches, M6 Search and Bug Lists Brief, CSV Export, Grouped-Count Reports (+1 more)

### Community 91 - "mfaLockEnforcement.test-int.ts"
Cohesion: 0.26
Nodes (10): base32Decode(), codeFor(), enrollAndActivate(), lockOutViaWrongTotp(), passwordLoginForMfa(), post(), STEP, T0 (+2 more)

### Community 92 - "next"
Cohesion: 0.09
Nodes (14): config, BugTreePage(), DependencyTree, TreeBranch(), TreeNode, TreeControls(), EditBugSnapshot, fetchMock (+6 more)

### Community 93 - "systemParameterRepository.ts"
Cohesion: 0.09
Nodes (33): applyRegistrationPolicy(), Complexity, COMPLEXITY_RULES, configuredComplexity(), loginPasswordNeedsChange(), parseRegexpParam(), headerName(), headerValue() (+25 more)

### Community 94 - "ref_mysql2"
Cohesion: 0.06
Nodes (38): FIXTURE_DIR, fixtureDbName(), loadBugzillaFixture(), scratchDbName(), startMysqlOnceForWorker(), BRIEF_TABLES, Fixture, load() (+30 more)

### Community 95 - "Bugzilla 5.2 WebService Method Inventory (M0 task 1c)"
Cohesion: 0.15
Nodes (13): Bugzilla 5.2 WebService Method Inventory (M0 task 1c), Bugzilla::WebService::Bug, Bugzilla::WebService::BugUserLastVisit, Bugzilla::WebService::Bugzilla, Bugzilla::WebService::Classification, Bugzilla::WebService::Component, Bugzilla::WebService::FlagType, Bugzilla::WebService::Group (+5 more)

### Community 96 - "pv3 M4 — search, lists, reports, charts, requests, user pages"
Cohesion: 0.20
Nodes (9): Checklist, Progress log, pv3 M4 — search, lists, reports, charts, requests, user pages, Scope and reference, Slice order, Wave 1 — request queue (2026-11-25), Wave 2 — most-frequently-reported (2026-11-25), Wave 3 — bug list feeds (2026-11-25) (+1 more)

### Community 97 - "cli.test.ts"
Cohesion: 0.27
Nodes (7): loadCli(), ARGV, BLOCKER, exec(), execXml(), harness(), REPORT

### Community 99 - "M2 Importer Implementation Brief"
Cohesion: 0.18
Nodes (9): Bugzilla 5 Test Fixture, Golden Import Snapshot, ImportMap Id Mapping, Import Report, M2 Importer Implementation Brief, M2 Outcome Notes, Import Preflight Checks, Source Charset Modes (+1 more)

### Community 100 - "buglistPreferencesRepository.ts"
Cohesion: 0.23
Nodes (11): BuglistPreferences, BuglistPreferencesPatch, BuglistSortKey, decodeColumns(), decodeSort(), getBuglistPreferences(), updateBuglistPreferences(), buglistPreferencesRoutes() (+3 more)

### Community 101 - "retentionScheduler.test.ts"
Cohesion: 0.25
Nodes (7): deleteMany, ENV_KEYS, getSystemParameterValues, load(), saved, startCapturing(), updateMany

### Community 102 - "usersAdmin.ts"
Cohesion: 0.17
Nodes (19): deleteBug(), getSetting(), getSettingValue(), listSettings(), SELECT, setSettingDefault(), deleteUser(), present() (+11 more)

### Community 103 - "createTaxonomy"
Cohesion: 0.05
Nodes (50): createComponent(), createTaxonomy(), insertBug(), makeBugs(), setup(), authorOwnsAttachment(), editorAuthoredAttachmentOnOthersBug(), insertAttachment() (+42 more)

### Community 104 - "M9 Implementation Brief — Web UI"
Cohesion: 0.22
Nodes (8): Conventions, Environment variables for apps/web, M9 Implementation Brief — Web UI, New packages in apps/web, Next.js app setup in `apps/web/`, Playwright e2e tests (`apps/web/e2e/`), Playwright setup notes, Scope

### Community 105 - "schemas/auth.ts"
Cohesion: 0.17
Nodes (13): activateSchema, createApiKeySchema, emailChangeSchema, forgotPasswordSchema, LoginInput, loginSchema, passwordPolicy(), RegisterInput (+5 more)

### Community 106 - "features/buglistTimeSummary.ts"
Cohesion: 0.43
Nodes (6): buglistTimeSummaryRoutes(), parseTimeSummaryChart(), timeSummaryQuery, buglistTimeSummaryHtml(), formatTime(), TimeSummaryBug

### Community 107 - "bugsToCSV"
Cohesion: 0.17
Nodes (12): exports, ./i18n, ./import/xml, ./params, ./patch, ./permissions, ./permissions/bugVisibility, ./search (+4 more)

### Community 108 - "ref_zod"
Cohesion: 0.11
Nodes (16): EDITABLE_FIELD_NAMES, EditableFieldName, editableFieldNameSchema, FieldValueInput, fieldValueInputSchema, MAX_PAGE_SIZE, paginated(), Pagination (+8 more)

### Community 109 - "reports/page.tsx"
Cohesion: 0.25
Nodes (8): GROUP_BY_FIELDS, Report, ReportGroup, ReportsPage(), SavedSearch, TimeReport, TimeReportGroup, barWidth()

### Community 110 - "compilerOptions"
Cohesion: 0.18
Nodes (10): compilerOptions, allowJs, incremental, jsx, moduleResolution, plugins, exclude, extends (+2 more)

### Community 111 - "markdown.ts"
Cohesion: 0.31
Nodes (10): codeToken(), escapeHtml(), isBlockStart(), renderBlocks(), renderCommentMarkdown(), renderInline(), renderLinks(), stripDangerousMarkup() (+2 more)

### Community 113 - "setSystemParameter"
Cohesion: 0.36
Nodes (7): configureDot(), link(), makeBugs(), makeFakeDot(), restrictedDependencyFixture(), threeLevelChain(), twoDeepChain()

### Community 114 - "buildCustomFieldsSchema.test.ts"
Cohesion: 0.23
Nodes (6): bugsToCSV(), cell(), RFC-4180, cell, RFC-4180, RFC-4180

### Community 115 - "Typezilla Parallel Plan — Full Bugzilla Parity (pv2)"
Cohesion: 0.50
Nodes (3): Context for the executing session, Execution notes for the orchestrating session, Typezilla Parallel Plan — Full Bugzilla Parity (pv2)

### Community 116 - "properties.test.ts"
Cohesion: 0.25
Nodes (7): 1. Auth (Bugzilla credential forms), 2. login / logout / valid_login, 3. Bug routes and response shapes, 4. cc / votes adapters, product / user / field, 5. Intentional deviations (documented, not chased), 6. Test/verification record, pv2-018 Task 23 — Bugzilla REST v1 compatibility layer

### Community 117 - "nav/registry.ts"
Cohesion: 0.36
Nodes (6): navItems, loadNavItems(), NavItemModule, navItemsFor(), NavAudience, NavItem

### Community 118 - "M1–M8 task index (from `docs/plans/pv3-019-parallel-plan.md`)"
Cohesion: 0.20
Nodes (10): M0 — Specification and harnesses (tasks 1–7), M1–M8 task index (from `docs/plans/pv3-019-parallel-plan.md`), M1 — Security and data model (tasks 8–21), M2 — Admin configuration (tasks 22–44), M3 — Bug features (tasks 45–63), M4 — Search, lists and reports (tasks 64–82), M5 — Mail (tasks 83–94), M6 — API contracts (tasks 95–107) (+2 more)

### Community 119 - "server/package.json"
Cohesion: 0.14
Nodes (18): zod@^4.6.7, devDependencies, @apidevtools/swagger-parser@^13.1.0, mysql-memory-server@^1.17.0, @types/bcrypt@^6.0.0, @types/nodemailer@^8.0.2, typescript@^5.9.3, vitest@^5.0.5 (+10 more)

### Community 120 - "search/columns.ts"
Cohesion: 0.28
Nodes (6): COLUMNS, DEFAULT_BUGLIST_COLUMNS, DEFAULT_COLUMNS, SORTABLE_COLUMNS, sortColumnsQuerySchema, sortDirectionsQuerySchema

### Community 121 - "compilerOptions"
Cohesion: 0.20
Nodes (9): compilerOptions, esModuleInterop, forceConsistentCasingInFileNames, module, moduleResolution, noEmit, skipLibCheck, strict (+1 more)

### Community 122 - "bugs/page.tsx"
Cohesion: 0.16
Nodes (13): BugRow, MassChangeTable(), PRIORITIES, BugListPage(), BuglistPreferences, columnsParam(), resolveColumns(), resolveSort() (+5 more)

### Community 123 - "bugzilla-5.2-matrix.md"
Cohesion: 0.22
Nodes (4): Bugzilla 5.2 Reference Inventory — CGI Scripts, email_in.pl, and User Settings, Root CGI scripts and email_in.pl, Row counts, User setting definitions

### Community 124 - "buildCustomFieldsSchema.test.ts"
Cohesion: 0.20
Nodes (10): buildCustomFieldsSchema(), isClear(), all, create(), due, flag, tags, team (+2 more)

### Community 125 - "Typezilla"
Cohesion: 0.22
Nodes (3): Bugzilla 5 Importer, Custom Fields, Typezilla

### Community 126 - "mail.ts"
Cohesion: 0.25
Nodes (5): BuildWhineMailInput, MAIL_ROW_CAP, WhineRow, base, load()

### Community 127 - "fidelity.test-int.ts"
Cohesion: 0.29
Nodes (4): SQL_PATH, statusMappings, targetRows(), targetTables()

### Community 128 - "schemas/flag.ts"
Cohesion: 0.43
Nodes (5): CreateFlagTypeInput, createFlagTypeSchema, FlagStatus, flagStatusSchema, setFlagSchema

### Community 129 - "adminUsers.test.ts"
Cohesion: 0.25
Nodes (6): ADMIN, adminSession, db, inject(), plebSession, USER

### Community 130 - "bugGroupsDerivedRead.test-int.ts"
Cohesion: 0.05
Nodes (33): createSavedSearch(), createWhine(), assignBugToGroup(), createBugGroupRow(), restrictedPairFixture(), seedDueWhineOn(), authed(), cleanupProductIds (+25 more)

### Community 131 - "FlagType"
Cohesion: 0.32
Nodes (8): FlagType, Component, Named, Bug, Fragment summary, Owning-task mapping (plan `docs/plans/pv3-019-parallel-plan.md`), Summary, Transport surface notes

### Community 132 - "standardReportRepository.ts"
Cohesion: 0.19
Nodes (12): DuplicateReport, duplicateReport(), DuplicateReportQuery, DuplicateRow, DuplicateSort, EXCEPT_RESOLUTIONS, FULLY_EXCLUDED_STATUSES, PARTLY_EXCLUDED_STATUSES (+4 more)

### Community 133 - "ProductGroupControlRecord"
Cohesion: 0.32
Nodes (4): ProductGroupControlRecord, Ctx, ctx(), reporterAndCc()

### Community 134 - "catalogReferences.test.ts"
Cohesion: 0.24
Nodes (7): FeatureCatalog, loadFeatureCatalogs(), mergeFeatureCatalogs(), here, referencedKeys(), SRC_ROOTS, tsFiles()

### Community 135 - "server.ts"
Cohesion: 0.21
Nodes (6): StartOptions, startServer(), Running, flushMailQueue, Running, startRetentionScheduler

### Community 136 - "migration29-user-locale.test-int.ts"
Cohesion: 0.40
Nodes (5): dirs(), migrateAll(), MIGRATIONS_DIR, SCHEMA_FILE, SCRATCH_DB

### Community 137 - "Typezilla Status"
Cohesion: 0.29
Nodes (4): Ops 015 Harness and Hygiene, Phase 5 Cost Results, Parallel Integration Suite, Per-worker Database Schemas

### Community 138 - "Custom Field EAV Storage"
Cohesion: 0.29
Nodes (5): M3 Custom Fields, Runtime Zod Schema Builder, Custom Field EAV Storage, M3 Custom Fields Implementation Brief, M3 Outcome Notes

### Community 139 - "impersonation.test.ts"
Cohesion: 0.25
Nodes (6): ADMIN, adminSession, db, impersonationSession, inject(), TARGET

### Community 140 - "pv2-018 Task 8 — Extension / REST compatibility recon"
Cohesion: 0.20
Nodes (9): 1.2 `/rest/*` in `apps/server/src/routes/products.ts`, 1.3 Non-`/rest` in `apps/server/src/routes/auth.ts`, 1. Current HTTP surface (authoritative line numbers), 6. Recommendations (cheap aliases vs intentional deviations), 7. Open questions for the orchestrator / Task 23, 8. Task 23 outcome (implemented), Explicitly out of scope (per the parallel plan), Keep as intentional deviations (document, don't implement) (+1 more)

### Community 141 - "migration30-whine-claim.test-int.ts"
Cohesion: 0.40
Nodes (5): dirs(), migrateAll(), MIGRATIONS_DIR, SCHEMA_FILE, SCRATCH_DB

### Community 142 - "M0-M1 Implementation Plan"
Cohesion: 0.29
Nodes (5): M0-M1 Implementation Brief, mysql-memory-server Integration Testing, BugActivity Audit Rows, M0-M1 Implementation Plan, truncateAll Per-test Reset

### Community 143 - "install.sh"
Cohesion: 0.52
Nodes (6): die(), info(), prompt(), install.sh script, success(), warn()

### Community 144 - "migration26-impersonation.test-int.ts"
Cohesion: 0.50
Nodes (4): dirs(), migrateAll(), MIGRATIONS_DIR, SCRATCH_DB

### Community 145 - "allowBuilds"
Cohesion: 0.29
Nodes (6): allowBuilds, bcrypt, esbuild, prisma, @prisma/engines, packages

### Community 146 - "properties.test.ts"
Cohesion: 0.40
Nodes (4): control, controls, flagFns, groupIds

### Community 147 - "API contract harness (Bugzilla 5.2 parity)"
Cohesion: 0.33
Nodes (5): API contract harness (Bugzilla 5.2 parity), Fixtures, Layout, Recording fixtures from the live 5.2 reference, Running the replay (offline, deterministic)

### Community 148 - "M7 — Importer and XML completeness"
Cohesion: 0.50
Nodes (4): M7 — Importer and XML completeness, Wave 34 (depends on 107), Wave 35 (depends on 108, 109), Wave 36 (depends on 110, 111)

### Community 152 - "M3 — Bug features"
Cohesion: 0.29
Nodes (7): M3 — Bug features, Wave 13 (depends on 44), Wave 14 (depends on 45–52), Wave 15 (depends on 53), Wave 16 (depends on 56–59), Wave 17 (depends on 60), Wave 18 (depends on 54–62)

### Community 153 - "M6 — API contracts"
Cohesion: 0.29
Nodes (7): M6 — API contracts, Wave 28 (depends on 94; extends task 2), Wave 29 (depends on 95–99), Wave 30 (depends on 100), Wave 31 (depends on 102, 103), Wave 32 (depends on 104, 105), Wave 33 (depends on 101, 106)

### Community 154 - "scripts"
Cohesion: 0.40
Nodes (5): scripts, dev, import, seed, test:integration

### Community 155 - "Importer fidelity harness (M0 task 3)"
Cohesion: 0.40
Nodes (4): Current state: MINIMAL DEV FIXTURE (intentionally red), Importer fidelity harness (M0 task 3), Regenerating the reference dump, Running

### Community 157 - "Bugzilla 5.2 Parity Matrix — Index"
Cohesion: 0.40
Nodes (5): Assessment progress, Bugzilla 5.2 Parity Matrix — Index, Owning milestone/task explanation, Scope definitions, Status of this index

### Community 158 - "bugVisibility.test.ts"
Cohesion: 0.22
Nodes (6): VisibilityControl, BugVisibilityContext, CONTROL_VALUES, distinctIds(), groupsAndOutsideUser(), userIdOutsideGroups()

### Community 160 - "scheduler.ts"
Cohesion: 0.17
Nodes (20): getPreferencesForUsers(), buildWhineMail(), claimTick(), MAIL_COLUMNS, nagStaleAssignees(), periodSlot(), releaseTick(), runDueWhines() (+12 more)

### Community 161 - "server/tsconfig.json"
Cohesion: 0.50
Nodes (3): extends, include, ../../tsconfig.base.json

### Community 164 - "M7 Notifications Brief"
Cohesion: 0.50
Nodes (3): Bugmail Composer, Email Preferences, M7 Notifications Brief

### Community 165 - "quicksearch.ts"
Cohesion: 0.38
Nodes (5): ChartField, FIELDS, isField(), parseQuickSearch(), SearchClause

### Community 166 - "shared/tsconfig.json"
Cohesion: 0.50
Nodes (3): extends, include, ../../tsconfig.base.json

### Community 178 - "enabled.test.ts"
Cohesion: 0.50
Nodes (3): ENV_KEYS, load(), saved

### Community 179 - "infra/params.ts"
Cohesion: 0.40
Nodes (5): INFRA_PARAMS, InfraParams, loadInfraParams(), perRequest, readInfraParams()

### Community 183 - "compose.test.ts"
Cohesion: 0.53
Nodes (4): compose(), install(), read(), readme()

### Community 184 - "M5 — Mail"
Cohesion: 0.33
Nodes (6): M5 — Mail, Wave 23 (depends on 82), Wave 24 (depends on 83–87), Wave 25 (depends on 88), Wave 26 (depends on 89), Wave 27 (depends on 90–93)

### Community 185 - "permissionRepository.ts"
Cohesion: 0.08
Nodes (45): runMailBeforeSendHooks(), errorEnvelope(), HttpError, registerErrorEnvelope(), showsDebug(), toStatus(), BugChange, sendBugMail() (+37 more)

### Community 187 - "Typezilla Parallel Plan — Full Bugzilla 5.2 Parity (pv3)"
Cohesion: 0.13
Nodes (14): M0 — Specification and harnesses, M4 — Search, lists and reports, M8 — Final checks, Risks and mitigations, Rules for every subagent prompt, Scope and acceptance criteria, Typezilla Parallel Plan — Full Bugzilla 5.2 Parity (pv3), Wave 19 (depends on 63) (+6 more)

### Community 189 - "booleanChart.properties.test.ts"
Cohesion: 0.40
Nodes (4): chart, condition, field, operator

## Knowledge Gaps
- **54 isolated node(s):** `../../tsconfig.base.json`, `RFC-4180`, `RFC-4180`, `RFC-4180`, `../../tsconfig.base.json` (+49 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 1454 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **22 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `prisma` connect `commentRepository.ts` to `flagTypeAdmin.test-int.ts`, `rest.ts`, `timeTrackingRepository.ts`, `standardReportRepository.ts`, `buglistFormats.ts`, `ref_vitest`, `bugGroupsDerivedRead.test-int.ts`, `adminCrud.ts`, `ValidationError`, `writers/customFields.ts`, `bugRepository.ts`, `requireAuth`, `ldap.ts`, `2026-11-20 — M0 Wave 1`, `compat.ts`, `createApiKeyFor`, `importWriters.ts`, `run.ts`, `importRun.ts`, `fixtures.ts`, `scheduler.ts`, `errors.ts`, `importPreflight.test-int.ts`, `mfaRepository.ts`, `ldapClient.ts`, `authRepository.ts`, `bugmail.ts`, `flagRepository.ts`, `infra/params.ts`, `radiusClient.ts`, `permissionRepository.ts`, `NotFoundError`, `systemParameterRepository.ts`, `mfaPersistence.test-int.ts`, `recoveryAfterFailures.test-int.ts`, `importWritersUsers.test-int.ts`, `services.test-int.ts`, `bugParityUpdate.test-int.ts`, `mfaPolicy.test-int.ts`, `createGroupRow`, `requireAdmin`, `mailQueueRetention.ts`, `seeAlsoUpdate.test-int.ts`, `seeAlsoRepository.ts`, `workflowRepository.ts`, `mfaLockEnforcement.test-int.ts`, `systemParameterRepository.ts`, `ref_mysql2`, `buglistPreferencesRepository.ts`, `usersAdmin.ts`, `createTaxonomy`, `bugParityUpdate.test-int.ts`, `setSystemParameter`, `fidelity.test-int.ts`?**
  _High betweenness centrality (0.073) - this node is a cross-community bridge._
- **Are the 11 inferred relationships involving `insertBug()` (e.g. with `makeBug()` and `makeBug()`) actually correct?**
  _`insertBug()` has 11 INFERRED edges - model-reasoned connections that need verification._
- **What connects `../../tsconfig.base.json`, `RFC-4180`, `RFC-4180` to the rest of the system?**
  _54 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `flagTypeAdmin.test-int.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.13071895424836602 - nodes in this community are weakly interconnected._
- **Why does `canSeeBug()` connect `permissions/index.ts` to `M1 — Security and data model`, `ProductGroupControlRecord`, `M1–M8 task index (from `docs/plans/pv3-019-parallel-plan.md`)`, `permissionRepository.ts`, `Typezilla Parallel Plan — Full Bugzilla 5.2 Parity (pv3)`, `run.ts`, `bugVisibility.test.ts`?**
  _High betweenness centrality (0.047) - this node is a cross-community bridge._
- **Should `rest.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.046171829339567504 - nodes in this community are weakly interconnected._
- **Why does `M1 — Security and data model` connect `M1 — Security and data model` to `Typezilla Parallel Plan — Full Bugzilla 5.2 Parity (pv3)`?**
  _High betweenness centrality (0.024) - this node is a cross-community bridge._