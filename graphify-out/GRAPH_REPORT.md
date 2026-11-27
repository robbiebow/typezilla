# Graph Report - typezilla  (2026-11-27)

## Corpus Check
- 775 files · ~512,920 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 12 file(s) not represented in the graph (top: (none) 6, .example 2, .toml 1)

## Summary
- 4379 nodes · 13068 edges · 191 communities (175 shown, 16 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 309 edges (avg confidence: 0.9)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `d7cb913f`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- src/index.ts
- dependencyRepository.ts
- rest.ts
- requireAdmin
- ref_vitest
- createGroupRow
- errorEnvelope.ts
- firstParam
- actions.ts
- ref_vitest
- NotFoundError
- seedUsers.ts
- e2e/helpers.ts
- requireAuth
- xml.ts
- bugRepository.ts
- tabularReport.ts
- replay.contract.test-int.ts
- run.ts
- ReportBuilder
- flagTypeAdmin.test-int.ts
- ldap.ts
- repairs.ts
- bugs.ts
- restRoutes
- createApiKeyFor
- importWriters.ts
- writers/customFields.ts
- context.ts
- workflow.ts
- flagRepository.ts
- bugs/[id]/page.tsx
- mysqlReader.ts
- mysql
- buglistPreferencesRepository.ts
- resolveUser
- importRun.ts
- attachmentTools.ts
- server/package.json
- mfaRepository.ts
- 2026-11-20 — M0 Wave 1
- shared/package.json
- ldapClient.ts
- massChange.ts
- seriesRepository.ts
- bugExportRepository.ts
- customFieldSearch.test-int.ts
- writers/m4.ts
- customFieldRepository.ts
- extensions/registry.ts
- MysqlSourceReader
- escape.ts
- ref_node_fs
- buglistLongFormat.ts
- bz52.web
- Typezilla Rebuild Plan
- siteParams.ts
- BugStatus
- transform/groups.ts
- schemas/bug.ts
- usersAdmin.ts
- mfaPolicy.test-int.ts
- schemas/customFields.ts
- releaseCheck.ts
- mfaPersistence.test-int.ts
- seeAlsoRepository.ts
- Bugzilla 5.2 Parameter Inventory (Reference Only)
- mailQueueRetention.ts
- schemas/auth.ts
- depTree.test-int.ts
- ldapClient.test.ts
- package.json
- profile/page.tsx
- lookupMap
- cadence.ts
- steps
- recoveryAfterFailures.test-int.ts
- product.ts
- sessionHeaders
- buildCustomFieldsSchema.test.ts
- properties.test.ts
- Typezilla Status
- features/params.ts
- errors.ts
- mail.ts
- booleanChartSchema
- timeTrackingRepository.ts
- seeAlso/index.ts
- workflowRepository.ts
- bugVisibility.test.ts
- M6 Search and Bug Lists Brief
- importPrivateActivity.test-int.ts
- resolveRecipients
- permissions/index.ts
- fidelity.test-int.ts
- Bugzilla 5.2 WebService Method Inventory (M0 task 1c)
- pv3 M4 — search, lists, reports, charts, requests, user pages
- schemas/flag.ts
- scheduler.ts
- M2 Importer Implementation Brief
- permissionRepository.ts
- authRepository.ts
- exports
- createTaxonomy
- bugs/page.tsx
- userPreferenceRepository.ts
- bugmailTimeRedaction.test.ts
- UnauthorizedError
- bugmailVisibility.test.ts
- reports/page.tsx
- compilerOptions
- privateOnlyBugmail.test.ts
- search/report.ts
- booleanChart.ts
- search/page.tsx
- helpers/db.ts
- openapi.test-int.ts
- nav/registry.ts
- M1–M8 task index (from `docs/plans/pv3-019-parallel-plan.md`)
- server/package.json
- envAuth.ts
- compilerOptions
- t.ts
- bugzilla-5.2-matrix.md
- migration20-parity-fields.test-int.ts
- Typezilla
- authSecurityHardening.test-int.ts
- recoveryCounter.test-int.ts
- cli.ts
- services.test-int.ts
- attachmentRepository.ts
- FlagType
- bugsToCSV
- server.ts
- chartData.ts
- bugTemplates.ts
- writers/taxonomy.ts
- Typezilla Status
- Custom Field EAV Storage
- shadowDb.ts
- bugUserLastVisitRepository.ts
- userListRepository.ts
- M0-M1 Implementation Plan
- install.sh
- tabularReport.test.ts
- allowBuilds
- importPrerequisites.test-int.ts
- API contract harness (Bugzilla 5.2 parity)
- catalogReferences.test.ts
- Typezilla Parallel Plan — Full Bugzilla 5.2 Parity (pv3)
- markdown.ts
- The plan
- bugGroupVisibilityHardening.test-int.ts
- customFieldsParity.test-int.ts
- scripts
- Importer fidelity harness (M0 task 3)
- coreAuth.test-int.ts
- Bugzilla 5.2 Parity Matrix — Index
- importGuard.test.ts
- chartData.test.ts
- scheduler.ts
- server/tsconfig.json
- BugVote Model
- M2 — Admin configuration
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
- M3 — Bug features
- M6 — API contracts
- ref_mysql2
- whines.ts
- adminUsers.test.ts
- fieldValues.ts
- infra/params.ts
- migration30-whine-claim.test-int.ts
- clauseToConditions
- tree/page.tsx
- M4 — Search, lists and reports
- NOTIFICATION_EVENTS
- impersonation.test.ts
- enabled.test.ts
- locale.test.ts

## God Nodes (most connected - your core abstractions)
1. `prisma` - 220 edges
2. `createUser()` - 213 edges
3. `createTaxonomy()` - 188 edges
4. `insertBug()` - 168 edges
5. `ValidationError` - 149 edges
6. `createGroupRow()` - 139 edges
7. `NotFoundError` - 137 edges
8. `buildApp()` - 132 edges
9. `addToGroup()` - 118 edges
10. `createApiKeyFor()` - 103 edges

## Surprising Connections (you probably didn't know these)
- `M3 task 53 + 52 — schema slice and importer M3 (2026-11-22)` --references--> `toApiBug()`  [INFERRED]
  docs/plans/pv3-019-execution.md → apps/server/src/repositories/bugRepository.ts
- `M3 hardening wave and milestone gate (2026-11-25)` --references--> `activityEntry()`  [INFERRED]
  docs/plans/pv3-019-execution.md → apps/server/src/repositories/activity.ts
- `pv3 M4 — wave 1 (2026-11-25)` --references--> `canViewBugRow()`  [INFERRED]
  docs/plans/pv3-019-execution.md → apps/server/src/repositories/permissionRepository.ts
- `Wave 1 — request queue (2026-11-25)` --references--> `canViewBugRow()`  [INFERRED]
  docs/plans/pv3-020-m4.md → apps/server/src/repositories/permissionRepository.ts
- `Wave 3 — bug list feeds (2026-11-25)` --references--> `listBugs()`  [INFERRED]
  docs/plans/pv3-020-m4.md → apps/server/src/repositories/bugRepository.ts

## Import Cycles
- 2-file cycle: `apps/server/src/repositories/bugRepository.ts -> apps/server/src/repositories/timeTrackingRepository.ts -> apps/server/src/repositories/bugRepository.ts`
- 2-file cycle: `packages/shared/src/permissions/bugVisibility.ts -> packages/shared/src/permissions/index.ts -> packages/shared/src/permissions/bugVisibility.ts`
- 3-file cycle: `apps/server/src/notifications/bugmail.ts -> apps/server/src/repositories/timeTrackingRepository.ts -> apps/server/src/repositories/bugRepository.ts -> apps/server/src/notifications/bugmail.ts`
- 3-file cycle: `apps/server/src/repositories/bugRepository.ts -> apps/server/src/repositories/timeTrackingRepository.ts -> apps/server/src/repositories/savedSearchRepository.ts -> apps/server/src/repositories/bugRepository.ts`
- 3-file cycle: `apps/server/src/repositories/bugRepository.ts -> apps/server/src/repositories/timeTrackingRepository.ts -> apps/server/src/repositories/reportRepository.ts -> apps/server/src/repositories/bugRepository.ts`
- 4-file cycle: `apps/server/src/notifications/bugmail.ts -> apps/server/src/repositories/timeTrackingRepository.ts -> apps/server/src/repositories/savedSearchRepository.ts -> apps/server/src/repositories/bugRepository.ts -> apps/server/src/notifications/bugmail.ts`
- 4-file cycle: `apps/server/src/notifications/bugmail.ts -> apps/server/src/repositories/timeTrackingRepository.ts -> apps/server/src/repositories/reportRepository.ts -> apps/server/src/repositories/bugRepository.ts -> apps/server/src/notifications/bugmail.ts`
- 4-file cycle: `apps/server/src/repositories/bugRepository.ts -> apps/server/src/repositories/timeTrackingRepository.ts -> apps/server/src/repositories/reportRepository.ts -> apps/server/src/repositories/savedSearchRepository.ts -> apps/server/src/repositories/bugRepository.ts`
- 5-file cycle: `apps/server/src/notifications/bugmail.ts -> apps/server/src/repositories/timeTrackingRepository.ts -> apps/server/src/repositories/reportRepository.ts -> apps/server/src/repositories/savedSearchRepository.ts -> apps/server/src/repositories/bugRepository.ts -> apps/server/src/notifications/bugmail.ts`

## Hyperedges (group relationships)
- **Post-v1 milestone sequence M1-M5** — docs_plans_pv1_011_post_v1_brief_m1_parity_fields, docs_plans_pv1_011_post_v1_brief_m2_importer, docs_plans_pv1_011_post_v1_brief_m3_custom_fields, docs_plans_pv1_011_post_v1_brief_m4_reports_whining, docs_plans_pv1_011_post_v1_brief_m5_voting [EXTRACTED 1.00]
- **v1 rebuild milestone briefs implementing the rebuild plan** — docs_plans_v1_001_typezilla_rebuild_rebuild_plan, docs_plans_v1_002_m0_m1_brief_m0_m1_brief, docs_plans_v1_003_m2_brief_identity_sessions, docs_plans_v1_004_m3_brief_permission_engine_brief, docs_plans_v1_005_m4_brief_bug_lifecycle_brief, docs_plans_v1_006_m5_brief_attachments_flags_brief, docs_plans_v1_007_m6_brief_search_brief, docs_plans_v1_008_m7_brief_notifications_brief, docs_plans_v1_009_m8_brief_rest_hardening_brief [EXTRACTED 1.00]
- **Whining feature stack: scheduler, at-most-once sends, user-facing docs** — readme_whining, docs_plans_pv1_014_m4_brief_whine_scheduler, docs_plans_pv1_014_m4_brief_at_most_once_sends [INFERRED 0.85]

## Communities (191 total, 16 thin omitted)

### Community 0 - "src/index.ts"
Cohesion: 0.07
Nodes (18): VERSION, createAttachmentSchema, EditCommentInput, ListCommentsQuery, listCommentsQuerySchema, MAX_PAGE_SIZE, Pagination, paginationSchema (+10 more)

### Community 1 - "dependencyRepository.ts"
Cohesion: 0.16
Nodes (17): addDependency(), applyCreateDependencies(), buildDirectionTree(), DependencyTreeOptions, expandNode(), getDependencies(), isOpen(), removeDependency() (+9 more)

### Community 2 - "rest.ts"
Cohesion: 0.06
Nodes (54): bugVersionIn(), getBugVersion(), withSeeAlso(), removeCustomFieldOption(), getPreferences(), assertVisibilityValue(), BUG_COLUMN, createFieldValue() (+46 more)

### Community 3 - "requireAdmin"
Cohesion: 0.13
Nodes (23): deleteBug(), addMember(), assertNoInheritanceCycle(), createGroup(), grantMembership(), removeMember(), requireBless(), setGroupMfaRequirement() (+15 more)

### Community 4 - "ref_vitest"
Cohesion: 0.06
Nodes (33): buildApp(), firstHeader(), loggerConfig(), normalize(), resolveClientIp(), createSessionFor(), loginAs(), post() (+25 more)

### Community 5 - "createGroupRow"
Cohesion: 0.04
Nodes (76): cachedValues, setSystemParameter(), addToGroup(), createGroupRow(), createUser(), setControl(), Taxonomy, TestUser (+68 more)

### Community 6 - "errorEnvelope.ts"
Cohesion: 0.13
Nodes (14): 1.2 `/rest/*` in `apps/server/src/routes/products.ts`, 1.3 Non-`/rest` in `apps/server/src/routes/auth.ts`, 1. Current HTTP surface (authoritative line numbers), 2.1 Error envelope — incompatible code space, 2.2 List envelope — `{data,total,limit,offset}` vs `{bugs:[...]}`, 2.3 Field naming — camelCase vs Bugzilla snake_case, 2.5 Login — `/rest/login` does not exist, 2. Cross-cutting shape deltas (the expensive ones) (+6 more)

### Community 7 - "firstParam"
Cohesion: 0.07
Nodes (68): ActivatePage(), Classification, ClassificationsPage(), CustomFieldsPage(), Named, FlagTypesPage(), Keyword, KeywordsPage() (+60 more)

### Community 8 - "actions.ts"
Cohesion: 0.08
Nodes (64): addCcAction(), addCommentAction(), addDependencyAction(), addSeeAlsoAction(), adminCrud(), adoptSessionCookie(), controlField(), createBugAction() (+56 more)

### Community 9 - "ref_vitest"
Cohesion: 0.05
Nodes (62): adapter, primary, prisma, claimable(), clearSentMails(), createEnvTransport(), deliver(), flushMailQueue() (+54 more)

### Community 10 - "NotFoundError"
Cohesion: 0.07
Nodes (55): ConflictError, NotFoundError, mapAliasConflict(), createClassification(), deleteClassification(), listClassifications(), updateClassification(), assertComponent() (+47 more)

### Community 11 - "seedUsers.ts"
Cohesion: 0.22
Nodes (8): Conventions, Environment variables for apps/web, M9 Implementation Brief — Web UI, New packages in apps/web, Next.js app setup in `apps/web/`, Playwright e2e tests (`apps/web/e2e/`), Playwright setup notes, Scope

### Community 12 - "e2e/helpers.ts"
Cohesion: 0.06
Nodes (32): getActivationToken(), ADMIN, API, loginAs(), PASSWORD, USER, bugIds, createdBugs (+24 more)

### Community 13 - "requireAuth"
Cohesion: 0.10
Nodes (24): fastify, FastifyRequest, requireAuth(), HIDDEN, idParams, patchBody, targetBody, myBugsRoutes() (+16 more)

### Community 14 - "xml.ts"
Cohesion: 0.09
Nodes (37): ATTACHMENT_CONTAINERS, ATTACHMENT_SCALARS, AttachmentRow, BUG_CONTAINERS, BUG_SCALARS, BugRow, buildTree(), CcRow (+29 more)

### Community 15 - "bugRepository.ts"
Cohesion: 0.04
Nodes (49): InvalidReferenceError, WorkflowError, runBugAfterUpdateHooks(), applyBugUpdate(), assertChangeParams(), assertMilestoneInProduct(), assertMoveAllowed(), assertOk() (+41 more)

### Community 16 - "tabularReport.ts"
Cohesion: 0.13
Nodes (27): parseChart(), tabularQuery, tabularReportRoutes(), RFC-4180, aggregateRows(), chartHeight(), crc32(), CRC_TABLE (+19 more)

### Community 17 - "replay.contract.test-int.ts"
Cohesion: 0.17
Nodes (14): ContractCase, ContractFixture, loadFixtures(), normalizeVolatile(), typezillaPath(), VOLATILE, VOLATILE_KEYS, ADMIN (+6 more)

### Community 18 - "run.ts"
Cohesion: 0.08
Nodes (38): PreflightError, DRY_RUN_TABLES, ImportStageError, runImport(), RunReport, mapCommentTags(), mapFlagTarget(), mapGroupInheritance() (+30 more)

### Community 19 - "ReportBuilder"
Cohesion: 0.07
Nodes (20): EntityCounts, ImportReport, ImportWarning, ReportBuilder, harness(), loadValuesTransform(), loadValuesWriter(), statusRows (+12 more)

### Community 20 - "flagTypeAdmin.test-int.ts"
Cohesion: 0.14
Nodes (10): createProduct(), createVersion(), authed(), mk(), mkSelect(), useValue(), anyVersion(), authed() (+2 more)

### Community 21 - "ldap.ts"
Cohesion: 0.07
Nodes (37): AuthProvider, fastify, FastifyInstance, getAuthProvider(), ldapEnvConfig(), parseRoleMap(), filterAttributes(), LdapFilter (+29 more)

### Community 22 - "repairs.ts"
Cohesion: 0.14
Nodes (22): repairBody, sanityCheckRoutes(), ascending(), bugIdsWhere(), runSanityChecks(), SanityProblem, BUG_CHILD_TABLES, deleteOrphanedRows() (+14 more)

### Community 23 - "bugs.ts"
Cohesion: 0.07
Nodes (32): ACTIVITY_FIELD_NAMES, ActivityLookups, ActivityRow, EMAIL_FIELDS, mapActivity(), BugRow, attachIdFromExtraData(), CommentRow (+24 more)

### Community 24 - "restRoutes"
Cohesion: 0.09
Nodes (58): getAttachment(), listAttachments(), logout(), addCc(), listCc(), removeCc(), listActivity(), updateBug() (+50 more)

### Community 25 - "createApiKeyFor"
Cohesion: 0.04
Nodes (24): FIXTURES_DIR, SeedContext, SEEDS, seedUser(), createApiKeyFor(), auth(), bugList(), meta() (+16 more)

### Community 26 - "importWriters.ts"
Cohesion: 0.13
Nodes (28): bugBatch(), Ctx, fetchFixtureBlob(), FIXTURE_BLOBS, importAttachments(), importBugs(), importTaxonomy(), importThroughBugs() (+20 more)

### Community 27 - "writers/customFields.ts"
Cohesion: 0.08
Nodes (31): CustomFieldType, inferType(), isBoolean(), isDate(), mapFieldType(), MappedFieldType, MergedOption, mergeOptions() (+23 more)

### Community 28 - "context.ts"
Cohesion: 0.14
Nodes (17): AttachmentRow, mapAttachment(), NamedQueryRow, AttachmentInput, writeAttachment(), lookupMap(), MapDb, recordMap() (+9 more)

### Community 29 - "workflow.ts"
Cohesion: 0.08
Nodes (16): BugLookups, mapBug(), mapBugTime(), mapResolution(), mapStatus(), lookups, LooseRow, sendMail (+8 more)

### Community 30 - "flagRepository.ts"
Cohesion: 0.10
Nodes (26): ActorContext, currentActor(), currentRequestId(), runWithActor(), storage, ActivityChange, activityEntry(), activityValue() (+18 more)

### Community 31 - "bugs/[id]/page.tsx"
Cohesion: 0.06
Nodes (48): dependencies, next@^16.4.6, react@^19.3.1, react-dom@^19.3.1, CustomFieldInputs(), Comment(), CommentBody(), CommentData (+40 more)

### Community 32 - "mysqlReader.ts"
Cohesion: 0.11
Nodes (17): existing(), EXPECTED_CHARSET, ids(), PreflightIssue, PreflightResult, runPreflight(), COLUMN_ALTERNATES, OPTIONAL_FIELDDEFS_COLUMNS (+9 more)

### Community 33 - "mysql"
Cohesion: 0.05
Nodes (37): context, dockerfile, mailpit, mysql, DATABASE_URL, HOST, MYSQL_DATABASE, MYSQL_PASSWORD (+29 more)

### Community 34 - "buglistPreferencesRepository.ts"
Cohesion: 0.18
Nodes (12): BuglistPreferences, BuglistPreferencesPatch, BuglistSortKey, decodeColumns(), decodeSort(), getBuglistPreferences(), updateBuglistPreferences(), buglistPreferencesRoutes() (+4 more)

### Community 35 - "resolveUser"
Cohesion: 0.11
Nodes (24): resolveUser(), deepestLevel(), DependencyTree, DependencyTreeNode, getDependencyTree(), MAX_TREE_BUGS, parseTreeControls(), buildDependencyGraphDot() (+16 more)

### Community 36 - "importRun.ts"
Cohesion: 0.08
Nodes (30): failingSource(), fakeSource(), FakeSourceOptions, fullColumns(), Row, SchemaColumn, FROZEN, importOptions() (+22 more)

### Community 37 - "attachmentTools.ts"
Cohesion: 0.06
Nodes (49): CodedHttpError, getSystemParameterValuesFresh(), AttachmentBaseConfig, AttachmentBaseRequest, buildAppBaseRedirect(), buildAttachmentBaseRedirect(), DEFAULT_PORTS, isAttachmentBaseHost() (+41 more)

### Community 38 - "server/package.json"
Cohesion: 0.08
Nodes (35): dependencies, bcrypt@^6.0.0, fastify@^5.12.7, @fastify/cookie@^11.1.3, @fastify/multipart@^10.1.5, @fastify/rate-limit@^11.2.1, @fastify/swagger@^9.9.2, @fastify/swagger-ui@^6.1.2 (+27 more)

### Community 39 - "mfaRepository.ts"
Cohesion: 0.12
Nodes (35): base32Decode(), base32Encode(), generateTotpSecret(), otpauthUrl(), totpAt(), RFC-6238, verifyTotp(), verifyTotpStep() (+27 more)

### Community 40 - "2026-11-20 — M0 Wave 1"
Cohesion: 0.11
Nodes (18): 2026-11-20 — M0 Wave 1, M1 execution and first gate, M2 implementation and working gate, M3 hardening wave and milestone gate (2026-11-25), M3 task 53 + 52 — schema slice and importer M3 (2026-11-22), Next work, Next work, pv3 execution log (+10 more)

### Community 41 - "shared/package.json"
Cohesion: 0.13
Nodes (16): dependencies, zod@^4.6.7, devDependencies, fast-check@^4.10.2, @types/node@^26.6.6, typescript@^5.9.3, name, private (+8 more)

### Community 42 - "ldapClient.ts"
Cohesion: 0.15
Nodes (19): bind(), boundConnections, cacheKey(), Connection, encodeLength(), enumerated(), integer(), ldapMessage() (+11 more)

### Community 43 - "massChange.ts"
Cohesion: 0.16
Nodes (22): assertTokenSecretConfigured(), canonicalIds(), decode(), encode(), expiresAt(), issueMassToken(), issueUpdateToken(), resolveTokenSecret() (+14 more)

### Community 44 - "seriesRepository.ts"
Cohesion: 0.05
Nodes (66): CollectResult, collectStats(), isRealCalendarDate(), lockName(), OLD_DATASETS, OPEN_DATASETS, RESOLVED_DATASETS, runCollection() (+58 more)

### Community 45 - "bugExportRepository.ts"
Cohesion: 0.19
Nodes (15): ActivityRow, AttachmentRow, CommentRow, findBug(), isInsider(), loadBugExport(), isTimeActivityField(), redactTimeActivity() (+7 more)

### Community 46 - "customFieldSearch.test-int.ts"
Cohesion: 0.07
Nodes (14): authed(), cleanupProductIds, authHeaders(), seedShapes(), authed(), marker(), setup(), setVotes() (+6 more)

### Community 47 - "writers/m4.ts"
Cohesion: 0.21
Nodes (19): asUtcDate(), BugUserLastVisitRow, CategoryGroupMapRow, NamedqueryFooterLinkRow, NamedqueryGroupMapRow, ProfileSettingRow, SeriesDataRow, seriesDate() (+11 more)

### Community 48 - "customFieldRepository.ts"
Cohesion: 0.08
Nodes (40): addCustomFieldOption(), afterValue(), assertField(), assertProductsExist(), assertVisibilityControl(), beforeValue(), createCustomField(), CustomFieldOptionPatch (+32 more)

### Community 49 - "extensions/registry.ts"
Cohesion: 0.09
Nodes (18): bugAfterUpdate, BugAfterUpdateContext, bugBeforeUpdate, BugBeforeUpdateContext, HookHandler, hooks, HookUnregister, HookVetoError (+10 more)

### Community 50 - "MysqlSourceReader"
Cohesion: 0.25
Nodes (4): isCfName(), MysqlSourceReader, q(), SchemaInfo

### Community 51 - "escape.ts"
Cohesion: 0.10
Nodes (30): baseUrlFor(), buglistFormatRoutes(), contentType(), Format, formatQuery, FORMATS, parseChart(), REQUIRED_COLUMNS (+22 more)

### Community 52 - "ref_node_fs"
Cohesion: 0.05
Nodes (29): FeatureRouteModule, featureRoutes(), loadFeatureRouteModules(), dirs(), migrateAll(), MIGRATIONS_DIR, SCRATCH_DB, dirs() (+21 more)

### Community 53 - "buglistLongFormat.ts"
Cohesion: 0.16
Nodes (18): listAllBugs(), buglistLongFormatRoutes(), longFormatQuery, parseLongFormatChart(), buglistTimeSummaryRoutes(), parseTimeSummaryChart(), timeSummaryQuery, buglistLongHtml() (+10 more)

### Community 54 - "bz52.web"
Cohesion: 0.09
Nodes (22): context, dockerfile, build, environment, image, tmpfs, volumes, build (+14 more)

### Community 55 - "Typezilla Rebuild Plan"
Cohesion: 0.09
Nodes (18): Permission Engine Design, Typezilla Rebuild Plan, Monorepo Layout, Test Strategy, Bug Workflow State Machine, M2 Identity and Sessions Brief, Permission Property Invariants, M3 Permission Engine Brief (+10 more)

### Community 56 - "siteParams.ts"
Cohesion: 0.21
Nodes (12): DISPLAY_PARAMS, escapeHtml(), fastify, FastifyRequest, isAdmin(), maskEmails(), pathOf(), PUBLIC_PREFIXES (+4 more)

### Community 57 - "BugStatus"
Cohesion: 0.11
Nodes (17): Corrections made during orchestrator verification, Delegation outcomes, BugStatus, isReopen(), REOPEN_TARGETS, Resolution, RESOLVED_STATUSES, TRANSITIONS (+9 more)

### Community 58 - "transform/groups.ts"
Cohesion: 0.19
Nodes (13): CONTROL_VALUES, flattenGroups(), GroupGroupRow, GroupRow, mapGroup(), mapGroupName(), UserGroupRow, mapUser() (+5 more)

### Community 59 - "schemas/bug.ts"
Cohesion: 0.33
Nodes (4): alias, CreateBugInput, isoDate, timeInputSchema

### Community 60 - "usersAdmin.ts"
Cohesion: 0.22
Nodes (15): getSetting(), getSettingValue(), listSettings(), SELECT, setSettingDefault(), searchUsers(), assertCatalogValue(), adminDeleteWhine() (+7 more)

### Community 61 - "mfaPolicy.test-int.ts"
Cohesion: 0.23
Nodes (11): base32Decode(), codeFor(), createAdmin(), enrollAndActivate(), post(), put(), requireMfa(), STEP (+3 more)

### Community 62 - "schemas/customFields.ts"
Cohesion: 0.13
Nodes (15): CUSTOM_FIELD_TYPES, CustomFieldInput, customFieldInputSchema, customFieldNameSchema, CustomFieldOptionInput, customFieldOptionInputSchema, CustomFieldType, customFieldTypeSchema (+7 more)

### Community 63 - "releaseCheck.ts"
Cohesion: 0.29
Nodes (9): CacheConfig, cacheGet(), cacheKey(), cacheSet(), exchange(), pickServer(), fetchText(), lastAttempt (+1 more)

### Community 64 - "mfaPersistence.test-int.ts"
Cohesion: 0.08
Nodes (29): base32Decode(), codeFor(), enrollAndActivate(), passwordLoginForMfa(), post(), STEP, T0, totpAt() (+21 more)

### Community 65 - "seeAlsoRepository.ts"
Cohesion: 0.30
Nodes (20): recordActivity(), addSeeAlsoUrl(), applyCreateSeeAlso(), assertCanEditAll(), BugLock, canEditLocalBug(), isAppError(), listInTx() (+12 more)

### Community 66 - "Bugzilla 5.2 Parameter Inventory (Reference Only)"
Cohesion: 0.11
Nodes (19): Bugzilla 5.2 Parameter Inventory (Reference Only), Counts, Panel: Admin (`Bugzilla/Config/Admin.pm`, sortkey 200) — 4 parameters, Panel: Advanced (`Bugzilla/Config/Advanced.pm`, sortkey 1700) — 4 parameters, Panel: Attachment (`Bugzilla/Config/Attachment.pm`, sortkey 400) — 5 parameters, Panel: Auth (`Bugzilla/Config/Auth.pm`, sortkey 300) — 14 parameters, Panel: BugChange (`Bugzilla/Config/BugChange.pm`, sortkey 500) — 7 parameters, Panel: BugFields (`Bugzilla/Config/BugFields.pm`, sortkey 600) — 10 parameters (+11 more)

### Community 67 - "mailQueueRetention.ts"
Cohesion: 0.13
Nodes (17): cutoffFor(), parseRetentionDays(), pruneMailQueue(), pruneWhineNagState(), retentionEnabled(), runRetention(), startRetentionScheduler(), MAIL (+9 more)

### Community 68 - "schemas/auth.ts"
Cohesion: 0.17
Nodes (13): activateSchema, createApiKeySchema, emailChangeSchema, forgotPasswordSchema, LoginInput, loginSchema, passwordPolicy(), RegisterInput (+5 more)

### Community 69 - "depTree.test-int.ts"
Cohesion: 0.36
Nodes (7): configureDot(), link(), makeBugs(), makeFakeDot(), restrictedDependencyFixture(), threeLevelChain(), twoDeepChain()

### Community 70 - "ldapClient.test.ts"
Cohesion: 0.33
Nodes (12): encodeLength(), enumerated(), ldapMessage(), ldapResult(), octetString(), parseChildren(), parseTlv(), SearchEvent (+4 more)

### Community 71 - "package.json"
Cohesion: 0.12
Nodes (17): devDependencies, typescript@^5.9.3, vitest@^5.0.5, typescript, vitest, name, packageManager, private (+9 more)

### Community 72 - "profile/page.tsx"
Cohesion: 0.22
Nodes (8): ImpersonationBanner(), metadata, RootLayout(), ProfilePage(), SETTING_LABEL_KEYS, UserPreference, CurrentUser, currentUser

### Community 73 - "lookupMap"
Cohesion: 0.22
Nodes (12): FlagRow, FlagTargetRow, FlagTypeRow, mapFlag(), mapFlagType(), FlagsInput, FlagTargetsInput, writeFlags() (+4 more)

### Community 74 - "cadence.ts"
Cohesion: 0.27
Nodes (7): isDue(), isoDayOfWeek(), nextDueAfter(), slotOn(), WhineScheduleSpec, daily, load()

### Community 75 - "steps"
Cohesion: 0.09
Nodes (28): runs-on, steps, jobs, e2e, security, test, name, on (+20 more)

### Community 76 - "recoveryAfterFailures.test-int.ts"
Cohesion: 0.26
Nodes (10): base32Decode(), codeFor(), enrollAndActivate(), fourWrongTotp(), passwordLoginForMfa(), post(), STEP, T0 (+2 more)

### Community 77 - "product.ts"
Cohesion: 0.43
Nodes (5): createProductSchema, GROUP_CONTROLS, groupControlSchema, productGroupControlSchema, votePolicySchema

### Community 78 - "sessionHeaders"
Cohesion: 0.12
Nodes (13): GET(), GET(), FORMATS, GET(), FORMATS, GET(), POST(), POST() (+5 more)

### Community 79 - "buildCustomFieldsSchema.test.ts"
Cohesion: 0.20
Nodes (10): buildCustomFieldsSchema(), isClear(), all, create(), due, flag, tags, team (+2 more)

### Community 80 - "properties.test.ts"
Cohesion: 0.13
Nodes (11): canConfirmBug(), ProductGroupControlRecord, BugVisibilityContext, Ctx, ctx(), reporterAndCc(), Flag, control (+3 more)

### Community 81 - "Typezilla Status"
Cohesion: 0.17
Nodes (11): M1 Parity Fields and Audit Completeness, M2 Bugzilla 5 Importer, M4 Reports and Whining, M5 Voting, Post-v1 Implementation Plan, M4 Outcome Notes, M4 Reports and Whining Brief, M5 Review Follow-ups (+3 more)

### Community 82 - "features/params.ts"
Cohesion: 0.11
Nodes (22): canonicalDefault(), listSystemParameters(), esc(), isSecret(), MASKED_SECRET, nameParams, paramsFeatureRoutes(), putBody (+14 more)

### Community 83 - "errors.ts"
Cohesion: 0.22
Nodes (9): MidairCollisionError, WatchError, addWatch(), getWatchers(), getWatching(), removeWatch(), logsFor(), respond() (+1 more)

### Community 84 - "mail.ts"
Cohesion: 0.25
Nodes (5): BuildWhineMailInput, MAIL_ROW_CAP, WhineRow, base, load()

### Community 85 - "booleanChartSchema"
Cohesion: 0.14
Nodes (12): booleanChartSchema, CHART_FIELDS, compileChart(), OPERATORS, one(), single(), one(), single() (+4 more)

### Community 86 - "timeTrackingRepository.ts"
Cohesion: 0.07
Nodes (59): ForbiddenError, ValidationError, compileBugWhere(), listBugs(), CustomFieldView, loadDefinitions(), passesGroupParam(), AxisDef (+51 more)

### Community 87 - "seeAlso/index.ts"
Cohesion: 0.26
Nodes (12): classifyTracker(), invalid(), isSeeAlsoUrl(), NormalizedSeeAlsoUrl, normalizeSeeAlsoUrl(), positiveInt(), seeAlsoMutationBodySchema, seeAlsoReplacementSchema (+4 more)

### Community 88 - "workflowRepository.ts"
Cohesion: 0.16
Nodes (16): assertNoStrandedBugs(), getWorkflowDefinition(), pairKey(), saveWorkflowDefinition(), WorkflowDb, DEFAULT_WORKFLOW, ParsedWorkflowDefinition, statusDefSchema (+8 more)

### Community 89 - "bugVisibility.test.ts"
Cohesion: 0.24
Nodes (5): VisibilityControl, CONTROL_VALUES, distinctIds(), groupsAndOutsideUser(), userIdOutsideGroups()

### Community 90 - "M6 Search and Bug Lists Brief"
Cohesion: 0.15
Nodes (9): Whine Scheduler, Boolean Chart Query Builder, CSV Export Function, Quicksearch Parser, Saved Searches, M6 Search and Bug Lists Brief, CSV Export, Grouped-Count Reports (+1 more)

### Community 91 - "importPrivateActivity.test-int.ts"
Cohesion: 0.15
Nodes (5): fixtureSql(), Fixture, Fixture, Fixture, importedFixture()

### Community 92 - "resolveRecipients"
Cohesion: 0.16
Nodes (8): BugChange, BugForRecipients, resolveRecipients(), sendMail, state, bug, base, base

### Community 93 - "permissions/index.ts"
Cohesion: 0.19
Nodes (12): M1 — Security and data model, Wave 2 (depends on 3, 5, 7), Wave 3 (depends on 8–13), Wave 4 (depends on 14, 15), Wave 5 (depends on 17), Wave 6 (depends on 16–20), BugVisibilityContext, canSeeBug() (+4 more)

### Community 94 - "fidelity.test-int.ts"
Cohesion: 0.29
Nodes (4): SQL_PATH, statusMappings, targetRows(), targetTables()

### Community 95 - "Bugzilla 5.2 WebService Method Inventory (M0 task 1c)"
Cohesion: 0.15
Nodes (13): Bugzilla 5.2 WebService Method Inventory (M0 task 1c), Bugzilla::WebService::Bug, Bugzilla::WebService::BugUserLastVisit, Bugzilla::WebService::Bugzilla, Bugzilla::WebService::Classification, Bugzilla::WebService::Component, Bugzilla::WebService::FlagType, Bugzilla::WebService::Group (+5 more)

### Community 96 - "pv3 M4 — search, lists, reports, charts, requests, user pages"
Cohesion: 0.12
Nodes (15): Checklist, M4 gate — PASS (2026-11-27), Progress log, pv3 M4 — search, lists, reports, charts, requests, user pages, Scope and reference, Slice order, Wave 1 — request queue (2026-11-25), Wave 2 — most-frequently-reported (2026-11-25) (+7 more)

### Community 97 - "schemas/flag.ts"
Cohesion: 0.43
Nodes (5): CreateFlagTypeInput, createFlagTypeSchema, FlagStatus, flagStatusSchema, setFlagSchema

### Community 99 - "M2 Importer Implementation Brief"
Cohesion: 0.18
Nodes (9): Bugzilla 5 Test Fixture, Golden Import Snapshot, ImportMap Id Mapping, Import Report, M2 Importer Implementation Brief, M2 Outcome Notes, Import Preflight Checks, Source Charset Modes (+1 more)

### Community 100 - "permissionRepository.ts"
Cohesion: 0.06
Nodes (63): errorEnvelope(), HttpError, registerErrorEnvelope(), showsDebug(), toStatus(), sendBugMail(), applyCreateParams(), assertGroupChangeAllowed() (+55 more)

### Community 101 - "authRepository.ts"
Cohesion: 0.09
Nodes (45): applyRegistrationPolicy(), Complexity, COMPLEXITY_RULES, configuredComplexity(), loginPasswordNeedsChange(), parseRegexpParam(), sessionCookieSettings(), activateUser() (+37 more)

### Community 102 - "exports"
Cohesion: 0.15
Nodes (13): exports, ./charts/tabularReport, ./i18n, ./import/xml, ./params, ./patch, ./permissions, ./permissions/bugVisibility (+5 more)

### Community 103 - "createTaxonomy"
Cohesion: 0.04
Nodes (57): createComponent(), createTaxonomy(), insertBug(), decoyFixture(), file(), authorOwnsAttachment(), editorAuthoredAttachmentOnOthersBug(), insertAttachment() (+49 more)

### Community 104 - "bugs/page.tsx"
Cohesion: 0.17
Nodes (13): BugRow, MassChangeTable(), PRIORITIES, BugListPage(), BuglistPreferences, columnsParam(), resolveColumns(), resolveSort() (+5 more)

### Community 105 - "userPreferenceRepository.ts"
Cohesion: 0.21
Nodes (21): listPersonalRequests(), listPersonalVotes(), assertKnownSetting(), buildRow(), catalogEntry(), definitionOrThrow(), getUserPreference(), listUserPreferences() (+13 more)

### Community 107 - "UnauthorizedError"
Cohesion: 0.16
Nodes (17): INVALID_CREDENTIALS, isLocalAccount(), signInDirectoryAccount(), authenticateRadius(), loginInput, RadiusConfig, attribute(), hidePassword() (+9 more)

### Community 109 - "reports/page.tsx"
Cohesion: 0.13
Nodes (16): GROUP_BY_FIELDS, Report, ReportGroup, ReportsPage(), SavedSearch, TabularPage, TabularTable, TimeReport (+8 more)

### Community 110 - "compilerOptions"
Cohesion: 0.18
Nodes (10): compilerOptions, allowJs, incremental, jsx, moduleResolution, plugins, exclude, extends (+2 more)

### Community 112 - "search/report.ts"
Cohesion: 0.29
Nodes (7): FieldDef, GROUP_BY_FIELDS, GROUPABLE_CUSTOM_TYPES, groupRows(), ReportGroup, validateGroupBy(), defs

### Community 113 - "booleanChart.ts"
Cohesion: 0.12
Nodes (22): BooleanChartGroup, BugWhere, ChartField, compileCondition(), compileConditionLeaf(), compileCustomCondition(), Condition, conditionSchema (+14 more)

### Community 114 - "search/page.tsx"
Cohesion: 0.06
Nodes (29): config, AttachmentPage(), SiblingPatch, ToolAttachment, ToolsResponse, GET(), BugRow, RunSavedSearchPage() (+21 more)

### Community 115 - "helpers/db.ts"
Cohesion: 0.13
Nodes (19): mysql-memory-server@^1.17.0, bootStandalone(), bootWorkerDb(), defaultDeps, MySQLDB, schemaNameForWorker(), schemaNameFromUrl(), SqlConnection (+11 more)

### Community 116 - "openapi.test-int.ts"
Cohesion: 0.33
Nodes (4): @apidevtools/swagger-parser@^13.1.0, collectEnumValues(), EXPECTED, @apidevtools/swagger-parser

### Community 117 - "nav/registry.ts"
Cohesion: 0.36
Nodes (6): navItems, loadNavItems(), NavItemModule, navItemsFor(), NavAudience, NavItem

### Community 118 - "M1–M8 task index (from `docs/plans/pv3-019-parallel-plan.md`)"
Cohesion: 0.20
Nodes (10): M0 — Specification and harnesses (tasks 1–7), M1–M8 task index (from `docs/plans/pv3-019-parallel-plan.md`), M1 — Security and data model (tasks 8–21), M2 — Admin configuration (tasks 22–44), M3 — Bug features (tasks 45–63), M4 — Search, lists and reports (tasks 64–82), M5 — Mail (tasks 83–94), M6 — API contracts (tasks 95–107) (+2 more)

### Community 119 - "server/package.json"
Cohesion: 0.22
Nodes (9): devDependencies, @types/bcrypt@^6.0.0, @types/nodemailer@^8.0.2, typescript@^5.9.3, vitest@^5.0.5, typescript, vitest, @types/bcrypt (+1 more)

### Community 120 - "envAuth.ts"
Cohesion: 0.47
Nodes (5): headerName(), headerValue(), resolveEnvUser(), USER_SELECT, AUTH_PROVIDER_ENV

### Community 121 - "compilerOptions"
Cohesion: 0.20
Nodes (9): compilerOptions, esModuleInterop, forceConsistentCasingInFileNames, module, moduleResolution, noEmit, skipLibCheck, strict (+1 more)

### Community 122 - "t.ts"
Cohesion: 0.17
Nodes (12): Catalog, catalog, en, localeSchema, SUPPORTED_LOCALES, UserLocale, mailCatalog, mailEn (+4 more)

### Community 123 - "bugzilla-5.2-matrix.md"
Cohesion: 0.22
Nodes (4): Bugzilla 5.2 Reference Inventory — CGI Scripts, email_in.pl, and User Settings, Root CGI scripts and email_in.pl, Row counts, User setting definitions

### Community 124 - "migration20-parity-fields.test-int.ts"
Cohesion: 0.40
Nodes (4): migrationDirs(), MIGRATIONS_DIR, SCRATCH_DB, seedAtMigration19()

### Community 125 - "Typezilla"
Cohesion: 0.22
Nodes (3): Bugzilla 5 Importer, Custom Fields, Typezilla

### Community 126 - "authSecurityHardening.test-int.ts"
Cohesion: 0.24
Nodes (9): base32Decode(), codeFor(), enrollAndActivate(), passwordLoginForMfa(), post(), STEP, T0, totpAt() (+1 more)

### Community 127 - "recoveryCounter.test-int.ts"
Cohesion: 0.24
Nodes (9): base32Decode(), codeFor(), enrollAndActivate(), passwordLoginForMfa(), post(), STEP, T0, totpAt() (+1 more)

### Community 128 - "cli.ts"
Cohesion: 0.07
Nodes (21): CliDeps, defaultSource(), errorText(), issueLines(), Out, printReport(), runCli(), Source (+13 more)

### Community 129 - "services.test-int.ts"
Cohesion: 0.08
Nodes (9): resolveWorkerId(), Auth, authed(), ENV_VARS, makeBug(), makeMailedBug(), PARAMS, radiusAccept() (+1 more)

### Community 130 - "attachmentRepository.ts"
Cohesion: 0.11
Nodes (32): assertAttachmentSize(), assertAttachmentVisible(), authorizeAttachmentEdit(), createAttachment(), deleteAttachment(), FIELD_NAMES, isAdminMember(), markObsolete() (+24 more)

### Community 131 - "FlagType"
Cohesion: 0.32
Nodes (8): FlagType, Component, Named, Bug, Fragment summary, Owning-task mapping (plan `docs/plans/pv3-019-parallel-plan.md`), Summary, Transport surface notes

### Community 132 - "bugsToCSV"
Cohesion: 0.23
Nodes (6): bugsToCSV(), cell(), RFC-4180, cell, RFC-4180, RFC-4180

### Community 133 - "server.ts"
Cohesion: 0.14
Nodes (9): SEED_PASSWORD, StartOptions, startMysqlOnce(), Running, flushMailQueue, Running, startRetentionScheduler, API_PORT (+1 more)

### Community 134 - "chartData.ts"
Cohesion: 0.33
Nodes (5): ChartInput, ChartOutput, ChartPoint, epochDay(), isCollectionDue()

### Community 135 - "bugTemplates.ts"
Cohesion: 0.38
Nodes (5): BugDescriptionInput, formatBugDescription(), GUIDED_PLACEHOLDER_KEYS, GUIDED_SECTIONS, meaningful()

### Community 136 - "writers/taxonomy.ts"
Cohesion: 0.20
Nodes (11): mapControlValue(), diffVisibility(), GroupControlRow, mapGroupControl(), ClassificationRow, mapClassification(), Named, TaxonomyInput (+3 more)

### Community 137 - "Typezilla Status"
Cohesion: 0.29
Nodes (4): Ops 015 Harness and Hygiene, Phase 5 Cost Results, Parallel Integration Suite, Per-worker Database Schemas

### Community 138 - "Custom Field EAV Storage"
Cohesion: 0.29
Nodes (5): M3 Custom Fields, Runtime Zod Schema Builder, Custom Field EAV Storage, M3 Custom Fields Implementation Brief, M3 Outcome Notes

### Community 139 - "shadowDb.ts"
Cohesion: 0.18
Nodes (11): getDatabaseUrl(), registerInfraEffects(), clients, closeShadowClients(), runWithShadow(), SHADOW_MODELS, shadowClientFor(), ShadowConfig (+3 more)

### Community 140 - "bugUserLastVisitRepository.ts"
Cohesion: 0.27
Nodes (15): assertInvolved(), BUG_SELECT, BugUserLastVisitRow, getLastVisit(), getLastVisits(), insiderEmails(), listLastVisits(), recordLastVisit() (+7 more)

### Community 141 - "userListRepository.ts"
Cohesion: 0.20
Nodes (9): BUG_SELECT, listPersonalBugs(), Paged, PersonalBugRole, PersonalBugRow, PersonalRequestRole, PersonalRequestRow, PersonalVoteRow (+1 more)

### Community 142 - "M0-M1 Implementation Plan"
Cohesion: 0.29
Nodes (5): M0-M1 Implementation Brief, mysql-memory-server Integration Testing, BugActivity Audit Rows, M0-M1 Implementation Plan, truncateAll Per-test Reset

### Community 143 - "install.sh"
Cohesion: 0.52
Nodes (6): die(), info(), prompt(), install.sh script, success(), warn()

### Community 145 - "allowBuilds"
Cohesion: 0.29
Nodes (6): allowBuilds, bcrypt, esbuild, prisma, @prisma/engines, packages

### Community 146 - "importPrerequisites.test-int.ts"
Cohesion: 0.33
Nodes (5): CORE_GROUPS, ensureCoreGroups(), runSeed(), USER_PREFERENCE_CATALOG, CORE

### Community 147 - "API contract harness (Bugzilla 5.2 parity)"
Cohesion: 0.33
Nodes (5): API contract harness (Bugzilla 5.2 parity), Fixtures, Layout, Recording fixtures from the live 5.2 reference, Running the replay (offline, deterministic)

### Community 148 - "catalogReferences.test.ts"
Cohesion: 0.31
Nodes (7): FeatureCatalog, loadFeatureCatalogs(), mergeFeatureCatalogs(), here, referencedKeys(), SRC_ROOTS, tsFiles()

### Community 149 - "Typezilla Parallel Plan — Full Bugzilla 5.2 Parity (pv3)"
Cohesion: 0.10
Nodes (19): M0 — Specification and harnesses, M5 — Mail, M7 — Importer and XML completeness, M8 — Final checks, Risks and mitigations, Rules for every subagent prompt, Scope and acceptance criteria, Typezilla Parallel Plan — Full Bugzilla 5.2 Parity (pv3) (+11 more)

### Community 150 - "markdown.ts"
Cohesion: 0.31
Nodes (10): codeToken(), escapeHtml(), isBlockStart(), renderBlocks(), renderCommentMarkdown(), renderInline(), renderLinks(), stripDangerousMarkup() (+2 more)

### Community 151 - "The plan"
Cohesion: 0.20
Nodes (9): Context for the executing session, Execution notes for the orchestrating session, The plan, Typezilla Parallel Plan — Full Bugzilla Parity (pv2), Wave 1 (parallel — all red tests + recon; no two tasks touch the same file), Wave 2 (depends on 1 — green for wave-1 behaviors; builders need their red tests to exist), Wave 4 (depends on 3), Wave 5 (depends on 4 and on the task-8 recon report) (+1 more)

### Community 152 - "bugGroupVisibilityHardening.test-int.ts"
Cohesion: 0.33
Nodes (3): login(), restrictedFixture(), setBugAccessFlags()

### Community 153 - "customFieldsParity.test-int.ts"
Cohesion: 0.38
Nodes (4): adminPost(), authed(), LARGE, mkController()

### Community 154 - "scripts"
Cohesion: 0.40
Nodes (5): scripts, dev, import, seed, test:integration

### Community 155 - "Importer fidelity harness (M0 task 3)"
Cohesion: 0.40
Nodes (4): Current state: MINIMAL DEV FIXTURE (intentionally red), Importer fidelity harness (M0 task 3), Regenerating the reference dump, Running

### Community 156 - "coreAuth.test-int.ts"
Cohesion: 0.33
Nodes (5): makeAdmin(), makeBug(), multipart(), PARAMS, upload()

### Community 157 - "Bugzilla 5.2 Parity Matrix — Index"
Cohesion: 0.40
Nodes (5): Assessment progress, Bugzilla 5.2 Parity Matrix — Index, Owning milestone/task explanation, Scope definitions, Status of this index

### Community 158 - "importGuard.test.ts"
Cohesion: 0.33
Nodes (5): findForbiddenImports(), IMPORT_DIR, specifiers(), tsFiles(), WORKFLOW_VALIDATORS

### Community 159 - "chartData.test.ts"
Cohesion: 0.40
Nodes (3): ChartInput, ChartLogic, Point

### Community 160 - "scheduler.ts"
Cohesion: 0.21
Nodes (18): Session, getPreferencesForUsers(), buildWhineMail(), claimTick(), MAIL_COLUMNS, nagStaleAssignees(), periodSlot(), releaseTick() (+10 more)

### Community 161 - "server/tsconfig.json"
Cohesion: 0.50
Nodes (3): extends, include, ../../tsconfig.base.json

### Community 163 - "M2 — Admin configuration"
Cohesion: 0.29
Nodes (7): M2 — Admin configuration, Wave 10 (depends on 33–39), Wave 11 (depends on 40, 41), Wave 12 (depends on 42, 43), Wave 7 (depends on 21; uses task 6), Wave 8 (depends on 22–29), Wave 9 (depends on 30–32)

### Community 164 - "M7 Notifications Brief"
Cohesion: 0.50
Nodes (3): Bugmail Composer, Email Preferences, M7 Notifications Brief

### Community 165 - "quicksearch.ts"
Cohesion: 0.10
Nodes (27): DATE_FIELDS, defaultWords(), EXEC_FIELD_MAP, EXECUTABLE_FIELDS, expandOrTerms(), FIELD_MAP, fieldSyntax(), OPERATOR_SYMBOLS (+19 more)

### Community 166 - "shared/tsconfig.json"
Cohesion: 0.50
Nodes (3): extends, include, ../../tsconfig.base.json

### Community 176 - "M3 — Bug features"
Cohesion: 0.29
Nodes (7): M3 — Bug features, Wave 13 (depends on 44), Wave 14 (depends on 45–52), Wave 15 (depends on 53), Wave 16 (depends on 56–59), Wave 17 (depends on 60), Wave 18 (depends on 54–62)

### Community 177 - "M6 — API contracts"
Cohesion: 0.29
Nodes (7): M6 — API contracts, Wave 28 (depends on 94; extends task 2), Wave 29 (depends on 95–99), Wave 30 (depends on 100), Wave 31 (depends on 102, 103), Wave 32 (depends on 104, 105), Wave 33 (depends on 101, 106)

### Community 178 - "ref_mysql2"
Cohesion: 0.06
Nodes (38): FIXTURE_DIR, fixtureDbName(), loadBugzillaFixture(), scratchDbName(), startMysqlOnceForWorker(), BRIEF_TABLES, Fixture, load() (+30 more)

### Community 180 - "adminUsers.test.ts"
Cohesion: 0.25
Nodes (6): ADMIN, adminSession, db, inject(), plebSession, USER

### Community 181 - "fieldValues.ts"
Cohesion: 0.38
Nodes (5): EDITABLE_FIELD_NAMES, EditableFieldName, editableFieldNameSchema, FieldValueInput, fieldValueInputSchema

### Community 182 - "infra/params.ts"
Cohesion: 0.40
Nodes (5): INFRA_PARAMS, InfraParams, loadInfraParams(), perRequest, readInfraParams()

### Community 183 - "migration30-whine-claim.test-int.ts"
Cohesion: 0.40
Nodes (5): dirs(), migrateAll(), MIGRATIONS_DIR, SCHEMA_FILE, SCRATCH_DB

### Community 184 - "clauseToConditions"
Cohesion: 0.47
Nodes (5): clausesToConditions(), clauseToConditions(), clauseToGroups(), quickSearchToChart(), resolveOperator()

### Community 185 - "tree/page.tsx"
Cohesion: 0.50
Nodes (4): BugTreePage(), DependencyTree, TreeBranch(), TreeNode

### Community 186 - "M4 — Search, lists and reports"
Cohesion: 0.40
Nodes (5): M4 — Search, lists and reports, Wave 19 (depends on 63), Wave 20 (depends on 64–71), Wave 21 (depends on 72–75), Wave 22 (depends on 76–81)

### Community 187 - "NOTIFICATION_EVENTS"
Cohesion: 0.50
Nodes (3): NOTIFICATION_EVENTS, NotificationEvent, notificationEventSchema

### Community 188 - "impersonation.test.ts"
Cohesion: 0.25
Nodes (6): ADMIN, adminSession, db, impersonationSession, inject(), TARGET

### Community 189 - "enabled.test.ts"
Cohesion: 0.50
Nodes (3): ENV_KEYS, load(), saved

### Community 190 - "locale.test.ts"
Cohesion: 0.50
Nodes (3): NOW, sent, state

## Knowledge Gaps
- **55 isolated node(s):** `RFC-2865`, `../../tsconfig.base.json`, `RFC-4180`, `../../tsconfig.base.json`, `../../tsconfig.base.json` (+50 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 1601 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **16 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `prisma` connect `ref_vitest` to `cli.ts`, `dependencyRepository.ts`, `attachmentRepository.ts`, `requireAdmin`, `rest.ts`, `server.ts`, `createGroupRow`, `ref_vitest`, `services.test-int.ts`, `NotFoundError`, `bugUserLastVisitRepository.ts`, `userListRepository.ts`, `requireAuth`, `bugRepository.ts`, `importPrerequisites.test-int.ts`, `run.ts`, `flagTypeAdmin.test-int.ts`, `ldap.ts`, `repairs.ts`, `restRoutes`, `createApiKeyFor`, `importWriters.ts`, `bugGroupVisibilityHardening.test-int.ts`, `context.ts`, `customFieldsParity.test-int.ts`, `flagRepository.ts`, `coreAuth.test-int.ts`, `mysqlReader.ts`, `scheduler.ts`, `buglistPreferencesRepository.ts`, `importRun.ts`, `mfaRepository.ts`, `ldapClient.ts`, `seriesRepository.ts`, `bugExportRepository.ts`, `customFieldSearch.test-int.ts`, `customFieldRepository.ts`, `extensions/registry.ts`, `ref_mysql2`, `escape.ts`, `buglistLongFormat.ts`, `infra/params.ts`, `siteParams.ts`, `usersAdmin.ts`, `mfaPolicy.test-int.ts`, `mfaPersistence.test-int.ts`, `seeAlsoRepository.ts`, `mailQueueRetention.ts`, `depTree.test-int.ts`, `recoveryAfterFailures.test-int.ts`, `features/params.ts`, `errors.ts`, `timeTrackingRepository.ts`, `workflowRepository.ts`, `importPrivateActivity.test-int.ts`, `resolveRecipients`, `fidelity.test-int.ts`, `permissionRepository.ts`, `authRepository.ts`, `createTaxonomy`, `userPreferenceRepository.ts`, `UnauthorizedError`, `envAuth.ts`, `migration20-parity-fields.test-int.ts`, `authSecurityHardening.test-int.ts`, `recoveryCounter.test-int.ts`?**
  _High betweenness centrality (0.089) - this node is a cross-community bridge._
- **Are the 11 inferred relationships involving `insertBug()` (e.g. with `makeBug()` and `makeBug()`) actually correct?**
  _`insertBug()` has 11 INFERRED edges - model-reasoned connections that need verification._
- **What connects `RFC-2865`, `../../tsconfig.base.json`, `RFC-4180` to the rest of the system?**
  _55 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `src/index.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.06747638326585695 - nodes in this community are weakly interconnected._
- **Why does `canSeeBug()` connect `permissions/index.ts` to `permissionRepository.ts`, `properties.test.ts`, `run.ts`, `Typezilla Parallel Plan — Full Bugzilla 5.2 Parity (pv3)`, `M1–M8 task index (from `docs/plans/pv3-019-parallel-plan.md`)`, `bugVisibility.test.ts`?**
  _High betweenness centrality (0.035) - this node is a cross-community bridge._
- **Should `rest.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.05889724310776942 - nodes in this community are weakly interconnected._
- **Why does `Typezilla Parallel Plan — Full Bugzilla 5.2 Parity (pv3)` connect `Typezilla Parallel Plan — Full Bugzilla 5.2 Parity (pv3)` to `M2 — Admin configuration`, `M3 — Bug features`, `M6 — API contracts`, `M4 — Search, lists and reports`, `permissions/index.ts`?**
  _High betweenness centrality (0.027) - this node is a cross-community bridge._