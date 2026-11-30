# Graph Report - typezilla  (2026-11-29)

## Corpus Check
- 860 files · ~577,985 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 12 file(s) not represented in the graph (top: (none) 6, .example 2, .toml 1)

## Summary
- 4881 nodes · 14613 edges · 195 communities (181 shown, 14 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 323 edges (avg confidence: 0.9)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `c36c2326`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- bugService.ts
- rpc/xmlrpc.ts
- bugRepository.ts
- writers/customFields.ts
- ref_vitest
- flags.ts
- permissionRepository.ts
- firstParam
- actions.ts
- systemParameterRepository.ts
- ConflictError
- run.ts
- e2e/helpers.ts
- activity.test.ts
- xml.ts
- pv2-018 Task 23 — Bugzilla REST v1 compatibility layer
- tabularReport.ts
- bugs/[id]/page.tsx
- buglistLongFormat.ts
- ReportBuilder
- shared/package.json
- NotFoundError
- repairs.ts
- requireAdmin
- rest.ts
- createUser
- importWriters.ts
- jsonrpc.contract.test-int.ts
- src/db.ts
- m1Attachments.test.ts
- bugs.ts
- search/page.tsx
- mfaLockEnforcement.test-int.ts
- mysql
- recoveryCounter.test-int.ts
- product.ts
- importRun.ts
- attachmentTools.ts
- server/package.json
- mfaRepository.ts
- 2026-11-20 — M0 Wave 1
- flagRepository.ts
- ldapClient.ts
- src/index.ts
- seriesRepository.ts
- timeTrackingRepository.ts
- errors.ts
- sessionHeaders
- routes/auth.ts
- extensions/registry.ts
- resolveUser
- helpers/db.ts
- markdown.test.ts
- MysqlSourceReader
- bz52.web
- Typezilla Rebuild Plan
- transform/groups.ts
- customFieldRepository.test-int.ts
- services.test-int.ts
- recorder.ts
- mailQueueRetention.test-int.ts
- seeAlso/index.ts
- schemas/customFields.ts
- shadowDb.ts
- writers/taxonomy.ts
- dataDriven.ts
- Bugzilla 5.2 Parameter Inventory (Reference Only)
- siteParams.ts
- schemas/auth.ts
- mysqlReader.ts
- t.ts
- package.json
- bugmail.ts
- mfaPersistence.test-int.ts
- cadence.ts
- steps
- ldapClient.test.ts
- bugTokens.ts
- run.ts
- buglistFormats.ts
- paramAuth.ts
- Typezilla Status
- m5.ts
- emailPreferenceRepository.ts
- server.ts
- compileChart
- parse.ts
- createCustomField
- createGroupRow
- rpc/jsonrpc.ts
- M6 Search and Bug Lists Brief
- buglistPreferencesRepository.ts
- web/package.json
- devDependencies
- writers/m4.ts
- Bugzilla 5.2 WebService Method Inventory (M0 task 1c)
- Progress log
- flagTypeAdmin.test-int.ts
- xmlReader.ts
- M2 Importer Implementation Brief
- bugExportRepository.ts
- UnauthorizedError
- recoveryAfterFailures.test-int.ts
- workflow/index.ts
- bugs/page.tsx
- userPreferenceRepository.ts
- authSecurityHardening.test-int.ts
- depTree.test-int.ts
- workflow.ts
- reports/page.tsx
- compilerOptions
- bugmailParityPreferences.test.ts
- requestQueueRepository.ts
- booleanChart.ts
- createTaxonomy
- ref_mysql2
- attachmentBase.ts
- nav/registry.ts
- M1–M8 task index (from `docs/plans/pv3-019-parallel-plan.md`)
- schemas/bug.ts
- customFieldRepository.ts
- compilerOptions
- bugmailDigest.test.ts
- bugzilla-5.2-matrix.md
- params/registry.ts
- Typezilla
- attachmentTools.ts
- M9 Implementation Brief — Web UI
- exports
- whineParity.test-int.ts
- csv.properties.test.ts
- FlagType
- xmlrpcHarness.ts
- process.ts
- chartData.ts
- mfaPolicy.test-int.ts
- releaseCheck.ts
- Typezilla Status
- Custom Field EAV Storage
- features/params.ts
- importPrerequisites.test-int.ts
- search/report.ts
- M0-M1 Implementation Plan
- install.sh
- repositories/activity.ts
- allowBuilds
- buildCustomFieldsSchema.test.ts
- API contract harness (Bugzilla 5.2 parity)
- retentionScheduler.test.ts
- Typezilla Parallel Plan — Full Bugzilla 5.2 Parity (pv3)
- fidelity.test-int.ts
- booleanChartSchema
- scripts
- seedUsers.ts
- booleanChartCustomFields.test.ts
- Importer fidelity harness (M0 task 3)
- M2 — Admin configuration
- M3 — Bug features
- M6 — API contracts
- bugTemplates.ts
- scheduler.ts
- server/tsconfig.json
- BugVote Model
- seeAlsoUpdate.test-int.ts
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
- envAuth.ts
- bugParityUpdate.test-int.ts
- requireAuth
- migration20-parity-fields.test-int.ts
- vote.test-int.ts
- M5 — Mail
- bugVisibility.test.ts
- bugVisibilityOverrides.test.ts
- fieldValues.ts
- whineScheduler.test-int.ts
- M4 — Search, lists and reports
- enabled.test.ts
- impersonation.test.ts
- search/timeTracking.test.ts
- migration31-auth-provider.test-int.ts
- api.ts
- permissions/index.ts
- mail.test.ts

## God Nodes (most connected - your core abstractions)
1. `createUser()` - 247 edges
2. `prisma` - 246 edges
3. `createTaxonomy()` - 208 edges
4. `ValidationError` - 183 edges
5. `insertBug()` - 183 edges
6. `createGroupRow()` - 151 edges
7. `NotFoundError` - 150 edges
8. `buildApp()` - 141 edges
9. `addToGroup()` - 129 edges
10. `createApiKeyFor()` - 112 edges

## Surprising Connections (you probably didn't know these)
- `Playwright setup notes` --references--> `startMysqlOnce()`  [INFERRED]
  docs/plans/v1-010-m9-brief.md → apps/server/test/helpers/db.ts
- `Remaining review follow-ups` --references--> `BugChildTable`  [INFERRED]
  docs/plans/pv3-019-execution.md → apps/server/src/sanity/queries.ts
- `Remaining review follow-ups` --references--> `BugIdColumn`  [INFERRED]
  docs/plans/pv3-019-execution.md → apps/server/src/sanity/queries.ts
- `M3 hardening wave and milestone gate (2026-11-25)` --references--> `activityEntry()`  [INFERRED]
  docs/plans/pv3-019-execution.md → apps/server/src/repositories/activity.ts
- `pv3 M4 — wave 1 (2026-11-25)` --references--> `canViewBugRow()`  [INFERRED]
  docs/plans/pv3-019-execution.md → apps/server/src/repositories/permissionRepository.ts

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

## Communities (195 total, 14 thin omitted)

### Community 0 - "bugService.ts"
Cohesion: 0.05
Nodes (103): assertAttachmentVisible(), authorizeAttachmentEdit(), deleteAttachment(), FIELD_NAMES, getAttachment(), isAdminMember(), listAttachments(), markObsolete() (+95 more)

### Community 1 - "rpc/xmlrpc.ts"
Cohesion: 0.10
Nodes (38): resolveApiKeyUser(), revokeApiKeyByValue(), xmlrpcRoutes(), ANONYMOUS, bugAddComment(), bugComments(), bugCreate(), bugGet() (+30 more)

### Community 2 - "bugRepository.ts"
Cohesion: 0.05
Nodes (50): issueUpdateToken(), InvalidReferenceError, MidairCollisionError, runBugAfterUpdateHooks(), applyBugUpdate(), assertChangeParams(), assertMilestoneInProduct(), assertMoveAllowed() (+42 more)

### Community 3 - "writers/customFields.ts"
Cohesion: 0.07
Nodes (27): ids(), SourceReader, CustomFieldType, inferType(), isBoolean(), isDate(), mapFieldType(), MappedFieldType (+19 more)

### Community 4 - "ref_vitest"
Cohesion: 0.05
Nodes (46): buildApp(), firstHeader(), loggerConfig(), normalize(), resolveClientIp(), FIXTURES_DIR, SEEDS, seedUser() (+38 more)

### Community 5 - "flags.ts"
Cohesion: 0.13
Nodes (17): FlagRow, FlagTargetRow, FlagTypeRow, mapFlag(), mapFlagType(), FlagsInput, FlagTargetsInput, fakeDb() (+9 more)

### Community 6 - "permissionRepository.ts"
Cohesion: 0.10
Nodes (29): OPEN_DATASETS, BUG_VISIBILITY_SELECT, bugGroupAllCondition(), bugGroupVisibilityCondition(), BugVisibilityRow, canViewBug(), canViewBugRow(), getViewer() (+21 more)

### Community 7 - "firstParam"
Cohesion: 0.08
Nodes (74): ActivatePage(), Classification, ClassificationsPage(), CustomFieldsPage(), Named, FlagTypesPage(), Keyword, KeywordsPage() (+66 more)

### Community 8 - "actions.ts"
Cohesion: 0.05
Nodes (73): DELIVERY_LABEL_KEYS, DELIVERY_SETTINGS, eventLabel(), MATRIX_EVENT_ROWS, ROLE_COLUMNS, ROLE_KEYS, UserPreference, GET() (+65 more)

### Community 9 - "systemParameterRepository.ts"
Cohesion: 0.04
Nodes (64): claimable(), clearSentMails(), createEnvTransport(), deliver(), flushMailQueue(), getSentMails(), getTransport(), isOn() (+56 more)

### Community 10 - "ConflictError"
Cohesion: 0.07
Nodes (56): ConflictError, mapAliasConflict(), createClassification(), deleteClassification(), listClassifications(), updateClassification(), assertComponent(), assertProduct() (+48 more)

### Community 11 - "run.ts"
Cohesion: 0.09
Nodes (44): existing(), PreflightError, runPreflight(), DRY_RUN_TABLES, ImportStageError, runImport(), mapCommentTags(), mapFlagTarget() (+36 more)

### Community 12 - "e2e/helpers.ts"
Cohesion: 0.09
Nodes (12): getActivationToken(), ADMIN, API, loginAs(), PASSWORD, USER, bugIds, createdBugs (+4 more)

### Community 13 - "activity.test.ts"
Cohesion: 0.12
Nodes (10): ACTIVITY_FIELD_NAMES, UPDATABLE_FIELDS, fields, lookups, row, users, load(), collectWarnings() (+2 more)

### Community 14 - "xml.ts"
Cohesion: 0.09
Nodes (35): ATTACHMENT_CONTAINERS, ATTACHMENT_SCALARS, AttachmentRow, BUG_CONTAINERS, BUG_SCALARS, BugRow, buildTree(), CcRow (+27 more)

### Community 15 - "pv2-018 Task 23 — Bugzilla REST v1 compatibility layer"
Cohesion: 0.25
Nodes (7): 1. Auth (Bugzilla credential forms), 2. login / logout / valid_login, 3. Bug routes and response shapes, 4. cc / votes adapters, product / user / field, 5. Intentional deviations (documented, not chased), 6. Test/verification record, pv2-018 Task 23 — Bugzilla REST v1 compatibility layer

### Community 16 - "tabularReport.ts"
Cohesion: 0.13
Nodes (24): aggregateRows(), chartHeight(), crc32(), CRC_TABLE, csvEscape(), encodePng(), escapeXml(), escapeXmlAttribute() (+16 more)

### Community 17 - "bugs/[id]/page.tsx"
Cohesion: 0.08
Nodes (40): CustomFieldInputs(), EDITABLE_RESOLUTIONS, EditBug, EditForm(), EditProductOption, Activity, BugPage(), CommentRow (+32 more)

### Community 18 - "buglistLongFormat.ts"
Cohesion: 0.13
Nodes (22): listAllBugs(), listComments(), buglistLongFormatRoutes(), longFormatQuery, parseLongFormatChart(), buglistTimeSummaryRoutes(), parseTimeSummaryChart(), timeSummaryQuery (+14 more)

### Community 19 - "ReportBuilder"
Cohesion: 0.06
Nodes (20): EntityCounts, ImportReport, ImportWarning, ReportBuilder, loadParamsWriter(), loadValuesTransform(), loadValuesWriter(), statusRows (+12 more)

### Community 20 - "shared/package.json"
Cohesion: 0.19
Nodes (12): dependencies, zod@^4.6.7, devDependencies, fast-check@^4.10.2, @types/node@^26.6.6, typescript@^5.9.3, name, private (+4 more)

### Community 21 - "NotFoundError"
Cohesion: 0.15
Nodes (24): NotFoundError, deleteBug(), removeCustomFieldOption(), setBugGroups(), getSetting(), getSettingValue(), listSettings(), SELECT (+16 more)

### Community 22 - "repairs.ts"
Cohesion: 0.14
Nodes (21): ascending(), bugIdsWhere(), runSanityChecks(), SanityProblem, BUG_CHILD_TABLES, BugChildTable, BugIdColumn, deleteOrphanedRows() (+13 more)

### Community 23 - "requireAdmin"
Cohesion: 0.18
Nodes (19): addMember(), assertNoInheritanceCycle(), createGroup(), grantMembership(), removeMember(), requireBless(), setGroupMfaRequirement(), setGroupVisibility() (+11 more)

### Community 24 - "rest.ts"
Cohesion: 0.04
Nodes (73): WatchError, addCc(), listCc(), removeCc(), withCustomFields(), withMyVote(), withSeeAlso(), ComponentWatcherRef (+65 more)

### Community 25 - "createUser"
Cohesion: 0.03
Nodes (47): createApiKeyFor(), createUser(), authed(), authed(), defaultPreferences, apiHeaders(), authHeaders(), authHeaders() (+39 more)

### Community 26 - "importWriters.ts"
Cohesion: 0.13
Nodes (28): bugBatch(), Ctx, fetchFixtureBlob(), FIXTURE_BLOBS, importAttachments(), importBugs(), importTaxonomy(), importThroughBugs() (+20 more)

### Community 27 - "jsonrpc.contract.test-int.ts"
Cohesion: 0.12
Nodes (20): FIXTURES_DIR, JsonRpcCase, SeedContext, SEEDS, seedUser(), withLoginToken(), ContractCase, ContractFixture (+12 more)

### Community 28 - "src/db.ts"
Cohesion: 0.05
Nodes (29): adapter, primary, prisma, updateBug(), invalidate(), createComponent(), createProduct(), fixtureSql() (+21 more)

### Community 29 - "m1Attachments.test.ts"
Cohesion: 0.20
Nodes (7): AttachmentRow, mapAttachment(), AttachmentInput, harness(), lookups, lookups, row

### Community 30 - "bugs.ts"
Cohesion: 0.06
Nodes (33): ActivityLookups, ActivityRow, EMAIL_FIELDS, mapActivity(), BugLookups, BugRow, mapBug(), mapBugTime() (+25 more)

### Community 31 - "search/page.tsx"
Cohesion: 0.17
Nodes (10): AdvancedSearchForm(), AdvancedSearchFormProps, ConditionRow, EMPTY_ROW, BugRow, isChartJson(), MetaResponse, SearchPage() (+2 more)

### Community 32 - "mfaLockEnforcement.test-int.ts"
Cohesion: 0.26
Nodes (10): base32Decode(), codeFor(), enrollAndActivate(), lockOutViaWrongTotp(), passwordLoginForMfa(), post(), STEP, T0 (+2 more)

### Community 33 - "mysql"
Cohesion: 0.05
Nodes (37): context, dockerfile, mailpit, mysql, DATABASE_URL, HOST, MYSQL_DATABASE, MYSQL_PASSWORD (+29 more)

### Community 34 - "recoveryCounter.test-int.ts"
Cohesion: 0.24
Nodes (9): base32Decode(), codeFor(), enrollAndActivate(), passwordLoginForMfa(), post(), STEP, T0, totpAt() (+1 more)

### Community 35 - "product.ts"
Cohesion: 0.29
Nodes (7): createProductSchema, groupControlSchema, productGroupControlSchema, votePolicySchema, BugVoteCount, castVoteSchema, INT32_MAX

### Community 36 - "importRun.ts"
Cohesion: 0.07
Nodes (30): failingSource(), fakeSource(), FakeSourceOptions, fullColumns(), Row, SchemaColumn, FROZEN, importOptions() (+22 more)

### Community 37 - "attachmentTools.ts"
Cohesion: 0.09
Nodes (25): byteLength(), diffPostImages(), displayPath(), escapeHtml(), fileKey(), FileState, hunkHeader(), InterdiffOptions (+17 more)

### Community 38 - "server/package.json"
Cohesion: 0.08
Nodes (36): dependencies, bcrypt@^6.0.0, fastify@^5.12.7, @fastify/cookie@^11.1.3, @fastify/multipart@^10.1.5, @fastify/rate-limit@^11.2.1, @fastify/swagger@^9.9.2, @fastify/swagger-ui@^6.1.2 (+28 more)

### Community 39 - "mfaRepository.ts"
Cohesion: 0.12
Nodes (36): base32Decode(), base32Encode(), generateTotpSecret(), otpauthUrl(), totpAt(), RFC-6238, verifyTotp(), verifyTotpStep() (+28 more)

### Community 40 - "2026-11-20 — M0 Wave 1"
Cohesion: 0.08
Nodes (23): toApiBug(), 2026-11-20 — M0 Wave 1, M1 execution and first gate, M2 implementation and working gate, M3 hardening wave and milestone gate (2026-11-25), M3 task 53 + 52 — schema slice and importer M3 (2026-11-22), Next work, Next work (+15 more)

### Community 41 - "flagRepository.ts"
Cohesion: 0.14
Nodes (22): addFlagExclusion(), addFlagInclusion(), addTarget(), assertApplies(), ccAddresses(), FlagTypePatch, isMemberOf(), removeFlagExclusion() (+14 more)

### Community 42 - "ldapClient.ts"
Cohesion: 0.08
Nodes (38): bind(), boundConnections, cacheKey(), Connection, encodeLength(), enumerated(), integer(), ldapMessage() (+30 more)

### Community 43 - "src/index.ts"
Cohesion: 0.06
Nodes (10): VERSION, createAttachmentSchema, EditCommentInput, editCommentSchema, ListCommentsQuery, listCommentsQuerySchema, EVENTS, RELS (+2 more)

### Community 44 - "seriesRepository.ts"
Cohesion: 0.13
Nodes (35): CollectResult, collectStats(), isRealCalendarDate(), lockName(), OLD_DATASETS, RESOLVED_DATASETS, runCollection(), SeriesError (+27 more)

### Community 45 - "timeTrackingRepository.ts"
Cohesion: 0.06
Nodes (66): ForbiddenError, assertGroupChangeAllowed(), compileBugWhere(), listBugs(), searchCommentTags(), CustomFieldView, loadDefinitions(), getUserGroupIds() (+58 more)

### Community 46 - "errors.ts"
Cohesion: 0.10
Nodes (30): BUGZILLA_REST_DOC, BugzillaWsError, fastify, FastifyRequest, assertInvolved(), BUG_SELECT, BugUserLastVisitRow, getLastVisit() (+22 more)

### Community 47 - "sessionHeaders"
Cohesion: 0.12
Nodes (13): GET(), GET(), FORMATS, GET(), FORMATS, GET(), POST(), POST() (+5 more)

### Community 48 - "routes/auth.ts"
Cohesion: 0.09
Nodes (44): applyRegistrationPolicy(), Complexity, COMPLEXITY_RULES, configuredComplexity(), loginPasswordNeedsChange(), parseRegexpParam(), sessionCookieSettings(), assertAttachmentSize() (+36 more)

### Community 49 - "extensions/registry.ts"
Cohesion: 0.06
Nodes (19): bugAfterUpdate, BugAfterUpdateContext, bugBeforeUpdate, BugBeforeUpdateContext, HookHandler, hooks, HookUnregister, HookVetoError (+11 more)

### Community 50 - "resolveUser"
Cohesion: 0.09
Nodes (31): WorkflowError, resolveUser(), applyCreateDependencies(), buildDirectionTree(), deepestLevel(), DependencyTree, DependencyTreeNode, DependencyTreeOptions (+23 more)

### Community 51 - "helpers/db.ts"
Cohesion: 0.09
Nodes (25): mysql-memory-server@^1.17.0, bootStandalone(), bootWorkerDb(), closeTruncateConnection(), createCachedConnect(), defaultDeps, MySQLDB, schemaNameForWorker() (+17 more)

### Community 52 - "markdown.test.ts"
Cohesion: 0.14
Nodes (16): Comment(), CommentBody(), CommentData, editCommentAction(), tagCommentAction(), codeToken(), escapeHtml(), isBlockStart() (+8 more)

### Community 53 - "MysqlSourceReader"
Cohesion: 0.22
Nodes (4): isCfName(), MysqlSourceReader, q(), SchemaInfo

### Community 54 - "bz52.web"
Cohesion: 0.09
Nodes (22): context, dockerfile, build, environment, image, tmpfs, volumes, build (+14 more)

### Community 55 - "Typezilla Rebuild Plan"
Cohesion: 0.09
Nodes (18): Permission Engine Design, Typezilla Rebuild Plan, Monorepo Layout, Test Strategy, Bug Workflow State Machine, M2 Identity and Sessions Brief, Permission Property Invariants, M3 Permission Engine Brief (+10 more)

### Community 56 - "transform/groups.ts"
Cohesion: 0.13
Nodes (16): CONTROL_VALUES, flattenGroups(), GroupGroupRow, GroupRow, mapGroup(), mapGroupName(), UserGroupRow, mapUser() (+8 more)

### Community 57 - "customFieldRepository.test-int.ts"
Cohesion: 0.24
Nodes (9): addCustomFieldOption(), assertField(), assertProductsExist(), assertVisibilityControl(), optionView(), parse(), removeCustomField(), updateCustomField() (+1 more)

### Community 58 - "services.test-int.ts"
Cohesion: 0.09
Nodes (9): FeatureRouteModule, featureRoutes(), loadFeatureRouteModules(), resolveWorkerId(), ENV_VARS, PARAMS, radiusAccept(), startRadiusServer() (+1 more)

### Community 59 - "recorder.ts"
Cohesion: 0.04
Nodes (35): readme, FIXTURE_README, README, findForbiddenImports(), IMPORT_DIR, specifiers(), tsFiles(), WORKFLOW_VALIDATORS (+27 more)

### Community 60 - "mailQueueRetention.test-int.ts"
Cohesion: 0.27
Nodes (11): cutoffFor(), parseRetentionDays(), pruneMailQueue(), prunePendingDigestEntries(), pruneWhineNagState(), retentionEnabled(), runRetention(), startRetentionScheduler() (+3 more)

### Community 61 - "seeAlso/index.ts"
Cohesion: 0.26
Nodes (12): classifyTracker(), invalid(), isSeeAlsoUrl(), NormalizedSeeAlsoUrl, normalizeSeeAlsoUrl(), positiveInt(), seeAlsoMutationBodySchema, seeAlsoReplacementSchema (+4 more)

### Community 62 - "schemas/customFields.ts"
Cohesion: 0.13
Nodes (15): CUSTOM_FIELD_TYPES, CustomFieldInput, customFieldInputSchema, customFieldNameSchema, CustomFieldOptionInput, customFieldOptionInputSchema, CustomFieldType, customFieldTypeSchema (+7 more)

### Community 63 - "shadowDb.ts"
Cohesion: 0.14
Nodes (15): getDatabaseUrl(), registerInfraEffects(), INFRA_PARAMS, InfraParams, loadInfraParams(), perRequest, readInfraParams(), clients (+7 more)

### Community 64 - "writers/taxonomy.ts"
Cohesion: 0.21
Nodes (10): mapControlValue(), diffVisibility(), GroupControlRow, mapGroupControl(), ClassificationRow, Named, TaxonomyInput, writeGroupControls() (+2 more)

### Community 65 - "dataDriven.ts"
Cohesion: 0.18
Nodes (15): assertNoStrandedBugs(), getWorkflowDefinition(), pairKey(), saveWorkflowDefinition(), WorkflowDb, DEFAULT_WORKFLOW, ParsedWorkflowDefinition, statusDefSchema (+7 more)

### Community 66 - "Bugzilla 5.2 Parameter Inventory (Reference Only)"
Cohesion: 0.11
Nodes (19): Bugzilla 5.2 Parameter Inventory (Reference Only), Counts, Panel: Admin (`Bugzilla/Config/Admin.pm`, sortkey 200) — 4 parameters, Panel: Advanced (`Bugzilla/Config/Advanced.pm`, sortkey 1700) — 4 parameters, Panel: Attachment (`Bugzilla/Config/Attachment.pm`, sortkey 400) — 5 parameters, Panel: Auth (`Bugzilla/Config/Auth.pm`, sortkey 300) — 14 parameters, Panel: BugChange (`Bugzilla/Config/BugChange.pm`, sortkey 500) — 7 parameters, Panel: BugFields (`Bugzilla/Config/BugFields.pm`, sortkey 600) — 10 parameters (+11 more)

### Community 67 - "siteParams.ts"
Cohesion: 0.21
Nodes (12): DISPLAY_PARAMS, escapeHtml(), fastify, FastifyRequest, isAdmin(), maskEmails(), pathOf(), PUBLIC_PREFIXES (+4 more)

### Community 68 - "schemas/auth.ts"
Cohesion: 0.17
Nodes (13): activateSchema, createApiKeySchema, emailChangeSchema, forgotPasswordSchema, LoginInput, loginSchema, passwordPolicy(), RegisterInput (+5 more)

### Community 69 - "mysqlReader.ts"
Cohesion: 0.16
Nodes (15): EXPECTED_CHARSET, PreflightIssue, PreflightResult, COLUMN_ALTERNATES, OPTIONAL_FIELDDEFS_COLUMNS, OPTIONAL_SOURCE_COLUMNS, OPTIONAL_SOURCE_TABLES, SELECT_ALTERNATES (+7 more)

### Community 70 - "t.ts"
Cohesion: 0.19
Nodes (11): Catalog, catalog, en, localeSchema, UserLocale, mailCatalog, mailEn, mailNo (+3 more)

### Community 71 - "package.json"
Cohesion: 0.12
Nodes (17): devDependencies, typescript@^5.9.3, vitest@^5.0.5, typescript, vitest, name, packageManager, private (+9 more)

### Community 72 - "bugmail.ts"
Cohesion: 0.03
Nodes (53): runMailBeforeSendHooks(), BugChange, claimableDigest(), determineEvents(), DigestEntry, digestSchedulerEnabled(), escapeHtml(), EventType (+45 more)

### Community 73 - "mfaPersistence.test-int.ts"
Cohesion: 0.24
Nodes (9): base32Decode(), codeFor(), enrollAndActivate(), passwordLoginForMfa(), post(), STEP, T0, totpAt() (+1 more)

### Community 74 - "cadence.ts"
Cohesion: 0.36
Nodes (6): isDue(), isoDayOfWeek(), nextDueAfter(), slotOn(), WhineScheduleSpec, daily

### Community 75 - "steps"
Cohesion: 0.09
Nodes (28): runs-on, steps, jobs, e2e, security, test, name, on (+20 more)

### Community 76 - "ldapClient.test.ts"
Cohesion: 0.33
Nodes (12): encodeLength(), enumerated(), ldapMessage(), ldapResult(), octetString(), parseChildren(), parseTlv(), SearchEvent (+4 more)

### Community 77 - "bugTokens.ts"
Cohesion: 0.15
Nodes (22): assertTokenSecretConfigured(), canonicalIds(), decode(), encode(), expiresAt(), issueMassToken(), resolveTokenSecret(), secret() (+14 more)

### Community 78 - "run.ts"
Cohesion: 0.18
Nodes (13): CliDeps, errorText(), issueLines(), Out, printReport(), runCli(), Source, ImportOptions (+5 more)

### Community 79 - "buglistFormats.ts"
Cohesion: 0.10
Nodes (30): baseUrlFor(), buglistFormatRoutes(), contentType(), Format, formatQuery, FORMATS, parseChart(), REQUIRED_COLUMNS (+22 more)

### Community 80 - "paramAuth.ts"
Cohesion: 0.09
Nodes (24): AuthProvider, fastify, FastifyInstance, getAuthProvider(), ldapEnvConfig(), parseRoleMap(), LDAP_PARAMS, ldapOverrides() (+16 more)

### Community 81 - "Typezilla Status"
Cohesion: 0.17
Nodes (11): M1 Parity Fields and Audit Completeness, M2 Bugzilla 5 Importer, M4 Reports and Whining, M5 Voting, Post-v1 Implementation Plan, M4 Outcome Notes, M4 Reports and Whining Brief, M5 Review Follow-ups (+3 more)

### Community 82 - "m5.ts"
Cohesion: 0.11
Nodes (19): Condition, FIELDS, IGNORED, NamedQueryRow, ComponentWatchRow, EmailSettingRow, M5Input, M5Rows (+11 more)

### Community 83 - "emailPreferenceRepository.ts"
Cohesion: 0.11
Nodes (26): assertMatrixCellKey(), getMatrixPreference(), getPreferences(), getPreferencesForUsers(), isGlobalEvent(), isMatrixEvent(), legacyEventName(), MATRIX_CELLS (+18 more)

### Community 84 - "server.ts"
Cohesion: 0.21
Nodes (6): StartOptions, startServer(), Running, flushMailQueue, Running, startRetentionScheduler

### Community 85 - "compileChart"
Cohesion: 0.21
Nodes (9): compileChart(), one(), single(), chart, condition, field, operator, one() (+1 more)

### Community 86 - "parse.ts"
Cohesion: 0.18
Nodes (20): EmailCliDeps, Out, runEmailCli(), RFC-2822, collectParts(), decodeAttachmentBody(), decodeQuotedPrintable(), decodeText() (+12 more)

### Community 87 - "createCustomField"
Cohesion: 0.22
Nodes (9): createCustomField(), mkFields(), mkFields(), cfActivity(), mkBool(), mkDate(), mkMulti(), mkSelect() (+1 more)

### Community 88 - "createGroupRow"
Cohesion: 0.03
Nodes (81): createAttachment(), addComment(), setSystemParameter(), FIXTURES_DIR, grantAdmin(), grantEditbugs(), referenceTaxonomyTuple(), SeedContext (+73 more)

### Community 89 - "rpc/jsonrpc.ts"
Cohesion: 0.12
Nodes (19): logout(), jsonrpcRoutes(), asParam(), Handler, handlers, idList(), JsonRpcError, JsonRpcRequest (+11 more)

### Community 90 - "M6 Search and Bug Lists Brief"
Cohesion: 0.15
Nodes (9): Whine Scheduler, Boolean Chart Query Builder, CSV Export Function, Quicksearch Parser, Saved Searches, M6 Search and Bug Lists Brief, CSV Export, Grouped-Count Reports (+1 more)

### Community 91 - "buglistPreferencesRepository.ts"
Cohesion: 0.18
Nodes (12): BuglistPreferences, BuglistPreferencesPatch, BuglistSortKey, decodeColumns(), decodeSort(), getBuglistPreferences(), updateBuglistPreferences(), buglistPreferencesRoutes() (+4 more)

### Community 92 - "web/package.json"
Cohesion: 0.12
Nodes (20): @typezilla/shared@workspace:*, devDependencies, mysql2@^3.24.6, @playwright/test@^1.64.1, @types/node@^26.6.5, @types/react@^19.3.0, @types/react-dom@^19.3.0, typescript@^5.9.3 (+12 more)

### Community 93 - "devDependencies"
Cohesion: 0.13
Nodes (13): devDependencies, @apidevtools/swagger-parser@^13.1.0, @types/bcrypt@^6.0.0, @types/nodemailer@^8.0.2, typescript@^5.9.3, vitest@^5.0.5, typescript, vitest (+5 more)

### Community 94 - "writers/m4.ts"
Cohesion: 0.21
Nodes (19): asUtcDate(), BugUserLastVisitRow, CategoryGroupMapRow, NamedqueryFooterLinkRow, NamedqueryGroupMapRow, ProfileSettingRow, SeriesDataRow, seriesDate() (+11 more)

### Community 95 - "Bugzilla 5.2 WebService Method Inventory (M0 task 1c)"
Cohesion: 0.15
Nodes (13): Bugzilla 5.2 WebService Method Inventory (M0 task 1c), Bugzilla::WebService::Bug, Bugzilla::WebService::BugUserLastVisit, Bugzilla::WebService::Bugzilla, Bugzilla::WebService::Classification, Bugzilla::WebService::Component, Bugzilla::WebService::FlagType, Bugzilla::WebService::Group (+5 more)

### Community 96 - "Progress log"
Cohesion: 0.12
Nodes (16): Checklist, Decisions, M4 gate — PASS (2026-11-27), Progress log, pv3 M4 — search, lists, reports, charts, requests, user pages, Scope and reference, Slice order, Wave 1 — request queue (2026-11-25) (+8 more)

### Community 97 - "flagTypeAdmin.test-int.ts"
Cohesion: 0.07
Nodes (14): createVersion(), duplicateFixture(), MoveFixture, moveFixture(), apiUser(), BINARY, MailOptions, SERVER_DIR (+6 more)

### Community 98 - "xmlReader.ts"
Cohesion: 0.13
Nodes (6): defaultSource(), SourceRow, XmlSourceReader, DEFAULT_KEYWORD_IDS, DependencyRow, ParsedBug

### Community 99 - "M2 Importer Implementation Brief"
Cohesion: 0.18
Nodes (9): Bugzilla 5 Test Fixture, Golden Import Snapshot, ImportMap Id Mapping, Import Report, M2 Importer Implementation Brief, M2 Outcome Notes, Import Preflight Checks, Source Charset Modes (+1 more)

### Community 100 - "bugExportRepository.ts"
Cohesion: 0.18
Nodes (16): ActivityRow, AttachmentRow, CommentRow, findBug(), isInsider(), loadBugExport(), exportParams, xmlExportRoutes() (+8 more)

### Community 101 - "UnauthorizedError"
Cohesion: 0.15
Nodes (18): INVALID_CREDENTIALS, isLocalAccount(), signInDirectoryAccount(), authenticateRadius(), loginInput, RadiusConfig, attribute(), hidePassword() (+10 more)

### Community 102 - "recoveryAfterFailures.test-int.ts"
Cohesion: 0.26
Nodes (10): base32Decode(), codeFor(), enrollAndActivate(), fourWrongTotp(), passwordLoginForMfa(), post(), STEP, T0 (+2 more)

### Community 103 - "workflow/index.ts"
Cohesion: 0.11
Nodes (16): Corrections made during orchestrator verification, Delegation outcomes, BugStatus, REOPEN_TARGETS, Resolution, RESOLVED_STATUSES, TRANSITIONS, validateResolution() (+8 more)

### Community 104 - "bugs/page.tsx"
Cohesion: 0.13
Nodes (17): dependencies, next@^16.4.6, react@^19.3.1, react-dom@^19.3.1, BugRow, MassChangeTable(), BugListPage(), BuglistPreferences (+9 more)

### Community 105 - "userPreferenceRepository.ts"
Cohesion: 0.12
Nodes (31): BUG_SELECT, listPersonalBugs(), listPersonalRequests(), listPersonalVotes(), Paged, PersonalBugRole, PersonalBugRow, PersonalRequestRole (+23 more)

### Community 106 - "authSecurityHardening.test-int.ts"
Cohesion: 0.24
Nodes (9): base32Decode(), codeFor(), enrollAndActivate(), passwordLoginForMfa(), post(), STEP, T0, totpAt() (+1 more)

### Community 107 - "depTree.test-int.ts"
Cohesion: 0.36
Nodes (7): configureDot(), link(), makeBugs(), makeFakeDot(), restrictedDependencyFixture(), threeLevelChain(), twoDeepChain()

### Community 108 - "workflow.ts"
Cohesion: 0.15
Nodes (10): MappedSeeAlso, SeeAlsoRow, Ctx, KNOWN_RESOLUTIONS, KNOWN_STATUSES, mapResolution(), mapStatus(), STATUS_MAP (+2 more)

### Community 109 - "reports/page.tsx"
Cohesion: 0.12
Nodes (15): GROUP_BY_FIELDS, Report, ReportGroup, SavedSearch, TabularPage, TabularTable, TimeReport, TimeReportGroup (+7 more)

### Community 110 - "compilerOptions"
Cohesion: 0.18
Nodes (10): compilerOptions, allowJs, incremental, jsx, moduleResolution, plugins, exclude, extends (+2 more)

### Community 111 - "bugmailParityPreferences.test.ts"
Cohesion: 0.17
Nodes (7): events, EVT, getPreferencesForUsers, REL, roles, sendMail, state

### Community 112 - "requestQueueRepository.ts"
Cohesion: 0.17
Nodes (14): GROUP_KEYS, groupKey(), isRequestGroup(), isRequestStatus(), listRequests(), RequestGroup, RequestQueue, RequestQueueQuery (+6 more)

### Community 113 - "booleanChart.ts"
Cohesion: 0.12
Nodes (22): BooleanChartGroup, BugWhere, ChartField, compileCondition(), compileConditionLeaf(), compileCustomCondition(), Condition, conditionSchema (+14 more)

### Community 114 - "createTaxonomy"
Cohesion: 0.04
Nodes (60): CLIENTS_DIR, execFileAsync, runCli(), runProcess(), runPython(), seedBug(), createTaxonomy(), insertBug() (+52 more)

### Community 115 - "ref_mysql2"
Cohesion: 0.05
Nodes (49): FIXTURE_DIR, fixtureDbName(), loadBugzillaFixture(), scratchDbName(), startMysqlOnceForWorker(), BRIEF_TABLES, Fixture, load() (+41 more)

### Community 116 - "attachmentBase.ts"
Cohesion: 0.22
Nodes (13): AttachmentBaseConfig, AttachmentBaseRequest, buildAppBaseRedirect(), buildAttachmentBaseRedirect(), DEFAULT_PORTS, isAttachmentBaseHost(), sameHost(), splitHost() (+5 more)

### Community 117 - "nav/registry.ts"
Cohesion: 0.36
Nodes (6): navItems, loadNavItems(), NavItemModule, navItemsFor(), NavAudience, NavItem

### Community 118 - "M1–M8 task index (from `docs/plans/pv3-019-parallel-plan.md`)"
Cohesion: 0.20
Nodes (10): M0 — Specification and harnesses (tasks 1–7), M1–M8 task index (from `docs/plans/pv3-019-parallel-plan.md`), M1 — Security and data model (tasks 8–21), M2 — Admin configuration (tasks 22–44), M3 — Bug features (tasks 45–63), M4 — Search, lists and reports (tasks 64–82), M5 — Mail (tasks 83–94), M6 — API contracts (tasks 95–107) (+2 more)

### Community 119 - "schemas/bug.ts"
Cohesion: 0.12
Nodes (8): alias, CreateBugInput, createBugSchema, isoDate, timeInputSchema, validPayload, base, validBug

### Community 120 - "customFieldRepository.ts"
Cohesion: 0.13
Nodes (19): afterValue(), beforeValue(), CustomFieldOptionPatch, customFieldOptionPatchSchema, CustomFieldOptionView, CustomFieldPatch, customFieldPatchSchema, CustomValueChange (+11 more)

### Community 121 - "compilerOptions"
Cohesion: 0.20
Nodes (9): compilerOptions, esModuleInterop, forceConsistentCasingInFileNames, module, moduleResolution, noEmit, skipLibCheck, strict (+1 more)

### Community 122 - "bugmailDigest.test.ts"
Cohesion: 0.22
Nodes (4): digestApi, getUserPreferenceMock, sendMail, state

### Community 123 - "bugzilla-5.2-matrix.md"
Cohesion: 0.22
Nodes (4): Bugzilla 5.2 Reference Inventory — CGI Scripts, email_in.pl, and User Settings, Root CGI scripts and email_in.pl, Row counts, User setting definitions

### Community 124 - "params/registry.ts"
Cohesion: 0.15
Nodes (15): writeParameters(), invalidateParameterCache(), loadParamsTransform(), MULTI_CHOICES, PARAM_NAMES, PARAM_PANELS, PARAM_REGISTRY, PARAMS (+7 more)

### Community 125 - "Typezilla"
Cohesion: 0.22
Nodes (3): Bugzilla 5 Importer, Custom Fields, Typezilla

### Community 126 - "attachmentTools.ts"
Cohesion: 0.27
Nodes (12): CodedHttpError, getSystemParameterValuesFresh(), assertAttachmentVisible(), attachmentMeta(), attachmentToolsRoutes(), authorizeContentViewer(), baseConfig(), decodeUtf8() (+4 more)

### Community 127 - "M9 Implementation Brief — Web UI"
Cohesion: 0.22
Nodes (8): Conventions, Environment variables for apps/web, M9 Implementation Brief — Web UI, New packages in apps/web, Next.js app setup in `apps/web/`, Playwright e2e tests (`apps/web/e2e/`), Playwright setup notes, Scope

### Community 128 - "exports"
Cohesion: 0.15
Nodes (13): exports, ./charts/tabularReport, ./i18n, ./import/xml, ./params, ./patch, ./permissions, ./permissions/bugVisibility (+5 more)

### Community 129 - "whineParity.test-int.ts"
Cohesion: 0.06
Nodes (22): TestUser, auth(), bugList(), meta(), STANDARD_OPERATORS, ENV_VARS, Auth, authed() (+14 more)

### Community 130 - "csv.properties.test.ts"
Cohesion: 0.23
Nodes (6): bugsToCSV(), cell(), RFC-4180, cell, RFC-4180, RFC-4180

### Community 131 - "FlagType"
Cohesion: 0.19
Nodes (13): FlagType, Component, Named, Bug, Assessment progress, Bugzilla 5.2 Parity Matrix — Index, Fragment summary, Owning milestone/task explanation (+5 more)

### Community 132 - "xmlrpcHarness.ts"
Cohesion: 0.17
Nodes (17): decodeEntities(), decodeValue(), decodeXmlRpcResponse(), encodeValue(), encodeXmlRpcCall(), escapeXml(), loadXmlRpcFixtures(), normalizeXmlRpcVolatile() (+9 more)

### Community 133 - "process.ts"
Cohesion: 0.07
Nodes (50): applyCcs(), bugIdFromField(), CommittedEmailIn, EmailActor, EmailInResult, KNOWN_FIELDS, parsePrivateFlag(), processEmailMessage() (+42 more)

### Community 134 - "chartData.ts"
Cohesion: 0.27
Nodes (8): buildChartData(), ChartInput, ChartOutput, ChartPoint, epochDay(), isCollectionDue(), ChartInput, Point

### Community 135 - "mfaPolicy.test-int.ts"
Cohesion: 0.23
Nodes (11): base32Decode(), codeFor(), createAdmin(), enrollAndActivate(), post(), put(), requireMfa(), STEP (+3 more)

### Community 136 - "releaseCheck.ts"
Cohesion: 0.29
Nodes (9): CacheConfig, cacheGet(), cacheKey(), cacheSet(), exchange(), pickServer(), fetchText(), lastAttempt (+1 more)

### Community 137 - "Typezilla Status"
Cohesion: 0.29
Nodes (4): Ops 015 Harness and Hygiene, Phase 5 Cost Results, Parallel Integration Suite, Per-worker Database Schemas

### Community 138 - "Custom Field EAV Storage"
Cohesion: 0.29
Nodes (5): M3 Custom Fields, Runtime Zod Schema Builder, Custom Field EAV Storage, M3 Custom Fields Implementation Brief, M3 Outcome Notes

### Community 139 - "features/params.ts"
Cohesion: 0.29
Nodes (10): canonicalDefault(), listSystemParameters(), esc(), isSecret(), MASKED_SECRET, nameParams, paramsFeatureRoutes(), putBody (+2 more)

### Community 140 - "importPrerequisites.test-int.ts"
Cohesion: 0.33
Nodes (5): CORE_GROUPS, ensureCoreGroups(), runSeed(), USER_PREFERENCE_CATALOG, CORE

### Community 141 - "search/report.ts"
Cohesion: 0.29
Nodes (7): FieldDef, GROUP_BY_FIELDS, GROUPABLE_CUSTOM_TYPES, groupRows(), ReportGroup, validateGroupBy(), defs

### Community 142 - "M0-M1 Implementation Plan"
Cohesion: 0.29
Nodes (5): M0-M1 Implementation Brief, mysql-memory-server Integration Testing, BugActivity Audit Rows, M0-M1 Implementation Plan, truncateAll Per-test Reset

### Community 143 - "install.sh"
Cohesion: 0.52
Nodes (6): die(), info(), prompt(), install.sh script, success(), warn()

### Community 144 - "repositories/activity.ts"
Cohesion: 0.40
Nodes (7): ActorContext, currentActor(), currentRequestId(), runWithActor(), storage, activityEntry(), activityValue()

### Community 145 - "allowBuilds"
Cohesion: 0.29
Nodes (6): allowBuilds, bcrypt, esbuild, prisma, @prisma/engines, packages

### Community 146 - "buildCustomFieldsSchema.test.ts"
Cohesion: 0.20
Nodes (10): buildCustomFieldsSchema(), isClear(), all, create(), due, flag, tags, team (+2 more)

### Community 147 - "API contract harness (Bugzilla 5.2 parity)"
Cohesion: 0.29
Nodes (6): API contract harness (Bugzilla 5.2 parity), Fixtures, Layout, Real clients (XML-RPC, JSON-RPC and REST), Recording fixtures from the live 5.2 reference, Running the replay (offline, deterministic)

### Community 148 - "retentionScheduler.test.ts"
Cohesion: 0.22
Nodes (8): deleteMany, digestDeleteMany, ENV_KEYS, getSystemParameterValues, load(), saved, startCapturing(), updateMany

### Community 149 - "Typezilla Parallel Plan — Full Bugzilla 5.2 Parity (pv3)"
Cohesion: 0.10
Nodes (19): M0 — Specification and harnesses, M1 — Security and data model, M7 — Importer and XML completeness, M8 — Final checks, Risks and mitigations, Rules for every subagent prompt, Scope and acceptance criteria, Typezilla Parallel Plan — Full Bugzilla 5.2 Parity (pv3) (+11 more)

### Community 150 - "fidelity.test-int.ts"
Cohesion: 0.29
Nodes (4): SQL_PATH, statusMappings, targetRows(), targetTables()

### Community 151 - "booleanChartSchema"
Cohesion: 0.36
Nodes (6): booleanChartSchema, clausesToConditions(), clauseToConditions(), clauseToGroups(), quickSearchToChart(), resolveOperator()

### Community 152 - "scripts"
Cohesion: 0.40
Nodes (5): scripts, dev, import, seed, test:integration

### Community 153 - "seedUsers.ts"
Cohesion: 0.38
Nodes (4): SEED_PASSWORD, startMysqlOnce(), API_PORT, globalSetup()

### Community 154 - "booleanChartCustomFields.test.ts"
Cohesion: 0.33
Nodes (4): OPERATORS, cf(), customFields, one()

### Community 155 - "Importer fidelity harness (M0 task 3)"
Cohesion: 0.40
Nodes (4): Current state: reference-generated dump, Importer fidelity harness (M0 task 3), Regenerating the reference dump, Running

### Community 156 - "M2 — Admin configuration"
Cohesion: 0.29
Nodes (7): M2 — Admin configuration, Wave 10 (depends on 33–39), Wave 11 (depends on 40, 41), Wave 12 (depends on 42, 43), Wave 7 (depends on 21; uses task 6), Wave 8 (depends on 22–29), Wave 9 (depends on 30–32)

### Community 157 - "M3 — Bug features"
Cohesion: 0.29
Nodes (7): M3 — Bug features, Wave 13 (depends on 44), Wave 14 (depends on 45–52), Wave 15 (depends on 53), Wave 16 (depends on 56–59), Wave 17 (depends on 60), Wave 18 (depends on 54–62)

### Community 158 - "M6 — API contracts"
Cohesion: 0.29
Nodes (7): M6 — API contracts, Wave 28 (depends on 94; extends task 2), Wave 29 (depends on 95–99), Wave 30 (depends on 100), Wave 31 (depends on 102, 103), Wave 32 (depends on 104, 105), Wave 33 (depends on 101, 106)

### Community 159 - "bugTemplates.ts"
Cohesion: 0.38
Nodes (5): BugDescriptionInput, formatBugDescription(), GUIDED_PLACEHOLDER_KEYS, GUIDED_SECTIONS, meaningful()

### Community 160 - "scheduler.ts"
Cohesion: 0.10
Nodes (30): buildWhineMail(), BuildWhineMailInput, MAIL_ROW_CAP, WhineRow, WhineSection, claimTick(), deliveryRecipients(), MAIL_COLUMNS (+22 more)

### Community 161 - "server/tsconfig.json"
Cohesion: 0.50
Nodes (3): extends, include, ../../tsconfig.base.json

### Community 163 - "seeAlsoUpdate.test-int.ts"
Cohesion: 0.24
Nodes (4): authHeaders(), editorFixture(), getBug(), putBug()

### Community 164 - "M7 Notifications Brief"
Cohesion: 0.50
Nodes (3): Bugmail Composer, Email Preferences, M7 Notifications Brief

### Community 165 - "quicksearch.ts"
Cohesion: 0.10
Nodes (27): DATE_FIELDS, defaultWords(), EXEC_FIELD_MAP, EXECUTABLE_FIELDS, expandOrTerms(), FIELD_MAP, fieldSyntax(), OPERATOR_SYMBOLS (+19 more)

### Community 166 - "shared/tsconfig.json"
Cohesion: 0.50
Nodes (3): extends, include, ../../tsconfig.base.json

### Community 176 - "envAuth.ts"
Cohesion: 0.47
Nodes (5): headerName(), headerValue(), resolveEnvUser(), USER_SELECT, AUTH_PROVIDER_ENV

### Community 178 - "requireAuth"
Cohesion: 0.06
Nodes (48): requireAuth(), errorEnvelope(), HttpError, registerErrorEnvelope(), showsDebug(), toStatus(), applyCreateParams(), editComment() (+40 more)

### Community 179 - "migration20-parity-fields.test-int.ts"
Cohesion: 0.40
Nodes (4): migrationDirs(), MIGRATIONS_DIR, SCRATCH_DB, seedAtMigration19()

### Community 180 - "vote.test-int.ts"
Cohesion: 0.47
Nodes (3): expectTotalsInSync(), reloadBug(), votesSum()

### Community 181 - "M5 — Mail"
Cohesion: 0.33
Nodes (6): M5 — Mail, Wave 23 (depends on 82), Wave 24 (depends on 83–87), Wave 25 (depends on 88), Wave 26 (depends on 89), Wave 27 (depends on 90–93)

### Community 182 - "bugVisibility.test.ts"
Cohesion: 0.24
Nodes (5): BugVisibilityContext, CONTROL_VALUES, distinctIds(), groupsAndOutsideUser(), userIdOutsideGroups()

### Community 183 - "bugVisibilityOverrides.test.ts"
Cohesion: 0.40
Nodes (3): Ctx, ctx(), reporterAndCc()

### Community 184 - "fieldValues.ts"
Cohesion: 0.33
Nodes (5): EDITABLE_FIELD_NAMES, EditableFieldName, editableFieldNameSchema, FieldValueInput, fieldValueInputSchema

### Community 185 - "whineScheduler.test-int.ts"
Cohesion: 0.07
Nodes (24): createSavedSearch(), assignBugToGroup(), createBugGroupRow(), restrictedPairFixture(), seedDueWhineOn(), chart, adminUser(), chart (+16 more)

### Community 186 - "M4 — Search, lists and reports"
Cohesion: 0.40
Nodes (5): M4 — Search, lists and reports, Wave 19 (depends on 63), Wave 20 (depends on 64–71), Wave 21 (depends on 72–75), Wave 22 (depends on 76–81)

### Community 187 - "enabled.test.ts"
Cohesion: 0.50
Nodes (3): ENV_KEYS, load(), saved

### Community 188 - "impersonation.test.ts"
Cohesion: 0.25
Nodes (6): ADMIN, adminSession, db, impersonationSession, inject(), TARGET

### Community 192 - "migration31-auth-provider.test-int.ts"
Cohesion: 0.40
Nodes (5): dirs(), migrateAll(), MIGRATIONS_DIR, SCHEMA_FILE, SCRATCH_DB

### Community 195 - "api.ts"
Cohesion: 0.06
Nodes (34): config, SiblingPatch, ToolAttachment, ToolsResponse, BugTreePage(), DependencyTree, TreeBranch(), TreeNode (+26 more)

### Community 199 - "permissions/index.ts"
Cohesion: 0.14
Nodes (15): BugVisibilityContext, canSeeBug(), isMemberOf(), canConfirmBug(), canEnterBug(), canSeeComment(), canSeeProduct(), ControlFlag (+7 more)

## Knowledge Gaps
- **61 isolated node(s):** `RFC-2865`, `RFC-6238`, `RFC-6238`, `../../tsconfig.base.json`, `RFC-2822` (+56 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 1814 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **14 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `prisma` connect `src/db.ts` to `bugService.ts`, `rpc/xmlrpc.ts`, `bugRepository.ts`, `whineParity.test-int.ts`, `ref_vitest`, `process.ts`, `permissionRepository.ts`, `mfaPolicy.test-int.ts`, `systemParameterRepository.ts`, `ConflictError`, `run.ts`, `importPrerequisites.test-int.ts`, `features/params.ts`, `repositories/activity.ts`, `buglistLongFormat.ts`, `NotFoundError`, `repairs.ts`, `requireAdmin`, `rest.ts`, `seedUsers.ts`, `fidelity.test-int.ts`, `jsonrpc.contract.test-int.ts`, `importWriters.ts`, `createUser`, `scheduler.ts`, `mfaLockEnforcement.test-int.ts`, `recoveryCounter.test-int.ts`, `seeAlsoUpdate.test-int.ts`, `importRun.ts`, `mfaRepository.ts`, `flagRepository.ts`, `ldapClient.ts`, `seriesRepository.ts`, `timeTrackingRepository.ts`, `errors.ts`, `routes/auth.ts`, `envAuth.ts`, `requireAuth`, `resolveUser`, `bugParityUpdate.test-int.ts`, `migration20-parity-fields.test-int.ts`, `vote.test-int.ts`, `extensions/registry.ts`, `whineScheduler.test-int.ts`, `customFieldRepository.test-int.ts`, `services.test-int.ts`, `mailQueueRetention.test-int.ts`, `shadowDb.ts`, `dataDriven.ts`, `siteParams.ts`, `mysqlReader.ts`, `bugmail.ts`, `mfaPersistence.test-int.ts`, `run.ts`, `buglistFormats.ts`, `paramAuth.ts`, `emailPreferenceRepository.ts`, `parse.ts`, `createCustomField`, `createGroupRow`, `buglistPreferencesRepository.ts`, `flagTypeAdmin.test-int.ts`, `bugExportRepository.ts`, `UnauthorizedError`, `recoveryAfterFailures.test-int.ts`, `userPreferenceRepository.ts`, `authSecurityHardening.test-int.ts`, `depTree.test-int.ts`, `requestQueueRepository.ts`, `createTaxonomy`, `ref_mysql2`, `customFieldRepository.ts`?**
  _High betweenness centrality (0.074) - this node is a cross-community bridge._
- **What connects `RFC-2865`, `RFC-6238`, `RFC-6238` to the rest of the system?**
  _61 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `bugService.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.04700185158809286 - nodes in this community are weakly interconnected._
- **Why does `canSeeBug()` connect `permissions/index.ts` to `permissionRepository.ts`, `run.ts`, `Typezilla Parallel Plan — Full Bugzilla 5.2 Parity (pv3)`, `M1–M8 task index (from `docs/plans/pv3-019-parallel-plan.md`)`, `bugVisibility.test.ts`, `bugVisibilityOverrides.test.ts`?**
  _High betweenness centrality (0.039) - this node is a cross-community bridge._
- **Should `rpc/xmlrpc.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.10104529616724739 - nodes in this community are weakly interconnected._
- **Why does `ValidationError` connect `seriesRepository.ts` to `bugService.ts`, `rpc/xmlrpc.ts`, `bugRepository.ts`, `whineParity.test-int.ts`, `process.ts`, `systemParameterRepository.ts`, `ConflictError`, `features/params.ts`, `buglistLongFormat.ts`, `NotFoundError`, `repairs.ts`, `requireAdmin`, `rest.ts`, `createUser`, `src/db.ts`, `mfaRepository.ts`, `flagRepository.ts`, `ldapClient.ts`, `timeTrackingRepository.ts`, `errors.ts`, `routes/auth.ts`, `requireAuth`, `resolveUser`, `vote.test-int.ts`, `customFieldRepository.test-int.ts`, `whineScheduler.test-int.ts`, `dataDriven.ts`, `buglistFormats.ts`, `paramAuth.ts`, `emailPreferenceRepository.ts`, `parse.ts`, `createCustomField`, `createGroupRow`, `rpc/jsonrpc.ts`, `buglistPreferencesRepository.ts`, `flagTypeAdmin.test-int.ts`, `UnauthorizedError`, `userPreferenceRepository.ts`, `depTree.test-int.ts`, `createTaxonomy`, `customFieldRepository.ts`?**
  _High betweenness centrality (0.030) - this node is a cross-community bridge._
- **Should `bugRepository.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.049883449883449886 - nodes in this community are weakly interconnected._