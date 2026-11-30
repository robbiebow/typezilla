# Graph Report - typezilla  (2026-11-29)

## Corpus Check
- 860 files · ~576,519 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 12 file(s) not represented in the graph (top: (none) 6, .example 2, .toml 1)

## Summary
- 4872 nodes · 14600 edges · 182 communities (161 shown, 21 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 320 edges (avg confidence: 0.9)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `8b62fd13`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- bugService.ts
- rpc/xmlrpc.ts
- bugRepository.ts
- writers/customFields.ts
- ref_vitest
- flags.ts
- bugGroupsRead.test-int.ts
- firstParam
- actions.ts
- systemParameterRepository.ts
- NotFoundError
- run.ts
- e2e/helpers.ts
- activity.test.ts
- xml.ts
- voteRepository.ts
- tabularReport.ts
- bugs/[id]/page.tsx
- timeTracking.test-int.ts
- ReportBuilder
- exports
- whineRepository.ts
- repairs.ts
- jsonrpc.contract.test-int.ts
- rest.ts
- createUser
- importWriters.ts
- jsonrpc.contract.test-int.ts
- customFieldsParity.test-int.ts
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
- compatResources.ts
- sessionHeaders
- routes/auth.ts
- extensions/registry.ts
- resolveUser
- services.test-int.ts
- markdown.test.ts
- MysqlSourceReader
- bz52.web
- Typezilla Rebuild Plan
- transform/groups.ts
- customFieldRepository.test-int.ts
- schemas/flag.ts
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
- bugmail.test.ts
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
- auth/index.ts
- Typezilla Status
- emailPreferenceRepository.ts
- server.ts
- compileChart
- parse.ts
- createCustomField
- createGroupRow
- rpc/jsonrpc.ts
- M6 Search and Bug Lists Brief
- buglistPreferencesRepository.ts
- resolveRecipients
- devDependencies
- writers/m4.ts
- Bugzilla 5.2 WebService Method Inventory (M0 task 1c)
- Progress log
- fixtures.ts
- scheduler.ts
- M2 Importer Implementation Brief
- UnauthorizedError
- recoveryAfterFailures.test-int.ts
- workflow/index.ts
- bugs/page.tsx
- userPreferenceRepository.ts
- authSecurityHardening.test-int.ts
- depTree.test-int.ts
- reports/page.tsx
- compilerOptions
- bugmailParityPreferences.test.ts
- booleanChart.ts
- emailIn.test-int.ts
- ref_mysql2
- privateOnlyBugmail.test.ts
- nav/registry.ts
- M1–M8 task index (from `docs/plans/pv3-019-parallel-plan.md`)
- customFieldRepository.ts
- compilerOptions
- bugmailDigest.test.ts
- bugzilla-5.2-matrix.md
- params/registry.ts
- Typezilla
- checker.ts
- M9 Implementation Brief — Web UI
- flushMailQueue
- whineParity.test-int.ts
- FlagType
- xmlrpcHarness.ts
- process.ts
- chartData.ts
- mfaPolicy.test-int.ts
- releaseCheck.ts
- Typezilla Status
- Custom Field EAV Storage
- replay.contract.test-int.ts
- search/report.ts
- M0-M1 Implementation Plan
- install.sh
- bugmailParityAlternatives.test.ts
- allowBuilds
- buildCustomFieldsSchema.test.ts
- API contract harness (Bugzilla 5.2 parity)
- accountRecovery.test-int.ts
- Typezilla Parallel Plan — Full Bugzilla 5.2 Parity (pv3)
- booleanChartSchema
- scripts
- adminUsers.test.ts
- booleanChartCustomFields.test.ts
- Importer fidelity harness (M0 task 3)
- bugmailTimeRedaction.test.ts
- migration29-user-locale.test-int.ts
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
- bugmailVisibility.test.ts
- requireAuth
- migration30-whine-claim.test-int.ts
- bugmailParityHeaders.test.ts
- bugVisibility.test.ts
- bugGroupsDerivedRead.test-int.ts
- enabled.test.ts
- impersonation.test.ts
- dataDriven.test.ts
- search/timeTracking.test.ts
- migration31-auth-provider.test-int.ts
- next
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

## Communities (182 total, 21 thin omitted)

### Community 0 - "bugService.ts"
Cohesion: 0.06
Nodes (89): ValidationError, getAttachment(), listCc(), getBugVersion(), withKeywords(), withMyVote(), searchCommentTags(), sumBugCommentWorkTime() (+81 more)

### Community 1 - "rpc/xmlrpc.ts"
Cohesion: 0.10
Nodes (38): resolveApiKeyUser(), revokeApiKeyByValue(), xmlrpcRoutes(), ANONYMOUS, bugAddComment(), bugComments(), bugCreate(), bugGet() (+30 more)

### Community 2 - "bugRepository.ts"
Cohesion: 0.05
Nodes (74): applyCcs(), InvalidReferenceError, MidairCollisionError, WorkflowError, recordActivity(), addCc(), removeCc(), applyBugUpdate() (+66 more)

### Community 3 - "writers/customFields.ts"
Cohesion: 0.07
Nodes (28): existing(), ids(), runPreflight(), SourceReader, SourceRow, CustomFieldType, inferType(), isBoolean() (+20 more)

### Community 4 - "ref_vitest"
Cohesion: 0.04
Nodes (47): buildApp(), firstHeader(), loggerConfig(), normalize(), resolveClientIp(), FeatureRouteModule, featureRoutes(), loadFeatureRouteModules() (+39 more)

### Community 5 - "flags.ts"
Cohesion: 0.12
Nodes (19): FlagRow, FlagTargetRow, FlagTypeRow, mapFlag(), mapFlagType(), FlagsInput, FlagTargetsInput, writeFlags() (+11 more)

### Community 6 - "bugGroupsRead.test-int.ts"
Cohesion: 0.60
Nodes (3): assignBugToGroup(), createBugGroupRow(), restrictedFixture()

### Community 7 - "firstParam"
Cohesion: 0.07
Nodes (79): ActivatePage(), Classification, ClassificationsPage(), CustomFieldsPage(), Named, FlagTypesPage(), Keyword, KeywordsPage() (+71 more)

### Community 8 - "actions.ts"
Cohesion: 0.05
Nodes (72): inFlightPolicy, ImpersonationBanner(), metadata, RootLayout(), ProfilePage(), SETTING_LABEL_KEYS, UserPreference, ComponentWatchPage() (+64 more)

### Community 9 - "systemParameterRepository.ts"
Cohesion: 0.04
Nodes (68): adapter, CORE_GROUPS, ensureCoreGroups(), primary, prisma, runSeed(), clearSentMails(), getSentMails() (+60 more)

### Community 10 - "NotFoundError"
Cohesion: 0.06
Nodes (79): BUGZILLA_REST_DOC, BugzillaWsError, ConflictError, NotFoundError, deleteBug(), createClassification(), deleteClassification(), listClassifications() (+71 more)

### Community 11 - "run.ts"
Cohesion: 0.06
Nodes (52): DRY_RUN_TABLES, ImportStageError, runImport(), mapFlagTarget(), mapGroupInheritance(), planParameters(), convertSavedSearch(), NamedQueryRow (+44 more)

### Community 12 - "e2e/helpers.ts"
Cohesion: 0.06
Nodes (32): getActivationToken(), ADMIN, API, loginAs(), PASSWORD, USER, bugIds, createdBugs (+24 more)

### Community 13 - "activity.test.ts"
Cohesion: 0.11
Nodes (11): ACTIVITY_FIELD_NAMES, UPDATABLE_FIELDS, fields, lookups, row, users, load(), collectWarnings() (+3 more)

### Community 14 - "xml.ts"
Cohesion: 0.06
Nodes (40): defaultSource(), XmlSourceReader, ATTACHMENT_CONTAINERS, ATTACHMENT_SCALARS, AttachmentRow, BUG_CONTAINERS, BUG_SCALARS, BugRow (+32 more)

### Community 15 - "voteRepository.ts"
Cohesion: 0.13
Nodes (16): castVote(), CastVoteResult, getVoteState(), mapTxError(), removeVote(), VoteState, expectTotalsInSync(), reloadBug() (+8 more)

### Community 16 - "tabularReport.ts"
Cohesion: 0.12
Nodes (27): parseChart(), tabularQuery, tabularReportRoutes(), aggregateRows(), chartHeight(), crc32(), CRC_TABLE, csvEscape() (+19 more)

### Community 17 - "bugs/[id]/page.tsx"
Cohesion: 0.07
Nodes (42): CustomFieldInputs(), EDITABLE_RESOLUTIONS, EditBug, EditForm(), EditProductOption, Activity, BugPage(), CommentRow (+34 more)

### Community 18 - "timeTracking.test-int.ts"
Cohesion: 0.06
Nodes (15): authed(), cleanupProductIds, Actor, actor(), NULL_TIMES, setupAccess(), TIME_FIELDS, authed() (+7 more)

### Community 19 - "ReportBuilder"
Cohesion: 0.05
Nodes (23): EntityCounts, ImportReport, ImportWarning, ReportBuilder, loadParamsWriter(), loadValuesTransform(), loadValuesWriter(), statusRows (+15 more)

### Community 20 - "exports"
Cohesion: 0.06
Nodes (31): dependencies, zod@^4.6.7, devDependencies, fast-check@^4.10.2, @types/node@^26.6.6, typescript@^5.9.3, exports, ./charts/tabularReport (+23 more)

### Community 21 - "whineRepository.ts"
Cohesion: 0.17
Nodes (19): getSetting(), getSettingValue(), listSettings(), SELECT, setSettingDefault(), assertCatalogValue(), adminDeleteWhine(), adminUpdateWhine() (+11 more)

### Community 22 - "repairs.ts"
Cohesion: 0.20
Nodes (12): BUG_CHILD_TABLES, BugChildTable, BugIdColumn, deleteOrphanedRows(), findMissingGroupControls(), MissingControl, nonTerminalStatuses(), Orphan (+4 more)

### Community 23 - "jsonrpc.contract.test-int.ts"
Cohesion: 0.29
Nodes (6): FIXTURES_DIR, JsonRpcCase, SeedContext, SEEDS, seedUser(), withLoginToken()

### Community 24 - "rest.ts"
Cohesion: 0.04
Nodes (67): WatchError, cloneCustomFieldValues(), customFieldValue(), customFieldValues(), withCustomFields(), withSeeAlso(), listComponentWatches(), removeComponentWatch() (+59 more)

### Community 25 - "createUser"
Cohesion: 0.03
Nodes (56): invalidate(), createApiKeyFor(), createUser(), authed(), authed(), defaultPreferences, apiHeaders(), authHeaders() (+48 more)

### Community 26 - "importWriters.ts"
Cohesion: 0.13
Nodes (28): bugBatch(), Ctx, fetchFixtureBlob(), FIXTURE_BLOBS, importAttachments(), importBugs(), importTaxonomy(), importThroughBugs() (+20 more)

### Community 27 - "jsonrpc.contract.test-int.ts"
Cohesion: 0.17
Nodes (14): ContractCase, ContractFixture, loadFixtures(), normalizeVolatile(), typezillaPath(), VOLATILE, VOLATILE_KEYS, ADMIN (+6 more)

### Community 28 - "customFieldsParity.test-int.ts"
Cohesion: 0.38
Nodes (4): adminPost(), authed(), LARGE, mkController()

### Community 29 - "m1Attachments.test.ts"
Cohesion: 0.21
Nodes (8): AttachmentRow, mapAttachment(), AttachmentInput, writeAttachment(), harness(), lookups, lookups, row

### Community 30 - "bugs.ts"
Cohesion: 0.05
Nodes (47): ActivityLookups, ActivityRow, EMAIL_FIELDS, mapActivity(), BugLookups, BugRow, mapBug(), mapBugTime() (+39 more)

### Community 31 - "search/page.tsx"
Cohesion: 0.11
Nodes (17): AttachmentPage(), SiblingPatch, ToolAttachment, ToolsResponse, BugRow, RunSavedSearchPage(), AdvancedSearchForm(), AdvancedSearchFormProps (+9 more)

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
Cohesion: 0.25
Nodes (8): createProductSchema, GROUP_CONTROLS, groupControlSchema, productGroupControlSchema, votePolicySchema, BugVoteCount, castVoteSchema, INT32_MAX

### Community 36 - "importRun.ts"
Cohesion: 0.05
Nodes (36): failingSource(), fakeSource(), FakeSourceOptions, fullColumns(), Row, SchemaColumn, fixtureSql(), FROZEN (+28 more)

### Community 37 - "attachmentTools.ts"
Cohesion: 0.06
Nodes (49): CodedHttpError, getSystemParameterValuesFresh(), AttachmentBaseConfig, AttachmentBaseRequest, buildAppBaseRedirect(), buildAttachmentBaseRedirect(), DEFAULT_PORTS, isAttachmentBaseHost() (+41 more)

### Community 38 - "server/package.json"
Cohesion: 0.08
Nodes (35): dependencies, bcrypt@^6.0.0, fastify@^5.12.7, @fastify/cookie@^11.1.3, @fastify/multipart@^10.1.5, @fastify/rate-limit@^11.2.1, @fastify/swagger@^9.9.2, @fastify/swagger-ui@^6.1.2 (+27 more)

### Community 39 - "mfaRepository.ts"
Cohesion: 0.12
Nodes (37): base32Decode(), base32Encode(), generateTotpSecret(), otpauthUrl(), totpAt(), RFC-6238, verifyTotp(), verifyTotpStep() (+29 more)

### Community 40 - "2026-11-20 — M0 Wave 1"
Cohesion: 0.08
Nodes (23): 2026-11-20 — M0 Wave 1, Corrections made during orchestrator verification, M1 execution and first gate, M2 implementation and working gate, M3 task 53 + 52 — schema slice and importer M3 (2026-11-22), Next work, Next work, Post-M6 test-suite quality pass (2026-11-29) (+15 more)

### Community 41 - "flagRepository.ts"
Cohesion: 0.13
Nodes (24): ActorContext, currentActor(), currentRequestId(), runWithActor(), storage, ActivityChange, activityEntry(), activityValue() (+16 more)

### Community 42 - "ldapClient.ts"
Cohesion: 0.07
Nodes (39): bind(), boundConnections, cacheKey(), Connection, encodeLength(), enumerated(), integer(), ldapMessage() (+31 more)

### Community 43 - "src/index.ts"
Cohesion: 0.05
Nodes (20): VERSION, createAttachmentSchema, createBugSchema, EditCommentInput, editCommentSchema, ListCommentsQuery, listCommentsQuerySchema, addMemberSchema (+12 more)

### Community 44 - "seriesRepository.ts"
Cohesion: 0.05
Nodes (67): CollectResult, collectStats(), isRealCalendarDate(), lockName(), OLD_DATASETS, OPEN_DATASETS, RESOLVED_DATASETS, runCollection() (+59 more)

### Community 45 - "timeTrackingRepository.ts"
Cohesion: 0.04
Nodes (96): ForbiddenError, errorEnvelope(), HttpError, registerErrorEnvelope(), showsDebug(), toStatus(), applyCreateParams(), BugListQuery (+88 more)

### Community 46 - "compatResources.ts"
Cohesion: 0.27
Nodes (15): assertInvolved(), BUG_SELECT, BugUserLastVisitRow, getLastVisit(), getLastVisits(), insiderEmails(), listLastVisits(), recordLastVisit() (+7 more)

### Community 47 - "sessionHeaders"
Cohesion: 0.17
Nodes (13): GET(), GET(), FORMATS, GET(), FORMATS, GET(), POST(), POST() (+5 more)

### Community 48 - "routes/auth.ts"
Cohesion: 0.09
Nodes (44): applyRegistrationPolicy(), Complexity, COMPLEXITY_RULES, configuredComplexity(), loginPasswordNeedsChange(), parseRegexpParam(), sessionCookieSettings(), activateUser() (+36 more)

### Community 49 - "extensions/registry.ts"
Cohesion: 0.10
Nodes (17): bugAfterUpdate, BugAfterUpdateContext, bugBeforeUpdate, BugBeforeUpdateContext, HookHandler, hooks, HookUnregister, HookVetoError (+9 more)

### Community 50 - "resolveUser"
Cohesion: 0.06
Nodes (50): resolveUser(), ActivityRow, AttachmentRow, CommentRow, findBug(), isInsider(), loadBugExport(), addDependency() (+42 more)

### Community 51 - "services.test-int.ts"
Cohesion: 0.06
Nodes (28): mysql-memory-server@^1.17.0, SEED_PASSWORD, bootStandalone(), bootWorkerDb(), defaultDeps, MySQLDB, resolveWorkerId(), schemaNameForWorker() (+20 more)

### Community 52 - "markdown.test.ts"
Cohesion: 0.14
Nodes (17): Comment(), CommentBody(), CommentData, editCommentAction(), tagCommentAction(), codeToken(), escapeHtml(), isBlockStart() (+9 more)

### Community 53 - "MysqlSourceReader"
Cohesion: 0.11
Nodes (15): SourceCharset, isCfName(), OPTIONAL_SOURCE_COLUMNS, OPTIONAL_SOURCE_TABLES, SELECT_ALTERNATES, SOURCE_COLUMNS, SOURCE_KEYS, MysqlSourceReader (+7 more)

### Community 54 - "bz52.web"
Cohesion: 0.09
Nodes (22): context, dockerfile, build, environment, image, tmpfs, volumes, build (+14 more)

### Community 55 - "Typezilla Rebuild Plan"
Cohesion: 0.09
Nodes (18): Permission Engine Design, Typezilla Rebuild Plan, Monorepo Layout, Test Strategy, Bug Workflow State Machine, M2 Identity and Sessions Brief, Permission Property Invariants, M3 Permission Engine Brief (+10 more)

### Community 56 - "transform/groups.ts"
Cohesion: 0.17
Nodes (14): CONTROL_VALUES, flattenGroups(), GroupGroupRow, GroupRow, mapGroup(), mapGroupName(), UserGroupRow, mapUser() (+6 more)

### Community 57 - "customFieldRepository.test-int.ts"
Cohesion: 0.18
Nodes (13): addCustomFieldOption(), assertField(), assertProductsExist(), assertVisibilityControl(), getView(), listApplicableCustomFields(), listCustomFields(), optionView() (+5 more)

### Community 58 - "schemas/flag.ts"
Cohesion: 0.43
Nodes (5): CreateFlagTypeInput, createFlagTypeSchema, FlagStatus, flagStatusSchema, setFlagSchema

### Community 59 - "recorder.ts"
Cohesion: 0.04
Nodes (35): readme, FIXTURE_README, README, findForbiddenImports(), IMPORT_DIR, specifiers(), tsFiles(), WORKFLOW_VALIDATORS (+27 more)

### Community 60 - "mailQueueRetention.test-int.ts"
Cohesion: 0.13
Nodes (19): cutoffFor(), parseRetentionDays(), pruneMailQueue(), prunePendingDigestEntries(), pruneWhineNagState(), retentionEnabled(), runRetention(), startRetentionScheduler() (+11 more)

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
Cohesion: 0.19
Nodes (13): mapControlValue(), diffVisibility(), GroupControlRow, mapGroupControl(), ClassificationRow, mapClassification(), recordMap(), Named (+5 more)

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

### Community 70 - "t.ts"
Cohesion: 0.12
Nodes (17): BugDescriptionInput, formatBugDescription(), GUIDED_PLACEHOLDER_KEYS, GUIDED_SECTIONS, meaningful(), Catalog, catalog, en (+9 more)

### Community 71 - "package.json"
Cohesion: 0.12
Nodes (17): devDependencies, typescript@^5.9.3, vitest@^5.0.5, typescript, vitest, name, packageManager, private (+9 more)

### Community 72 - "bugmail.ts"
Cohesion: 0.05
Nodes (50): runMailBeforeSendHooks(), BugChange, claimableDigest(), determineEvents(), DigestEntry, digestSchedulerEnabled(), escapeHtml(), EventType (+42 more)

### Community 73 - "mfaPersistence.test-int.ts"
Cohesion: 0.14
Nodes (15): headerName(), headerValue(), resolveEnvUser(), USER_SELECT, AUTH_PROVIDER_ENV, base32Decode(), challengeRow(), codeFor() (+7 more)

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
Cohesion: 0.09
Nodes (32): assertTokenSecretConfigured(), canonicalIds(), decode(), encode(), expiresAt(), issueMassToken(), issueUpdateToken(), resolveTokenSecret() (+24 more)

### Community 78 - "run.ts"
Cohesion: 0.13
Nodes (18): CliDeps, errorText(), issueLines(), Out, printReport(), runCli(), Source, ImportOptions (+10 more)

### Community 79 - "buglistFormats.ts"
Cohesion: 0.07
Nodes (41): baseUrlFor(), buglistFormatRoutes(), contentType(), Format, formatQuery, FORMATS, parseChart(), REQUIRED_COLUMNS (+33 more)

### Community 80 - "auth/index.ts"
Cohesion: 0.19
Nodes (8): fastify, FastifyInstance, getAuthProvider(), ldapEnvConfig(), parseRoleMap(), ENV_VARS, LDAP_ENV, previousLdapEnv

### Community 81 - "Typezilla Status"
Cohesion: 0.17
Nodes (11): M1 Parity Fields and Audit Completeness, M2 Bugzilla 5 Importer, M4 Reports and Whining, M5 Voting, Post-v1 Implementation Plan, M4 Outcome Notes, M4 Reports and Whining Brief, M5 Review Follow-ups (+3 more)

### Community 83 - "emailPreferenceRepository.ts"
Cohesion: 0.14
Nodes (19): assertMatrixCellKey(), getMatrixPreference(), getPreferencesForUsers(), isGlobalEvent(), isMatrixEvent(), legacyEventName(), MATRIX_CELLS, matrixCellKey() (+11 more)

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
Nodes (106): createAttachment(), addToGroup(), createGroupRow(), createTaxonomy(), insertBug(), setControl(), makeBugs(), setup() (+98 more)

### Community 89 - "rpc/jsonrpc.ts"
Cohesion: 0.18
Nodes (13): jsonrpcRoutes(), asParam(), Handler, handlers, idList(), JsonRpcError, JsonRpcRequest, JsonRpcResponse (+5 more)

### Community 90 - "M6 Search and Bug Lists Brief"
Cohesion: 0.15
Nodes (9): Whine Scheduler, Boolean Chart Query Builder, CSV Export Function, Quicksearch Parser, Saved Searches, M6 Search and Bug Lists Brief, CSV Export, Grouped-Count Reports (+1 more)

### Community 91 - "buglistPreferencesRepository.ts"
Cohesion: 0.18
Nodes (12): BuglistPreferences, BuglistPreferencesPatch, BuglistSortKey, decodeColumns(), decodeSort(), getBuglistPreferences(), updateBuglistPreferences(), buglistPreferencesRoutes() (+4 more)

### Community 92 - "resolveRecipients"
Cohesion: 0.11
Nodes (17): ComponentWatcher, RecipientOptions, resolveRecipients(), bug, recipientsFor(), base, base, Context for the executing session (+9 more)

### Community 93 - "devDependencies"
Cohesion: 0.18
Nodes (11): devDependencies, @apidevtools/swagger-parser@^13.1.0, @types/bcrypt@^6.0.0, @types/nodemailer@^8.0.2, typescript@^5.9.3, vitest@^5.0.5, typescript, vitest (+3 more)

### Community 94 - "writers/m4.ts"
Cohesion: 0.24
Nodes (17): asUtcDate(), BugUserLastVisitRow, CategoryGroupMapRow, NamedqueryFooterLinkRow, NamedqueryGroupMapRow, ProfileSettingRow, SeriesDataRow, seriesDate() (+9 more)

### Community 95 - "Bugzilla 5.2 WebService Method Inventory (M0 task 1c)"
Cohesion: 0.15
Nodes (13): Bugzilla 5.2 WebService Method Inventory (M0 task 1c), Bugzilla::WebService::Bug, Bugzilla::WebService::BugUserLastVisit, Bugzilla::WebService::Bugzilla, Bugzilla::WebService::Classification, Bugzilla::WebService::Component, Bugzilla::WebService::FlagType, Bugzilla::WebService::Group (+5 more)

### Community 96 - "Progress log"
Cohesion: 0.12
Nodes (15): Checklist, M4 gate — PASS (2026-11-27), Progress log, pv3 M4 — search, lists, reports, charts, requests, user pages, Scope and reference, Slice order, Wave 1 — request queue (2026-11-25), Wave 2 — most-frequently-reported (2026-11-25) (+7 more)

### Community 97 - "fixtures.ts"
Cohesion: 0.04
Nodes (32): addComponentWatch(), ComponentWatcherRef, ComponentWatchListRow, createComponent(), createProduct(), createVersion(), Taxonomy, MoveFixture (+24 more)

### Community 99 - "M2 Importer Implementation Brief"
Cohesion: 0.18
Nodes (9): Bugzilla 5 Test Fixture, Golden Import Snapshot, ImportMap Id Mapping, Import Report, M2 Importer Implementation Brief, M2 Outcome Notes, Import Preflight Checks, Source Charset Modes (+1 more)

### Community 101 - "UnauthorizedError"
Cohesion: 0.08
Nodes (30): INVALID_CREDENTIALS, isLocalAccount(), signInDirectoryAccount(), AuthProvider, LDAP_PARAMS, ldapOverrides(), RADIUS_PARAMS, Session (+22 more)

### Community 102 - "recoveryAfterFailures.test-int.ts"
Cohesion: 0.26
Nodes (10): base32Decode(), codeFor(), enrollAndActivate(), fourWrongTotp(), passwordLoginForMfa(), post(), STEP, T0 (+2 more)

### Community 103 - "workflow/index.ts"
Cohesion: 0.11
Nodes (17): Delegation outcomes, M0 — Specification and harnesses, Wave 1 (parallel), BugStatus, REOPEN_TARGETS, Resolution, RESOLVED_STATUSES, TRANSITIONS (+9 more)

### Community 104 - "bugs/page.tsx"
Cohesion: 0.12
Nodes (18): dependencies, next@^16.4.6, react@^19.3.1, react-dom@^19.3.1, BugRow, MassChangeTable(), PRIORITIES, BugListPage() (+10 more)

### Community 105 - "userPreferenceRepository.ts"
Cohesion: 0.12
Nodes (31): BUG_SELECT, listPersonalBugs(), listPersonalRequests(), listPersonalVotes(), Paged, PersonalBugRole, PersonalBugRow, PersonalRequestRole (+23 more)

### Community 106 - "authSecurityHardening.test-int.ts"
Cohesion: 0.24
Nodes (9): base32Decode(), codeFor(), enrollAndActivate(), passwordLoginForMfa(), post(), STEP, T0, totpAt() (+1 more)

### Community 107 - "depTree.test-int.ts"
Cohesion: 0.36
Nodes (7): configureDot(), link(), makeBugs(), makeFakeDot(), restrictedDependencyFixture(), threeLevelChain(), twoDeepChain()

### Community 109 - "reports/page.tsx"
Cohesion: 0.12
Nodes (15): GROUP_BY_FIELDS, Report, ReportGroup, SavedSearch, TabularPage, TabularTable, TimeReport, TimeReportGroup (+7 more)

### Community 110 - "compilerOptions"
Cohesion: 0.18
Nodes (10): compilerOptions, allowJs, incremental, jsx, moduleResolution, plugins, exclude, extends (+2 more)

### Community 111 - "bugmailParityPreferences.test.ts"
Cohesion: 0.17
Nodes (7): events, EVT, getPreferencesForUsers, REL, roles, sendMail, state

### Community 113 - "booleanChart.ts"
Cohesion: 0.12
Nodes (22): BooleanChartGroup, BugWhere, ChartField, compileCondition(), compileConditionLeaf(), compileCustomCondition(), Condition, conditionSchema (+14 more)

### Community 114 - "emailIn.test-int.ts"
Cohesion: 0.10
Nodes (12): CLIENTS_DIR, execFileAsync, runCli(), runProcess(), runPython(), seedBug(), apiUser(), BINARY (+4 more)

### Community 115 - "ref_mysql2"
Cohesion: 0.04
Nodes (48): SQL_PATH, statusMappings, targetRows(), targetTables(), FIXTURE_DIR, fixtureDbName(), loadBugzillaFixture(), scratchDbName() (+40 more)

### Community 117 - "nav/registry.ts"
Cohesion: 0.36
Nodes (6): navItems, loadNavItems(), NavItemModule, navItemsFor(), NavAudience, NavItem

### Community 118 - "M1–M8 task index (from `docs/plans/pv3-019-parallel-plan.md`)"
Cohesion: 0.20
Nodes (10): M0 — Specification and harnesses (tasks 1–7), M1–M8 task index (from `docs/plans/pv3-019-parallel-plan.md`), M1 — Security and data model (tasks 8–21), M2 — Admin configuration (tasks 22–44), M3 — Bug features (tasks 45–63), M4 — Search, lists and reports (tasks 64–82), M5 — Mail (tasks 83–94), M6 — API contracts (tasks 95–107) (+2 more)

### Community 120 - "customFieldRepository.ts"
Cohesion: 0.14
Nodes (17): afterValue(), beforeValue(), CustomFieldOptionPatch, customFieldOptionPatchSchema, CustomFieldOptionView, CustomFieldPatch, customFieldPatchSchema, CustomValueChange (+9 more)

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
Cohesion: 0.11
Nodes (25): writeParameters(), canonicalDefault(), invalidateParameterCache(), listSystemParameters(), esc(), isSecret(), MASKED_SECRET, nameParams (+17 more)

### Community 125 - "Typezilla"
Cohesion: 0.22
Nodes (3): Bugzilla 5 Importer, Custom Fields, Typezilla

### Community 126 - "checker.ts"
Cohesion: 0.27
Nodes (10): getTransport(), ascending(), bugIdsWhere(), runSanityChecks(), SanityProblem, everconfirmedMismatchWhere(), findOrphanedRows(), sendScheduledSanityCheckMail() (+2 more)

### Community 127 - "M9 Implementation Brief — Web UI"
Cohesion: 0.22
Nodes (8): Conventions, Environment variables for apps/web, M9 Implementation Brief — Web UI, New packages in apps/web, Next.js app setup in `apps/web/`, Playwright e2e tests (`apps/web/e2e/`), Playwright setup notes, Scope

### Community 128 - "flushMailQueue"
Cohesion: 0.31
Nodes (10): claimable(), createEnvTransport(), deliver(), flushMailQueue(), isOn(), readParam(), send(), sendViaSmtp() (+2 more)

### Community 129 - "whineParity.test-int.ts"
Cohesion: 0.08
Nodes (18): TestUser, auth(), bugList(), meta(), STANDARD_OPERATORS, apiHeaders(), setupAccess(), Auth (+10 more)

### Community 131 - "FlagType"
Cohesion: 0.19
Nodes (13): FlagType, Component, Named, Bug, Assessment progress, Bugzilla 5.2 Parity Matrix — Index, Fragment summary, Owning milestone/task explanation (+5 more)

### Community 132 - "xmlrpcHarness.ts"
Cohesion: 0.17
Nodes (17): decodeEntities(), decodeValue(), decodeXmlRpcResponse(), encodeValue(), encodeXmlRpcCall(), escapeXml(), loadXmlRpcFixtures(), normalizeXmlRpcVolatile() (+9 more)

### Community 133 - "process.ts"
Cohesion: 0.11
Nodes (23): bugIdFromField(), CommittedEmailIn, EmailActor, EmailInResult, KNOWN_FIELDS, parsePrivateFlag(), processEmailMessage(), resolveAssignee() (+15 more)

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

### Community 140 - "replay.contract.test-int.ts"
Cohesion: 0.22
Nodes (8): FIXTURES_DIR, grantAdmin(), grantEditbugs(), referenceTaxonomyTuple(), SeedContext, seedReferenceTaxonomy(), SEEDS, seedUser()

### Community 141 - "search/report.ts"
Cohesion: 0.29
Nodes (7): FieldDef, GROUP_BY_FIELDS, GROUPABLE_CUSTOM_TYPES, groupRows(), ReportGroup, validateGroupBy(), defs

### Community 142 - "M0-M1 Implementation Plan"
Cohesion: 0.29
Nodes (5): M0-M1 Implementation Brief, mysql-memory-server Integration Testing, BugActivity Audit Rows, M0-M1 Implementation Plan, truncateAll Per-test Reset

### Community 143 - "install.sh"
Cohesion: 0.52
Nodes (6): die(), info(), prompt(), install.sh script, success(), warn()

### Community 144 - "bugmailParityAlternatives.test.ts"
Cohesion: 0.29
Nodes (3): getUserPreference, sendMail, state

### Community 145 - "allowBuilds"
Cohesion: 0.29
Nodes (6): allowBuilds, bcrypt, esbuild, prisma, @prisma/engines, packages

### Community 146 - "buildCustomFieldsSchema.test.ts"
Cohesion: 0.20
Nodes (10): buildCustomFieldsSchema(), isClear(), all, create(), due, flag, tags, team (+2 more)

### Community 147 - "API contract harness (Bugzilla 5.2 parity)"
Cohesion: 0.29
Nodes (6): API contract harness (Bugzilla 5.2 parity), Fixtures, Layout, Real clients (XML-RPC, JSON-RPC and REST), Recording fixtures from the live 5.2 reference, Running the replay (offline, deterministic)

### Community 148 - "accountRecovery.test-int.ts"
Cohesion: 0.36
Nodes (7): changeEmail(), failLogins(), login(), loginAsAdmin(), mailTo(), post(), T0

### Community 149 - "Typezilla Parallel Plan — Full Bugzilla 5.2 Parity (pv3)"
Cohesion: 0.05
Nodes (40): M2 — Admin configuration, M3 — Bug features, M4 — Search, lists and reports, M5 — Mail, M6 — API contracts, M7 — Importer and XML completeness, Risks and mitigations, Rules for every subagent prompt (+32 more)

### Community 151 - "booleanChartSchema"
Cohesion: 0.36
Nodes (6): booleanChartSchema, clausesToConditions(), clauseToConditions(), clauseToGroups(), quickSearchToChart(), resolveOperator()

### Community 152 - "scripts"
Cohesion: 0.40
Nodes (5): scripts, dev, import, seed, test:integration

### Community 153 - "adminUsers.test.ts"
Cohesion: 0.25
Nodes (6): ADMIN, adminSession, db, inject(), plebSession, USER

### Community 154 - "booleanChartCustomFields.test.ts"
Cohesion: 0.33
Nodes (4): OPERATORS, cf(), customFields, one()

### Community 155 - "Importer fidelity harness (M0 task 3)"
Cohesion: 0.40
Nodes (4): Current state: reference-generated dump, Importer fidelity harness (M0 task 3), Regenerating the reference dump, Running

### Community 159 - "migration29-user-locale.test-int.ts"
Cohesion: 0.40
Nodes (5): dirs(), migrateAll(), MIGRATIONS_DIR, SCHEMA_FILE, SCRATCH_DB

### Community 160 - "scheduler.ts"
Cohesion: 0.13
Nodes (26): buildWhineMail(), BuildWhineMailInput, MAIL_ROW_CAP, WhineRow, WhineSection, claimTick(), deliveryRecipients(), MAIL_COLUMNS (+18 more)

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

### Community 178 - "requireAuth"
Cohesion: 0.06
Nodes (54): fastify, FastifyRequest, requireAuth(), assertAttachmentSize(), assertAttachmentVisible(), authorizeAttachmentEdit(), deleteAttachment(), FIELD_NAMES (+46 more)

### Community 180 - "migration30-whine-claim.test-int.ts"
Cohesion: 0.40
Nodes (5): dirs(), migrateAll(), MIGRATIONS_DIR, SCHEMA_FILE, SCRATCH_DB

### Community 182 - "bugVisibility.test.ts"
Cohesion: 0.15
Nodes (8): BugVisibilityContext, CONTROL_VALUES, distinctIds(), groupsAndOutsideUser(), userIdOutsideGroups(), Ctx, ctx(), reporterAndCc()

### Community 185 - "bugGroupsDerivedRead.test-int.ts"
Cohesion: 0.60
Nodes (3): assignBugToGroup(), createBugGroupRow(), restrictedPairFixture()

### Community 187 - "enabled.test.ts"
Cohesion: 0.50
Nodes (3): ENV_KEYS, load(), saved

### Community 188 - "impersonation.test.ts"
Cohesion: 0.25
Nodes (6): ADMIN, adminSession, db, impersonationSession, inject(), TARGET

### Community 192 - "migration31-auth-provider.test-int.ts"
Cohesion: 0.40
Nodes (5): dirs(), migrateAll(), MIGRATIONS_DIR, SCHEMA_FILE, SCRATCH_DB

### Community 195 - "next"
Cohesion: 0.09
Nodes (17): config, BugTreePage(), DependencyTree, TreeBranch(), TreeNode, TreeControls(), DELIVERY_LABEL_KEYS, DELIVERY_SETTINGS (+9 more)

### Community 199 - "permissions/index.ts"
Cohesion: 0.11
Nodes (20): M1 — Security and data model, M8 — Final checks, Wave 2 (depends on 3, 5, 7), Wave 37 (depends on 112), Wave 38 (depends on 113–116), Wave 3 (depends on 8–13), Wave 4 (depends on 14, 15), Wave 5 (depends on 17) (+12 more)

## Knowledge Gaps
- **61 isolated node(s):** `RFC-822`, `RFC-2865`, `RFC-6238`, `RFC-6238`, `../../tsconfig.base.json` (+56 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 1808 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **21 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `prisma` connect `systemParameterRepository.ts` to `bugService.ts`, `rpc/xmlrpc.ts`, `bugRepository.ts`, `whineParity.test-int.ts`, `ref_vitest`, `process.ts`, `bugGroupsRead.test-int.ts`, `mfaPolicy.test-int.ts`, `NotFoundError`, `run.ts`, `replay.contract.test-int.ts`, `voteRepository.ts`, `timeTracking.test-int.ts`, `accountRecovery.test-int.ts`, `whineRepository.ts`, `repairs.ts`, `jsonrpc.contract.test-int.ts`, `rest.ts`, `createUser`, `importWriters.ts`, `customFieldsParity.test-int.ts`, `scheduler.ts`, `mfaLockEnforcement.test-int.ts`, `recoveryCounter.test-int.ts`, `seeAlsoUpdate.test-int.ts`, `importRun.ts`, `mfaRepository.ts`, `flagRepository.ts`, `ldapClient.ts`, `seriesRepository.ts`, `timeTrackingRepository.ts`, `compatResources.ts`, `routes/auth.ts`, `extensions/registry.ts`, `requireAuth`, `services.test-int.ts`, `resolveUser`, `bugGroupsDerivedRead.test-int.ts`, `customFieldRepository.test-int.ts`, `mailQueueRetention.test-int.ts`, `shadowDb.ts`, `dataDriven.ts`, `siteParams.ts`, `bugmail.ts`, `mfaPersistence.test-int.ts`, `bugTokens.ts`, `run.ts`, `buglistFormats.ts`, `auth/index.ts`, `emailPreferenceRepository.ts`, `parse.ts`, `createCustomField`, `createGroupRow`, `buglistPreferencesRepository.ts`, `fixtures.ts`, `UnauthorizedError`, `recoveryAfterFailures.test-int.ts`, `userPreferenceRepository.ts`, `authSecurityHardening.test-int.ts`, `depTree.test-int.ts`, `emailIn.test-int.ts`, `ref_mysql2`, `customFieldRepository.ts`, `params/registry.ts`, `checker.ts`?**
  _High betweenness centrality (0.082) - this node is a cross-community bridge._
- **What connects `RFC-822`, `RFC-2865`, `RFC-6238` to the rest of the system?**
  _61 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `bugService.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.06184210526315789 - nodes in this community are weakly interconnected._
- **Why does `ValidationError` connect `bugService.ts` to `rpc/xmlrpc.ts`, `bugRepository.ts`, `process.ts`, `systemParameterRepository.ts`, `NotFoundError`, `voteRepository.ts`, `tabularReport.ts`, `whineRepository.ts`, `repairs.ts`, `rest.ts`, `createUser`, `mfaRepository.ts`, `flagRepository.ts`, `ldapClient.ts`, `seriesRepository.ts`, `timeTrackingRepository.ts`, `compatResources.ts`, `routes/auth.ts`, `requireAuth`, `resolveUser`, `customFieldRepository.test-int.ts`, `dataDriven.ts`, `bugTokens.ts`, `buglistFormats.ts`, `auth/index.ts`, `emailPreferenceRepository.ts`, `parse.ts`, `createCustomField`, `createGroupRow`, `rpc/jsonrpc.ts`, `buglistPreferencesRepository.ts`, `fixtures.ts`, `UnauthorizedError`, `userPreferenceRepository.ts`, `depTree.test-int.ts`, `customFieldRepository.ts`, `params/registry.ts`?**
  _High betweenness centrality (0.030) - this node is a cross-community bridge._
- **Should `rpc/xmlrpc.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.10104529616724739 - nodes in this community are weakly interconnected._
- **Why does `zod` connect `requireAuth` to `NotFoundError`, `xml.ts`, `tabularReport.ts`, `exports`, `whineRepository.ts`, `rest.ts`, `product.ts`, `attachmentTools.ts`, `mfaRepository.ts`, `ldapClient.ts`, `src/index.ts`, `seriesRepository.ts`, `timeTrackingRepository.ts`, `compatResources.ts`, `routes/auth.ts`, `resolveUser`, `schemas/flag.ts`, `seeAlso/index.ts`, `schemas/customFields.ts`, `dataDriven.ts`, `schemas/auth.ts`, `t.ts`, `mfaPersistence.test-int.ts`, `bugTokens.ts`, `buglistFormats.ts`, `emailPreferenceRepository.ts`, `buglistPreferencesRepository.ts`, `UnauthorizedError`, `userPreferenceRepository.ts`, `booleanChart.ts`, `customFieldRepository.ts`, `params/registry.ts`?**
  _High betweenness centrality (0.019) - this node is a cross-community bridge._
- **Should `bugRepository.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.04583333333333333 - nodes in this community are weakly interconnected._