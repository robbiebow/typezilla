# Graph Report - typezilla  (2026-11-27)

## Corpus Check
- 801 files · ~539,608 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 12 file(s) not represented in the graph (top: (none) 6, .example 2, .toml 1)

## Summary
- 4575 nodes · 13545 edges · 212 communities (190 shown, 22 thin omitted)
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
- fixtures.ts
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
- exports
- auth/index.ts
- repairs.ts
- bugs.ts
- rest.ts
- createUser
- importWriters.ts
- writers/customFields.ts
- schemas/bug.ts
- workflow.ts
- flagTypes.ts
- bugs/[id]/page.tsx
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
- ldapClient.ts
- createGroupRow
- ForbiddenError
- attachmentRepository.ts
- transport.ts
- api.ts
- ValidationError
- extensions/registry.ts
- seeAlsoRepository.ts
- MysqlSourceReader
- ref_node_fs
- web/package.json
- bz52.web
- Typezilla Rebuild Plan
- attachmentBase.ts
- search/page.tsx
- transform/groups.ts
- services.test-int.ts
- t.ts
- mfaPolicy.test-int.ts
- schemas/customFields.ts
- NotFoundError
- commentRepository.ts
- m1Attachments.test.ts
- Bugzilla 5.2 Parameter Inventory (Reference Only)
- bugTokens.ts
- schemas/auth.ts
- setSystemParameter
- radiusClient.ts
- package.json
- bugmail.ts
- product.ts
- cadence.ts
- steps
- recoveryAfterFailures.test-int.ts
- attachmentTools.ts
- writers/taxonomy.ts
- buglistFormats.ts
- context.ts
- Typezilla Status
- next
- bugmailParityPreferences.test.ts
- bugExportRepository.ts
- compileChart
- parse.ts
- ldap.ts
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
- standardReportRepository.ts
- errors.ts
- mfa.test.ts
- mfaPersistence.test-int.ts
- bugs/page.tsx
- userPreferenceRepository.ts
- bugmailTimeRedaction.test.ts
- flagTypeAdmin.test-int.ts
- bugmailVisibility.test.ts
- reports/page.tsx
- compilerOptions
- privateOnlyBugmail.test.ts
- collectstats.ts
- booleanChart.ts
- bugmailDigest.test.ts
- startMysqlOnceForWorker
- authSecurityHardening.test-int.ts
- nav/registry.ts
- M1–M8 task index (from `docs/plans/pv3-019-parallel-plan.md`)
- server/package.json
- M9 Implementation Brief — Web UI
- compilerOptions
- requestQueueRepository.ts
- bugzilla-5.2-matrix.md
- systemParameterRepository.ts
- Typezilla
- M6 — API contracts
- ldapClient.test.ts
- import/cli.ts
- catalogReferences.test.ts
- buildCustomFieldsSchema.test.ts
- FlagType
- watchUserRepository.ts
- mailQueueRetention.ts
- chartData.ts
- impersonation.test.ts
- Connection
- Typezilla Status
- Custom Field EAV Storage
- shadowDb.ts
- repositories/activity.ts
- migration30-whine-claim.test-int.ts
- M0-M1 Implementation Plan
- install.sh
- tabularReport.test.ts
- allowBuilds
- csv.properties.test.ts
- API contract harness (Bugzilla 5.2 parity)
- voteRepository.ts
- Typezilla Parallel Plan — Full Bugzilla 5.2 Parity (pv3)
- server.ts
- importPrivateActivity.test-int.ts
- bugmailParityAlternatives.test.ts
- markdown.test.ts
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
- restRoutes
- cli.test.ts
- ref_mysql2
- search/report.ts
- workflow/index.ts
- booleanChartSchema
- src/index.ts
- migration20-parity-fields.test-int.ts
- ProductGroupControlRecord
- bugTemplates.ts
- booleanChartCustomFields.test.ts
- createTaxonomy
- M3 — Bug features
- fieldValues.ts
- schemas/flag.ts
- openapi.test-int.ts
- infra/params.ts
- migration29-user-locale.test-int.ts
- M5 — Mail
- bugmail.test.ts
- subpathExports.test.ts
- bugmailParityHeaders.test.ts
- M1 — Security and data model
- pv3 M4 — search, lists, reports, charts, requests, user pages
- bcrypt
- importMapMigration.test-int.ts
- whines.ts
- runtimeContracts.test.ts
- M4 — Search, lists and reports
- schemas/customFields.test.ts
- authProviderDispatch.test-int.ts
- enabled.test.ts
- search/timeTracking.test.ts
- params/registry.test.ts
- xmlExport.test.ts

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
- `Remaining review follow-ups` --references--> `BugChildTable`  [INFERRED]
  docs/plans/pv3-019-execution.md → apps/server/src/sanity/queries.ts
- `Remaining review follow-ups` --references--> `BugIdColumn`  [INFERRED]
  docs/plans/pv3-019-execution.md → apps/server/src/sanity/queries.ts
- `M3 task 53 + 52 — schema slice and importer M3 (2026-11-22)` --references--> `toApiBug()`  [INFERRED]
  docs/plans/pv3-019-execution.md → apps/server/src/repositories/bugRepository.ts
- `M3 hardening wave and milestone gate (2026-11-25)` --references--> `activityEntry()`  [INFERRED]
  docs/plans/pv3-019-execution.md → apps/server/src/repositories/activity.ts
- `pv3 M4 — wave 1 (2026-11-25)` --references--> `canViewBugRow()`  [INFERRED]
  docs/plans/pv3-019-execution.md → apps/server/src/repositories/permissionRepository.ts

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

## Communities (212 total, 22 thin omitted)

### Community 0 - "compat.ts"
Cohesion: 0.11
Nodes (45): logout(), getBug(), keywordNames(), withKeywords(), withMyVote(), readAttachmentUpload(), body(), bugNames() (+37 more)

### Community 1 - "customFieldRepository.ts"
Cohesion: 0.12
Nodes (22): afterValue(), assertProductsExist(), assertVisibilityControl(), beforeValue(), CustomFieldOptionPatch, customFieldOptionPatchSchema, CustomFieldOptionView, CustomFieldPatch (+14 more)

### Community 2 - "releaseCheck.ts"
Cohesion: 0.29
Nodes (9): CacheConfig, cacheGet(), cacheKey(), cacheSet(), exchange(), pickServer(), fetchText(), lastAttempt (+1 more)

### Community 3 - "createCustomField"
Cohesion: 0.06
Nodes (18): createCustomField(), invalidate(), authedHeaders(), seed(), mkFields(), authHeaders(), mkFields(), authHeaders() (+10 more)

### Community 4 - "ref_vitest"
Cohesion: 0.06
Nodes (34): buildApp(), firstHeader(), loggerConfig(), normalize(), resolveClientIp(), loginAs(), post(), registerAndActivate() (+26 more)

### Community 5 - "fixtures.ts"
Cohesion: 0.06
Nodes (21): createProduct(), createSessionFor(), setControl(), Taxonomy, setup(), resolvedDuplicate(), seed(), setState() (+13 more)

### Community 6 - "pv2-018 Task 8 — Extension / REST compatibility recon"
Cohesion: 0.14
Nodes (13): 1.2 `/rest/*` in `apps/server/src/routes/products.ts`, 1.3 Non-`/rest` in `apps/server/src/routes/auth.ts`, 1. Current HTTP surface (authoritative line numbers), 4. Extension-hook seams (the shortlist for Task 18), 6. Recommendations (cheap aliases vs intentional deviations), 7. Open questions for the orchestrator / Task 23, 8. Task 23 outcome (implemented), Explicitly out of scope (per the parallel plan) (+5 more)

### Community 7 - "firstParam"
Cohesion: 0.07
Nodes (68): ActivatePage(), Classification, ClassificationsPage(), CustomFieldsPage(), Named, FlagTypesPage(), Keyword, KeywordsPage() (+60 more)

### Community 8 - "actions.ts"
Cohesion: 0.08
Nodes (66): SETTING_LABEL_KEYS, UserPreference, addCcAction(), addCommentAction(), addDependencyAction(), addSeeAlsoAction(), adminCrud(), adoptSessionCookie() (+58 more)

### Community 9 - "src/db.ts"
Cohesion: 0.05
Nodes (43): adapter, primary, prisma, clearSentMails(), getSentMails(), getPreferences(), setPreference(), changeEmail() (+35 more)

### Community 10 - "NotFoundError"
Cohesion: 0.07
Nodes (52): ConflictError, createClassification(), deleteClassification(), listClassifications(), updateClassification(), assertComponent(), assertProduct(), componentInclude (+44 more)

### Community 11 - "timeTrackingRepository.ts"
Cohesion: 0.09
Nodes (31): CustomFieldView, passesGroupParam(), AxisDef, buildReportSelect(), combinedReportSelect(), customAxisExtractor(), customGroupValue(), CustomValueRow (+23 more)

### Community 12 - "e2e/helpers.ts"
Cohesion: 0.11
Nodes (10): ADMIN, API, loginAs(), PASSWORD, USER, createdBugs, bugIds, db() (+2 more)

### Community 13 - "requireAuth"
Cohesion: 0.07
Nodes (43): fastify, FastifyRequest, requireAuth(), assertInvolved(), BUG_SELECT, BugUserLastVisitRow, getLastVisit(), getLastVisits() (+35 more)

### Community 14 - "xml.ts"
Cohesion: 0.07
Nodes (40): defaultSource(), XmlSourceReader, ATTACHMENT_CONTAINERS, ATTACHMENT_SCALARS, AttachmentRow, BUG_CONTAINERS, BUG_SCALARS, BugRow (+32 more)

### Community 15 - "bugRepository.ts"
Cohesion: 0.04
Nodes (36): InvalidReferenceError, assertReferencesExist(), BugListAll, BugListQuery, BugReferences, BugRow, BugVersion, bugVersionIn() (+28 more)

### Community 16 - "tabularReport.ts"
Cohesion: 0.12
Nodes (27): parseChart(), tabularQuery, tabularReportRoutes(), RFC-4180, aggregateRows(), chartHeight(), crc32(), CRC_TABLE (+19 more)

### Community 17 - "replay.contract.test-int.ts"
Cohesion: 0.17
Nodes (14): ContractCase, ContractFixture, loadFixtures(), normalizeVolatile(), typezillaPath(), VOLATILE, VOLATILE_KEYS, ADMIN (+6 more)

### Community 18 - "run.ts"
Cohesion: 0.09
Nodes (35): PreflightError, DRY_RUN_TABLES, ImportStageError, runImport(), mapCommentTags(), mapFlagTarget(), mapGroupInheritance(), planParameters() (+27 more)

### Community 19 - "ReportBuilder"
Cohesion: 0.05
Nodes (28): EntityCounts, ImportReport, ImportWarning, ReportBuilder, loadParamsTransform(), loadParamsWriter(), loadValuesWriter(), statusRows (+20 more)

### Community 20 - "exports"
Cohesion: 0.09
Nodes (25): dependencies, zod@^4.6.7, devDependencies, fast-check@^4.10.2, @types/node@^26.6.6, typescript@^5.9.3, exports, ./charts/tabularReport (+17 more)

### Community 21 - "auth/index.ts"
Cohesion: 0.15
Nodes (12): fastify, FastifyInstance, getAuthProvider(), ldapEnvConfig(), parseRoleMap(), LdapAuthProvider, ldapConfigSchema, LDAP_ENV_VARS (+4 more)

### Community 22 - "repairs.ts"
Cohesion: 0.14
Nodes (21): ascending(), bugIdsWhere(), runSanityChecks(), SanityProblem, BUG_CHILD_TABLES, BugChildTable, BugIdColumn, deleteOrphanedRows() (+13 more)

### Community 23 - "bugs.ts"
Cohesion: 0.08
Nodes (28): ACTIVITY_FIELD_NAMES, ActivityLookups, ActivityRow, EMAIL_FIELDS, mapActivity(), BugRow, attachIdFromExtraData(), CommentRow (+20 more)

### Community 24 - "rest.ts"
Cohesion: 0.04
Nodes (39): listFieldValues(), listKeywords(), addCommentBody, createWhineBody, csvExportQuery, id, idOrAliasParams, idParams (+31 more)

### Community 25 - "createUser"
Cohesion: 0.04
Nodes (40): FIXTURES_DIR, SeedContext, SEEDS, seedUser(), createApiKeyFor(), createUser(), authed(), defaultPreferences (+32 more)

### Community 26 - "importWriters.ts"
Cohesion: 0.12
Nodes (27): bugBatch(), Ctx, fetchFixtureBlob(), FIXTURE_BLOBS, importAttachments(), importBugs(), importTaxonomy(), importThroughBugs() (+19 more)

### Community 27 - "writers/customFields.ts"
Cohesion: 0.07
Nodes (33): existing(), EXPECTED_CHARSET, ids(), PreflightIssue, PreflightResult, runPreflight(), COLUMN_ALTERNATES, OPTIONAL_FIELDDEFS_COLUMNS (+25 more)

### Community 28 - "schemas/bug.ts"
Cohesion: 0.12
Nodes (8): alias, CreateBugInput, createBugSchema, isoDate, timeInputSchema, validPayload, base, validBug

### Community 29 - "workflow.ts"
Cohesion: 0.06
Nodes (23): BugLookups, mapBug(), mapBugTime(), MappedSeeAlso, SeeAlsoRow, KNOWN_RESOLUTIONS, KNOWN_STATUSES, mapResolution() (+15 more)

### Community 30 - "flagTypes.ts"
Cohesion: 0.19
Nodes (18): addFlagExclusion(), addFlagInclusion(), addTarget(), assertApplies(), ccAddresses(), createFlagType(), FlagTypePatch, isMemberOf() (+10 more)

### Community 31 - "bugs/[id]/page.tsx"
Cohesion: 0.09
Nodes (35): CustomFieldInputs(), EDITABLE_RESOLUTIONS, EditBug, EditForm(), EditProductOption, Activity, BugPage(), CommentRow (+27 more)

### Community 32 - "whineParity.test-int.ts"
Cohesion: 0.05
Nodes (44): createSavedSearch(), createWhine(), assignBugToGroup(), createBugGroupRow(), restrictedPairFixture(), seedDueWhineOn(), authed(), cleanupProductIds (+36 more)

### Community 33 - "mysql"
Cohesion: 0.05
Nodes (37): context, dockerfile, mailpit, mysql, DATABASE_URL, HOST, MYSQL_DATABASE, MYSQL_PASSWORD (+29 more)

### Community 34 - "buglistPreferencesRepository.ts"
Cohesion: 0.18
Nodes (12): BuglistPreferences, BuglistPreferencesPatch, BuglistSortKey, decodeColumns(), decodeSort(), getBuglistPreferences(), updateBuglistPreferences(), buglistPreferencesRoutes() (+4 more)

### Community 35 - "resolveUser"
Cohesion: 0.12
Nodes (28): addDependency(), applyCreateDependencies(), buildDirectionTree(), deepestLevel(), DependencyTree, DependencyTreeNode, DependencyTreeOptions, expandNode() (+20 more)

### Community 36 - "importRun.ts"
Cohesion: 0.11
Nodes (23): failingSource(), fakeSource(), FakeSourceOptions, fullColumns(), Row, SchemaColumn, FROZEN, importOptions() (+15 more)

### Community 37 - "attachmentTools.ts"
Cohesion: 0.09
Nodes (25): byteLength(), diffPostImages(), displayPath(), escapeHtml(), fileKey(), FileState, hunkHeader(), InterdiffOptions (+17 more)

### Community 38 - "server/package.json"
Cohesion: 0.08
Nodes (35): dependencies, fastify@^5.12.7, @fastify/cookie@^11.1.3, @fastify/multipart@^10.1.5, @fastify/rate-limit@^11.2.1, @fastify/swagger@^9.9.2, @fastify/swagger-ui@^6.1.2, fastify-type-provider-zod@^7.0.0 (+27 more)

### Community 39 - "mfaRepository.ts"
Cohesion: 0.21
Nodes (22): activateMfa(), activelyLocked(), challengeUser(), createMfaChallenge(), createSession(), generateRecoveryCodes(), getMfaStatus(), hex() (+14 more)

### Community 40 - "2026-11-20 — M0 Wave 1"
Cohesion: 0.10
Nodes (19): 2026-11-20 — M0 Wave 1, M1 execution and first gate, M2 implementation and working gate, M3 hardening wave and milestone gate (2026-11-25), M3 task 53 + 52 — schema slice and importer M3 (2026-11-22), Next work, Next work, pv3 execution log (+11 more)

### Community 41 - "mysqlReader.ts"
Cohesion: 0.16
Nodes (12): SourceCharset, OPTIONAL_SOURCE_COLUMNS, OPTIONAL_SOURCE_TABLES, SELECT_ALTERNATES, SOURCE_COLUMNS, SOURCE_KEYS, decodeText(), SourceCharset (+4 more)

### Community 42 - "ldapClient.ts"
Cohesion: 0.21
Nodes (17): bind(), boundConnections, cacheKey(), encodeLength(), enumerated(), integer(), ldapMessage(), octetString() (+9 more)

### Community 43 - "createGroupRow"
Cohesion: 0.05
Nodes (43): createAttachment(), addToGroup(), createGroupRow(), authed(), decoyFixture(), file(), file(), flipFixture() (+35 more)

### Community 44 - "ForbiddenError"
Cohesion: 0.10
Nodes (46): ForbiddenError, BUG_VISIBILITY_SELECT, BugVisibilityRow, getUserGroupIds(), getViewer(), getVisibleProductIds(), isolatedProductIds(), regexpMatches() (+38 more)

### Community 45 - "attachmentRepository.ts"
Cohesion: 0.16
Nodes (23): assertAttachmentVisible(), authorizeAttachmentEdit(), deleteAttachment(), FIELD_NAMES, getAttachment(), isAdminMember(), markObsolete(), setObsolete() (+15 more)

### Community 46 - "transport.ts"
Cohesion: 0.19
Nodes (16): claimable(), createEnvTransport(), deliver(), flushMailQueue(), getTransport(), isOn(), MailTransport, readParam() (+8 more)

### Community 47 - "api.ts"
Cohesion: 0.11
Nodes (20): GET(), GET(), FORMATS, GET(), FORMATS, GET(), ImpersonationBanner(), metadata (+12 more)

### Community 48 - "ValidationError"
Cohesion: 0.10
Nodes (34): applyCcs(), bugIdFromField(), EmailActor, EmailInResult, KNOWN_FIELDS, parsePrivateFlag(), processEmailMessage(), resolveAssignee() (+26 more)

### Community 49 - "extensions/registry.ts"
Cohesion: 0.10
Nodes (17): bugAfterUpdate, BugAfterUpdateContext, bugBeforeUpdate, BugBeforeUpdateContext, HookHandler, hooks, HookUnregister, HookVetoError (+9 more)

### Community 50 - "seeAlsoRepository.ts"
Cohesion: 0.16
Nodes (32): recordActivity(), addSeeAlsoUrl(), applyCreateSeeAlso(), assertCanEditAll(), BugLock, canEditLocalBug(), isAppError(), listInTx() (+24 more)

### Community 51 - "MysqlSourceReader"
Cohesion: 0.20
Nodes (5): isCfName(), MysqlSourceReader, q(), SchemaInfo, readSource()

### Community 52 - "ref_node_fs"
Cohesion: 0.05
Nodes (27): FeatureRouteModule, featureRoutes(), loadFeatureRouteModules(), SCHEMA_FILE, SQL_PATH, target, fixtureDir, readme (+19 more)

### Community 53 - "web/package.json"
Cohesion: 0.12
Nodes (20): @typezilla/shared@workspace:*, devDependencies, mysql2@^3.24.6, @playwright/test@^1.64.1, @types/node@^26.6.5, @types/react@^19.3.0, @types/react-dom@^19.3.0, typescript@^5.9.3 (+12 more)

### Community 54 - "bz52.web"
Cohesion: 0.09
Nodes (22): context, dockerfile, build, environment, image, tmpfs, volumes, build (+14 more)

### Community 55 - "Typezilla Rebuild Plan"
Cohesion: 0.09
Nodes (18): Permission Engine Design, Typezilla Rebuild Plan, Monorepo Layout, Test Strategy, Bug Workflow State Machine, M2 Identity and Sessions Brief, Permission Property Invariants, M3 Permission Engine Brief (+10 more)

### Community 56 - "attachmentBase.ts"
Cohesion: 0.22
Nodes (13): AttachmentBaseConfig, AttachmentBaseRequest, buildAppBaseRedirect(), buildAttachmentBaseRedirect(), DEFAULT_PORTS, isAttachmentBaseHost(), sameHost(), splitHost() (+5 more)

### Community 57 - "search/page.tsx"
Cohesion: 0.11
Nodes (17): AttachmentPage(), SiblingPatch, ToolAttachment, ToolsResponse, BugRow, RunSavedSearchPage(), AdvancedSearchForm(), AdvancedSearchFormProps (+9 more)

### Community 58 - "transform/groups.ts"
Cohesion: 0.19
Nodes (13): CONTROL_VALUES, flattenGroups(), GroupGroupRow, GroupRow, mapGroup(), mapGroupName(), UserGroupRow, mapUser() (+5 more)

### Community 59 - "services.test-int.ts"
Cohesion: 0.07
Nodes (24): mysql-memory-server@^1.17.0, bootStandalone(), bootWorkerDb(), defaultDeps, MySQLDB, resolveWorkerId(), schemaNameForWorker(), schemaNameFromUrl() (+16 more)

### Community 60 - "t.ts"
Cohesion: 0.13
Nodes (12): Catalog, catalog, en, localeSchema, SUPPORTED_LOCALES, UserLocale, mailCatalog, mailEn (+4 more)

### Community 61 - "mfaPolicy.test-int.ts"
Cohesion: 0.23
Nodes (11): base32Decode(), codeFor(), createAdmin(), enrollAndActivate(), post(), put(), requireMfa(), STEP (+3 more)

### Community 62 - "schemas/customFields.ts"
Cohesion: 0.18
Nodes (11): CUSTOM_FIELD_TYPES, CustomFieldInput, CustomFieldOptionInput, customFieldOptionInputSchema, CustomFieldType, customFieldTypeSchema, fieldValueSchema(), httpUrl (+3 more)

### Community 63 - "NotFoundError"
Cohesion: 0.08
Nodes (51): NotFoundError, deleteBug(), addMember(), assertNoInheritanceCycle(), createGroup(), grantMembership(), removeMember(), requireBless() (+43 more)

### Community 64 - "commentRepository.ts"
Cohesion: 0.19
Nodes (20): listAttachments(), createBug(), listAllBugs(), midairCollision(), addComment(), editComment(), listComments(), shapeWorkTime() (+12 more)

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

### Community 69 - "setSystemParameter"
Cohesion: 0.07
Nodes (22): setSystemParameter(), configureBase(), apiHeaders(), setupAccess(), Actor, actor(), enableTagging(), ensureInsiderGroup() (+14 more)

### Community 70 - "radiusClient.ts"
Cohesion: 0.36
Nodes (7): attribute(), hidePassword(), md5(), parseServer(), radiusAuthenticate(), RadiusOptions, RFC-2865

### Community 71 - "package.json"
Cohesion: 0.12
Nodes (17): devDependencies, typescript@^5.9.3, vitest@^5.0.5, typescript, vitest, name, packageManager, private (+9 more)

### Community 72 - "bugmail.ts"
Cohesion: 0.10
Nodes (30): runMailBeforeSendHooks(), BugChange, claimableDigest(), determineEvent(), DigestEntry, digestSchedulerEnabled(), escapeHtml(), EventType (+22 more)

### Community 73 - "product.ts"
Cohesion: 0.25
Nodes (8): createProductSchema, GROUP_CONTROLS, groupControlSchema, productGroupControlSchema, votePolicySchema, BugVoteCount, castVoteSchema, INT32_MAX

### Community 74 - "cadence.ts"
Cohesion: 0.27
Nodes (7): isDue(), isoDayOfWeek(), nextDueAfter(), slotOn(), WhineScheduleSpec, daily, load()

### Community 75 - "steps"
Cohesion: 0.09
Nodes (28): runs-on, steps, jobs, e2e, security, test, name, on (+20 more)

### Community 76 - "recoveryAfterFailures.test-int.ts"
Cohesion: 0.26
Nodes (10): base32Decode(), codeFor(), enrollAndActivate(), fourWrongTotp(), passwordLoginForMfa(), post(), STEP, T0 (+2 more)

### Community 77 - "attachmentTools.ts"
Cohesion: 0.13
Nodes (25): CodedHttpError, resolveUser(), DISPLAY_PARAMS, escapeHtml(), fastify, FastifyRequest, isAdmin(), maskEmails() (+17 more)

### Community 78 - "writers/taxonomy.ts"
Cohesion: 0.08
Nodes (34): FlagRow, FlagTargetRow, FlagTypeRow, mapFlag(), mapFlagType(), mapControlValue(), diffVisibility(), GroupControlRow (+26 more)

### Community 79 - "buglistFormats.ts"
Cohesion: 0.08
Nodes (37): baseUrlFor(), buglistFormatRoutes(), contentType(), Format, formatQuery, FORMATS, parseChart(), REQUIRED_COLUMNS (+29 more)

### Community 80 - "context.ts"
Cohesion: 0.12
Nodes (18): Condition, FIELDS, IGNORED, NamedQueryRow, ComponentWatchRow, EmailSettingRow, M5Input, M5Rows (+10 more)

### Community 81 - "Typezilla Status"
Cohesion: 0.17
Nodes (11): M1 Parity Fields and Audit Completeness, M2 Bugzilla 5 Importer, M4 Reports and Whining, M5 Voting, Post-v1 Implementation Plan, M4 Outcome Notes, M4 Reports and Whining Brief, M5 Review Follow-ups (+3 more)

### Community 82 - "next"
Cohesion: 0.08
Nodes (18): config, BugTreePage(), DependencyTree, TreeBranch(), TreeNode, TreeControls(), GET(), BugRow (+10 more)

### Community 83 - "bugmailParityPreferences.test.ts"
Cohesion: 0.18
Nodes (7): events, EVT, getPreferencesForUsers, REL, roles, sendMail, state

### Community 84 - "bugExportRepository.ts"
Cohesion: 0.17
Nodes (18): ActivityRow, AttachmentRow, CommentRow, findBug(), isInsider(), loadBugExport(), isTimeActivityField(), redactTimeActivity() (+10 more)

### Community 85 - "compileChart"
Cohesion: 0.21
Nodes (9): compileChart(), one(), single(), chart, condition, field, operator, one() (+1 more)

### Community 86 - "parse.ts"
Cohesion: 0.18
Nodes (20): EmailCliDeps, Out, runEmailCli(), RFC-2822, collectParts(), decodeAttachmentBody(), decodeQuotedPrintable(), decodeText() (+12 more)

### Community 87 - "ldap.ts"
Cohesion: 0.15
Nodes (15): filterAttributes(), LdapFilter, matchesFilter(), parseLdapFilter(), parseOne(), unescapeValue(), values(), attribute() (+7 more)

### Community 88 - "dataDriven.ts"
Cohesion: 0.16
Nodes (17): invalidateParameterCache(), assertNoStrandedBugs(), getWorkflowDefinition(), pairKey(), saveWorkflowDefinition(), WorkflowDb, DEFAULT_WORKFLOW, ParsedWorkflowDefinition (+9 more)

### Community 89 - "userListRepository.ts"
Cohesion: 0.17
Nodes (13): canViewBugRow(), BUG_SELECT, listPersonalBugs(), listPersonalRequests(), listPersonalVotes(), Paged, PersonalBugRole, PersonalBugRow (+5 more)

### Community 90 - "M6 Search and Bug Lists Brief"
Cohesion: 0.15
Nodes (9): Whine Scheduler, Boolean Chart Query Builder, CSV Export Function, Quicksearch Parser, Saved Searches, M6 Search and Bug Lists Brief, CSV Export, Grouped-Count Reports (+1 more)

### Community 91 - "mfaLockEnforcement.test-int.ts"
Cohesion: 0.26
Nodes (10): base32Decode(), codeFor(), enrollAndActivate(), lockOutViaWrongTotp(), passwordLoginForMfa(), post(), STEP, T0 (+2 more)

### Community 92 - "resolveRecipients"
Cohesion: 0.11
Nodes (18): BugForRecipients, ComponentWatcher, RecipientOptions, resolveRecipients(), bug, recipientsFor(), bug, base (+10 more)

### Community 93 - "permissions/index.ts"
Cohesion: 0.15
Nodes (16): BugVisibilityContext, canSeeBug(), isMemberOf(), canConfirmBug(), canEnterBug(), canSeeProduct(), ControlFlag, Controls (+8 more)

### Community 94 - "writers/m4.ts"
Cohesion: 0.21
Nodes (19): asUtcDate(), BugUserLastVisitRow, CategoryGroupMapRow, NamedqueryFooterLinkRow, NamedqueryGroupMapRow, ProfileSettingRow, SeriesDataRow, seriesDate() (+11 more)

### Community 95 - "Bugzilla 5.2 WebService Method Inventory (M0 task 1c)"
Cohesion: 0.15
Nodes (13): Bugzilla 5.2 WebService Method Inventory (M0 task 1c), Bugzilla::WebService::Bug, Bugzilla::WebService::BugUserLastVisit, Bugzilla::WebService::Bugzilla, Bugzilla::WebService::Classification, Bugzilla::WebService::Component, Bugzilla::WebService::FlagType, Bugzilla::WebService::Group (+5 more)

### Community 96 - "pv3 M4 — search, lists, reports, charts, requests, user pages"
Cohesion: 0.20
Nodes (10): M4 gate — PASS (2026-11-27), Progress log, Wave 2 — most-frequently-reported (2026-11-25), Wave 3 — bug list feeds (2026-11-25), Wave 4 — remaining bug-list outputs (2026-11-26), Wave 5 — tabular reports (2026-11-26), Wave 6 — charts, series and weekly summary (2026-11-26), Wave 7 — user pages and preferences (2026-11-26) (+2 more)

### Community 97 - "adminUsers.test.ts"
Cohesion: 0.25
Nodes (6): ADMIN, adminSession, db, inject(), plebSession, USER

### Community 99 - "M2 Importer Implementation Brief"
Cohesion: 0.18
Nodes (9): Bugzilla 5 Test Fixture, Golden Import Snapshot, ImportMap Id Mapping, Import Report, M2 Importer Implementation Brief, M2 Outcome Notes, Import Preflight Checks, Source Charset Modes (+1 more)

### Community 100 - "standardReportRepository.ts"
Cohesion: 0.15
Nodes (17): DuplicateReport, duplicateReport(), DuplicateReportQuery, DuplicateRow, DuplicateSort, EXCEPT_RESOLUTIONS, FULLY_EXCLUDED_STATUSES, PARTLY_EXCLUDED_STATUSES (+9 more)

### Community 101 - "errors.ts"
Cohesion: 0.05
Nodes (72): applyRegistrationPolicy(), Complexity, COMPLEXITY_RULES, configuredComplexity(), loginPasswordNeedsChange(), parseRegexpParam(), sessionCookieSettings(), INVALID_CREDENTIALS (+64 more)

### Community 102 - "mfa.test.ts"
Cohesion: 0.19
Nodes (14): base32Decode(), base32Encode(), generateTotpSecret(), otpauthUrl(), totpAt(), RFC-6238, verifyTotp(), verifyTotpStep() (+6 more)

### Community 103 - "mfaPersistence.test-int.ts"
Cohesion: 0.21
Nodes (10): base32Decode(), challengeRow(), codeFor(), enrollAndActivate(), passwordLoginForMfa(), post(), STEP, T0 (+2 more)

### Community 104 - "bugs/page.tsx"
Cohesion: 0.12
Nodes (18): dependencies, next@^16.4.6, react@^19.3.1, react-dom@^19.3.1, BugRow, MassChangeTable(), PRIORITIES, BugListPage() (+10 more)

### Community 105 - "userPreferenceRepository.ts"
Cohesion: 0.23
Nodes (19): assertKnownSetting(), buildRow(), catalogEntry(), definitionOrThrow(), getUserPreference(), listUserPreferences(), readRow(), resetUserPreference() (+11 more)

### Community 107 - "flagTypeAdmin.test-int.ts"
Cohesion: 0.10
Nodes (11): createVersion(), apiUser(), BINARY, MailOptions, SERVER_DIR, anyVersion(), authed(), makeGroupedType() (+3 more)

### Community 109 - "reports/page.tsx"
Cohesion: 0.13
Nodes (16): GROUP_BY_FIELDS, Report, ReportGroup, ReportsPage(), SavedSearch, TabularPage, TabularTable, TimeReport (+8 more)

### Community 110 - "compilerOptions"
Cohesion: 0.18
Nodes (10): compilerOptions, allowJs, incremental, jsx, moduleResolution, plugins, exclude, extends (+2 more)

### Community 112 - "collectstats.ts"
Cohesion: 0.21
Nodes (10): CollectResult, collectStats(), isRealCalendarDate(), lockName(), OLD_DATASETS, OPEN_DATASETS, RESOLVED_DATASETS, runCollection() (+2 more)

### Community 113 - "booleanChart.ts"
Cohesion: 0.12
Nodes (22): BooleanChartGroup, BugWhere, ChartField, compileCondition(), compileConditionLeaf(), compileCustomCondition(), Condition, conditionSchema (+14 more)

### Community 114 - "bugmailDigest.test.ts"
Cohesion: 0.22
Nodes (4): digestApi, getUserPreferenceMock, sendMail, state

### Community 115 - "startMysqlOnceForWorker"
Cohesion: 0.08
Nodes (28): FIXTURE_DIR, fixtureDbName(), loadBugzillaFixture(), scratchDbName(), startMysqlOnceForWorker(), BRIEF_TABLES, Fixture, load() (+20 more)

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
Cohesion: 0.12
Nodes (16): CORE_GROUPS, ensureCoreGroups(), runSeed(), USER_PREFERENCE_CATALOG, startMysqlOnce(), CORE, API_PORT, globalSetup() (+8 more)

### Community 121 - "compilerOptions"
Cohesion: 0.20
Nodes (9): compilerOptions, esModuleInterop, forceConsistentCasingInFileNames, module, moduleResolution, noEmit, skipLibCheck, strict (+1 more)

### Community 122 - "requestQueueRepository.ts"
Cohesion: 0.21
Nodes (12): GROUP_KEYS, groupKey(), isRequestGroup(), isRequestStatus(), listRequests(), RequestGroup, RequestQueue, RequestQueueQuery (+4 more)

### Community 123 - "bugzilla-5.2-matrix.md"
Cohesion: 0.22
Nodes (4): Bugzilla 5.2 Reference Inventory — CGI Scripts, email_in.pl, and User Settings, Root CGI scripts and email_in.pl, Row counts, User setting definitions

### Community 124 - "systemParameterRepository.ts"
Cohesion: 0.08
Nodes (43): MidairCollisionError, errorEnvelope(), HttpError, registerErrorEnvelope(), showsDebug(), toStatus(), applyCreateParams(), paramFlag() (+35 more)

### Community 125 - "Typezilla"
Cohesion: 0.22
Nodes (3): Bugzilla 5 Importer, Custom Fields, Typezilla

### Community 126 - "M6 — API contracts"
Cohesion: 0.29
Nodes (7): M6 — API contracts, Wave 28 (depends on 94; extends task 2), Wave 29 (depends on 95–99), Wave 30 (depends on 100), Wave 31 (depends on 102, 103), Wave 32 (depends on 104, 105), Wave 33 (depends on 101, 106)

### Community 127 - "ldapClient.test.ts"
Cohesion: 0.33
Nodes (12): encodeLength(), enumerated(), ldapMessage(), ldapResult(), octetString(), parseChildren(), parseTlv(), SearchEvent (+4 more)

### Community 128 - "import/cli.ts"
Cohesion: 0.21
Nodes (12): CliDeps, errorText(), issueLines(), Out, printReport(), runCli(), Source, ImportOptions (+4 more)

### Community 129 - "catalogReferences.test.ts"
Cohesion: 0.31
Nodes (7): FeatureCatalog, loadFeatureCatalogs(), mergeFeatureCatalogs(), here, referencedKeys(), SRC_ROOTS, tsFiles()

### Community 130 - "buildCustomFieldsSchema.test.ts"
Cohesion: 0.20
Nodes (10): buildCustomFieldsSchema(), isClear(), all, create(), due, flag, tags, team (+2 more)

### Community 131 - "FlagType"
Cohesion: 0.32
Nodes (8): FlagType, Component, Named, Bug, Fragment summary, Owning-task mapping (plan `docs/plans/pv3-019-parallel-plan.md`), Summary, Transport surface notes

### Community 132 - "watchUserRepository.ts"
Cohesion: 0.46
Nodes (5): WatchError, addWatch(), getWatchers(), getWatching(), removeWatch()

### Community 133 - "mailQueueRetention.ts"
Cohesion: 0.13
Nodes (17): cutoffFor(), parseRetentionDays(), pruneMailQueue(), pruneWhineNagState(), retentionEnabled(), runRetention(), startRetentionScheduler(), MAIL (+9 more)

### Community 134 - "chartData.ts"
Cohesion: 0.33
Nodes (5): ChartInput, ChartOutput, ChartPoint, epochDay(), isCollectionDue()

### Community 135 - "impersonation.test.ts"
Cohesion: 0.25
Nodes (6): ADMIN, adminSession, db, impersonationSession, inject(), TARGET

### Community 136 - "Connection"
Cohesion: 0.35
Nodes (3): Connection, parseChildren(), parseTlv()

### Community 137 - "Typezilla Status"
Cohesion: 0.29
Nodes (4): Ops 015 Harness and Hygiene, Phase 5 Cost Results, Parallel Integration Suite, Per-worker Database Schemas

### Community 138 - "Custom Field EAV Storage"
Cohesion: 0.29
Nodes (5): M3 Custom Fields, Runtime Zod Schema Builder, Custom Field EAV Storage, M3 Custom Fields Implementation Brief, M3 Outcome Notes

### Community 139 - "shadowDb.ts"
Cohesion: 0.20
Nodes (6): clients, SHADOW_MODELS, ShadowConfig, storage, withShadowRouting(), resetInProcessState()

### Community 140 - "repositories/activity.ts"
Cohesion: 0.35
Nodes (8): ActorContext, currentActor(), currentRequestId(), runWithActor(), storage, ActivityChange, activityEntry(), activityValue()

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

### Community 148 - "voteRepository.ts"
Cohesion: 0.15
Nodes (15): castVote(), CastVoteResult, mapTxError(), removeVote(), VoteState, expectTotalsInSync(), reloadBug(), votesSum() (+7 more)

### Community 149 - "Typezilla Parallel Plan — Full Bugzilla 5.2 Parity (pv3)"
Cohesion: 0.11
Nodes (18): M2 — Admin configuration, M7 — Importer and XML completeness, M8 — Final checks, Risks and mitigations, Rules for every subagent prompt, Scope and acceptance criteria, Typezilla Parallel Plan — Full Bugzilla 5.2 Parity (pv3), Wave 10 (depends on 33–39) (+10 more)

### Community 150 - "server.ts"
Cohesion: 0.21
Nodes (6): StartOptions, startServer(), Running, flushMailQueue, Running, startRetentionScheduler

### Community 151 - "importPrivateActivity.test-int.ts"
Cohesion: 0.20
Nodes (4): fixtureSql(), Fixture, Fixture, importedFixture()

### Community 152 - "bugmailParityAlternatives.test.ts"
Cohesion: 0.29
Nodes (3): getUserPreference, sendMail, state

### Community 153 - "markdown.test.ts"
Cohesion: 0.16
Nodes (15): Comment(), CommentBody(), CommentData, codeToken(), escapeHtml(), isBlockStart(), renderBlocks(), renderCommentMarkdown() (+7 more)

### Community 154 - "scripts"
Cohesion: 0.40
Nodes (5): scripts, dev, import, seed, test:integration

### Community 155 - "Importer fidelity harness (M0 task 3)"
Cohesion: 0.40
Nodes (4): Current state: MINIMAL DEV FIXTURE (intentionally red), Importer fidelity harness (M0 task 3), Regenerating the reference dump, Running

### Community 156 - "charts.test-int.ts"
Cohesion: 0.09
Nodes (23): TestUser, auth(), bugList(), meta(), STANDARD_OPERATORS, base32Decode(), codeFor(), enrollAndActivate() (+15 more)

### Community 157 - "Bugzilla 5.2 Parity Matrix — Index"
Cohesion: 0.40
Nodes (5): Assessment progress, Bugzilla 5.2 Parity Matrix — Index, Owning milestone/task explanation, Scope definitions, Status of this index

### Community 158 - "commentRepository.ts"
Cohesion: 0.33
Nodes (4): EditCommentInput, editCommentSchema, ListCommentsQuery, listCommentsQuerySchema

### Community 159 - "chartData.test.ts"
Cohesion: 0.40
Nodes (3): ChartInput, ChartLogic, Point

### Community 160 - "scheduler.ts"
Cohesion: 0.10
Nodes (31): Session, getPreferencesForUsers(), buildWhineMail(), BuildWhineMailInput, MAIL_ROW_CAP, WhineRow, WhineSection, claimTick() (+23 more)

### Community 161 - "server/tsconfig.json"
Cohesion: 0.50
Nodes (3): extends, include, ../../tsconfig.base.json

### Community 163 - "bugVisibility.test.ts"
Cohesion: 0.24
Nodes (5): VisibilityControl, CONTROL_VALUES, distinctIds(), groupsAndOutsideUser(), userIdOutsideGroups()

### Community 164 - "M7 Notifications Brief"
Cohesion: 0.50
Nodes (3): Bugmail Composer, Email Preferences, M7 Notifications Brief

### Community 165 - "quicksearch.ts"
Cohesion: 0.10
Nodes (27): DATE_FIELDS, defaultWords(), EXEC_FIELD_MAP, EXECUTABLE_FIELDS, expandOrTerms(), FIELD_MAP, fieldSyntax(), OPERATOR_SYMBOLS (+19 more)

### Community 166 - "shared/tsconfig.json"
Cohesion: 0.50
Nodes (3): extends, include, ../../tsconfig.base.json

### Community 176 - "seeAlsoUpdate.test-int.ts"
Cohesion: 0.24
Nodes (4): authHeaders(), editorFixture(), getBug(), putBug()

### Community 177 - "restRoutes"
Cohesion: 0.15
Nodes (27): addCc(), listCc(), removeCc(), listActivity(), listBugs(), mapAliasConflict(), toApiBug(), updateBug() (+19 more)

### Community 178 - "cli.test.ts"
Cohesion: 0.27
Nodes (7): loadCli(), ARGV, BLOCKER, exec(), execXml(), harness(), REPORT

### Community 179 - "ref_mysql2"
Cohesion: 0.10
Nodes (11): SQL_PATH, statusMappings, targetRows(), targetTables(), lockFree(), dirs(), migrateAll(), MIGRATIONS_DIR (+3 more)

### Community 180 - "search/report.ts"
Cohesion: 0.29
Nodes (7): FieldDef, GROUP_BY_FIELDS, GROUPABLE_CUSTOM_TYPES, groupRows(), ReportGroup, validateGroupBy(), defs

### Community 181 - "workflow/index.ts"
Cohesion: 0.10
Nodes (18): Corrections made during orchestrator verification, Delegation outcomes, M0 — Specification and harnesses, Wave 1 (parallel), BugStatus, isReopen(), REOPEN_TARGETS, RESOLVED_STATUSES (+10 more)

### Community 182 - "booleanChartSchema"
Cohesion: 0.36
Nodes (6): booleanChartSchema, clausesToConditions(), clauseToConditions(), clauseToGroups(), quickSearchToChart(), resolveOperator()

### Community 183 - "src/index.ts"
Cohesion: 0.10
Nodes (12): VERSION, createAttachmentSchema, addMemberSchema, createGroupSchema, NOTIFICATION_EVENTS, NotificationEvent, notificationEventSchema, MAX_PAGE_SIZE (+4 more)

### Community 184 - "migration20-parity-fields.test-int.ts"
Cohesion: 0.40
Nodes (4): migrationDirs(), MIGRATIONS_DIR, SCRATCH_DB, seedAtMigration19()

### Community 185 - "ProductGroupControlRecord"
Cohesion: 0.28
Nodes (5): ProductGroupControlRecord, BugVisibilityContext, Ctx, ctx(), reporterAndCc()

### Community 186 - "bugTemplates.ts"
Cohesion: 0.38
Nodes (5): BugDescriptionInput, formatBugDescription(), GUIDED_PLACEHOLDER_KEYS, GUIDED_SECTIONS, meaningful()

### Community 187 - "booleanChartCustomFields.test.ts"
Cohesion: 0.33
Nodes (4): OPERATORS, cf(), customFields, one()

### Community 188 - "createTaxonomy"
Cohesion: 0.05
Nodes (51): createComponent(), createTaxonomy(), insertBug(), makeBugs(), setup(), authorOwnsAttachment(), editorAuthoredAttachmentOnOthersBug(), insertAttachment() (+43 more)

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
Cohesion: 0.29
Nodes (9): registerInfraEffects(), INFRA_PARAMS, InfraParams, loadInfraParams(), perRequest, readInfraParams(), closeShadowClients(), runWithShadow() (+1 more)

### Community 194 - "migration29-user-locale.test-int.ts"
Cohesion: 0.40
Nodes (5): dirs(), migrateAll(), MIGRATIONS_DIR, SCHEMA_FILE, SCRATCH_DB

### Community 195 - "M5 — Mail"
Cohesion: 0.33
Nodes (6): M5 — Mail, Wave 23 (depends on 82), Wave 24 (depends on 83–87), Wave 25 (depends on 88), Wave 26 (depends on 89), Wave 27 (depends on 90–93)

### Community 197 - "subpathExports.test.ts"
Cohesion: 0.60
Nodes (4): canCast(), exceedsBudget(), remainingBudget(), shouldAutoConfirm()

### Community 199 - "M1 — Security and data model"
Cohesion: 0.33
Nodes (6): M1 — Security and data model, Wave 2 (depends on 3, 5, 7), Wave 3 (depends on 8–13), Wave 4 (depends on 14, 15), Wave 5 (depends on 17), Wave 6 (depends on 16–20)

### Community 200 - "pv3 M4 — search, lists, reports, charts, requests, user pages"
Cohesion: 0.33
Nodes (5): Checklist, Decisions, pv3 M4 — search, lists, reports, charts, requests, user pages, Scope and reference, Slice order

### Community 201 - "bcrypt"
Cohesion: 0.40
Nodes (3): bcrypt@^6.0.0, SEED_PASSWORD, bcrypt

### Community 202 - "importMapMigration.test-int.ts"
Cohesion: 0.50
Nodes (4): dirs(), migrateAll(), MIGRATIONS_DIR, SCRATCH_DB

### Community 205 - "M4 — Search, lists and reports"
Cohesion: 0.40
Nodes (5): M4 — Search, lists and reports, Wave 19 (depends on 63), Wave 20 (depends on 64–71), Wave 21 (depends on 72–75), Wave 22 (depends on 76–81)

### Community 206 - "schemas/customFields.test.ts"
Cohesion: 0.40
Nodes (4): customFieldInputSchema, customFieldNameSchema, base, opts

### Community 208 - "enabled.test.ts"
Cohesion: 0.50
Nodes (3): ENV_KEYS, load(), saved

### Community 210 - "params/registry.test.ts"
Cohesion: 0.50
Nodes (3): EXPECTED, EXPECTED_PANELS, load()

## Knowledge Gaps
- **59 isolated node(s):** `RFC-6238`, `RFC-2822`, `RFC-822`, `../../tsconfig.base.json`, `RFC-6238` (+54 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 1702 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **22 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `prisma` connect `src/db.ts` to `import/cli.ts`, `customFieldRepository.ts`, `compat.ts`, `createCustomField`, `watchUserRepository.ts`, `mailQueueRetention.ts`, `fixtures.ts`, `ref_vitest`, `NotFoundError`, `timeTrackingRepository.ts`, `repositories/activity.ts`, `requireAuth`, `bugRepository.ts`, `run.ts`, `voteRepository.ts`, `auth/index.ts`, `repairs.ts`, `importPrivateActivity.test-int.ts`, `rest.ts`, `createUser`, `importWriters.ts`, `writers/customFields.ts`, `charts.test-int.ts`, `flagTypes.ts`, `whineParity.test-int.ts`, `scheduler.ts`, `buglistPreferencesRepository.ts`, `resolveUser`, `importRun.ts`, `mfaRepository.ts`, `ldapClient.ts`, `createGroupRow`, `ForbiddenError`, `attachmentRepository.ts`, `transport.ts`, `ValidationError`, `restRoutes`, `seeAlsoRepository.ts`, `ref_mysql2`, `ref_node_fs`, `seeAlsoUpdate.test-int.ts`, `extensions/registry.ts`, `migration20-parity-fields.test-int.ts`, `services.test-int.ts`, `createTaxonomy`, `mfaPolicy.test-int.ts`, `NotFoundError`, `commentRepository.ts`, `infra/params.ts`, `setSystemParameter`, `bugmail.ts`, `bcrypt`, `recoveryAfterFailures.test-int.ts`, `attachmentTools.ts`, `buglistFormats.ts`, `authProviderDispatch.test-int.ts`, `bugExportRepository.ts`, `parse.ts`, `dataDriven.ts`, `userListRepository.ts`, `mfaLockEnforcement.test-int.ts`, `standardReportRepository.ts`, `errors.ts`, `mfaPersistence.test-int.ts`, `userPreferenceRepository.ts`, `flagTypeAdmin.test-int.ts`, `collectstats.ts`, `startMysqlOnceForWorker`, `authSecurityHardening.test-int.ts`, `M9 Implementation Brief — Web UI`, `requestQueueRepository.ts`, `systemParameterRepository.ts`?**
  _High betweenness centrality (0.090) - this node is a cross-community bridge._
- **Are the 11 inferred relationships involving `insertBug()` (e.g. with `makeBug()` and `makeBug()`) actually correct?**
  _`insertBug()` has 11 INFERRED edges - model-reasoned connections that need verification._
- **What connects `RFC-6238`, `RFC-2822`, `RFC-822` to the rest of the system?**
  _59 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `compat.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.10799319727891156 - nodes in this community are weakly interconnected._
- **Why does `zod` connect `requireAuth` to `customFieldRepository.ts`, `NotFoundError`, `xml.ts`, `tabularReport.ts`, `exports`, `rest.ts`, `schemas/bug.ts`, `flagTypes.ts`, `commentRepository.ts`, `buglistPreferencesRepository.ts`, `resolveUser`, `mfaRepository.ts`, `ForbiddenError`, `attachmentRepository.ts`, `ValidationError`, `seeAlsoRepository.ts`, `src/index.ts`, `t.ts`, `schemas/customFields.ts`, `NotFoundError`, `commentRepository.ts`, `fieldValues.ts`, `schemas/flag.ts`, `schemas/auth.ts`, `product.ts`, `attachmentTools.ts`, `buglistFormats.ts`, `bugExportRepository.ts`, `ldap.ts`, `dataDriven.ts`, `standardReportRepository.ts`, `errors.ts`, `userPreferenceRepository.ts`, `booleanChart.ts`, `systemParameterRepository.ts`?**
  _High betweenness centrality (0.032) - this node is a cross-community bridge._
- **Should `customFieldRepository.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.11857707509881422 - nodes in this community are weakly interconnected._
- **Why does `NotFoundError` connect `NotFoundError` to `compat.ts`, `customFieldRepository.ts`, `fixtures.ts`, `src/db.ts`, `NotFoundError`, `requireAuth`, `bugRepository.ts`, `voteRepository.ts`, `rest.ts`, `flagTypes.ts`, `whineParity.test-int.ts`, `resolveUser`, `mfaRepository.ts`, `createGroupRow`, `ForbiddenError`, `attachmentRepository.ts`, `ValidationError`, `restRoutes`, `seeAlsoRepository.ts`, `createTaxonomy`, `commentRepository.ts`, `attachmentTools.ts`, `bugExportRepository.ts`, `standardReportRepository.ts`, `errors.ts`, `userPreferenceRepository.ts`, `flagTypeAdmin.test-int.ts`, `systemParameterRepository.ts`?**
  _High betweenness centrality (0.022) - this node is a cross-community bridge._