# Graph Report - typezilla  (2026-11-27)

## Corpus Check
- 810 files · ~547,556 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 12 file(s) not represented in the graph (top: (none) 6, .example 2, .toml 1)

## Summary
- 4619 nodes · 13727 edges · 186 communities (170 shown, 16 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 313 edges (avg confidence: 0.9)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `28bdd226`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- compat.ts
- customFieldRepository.ts
- releaseCheck.ts
- import/cli.ts
- ref_vitest
- createUser
- pv2-018 Task 8 — Extension / REST compatibility recon
- firstParam
- actions.ts
- ref_vitest
- NotFoundError
- ForbiddenError
- e2e/helpers.ts
- bugUserLastVisitRepository.ts
- xml.ts
- bugRepository.ts
- tabularReport.ts
- attachmentTools.ts
- flags.ts
- ReportBuilder
- shared/package.json
- paramAuth.ts
- repairs.ts
- bugs.ts
- rest.ts
- createUser
- importWriters.ts
- writers/customFields.ts
- commentRepository.ts
- workflow.ts
- whineParity.test-int.ts
- src/index.ts
- customFieldSearch.test-int.ts
- mysql
- buglistPreferencesRepository.ts
- dependencyRepository.ts
- importRun.ts
- attachmentTools.ts
- server/package.json
- mfaRepository.ts
- 2026-11-20 — M0 Wave 1
- MysqlSourceReader
- ldap.ts
- bugs/[id]/page.tsx
- seriesRepository.ts
- writers/taxonomy.ts
- workflow/index.ts
- api.ts
- routes/auth.ts
- extensions/registry.ts
- seeAlsoRepository.ts
- services.test-int.ts
- i18n.ts
- seeAlso/index.ts
- bz52.web
- Typezilla Rebuild Plan
- transform/groups.ts
- search/page.tsx
- exports
- src/db.ts
- pagination.ts
- mfaPolicy.test-int.ts
- schemas/customFields.ts
- requireAuth
- recoveryCounter.test-int.ts
- m1Attachments.test.ts
- Bugzilla 5.2 Parameter Inventory (Reference Only)
- bugTokens.ts
- schemas/auth.ts
- setSystemParameter
- csv.properties.test.ts
- package.json
- bugmail.ts
- product.ts
- cadence.ts
- steps
- escape.ts
- siteParams.ts
- run.ts
- buglistFormats.ts
- m5.ts
- Typezilla Status
- mfa.test-int.ts
- bugmailParityPreferences.test.ts
- routes/xmlExport.ts
- booleanChartCustomFields.test.ts
- parse.ts
- canSeeBug
- workflowRepository.ts
- accountRecovery.test-int.ts
- M6 Search and Bug Lists Brief
- mfaLockEnforcement.test-int.ts
- resolveRecipients
- permissions/index.ts
- writers/m4.ts
- Bugzilla 5.2 WebService Method Inventory (M0 task 1c)
- pv3 M4 — search, lists, reports, charts, requests, user pages
- features/buglistTimeSummary.ts
- scheduler.ts
- M2 Importer Implementation Brief
- fidelity.test-int.ts
- UnauthorizedError
- bugmailDigest.test.ts
- ProductGroupControlRecord
- bugs/page.tsx
- userPreferenceRepository.ts
- bugmailTimeRedaction.test.ts
- flagTypeAdmin.test-int.ts
- bugmailVisibility.test.ts
- reports/page.tsx
- compilerOptions
- privateOnlyBugmail.test.ts
- search/columns.ts
- booleanChart.ts
- buglistLong.ts
- startMysqlOnceForWorker
- attachmentSecurity.test-int.ts
- nav/registry.ts
- M1–M8 task index (from `docs/plans/pv3-019-parallel-plan.md`)
- server/package.json
- M9 Implementation Brief — Web UI
- compilerOptions
- pv2-018 Task 23 — Bugzilla REST v1 compatibility layer
- bugzilla-5.2-matrix.md
- systemParameterRepository.ts
- Typezilla
- M6 — API contracts
- features/index.ts
- M2 — Admin configuration
- bugGroupVisibilityHardening.test-int.ts
- buildCustomFieldsSchema.test.ts
- FlagType
- compose.test.ts
- mailQueueRetention.ts
- chartData.ts
- importGuard.test.ts
- M5 — Mail
- Typezilla Status
- Custom Field EAV Storage
- subpathExports.test.ts
- flagRepository.ts
- infra/params.ts
- M0-M1 Implementation Plan
- install.sh
- notification.ts
- allowBuilds
- import/docs.test.ts
- API contract harness (Bugzilla 5.2 parity)
- whine/docs.test.ts
- Typezilla Parallel Plan — Full Bugzilla 5.2 Parity (pv3)
- server.ts
- Typezilla Parallel Plan — Full Bugzilla Parity (pv2)
- bugmailParityAlternatives.test.ts
- markdown.ts
- scripts
- Importer fidelity harness (M0 task 3)
- charts.test-int.ts
- Bugzilla 5.2 Parity Matrix — Index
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
- booleanChart.properties.test.ts
- search/report.ts
- booleanChartSchema
- attachmentRepository.ts
- M3 — Bug features
- fieldValues.ts
- openapi.test-int.ts
- infra/params.ts
- bugmailParityHeaders.test.ts
- enabled.test.ts

## God Nodes (most connected - your core abstractions)
1. `createUser()` - 235 edges
2. `prisma` - 235 edges
3. `createTaxonomy()` - 199 edges
4. `insertBug()` - 174 edges
5. `ValidationError` - 159 edges
6. `createGroupRow()` - 143 edges
7. `NotFoundError` - 139 edges
8. `buildApp()` - 134 edges
9. `addToGroup()` - 122 edges
10. `createApiKeyFor()` - 106 edges

## Surprising Connections (you probably didn't know these)
- `7. Open questions for the orchestrator / Task 23` --references--> `sendBugMail()`  [INFERRED]
  docs/plans/pv2-018-extension-compat-recon.md → apps/server/src/notifications/bugmail.ts
- `Wave 4 (depends on 3)` --references--> `LdapAuthProvider`  [INFERRED]
  docs/plans/pv2-018-parallel-plan.md → apps/server/src/auth/providers/ldap.ts
- `Remaining review follow-ups` --references--> `BugChildTable`  [INFERRED]
  docs/plans/pv3-019-execution.md → apps/server/src/sanity/queries.ts
- `Remaining review follow-ups` --references--> `BugIdColumn`  [INFERRED]
  docs/plans/pv3-019-execution.md → apps/server/src/sanity/queries.ts
- `Corrections made during orchestrator verification` --references--> `BugStatus`  [INFERRED]
  docs/plans/pv3-019-execution.md → packages/shared/src/workflow/index.ts

## Import Cycles
- 2-file cycle: `apps/server/src/repositories/bugRepository.ts -> apps/server/src/repositories/timeTrackingRepository.ts -> apps/server/src/repositories/bugRepository.ts`
- 2-file cycle: `packages/shared/src/permissions/bugVisibility.ts -> packages/shared/src/permissions/index.ts -> packages/shared/src/permissions/bugVisibility.ts`
- 3-file cycle: `apps/server/src/repositories/bugRepository.ts -> apps/server/src/repositories/timeTrackingRepository.ts -> apps/server/src/repositories/reportRepository.ts -> apps/server/src/repositories/bugRepository.ts`
- 3-file cycle: `apps/server/src/repositories/bugRepository.ts -> apps/server/src/repositories/timeTrackingRepository.ts -> apps/server/src/repositories/savedSearchRepository.ts -> apps/server/src/repositories/bugRepository.ts`
- 3-file cycle: `apps/server/src/notifications/bugmail.ts -> apps/server/src/repositories/timeTrackingRepository.ts -> apps/server/src/repositories/bugRepository.ts -> apps/server/src/notifications/bugmail.ts`
- 4-file cycle: `apps/server/src/notifications/bugmail.ts -> apps/server/src/repositories/timeTrackingRepository.ts -> apps/server/src/repositories/reportRepository.ts -> apps/server/src/repositories/bugRepository.ts -> apps/server/src/notifications/bugmail.ts`
- 4-file cycle: `apps/server/src/repositories/bugRepository.ts -> apps/server/src/repositories/timeTrackingRepository.ts -> apps/server/src/repositories/reportRepository.ts -> apps/server/src/repositories/savedSearchRepository.ts -> apps/server/src/repositories/bugRepository.ts`
- 4-file cycle: `apps/server/src/notifications/bugmail.ts -> apps/server/src/repositories/timeTrackingRepository.ts -> apps/server/src/repositories/savedSearchRepository.ts -> apps/server/src/repositories/bugRepository.ts -> apps/server/src/notifications/bugmail.ts`
- 5-file cycle: `apps/server/src/notifications/bugmail.ts -> apps/server/src/repositories/timeTrackingRepository.ts -> apps/server/src/repositories/reportRepository.ts -> apps/server/src/repositories/savedSearchRepository.ts -> apps/server/src/repositories/bugRepository.ts -> apps/server/src/notifications/bugmail.ts`

## Hyperedges (group relationships)
- **Post-v1 milestone sequence M1-M5** — docs_plans_pv1_011_post_v1_brief_m1_parity_fields, docs_plans_pv1_011_post_v1_brief_m2_importer, docs_plans_pv1_011_post_v1_brief_m3_custom_fields, docs_plans_pv1_011_post_v1_brief_m4_reports_whining, docs_plans_pv1_011_post_v1_brief_m5_voting [EXTRACTED 1.00]
- **v1 rebuild milestone briefs implementing the rebuild plan** — docs_plans_v1_001_typezilla_rebuild_rebuild_plan, docs_plans_v1_002_m0_m1_brief_m0_m1_brief, docs_plans_v1_003_m2_brief_identity_sessions, docs_plans_v1_004_m3_brief_permission_engine_brief, docs_plans_v1_005_m4_brief_bug_lifecycle_brief, docs_plans_v1_006_m5_brief_attachments_flags_brief, docs_plans_v1_007_m6_brief_search_brief, docs_plans_v1_008_m7_brief_notifications_brief, docs_plans_v1_009_m8_brief_rest_hardening_brief [EXTRACTED 1.00]
- **Whining feature stack: scheduler, at-most-once sends, user-facing docs** — readme_whining, docs_plans_pv1_014_m4_brief_whine_scheduler, docs_plans_pv1_014_m4_brief_at_most_once_sends [INFERRED 0.85]

## Communities (186 total, 16 thin omitted)

### Community 0 - "compat.ts"
Cohesion: 0.06
Nodes (64): ActorContext, currentActor(), currentRequestId(), runWithActor(), storage, ActivityChange, activityEntry(), activityValue() (+56 more)

### Community 1 - "customFieldRepository.ts"
Cohesion: 0.07
Nodes (45): updateBug(), addCustomFieldOption(), afterValue(), assertField(), assertProductsExist(), assertVisibilityControl(), beforeValue(), createCustomField() (+37 more)

### Community 2 - "releaseCheck.ts"
Cohesion: 0.29
Nodes (9): CacheConfig, cacheGet(), cacheKey(), cacheSet(), exchange(), pickServer(), fetchText(), lastAttempt (+1 more)

### Community 3 - "import/cli.ts"
Cohesion: 0.06
Nodes (31): CliDeps, defaultSource(), errorText(), issueLines(), Out, printReport(), runCli(), Source (+23 more)

### Community 4 - "ref_vitest"
Cohesion: 0.05
Nodes (47): buildApp(), firstHeader(), loggerConfig(), getAuthProvider(), normalize(), resolveClientIp(), createSessionFor(), loginAs() (+39 more)

### Community 5 - "createUser"
Cohesion: 0.03
Nodes (112): addToGroup(), createComponent(), createGroupRow(), createProduct(), createTaxonomy(), createUser(), insertBug(), setControl() (+104 more)

### Community 6 - "pv2-018 Task 8 — Extension / REST compatibility recon"
Cohesion: 0.11
Nodes (18): 1.2 `/rest/*` in `apps/server/src/routes/products.ts`, 1.3 Non-`/rest` in `apps/server/src/routes/auth.ts`, 1. Current HTTP surface (authoritative line numbers), 2.1 Error envelope — incompatible code space, 2.2 List envelope — `{data,total,limit,offset}` vs `{bugs:[...]}`, 2.3 Field naming — camelCase vs Bugzilla snake_case, 2.5 Login — `/rest/login` does not exist, 2. Cross-cutting shape deltas (the expensive ones) (+10 more)

### Community 7 - "firstParam"
Cohesion: 0.07
Nodes (81): ActivatePage(), Classification, ClassificationsPage(), CustomFieldsPage(), Named, FlagTypesPage(), Keyword, KeywordsPage() (+73 more)

### Community 8 - "actions.ts"
Cohesion: 0.06
Nodes (66): CommentData, inFlightPolicy, ProfilePage(), SETTING_LABEL_KEYS, UserPreference, GET(), addCommentAction(), addComponentWatchAction() (+58 more)

### Community 9 - "ref_vitest"
Cohesion: 0.04
Nodes (55): claimable(), clearSentMails(), createEnvTransport(), deliver(), flushMailQueue(), getSentMails(), getTransport(), isOn() (+47 more)

### Community 10 - "NotFoundError"
Cohesion: 0.05
Nodes (83): ConflictError, NotFoundError, mapAliasConflict(), createClassification(), deleteClassification(), listClassifications(), updateClassification(), assertComponent() (+75 more)

### Community 11 - "ForbiddenError"
Cohesion: 0.06
Nodes (73): resolveStatus(), ForbiddenError, ValidationError, assertGroupChangeAllowed(), assertMoveAllowed(), compileBugWhere(), listBugs(), CustomFieldView (+65 more)

### Community 12 - "e2e/helpers.ts"
Cohesion: 0.06
Nodes (32): getActivationToken(), ADMIN, API, loginAs(), PASSWORD, USER, bugIds, createdBugs (+24 more)

### Community 13 - "bugUserLastVisitRepository.ts"
Cohesion: 0.27
Nodes (15): assertInvolved(), BUG_SELECT, BugUserLastVisitRow, getLastVisit(), getLastVisits(), insiderEmails(), listLastVisits(), recordLastVisit() (+7 more)

### Community 14 - "xml.ts"
Cohesion: 0.09
Nodes (35): ATTACHMENT_CONTAINERS, ATTACHMENT_SCALARS, AttachmentRow, BUG_CONTAINERS, BUG_SCALARS, BugRow, buildTree(), CcRow (+27 more)

### Community 15 - "bugRepository.ts"
Cohesion: 0.03
Nodes (83): applyCcs(), bugIdFromField(), EmailActor, EmailInResult, KNOWN_FIELDS, parsePrivateFlag(), processEmailMessage(), resolveAssignee() (+75 more)

### Community 16 - "tabularReport.ts"
Cohesion: 0.12
Nodes (27): parseChart(), tabularQuery, tabularReportRoutes(), RFC-4180, aggregateRows(), chartHeight(), crc32(), CRC_TABLE (+19 more)

### Community 17 - "attachmentTools.ts"
Cohesion: 0.13
Nodes (27): CodedHttpError, resolveUser(), resolveApiKeyUser(), getSystemParameterValuesFresh(), AttachmentBaseConfig, AttachmentBaseRequest, buildAppBaseRedirect(), buildAttachmentBaseRedirect() (+19 more)

### Community 18 - "flags.ts"
Cohesion: 0.22
Nodes (12): FlagRow, FlagTargetRow, FlagTypeRow, mapFlag(), mapFlagType(), FlagsInput, FlagTargetsInput, writeFlags() (+4 more)

### Community 19 - "ReportBuilder"
Cohesion: 0.06
Nodes (25): EntityCounts, ImportReport, ImportWarning, ReportBuilder, harness(), loadParamsTransform(), loadValuesTransform(), loadValuesWriter() (+17 more)

### Community 20 - "shared/package.json"
Cohesion: 0.19
Nodes (12): dependencies, zod@^4.6.7, devDependencies, fast-check@^4.10.2, @types/node@^26.6.6, typescript@^5.9.3, name, private (+4 more)

### Community 21 - "paramAuth.ts"
Cohesion: 0.09
Nodes (29): applyRegistrationPolicy(), Complexity, COMPLEXITY_RULES, configuredComplexity(), loginPasswordNeedsChange(), parseRegexpParam(), AuthProvider, fastify (+21 more)

### Community 22 - "repairs.ts"
Cohesion: 0.14
Nodes (21): ascending(), bugIdsWhere(), runSanityChecks(), SanityProblem, BUG_CHILD_TABLES, BugChildTable, BugIdColumn, deleteOrphanedRows() (+13 more)

### Community 23 - "bugs.ts"
Cohesion: 0.08
Nodes (28): ACTIVITY_FIELD_NAMES, ActivityLookups, ActivityRow, EMAIL_FIELDS, mapActivity(), BugRow, attachIdFromExtraData(), CommentRow (+20 more)

### Community 24 - "rest.ts"
Cohesion: 0.04
Nodes (63): WatchError, addCc(), listCc(), removeCc(), withSeeAlso(), getPreferences(), setPreference(), assertVisibilityValue() (+55 more)

### Community 25 - "createUser"
Cohesion: 0.05
Nodes (25): FIXTURES_DIR, SeedContext, SEEDS, seedUser(), createApiKeyFor(), authed(), defaultPreferences, apiHeaders() (+17 more)

### Community 26 - "importWriters.ts"
Cohesion: 0.11
Nodes (29): bugBatch(), Ctx, fetchFixtureBlob(), FIXTURE_BLOBS, importAttachments(), importBugs(), importTaxonomy(), importThroughBugs() (+21 more)

### Community 27 - "writers/customFields.ts"
Cohesion: 0.09
Nodes (26): CustomFieldType, inferType(), isBoolean(), isDate(), mapFieldType(), MappedFieldType, MergedOption, mergeOptions() (+18 more)

### Community 28 - "commentRepository.ts"
Cohesion: 0.13
Nodes (21): listAttachments(), listAllBugs(), addComment(), editComment(), listComments(), shapeWorkTime(), inGroupParam(), getInsiderGroupId() (+13 more)

### Community 29 - "workflow.ts"
Cohesion: 0.05
Nodes (30): BugLookups, mapBug(), mapBugTime(), Condition, FIELDS, IGNORED, MappedSeeAlso, SeeAlsoRow (+22 more)

### Community 30 - "whineParity.test-int.ts"
Cohesion: 0.10
Nodes (20): addComponentWatch(), ComponentWatcherRef, ComponentWatchListRow, getComponentWatchers(), listComponentWatches(), removeComponentWatch(), Taxonomy, recipients() (+12 more)

### Community 31 - "src/index.ts"
Cohesion: 0.05
Nodes (43): CustomFieldInputs(), EDITABLE_RESOLUTIONS, EditBug, EditForm(), EditProductOption, BugTimes, TimeTrackingFields(), BugForm() (+35 more)

### Community 32 - "customFieldSearch.test-int.ts"
Cohesion: 0.06
Nodes (16): authed(), cleanupProductIds, authHeaders(), seedShapes(), authed(), cleanupProductIds, authed(), marker() (+8 more)

### Community 33 - "mysql"
Cohesion: 0.05
Nodes (37): context, dockerfile, mailpit, mysql, DATABASE_URL, HOST, MYSQL_DATABASE, MYSQL_PASSWORD (+29 more)

### Community 34 - "buglistPreferencesRepository.ts"
Cohesion: 0.18
Nodes (12): BuglistPreferences, BuglistPreferencesPatch, BuglistSortKey, decodeColumns(), decodeSort(), getBuglistPreferences(), updateBuglistPreferences(), buglistPreferencesRoutes() (+4 more)

### Community 35 - "dependencyRepository.ts"
Cohesion: 0.05
Nodes (49): buildDirectionTree(), deepestLevel(), DependencyTree, DependencyTreeNode, DependencyTreeOptions, expandNode(), getDependencyTree(), isOpen() (+41 more)

### Community 36 - "importRun.ts"
Cohesion: 0.06
Nodes (34): failingSource(), fakeSource(), FakeSourceOptions, fullColumns(), Row, SchemaColumn, fixtureSql(), FROZEN (+26 more)

### Community 37 - "attachmentTools.ts"
Cohesion: 0.09
Nodes (25): byteLength(), diffPostImages(), displayPath(), escapeHtml(), fileKey(), FileState, hunkHeader(), InterdiffOptions (+17 more)

### Community 38 - "server/package.json"
Cohesion: 0.08
Nodes (34): dependencies, bcrypt@^6.0.0, fastify@^5.12.7, @fastify/cookie@^11.1.3, @fastify/multipart@^10.1.5, @fastify/rate-limit@^11.2.1, @fastify/swagger@^9.9.2, @fastify/swagger-ui@^6.1.2 (+26 more)

### Community 39 - "mfaRepository.ts"
Cohesion: 0.12
Nodes (35): base32Decode(), base32Encode(), generateTotpSecret(), otpauthUrl(), totpAt(), RFC-6238, verifyTotp(), verifyTotpStep() (+27 more)

### Community 40 - "2026-11-20 — M0 Wave 1"
Cohesion: 0.10
Nodes (20): 2026-11-20 — M0 Wave 1, Corrections made during orchestrator verification, M1 execution and first gate, M2 implementation and working gate, M3 hardening wave and milestone gate (2026-11-25), M3 task 53 + 52 — schema slice and importer M3 (2026-11-22), Next work, Next work (+12 more)

### Community 41 - "MysqlSourceReader"
Cohesion: 0.10
Nodes (16): SourceCharset, isCfName(), OPTIONAL_SOURCE_COLUMNS, OPTIONAL_SOURCE_TABLES, SELECT_ALTERNATES, SOURCE_COLUMNS, SOURCE_KEYS, MysqlSourceReader (+8 more)

### Community 42 - "ldap.ts"
Cohesion: 0.06
Nodes (52): bind(), boundConnections, cacheKey(), Connection, encodeLength(), enumerated(), integer(), ldapMessage() (+44 more)

### Community 43 - "bugs/[id]/page.tsx"
Cohesion: 0.12
Nodes (18): Comment(), CommentBody(), Activity, BugPage(), CommentRow, Flag, ProductOption, isTimeMember() (+10 more)

### Community 44 - "seriesRepository.ts"
Cohesion: 0.05
Nodes (67): CollectResult, collectStats(), isRealCalendarDate(), lockName(), OLD_DATASETS, OPEN_DATASETS, RESOLVED_DATASETS, runCollection() (+59 more)

### Community 45 - "writers/taxonomy.ts"
Cohesion: 0.20
Nodes (10): mapControlValue(), diffVisibility(), GroupControlRow, mapGroupControl(), ClassificationRow, mapClassification(), Named, TaxonomyInput (+2 more)

### Community 46 - "workflow/index.ts"
Cohesion: 0.15
Nodes (11): Delegation outcomes, isReopen(), REOPEN_TARGETS, RESOLVED_STATUSES, TRANSITIONS, validateTransition(), ValidationResult, ALL (+3 more)

### Community 47 - "api.ts"
Cohesion: 0.10
Nodes (22): GET(), GET(), FORMATS, GET(), FORMATS, GET(), ImpersonationBanner(), metadata (+14 more)

### Community 48 - "routes/auth.ts"
Cohesion: 0.11
Nodes (31): sessionCookieSettings(), activateUser(), AUTH_PROVIDER_LOCAL, bcryptRounds(), confirmEmailChange(), createApiKey(), forgotPassword(), getDummyHash() (+23 more)

### Community 49 - "extensions/registry.ts"
Cohesion: 0.10
Nodes (17): bugAfterUpdate, BugAfterUpdateContext, bugBeforeUpdate, BugBeforeUpdateContext, HookHandler, hooks, HookUnregister, HookVetoError (+9 more)

### Community 50 - "seeAlsoRepository.ts"
Cohesion: 0.15
Nodes (33): recordActivity(), applyCreateParams(), createBug(), applyCreateDependencies(), wouldCreateCycle(), paramFlag(), paramInt(), paramText() (+25 more)

### Community 51 - "services.test-int.ts"
Cohesion: 0.09
Nodes (13): mysql-memory-server@^1.17.0, bootStandalone(), resolveWorkerId(), applyDurabilityTuning(), runPrisma(), SERVER_DIR, ENV_VARS, PARAMS (+5 more)

### Community 52 - "i18n.ts"
Cohesion: 0.13
Nodes (11): FeatureCatalog, loadFeatureCatalogs(), mergeFeatureCatalogs(), featureCatalogs, featureString(), fromAcceptLanguage(), resolveLocale(), here (+3 more)

### Community 53 - "seeAlso/index.ts"
Cohesion: 0.13
Nodes (22): dependencies, next@^16.4.6, react@^19.3.1, react-dom@^19.3.1, safeHref(), SeeAlso(), trackerOf(), addSeeAlsoAction() (+14 more)

### Community 54 - "bz52.web"
Cohesion: 0.09
Nodes (22): context, dockerfile, build, environment, image, tmpfs, volumes, build (+14 more)

### Community 55 - "Typezilla Rebuild Plan"
Cohesion: 0.09
Nodes (18): Permission Engine Design, Typezilla Rebuild Plan, Monorepo Layout, Test Strategy, Bug Workflow State Machine, M2 Identity and Sessions Brief, Permission Property Invariants, M3 Permission Engine Brief (+10 more)

### Community 56 - "transform/groups.ts"
Cohesion: 0.19
Nodes (13): CONTROL_VALUES, flattenGroups(), GroupGroupRow, GroupRow, mapGroup(), mapGroupName(), UserGroupRow, mapUser() (+5 more)

### Community 57 - "search/page.tsx"
Cohesion: 0.07
Nodes (21): config, SiblingPatch, ToolAttachment, ToolsResponse, BugTreePage(), DependencyTree, TreeBranch(), TreeNode (+13 more)

### Community 58 - "exports"
Cohesion: 0.15
Nodes (13): exports, ./charts/tabularReport, ./i18n, ./import/xml, ./params, ./patch, ./permissions, ./permissions/bugVisibility (+5 more)

### Community 59 - "src/db.ts"
Cohesion: 0.08
Nodes (16): adapter, CORE_GROUPS, ensureCoreGroups(), primary, prisma, runSeed(), SEED_PASSWORD, USER_PREFERENCE_CATALOG (+8 more)

### Community 60 - "pagination.ts"
Cohesion: 0.40
Nodes (4): MAX_PAGE_SIZE, paginated(), Pagination, paginationSchema

### Community 61 - "mfaPolicy.test-int.ts"
Cohesion: 0.23
Nodes (11): base32Decode(), codeFor(), createAdmin(), enrollAndActivate(), post(), put(), requireMfa(), STEP (+3 more)

### Community 62 - "schemas/customFields.ts"
Cohesion: 0.13
Nodes (15): CUSTOM_FIELD_TYPES, CustomFieldInput, customFieldInputSchema, customFieldNameSchema, CustomFieldOptionInput, customFieldOptionInputSchema, CustomFieldType, customFieldTypeSchema (+7 more)

### Community 63 - "requireAuth"
Cohesion: 0.08
Nodes (36): headerName(), headerValue(), resolveEnvUser(), USER_SELECT, fastify, FastifyRequest, requireAuth(), AUTH_PROVIDER_ENV (+28 more)

### Community 64 - "recoveryCounter.test-int.ts"
Cohesion: 0.24
Nodes (9): base32Decode(), codeFor(), enrollAndActivate(), passwordLoginForMfa(), post(), STEP, T0, totpAt() (+1 more)

### Community 65 - "m1Attachments.test.ts"
Cohesion: 0.14
Nodes (17): AttachmentRow, mapAttachment(), NamedQueryRow, AttachmentInput, writeAttachment(), lookupMap(), MapDb, recordMap() (+9 more)

### Community 66 - "Bugzilla 5.2 Parameter Inventory (Reference Only)"
Cohesion: 0.11
Nodes (19): Bugzilla 5.2 Parameter Inventory (Reference Only), Counts, Panel: Admin (`Bugzilla/Config/Admin.pm`, sortkey 200) — 4 parameters, Panel: Advanced (`Bugzilla/Config/Advanced.pm`, sortkey 1700) — 4 parameters, Panel: Attachment (`Bugzilla/Config/Attachment.pm`, sortkey 400) — 5 parameters, Panel: Auth (`Bugzilla/Config/Auth.pm`, sortkey 300) — 14 parameters, Panel: BugChange (`Bugzilla/Config/BugChange.pm`, sortkey 500) — 7 parameters, Panel: BugFields (`Bugzilla/Config/BugFields.pm`, sortkey 600) — 10 parameters (+11 more)

### Community 67 - "bugTokens.ts"
Cohesion: 0.08
Nodes (31): assertTokenSecretConfigured(), canonicalIds(), decode(), encode(), expiresAt(), issueMassToken(), issueUpdateToken(), resolveTokenSecret() (+23 more)

### Community 68 - "schemas/auth.ts"
Cohesion: 0.17
Nodes (13): activateSchema, createApiKeySchema, emailChangeSchema, forgotPasswordSchema, LoginInput, loginSchema, passwordPolicy(), RegisterInput (+5 more)

### Community 69 - "setSystemParameter"
Cohesion: 0.04
Nodes (29): setSystemParameter(), TestUser, auth(), bugList(), meta(), STANDARD_OPERATORS, configureBase(), apiHeaders() (+21 more)

### Community 70 - "csv.properties.test.ts"
Cohesion: 0.23
Nodes (6): bugsToCSV(), cell(), RFC-4180, cell, RFC-4180, RFC-4180

### Community 71 - "package.json"
Cohesion: 0.12
Nodes (17): devDependencies, typescript@^5.9.3, vitest@^5.0.5, typescript, vitest, name, packageManager, private (+9 more)

### Community 72 - "bugmail.ts"
Cohesion: 0.09
Nodes (31): runMailBeforeSendHooks(), BugChange, claimableDigest(), determineEvents(), DigestEntry, digestSchedulerEnabled(), escapeHtml(), EventType (+23 more)

### Community 73 - "product.ts"
Cohesion: 0.25
Nodes (8): createProductSchema, GROUP_CONTROLS, groupControlSchema, productGroupControlSchema, votePolicySchema, BugVoteCount, castVoteSchema, INT32_MAX

### Community 74 - "cadence.ts"
Cohesion: 0.27
Nodes (7): isDue(), isoDayOfWeek(), nextDueAfter(), slotOn(), WhineScheduleSpec, daily, load()

### Community 75 - "steps"
Cohesion: 0.09
Nodes (28): runs-on, steps, jobs, e2e, security, test, name, on (+20 more)

### Community 76 - "escape.ts"
Cohesion: 0.31
Nodes (9): icsLine(), icsText(), icsTimestamp(), RFC-5545, icalFeed(), IcalFeedInput, priority(), status() (+1 more)

### Community 77 - "siteParams.ts"
Cohesion: 0.21
Nodes (12): DISPLAY_PARAMS, escapeHtml(), fastify, FastifyRequest, isAdmin(), maskEmails(), pathOf(), PUBLIC_PREFIXES (+4 more)

### Community 78 - "run.ts"
Cohesion: 0.09
Nodes (34): PreflightError, DRY_RUN_TABLES, ImportStageError, runImport(), mapCommentTags(), mapFlagTarget(), mapGroupInheritance(), planParameters() (+26 more)

### Community 79 - "buglistFormats.ts"
Cohesion: 0.20
Nodes (15): baseUrlFor(), buglistFormatRoutes(), contentType(), Format, formatQuery, FORMATS, parseChart(), REQUIRED_COLUMNS (+7 more)

### Community 80 - "m5.ts"
Cohesion: 0.07
Nodes (27): ComponentWatchRow, EmailSettingRow, M5Rows, NamedqueryGroupMapRow, RUN_DAY_TO_ISO, runDayCadence(), runTimeHour(), UserGroupRow (+19 more)

### Community 81 - "Typezilla Status"
Cohesion: 0.17
Nodes (11): M1 Parity Fields and Audit Completeness, M2 Bugzilla 5 Importer, M4 Reports and Whining, M5 Voting, Post-v1 Implementation Plan, M4 Outcome Notes, M4 Reports and Whining Brief, M5 Review Follow-ups (+3 more)

### Community 82 - "mfa.test-int.ts"
Cohesion: 0.27
Nodes (9): base32Decode(), codeFor(), enrollAndActivate(), passwordLoginForMfa(), post(), STEP, T0, totpAt() (+1 more)

### Community 83 - "bugmailParityPreferences.test.ts"
Cohesion: 0.18
Nodes (7): events, EVT, getPreferencesForUsers, REL, roles, sendMail, state

### Community 84 - "routes/xmlExport.ts"
Cohesion: 0.23
Nodes (10): exportParams, xmlExportRoutes(), el(), escapeXml(), serializeBugExport(), XmlExportActivity, XmlExportAttachment, XmlExportBug (+2 more)

### Community 85 - "booleanChartCustomFields.test.ts"
Cohesion: 0.14
Nodes (12): booleanChartSchema, CHART_FIELDS, compileChart(), OPERATORS, one(), single(), one(), single() (+4 more)

### Community 86 - "parse.ts"
Cohesion: 0.18
Nodes (20): EmailCliDeps, Out, runEmailCli(), RFC-2822, collectParts(), decodeAttachmentBody(), decodeQuotedPrintable(), decodeText() (+12 more)

### Community 87 - "canSeeBug"
Cohesion: 0.24
Nodes (10): M1 — Security and data model, Wave 2 (depends on 3, 5, 7), Wave 3 (depends on 8–13), Wave 4 (depends on 14, 15), Wave 5 (depends on 17), Wave 6 (depends on 16–20), BugVisibilityContext, canSeeBug() (+2 more)

### Community 88 - "workflowRepository.ts"
Cohesion: 0.16
Nodes (16): assertNoStrandedBugs(), getWorkflowDefinition(), pairKey(), saveWorkflowDefinition(), WorkflowDb, DEFAULT_WORKFLOW, ParsedWorkflowDefinition, statusDefSchema (+8 more)

### Community 89 - "accountRecovery.test-int.ts"
Cohesion: 0.36
Nodes (7): changeEmail(), failLogins(), login(), loginAsAdmin(), mailTo(), post(), T0

### Community 90 - "M6 Search and Bug Lists Brief"
Cohesion: 0.15
Nodes (9): Whine Scheduler, Boolean Chart Query Builder, CSV Export Function, Quicksearch Parser, Saved Searches, M6 Search and Bug Lists Brief, CSV Export, Grouped-Count Reports (+1 more)

### Community 91 - "mfaLockEnforcement.test-int.ts"
Cohesion: 0.15
Nodes (12): base32Decode(), codeFor(), enrollAndActivate(), lockOutViaWrongTotp(), passwordLoginForMfa(), post(), STEP, T0 (+4 more)

### Community 92 - "resolveRecipients"
Cohesion: 0.12
Nodes (11): BugForRecipients, ComponentWatcher, RecipientOptions, resolveRecipients(), sendMail, state, bug, recipientsFor() (+3 more)

### Community 93 - "permissions/index.ts"
Cohesion: 0.16
Nodes (14): canConfirmBug(), canEditBug(), canEnterBug(), canSeeComment(), ControlFlag, Controls, GroupIds, hasFlag() (+6 more)

### Community 94 - "writers/m4.ts"
Cohesion: 0.21
Nodes (19): asUtcDate(), BugUserLastVisitRow, CategoryGroupMapRow, NamedqueryFooterLinkRow, NamedqueryGroupMapRow, ProfileSettingRow, SeriesDataRow, seriesDate() (+11 more)

### Community 95 - "Bugzilla 5.2 WebService Method Inventory (M0 task 1c)"
Cohesion: 0.15
Nodes (13): Bugzilla 5.2 WebService Method Inventory (M0 task 1c), Bugzilla::WebService::Bug, Bugzilla::WebService::BugUserLastVisit, Bugzilla::WebService::Bugzilla, Bugzilla::WebService::Classification, Bugzilla::WebService::Component, Bugzilla::WebService::FlagType, Bugzilla::WebService::Group (+5 more)

### Community 96 - "pv3 M4 — search, lists, reports, charts, requests, user pages"
Cohesion: 0.12
Nodes (16): Checklist, Decisions, M4 gate — PASS (2026-11-27), Progress log, pv3 M4 — search, lists, reports, charts, requests, user pages, Scope and reference, Slice order, Wave 1 — request queue (2026-11-25) (+8 more)

### Community 97 - "features/buglistTimeSummary.ts"
Cohesion: 0.39
Nodes (7): buglistTimeSummaryRoutes(), parseTimeSummaryChart(), timeSummaryQuery, buglistTimeSummaryHtml(), formatTime(), TimeSummaryBug, truncationNote()

### Community 99 - "M2 Importer Implementation Brief"
Cohesion: 0.18
Nodes (9): Bugzilla 5 Test Fixture, Golden Import Snapshot, ImportMap Id Mapping, Import Report, M2 Importer Implementation Brief, M2 Outcome Notes, Import Preflight Checks, Source Charset Modes (+1 more)

### Community 100 - "fidelity.test-int.ts"
Cohesion: 0.29
Nodes (4): SQL_PATH, statusMappings, targetRows(), targetTables()

### Community 101 - "UnauthorizedError"
Cohesion: 0.15
Nodes (18): INVALID_CREDENTIALS, isLocalAccount(), signInDirectoryAccount(), authenticateRadius(), loginInput, RadiusConfig, attribute(), hidePassword() (+10 more)

### Community 102 - "bugmailDigest.test.ts"
Cohesion: 0.22
Nodes (4): digestApi, getUserPreferenceMock, sendMail, state

### Community 103 - "ProductGroupControlRecord"
Cohesion: 0.28
Nodes (5): ProductGroupControlRecord, BugVisibilityContext, Ctx, ctx(), reporterAndCc()

### Community 104 - "bugs/page.tsx"
Cohesion: 0.17
Nodes (13): BugRow, MassChangeTable(), PRIORITIES, BugListPage(), BuglistPreferences, columnsParam(), resolveColumns(), resolveSort() (+5 more)

### Community 105 - "userPreferenceRepository.ts"
Cohesion: 0.12
Nodes (30): BUG_SELECT, listPersonalBugs(), listPersonalRequests(), listPersonalVotes(), Paged, PersonalBugRole, PersonalBugRow, PersonalRequestRole (+22 more)

### Community 107 - "flagTypeAdmin.test-int.ts"
Cohesion: 0.10
Nodes (11): createVersion(), apiUser(), BINARY, MailOptions, SERVER_DIR, RFC-2822, RFC-822, anyVersion() (+3 more)

### Community 109 - "reports/page.tsx"
Cohesion: 0.13
Nodes (16): GROUP_BY_FIELDS, Report, ReportGroup, ReportsPage(), SavedSearch, TabularPage, TabularTable, TimeReport (+8 more)

### Community 110 - "compilerOptions"
Cohesion: 0.18
Nodes (10): compilerOptions, allowJs, incremental, jsx, moduleResolution, plugins, exclude, extends (+2 more)

### Community 112 - "search/columns.ts"
Cohesion: 0.28
Nodes (6): COLUMNS, DEFAULT_BUGLIST_COLUMNS, DEFAULT_COLUMNS, SORTABLE_COLUMNS, sortColumnsQuerySchema, sortDirectionsQuerySchema

### Community 113 - "booleanChart.ts"
Cohesion: 0.12
Nodes (22): BooleanChartGroup, BugWhere, ChartField, compileCondition(), compileConditionLeaf(), compileCustomCondition(), Condition, conditionSchema (+14 more)

### Community 114 - "buglistLong.ts"
Cohesion: 0.39
Nodes (7): buglistLongHtml(), fieldRow(), LongBug, LongBugAttachment, LongBugComment, truncationNote(), htmlEscape()

### Community 115 - "startMysqlOnceForWorker"
Cohesion: 0.04
Nodes (70): FIXTURE_DIR, fixtureDbName(), loadBugzillaFixture(), bootWorkerDb(), defaultDeps, MySQLDB, schemaNameForWorker(), schemaNameFromUrl() (+62 more)

### Community 116 - "attachmentSecurity.test-int.ts"
Cohesion: 0.29
Nodes (5): hiddenBug(), insiderAndOutsider(), makeBug(), multipart(), upload()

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
Cohesion: 0.22
Nodes (8): Conventions, Environment variables for apps/web, M9 Implementation Brief — Web UI, New packages in apps/web, Next.js app setup in `apps/web/`, Playwright e2e tests (`apps/web/e2e/`), Playwright setup notes, Scope

### Community 121 - "compilerOptions"
Cohesion: 0.20
Nodes (9): compilerOptions, esModuleInterop, forceConsistentCasingInFileNames, module, moduleResolution, noEmit, skipLibCheck, strict (+1 more)

### Community 122 - "pv2-018 Task 23 — Bugzilla REST v1 compatibility layer"
Cohesion: 0.25
Nodes (7): 1. Auth (Bugzilla credential forms), 2. login / logout / valid_login, 3. Bug routes and response shapes, 4. cc / votes adapters, product / user / field, 5. Intentional deviations (documented, not chased), 6. Test/verification record, pv2-018 Task 23 — Bugzilla REST v1 compatibility layer

### Community 123 - "bugzilla-5.2-matrix.md"
Cohesion: 0.22
Nodes (4): Bugzilla 5.2 Reference Inventory — CGI Scripts, email_in.pl, and User Settings, Root CGI scripts and email_in.pl, Row counts, User setting definitions

### Community 124 - "systemParameterRepository.ts"
Cohesion: 0.12
Nodes (23): cachedValues, listSystemParameters(), esc(), isSecret(), MASKED_SECRET, nameParams, paramsFeatureRoutes(), putBody (+15 more)

### Community 125 - "Typezilla"
Cohesion: 0.22
Nodes (3): Bugzilla 5 Importer, Custom Fields, Typezilla

### Community 126 - "M6 — API contracts"
Cohesion: 0.29
Nodes (7): M6 — API contracts, Wave 28 (depends on 94; extends task 2), Wave 29 (depends on 95–99), Wave 30 (depends on 100), Wave 31 (depends on 102, 103), Wave 32 (depends on 104, 105), Wave 33 (depends on 101, 106)

### Community 127 - "features/index.ts"
Cohesion: 0.38
Nodes (4): FeatureRouteModule, featureRoutes(), loadFeatureRouteModules(), fixtureDir

### Community 128 - "M2 — Admin configuration"
Cohesion: 0.29
Nodes (7): M2 — Admin configuration, Wave 10 (depends on 33–39), Wave 11 (depends on 40, 41), Wave 12 (depends on 42, 43), Wave 7 (depends on 21; uses task 6), Wave 8 (depends on 22–29), Wave 9 (depends on 30–32)

### Community 129 - "bugGroupVisibilityHardening.test-int.ts"
Cohesion: 0.33
Nodes (3): login(), restrictedFixture(), setBugAccessFlags()

### Community 130 - "buildCustomFieldsSchema.test.ts"
Cohesion: 0.20
Nodes (10): buildCustomFieldsSchema(), isClear(), all, create(), due, flag, tags, team (+2 more)

### Community 131 - "FlagType"
Cohesion: 0.32
Nodes (8): FlagType, Component, Named, Bug, Fragment summary, Owning-task mapping (plan `docs/plans/pv3-019-parallel-plan.md`), Summary, Transport surface notes

### Community 132 - "compose.test.ts"
Cohesion: 0.53
Nodes (4): compose(), install(), read(), readme()

### Community 133 - "mailQueueRetention.ts"
Cohesion: 0.13
Nodes (19): cutoffFor(), parseRetentionDays(), pruneMailQueue(), prunePendingDigestEntries(), pruneWhineNagState(), retentionEnabled(), runRetention(), startRetentionScheduler() (+11 more)

### Community 134 - "chartData.ts"
Cohesion: 0.33
Nodes (5): ChartInput, ChartOutput, ChartPoint, epochDay(), isCollectionDue()

### Community 135 - "importGuard.test.ts"
Cohesion: 0.33
Nodes (5): findForbiddenImports(), IMPORT_DIR, specifiers(), tsFiles(), WORKFLOW_VALIDATORS

### Community 136 - "M5 — Mail"
Cohesion: 0.33
Nodes (6): M5 — Mail, Wave 23 (depends on 82), Wave 24 (depends on 83–87), Wave 25 (depends on 88), Wave 26 (depends on 89), Wave 27 (depends on 90–93)

### Community 137 - "Typezilla Status"
Cohesion: 0.29
Nodes (4): Ops 015 Harness and Hygiene, Phase 5 Cost Results, Parallel Integration Suite, Per-worker Database Schemas

### Community 138 - "Custom Field EAV Storage"
Cohesion: 0.29
Nodes (5): M3 Custom Fields, Runtime Zod Schema Builder, Custom Field EAV Storage, M3 Custom Fields Implementation Brief, M3 Outcome Notes

### Community 139 - "subpathExports.test.ts"
Cohesion: 0.48
Nodes (4): canCast(), exceedsBudget(), remainingBudget(), shouldAutoConfirm()

### Community 140 - "flagRepository.ts"
Cohesion: 0.17
Nodes (18): addFlagExclusion(), addFlagInclusion(), addTarget(), FlagTypePatch, removeFlagExclusion(), removeFlagInclusion(), removeTarget(), TargetList (+10 more)

### Community 141 - "infra/params.ts"
Cohesion: 0.40
Nodes (5): INFRA_PARAMS, InfraParams, loadInfraParams(), perRequest, readInfraParams()

### Community 142 - "M0-M1 Implementation Plan"
Cohesion: 0.29
Nodes (5): M0-M1 Implementation Brief, mysql-memory-server Integration Testing, BugActivity Audit Rows, M0-M1 Implementation Plan, truncateAll Per-test Reset

### Community 143 - "install.sh"
Cohesion: 0.52
Nodes (6): die(), info(), prompt(), install.sh script, success(), warn()

### Community 144 - "notification.ts"
Cohesion: 0.50
Nodes (3): NOTIFICATION_EVENTS, NotificationEvent, notificationEventSchema

### Community 145 - "allowBuilds"
Cohesion: 0.29
Nodes (6): allowBuilds, bcrypt, esbuild, prisma, @prisma/engines, packages

### Community 147 - "API contract harness (Bugzilla 5.2 parity)"
Cohesion: 0.33
Nodes (5): API contract harness (Bugzilla 5.2 parity), Fixtures, Layout, Recording fixtures from the live 5.2 reference, Running the replay (offline, deterministic)

### Community 148 - "whine/docs.test.ts"
Cohesion: 0.67
Nodes (3): around(), README, text()

### Community 149 - "Typezilla Parallel Plan — Full Bugzilla 5.2 Parity (pv3)"
Cohesion: 0.11
Nodes (18): M0 — Specification and harnesses, M4 — Search, lists and reports, M7 — Importer and XML completeness, M8 — Final checks, Risks and mitigations, Rules for every subagent prompt, Scope and acceptance criteria, Typezilla Parallel Plan — Full Bugzilla 5.2 Parity (pv3) (+10 more)

### Community 150 - "server.ts"
Cohesion: 0.16
Nodes (8): StartOptions, startMysqlOnce(), Running, flushMailQueue, Running, startRetentionScheduler, API_PORT, globalSetup()

### Community 151 - "Typezilla Parallel Plan — Full Bugzilla Parity (pv2)"
Cohesion: 0.50
Nodes (3): Context for the executing session, Execution notes for the orchestrating session, Typezilla Parallel Plan — Full Bugzilla Parity (pv2)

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
Nodes (29): base32Decode(), codeFor(), enrollAndActivate(), passwordLoginForMfa(), post(), STEP, T0, totpAt() (+21 more)

### Community 157 - "Bugzilla 5.2 Parity Matrix — Index"
Cohesion: 0.40
Nodes (5): Assessment progress, Bugzilla 5.2 Parity Matrix — Index, Owning milestone/task explanation, Scope definitions, Status of this index

### Community 159 - "chartData.test.ts"
Cohesion: 0.40
Nodes (3): ChartInput, ChartLogic, Point

### Community 160 - "scheduler.ts"
Cohesion: 0.10
Nodes (29): Session, getPreferencesForUsers(), legacyEventName(), buildWhineMail(), BuildWhineMailInput, MAIL_ROW_CAP, WhineRow, WhineSection (+21 more)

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

### Community 177 - "booleanChart.properties.test.ts"
Cohesion: 0.40
Nodes (4): chart, condition, field, operator

### Community 180 - "search/report.ts"
Cohesion: 0.29
Nodes (7): FieldDef, GROUP_BY_FIELDS, GROUPABLE_CUSTOM_TYPES, groupRows(), ReportGroup, validateGroupBy(), defs

### Community 182 - "booleanChartSchema"
Cohesion: 0.47
Nodes (5): clausesToConditions(), clauseToConditions(), clauseToGroups(), quickSearchToChart(), resolveOperator()

### Community 188 - "attachmentRepository.ts"
Cohesion: 0.09
Nodes (36): errorEnvelope(), HttpError, registerErrorEnvelope(), showsDebug(), toStatus(), assertAttachmentSize(), assertAttachmentVisible(), authorizeAttachmentEdit() (+28 more)

### Community 189 - "M3 — Bug features"
Cohesion: 0.29
Nodes (7): M3 — Bug features, Wave 13 (depends on 44), Wave 14 (depends on 45–52), Wave 15 (depends on 53), Wave 16 (depends on 56–59), Wave 17 (depends on 60), Wave 18 (depends on 54–62)

### Community 190 - "fieldValues.ts"
Cohesion: 0.38
Nodes (5): EDITABLE_FIELD_NAMES, EditableFieldName, editableFieldNameSchema, FieldValueInput, fieldValueInputSchema

### Community 192 - "openapi.test-int.ts"
Cohesion: 0.33
Nodes (4): @apidevtools/swagger-parser@^13.1.0, collectEnumValues(), EXPECTED, @apidevtools/swagger-parser

### Community 193 - "infra/params.ts"
Cohesion: 0.18
Nodes (11): getDatabaseUrl(), registerInfraEffects(), clients, closeShadowClients(), runWithShadow(), SHADOW_MODELS, shadowClientFor(), ShadowConfig (+3 more)

### Community 208 - "enabled.test.ts"
Cohesion: 0.50
Nodes (3): ENV_KEYS, load(), saved

## Knowledge Gaps
- **61 isolated node(s):** `RFC-5322`, `RFC-2865`, `RFC-2822`, `RFC-822`, `../../tsconfig.base.json` (+56 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 1716 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **16 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `prisma` connect `src/db.ts` to `compat.ts`, `customFieldRepository.ts`, `bugGroupVisibilityHardening.test-int.ts`, `import/cli.ts`, `ref_vitest`, `mailQueueRetention.ts`, `createUser`, `ref_vitest`, `NotFoundError`, `ForbiddenError`, `flagRepository.ts`, `infra/params.ts`, `bugUserLastVisitRepository.ts`, `bugRepository.ts`, `paramAuth.ts`, `repairs.ts`, `rest.ts`, `createUser`, `importWriters.ts`, `commentRepository.ts`, `charts.test-int.ts`, `whineParity.test-int.ts`, `scheduler.ts`, `customFieldSearch.test-int.ts`, `buglistPreferencesRepository.ts`, `dependencyRepository.ts`, `importRun.ts`, `mfaRepository.ts`, `ldap.ts`, `seriesRepository.ts`, `routes/auth.ts`, `seeAlsoUpdate.test-int.ts`, `seeAlsoRepository.ts`, `services.test-int.ts`, `extensions/registry.ts`, `attachmentRepository.ts`, `mfaPolicy.test-int.ts`, `requireAuth`, `recoveryCounter.test-int.ts`, `m1Attachments.test.ts`, `setSystemParameter`, `bugmail.ts`, `siteParams.ts`, `run.ts`, `buglistFormats.ts`, `mfa.test-int.ts`, `parse.ts`, `workflowRepository.ts`, `accountRecovery.test-int.ts`, `mfaLockEnforcement.test-int.ts`, `fidelity.test-int.ts`, `UnauthorizedError`, `userPreferenceRepository.ts`, `flagTypeAdmin.test-int.ts`, `startMysqlOnceForWorker`, `attachmentSecurity.test-int.ts`, `systemParameterRepository.ts`?**
  _High betweenness centrality (0.073) - this node is a cross-community bridge._
- **Are the 11 inferred relationships involving `insertBug()` (e.g. with `makeBug()` and `makeBug()`) actually correct?**
  _`insertBug()` has 11 INFERRED edges - model-reasoned connections that need verification._
- **What connects `RFC-5322`, `RFC-2865`, `RFC-2822` to the rest of the system?**
  _61 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `compat.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.06385964912280702 - nodes in this community are weakly interconnected._
- **Why does `canSeeBug()` connect `canSeeBug` to `bugVisibility.test.ts`, `ProductGroupControlRecord`, `run.ts`, `bugRepository.ts`, `Typezilla Parallel Plan — Full Bugzilla 5.2 Parity (pv3)`, `M1–M8 task index (from `docs/plans/pv3-019-parallel-plan.md`)`, `permissions/index.ts`?**
  _High betweenness centrality (0.043) - this node is a cross-community bridge._
- **Should `customFieldRepository.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.06896551724137931 - nodes in this community are weakly interconnected._
- **Why does `Typezilla Parallel Plan — Full Bugzilla 5.2 Parity (pv3)` connect `Typezilla Parallel Plan — Full Bugzilla 5.2 Parity (pv3)` to `M2 — Admin configuration`, `M5 — Mail`, `canSeeBug`, `M3 — Bug features`, `M6 — API contracts`?**
  _High betweenness centrality (0.036) - this node is a cross-community bridge._