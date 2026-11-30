# Graph Report - typezilla  (2026-11-29)

## Corpus Check
- 863 files · ~576,631 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 12 file(s) not represented in the graph (top: (none) 6, .example 2, .toml 1)

## Summary
- 4886 nodes · 14601 edges · 199 communities (175 shown, 24 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 318 edges (avg confidence: 0.9)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `ba291d94`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- bugService.ts
- rpc/xmlrpc.ts
- bugRepository.ts
- writers/customFields.ts
- ref_vitest
- api.ts
- createTaxonomy
- firstParam
- actions.ts
- systemParameterRepository.ts
- NotFoundError
- context.ts
- e2e/helpers.ts
- workflow.ts
- xml.ts
- ValidationError
- tabularReport.ts
- bugs/[id]/page.tsx
- timeTracking.test-int.ts
- ReportBuilder
- shared/package.json
- paramAuth.ts
- repairs.ts
- permissions/index.ts
- rest.ts
- createUser
- importWriters.ts
- jsonrpc.contract.test-int.ts
- whineParity.test-int.ts
- flagTypes.ts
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
- NotFoundError
- ldapClient.ts
- schemas/bug.ts
- seriesRepository.ts
- timeTrackingRepository.ts
- compatResources.ts
- sessionHeaders
- routes/auth.ts
- extensions/registry.ts
- resolveUser
- services.test-int.ts
- markdown.ts
- MysqlSourceReader
- bz52.web
- Typezilla Rebuild Plan
- transform/groups.ts
- importPrerequisites.test-int.ts
- exports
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
- requireAdmin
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
- requireAuth
- Typezilla Status
- usersAdmin.ts
- emailPreferenceRepository.ts
- server.ts
- booleanChartCustomFields.test.ts
- parse.ts
- retentionScheduler.test.ts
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
- fidelity.test-int.ts
- UnauthorizedError
- buglistLongFormat.ts
- BugStatus
- bugs/page.tsx
- userPreferenceRepository.ts
- authSecurityHardening.test-int.ts
- depTree.test-int.ts
- transitions.test.ts
- reports/page.tsx
- compilerOptions
- bugmailParityPreferences.test.ts
- reviewer.md
- booleanChart.ts
- emailIn.test-int.ts
- helpers/db.ts
- privateOnlyBugmail.test.ts
- nav/registry.ts
- M1–M8 task index (from `docs/plans/pv3-019-parallel-plan.md`)
- M2 — Admin configuration
- ValidationError
- compilerOptions
- bugmailDigest.test.ts
- bugzilla-5.2-matrix.md
- params/registry.ts
- Typezilla
- M6 — API contracts
- M9 Implementation Brief — Web UI
- openapi.test-int.ts
- whineParity.test-int.ts
- Typezilla Parallel Plan — Full Bugzilla Parity (pv2)
- FlagType
- xmlrpcHarness.ts
- process.ts
- chartData.ts
- mfaPolicy.test-int.ts
- releaseCheck.ts
- Typezilla Status
- Custom Field EAV Storage
- csv.properties.test.ts
- voteSearch.test-int.ts
- bugVisibilityOverrides.test.ts
- M0-M1 Implementation Plan
- install.sh
- bugmailParityAlternatives.test.ts
- allowBuilds
- buildCustomFieldsSchema.test.ts
- API contract harness (Bugzilla 5.2 parity)
- refiner.md
- Typezilla Parallel Plan — Full Bugzilla 5.2 Parity (pv3)
- jsonrpc.contract.test-int.ts
- whines.ts
- scripts
- adminUsers.test.ts
- seedUsers.ts
- Importer fidelity harness (M0 task 3)
- bugmailTimeRedaction.test.ts
- pv2-018 Task 8 — Extension / REST compatibility recon
- buglistTimeSummary.test-int.ts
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
- customFieldRoutes.test-int.ts
- bugmailVisibility.test.ts
- ForbiddenError
- M3 — Bug features
- emailSetting.test.ts
- bugmailParityHeaders.test.ts
- bugVisibility.test.ts
- M5 — Mail
- zod
- bugGroupsDerivedRead.test-int.ts
- NOTIFICATION_EVENTS
- M7 — Importer and XML completeness
- impersonation.test.ts
- dataDriven.test.ts
- bugmail.test.ts
- migration31-auth-provider.test-int.ts
- pv2-018 Task 23 — Bugzilla REST v1 compatibility layer
- infra/params.ts
- tree/page.tsx
- M1 — Security and data model
- mail.test.ts

## God Nodes (most connected - your core abstractions)
1. `createUser()` - 247 edges
2. `prisma` - 245 edges
3. `createTaxonomy()` - 207 edges
4. `ValidationError` - 183 edges
5. `insertBug()` - 182 edges
6. `createGroupRow()` - 151 edges
7. `NotFoundError` - 150 edges
8. `buildApp()` - 141 edges
9. `addToGroup()` - 129 edges
10. `createApiKeyFor()` - 112 edges

## Surprising Connections (you probably didn't know these)
- `3. Bug routes and response shapes` --references--> `fromBugzillaBugInput()`  [INFERRED]
  docs/plans/pv2-018-task23-compat.md → apps/server/src/routes/compatAdapters.ts
- `Wave 1 (parallel)` --references--> `validateTransition()`  [INFERRED]
  docs/plans/pv3-019-parallel-plan.md → packages/shared/src/workflow/index.ts
- `Playwright setup notes` --references--> `startMysqlOnce()`  [INFERRED]
  docs/plans/v1-010-m9-brief.md → apps/server/test/helpers/db.ts
- `pv3 M4 — wave 1 (2026-11-25)` --references--> `canViewBugRow()`  [INFERRED]
  docs/plans/pv3-019-execution.md → apps/server/src/repositories/permissionRepository.ts
- `Wave 1 — request queue (2026-11-25)` --references--> `canViewBugRow()`  [INFERRED]
  docs/plans/pv3-020-m4.md → apps/server/src/repositories/permissionRepository.ts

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

## Communities (199 total, 24 thin omitted)

### Community 0 - "bugService.ts"
Cohesion: 0.06
Nodes (87): issueUpdateToken(), getBug(), getBugVersion(), keywordNames(), listActivity(), withKeywords(), withMyVote(), compatRoutes() (+79 more)

### Community 1 - "rpc/xmlrpc.ts"
Cohesion: 0.10
Nodes (39): resolveApiKeyUser(), revokeApiKeyByValue(), xmlrpcRoutes(), ANONYMOUS, bugAddComment(), bugComments(), bugCreate(), bugGet() (+31 more)

### Community 2 - "bugRepository.ts"
Cohesion: 0.05
Nodes (55): InvalidReferenceError, MidairCollisionError, WorkflowError, runBugAfterUpdateHooks(), applyBugUpdate(), assertChangeParams(), assertGroupChangeAllowed(), assertMilestoneInProduct() (+47 more)

### Community 3 - "writers/customFields.ts"
Cohesion: 0.06
Nodes (36): existing(), ids(), runPreflight(), SourceReader, SourceRow, CustomFieldType, inferType(), isBoolean() (+28 more)

### Community 4 - "ref_vitest"
Cohesion: 0.06
Nodes (34): buildApp(), firstHeader(), loggerConfig(), normalize(), resolveClientIp(), loginAs(), post(), registerAndActivate() (+26 more)

### Community 5 - "api.ts"
Cohesion: 0.06
Nodes (40): config, ControlSelect(), GroupControl, GroupControlsPage(), Classification, Product, AttachmentPage(), SiblingPatch (+32 more)

### Community 6 - "createTaxonomy"
Cohesion: 0.04
Nodes (58): createTaxonomy(), insertBug(), makeBugs(), setup(), hiddenBug(), insiderAndOutsider(), makeBug(), multipart() (+50 more)

### Community 7 - "firstParam"
Cohesion: 0.08
Nodes (65): ActivatePage(), Classification, ClassificationsPage(), CustomFieldsPage(), Named, FlagTypesPage(), Keyword, KeywordsPage() (+57 more)

### Community 8 - "actions.ts"
Cohesion: 0.08
Nodes (69): addCcAction(), addCommentAction(), addComponentWatchAction(), addDependencyAction(), adminCrud(), adoptSessionCookie(), controlField(), createBugAction() (+61 more)

### Community 9 - "systemParameterRepository.ts"
Cohesion: 0.04
Nodes (70): adapter, primary, prisma, claimable(), clearSentMails(), createEnvTransport(), deliver(), flushMailQueue() (+62 more)

### Community 10 - "NotFoundError"
Cohesion: 0.10
Nodes (43): ConflictError, createClassification(), deleteClassification(), listClassifications(), updateClassification(), assertComponent(), assertProduct(), componentInclude (+35 more)

### Community 11 - "context.ts"
Cohesion: 0.08
Nodes (35): AttachmentRow, mapAttachment(), FlagRow, FlagTargetRow, FlagTypeRow, mapFlag(), mapFlagType(), AttachmentInput (+27 more)

### Community 12 - "e2e/helpers.ts"
Cohesion: 0.06
Nodes (32): getActivationToken(), ADMIN, API, loginAs(), PASSWORD, USER, bugIds, createdBugs (+24 more)

### Community 13 - "workflow.ts"
Cohesion: 0.06
Nodes (26): BugLookups, mapBug(), mapBugTime(), Condition, FIELDS, IGNORED, MappedSeeAlso, mapSeeAlso() (+18 more)

### Community 14 - "xml.ts"
Cohesion: 0.06
Nodes (40): defaultSource(), XmlSourceReader, ATTACHMENT_CONTAINERS, ATTACHMENT_SCALARS, AttachmentRow, BUG_CONTAINERS, BUG_SCALARS, BugRow (+32 more)

### Community 15 - "ValidationError"
Cohesion: 0.26
Nodes (22): applyCreateParams(), paramFlag(), paramText(), addSeeAlsoUrl(), applyCreateSeeAlso(), assertCanEditAll(), BugLock, canEditLocalBug() (+14 more)

### Community 16 - "tabularReport.ts"
Cohesion: 0.12
Nodes (25): RFC-4180, aggregateRows(), chartHeight(), crc32(), CRC_TABLE, csvEscape(), encodePng(), escapeXml() (+17 more)

### Community 17 - "bugs/[id]/page.tsx"
Cohesion: 0.05
Nodes (50): dependencies, next@^16.4.6, react@^19.3.1, react-dom@^19.3.1, CustomFieldInputs(), Comment(), CommentBody(), CommentData (+42 more)

### Community 18 - "timeTracking.test-int.ts"
Cohesion: 0.22
Nodes (5): Actor, actor(), NULL_TIMES, setupAccess(), TIME_FIELDS

### Community 19 - "ReportBuilder"
Cohesion: 0.05
Nodes (34): EntityCounts, ImportReport, ImportWarning, ReportBuilder, NamedQueryRow, ComponentWatchRow, EmailSettingRow, M5Input (+26 more)

### Community 20 - "shared/package.json"
Cohesion: 0.13
Nodes (16): dependencies, zod@^4.6.7, devDependencies, fast-check@^4.10.2, @types/node@^26.6.6, typescript@^5.9.3, name, private (+8 more)

### Community 21 - "paramAuth.ts"
Cohesion: 0.08
Nodes (31): AuthProvider, fastify, FastifyInstance, getAuthProvider(), ldapEnvConfig(), parseRoleMap(), LDAP_PARAMS, ldapOverrides() (+23 more)

### Community 22 - "repairs.ts"
Cohesion: 0.14
Nodes (22): repairBody, sanityCheckRoutes(), ascending(), bugIdsWhere(), runSanityChecks(), SanityProblem, BUG_CHILD_TABLES, deleteOrphanedRows() (+14 more)

### Community 23 - "permissions/index.ts"
Cohesion: 0.14
Nodes (11): BugVisibilityContext, canConfirmBug(), canSeeComment(), ControlFlag, Controls, GroupIds, hasFlag(), isMemberOf() (+3 more)

### Community 24 - "rest.ts"
Cohesion: 0.04
Nodes (49): listComponentWatches(), removeComponentWatch(), getPreferences(), listFieldValues(), listKeywords(), addCommentBody, createWhineBody, csvExportQuery (+41 more)

### Community 25 - "createUser"
Cohesion: 0.03
Nodes (63): createCustomField(), invalidate(), createApiKeyFor(), createUser(), authed(), authed(), defaultPreferences, apiHeaders() (+55 more)

### Community 26 - "importWriters.ts"
Cohesion: 0.13
Nodes (28): bugBatch(), Ctx, fetchFixtureBlob(), FIXTURE_BLOBS, importAttachments(), importBugs(), importTaxonomy(), importThroughBugs() (+20 more)

### Community 27 - "jsonrpc.contract.test-int.ts"
Cohesion: 0.17
Nodes (14): ContractCase, ContractFixture, loadFixtures(), normalizeVolatile(), typezillaPath(), VOLATILE, VOLATILE_KEYS, ADMIN (+6 more)

### Community 28 - "whineParity.test-int.ts"
Cohesion: 0.15
Nodes (10): createParityWhine, load(), mailTo(), NEW, NOW, ParityWhineInput, RESOLVED, savedSearch() (+2 more)

### Community 29 - "flagTypes.ts"
Cohesion: 0.27
Nodes (11): addFlagExclusion(), addFlagInclusion(), addTarget(), removeFlagExclusion(), removeFlagInclusion(), removeTarget(), updateFlagType(), flagTypeFeatureRoutes() (+3 more)

### Community 30 - "bugs.ts"
Cohesion: 0.06
Nodes (35): ACTIVITY_FIELD_NAMES, ActivityLookups, ActivityRow, EMAIL_FIELDS, mapActivity(), BugRow, attachIdFromExtraData(), CommentRow (+27 more)

### Community 31 - "search/page.tsx"
Cohesion: 0.15
Nodes (12): BugRow, RunSavedSearchPage(), AdvancedSearchForm(), AdvancedSearchFormProps, ConditionRow, EMPTY_ROW, BugRow, isChartJson() (+4 more)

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
Nodes (48): CodedHttpError, AttachmentBaseConfig, AttachmentBaseRequest, buildAppBaseRedirect(), buildAttachmentBaseRedirect(), DEFAULT_PORTS, isAttachmentBaseHost(), sameHost() (+40 more)

### Community 38 - "server/package.json"
Cohesion: 0.08
Nodes (35): dependencies, bcrypt@^6.0.0, fastify@^5.12.7, @fastify/cookie@^11.1.3, @fastify/multipart@^10.1.5, @fastify/rate-limit@^11.2.1, @fastify/swagger@^9.9.2, @fastify/swagger-ui@^6.1.2 (+27 more)

### Community 39 - "mfaRepository.ts"
Cohesion: 0.12
Nodes (37): base32Decode(), base32Encode(), generateTotpSecret(), otpauthUrl(), totpAt(), RFC-6238, verifyTotp(), verifyTotpStep() (+29 more)

### Community 40 - "2026-11-20 — M0 Wave 1"
Cohesion: 0.09
Nodes (22): 2026-11-20 — M0 Wave 1, M1 execution and first gate, M2 implementation and working gate, M3 hardening wave and milestone gate (2026-11-25), M3 task 53 + 52 — schema slice and importer M3 (2026-11-22), Next work, Next work, pv3 execution log (+14 more)

### Community 41 - "NotFoundError"
Cohesion: 0.06
Nodes (67): NotFoundError, ActorContext, currentActor(), currentRequestId(), storage, activityEntry(), activityValue(), recordActivity() (+59 more)

### Community 42 - "ldapClient.ts"
Cohesion: 0.08
Nodes (38): bind(), boundConnections, cacheKey(), Connection, encodeLength(), enumerated(), integer(), ldapMessage() (+30 more)

### Community 43 - "schemas/bug.ts"
Cohesion: 0.12
Nodes (8): alias, CreateBugInput, createBugSchema, isoDate, timeInputSchema, validPayload, base, validBug

### Community 44 - "seriesRepository.ts"
Cohesion: 0.05
Nodes (66): CollectResult, collectStats(), isRealCalendarDate(), lockName(), OLD_DATASETS, OPEN_DATASETS, RESOLVED_DATASETS, runCollection() (+58 more)

### Community 45 - "timeTrackingRepository.ts"
Cohesion: 0.07
Nodes (58): ForbiddenError, compileBugWhere(), listBugs(), loadDefinitions(), passesGroupParam(), AxisDef, buildReportSelect(), combinedReportSelect() (+50 more)

### Community 46 - "compatResources.ts"
Cohesion: 0.14
Nodes (22): BUGZILLA_REST_DOC, BugzillaWsError, assertInvolved(), BUG_SELECT, BugUserLastVisitRow, getLastVisit(), getLastVisits(), insiderEmails() (+14 more)

### Community 47 - "sessionHeaders"
Cohesion: 0.12
Nodes (13): GET(), GET(), FORMATS, GET(), FORMATS, GET(), POST(), POST() (+5 more)

### Community 48 - "routes/auth.ts"
Cohesion: 0.09
Nodes (41): applyRegistrationPolicy(), Complexity, COMPLEXITY_RULES, configuredComplexity(), loginPasswordNeedsChange(), parseRegexpParam(), sessionCookieSettings(), activateUser() (+33 more)

### Community 49 - "extensions/registry.ts"
Cohesion: 0.10
Nodes (17): bugAfterUpdate, BugAfterUpdateContext, bugBeforeUpdate, BugBeforeUpdateContext, HookHandler, hooks, HookUnregister, HookVetoError (+9 more)

### Community 50 - "resolveUser"
Cohesion: 0.09
Nodes (30): resolveUser(), ActivityRow, AttachmentRow, CommentRow, findBug(), deepestLevel(), DependencyTree, DependencyTreeNode (+22 more)

### Community 51 - "services.test-int.ts"
Cohesion: 0.07
Nodes (24): mysql-memory-server@^1.17.0, bootStandalone(), bootWorkerDb(), defaultDeps, MySQLDB, resolveWorkerId(), schemaNameForWorker(), schemaNameFromUrl() (+16 more)

### Community 52 - "markdown.ts"
Cohesion: 0.31
Nodes (10): codeToken(), escapeHtml(), isBlockStart(), renderBlocks(), renderCommentMarkdown(), renderInline(), renderLinks(), stripDangerousMarkup() (+2 more)

### Community 53 - "MysqlSourceReader"
Cohesion: 0.10
Nodes (16): SourceCharset, isCfName(), OPTIONAL_SOURCE_COLUMNS, OPTIONAL_SOURCE_TABLES, SELECT_ALTERNATES, SOURCE_COLUMNS, SOURCE_KEYS, MysqlSourceReader (+8 more)

### Community 54 - "bz52.web"
Cohesion: 0.09
Nodes (22): context, dockerfile, build, environment, image, tmpfs, volumes, build (+14 more)

### Community 55 - "Typezilla Rebuild Plan"
Cohesion: 0.09
Nodes (18): Permission Engine Design, Typezilla Rebuild Plan, Monorepo Layout, Test Strategy, Bug Workflow State Machine, M2 Identity and Sessions Brief, Permission Property Invariants, M3 Permission Engine Brief (+10 more)

### Community 56 - "transform/groups.ts"
Cohesion: 0.19
Nodes (13): CONTROL_VALUES, flattenGroups(), GroupGroupRow, GroupRow, mapGroup(), mapGroupName(), UserGroupRow, mapUser() (+5 more)

### Community 57 - "importPrerequisites.test-int.ts"
Cohesion: 0.33
Nodes (5): CORE_GROUPS, ensureCoreGroups(), runSeed(), USER_PREFERENCE_CATALOG, CORE

### Community 58 - "exports"
Cohesion: 0.15
Nodes (13): exports, ./charts/tabularReport, ./i18n, ./import/xml, ./params, ./patch, ./permissions, ./permissions/bugVisibility (+5 more)

### Community 59 - "recorder.ts"
Cohesion: 0.04
Nodes (38): FeatureRouteModule, featureRoutes(), loadFeatureRouteModules(), fixtureDir, readme, FIXTURE_README, README, findForbiddenImports() (+30 more)

### Community 60 - "mailQueueRetention.test-int.ts"
Cohesion: 0.27
Nodes (11): cutoffFor(), parseRetentionDays(), pruneMailQueue(), prunePendingDigestEntries(), pruneWhineNagState(), retentionEnabled(), runRetention(), startRetentionScheduler() (+3 more)

### Community 61 - "seeAlso/index.ts"
Cohesion: 0.26
Nodes (12): classifyTracker(), invalid(), isSeeAlsoUrl(), NormalizedSeeAlsoUrl, normalizeSeeAlsoUrl(), positiveInt(), seeAlsoMutationBodySchema, seeAlsoReplacementSchema (+4 more)

### Community 62 - "schemas/customFields.ts"
Cohesion: 0.10
Nodes (22): CUSTOM_FIELD_TYPES, CustomFieldInput, customFieldInputSchema, customFieldNameSchema, CustomFieldOptionInput, customFieldOptionInputSchema, CustomFieldType, customFieldTypeSchema (+14 more)

### Community 63 - "shadowDb.ts"
Cohesion: 0.20
Nodes (10): getDatabaseUrl(), registerInfraEffects(), clients, closeShadowClients(), runWithShadow(), SHADOW_MODELS, shadowClientFor(), ShadowConfig (+2 more)

### Community 64 - "writers/taxonomy.ts"
Cohesion: 0.12
Nodes (17): mapControlValue(), diffVisibility(), GroupControlRow, mapGroupControl(), ClassificationRow, mapClassification(), Named, TaxonomyInput (+9 more)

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

### Community 69 - "requireAdmin"
Cohesion: 0.16
Nodes (21): addMember(), assertNoInheritanceCycle(), createGroup(), grantMembership(), removeMember(), requireBless(), setGroupMfaRequirement(), setGroupVisibility() (+13 more)

### Community 70 - "t.ts"
Cohesion: 0.13
Nodes (16): BugDescriptionInput, formatBugDescription(), GUIDED_PLACEHOLDER_KEYS, GUIDED_SECTIONS, meaningful(), Catalog, catalog, en (+8 more)

### Community 71 - "package.json"
Cohesion: 0.12
Nodes (17): devDependencies, typescript@^5.9.3, vitest@^5.0.5, typescript, vitest, name, packageManager, private (+9 more)

### Community 72 - "bugmail.ts"
Cohesion: 0.06
Nodes (43): WatchError, runMailBeforeSendHooks(), BugChange, claimableDigest(), determineEvents(), DigestEntry, digestSchedulerEnabled(), escapeHtml() (+35 more)

### Community 73 - "mfaPersistence.test-int.ts"
Cohesion: 0.22
Nodes (10): base32Decode(), challengeRow(), codeFor(), enrollAndActivate(), passwordLoginForMfa(), post(), STEP, T0 (+2 more)

### Community 74 - "cadence.ts"
Cohesion: 0.19
Nodes (8): canCast(), exceedsBudget(), isDue(), isoDayOfWeek(), nextDueAfter(), slotOn(), WhineScheduleSpec, daily

### Community 75 - "steps"
Cohesion: 0.09
Nodes (28): runs-on, steps, jobs, e2e, security, test, name, on (+20 more)

### Community 76 - "ldapClient.test.ts"
Cohesion: 0.33
Nodes (12): encodeLength(), enumerated(), ldapMessage(), ldapResult(), octetString(), parseChildren(), parseTlv(), SearchEvent (+4 more)

### Community 77 - "bugTokens.ts"
Cohesion: 0.20
Nodes (17): assertTokenSecretConfigured(), canonicalIds(), decode(), encode(), expiresAt(), issueMassToken(), resolveTokenSecret(), secret() (+9 more)

### Community 78 - "run.ts"
Cohesion: 0.09
Nodes (36): CliDeps, errorText(), issueLines(), Out, printReport(), runCli(), Source, ImportOptions (+28 more)

### Community 79 - "buglistFormats.ts"
Cohesion: 0.10
Nodes (30): baseUrlFor(), buglistFormatRoutes(), contentType(), Format, formatQuery, FORMATS, parseChart(), REQUIRED_COLUMNS (+22 more)

### Community 80 - "requireAuth"
Cohesion: 0.07
Nodes (40): runWithActor(), fastify, FastifyRequest, requireAuth(), DEFAULT_QUERY_FIELDS, parseDefaultQuery(), canonicalDefault(), getSystemParameterValue() (+32 more)

### Community 81 - "Typezilla Status"
Cohesion: 0.17
Nodes (11): M1 Parity Fields and Audit Completeness, M2 Bugzilla 5 Importer, M4 Reports and Whining, M5 Voting, Post-v1 Implementation Plan, M4 Outcome Notes, M4 Reports and Whining Brief, M5 Review Follow-ups (+3 more)

### Community 82 - "usersAdmin.ts"
Cohesion: 0.15
Nodes (21): deleteBug(), getSetting(), getSettingValue(), listSettings(), SELECT, setSettingDefault(), deleteUser(), present() (+13 more)

### Community 83 - "emailPreferenceRepository.ts"
Cohesion: 0.15
Nodes (18): assertMatrixCellKey(), getMatrixPreference(), getPreferencesForUsers(), isGlobalEvent(), isMatrixEvent(), legacyEventName(), MATRIX_CELLS, matrixCellKey() (+10 more)

### Community 84 - "server.ts"
Cohesion: 0.21
Nodes (6): StartOptions, startServer(), Running, flushMailQueue, Running, startRetentionScheduler

### Community 85 - "booleanChartCustomFields.test.ts"
Cohesion: 0.14
Nodes (12): booleanChartSchema, CHART_FIELDS, compileChart(), OPERATORS, one(), single(), one(), single() (+4 more)

### Community 86 - "parse.ts"
Cohesion: 0.18
Nodes (20): EmailCliDeps, Out, runEmailCli(), RFC-2822, collectParts(), decodeAttachmentBody(), decodeQuotedPrintable(), decodeText() (+12 more)

### Community 87 - "retentionScheduler.test.ts"
Cohesion: 0.22
Nodes (8): deleteMany, digestDeleteMany, ENV_KEYS, getSystemParameterValues, load(), saved, startCapturing(), updateMany

### Community 88 - "createGroupRow"
Cohesion: 0.03
Nodes (72): createAttachment(), FIXTURES_DIR, grantAdmin(), grantEditbugs(), referenceTaxonomyTuple(), SeedContext, seedReferenceTaxonomy(), SEEDS (+64 more)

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
Cohesion: 0.23
Nodes (8): ComponentWatcher, RecipientOptions, resolveRecipients(), bug, recipientsFor(), base, base, Wave 2 (depends on 1 — green for wave-1 behaviors; builders need their red tests to exist)

### Community 93 - "devDependencies"
Cohesion: 0.22
Nodes (9): devDependencies, @types/bcrypt@^6.0.0, @types/nodemailer@^8.0.2, typescript@^5.9.3, vitest@^5.0.5, typescript, vitest, @types/bcrypt (+1 more)

### Community 94 - "writers/m4.ts"
Cohesion: 0.21
Nodes (19): asUtcDate(), BugUserLastVisitRow, CategoryGroupMapRow, NamedqueryFooterLinkRow, NamedqueryGroupMapRow, ProfileSettingRow, SeriesDataRow, seriesDate() (+11 more)

### Community 95 - "Bugzilla 5.2 WebService Method Inventory (M0 task 1c)"
Cohesion: 0.15
Nodes (13): Bugzilla 5.2 WebService Method Inventory (M0 task 1c), Bugzilla::WebService::Bug, Bugzilla::WebService::BugUserLastVisit, Bugzilla::WebService::Bugzilla, Bugzilla::WebService::Classification, Bugzilla::WebService::Component, Bugzilla::WebService::FlagType, Bugzilla::WebService::Group (+5 more)

### Community 96 - "Progress log"
Cohesion: 0.12
Nodes (15): Checklist, M4 gate — PASS (2026-11-27), Progress log, pv3 M4 — search, lists, reports, charts, requests, user pages, Scope and reference, Slice order, Wave 1 — request queue (2026-11-25), Wave 2 — most-frequently-reported (2026-11-25) (+7 more)

### Community 97 - "fixtures.ts"
Cohesion: 0.07
Nodes (21): addComponentWatch(), ComponentWatcherRef, ComponentWatchListRow, createComponent(), createProduct(), createSessionFor(), createVersion(), Taxonomy (+13 more)

### Community 99 - "M2 Importer Implementation Brief"
Cohesion: 0.18
Nodes (9): Bugzilla 5 Test Fixture, Golden Import Snapshot, ImportMap Id Mapping, Import Report, M2 Importer Implementation Brief, M2 Outcome Notes, Import Preflight Checks, Source Charset Modes (+1 more)

### Community 100 - "fidelity.test-int.ts"
Cohesion: 0.29
Nodes (4): SQL_PATH, statusMappings, targetRows(), targetTables()

### Community 101 - "UnauthorizedError"
Cohesion: 0.16
Nodes (15): INVALID_CREDENTIALS, isLocalAccount(), signInDirectoryAccount(), loginInput, RadiusConfig, attribute(), hidePassword(), md5() (+7 more)

### Community 102 - "buglistLongFormat.ts"
Cohesion: 0.17
Nodes (18): listAllBugs(), buglistLongFormatRoutes(), longFormatQuery, parseLongFormatChart(), buglistTimeSummaryRoutes(), parseTimeSummaryChart(), timeSummaryQuery, buglistLongHtml() (+10 more)

### Community 103 - "BugStatus"
Cohesion: 0.18
Nodes (9): Corrections made during orchestrator verification, BugStatus, REOPEN_TARGETS, Resolution, RESOLVED_STATUSES, validateResolution(), ValidationResult, NEEDS (+1 more)

### Community 104 - "bugs/page.tsx"
Cohesion: 0.18
Nodes (12): BugRow, MassChangeTable(), BugListPage(), BuglistPreferences, columnsParam(), resolveColumns(), resolveSort(), SortKey (+4 more)

### Community 105 - "userPreferenceRepository.ts"
Cohesion: 0.12
Nodes (31): BUG_SELECT, listPersonalBugs(), listPersonalRequests(), listPersonalVotes(), Paged, PersonalBugRole, PersonalBugRow, PersonalRequestRole (+23 more)

### Community 106 - "authSecurityHardening.test-int.ts"
Cohesion: 0.15
Nodes (14): headerName(), headerValue(), resolveEnvUser(), USER_SELECT, AUTH_PROVIDER_ENV, base32Decode(), codeFor(), enrollAndActivate() (+6 more)

### Community 107 - "depTree.test-int.ts"
Cohesion: 0.36
Nodes (7): configureDot(), link(), makeBugs(), makeFakeDot(), restrictedDependencyFixture(), threeLevelChain(), twoDeepChain()

### Community 108 - "transitions.test.ts"
Cohesion: 0.25
Nodes (7): Delegation outcomes, TRANSITIONS, validateTransition(), ALL, EXPECTED, invalidPairs, validPairs

### Community 109 - "reports/page.tsx"
Cohesion: 0.13
Nodes (16): GROUP_BY_FIELDS, Report, ReportGroup, ReportsPage(), SavedSearch, TabularPage, TabularTable, TimeReport (+8 more)

### Community 110 - "compilerOptions"
Cohesion: 0.18
Nodes (10): compilerOptions, allowJs, incremental, jsx, moduleResolution, plugins, exclude, extends (+2 more)

### Community 111 - "bugmailParityPreferences.test.ts"
Cohesion: 0.17
Nodes (7): events, EVT, getPreferencesForUsers, REL, roles, sendMail, state

### Community 112 - "reviewer.md"
Cohesion: 0.25
Nodes (7): Critical (must fix), Files Reviewed, Suggestions (consider), Summary, TDD Assessment, Test Suite, Warnings (should fix)

### Community 113 - "booleanChart.ts"
Cohesion: 0.12
Nodes (22): BooleanChartGroup, BugWhere, ChartField, compileCondition(), compileConditionLeaf(), compileCustomCondition(), Condition, conditionSchema (+14 more)

### Community 114 - "emailIn.test-int.ts"
Cohesion: 0.10
Nodes (12): CLIENTS_DIR, execFileAsync, runCli(), runProcess(), runPython(), seedBug(), apiUser(), BINARY (+4 more)

### Community 115 - "helpers/db.ts"
Cohesion: 0.05
Nodes (52): FIXTURE_DIR, fixtureDbName(), loadBugzillaFixture(), scratchDbName(), startMysqlOnceForWorker(), BRIEF_TABLES, Fixture, load() (+44 more)

### Community 117 - "nav/registry.ts"
Cohesion: 0.36
Nodes (6): navItems, loadNavItems(), NavItemModule, navItemsFor(), NavAudience, NavItem

### Community 118 - "M1–M8 task index (from `docs/plans/pv3-019-parallel-plan.md`)"
Cohesion: 0.20
Nodes (10): M0 — Specification and harnesses (tasks 1–7), M1–M8 task index (from `docs/plans/pv3-019-parallel-plan.md`), M1 — Security and data model (tasks 8–21), M2 — Admin configuration (tasks 22–44), M3 — Bug features (tasks 45–63), M4 — Search, lists and reports (tasks 64–82), M5 — Mail (tasks 83–94), M6 — API contracts (tasks 95–107) (+2 more)

### Community 119 - "M2 — Admin configuration"
Cohesion: 0.29
Nodes (7): M2 — Admin configuration, Wave 10 (depends on 33–39), Wave 11 (depends on 40, 41), Wave 12 (depends on 42, 43), Wave 7 (depends on 21; uses task 6), Wave 8 (depends on 22–29), Wave 9 (depends on 30–32)

### Community 120 - "ValidationError"
Cohesion: 0.09
Nodes (35): ValidationError, assertAttachmentSize(), addCustomFieldOption(), afterValue(), assertField(), assertProductsExist(), assertVisibilityControl(), beforeValue() (+27 more)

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
Cohesion: 0.14
Nodes (16): planParameters(), writeParameters(), invalidateParameterCache(), loadParamsTransform(), MULTI_CHOICES, PARAM_NAMES, PARAM_PANELS, PARAM_REGISTRY (+8 more)

### Community 125 - "Typezilla"
Cohesion: 0.22
Nodes (3): Bugzilla 5 Importer, Custom Fields, Typezilla

### Community 126 - "M6 — API contracts"
Cohesion: 0.29
Nodes (7): M6 — API contracts, Wave 28 (depends on 94; extends task 2), Wave 29 (depends on 95–99), Wave 30 (depends on 100), Wave 31 (depends on 102, 103), Wave 32 (depends on 104, 105), Wave 33 (depends on 101, 106)

### Community 127 - "M9 Implementation Brief — Web UI"
Cohesion: 0.22
Nodes (8): Conventions, Environment variables for apps/web, M9 Implementation Brief — Web UI, New packages in apps/web, Next.js app setup in `apps/web/`, Playwright e2e tests (`apps/web/e2e/`), Playwright setup notes, Scope

### Community 128 - "openapi.test-int.ts"
Cohesion: 0.33
Nodes (4): @apidevtools/swagger-parser@^13.1.0, collectEnumValues(), EXPECTED, @apidevtools/swagger-parser

### Community 129 - "whineParity.test-int.ts"
Cohesion: 0.07
Nodes (31): TestUser, changeEmail(), failLogins(), login(), loginAsAdmin(), mailTo(), post(), T0 (+23 more)

### Community 130 - "Typezilla Parallel Plan — Full Bugzilla Parity (pv2)"
Cohesion: 0.50
Nodes (3): Context for the executing session, Execution notes for the orchestrating session, Typezilla Parallel Plan — Full Bugzilla Parity (pv2)

### Community 131 - "FlagType"
Cohesion: 0.19
Nodes (13): FlagType, Component, Named, Bug, Assessment progress, Bugzilla 5.2 Parity Matrix — Index, Fragment summary, Owning milestone/task explanation (+5 more)

### Community 132 - "xmlrpcHarness.ts"
Cohesion: 0.15
Nodes (20): FIXTURES_DIR, SEEDS, seedUser(), decodeEntities(), decodeValue(), decodeXmlRpcResponse(), encodeValue(), encodeXmlRpcCall() (+12 more)

### Community 133 - "process.ts"
Cohesion: 0.10
Nodes (22): applyCcs(), bugIdFromField(), CommittedEmailIn, EmailActor, EmailInResult, KNOWN_FIELDS, parsePrivateFlag(), processEmailMessage() (+14 more)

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

### Community 139 - "csv.properties.test.ts"
Cohesion: 0.23
Nodes (6): bugsToCSV(), cell(), RFC-4180, cell, RFC-4180, RFC-4180

### Community 140 - "voteSearch.test-int.ts"
Cohesion: 0.36
Nodes (5): authed(), marker(), setup(), setVotes(), votesSum()

### Community 141 - "bugVisibilityOverrides.test.ts"
Cohesion: 0.40
Nodes (3): Ctx, ctx(), reporterAndCc()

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

### Community 148 - "refiner.md"
Cohesion: 0.33
Nodes (5): Files Changed, Measurements, Notes, Refactored, Test Results

### Community 149 - "Typezilla Parallel Plan — Full Bugzilla 5.2 Parity (pv3)"
Cohesion: 0.13
Nodes (14): M0 — Specification and harnesses, M4 — Search, lists and reports, M8 — Final checks, Risks and mitigations, Rules for every subagent prompt, Scope and acceptance criteria, Typezilla Parallel Plan — Full Bugzilla 5.2 Parity (pv3), Wave 19 (depends on 63) (+6 more)

### Community 150 - "jsonrpc.contract.test-int.ts"
Cohesion: 0.29
Nodes (6): FIXTURES_DIR, JsonRpcCase, SeedContext, SEEDS, seedUser(), withLoginToken()

### Community 152 - "scripts"
Cohesion: 0.40
Nodes (5): scripts, dev, import, seed, test:integration

### Community 153 - "adminUsers.test.ts"
Cohesion: 0.25
Nodes (6): ADMIN, adminSession, db, inject(), plebSession, USER

### Community 154 - "seedUsers.ts"
Cohesion: 0.38
Nodes (4): SEED_PASSWORD, startMysqlOnce(), API_PORT, globalSetup()

### Community 155 - "Importer fidelity harness (M0 task 3)"
Cohesion: 0.40
Nodes (4): Current state: reference-generated dump, Importer fidelity harness (M0 task 3), Regenerating the reference dump, Running

### Community 158 - "pv2-018 Task 8 — Extension / REST compatibility recon"
Cohesion: 0.13
Nodes (14): 1.2 `/rest/*` in `apps/server/src/routes/products.ts`, 1.3 Non-`/rest` in `apps/server/src/routes/auth.ts`, 1. Current HTTP surface (authoritative line numbers), 2.2 List envelope — `{data,total,limit,offset}` vs `{bugs:[...]}`, 2.3 Field naming — camelCase vs Bugzilla snake_case, 2.4 Auth — `ApiKey` header vs Bugzilla token/key params, 2.5 Login — `/rest/login` does not exist, 2. Cross-cutting shape deltas (the expensive ones) (+6 more)

### Community 160 - "scheduler.ts"
Cohesion: 0.10
Nodes (31): Session, buildWhineMail(), BuildWhineMailInput, MAIL_ROW_CAP, WhineRow, WhineSection, claimTick(), deliveryRecipients() (+23 more)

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
Cohesion: 0.09
Nodes (32): clausesToConditions(), clauseToConditions(), clauseToGroups(), DATE_FIELDS, defaultWords(), EXEC_FIELD_MAP, EXECUTABLE_FIELDS, expandOrTerms() (+24 more)

### Community 166 - "shared/tsconfig.json"
Cohesion: 0.50
Nodes (3): extends, include, ../../tsconfig.base.json

### Community 176 - "customFieldRoutes.test-int.ts"
Cohesion: 0.40
Nodes (4): authed(), mk(), mkSelect(), useValue()

### Community 178 - "ForbiddenError"
Cohesion: 0.07
Nodes (48): errorEnvelope(), HttpError, registerErrorEnvelope(), showsDebug(), toStatus(), editComment(), listComments(), replaceTagsInTx() (+40 more)

### Community 179 - "M3 — Bug features"
Cohesion: 0.29
Nodes (7): M3 — Bug features, Wave 13 (depends on 44), Wave 14 (depends on 45–52), Wave 15 (depends on 53), Wave 16 (depends on 56–59), Wave 17 (depends on 60), Wave 18 (depends on 54–62)

### Community 182 - "bugVisibility.test.ts"
Cohesion: 0.24
Nodes (5): BugVisibilityContext, CONTROL_VALUES, distinctIds(), groupsAndOutsideUser(), userIdOutsideGroups()

### Community 183 - "M5 — Mail"
Cohesion: 0.33
Nodes (6): M5 — Mail, Wave 23 (depends on 82), Wave 24 (depends on 83–87), Wave 25 (depends on 88), Wave 26 (depends on 89), Wave 27 (depends on 90–93)

### Community 184 - "zod"
Cohesion: 0.09
Nodes (20): attachmentMetaSchema, idParams, updatePatchSchema, requestQueueQuery, requestRoutes(), id, parseChart(), timeReportQuery (+12 more)

### Community 185 - "bugGroupsDerivedRead.test-int.ts"
Cohesion: 0.60
Nodes (3): assignBugToGroup(), createBugGroupRow(), restrictedPairFixture()

### Community 186 - "NOTIFICATION_EVENTS"
Cohesion: 0.50
Nodes (3): NOTIFICATION_EVENTS, NotificationEvent, notificationEventSchema

### Community 187 - "M7 — Importer and XML completeness"
Cohesion: 0.50
Nodes (4): M7 — Importer and XML completeness, Wave 34 (depends on 107), Wave 35 (depends on 108, 109), Wave 36 (depends on 110, 111)

### Community 188 - "impersonation.test.ts"
Cohesion: 0.25
Nodes (6): ADMIN, adminSession, db, impersonationSession, inject(), TARGET

### Community 192 - "migration31-auth-provider.test-int.ts"
Cohesion: 0.40
Nodes (5): dirs(), migrateAll(), MIGRATIONS_DIR, SCHEMA_FILE, SCRATCH_DB

### Community 193 - "pv2-018 Task 23 — Bugzilla REST v1 compatibility layer"
Cohesion: 0.22
Nodes (8): productRoutes(), 1. Auth (Bugzilla credential forms), 2. login / logout / valid_login, 3. Bug routes and response shapes, 4. cc / votes adapters, product / user / field, 5. Intentional deviations (documented, not chased), 6. Test/verification record, pv2-018 Task 23 — Bugzilla REST v1 compatibility layer

### Community 194 - "infra/params.ts"
Cohesion: 0.40
Nodes (5): INFRA_PARAMS, InfraParams, loadInfraParams(), perRequest, readInfraParams()

### Community 195 - "tree/page.tsx"
Cohesion: 0.47
Nodes (5): BugTreePage(), DependencyTree, TreeBranch(), TreeNode, TreeControls()

### Community 199 - "M1 — Security and data model"
Cohesion: 0.28
Nodes (8): M1 — Security and data model, Wave 2 (depends on 3, 5, 7), Wave 3 (depends on 8–13), Wave 4 (depends on 14, 15), Wave 5 (depends on 17), Wave 6 (depends on 16–20), canSeeBug(), isMemberOf()

## Knowledge Gaps
- **62 isolated node(s):** `RFC-2865`, `RFC-6238`, `../../tsconfig.base.json`, `RFC-2822`, `RFC-822` (+57 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 1822 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **24 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `prisma` connect `systemParameterRepository.ts` to `bugService.ts`, `rpc/xmlrpc.ts`, `bugRepository.ts`, `whineParity.test-int.ts`, `xmlrpcHarness.ts`, `process.ts`, `ref_vitest`, `createTaxonomy`, `mfaPolicy.test-int.ts`, `NotFoundError`, `context.ts`, `voteSearch.test-int.ts`, `ValidationError`, `timeTracking.test-int.ts`, `ReportBuilder`, `paramAuth.ts`, `repairs.ts`, `jsonrpc.contract.test-int.ts`, `rest.ts`, `createUser`, `seedUsers.ts`, `importWriters.ts`, `whineParity.test-int.ts`, `buglistTimeSummary.test-int.ts`, `scheduler.ts`, `mfaLockEnforcement.test-int.ts`, `recoveryCounter.test-int.ts`, `seeAlsoUpdate.test-int.ts`, `importRun.ts`, `mfaRepository.ts`, `NotFoundError`, `ldapClient.ts`, `seriesRepository.ts`, `timeTrackingRepository.ts`, `compatResources.ts`, `routes/auth.ts`, `customFieldRoutes.test-int.ts`, `resolveUser`, `ForbiddenError`, `services.test-int.ts`, `extensions/registry.ts`, `importPrerequisites.test-int.ts`, `bugGroupsDerivedRead.test-int.ts`, `mailQueueRetention.test-int.ts`, `dataDriven.ts`, `infra/params.ts`, `siteParams.ts`, `requireAdmin`, `bugmail.ts`, `mfaPersistence.test-int.ts`, `run.ts`, `buglistFormats.ts`, `requireAuth`, `usersAdmin.ts`, `emailPreferenceRepository.ts`, `parse.ts`, `createGroupRow`, `buglistPreferencesRepository.ts`, `fixtures.ts`, `fidelity.test-int.ts`, `UnauthorizedError`, `buglistLongFormat.ts`, `userPreferenceRepository.ts`, `authSecurityHardening.test-int.ts`, `depTree.test-int.ts`, `emailIn.test-int.ts`, `helpers/db.ts`, `ValidationError`?**
  _High betweenness centrality (0.089) - this node is a cross-community bridge._
- **What connects `RFC-2865`, `RFC-6238`, `../../tsconfig.base.json` to the rest of the system?**
  _62 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `bugService.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.06194483403459561 - nodes in this community are weakly interconnected._
- **Why does `ValidationError` connect `ValidationError` to `bugService.ts`, `rpc/xmlrpc.ts`, `bugRepository.ts`, `ref_vitest`, `process.ts`, `createTaxonomy`, `systemParameterRepository.ts`, `NotFoundError`, `ValidationError`, `paramAuth.ts`, `repairs.ts`, `rest.ts`, `createUser`, `mfaRepository.ts`, `NotFoundError`, `ldapClient.ts`, `seriesRepository.ts`, `timeTrackingRepository.ts`, `compatResources.ts`, `routes/auth.ts`, `ForbiddenError`, `resolveUser`, `zod`, `dataDriven.ts`, `pv2-018 Task 23 — Bugzilla REST v1 compatibility layer`, `requireAdmin`, `bugmail.ts`, `buglistFormats.ts`, `requireAuth`, `usersAdmin.ts`, `emailPreferenceRepository.ts`, `parse.ts`, `createGroupRow`, `rpc/jsonrpc.ts`, `buglistPreferencesRepository.ts`, `fixtures.ts`, `UnauthorizedError`, `buglistLongFormat.ts`, `userPreferenceRepository.ts`, `depTree.test-int.ts`?**
  _High betweenness centrality (0.042) - this node is a cross-community bridge._
- **Should `rpc/xmlrpc.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.09513742071881606 - nodes in this community are weakly interconnected._
- **Why does `zod` connect `zod` to `NotFoundError`, `xml.ts`, `bugs/[id]/page.tsx`, `shared/package.json`, `repairs.ts`, `rest.ts`, `flagTypes.ts`, `product.ts`, `attachmentTools.ts`, `mfaRepository.ts`, `ldapClient.ts`, `schemas/bug.ts`, `seriesRepository.ts`, `compatResources.ts`, `routes/auth.ts`, `resolveUser`, `ForbiddenError`, `NOTIFICATION_EVENTS`, `seeAlso/index.ts`, `schemas/customFields.ts`, `dataDriven.ts`, `schemas/auth.ts`, `requireAdmin`, `t.ts`, `buglistFormats.ts`, `requireAuth`, `usersAdmin.ts`, `buglistPreferencesRepository.ts`, `UnauthorizedError`, `buglistLongFormat.ts`, `userPreferenceRepository.ts`, `authSecurityHardening.test-int.ts`, `booleanChart.ts`, `ValidationError`?**
  _High betweenness centrality (0.033) - this node is a cross-community bridge._
- **Should `bugRepository.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.04788732394366197 - nodes in this community are weakly interconnected._