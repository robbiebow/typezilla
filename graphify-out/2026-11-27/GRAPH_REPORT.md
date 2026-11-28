# Graph Report - typezilla  (2026-11-27)

## Corpus Check
- 801 files · ~539,427 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 12 file(s) not represented in the graph (top: (none) 6, .example 2, .toml 1)

## Summary
- 4574 nodes · 13544 edges · 199 communities (184 shown, 15 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 312 edges (avg confidence: 0.9)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `8037e640`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- compat.ts
- customFieldRepository.ts
- releaseCheck.ts
- createCustomField
- ref_vitest
- voteSearch.test-int.ts
- pv2-018 Task 8 — Extension / REST compatibility recon
- firstParam
- actions.ts
- src/db.ts
- NotFoundError
- timeTrackingRepository.ts
- e2e/helpers.ts
- requireAuth
- xml.ts
- bugRepository.ts
- tabularReport.ts
- replay.contract.test-int.ts
- run.ts
- ReportBuilder
- shared/package.json
- paramAuth.ts
- repairs.ts
- bugs.ts
- rest.ts
- createUser
- importWriters.ts
- writers/customFields.ts
- schemas/bug.ts
- workflow.ts
- flagTypes.ts
- src/index.ts
- whineParity.test-int.ts
- mysql
- buglistPreferencesRepository.ts
- resolveUser
- importRun.ts
- attachmentTools.ts
- server/package.json
- mfaRepository.ts
- 2026-11-20 — M0 Wave 1
- mysqlReader.ts
- ldap.ts
- createGroupRow
- seriesRepository.ts
- attachmentRepository.ts
- transport.ts
- api.ts
- services.test-int.ts
- extensions/registry.ts
- dependencyRepository.ts
- MysqlSourceReader
- ref_node_fs
- web/package.json
- bz52.web
- Typezilla Rebuild Plan
- attachmentBase.ts
- seeAlso/index.ts
- transform/groups.ts
- services.test-int.ts
- ForbiddenError
- mfaPolicy.test-int.ts
- schemas/customFields.ts
- whineRepository.ts
- buglistLongFormat.ts
- m1Attachments.test.ts
- Bugzilla 5.2 Parameter Inventory (Reference Only)
- bugTokens.ts
- schemas/auth.ts
- depTree.test-int.ts
- directoryAccount.ts
- package.json
- bugmail.ts
- product.ts
- cadence.ts
- steps
- recoveryAfterFailures.test-int.ts
- siteParams.ts
- writers/taxonomy.ts
- buglistFormats.ts
- context.ts
- Typezilla Status
- next
- bugmailParityPreferences.test.ts
- xmlReader.ts
- compileChart
- parse.ts
- savedSearch.test.ts
- dataDriven.ts
- userListRepository.ts
- M6 Search and Bug Lists Brief
- mfaLockEnforcement.test-int.ts
- resolveRecipients
- permissions/index.ts
- writers/m4.ts
- Bugzilla 5.2 WebService Method Inventory (M0 task 1c)
- pv3 M4 — search, lists, reports, charts, requests, user pages
- adminUsers.test.ts
- scheduler.ts
- M2 Importer Implementation Brief
- importPrerequisites.test-int.ts
- authRepository.ts
- exports
- mfaPersistence.test-int.ts
- bugs/page.tsx
- userPreferenceRepository.ts
- bugmailTimeRedaction.test.ts
- flagTypeAdmin.test-int.ts
- bugmailVisibility.test.ts
- reports/page.tsx
- compilerOptions
- privateOnlyBugmail.test.ts
- migration31-auth-provider.test-int.ts
- booleanChart.ts
- bugmailDigest.test.ts
- ref_mysql2
- authSecurityHardening.test-int.ts
- nav/registry.ts
- M1–M8 task index (from `docs/plans/pv3-019-parallel-plan.md`)
- server/package.json
- M9 Implementation Brief — Web UI
- compilerOptions
- recoveryCounter.test-int.ts
- bugzilla-5.2-matrix.md
- systemParameterRepository.ts
- Typezilla
- M6 — API contracts
- writers/customFields.test.ts
- import/cli.ts
- i18n.ts
- transitions.test.ts
- FlagType
- watchUserRepository.ts
- getSystemParameterValues
- chartData.ts
- impersonation.test.ts
- flags.ts
- Typezilla Status
- Custom Field EAV Storage
- shadowDb.ts
- bugUserLastVisitRepository.ts
- migration30-whine-claim.test-int.ts
- M0-M1 Implementation Plan
- install.sh
- tabularReport.test.ts
- allowBuilds
- csv.properties.test.ts
- API contract harness (Bugzilla 5.2 parity)
- pv2-018 Task 23 — Bugzilla REST v1 compatibility layer
- Typezilla Parallel Plan — Full Bugzilla 5.2 Parity (pv3)
- server.ts
- M2 — Admin configuration
- bugmailParityAlternatives.test.ts
- markdown.ts
- scripts
- Importer fidelity harness (M0 task 3)
- charts.test-int.ts
- Bugzilla 5.2 Parity Matrix — Index
- commentRepository.ts
- chartData.test.ts
- scheduler.ts
- server/tsconfig.json
- BugVote Model
- bugVisibility.test.ts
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
- seeAlsoUpdate.test-int.ts
- bugParityUpdate.test-int.ts
- retentionScheduler.test.ts
- fidelity.test-int.ts
- ref_node_url
- dataDriven.ts
- timeTracking.spec.ts
- pagination.ts
- migration20-parity-fields.test-int.ts
- ProductGroupControlRecord
- bugGroupVisibilityHardening.test-int.ts
- coreAuth.test-int.ts
- createTaxonomy
- M3 — Bug features
- fieldValues.ts
- schemas/flag.ts
- openapi.test-int.ts
- infra/params.ts
- resolution.test.ts
- M5 — Mail
- properties.test.ts
- subpathExports.test.ts
- 2. Cross-cutting shape deltas (the expensive ones)

## God Nodes (most connected - your core abstractions)
1. `prisma` - 230 edges
2. `createUser()` - 226 edges
3. `createTaxonomy()` - 193 edges
4. `insertBug()` - 172 edges
5. `ValidationError` - 159 edges
6. `createGroupRow()` - 143 edges
7. `NotFoundError` - 139 edges
8. `buildApp()` - 134 edges
9. `addToGroup()` - 122 edges
10. `createApiKeyFor()` - 106 edges

## Surprising Connections (you probably didn't know these)
- `Corrections made during orchestrator verification` --references--> `BugStatus`  [INFERRED]
  docs/plans/pv3-019-execution.md → packages/shared/src/workflow/index.ts
- `Remaining review follow-ups` --references--> `BugChildTable`  [INFERRED]
  docs/plans/pv3-019-execution.md → apps/server/src/sanity/queries.ts
- `Remaining review follow-ups` --references--> `BugIdColumn`  [INFERRED]
  docs/plans/pv3-019-execution.md → apps/server/src/sanity/queries.ts
- `Wave 4 (depends on 3)` --references--> `LdapAuthProvider`  [INFERRED]
  docs/plans/pv2-018-parallel-plan.md → apps/server/src/auth/providers/ldap.ts
- `3. Bug routes and response shapes` --references--> `fromBugzillaBugInput()`  [INFERRED]
  docs/plans/pv2-018-task23-compat.md → apps/server/src/routes/compatAdapters.ts

## Import Cycles
- 2-file cycle: `apps/server/src/repositories/bugRepository.ts -> apps/server/src/repositories/timeTrackingRepository.ts -> apps/server/src/repositories/bugRepository.ts`
- 2-file cycle: `packages/shared/src/permissions/bugVisibility.ts -> packages/shared/src/permissions/index.ts -> packages/shared/src/permissions/bugVisibility.ts`
- 3-file cycle: `apps/server/src/repositories/bugRepository.ts -> apps/server/src/repositories/timeTrackingRepository.ts -> apps/server/src/repositories/reportRepository.ts -> apps/server/src/repositories/bugRepository.ts`
- 3-file cycle: `apps/server/src/notifications/bugmail.ts -> apps/server/src/repositories/timeTrackingRepository.ts -> apps/server/src/repositories/bugRepository.ts -> apps/server/src/notifications/bugmail.ts`
- 3-file cycle: `apps/server/src/repositories/bugRepository.ts -> apps/server/src/repositories/timeTrackingRepository.ts -> apps/server/src/repositories/savedSearchRepository.ts -> apps/server/src/repositories/bugRepository.ts`
- 4-file cycle: `apps/server/src/notifications/bugmail.ts -> apps/server/src/repositories/timeTrackingRepository.ts -> apps/server/src/repositories/reportRepository.ts -> apps/server/src/repositories/bugRepository.ts -> apps/server/src/notifications/bugmail.ts`
- 4-file cycle: `apps/server/src/repositories/bugRepository.ts -> apps/server/src/repositories/timeTrackingRepository.ts -> apps/server/src/repositories/reportRepository.ts -> apps/server/src/repositories/savedSearchRepository.ts -> apps/server/src/repositories/bugRepository.ts`
- 4-file cycle: `apps/server/src/notifications/bugmail.ts -> apps/server/src/repositories/timeTrackingRepository.ts -> apps/server/src/repositories/savedSearchRepository.ts -> apps/server/src/repositories/bugRepository.ts -> apps/server/src/notifications/bugmail.ts`
- 5-file cycle: `apps/server/src/notifications/bugmail.ts -> apps/server/src/repositories/timeTrackingRepository.ts -> apps/server/src/repositories/reportRepository.ts -> apps/server/src/repositories/savedSearchRepository.ts -> apps/server/src/repositories/bugRepository.ts -> apps/server/src/notifications/bugmail.ts`

## Hyperedges (group relationships)
- **Post-v1 milestone sequence M1-M5** — docs_plans_pv1_011_post_v1_brief_m1_parity_fields, docs_plans_pv1_011_post_v1_brief_m2_importer, docs_plans_pv1_011_post_v1_brief_m3_custom_fields, docs_plans_pv1_011_post_v1_brief_m4_reports_whining, docs_plans_pv1_011_post_v1_brief_m5_voting [EXTRACTED 1.00]
- **v1 rebuild milestone briefs implementing the rebuild plan** — docs_plans_v1_001_typezilla_rebuild_rebuild_plan, docs_plans_v1_002_m0_m1_brief_m0_m1_brief, docs_plans_v1_003_m2_brief_identity_sessions, docs_plans_v1_004_m3_brief_permission_engine_brief, docs_plans_v1_005_m4_brief_bug_lifecycle_brief, docs_plans_v1_006_m5_brief_attachments_flags_brief, docs_plans_v1_007_m6_brief_search_brief, docs_plans_v1_008_m7_brief_notifications_brief, docs_plans_v1_009_m8_brief_rest_hardening_brief [EXTRACTED 1.00]
- **Whining feature stack: scheduler, at-most-once sends, user-facing docs** — readme_whining, docs_plans_pv1_014_m4_brief_whine_scheduler, docs_plans_pv1_014_m4_brief_at_most_once_sends [INFERRED 0.85]

## Communities (199 total, 15 thin omitted)

### Community 0 - "compat.ts"
Cohesion: 0.12
Nodes (40): logout(), body(), bugNames(), COMPAT_COLUMNS, compatRoutes(), parseIdOrAlias(), Query, queryInt() (+32 more)

### Community 1 - "customFieldRepository.ts"
Cohesion: 0.10
Nodes (30): addCustomFieldOption(), afterValue(), assertField(), assertProductsExist(), assertVisibilityControl(), beforeValue(), CustomFieldOptionPatch, customFieldOptionPatchSchema (+22 more)

### Community 2 - "releaseCheck.ts"
Cohesion: 0.29
Nodes (9): CacheConfig, cacheGet(), cacheKey(), cacheSet(), exchange(), pickServer(), fetchText(), lastAttempt (+1 more)

### Community 3 - "createCustomField"
Cohesion: 0.07
Nodes (17): createCustomField(), invalidate(), authedHeaders(), seed(), mkFields(), authHeaders(), mkFields(), authHeaders() (+9 more)

### Community 4 - "ref_vitest"
Cohesion: 0.05
Nodes (39): buildApp(), firstHeader(), loggerConfig(), normalize(), resolveClientIp(), createSessionFor(), loginAs(), fixtureSql() (+31 more)

### Community 5 - "voteSearch.test-int.ts"
Cohesion: 0.36
Nodes (5): authed(), marker(), setup(), setVotes(), votesSum()

### Community 6 - "pv2-018 Task 8 — Extension / REST compatibility recon"
Cohesion: 0.14
Nodes (13): 1.2 `/rest/*` in `apps/server/src/routes/products.ts`, 1.3 Non-`/rest` in `apps/server/src/routes/auth.ts`, 1. Current HTTP surface (authoritative line numbers), 4. Extension-hook seams (the shortlist for Task 18), 6. Recommendations (cheap aliases vs intentional deviations), 7. Open questions for the orchestrator / Task 23, 8. Task 23 outcome (implemented), Explicitly out of scope (per the parallel plan) (+5 more)

### Community 7 - "firstParam"
Cohesion: 0.08
Nodes (77): ActivatePage(), Classification, ClassificationsPage(), CustomFieldsPage(), Named, FlagTypesPage(), Keyword, KeywordsPage() (+69 more)

### Community 8 - "actions.ts"
Cohesion: 0.05
Nodes (76): Classification, Product, Comment(), CommentBody(), CommentData, Activity, CommentRow, Flag (+68 more)

### Community 9 - "src/db.ts"
Cohesion: 0.06
Nodes (38): adapter, primary, prisma, clearSentMails(), getSentMails(), updateBug(), setPreference(), changeEmail() (+30 more)

### Community 10 - "NotFoundError"
Cohesion: 0.06
Nodes (80): ConflictError, NotFoundError, mapAliasConflict(), createClassification(), deleteClassification(), listClassifications(), updateClassification(), assertComponent() (+72 more)

### Community 11 - "timeTrackingRepository.ts"
Cohesion: 0.08
Nodes (30): CustomFieldView, AxisDef, buildReportSelect(), combinedReportSelect(), customAxisExtractor(), customGroupValue(), CustomValueRow, makeAxisExtractor() (+22 more)

### Community 12 - "e2e/helpers.ts"
Cohesion: 0.11
Nodes (9): getActivationToken(), ADMIN, API, loginAs(), PASSWORD, USER, bugIds, createdBugs (+1 more)

### Community 13 - "requireAuth"
Cohesion: 0.08
Nodes (34): headerName(), headerValue(), resolveEnvUser(), USER_SELECT, fastify, FastifyRequest, requireAuth(), resolveUser() (+26 more)

### Community 14 - "xml.ts"
Cohesion: 0.09
Nodes (35): ATTACHMENT_CONTAINERS, ATTACHMENT_SCALARS, AttachmentRow, BUG_CONTAINERS, BUG_SCALARS, BugRow, buildTree(), CcRow (+27 more)

### Community 15 - "bugRepository.ts"
Cohesion: 0.04
Nodes (91): applyCcs(), bugIdFromField(), EmailActor, EmailInResult, KNOWN_FIELDS, parsePrivateFlag(), processEmailMessage(), resolveAssignee() (+83 more)

### Community 16 - "tabularReport.ts"
Cohesion: 0.12
Nodes (27): parseChart(), tabularQuery, tabularReportRoutes(), RFC-4180, aggregateRows(), chartHeight(), crc32(), CRC_TABLE (+19 more)

### Community 17 - "replay.contract.test-int.ts"
Cohesion: 0.17
Nodes (14): ContractCase, ContractFixture, loadFixtures(), normalizeVolatile(), typezillaPath(), VOLATILE, VOLATILE_KEYS, ADMIN (+6 more)

### Community 18 - "run.ts"
Cohesion: 0.12
Nodes (26): PreflightError, DRY_RUN_TABLES, ImportStageError, runImport(), mapCommentTags(), mapFlagTarget(), mapGroupInheritance(), planParameters() (+18 more)

### Community 19 - "ReportBuilder"
Cohesion: 0.06
Nodes (20): EntityCounts, ImportReport, ImportWarning, ReportBuilder, loadParamsWriter(), loadValuesTransform(), loadValuesWriter(), statusRows (+12 more)

### Community 20 - "shared/package.json"
Cohesion: 0.19
Nodes (12): dependencies, zod@^4.6.7, devDependencies, fast-check@^4.10.2, @types/node@^26.6.6, typescript@^5.9.3, name, private (+4 more)

### Community 21 - "paramAuth.ts"
Cohesion: 0.10
Nodes (25): AuthProvider, fastify, FastifyInstance, getAuthProvider(), ldapEnvConfig(), parseRoleMap(), LDAP_PARAMS, ldapOverrides() (+17 more)

### Community 22 - "repairs.ts"
Cohesion: 0.14
Nodes (21): ascending(), bugIdsWhere(), runSanityChecks(), SanityProblem, BUG_CHILD_TABLES, BugChildTable, BugIdColumn, deleteOrphanedRows() (+13 more)

### Community 23 - "bugs.ts"
Cohesion: 0.08
Nodes (28): ACTIVITY_FIELD_NAMES, ActivityLookups, ActivityRow, EMAIL_FIELDS, mapActivity(), BugRow, attachIdFromExtraData(), CommentRow (+20 more)

### Community 24 - "rest.ts"
Cohesion: 0.04
Nodes (71): getAttachment(), addCc(), listCc(), removeCc(), cloneCustomFieldValues(), customFieldValue(), customFieldValues(), getBug() (+63 more)

### Community 25 - "createUser"
Cohesion: 0.04
Nodes (39): FIXTURES_DIR, SeedContext, SEEDS, seedUser(), createApiKeyFor(), createUser(), authed(), authed() (+31 more)

### Community 26 - "importWriters.ts"
Cohesion: 0.13
Nodes (28): bugBatch(), Ctx, fetchFixtureBlob(), FIXTURE_BLOBS, importAttachments(), importBugs(), importTaxonomy(), importThroughBugs() (+20 more)

### Community 27 - "writers/customFields.ts"
Cohesion: 0.08
Nodes (27): existing(), ids(), runPreflight(), SourceReader, CustomFieldType, inferType(), isBoolean(), isDate() (+19 more)

### Community 28 - "schemas/bug.ts"
Cohesion: 0.10
Nodes (13): CodedHttpError, invalidToken(), massChangeRoutes(), massIds, massPatchSchema, alias, CreateBugInput, createBugSchema (+5 more)

### Community 29 - "workflow.ts"
Cohesion: 0.09
Nodes (18): BugLookups, mapBug(), mapBugTime(), MappedSeeAlso, SeeAlsoRow, KNOWN_RESOLUTIONS, KNOWN_STATUSES, mapResolution() (+10 more)

### Community 30 - "flagTypes.ts"
Cohesion: 0.20
Nodes (17): addFlagExclusion(), addFlagInclusion(), addTarget(), assertApplies(), ccAddresses(), FlagTypePatch, isMemberOf(), removeFlagExclusion() (+9 more)

### Community 31 - "src/index.ts"
Cohesion: 0.04
Nodes (57): CustomFieldInputs(), EDITABLE_RESOLUTIONS, EditBug, EditForm(), EditProductOption, BugPage(), BugTimes, isTimeMember() (+49 more)

### Community 32 - "whineParity.test-int.ts"
Cohesion: 0.04
Nodes (33): createSavedSearch(), assignBugToGroup(), createBugGroupRow(), restrictedPairFixture(), seedDueWhineOn(), authed(), cleanupProductIds, authed() (+25 more)

### Community 33 - "mysql"
Cohesion: 0.05
Nodes (37): context, dockerfile, mailpit, mysql, DATABASE_URL, HOST, MYSQL_DATABASE, MYSQL_PASSWORD (+29 more)

### Community 34 - "buglistPreferencesRepository.ts"
Cohesion: 0.18
Nodes (12): BuglistPreferences, BuglistPreferencesPatch, BuglistSortKey, decodeColumns(), decodeSort(), getBuglistPreferences(), updateBuglistPreferences(), buglistPreferencesRoutes() (+4 more)

### Community 35 - "resolveUser"
Cohesion: 0.18
Nodes (15): deepestLevel(), DependencyTree, DependencyTreeNode, getDependencyTree(), MAX_TREE_BUGS, parseTreeControls(), buildDependencyGraphDot(), dependencyGraphRoutes() (+7 more)

### Community 36 - "importRun.ts"
Cohesion: 0.07
Nodes (31): failingSource(), fakeSource(), FakeSourceOptions, fullColumns(), Row, SchemaColumn, FROZEN, importOptions() (+23 more)

### Community 37 - "attachmentTools.ts"
Cohesion: 0.09
Nodes (25): byteLength(), diffPostImages(), displayPath(), escapeHtml(), fileKey(), FileState, hunkHeader(), InterdiffOptions (+17 more)

### Community 38 - "server/package.json"
Cohesion: 0.08
Nodes (35): dependencies, bcrypt@^6.0.0, fastify@^5.12.7, @fastify/cookie@^11.1.3, @fastify/multipart@^10.1.5, @fastify/rate-limit@^11.2.1, @fastify/swagger@^9.9.2, @fastify/swagger-ui@^6.1.2 (+27 more)

### Community 39 - "mfaRepository.ts"
Cohesion: 0.11
Nodes (38): base32Decode(), base32Encode(), generateTotpSecret(), otpauthUrl(), totpAt(), RFC-6238, verifyTotp(), verifyTotpStep() (+30 more)

### Community 40 - "2026-11-20 — M0 Wave 1"
Cohesion: 0.10
Nodes (19): 2026-11-20 — M0 Wave 1, Corrections made during orchestrator verification, M1 execution and first gate, M2 implementation and working gate, M3 hardening wave and milestone gate (2026-11-25), M3 task 53 + 52 — schema slice and importer M3 (2026-11-22), Next work, Next work (+11 more)

### Community 41 - "mysqlReader.ts"
Cohesion: 0.16
Nodes (15): EXPECTED_CHARSET, PreflightIssue, PreflightResult, COLUMN_ALTERNATES, OPTIONAL_FIELDDEFS_COLUMNS, OPTIONAL_SOURCE_COLUMNS, OPTIONAL_SOURCE_TABLES, SELECT_ALTERNATES (+7 more)

### Community 42 - "ldap.ts"
Cohesion: 0.06
Nodes (52): bind(), boundConnections, cacheKey(), Connection, encodeLength(), enumerated(), integer(), ldapMessage() (+44 more)

### Community 43 - "createGroupRow"
Cohesion: 0.04
Nodes (69): createAttachment(), setSystemParameter(), addToGroup(), createGroupRow(), setControl(), Taxonomy, decoyFixture(), file() (+61 more)

### Community 44 - "seriesRepository.ts"
Cohesion: 0.05
Nodes (66): CollectResult, collectStats(), isRealCalendarDate(), lockName(), OLD_DATASETS, OPEN_DATASETS, RESOLVED_DATASETS, runCollection() (+58 more)

### Community 45 - "attachmentRepository.ts"
Cohesion: 0.10
Nodes (36): assertAttachmentSize(), assertAttachmentVisible(), authorizeAttachmentEdit(), deleteAttachment(), FIELD_NAMES, isAdminMember(), markObsolete(), setObsolete() (+28 more)

### Community 46 - "transport.ts"
Cohesion: 0.20
Nodes (17): claimable(), createEnvTransport(), deliver(), flushMailQueue(), getTransport(), isOn(), MailTransport, readParam() (+9 more)

### Community 47 - "api.ts"
Cohesion: 0.16
Nodes (14): GET(), GET(), FORMATS, GET(), FORMATS, GET(), POST(), POST() (+6 more)

### Community 48 - "services.test-int.ts"
Cohesion: 0.12
Nodes (4): ENV_VARS, PARAMS, radiusAccept(), startRadiusServer()

### Community 49 - "extensions/registry.ts"
Cohesion: 0.10
Nodes (17): bugAfterUpdate, BugAfterUpdateContext, bugBeforeUpdate, BugBeforeUpdateContext, HookHandler, hooks, HookUnregister, HookVetoError (+9 more)

### Community 50 - "dependencyRepository.ts"
Cohesion: 0.11
Nodes (39): ActorContext, currentActor(), currentRequestId(), runWithActor(), storage, ActivityChange, activityEntry(), activityValue() (+31 more)

### Community 51 - "MysqlSourceReader"
Cohesion: 0.26
Nodes (3): isCfName(), MysqlSourceReader, q()

### Community 52 - "ref_node_fs"
Cohesion: 0.07
Nodes (16): FeatureRouteModule, featureRoutes(), loadFeatureRouteModules(), fixtureDir, findForbiddenImports(), IMPORT_DIR, specifiers(), tsFiles() (+8 more)

### Community 53 - "web/package.json"
Cohesion: 0.10
Nodes (24): dependencies, next@^16.4.6, react@^19.3.1, react-dom@^19.3.1, @typezilla/shared@workspace:*, devDependencies, mysql2@^3.24.6, @playwright/test@^1.64.1 (+16 more)

### Community 54 - "bz52.web"
Cohesion: 0.09
Nodes (22): context, dockerfile, build, environment, image, tmpfs, volumes, build (+14 more)

### Community 55 - "Typezilla Rebuild Plan"
Cohesion: 0.09
Nodes (18): Permission Engine Design, Typezilla Rebuild Plan, Monorepo Layout, Test Strategy, Bug Workflow State Machine, M2 Identity and Sessions Brief, Permission Property Invariants, M3 Permission Engine Brief (+10 more)

### Community 56 - "attachmentBase.ts"
Cohesion: 0.15
Nodes (23): listAttachments(), AttachmentBaseConfig, AttachmentBaseRequest, buildAppBaseRedirect(), buildAttachmentBaseRedirect(), DEFAULT_PORTS, isAttachmentBaseHost(), sameHost() (+15 more)

### Community 57 - "seeAlso/index.ts"
Cohesion: 0.12
Nodes (19): safeHref(), SeeAlso(), trackerOf(), addSeeAlsoAction(), appendQuotedReply(), quoteCommentReply(), classifyTracker(), invalid() (+11 more)

### Community 58 - "transform/groups.ts"
Cohesion: 0.19
Nodes (13): CONTROL_VALUES, flattenGroups(), GroupGroupRow, GroupRow, mapGroup(), mapGroupName(), UserGroupRow, mapUser() (+5 more)

### Community 59 - "services.test-int.ts"
Cohesion: 0.12
Nodes (21): mysql-memory-server@^1.17.0, bootStandalone(), bootWorkerDb(), defaultDeps, MySQLDB, resolveWorkerId(), schemaNameForWorker(), schemaNameFromUrl() (+13 more)

### Community 60 - "ForbiddenError"
Cohesion: 0.10
Nodes (32): ForbiddenError, BugListQuery, ListBugsOptions, BUG_VISIBILITY_SELECT, bugGroupAllCondition(), bugGroupVisibilityCondition(), BugVisibilityRow, getUserGroupIds() (+24 more)

### Community 61 - "mfaPolicy.test-int.ts"
Cohesion: 0.23
Nodes (11): base32Decode(), codeFor(), createAdmin(), enrollAndActivate(), post(), put(), requireMfa(), STEP (+3 more)

### Community 62 - "schemas/customFields.ts"
Cohesion: 0.07
Nodes (32): buildCustomFieldsSchema(), CUSTOM_FIELD_TYPES, CustomFieldInput, customFieldInputSchema, customFieldNameSchema, CustomFieldOptionInput, customFieldOptionInputSchema, CustomFieldType (+24 more)

### Community 63 - "whineRepository.ts"
Cohesion: 0.18
Nodes (19): getSetting(), getSettingValue(), listSettings(), SELECT, setSettingDefault(), deleteUser(), present(), searchUsers() (+11 more)

### Community 64 - "buglistLongFormat.ts"
Cohesion: 0.17
Nodes (18): listAllBugs(), buglistLongFormatRoutes(), longFormatQuery, parseLongFormatChart(), buglistTimeSummaryRoutes(), parseTimeSummaryChart(), timeSummaryQuery, buglistLongHtml() (+10 more)

### Community 65 - "m1Attachments.test.ts"
Cohesion: 0.21
Nodes (8): AttachmentRow, mapAttachment(), AttachmentInput, writeAttachment(), harness(), lookups, lookups, row

### Community 66 - "Bugzilla 5.2 Parameter Inventory (Reference Only)"
Cohesion: 0.11
Nodes (19): Bugzilla 5.2 Parameter Inventory (Reference Only), Counts, Panel: Admin (`Bugzilla/Config/Admin.pm`, sortkey 200) — 4 parameters, Panel: Advanced (`Bugzilla/Config/Advanced.pm`, sortkey 1700) — 4 parameters, Panel: Attachment (`Bugzilla/Config/Attachment.pm`, sortkey 400) — 5 parameters, Panel: Auth (`Bugzilla/Config/Auth.pm`, sortkey 300) — 14 parameters, Panel: BugChange (`Bugzilla/Config/BugChange.pm`, sortkey 500) — 7 parameters, Panel: BugFields (`Bugzilla/Config/BugFields.pm`, sortkey 600) — 10 parameters (+11 more)

### Community 67 - "bugTokens.ts"
Cohesion: 0.20
Nodes (18): assertTokenSecretConfigured(), canonicalIds(), decode(), encode(), expiresAt(), issueMassToken(), issueUpdateToken(), resolveTokenSecret() (+10 more)

### Community 68 - "schemas/auth.ts"
Cohesion: 0.17
Nodes (13): activateSchema, createApiKeySchema, emailChangeSchema, forgotPasswordSchema, LoginInput, loginSchema, passwordPolicy(), RegisterInput (+5 more)

### Community 69 - "depTree.test-int.ts"
Cohesion: 0.36
Nodes (7): configureDot(), link(), makeBugs(), makeFakeDot(), restrictedDependencyFixture(), threeLevelChain(), twoDeepChain()

### Community 70 - "directoryAccount.ts"
Cohesion: 0.16
Nodes (15): INVALID_CREDENTIALS, isLocalAccount(), signInDirectoryAccount(), loginInput, RadiusConfig, attribute(), hidePassword(), md5() (+7 more)

### Community 71 - "package.json"
Cohesion: 0.12
Nodes (17): devDependencies, typescript@^5.9.3, vitest@^5.0.5, typescript, vitest, name, packageManager, private (+9 more)

### Community 72 - "bugmail.ts"
Cohesion: 0.08
Nodes (32): runMailBeforeSendHooks(), BugChange, claimableDigest(), determineEvent(), DigestEntry, digestSchedulerEnabled(), escapeHtml(), EventType (+24 more)

### Community 73 - "product.ts"
Cohesion: 0.27
Nodes (7): createProductSchema, GROUP_CONTROLS, groupControlSchema, productGroupControlSchema, votePolicySchema, BugVoteCount, castVoteSchema

### Community 74 - "cadence.ts"
Cohesion: 0.27
Nodes (7): isDue(), isoDayOfWeek(), nextDueAfter(), slotOn(), WhineScheduleSpec, daily, load()

### Community 75 - "steps"
Cohesion: 0.09
Nodes (28): runs-on, steps, jobs, e2e, security, test, name, on (+20 more)

### Community 76 - "recoveryAfterFailures.test-int.ts"
Cohesion: 0.26
Nodes (10): base32Decode(), codeFor(), enrollAndActivate(), fourWrongTotp(), passwordLoginForMfa(), post(), STEP, T0 (+2 more)

### Community 77 - "siteParams.ts"
Cohesion: 0.21
Nodes (12): DISPLAY_PARAMS, escapeHtml(), fastify, FastifyRequest, isAdmin(), maskEmails(), pathOf(), PUBLIC_PREFIXES (+4 more)

### Community 78 - "writers/taxonomy.ts"
Cohesion: 0.12
Nodes (17): mapControlValue(), diffVisibility(), GroupControlRow, mapGroupControl(), ClassificationRow, mapClassification(), Named, TaxonomyInput (+9 more)

### Community 79 - "buglistFormats.ts"
Cohesion: 0.10
Nodes (28): baseUrlFor(), buglistFormatRoutes(), contentType(), Format, formatQuery, FORMATS, parseChart(), REQUIRED_COLUMNS (+20 more)

### Community 80 - "context.ts"
Cohesion: 0.09
Nodes (26): Condition, FIELDS, IGNORED, NamedQueryRow, CommentTagInput, writeCommentTags(), loadMap(), MapDb (+18 more)

### Community 81 - "Typezilla Status"
Cohesion: 0.17
Nodes (11): M1 Parity Fields and Audit Completeness, M2 Bugzilla 5 Importer, M4 Reports and Whining, M5 Voting, Post-v1 Implementation Plan, M4 Outcome Notes, M4 Reports and Whining Brief, M5 Review Follow-ups (+3 more)

### Community 82 - "next"
Cohesion: 0.06
Nodes (24): config, SiblingPatch, ToolAttachment, ToolsResponse, AdvancedSearchForm(), AdvancedSearchFormProps, ConditionRow, EMPTY_ROW (+16 more)

### Community 83 - "bugmailParityPreferences.test.ts"
Cohesion: 0.18
Nodes (7): events, EVT, getPreferencesForUsers, REL, roles, sendMail, state

### Community 84 - "xmlReader.ts"
Cohesion: 0.22
Nodes (6): SchemaInfo, SourceRow, XmlSourceReader, DEFAULT_KEYWORD_IDS, DependencyRow, ParsedBug

### Community 85 - "compileChart"
Cohesion: 0.10
Nodes (16): booleanChartSchema, CHART_FIELDS, compileChart(), OPERATORS, one(), single(), chart, condition (+8 more)

### Community 86 - "parse.ts"
Cohesion: 0.18
Nodes (20): EmailCliDeps, Out, runEmailCli(), RFC-2822, collectParts(), decodeAttachmentBody(), decodeQuotedPrintable(), decodeText() (+12 more)

### Community 87 - "savedSearch.test.ts"
Cohesion: 0.18
Nodes (6): row, users, load(), collectWarnings(), Warning, lookups

### Community 88 - "dataDriven.ts"
Cohesion: 0.23
Nodes (11): assertNoStrandedBugs(), getWorkflowDefinition(), pairKey(), saveWorkflowDefinition(), WorkflowDb, DEFAULT_WORKFLOW, transitionMatrix(), validateWorkflowDefinition() (+3 more)

### Community 89 - "userListRepository.ts"
Cohesion: 0.13
Nodes (16): BUG_SELECT, listPersonalBugs(), listPersonalRequests(), listPersonalVotes(), Paged, PersonalBugRole, PersonalBugRow, PersonalRequestRole (+8 more)

### Community 90 - "M6 Search and Bug Lists Brief"
Cohesion: 0.15
Nodes (9): Whine Scheduler, Boolean Chart Query Builder, CSV Export Function, Quicksearch Parser, Saved Searches, M6 Search and Bug Lists Brief, CSV Export, Grouped-Count Reports (+1 more)

### Community 91 - "mfaLockEnforcement.test-int.ts"
Cohesion: 0.26
Nodes (10): base32Decode(), codeFor(), enrollAndActivate(), lockOutViaWrongTotp(), passwordLoginForMfa(), post(), STEP, T0 (+2 more)

### Community 92 - "resolveRecipients"
Cohesion: 0.13
Nodes (11): BugForRecipients, ComponentWatcher, RecipientOptions, resolveRecipients(), sendMail, state, bug, recipientsFor() (+3 more)

### Community 93 - "permissions/index.ts"
Cohesion: 0.14
Nodes (18): M1 — Security and data model, Wave 2 (depends on 3, 5, 7), Wave 3 (depends on 8–13), Wave 4 (depends on 14, 15), Wave 5 (depends on 17), Wave 6 (depends on 16–20), BugVisibilityContext, canSeeBug() (+10 more)

### Community 94 - "writers/m4.ts"
Cohesion: 0.21
Nodes (19): asUtcDate(), BugUserLastVisitRow, CategoryGroupMapRow, NamedqueryFooterLinkRow, NamedqueryGroupMapRow, ProfileSettingRow, SeriesDataRow, seriesDate() (+11 more)

### Community 95 - "Bugzilla 5.2 WebService Method Inventory (M0 task 1c)"
Cohesion: 0.15
Nodes (13): Bugzilla 5.2 WebService Method Inventory (M0 task 1c), Bugzilla::WebService::Bug, Bugzilla::WebService::BugUserLastVisit, Bugzilla::WebService::Bugzilla, Bugzilla::WebService::Classification, Bugzilla::WebService::Component, Bugzilla::WebService::FlagType, Bugzilla::WebService::Group (+5 more)

### Community 96 - "pv3 M4 — search, lists, reports, charts, requests, user pages"
Cohesion: 0.12
Nodes (15): Checklist, M4 gate — PASS (2026-11-27), Progress log, pv3 M4 — search, lists, reports, charts, requests, user pages, Scope and reference, Slice order, Wave 1 — request queue (2026-11-25), Wave 2 — most-frequently-reported (2026-11-25) (+7 more)

### Community 97 - "adminUsers.test.ts"
Cohesion: 0.25
Nodes (6): ADMIN, adminSession, db, inject(), plebSession, USER

### Community 99 - "M2 Importer Implementation Brief"
Cohesion: 0.18
Nodes (9): Bugzilla 5 Test Fixture, Golden Import Snapshot, ImportMap Id Mapping, Import Report, M2 Importer Implementation Brief, M2 Outcome Notes, Import Preflight Checks, Source Charset Modes (+1 more)

### Community 100 - "importPrerequisites.test-int.ts"
Cohesion: 0.33
Nodes (5): CORE_GROUPS, ensureCoreGroups(), runSeed(), USER_PREFERENCE_CATALOG, CORE

### Community 101 - "authRepository.ts"
Cohesion: 0.11
Nodes (32): sessionCookieSettings(), activateUser(), AUTH_PROVIDER_LOCAL, bcryptRounds(), confirmEmailChange(), createApiKey(), forgotPassword(), getDummyHash() (+24 more)

### Community 102 - "exports"
Cohesion: 0.15
Nodes (13): exports, ./charts/tabularReport, ./i18n, ./import/xml, ./params, ./patch, ./permissions, ./permissions/bugVisibility (+5 more)

### Community 103 - "mfaPersistence.test-int.ts"
Cohesion: 0.24
Nodes (9): base32Decode(), codeFor(), enrollAndActivate(), passwordLoginForMfa(), post(), STEP, T0, totpAt() (+1 more)

### Community 104 - "bugs/page.tsx"
Cohesion: 0.17
Nodes (14): BugRow, MassChangeTable(), BugListPage(), BuglistPreferences, columnsParam(), resolveColumns(), resolveSort(), SortKey (+6 more)

### Community 105 - "userPreferenceRepository.ts"
Cohesion: 0.33
Nodes (14): assertKnownSetting(), buildRow(), catalogEntry(), definitionOrThrow(), getUserPreference(), listUserPreferences(), readRow(), resetUserPreference() (+6 more)

### Community 107 - "flagTypeAdmin.test-int.ts"
Cohesion: 0.10
Nodes (11): createVersion(), apiUser(), BINARY, MailOptions, SERVER_DIR, anyVersion(), authed(), makeGroupedType() (+3 more)

### Community 109 - "reports/page.tsx"
Cohesion: 0.12
Nodes (15): GROUP_BY_FIELDS, Report, ReportGroup, SavedSearch, TabularPage, TabularTable, TimeReport, TimeReportGroup (+7 more)

### Community 110 - "compilerOptions"
Cohesion: 0.18
Nodes (10): compilerOptions, allowJs, incremental, jsx, moduleResolution, plugins, exclude, extends (+2 more)

### Community 112 - "migration31-auth-provider.test-int.ts"
Cohesion: 0.40
Nodes (5): dirs(), migrateAll(), MIGRATIONS_DIR, SCHEMA_FILE, SCRATCH_DB

### Community 113 - "booleanChart.ts"
Cohesion: 0.12
Nodes (22): BooleanChartGroup, BugWhere, ChartField, compileCondition(), compileConditionLeaf(), compileCustomCondition(), Condition, conditionSchema (+14 more)

### Community 114 - "bugmailDigest.test.ts"
Cohesion: 0.22
Nodes (4): digestApi, getUserPreferenceMock, sendMail, state

### Community 115 - "ref_mysql2"
Cohesion: 0.06
Nodes (39): FIXTURE_DIR, fixtureDbName(), loadBugzillaFixture(), scratchDbName(), startMysqlOnceForWorker(), BRIEF_TABLES, Fixture, load() (+31 more)

### Community 116 - "authSecurityHardening.test-int.ts"
Cohesion: 0.24
Nodes (9): base32Decode(), codeFor(), enrollAndActivate(), passwordLoginForMfa(), post(), STEP, T0, totpAt() (+1 more)

### Community 117 - "nav/registry.ts"
Cohesion: 0.36
Nodes (6): navItems, loadNavItems(), NavItemModule, navItemsFor(), NavAudience, NavItem

### Community 118 - "M1–M8 task index (from `docs/plans/pv3-019-parallel-plan.md`)"
Cohesion: 0.20
Nodes (10): M0 — Specification and harnesses (tasks 1–7), M1–M8 task index (from `docs/plans/pv3-019-parallel-plan.md`), M1 — Security and data model (tasks 8–21), M2 — Admin configuration (tasks 22–44), M3 — Bug features (tasks 45–63), M4 — Search, lists and reports (tasks 64–82), M5 — Mail (tasks 83–94), M6 — API contracts (tasks 95–107) (+2 more)

### Community 119 - "server/package.json"
Cohesion: 0.22
Nodes (9): devDependencies, @types/bcrypt@^6.0.0, @types/nodemailer@^8.0.2, typescript@^5.9.3, vitest@^5.0.5, typescript, vitest, @types/bcrypt (+1 more)

### Community 120 - "M9 Implementation Brief — Web UI"
Cohesion: 0.14
Nodes (12): SEED_PASSWORD, startMysqlOnce(), API_PORT, globalSetup(), Conventions, Environment variables for apps/web, M9 Implementation Brief — Web UI, New packages in apps/web (+4 more)

### Community 121 - "compilerOptions"
Cohesion: 0.20
Nodes (9): compilerOptions, esModuleInterop, forceConsistentCasingInFileNames, module, moduleResolution, noEmit, skipLibCheck, strict (+1 more)

### Community 122 - "recoveryCounter.test-int.ts"
Cohesion: 0.24
Nodes (9): base32Decode(), codeFor(), enrollAndActivate(), passwordLoginForMfa(), post(), STEP, T0, totpAt() (+1 more)

### Community 123 - "bugzilla-5.2-matrix.md"
Cohesion: 0.22
Nodes (4): Bugzilla 5.2 Reference Inventory — CGI Scripts, email_in.pl, and User Settings, Root CGI scripts and email_in.pl, Row counts, User setting definitions

### Community 124 - "systemParameterRepository.ts"
Cohesion: 0.11
Nodes (28): writeParameters(), cachedValues, canonicalDefault(), getSystemParameterValue(), invalidateParameterCache(), listSystemParameters(), esc(), isSecret() (+20 more)

### Community 125 - "Typezilla"
Cohesion: 0.22
Nodes (3): Bugzilla 5 Importer, Custom Fields, Typezilla

### Community 126 - "M6 — API contracts"
Cohesion: 0.29
Nodes (7): M6 — API contracts, Wave 28 (depends on 94; extends task 2), Wave 29 (depends on 95–99), Wave 30 (depends on 100), Wave 31 (depends on 102, 103), Wave 32 (depends on 104, 105), Wave 33 (depends on 101, 106)

### Community 127 - "writers/customFields.test.ts"
Cohesion: 0.20
Nodes (7): CUSTOMFIELDS_COLS, FIELDDEF_COLS, load(), plan(), Row, Stub, stubSource()

### Community 128 - "import/cli.ts"
Cohesion: 0.16
Nodes (14): CliDeps, defaultSource(), errorText(), issueLines(), Out, printReport(), runCli(), Source (+6 more)

### Community 129 - "i18n.ts"
Cohesion: 0.13
Nodes (11): FeatureCatalog, loadFeatureCatalogs(), mergeFeatureCatalogs(), featureCatalogs, featureString(), fromAcceptLanguage(), resolveLocale(), here (+3 more)

### Community 130 - "transitions.test.ts"
Cohesion: 0.29
Nodes (6): Delegation outcomes, validateTransition(), ALL, EXPECTED, invalidPairs, validPairs

### Community 131 - "FlagType"
Cohesion: 0.32
Nodes (8): FlagType, Component, Named, Bug, Fragment summary, Owning-task mapping (plan `docs/plans/pv3-019-parallel-plan.md`), Summary, Transport surface notes

### Community 132 - "watchUserRepository.ts"
Cohesion: 0.46
Nodes (5): WatchError, addWatch(), getWatchers(), getWatching(), removeWatch()

### Community 133 - "getSystemParameterValues"
Cohesion: 0.12
Nodes (22): applyRegistrationPolicy(), Complexity, COMPLEXITY_RULES, configuredComplexity(), loginPasswordNeedsChange(), parseRegexpParam(), cutoffFor(), parseRetentionDays() (+14 more)

### Community 134 - "chartData.ts"
Cohesion: 0.33
Nodes (5): ChartInput, ChartOutput, ChartPoint, epochDay(), isCollectionDue()

### Community 135 - "impersonation.test.ts"
Cohesion: 0.25
Nodes (6): ADMIN, adminSession, db, impersonationSession, inject(), TARGET

### Community 136 - "flags.ts"
Cohesion: 0.19
Nodes (16): FlagRow, FlagTargetRow, FlagTypeRow, mapFlag(), mapFlagType(), lookupMap(), recordMap(), FlagsInput (+8 more)

### Community 137 - "Typezilla Status"
Cohesion: 0.29
Nodes (4): Ops 015 Harness and Hygiene, Phase 5 Cost Results, Parallel Integration Suite, Per-worker Database Schemas

### Community 138 - "Custom Field EAV Storage"
Cohesion: 0.29
Nodes (5): M3 Custom Fields, Runtime Zod Schema Builder, Custom Field EAV Storage, M3 Custom Fields Implementation Brief, M3 Outcome Notes

### Community 139 - "shadowDb.ts"
Cohesion: 0.20
Nodes (10): getDatabaseUrl(), registerInfraEffects(), clients, closeShadowClients(), runWithShadow(), SHADOW_MODELS, shadowClientFor(), ShadowConfig (+2 more)

### Community 140 - "bugUserLastVisitRepository.ts"
Cohesion: 0.27
Nodes (15): assertInvolved(), BUG_SELECT, BugUserLastVisitRow, getLastVisit(), getLastVisits(), insiderEmails(), listLastVisits(), recordLastVisit() (+7 more)

### Community 141 - "migration30-whine-claim.test-int.ts"
Cohesion: 0.40
Nodes (5): dirs(), migrateAll(), MIGRATIONS_DIR, SCHEMA_FILE, SCRATCH_DB

### Community 142 - "M0-M1 Implementation Plan"
Cohesion: 0.29
Nodes (5): M0-M1 Implementation Brief, mysql-memory-server Integration Testing, BugActivity Audit Rows, M0-M1 Implementation Plan, truncateAll Per-test Reset

### Community 143 - "install.sh"
Cohesion: 0.52
Nodes (6): die(), info(), prompt(), install.sh script, success(), warn()

### Community 145 - "allowBuilds"
Cohesion: 0.29
Nodes (6): allowBuilds, bcrypt, esbuild, prisma, @prisma/engines, packages

### Community 146 - "csv.properties.test.ts"
Cohesion: 0.23
Nodes (6): bugsToCSV(), cell(), RFC-4180, cell, RFC-4180, RFC-4180

### Community 147 - "API contract harness (Bugzilla 5.2 parity)"
Cohesion: 0.33
Nodes (5): API contract harness (Bugzilla 5.2 parity), Fixtures, Layout, Recording fixtures from the live 5.2 reference, Running the replay (offline, deterministic)

### Community 148 - "pv2-018 Task 23 — Bugzilla REST v1 compatibility layer"
Cohesion: 0.29
Nodes (6): 1. Auth (Bugzilla credential forms), 2. login / logout / valid_login, 3. Bug routes and response shapes, 4. cc / votes adapters, product / user / field, 5. Intentional deviations (documented, not chased), pv2-018 Task 23 — Bugzilla REST v1 compatibility layer

### Community 149 - "Typezilla Parallel Plan — Full Bugzilla 5.2 Parity (pv3)"
Cohesion: 0.11
Nodes (18): M0 — Specification and harnesses, M4 — Search, lists and reports, M7 — Importer and XML completeness, M8 — Final checks, Risks and mitigations, Rules for every subagent prompt, Scope and acceptance criteria, Typezilla Parallel Plan — Full Bugzilla 5.2 Parity (pv3) (+10 more)

### Community 150 - "server.ts"
Cohesion: 0.21
Nodes (6): StartOptions, startServer(), Running, flushMailQueue, Running, startRetentionScheduler

### Community 151 - "M2 — Admin configuration"
Cohesion: 0.29
Nodes (7): M2 — Admin configuration, Wave 10 (depends on 33–39), Wave 11 (depends on 40, 41), Wave 12 (depends on 42, 43), Wave 7 (depends on 21; uses task 6), Wave 8 (depends on 22–29), Wave 9 (depends on 30–32)

### Community 152 - "bugmailParityAlternatives.test.ts"
Cohesion: 0.29
Nodes (3): getUserPreference, sendMail, state

### Community 153 - "markdown.ts"
Cohesion: 0.31
Nodes (10): codeToken(), escapeHtml(), isBlockStart(), renderBlocks(), renderCommentMarkdown(), renderInline(), renderLinks(), stripDangerousMarkup() (+2 more)

### Community 154 - "scripts"
Cohesion: 0.40
Nodes (5): scripts, dev, import, seed, test:integration

### Community 155 - "Importer fidelity harness (M0 task 3)"
Cohesion: 0.40
Nodes (4): Current state: MINIMAL DEV FIXTURE (intentionally red), Importer fidelity harness (M0 task 3), Regenerating the reference dump, Running

### Community 156 - "charts.test-int.ts"
Cohesion: 0.08
Nodes (23): TestUser, changeEmail(), failLogins(), login(), loginAsAdmin(), mailTo(), post(), T0 (+15 more)

### Community 157 - "Bugzilla 5.2 Parity Matrix — Index"
Cohesion: 0.40
Nodes (5): Assessment progress, Bugzilla 5.2 Parity Matrix — Index, Owning milestone/task explanation, Scope definitions, Status of this index

### Community 158 - "commentRepository.ts"
Cohesion: 0.25
Nodes (8): addComment(), shapeWorkTime(), toTimeStorage(), Seam 4 — Comment create/update after, EditCommentInput, editCommentSchema, ListCommentsQuery, listCommentsQuerySchema

### Community 159 - "chartData.test.ts"
Cohesion: 0.40
Nodes (3): ChartInput, ChartLogic, Point

### Community 160 - "scheduler.ts"
Cohesion: 0.07
Nodes (35): Session, getPreferencesForUsers(), buildWhineMail(), BuildWhineMailInput, MAIL_ROW_CAP, WhineRow, WhineSection, claimTick() (+27 more)

### Community 161 - "server/tsconfig.json"
Cohesion: 0.50
Nodes (3): extends, include, ../../tsconfig.base.json

### Community 163 - "bugVisibility.test.ts"
Cohesion: 0.22
Nodes (6): VisibilityControl, BugVisibilityContext, CONTROL_VALUES, distinctIds(), groupsAndOutsideUser(), userIdOutsideGroups()

### Community 164 - "M7 Notifications Brief"
Cohesion: 0.50
Nodes (3): Bugmail Composer, Email Preferences, M7 Notifications Brief

### Community 165 - "quicksearch.ts"
Cohesion: 0.09
Nodes (32): clausesToConditions(), clauseToConditions(), clauseToGroups(), DATE_FIELDS, defaultWords(), EXEC_FIELD_MAP, EXECUTABLE_FIELDS, expandOrTerms() (+24 more)

### Community 166 - "shared/tsconfig.json"
Cohesion: 0.50
Nodes (3): extends, include, ../../tsconfig.base.json

### Community 176 - "seeAlsoUpdate.test-int.ts"
Cohesion: 0.24
Nodes (4): authHeaders(), editorFixture(), getBug(), putBug()

### Community 177 - "bugParityUpdate.test-int.ts"
Cohesion: 0.15
Nodes (7): listActivity(), setup(), setupOutsider(), cfActivity(), authed(), keywordActivity(), makeBug()

### Community 178 - "retentionScheduler.test.ts"
Cohesion: 0.25
Nodes (7): deleteMany, ENV_KEYS, getSystemParameterValues, load(), saved, startCapturing(), updateMany

### Community 179 - "fidelity.test-int.ts"
Cohesion: 0.29
Nodes (4): SQL_PATH, statusMappings, targetRows(), targetTables()

### Community 180 - "ref_node_url"
Cohesion: 0.11
Nodes (15): dirs(), migrateAll(), migrateThrough(), MIGRATIONS_DIR, SCRATCH_DB, readme, FIXTURE_README, README (+7 more)

### Community 181 - "dataDriven.ts"
Cohesion: 0.19
Nodes (11): ParsedWorkflowDefinition, statusDefSchema, transitionDefSchema, WorkflowStatusDef, WorkflowTransitionDef, BugStatus, isReopen(), REOPEN_TARGETS (+3 more)

### Community 182 - "timeTracking.spec.ts"
Cohesion: 0.40
Nodes (3): bugIds, db(), seedTimes()

### Community 183 - "pagination.ts"
Cohesion: 0.40
Nodes (4): MAX_PAGE_SIZE, paginated(), Pagination, paginationSchema

### Community 184 - "migration20-parity-fields.test-int.ts"
Cohesion: 0.40
Nodes (4): migrationDirs(), MIGRATIONS_DIR, SCRATCH_DB, seedAtMigration19()

### Community 185 - "ProductGroupControlRecord"
Cohesion: 0.32
Nodes (4): ProductGroupControlRecord, Ctx, ctx(), reporterAndCc()

### Community 186 - "bugGroupVisibilityHardening.test-int.ts"
Cohesion: 0.33
Nodes (3): login(), restrictedFixture(), setBugAccessFlags()

### Community 187 - "coreAuth.test-int.ts"
Cohesion: 0.33
Nodes (5): makeAdmin(), makeBug(), multipart(), PARAMS, upload()

### Community 188 - "createTaxonomy"
Cohesion: 0.05
Nodes (54): createComponent(), createProduct(), createTaxonomy(), insertBug(), makeBugs(), setup(), authorOwnsAttachment(), editorAuthoredAttachmentOnOthersBug() (+46 more)

### Community 189 - "M3 — Bug features"
Cohesion: 0.29
Nodes (7): M3 — Bug features, Wave 13 (depends on 44), Wave 14 (depends on 45–52), Wave 15 (depends on 53), Wave 16 (depends on 56–59), Wave 17 (depends on 60), Wave 18 (depends on 54–62)

### Community 190 - "fieldValues.ts"
Cohesion: 0.38
Nodes (5): EDITABLE_FIELD_NAMES, EditableFieldName, editableFieldNameSchema, FieldValueInput, fieldValueInputSchema

### Community 191 - "schemas/flag.ts"
Cohesion: 0.43
Nodes (5): CreateFlagTypeInput, createFlagTypeSchema, FlagStatus, flagStatusSchema, setFlagSchema

### Community 192 - "openapi.test-int.ts"
Cohesion: 0.33
Nodes (4): @apidevtools/swagger-parser@^13.1.0, collectEnumValues(), EXPECTED, @apidevtools/swagger-parser

### Community 193 - "infra/params.ts"
Cohesion: 0.40
Nodes (5): INFRA_PARAMS, InfraParams, loadInfraParams(), perRequest, readInfraParams()

### Community 194 - "resolution.test.ts"
Cohesion: 0.40
Nodes (3): validateResolution(), NEEDS, OPEN

### Community 195 - "M5 — Mail"
Cohesion: 0.33
Nodes (6): M5 — Mail, Wave 23 (depends on 82), Wave 24 (depends on 83–87), Wave 25 (depends on 88), Wave 26 (depends on 89), Wave 27 (depends on 90–93)

### Community 196 - "properties.test.ts"
Cohesion: 0.40
Nodes (4): control, controls, flagFns, groupIds

### Community 197 - "subpathExports.test.ts"
Cohesion: 0.48
Nodes (4): canCast(), exceedsBudget(), remainingBudget(), shouldAutoConfirm()

### Community 198 - "2. Cross-cutting shape deltas (the expensive ones)"
Cohesion: 0.50
Nodes (4): 2.2 List envelope — `{data,total,limit,offset}` vs `{bugs:[...]}`, 2.3 Field naming — camelCase vs Bugzilla snake_case, 2.5 Login — `/rest/login` does not exist, 2. Cross-cutting shape deltas (the expensive ones)

## Knowledge Gaps
- **59 isolated node(s):** `RFC-6238`, `RFC-2822`, `RFC-822`, `../../tsconfig.base.json`, `RFC-6238` (+54 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 1701 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **15 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `prisma` connect `src/db.ts` to `import/cli.ts`, `customFieldRepository.ts`, `compat.ts`, `createCustomField`, `watchUserRepository.ts`, `getSystemParameterValues`, `ref_vitest`, `voteSearch.test-int.ts`, `NotFoundError`, `timeTrackingRepository.ts`, `bugUserLastVisitRepository.ts`, `requireAuth`, `bugRepository.ts`, `run.ts`, `paramAuth.ts`, `repairs.ts`, `rest.ts`, `createUser`, `importWriters.ts`, `charts.test-int.ts`, `commentRepository.ts`, `flagTypes.ts`, `scheduler.ts`, `whineParity.test-int.ts`, `buglistPreferencesRepository.ts`, `importRun.ts`, `mfaRepository.ts`, `mysqlReader.ts`, `ldap.ts`, `createGroupRow`, `seriesRepository.ts`, `attachmentRepository.ts`, `transport.ts`, `services.test-int.ts`, `bugParityUpdate.test-int.ts`, `dependencyRepository.ts`, `fidelity.test-int.ts`, `seeAlsoUpdate.test-int.ts`, `extensions/registry.ts`, `migration20-parity-fields.test-int.ts`, `bugGroupVisibilityHardening.test-int.ts`, `coreAuth.test-int.ts`, `ForbiddenError`, `createTaxonomy`, `mfaPolicy.test-int.ts`, `whineRepository.ts`, `buglistLongFormat.ts`, `infra/params.ts`, `depTree.test-int.ts`, `directoryAccount.ts`, `bugmail.ts`, `recoveryAfterFailures.test-int.ts`, `siteParams.ts`, `buglistFormats.ts`, `context.ts`, `parse.ts`, `dataDriven.ts`, `userListRepository.ts`, `mfaLockEnforcement.test-int.ts`, `importPrerequisites.test-int.ts`, `authRepository.ts`, `mfaPersistence.test-int.ts`, `userPreferenceRepository.ts`, `flagTypeAdmin.test-int.ts`, `ref_mysql2`, `authSecurityHardening.test-int.ts`, `M9 Implementation Brief — Web UI`, `recoveryCounter.test-int.ts`, `systemParameterRepository.ts`?**
  _High betweenness centrality (0.088) - this node is a cross-community bridge._
- **Are the 11 inferred relationships involving `insertBug()` (e.g. with `makeBug()` and `makeBug()`) actually correct?**
  _`insertBug()` has 11 INFERRED edges - model-reasoned connections that need verification._
- **What connects `RFC-6238`, `RFC-2822`, `RFC-822` to the rest of the system?**
  _59 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `compat.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.1226215644820296 - nodes in this community are weakly interconnected._
- **Why does `ValidationError` connect `bugRepository.ts` to `compat.ts`, `customFieldRepository.ts`, `createCustomField`, `ref_vitest`, `getSystemParameterValues`, `src/db.ts`, `NotFoundError`, `timeTrackingRepository.ts`, `bugUserLastVisitRepository.ts`, `requireAuth`, `tabularReport.ts`, `paramAuth.ts`, `repairs.ts`, `rest.ts`, `createUser`, `flagTypes.ts`, `commentRepository.ts`, `whineParity.test-int.ts`, `buglistPreferencesRepository.ts`, `resolveUser`, `mfaRepository.ts`, `ldap.ts`, `createGroupRow`, `seriesRepository.ts`, `attachmentRepository.ts`, `bugParityUpdate.test-int.ts`, `dependencyRepository.ts`, `ForbiddenError`, `createTaxonomy`, `whineRepository.ts`, `buglistLongFormat.ts`, `depTree.test-int.ts`, `buglistFormats.ts`, `parse.ts`, `dataDriven.ts`, `authRepository.ts`, `userPreferenceRepository.ts`, `flagTypeAdmin.test-int.ts`, `systemParameterRepository.ts`?**
  _High betweenness centrality (0.036) - this node is a cross-community bridge._
- **Should `customFieldRepository.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.10160427807486631 - nodes in this community are weakly interconnected._
- **Why does `zod` connect `requireAuth` to `customFieldRepository.ts`, `getSystemParameterValues`, `NotFoundError`, `bugUserLastVisitRepository.ts`, `xml.ts`, `tabularReport.ts`, `shared/package.json`, `rest.ts`, `schemas/bug.ts`, `flagTypes.ts`, `src/index.ts`, `commentRepository.ts`, `buglistPreferencesRepository.ts`, `resolveUser`, `mfaRepository.ts`, `ldap.ts`, `seriesRepository.ts`, `attachmentRepository.ts`, `dataDriven.ts`, `pagination.ts`, `attachmentBase.ts`, `seeAlso/index.ts`, `ForbiddenError`, `schemas/customFields.ts`, `whineRepository.ts`, `buglistLongFormat.ts`, `fieldValues.ts`, `schemas/flag.ts`, `schemas/auth.ts`, `directoryAccount.ts`, `product.ts`, `buglistFormats.ts`, `userListRepository.ts`, `authRepository.ts`, `booleanChart.ts`, `systemParameterRepository.ts`?**
  _High betweenness centrality (0.028) - this node is a cross-community bridge._