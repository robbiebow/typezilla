# Graph Report - typezilla  (2026-12-05)

## Corpus Check
- 876 files · ~605,494 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 12 file(s) not represented in the graph (top: (none) 6, .example 2, .toml 1)

## Summary
- 4955 nodes · 14924 edges · 197 communities (176 shown, 21 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 341 edges (avg confidence: 0.9)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `0847e274`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- compatAdapters.ts
- rpc/xmlrpc.ts
- whineParity.test-int.ts
- writers/customFields.ts
- ref_vitest
- createTaxonomy
- ForbiddenError
- firstParam
- actions.ts
- ref_vitest
- ConflictError
- helpers/db.ts
- e2e/helpers.ts
- commentRepository.ts
- xml.ts
- services.test-int.ts
- tabularReport.ts
- src/index.ts
- biome.json
- ReportBuilder
- whineParity.test-int.ts
- MysqlSourceReader
- repairs.ts
- helpers/db.ts
- rest.ts
- bugs.ts
- importWriters.ts
- jsonrpc.contract.test-int.ts
- canSeeBug
- api.ts
- workflow.ts
- schemas/bug.ts
- bugService.ts
- mysql
- bugExportRepository.ts
- bugRepository.ts
- importRun.ts
- attachmentTools.ts
- dependencies
- mfaRepository.ts
- 2026-11-20 — M0 Wave 1
- seeAlso/index.ts
- ldapClient.ts
- attachmentTools.ts
- seriesRepository.ts
- src/index.ts
- getSystemParameterValues
- next
- routes/auth.ts
- extensions/registry.ts
- NotFoundError
- transform/groups.ts
- markdown.test.ts
- customFieldRepository.ts
- bz52.web
- Typezilla Rebuild Plan
- Tooling and CI Parity Gates
- requireAuth
- m1Attachments.test.ts
- ref_node_fs
- schemas/auth.ts
- usersAdmin.ts
- schemas/customFields.ts
- shadowDb.ts
- DtdXmlSourceReader
- permissions/index.ts
- Bugzilla 5.2 Parameter Inventory (Reference Only)
- buglistPreferencesRepository.ts
- rpc/jsonrpc.ts
- ldapClient.test.ts
- exports
- package.json
- bugmail.ts
- usersAdmin.ts
- t.ts
- steps
- resourceService.ts
- bugTokens.ts
- standardReportRepository.ts
- buglistFormats.ts
- ldap.ts
- Typezilla Status
- m5.ts
- emailPreferenceRepository.ts
- buglistLongFormat.ts
- compileChart
- parse.ts
- ImportMap
- createGroupRow
- recoveryCounter.test-int.ts
- M6 Search and Bug Lists Brief
- profile/page.tsx
- exports
- openapi.test-int.ts
- writers/m4.ts
- Bugzilla 5.2 WebService Method Inventory (M0 task 1c)
- Progress log
- foldEmail
- mailQueueRetention.test-int.ts
- M2 Importer Implementation Brief
- collectstats.ts
- ref_node_crypto
- seeAlsoRepository.ts
- workflowRepository.ts
- bugs/page.tsx
- userPreferenceRepository.ts
- buildCustomFieldsSchema.test.ts
- flagTypeAdmin.test-int.ts
- massChange.ts
- reports/page.tsx
- compilerOptions
- actorContext.ts
- infra/params.ts
- booleanChart.ts
- server/package.json
- startMysqlOnceForWorker
- server.ts
- compat.ts
- M1–M8 task index (from `docs/plans/pv3-019-parallel-plan.md`)
- retentionScheduler.test.ts
- Bugzilla 5.2 Parity Matrix — Index
- compilerOptions
- mfaPersistence.test-int.ts
- bugzilla-5.2-matrix.md
- params/registry.ts
- Typezilla
- bugmailDigest.test.ts
- importPrerequisites.test-int.ts
- email/page.tsx
- chartData.ts
- resourceService.ts
- FlagType
- accountRecovery.test-int.ts
- quickSearchToChart
- product.ts
- mfaPolicy.test-int.ts
- releaseCheck.ts
- Typezilla Status
- Custom Field EAV Storage
- dependencyRepository.ts
- createApiKeyFor
- bugmailParityPreferences.test.ts
- M0-M1 Implementation Plan
- install.sh
- fieldValues.ts
- allowBuilds
- voteSearch.test-int.ts
- API contract harness (Bugzilla 5.2 parity)
- server.ts
- Typezilla Parallel Plan — Full Bugzilla 5.2 Parity (pv3)
- authSecurityHardening.test-int.ts
- adminUsers.test.ts
- scripts
- bugmailParityAlternatives.test.ts
- whines.ts
- Importer fidelity harness (M0 task 3)
- createUser
- bugmailTimeRedaction.test.ts
- M2 — Admin configuration
- M3 — Bug features
- scheduler.ts
- server/tsconfig.json
- BugVote Model
- bugmailVisibility.test.ts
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
- Performance baseline — 100k bugs (pv3 M8 tasks 115/117)
- mfa.test-int.ts
- bugTemplates.ts
- retentionScheduler.test.ts
- M9 Implementation Brief — Web UI
- schemas/flag.ts
- bugVisibility.test.ts
- advancedRegression.test.ts
- cadence.ts
- permissionRepository.ts
- migration20-parity-fields.test-int.ts
- emailMatrixPrefs.test-int.ts
- impersonation.test.ts
- M4 — Search, lists and reports
- migration31-auth-provider.test-int.ts
- M7 — Importer and XML completeness
- NotFoundError
- next.config.ts

## God Nodes (most connected - your core abstractions)
1. `createUser()` - 250 edges
2. `prisma` - 249 edges
3. `createTaxonomy()` - 213 edges
4. `insertBug()` - 185 edges
5. `ValidationError` - 183 edges
6. `createGroupRow()` - 154 edges
7. `NotFoundError` - 151 edges
8. `buildApp()` - 143 edges
9. `addToGroup()` - 131 edges
10. `createApiKeyFor()` - 112 edges

## Surprising Connections (you probably didn't know these)
- `M3 task 53 + 52 — schema slice and importer M3 (2026-11-22)` --references--> `toApiBug()`  [INFERRED]
  docs/plans/pv3-019-execution.md → apps/server/src/repositories/bugRepository.ts
- `Results` --references--> `listBugs()`  [INFERRED]
  docs/perf-baseline.md → apps/server/src/repositories/bugRepository.ts
- `Wave 3 — bug list feeds (2026-11-25)` --references--> `listBugs()`  [INFERRED]
  docs/plans/pv3-020-m4.md → apps/server/src/repositories/bugRepository.ts
- `3. Bug routes and response shapes` --references--> `fromBugzillaBugInput()`  [INFERRED]
  docs/plans/pv2-018-task23-compat.md → apps/server/src/routes/compatAdapters.ts
- `Remaining review follow-ups` --references--> `BugChildTable`  [INFERRED]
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

## Communities (197 total, 21 thin omitted)

### Community 0 - "compatAdapters.ts"
Cohesion: 0.12
Nodes (31): applyFieldFilters(), applyFieldFiltersDeep(), BUG_FIELD_NAMES, BugNames, bugzillaFieldName(), camelToSnake(), formatLastChangeTime(), fromBugzillaBugInput() (+23 more)

### Community 1 - "rpc/xmlrpc.ts"
Cohesion: 0.11
Nodes (34): resolveApiKeyUser(), revokeApiKeyByValue(), xmlrpcRoutes(), ANONYMOUS, bugAddComment(), bugComments(), bugGet(), bugUpdate() (+26 more)

### Community 2 - "whineParity.test-int.ts"
Cohesion: 0.07
Nodes (44): applyCcs(), bugIdFromField(), CommittedEmailIn, EmailActor, EmailInResult, KNOWN_FIELDS, parsePrivateFlag(), processEmailMessage() (+36 more)

### Community 3 - "writers/customFields.ts"
Cohesion: 0.09
Nodes (27): CustomFieldType, inferType(), isBoolean(), isDate(), mapFieldType(), MappedFieldType, MergedOption, mergeOptions() (+19 more)

### Community 4 - "ref_vitest"
Cohesion: 0.05
Nodes (36): buildApp(), firstHeader(), loggerConfig(), normalize(), resolveClientIp(), createSessionFor(), loginAs(), configureBase() (+28 more)

### Community 5 - "createTaxonomy"
Cohesion: 0.04
Nodes (68): createProduct(), createTaxonomy(), insertBug(), authorOwnsAttachment(), editorAuthoredAttachmentOnOthersBug(), insertAttachment(), spies, makeBug() (+60 more)

### Community 6 - "ForbiddenError"
Cohesion: 0.10
Nodes (33): ForbiddenError, listAllBugs(), addMember(), assertNoInheritanceCycle(), createGroup(), grantMembership(), removeMember(), requireBless() (+25 more)

### Community 7 - "firstParam"
Cohesion: 0.07
Nodes (67): Classification, ClassificationsPage(), CustomFieldsPage(), Named, FlagTypesPage(), KeywordsPage(), ParamRow, ParamsPage() (+59 more)

### Community 8 - "actions.ts"
Cohesion: 0.11
Nodes (65): ActivatePage(), addCcAction(), addCommentAction(), addComponentWatchAction(), addDependencyAction(), addSeeAlsoAction(), adminCrud(), adoptSessionCookie() (+57 more)

### Community 9 - "ref_vitest"
Cohesion: 0.05
Nodes (58): adapter, primary, prisma, claimable(), clearSentMails(), createEnvTransport(), deliver(), flushMailQueue() (+50 more)

### Community 10 - "ConflictError"
Cohesion: 0.08
Nodes (55): createClassification(), deleteClassification(), listClassifications(), updateClassification(), assertComponent(), assertProduct(), componentInclude, ComponentInput (+47 more)

### Community 11 - "helpers/db.ts"
Cohesion: 0.11
Nodes (28): PreflightError, DRY_RUN_TABLES, ImportStageError, runImport(), mapCommentTags(), mapGroupInheritance(), planParameters(), MappedFieldValue (+20 more)

### Community 12 - "e2e/helpers.ts"
Cohesion: 0.06
Nodes (38): lockFree(), getActivationToken(), ADMIN, API, loginAs(), PASSWORD, USER, bugIds (+30 more)

### Community 13 - "commentRepository.ts"
Cohesion: 0.09
Nodes (34): BUGZILLA_REST_DOC, errorEnvelope(), HttpError, registerErrorEnvelope(), showsDebug(), toStatus(), applyCreateParams(), editComment() (+26 more)

### Community 14 - "xml.ts"
Cohesion: 0.06
Nodes (67): ATTACHMENT_CONTAINERS, ATTACHMENT_SCALARS, AttachmentRow, BUG_CONTAINERS, BUG_SCALARS, BugRow, BugzillaDtdAttachment, BugzillaDtdComment (+59 more)

### Community 15 - "services.test-int.ts"
Cohesion: 0.07
Nodes (19): CLIENTS_DIR, execFileAsync, runCli(), runProcess(), runPython(), seedBug(), configureDot(), link() (+11 more)

### Community 16 - "tabularReport.ts"
Cohesion: 0.12
Nodes (28): parseChart(), tabularQuery, tabularReportRoutes(), aggregateRows(), chartHeight(), crc32(), CRC_TABLE, csvEscape() (+20 more)

### Community 17 - "src/index.ts"
Cohesion: 0.07
Nodes (40): CustomFieldInputs(), Comment(), CommentBody(), CommentData, EDITABLE_RESOLUTIONS, EditBug, EditForm(), EditProductOption (+32 more)

### Community 18 - "biome.json"
Cohesion: 0.18
Nodes (17): FlagRow, FlagTargetRow, FlagTypeRow, mapFlag(), mapFlagTarget(), mapFlagType(), lookupMap(), recordMap() (+9 more)

### Community 19 - "ReportBuilder"
Cohesion: 0.06
Nodes (22): EntityCounts, ImportReport, ImportWarning, ReportBuilder, loadParamsWriter(), loadValuesTransform(), loadValuesWriter(), statusRows (+14 more)

### Community 20 - "whineParity.test-int.ts"
Cohesion: 0.04
Nodes (42): createSavedSearch(), assignBugToGroup(), createBugGroupRow(), restrictedPairFixture(), seedDueWhineOn(), authed(), cleanupProductIds, authed() (+34 more)

### Community 21 - "MysqlSourceReader"
Cohesion: 0.06
Nodes (28): SourceCharset, existing(), EXPECTED_CHARSET, ids(), PreflightIssue, PreflightResult, runPreflight(), COLUMN_ALTERNATES (+20 more)

### Community 22 - "repairs.ts"
Cohesion: 0.14
Nodes (21): ascending(), bugIdsWhere(), runSanityChecks(), SanityProblem, BUG_CHILD_TABLES, BugChildTable, BugIdColumn, deleteOrphanedRows() (+13 more)

### Community 23 - "helpers/db.ts"
Cohesion: 0.07
Nodes (30): mysql-memory-server@^1.17.0, SEED_PASSWORD, bootStandalone(), bootWorkerDb(), closeTruncateConnection(), createCachedConnect(), defaultDeps, MySQLDB (+22 more)

### Community 24 - "rest.ts"
Cohesion: 0.05
Nodes (63): WatchError, withSeeAlso(), listComponentWatches(), removeComponentWatch(), assertVisibilityValue(), BUG_COLUMN, createFieldValue(), deleteFieldValue() (+55 more)

### Community 25 - "bugs.ts"
Cohesion: 0.11
Nodes (31): AttachmentRow, CommentRow, findBug(), FlagRow, formatDateOnly(), isInsider(), loadBugExport(), toBuffer() (+23 more)

### Community 26 - "importWriters.ts"
Cohesion: 0.12
Nodes (29): bugBatch(), Ctx, fetchFixtureBlob(), FIXTURE_BLOBS, importAttachments(), importBugs(), importTaxonomy(), importThroughBugs() (+21 more)

### Community 27 - "jsonrpc.contract.test-int.ts"
Cohesion: 0.12
Nodes (20): FIXTURES_DIR, JsonRpcCase, SeedContext, SEEDS, seedUser(), withLoginToken(), ContractCase, ContractFixture (+12 more)

### Community 28 - "canSeeBug"
Cohesion: 0.33
Nodes (6): M1 — Security and data model, Wave 2 (depends on 3, 5, 7), Wave 3 (depends on 8–13), Wave 4 (depends on 14, 15), Wave 5 (depends on 17), Wave 6 (depends on 16–20)

### Community 29 - "api.ts"
Cohesion: 0.10
Nodes (22): GET(), GET(), FORMATS, GET(), FORMATS, GET(), ImpersonationBanner(), metadata (+14 more)

### Community 30 - "workflow.ts"
Cohesion: 0.07
Nodes (29): ACTIVITY_FIELD_NAMES, ActivityLookups, ActivityRow, EMAIL_FIELDS, mapActivity(), BugRow, attachIdFromExtraData(), CommentRow (+21 more)

### Community 31 - "schemas/bug.ts"
Cohesion: 0.13
Nodes (17): AttachmentPage(), SiblingPatch, ToolAttachment, ToolsResponse, BugRow, RunSavedSearchPage(), AdvancedSearchForm(), AdvancedSearchFormProps (+9 more)

### Community 32 - "bugService.ts"
Cohesion: 0.15
Nodes (33): getAttachment(), AttachmentUpload, compatRoutes(), toBugzillaAttachment(), wrapBugs(), wrapChanges(), wrapComments(), wrapCreate() (+25 more)

### Community 33 - "mysql"
Cohesion: 0.05
Nodes (37): context, dockerfile, mailpit, mysql, DATABASE_URL, HOST, MYSQL_DATABASE, MYSQL_PASSWORD (+29 more)

### Community 34 - "bugExportRepository.ts"
Cohesion: 0.06
Nodes (24): BugLookups, mapBug(), mapBugTime(), MappedSeeAlso, mapSeeAlso(), SeeAlsoRow, KNOWN_RESOLUTIONS, KNOWN_STATUSES (+16 more)

### Community 35 - "bugRepository.ts"
Cohesion: 0.04
Nodes (86): InvalidReferenceError, MidairCollisionError, WorkflowError, runBugAfterUpdateHooks(), sendBugMail(), applyBugUpdate(), assertChangeParams(), assertGroupChangeAllowed() (+78 more)

### Community 36 - "importRun.ts"
Cohesion: 0.06
Nodes (35): failingSource(), fakeSource(), FakeSourceOptions, fullColumns(), Row, SchemaColumn, fixtureSql(), FROZEN (+27 more)

### Community 37 - "attachmentTools.ts"
Cohesion: 0.09
Nodes (25): byteLength(), diffPostImages(), displayPath(), escapeHtml(), fileKey(), FileState, hunkHeader(), InterdiffOptions (+17 more)

### Community 38 - "dependencies"
Cohesion: 0.08
Nodes (33): dependencies, bcrypt@^6.0.0, fastify@^5.12.7, @fastify/cookie@^11.1.3, @fastify/multipart@^10.1.5, @fastify/rate-limit@^11.2.1, @fastify/swagger@^9.9.2, @fastify/swagger-ui@^6.1.2 (+25 more)

### Community 39 - "mfaRepository.ts"
Cohesion: 0.10
Nodes (41): isLocalAccount(), signInDirectoryAccount(), base32Decode(), base32Encode(), generateTotpSecret(), otpauthUrl(), totpAt(), RFC-6238 (+33 more)

### Community 40 - "2026-11-20 — M0 Wave 1"
Cohesion: 0.09
Nodes (22): 2026-11-20 — M0 Wave 1, M1 execution and first gate, M2 implementation and working gate, M3 task 53 + 52 — schema slice and importer M3 (2026-11-22), Next work, Next work, pv3 execution log, pv3 M4 gate — PASS (2026-11-27) (+14 more)

### Community 41 - "seeAlso/index.ts"
Cohesion: 0.26
Nodes (12): classifyTracker(), invalid(), isSeeAlsoUrl(), NormalizedSeeAlsoUrl, normalizeSeeAlsoUrl(), positiveInt(), seeAlsoMutationBodySchema, seeAlsoReplacementSchema (+4 more)

### Community 42 - "ldapClient.ts"
Cohesion: 0.08
Nodes (39): bind(), boundConnections, cacheKey(), Connection, encodeLength(), enumerated(), integer(), ldapMessage() (+31 more)

### Community 43 - "attachmentTools.ts"
Cohesion: 0.14
Nodes (25): CodedHttpError, resolveUser(), listAttachments(), AttachmentBaseConfig, AttachmentBaseRequest, buildAppBaseRedirect(), buildAttachmentBaseRedirect(), DEFAULT_PORTS (+17 more)

### Community 44 - "seriesRepository.ts"
Cohesion: 0.19
Nodes (27): canViewSeries(), categoryGroupRestrictions(), chartData(), createSeries(), deleteSeries(), getSeries(), isAdmin(), isSubscribed() (+19 more)

### Community 45 - "src/index.ts"
Cohesion: 0.08
Nodes (13): VERSION, createAttachmentSchema, EditCommentInput, ListCommentsQuery, listCommentsQuerySchema, addMemberSchema, createGroupSchema, canCast() (+5 more)

### Community 46 - "getSystemParameterValues"
Cohesion: 0.21
Nodes (12): DISPLAY_PARAMS, escapeHtml(), fastify, FastifyRequest, isAdmin(), maskEmails(), pathOf(), PUBLIC_PREFIXES (+4 more)

### Community 47 - "next"
Cohesion: 0.07
Nodes (16): config, BugTreePage(), DependencyTree, TreeBranch(), TreeNode, TreeControls(), GET(), EditBugSnapshot (+8 more)

### Community 48 - "routes/auth.ts"
Cohesion: 0.08
Nodes (52): applyRegistrationPolicy(), Complexity, COMPLEXITY_RULES, configuredComplexity(), loginPasswordNeedsChange(), parseRegexpParam(), sessionCookieSettings(), activateUser() (+44 more)

### Community 49 - "extensions/registry.ts"
Cohesion: 0.10
Nodes (17): bugAfterUpdate, BugAfterUpdateContext, bugBeforeUpdate, BugBeforeUpdateContext, HookHandler, hooks, HookUnregister, HookVetoError (+9 more)

### Community 50 - "NotFoundError"
Cohesion: 0.13
Nodes (24): buildDirectionTree(), deepestLevel(), DependencyTree, DependencyTreeNode, DependencyTreeOptions, expandNode(), getDependencyTree(), isOpen() (+16 more)

### Community 51 - "transform/groups.ts"
Cohesion: 0.12
Nodes (17): mapControlValue(), diffVisibility(), GroupControlRow, mapGroupControl(), ClassificationRow, mapClassification(), Named, TaxonomyInput (+9 more)

### Community 52 - "markdown.test.ts"
Cohesion: 0.31
Nodes (10): codeToken(), escapeHtml(), isBlockStart(), renderBlocks(), renderCommentMarkdown(), renderInline(), renderLinks(), stripDangerousMarkup() (+2 more)

### Community 53 - "customFieldRepository.ts"
Cohesion: 0.08
Nodes (44): ConflictError, listActivity(), addCustomFieldOption(), afterValue(), assertField(), assertProductsExist(), assertVisibilityControl(), beforeValue() (+36 more)

### Community 54 - "bz52.web"
Cohesion: 0.09
Nodes (22): context, dockerfile, build, environment, image, tmpfs, volumes, build (+14 more)

### Community 55 - "Typezilla Rebuild Plan"
Cohesion: 0.09
Nodes (18): Permission Engine Design, Typezilla Rebuild Plan, Monorepo Layout, Test Strategy, Bug Workflow State Machine, M2 Identity and Sessions Brief, Permission Property Invariants, M3 Permission Engine Brief (+10 more)

### Community 56 - "Tooling and CI Parity Gates"
Cohesion: 0.23
Nodes (11): CONTROL_VALUES, flattenGroups(), GroupGroupRow, GroupRow, mapGroup(), mapGroupName(), UserGroupRow, ProfileRow (+3 more)

### Community 57 - "requireAuth"
Cohesion: 0.07
Nodes (36): headerName(), headerValue(), resolveEnvUser(), USER_SELECT, fastify, FastifyRequest, requireAuth(), AUTH_PROVIDER_ENV (+28 more)

### Community 58 - "m1Attachments.test.ts"
Cohesion: 0.27
Nodes (15): assertInvolved(), BUG_SELECT, BugUserLastVisitRow, getLastVisit(), getLastVisits(), insiderEmails(), listLastVisits(), recordLastVisit() (+7 more)

### Community 59 - "ref_node_fs"
Cohesion: 0.04
Nodes (39): FeatureRouteModule, featureRoutes(), loadFeatureRouteModules(), fixtureDir, readme, FIXTURE_README, README, findForbiddenImports() (+31 more)

### Community 60 - "schemas/auth.ts"
Cohesion: 0.11
Nodes (18): CliDeps, defaultSource(), errorText(), issueLines(), legacyXml(), Out, printReport(), printWarnings() (+10 more)

### Community 61 - "usersAdmin.ts"
Cohesion: 0.11
Nodes (23): decodeEntities(), decodeValue(), decodeXmlRpcResponse(), encodeValue(), encodeXmlRpcCall(), escapeXml(), loadXmlRpcFixtures(), normalizeXmlRpcVolatile() (+15 more)

### Community 62 - "schemas/customFields.ts"
Cohesion: 0.10
Nodes (20): CUSTOM_FIELD_TYPES, CustomFieldInput, customFieldInputSchema, customFieldNameSchema, CustomFieldOptionInput, customFieldOptionInputSchema, CustomFieldType, customFieldTypeSchema (+12 more)

### Community 63 - "shadowDb.ts"
Cohesion: 0.14
Nodes (15): getDatabaseUrl(), registerInfraEffects(), INFRA_PARAMS, InfraParams, loadInfraParams(), perRequest, readInfraParams(), clients (+7 more)

### Community 64 - "DtdXmlSourceReader"
Cohesion: 0.13
Nodes (10): decimal2(), DtdWarning, DtdXmlSourceReader, Prisma, ResolvedAttachment, ResolvedBug, ResolvedComment, ResolvedFlag (+2 more)

### Community 65 - "permissions/index.ts"
Cohesion: 0.20
Nodes (10): buildCustomFieldsSchema(), isClear(), all, create(), due, flag, tags, team (+2 more)

### Community 66 - "Bugzilla 5.2 Parameter Inventory (Reference Only)"
Cohesion: 0.11
Nodes (19): Bugzilla 5.2 Parameter Inventory (Reference Only), Counts, Panel: Admin (`Bugzilla/Config/Admin.pm`, sortkey 200) — 4 parameters, Panel: Advanced (`Bugzilla/Config/Advanced.pm`, sortkey 1700) — 4 parameters, Panel: Attachment (`Bugzilla/Config/Attachment.pm`, sortkey 400) — 5 parameters, Panel: Auth (`Bugzilla/Config/Auth.pm`, sortkey 300) — 14 parameters, Panel: BugChange (`Bugzilla/Config/BugChange.pm`, sortkey 500) — 7 parameters, Panel: BugFields (`Bugzilla/Config/BugFields.pm`, sortkey 600) — 10 parameters (+11 more)

### Community 67 - "buglistPreferencesRepository.ts"
Cohesion: 0.15
Nodes (18): BuglistPreferences, BuglistPreferencesPatch, BuglistSortKey, decodeColumns(), decodeSort(), getBuglistPreferences(), updateBuglistPreferences(), buglistPreferencesRoutes() (+10 more)

### Community 68 - "rpc/jsonrpc.ts"
Cohesion: 0.18
Nodes (13): jsonrpcRoutes(), asParam(), Handler, handlers, idList(), JsonRpcError, JsonRpcRequest, JsonRpcResponse (+5 more)

### Community 69 - "ldapClient.test.ts"
Cohesion: 0.26
Nodes (10): base32Decode(), codeFor(), enrollAndActivate(), fourWrongTotp(), passwordLoginForMfa(), post(), STEP, T0 (+2 more)

### Community 70 - "exports"
Cohesion: 0.24
Nodes (9): base32Decode(), codeFor(), enrollAndActivate(), passwordLoginForMfa(), post(), STEP, T0, totpAt() (+1 more)

### Community 71 - "package.json"
Cohesion: 0.12
Nodes (18): devDependencies, typescript@^5.9.3, vitest@^5.0.5, typescript, vitest, name, packageManager, private (+10 more)

### Community 72 - "bugmail.ts"
Cohesion: 0.06
Nodes (31): runMailBeforeSendHooks(), BugChange, claimableDigest(), determineEvents(), DigestEntry, digestSchedulerEnabled(), escapeHtml(), EventType (+23 more)

### Community 73 - "usersAdmin.ts"
Cohesion: 0.18
Nodes (19): getSetting(), getSettingValue(), listSettings(), SELECT, setSettingDefault(), deleteUser(), present(), searchUsers() (+11 more)

### Community 74 - "t.ts"
Cohesion: 0.13
Nodes (13): here, Catalog, catalog, en, localeSchema, SUPPORTED_LOCALES, UserLocale, mailCatalog (+5 more)

### Community 75 - "steps"
Cohesion: 0.09
Nodes (28): runs-on, steps, jobs, e2e, security, test, name, on (+20 more)

### Community 76 - "resourceService.ts"
Cohesion: 0.19
Nodes (19): BugzillaWsError, toBugzillaField(), toBugzillaProduct(), wrapFields(), wrapUsers(), BUGZILLA_VERSION, getProduct(), getUser() (+11 more)

### Community 77 - "bugTokens.ts"
Cohesion: 0.20
Nodes (18): assertTokenSecretConfigured(), canonicalIds(), decode(), encode(), expiresAt(), issueMassToken(), issueUpdateToken(), resolveTokenSecret() (+10 more)

### Community 78 - "standardReportRepository.ts"
Cohesion: 0.15
Nodes (17): DuplicateReport, duplicateReport(), DuplicateReportQuery, DuplicateRow, DuplicateSort, EXCEPT_RESOLUTIONS, FULLY_EXCLUDED_STATUSES, PARTLY_EXCLUDED_STATUSES (+9 more)

### Community 79 - "buglistFormats.ts"
Cohesion: 0.14
Nodes (24): baseUrlFor(), buglistFormatRoutes(), contentType(), Format, formatQuery, FORMATS, parseChart(), REQUIRED_COLUMNS (+16 more)

### Community 80 - "ldap.ts"
Cohesion: 0.09
Nodes (28): AuthProvider, fastify, FastifyInstance, getAuthProvider(), ldapEnvConfig(), parseRoleMap(), LDAP_PARAMS, ldapOverrides() (+20 more)

### Community 81 - "Typezilla Status"
Cohesion: 0.17
Nodes (11): M1 Parity Fields and Audit Completeness, M2 Bugzilla 5 Importer, M4 Reports and Whining, M5 Voting, Post-v1 Implementation Plan, M4 Outcome Notes, M4 Reports and Whining Brief, M5 Review Follow-ups (+3 more)

### Community 82 - "m5.ts"
Cohesion: 0.10
Nodes (22): Condition, convertSavedSearch(), FIELDS, IGNORED, NamedQueryRow, ComponentWatchRow, EmailSettingRow, M5Input (+14 more)

### Community 83 - "emailPreferenceRepository.ts"
Cohesion: 0.13
Nodes (23): assertMatrixCellKey(), getMatrixPreference(), getPreferences(), getPreferencesForUsers(), isGlobalEvent(), isMatrixEvent(), legacyEventName(), MATRIX_CELLS (+15 more)

### Community 84 - "buglistLongFormat.ts"
Cohesion: 0.17
Nodes (14): buglistLongFormatRoutes(), longFormatQuery, parseLongFormatChart(), buglistLongHtml(), fieldRow(), LongBug, LongBugAttachment, LongBugComment (+6 more)

### Community 85 - "compileChart"
Cohesion: 0.15
Nodes (11): CHART_FIELDS, compileChart(), one(), single(), chart, condition, field, operator (+3 more)

### Community 86 - "parse.ts"
Cohesion: 0.18
Nodes (20): EmailCliDeps, Out, runEmailCli(), RFC-2822, collectParts(), decodeAttachmentBody(), decodeQuotedPrintable(), decodeText() (+12 more)

### Community 88 - "createGroupRow"
Cohesion: 0.04
Nodes (48): addToGroup(), createGroupRow(), setControl(), authed(), file(), flipFixture(), groupRefusalFixture(), hiddenBug() (+40 more)

### Community 89 - "recoveryCounter.test-int.ts"
Cohesion: 0.24
Nodes (9): base32Decode(), codeFor(), enrollAndActivate(), passwordLoginForMfa(), post(), STEP, T0, totpAt() (+1 more)

### Community 90 - "M6 Search and Bug Lists Brief"
Cohesion: 0.15
Nodes (9): Whine Scheduler, Boolean Chart Query Builder, CSV Export Function, Quicksearch Parser, Saved Searches, M6 Search and Bug Lists Brief, CSV Export, Grouped-Count Reports (+1 more)

### Community 91 - "profile/page.tsx"
Cohesion: 0.19
Nodes (13): Viewer, GROUP_KEYS, groupKey(), isRequestGroup(), isRequestStatus(), listRequests(), RequestGroup, RequestQueue (+5 more)

### Community 92 - "exports"
Cohesion: 0.06
Nodes (32): dependencies, zod@^4.6.7, devDependencies, fast-check@^4.10.2, @types/node@^26.6.6, typescript@^5.9.3, exports, ./charts/tabularReport (+24 more)

### Community 93 - "openapi.test-int.ts"
Cohesion: 0.13
Nodes (13): devDependencies, @apidevtools/swagger-parser@^13.1.0, @types/bcrypt@^6.0.0, @types/nodemailer@^8.0.2, typescript@^5.9.3, vitest@^5.0.5, typescript, vitest (+5 more)

### Community 94 - "writers/m4.ts"
Cohesion: 0.24
Nodes (17): asUtcDate(), BugUserLastVisitRow, CategoryGroupMapRow, NamedqueryFooterLinkRow, NamedqueryGroupMapRow, ProfileSettingRow, SeriesDataRow, seriesDate() (+9 more)

### Community 95 - "Bugzilla 5.2 WebService Method Inventory (M0 task 1c)"
Cohesion: 0.15
Nodes (13): Bugzilla 5.2 WebService Method Inventory (M0 task 1c), Bugzilla::WebService::Bug, Bugzilla::WebService::BugUserLastVisit, Bugzilla::WebService::Bugzilla, Bugzilla::WebService::Classification, Bugzilla::WebService::Component, Bugzilla::WebService::FlagType, Bugzilla::WebService::Group (+5 more)

### Community 96 - "Progress log"
Cohesion: 0.12
Nodes (15): Checklist, M4 gate — PASS (2026-11-27), Progress log, pv3 M4 — search, lists, reports, charts, requests, user pages, Scope and reference, Slice order, Wave 1 — request queue (2026-11-25), Wave 2 — most-frequently-reported (2026-11-25) (+7 more)

### Community 97 - "foldEmail"
Cohesion: 0.15
Nodes (11): AttachmentRow, mapAttachment(), foldEmail(), mapUser(), AttachmentInput, writeAttachment(), harness(), lookups (+3 more)

### Community 98 - "mailQueueRetention.test-int.ts"
Cohesion: 0.27
Nodes (11): cutoffFor(), parseRetentionDays(), pruneMailQueue(), prunePendingDigestEntries(), pruneWhineNagState(), retentionEnabled(), runRetention(), startRetentionScheduler() (+3 more)

### Community 99 - "M2 Importer Implementation Brief"
Cohesion: 0.18
Nodes (9): Bugzilla 5 Test Fixture, Golden Import Snapshot, ImportMap Id Mapping, Import Report, M2 Importer Implementation Brief, M2 Outcome Notes, Import Preflight Checks, Source Charset Modes (+1 more)

### Community 100 - "collectstats.ts"
Cohesion: 0.24
Nodes (9): CollectResult, collectStats(), isRealCalendarDate(), lockName(), OLD_DATASETS, OPEN_DATASETS, RESOLVED_DATASETS, runCollection() (+1 more)

### Community 101 - "ref_node_crypto"
Cohesion: 0.21
Nodes (11): INVALID_CREDENTIALS, loginInput, RadiusConfig, attribute(), hidePassword(), md5(), parseServer(), radiusAuthenticate() (+3 more)

### Community 102 - "seeAlsoRepository.ts"
Cohesion: 0.06
Nodes (29): TestUser, auth(), bugList(), meta(), STANDARD_OPERATORS, ENV_VARS, apiHeaders(), setupAccess() (+21 more)

### Community 103 - "workflowRepository.ts"
Cohesion: 0.09
Nodes (28): assertNoStrandedBugs(), getWorkflowDefinition(), pairKey(), saveWorkflowDefinition(), WorkflowDb, Corrections made during orchestrator verification, Delegation outcomes, DEFAULT_WORKFLOW (+20 more)

### Community 104 - "bugs/page.tsx"
Cohesion: 0.14
Nodes (14): BugRow, MassChangeTable(), PRIORITIES, BugListPage(), BuglistPreferences, columnsParam(), resolveColumns(), resolveSort() (+6 more)

### Community 105 - "userPreferenceRepository.ts"
Cohesion: 0.12
Nodes (31): BUG_SELECT, listPersonalBugs(), listPersonalRequests(), listPersonalVotes(), Paged, PersonalBugRole, PersonalBugRow, PersonalRequestRole (+23 more)

### Community 106 - "buildCustomFieldsSchema.test.ts"
Cohesion: 0.33
Nodes (12): encodeLength(), enumerated(), ldapMessage(), ldapResult(), octetString(), parseChildren(), parseTlv(), SearchEvent (+4 more)

### Community 107 - "flagTypeAdmin.test-int.ts"
Cohesion: 0.05
Nodes (29): addComponentWatch(), ComponentWatcherRef, ComponentWatchListRow, getComponentWatchers(), createComponent(), createVersion(), Taxonomy, duplicateFixture() (+21 more)

### Community 108 - "massChange.ts"
Cohesion: 0.20
Nodes (8): invalidToken(), massChangeRoutes(), massIds, massPatchSchema, alias, CreateBugInput, isoDate, timeInputSchema

### Community 109 - "reports/page.tsx"
Cohesion: 0.13
Nodes (16): GROUP_BY_FIELDS, Report, ReportGroup, ReportsPage(), SavedSearch, TabularPage, TabularTable, TimeReport (+8 more)

### Community 110 - "compilerOptions"
Cohesion: 0.18
Nodes (10): compilerOptions, allowJs, incremental, jsx, moduleResolution, plugins, exclude, extends (+2 more)

### Community 111 - "actorContext.ts"
Cohesion: 0.29
Nodes (8): ActorContext, currentActor(), currentRequestId(), runWithActor(), storage, activityEntry(), activityValue(), M3 hardening wave and milestone gate (2026-11-25)

### Community 112 - "infra/params.ts"
Cohesion: 0.25
Nodes (7): 1. Auth (Bugzilla credential forms), 2. login / logout / valid_login, 3. Bug routes and response shapes, 4. cc / votes adapters, product / user / field, 5. Intentional deviations (documented, not chased), 6. Test/verification record, pv2-018 Task 23 — Bugzilla REST v1 compatibility layer

### Community 113 - "booleanChart.ts"
Cohesion: 0.13
Nodes (21): BooleanChartGroup, BugWhere, ChartField, compileCondition(), compileConditionLeaf(), compileCustomCondition(), conditionSchema, customEqualsLeaf() (+13 more)

### Community 114 - "server/package.json"
Cohesion: 0.23
Nodes (8): ComponentWatcher, RecipientOptions, resolveRecipients(), bug, recipientsFor(), base, base, Wave 2 (depends on 1 — green for wave-1 behaviors; builders need their red tests to exist)

### Community 115 - "startMysqlOnceForWorker"
Cohesion: 0.04
Nodes (49): FIXTURE_DIR, fixtureDbName(), loadBugzillaFixture(), scratchDbName(), startMysqlOnceForWorker(), BRIEF_TABLES, Fixture, load() (+41 more)

### Community 116 - "server.ts"
Cohesion: 0.19
Nodes (7): StartOptions, startServer(), Running, flushMailQueue, Running, startRetentionScheduler, M2 follow-up — MTA queue and stale-assignee persistence (2026-11-22)

### Community 117 - "compat.ts"
Cohesion: 0.29
Nodes (7): body(), userLogin(), authenticateCompat(), createLoginToken(), LoginInput, logoutCompat(), InvalidBugAliasError

### Community 118 - "M1–M8 task index (from `docs/plans/pv3-019-parallel-plan.md`)"
Cohesion: 0.20
Nodes (10): M0 — Specification and harnesses (tasks 1–7), M1–M8 task index (from `docs/plans/pv3-019-parallel-plan.md`), M1 — Security and data model (tasks 8–21), M2 — Admin configuration (tasks 22–44), M3 — Bug features (tasks 45–63), M4 — Search, lists and reports (tasks 64–82), M5 — Mail (tasks 83–94), M6 — API contracts (tasks 95–107) (+2 more)

### Community 119 - "retentionScheduler.test.ts"
Cohesion: 0.22
Nodes (8): deleteMany, digestDeleteMany, ENV_KEYS, getSystemParameterValues, load(), saved, startCapturing(), updateMany

### Community 120 - "Bugzilla 5.2 Parity Matrix — Index"
Cohesion: 0.29
Nodes (7): Accepted non-blocking gaps, Assessment progress, Bugzilla 5.2 Parity Matrix — Index, M8 closure counts, Owning milestone/task explanation, Scope definitions, Status of this index

### Community 121 - "compilerOptions"
Cohesion: 0.20
Nodes (9): compilerOptions, esModuleInterop, forceConsistentCasingInFileNames, module, moduleResolution, noEmit, skipLibCheck, strict (+1 more)

### Community 122 - "mfaPersistence.test-int.ts"
Cohesion: 0.22
Nodes (10): base32Decode(), challengeRow(), codeFor(), enrollAndActivate(), passwordLoginForMfa(), post(), STEP, T0 (+2 more)

### Community 123 - "bugzilla-5.2-matrix.md"
Cohesion: 0.22
Nodes (4): Bugzilla 5.2 Reference Inventory — CGI Scripts, email_in.pl, and User Settings, Root CGI scripts and email_in.pl, Row counts, User setting definitions

### Community 124 - "params/registry.ts"
Cohesion: 0.12
Nodes (24): writeParameters(), invalidateParameterCache(), listSystemParameters(), esc(), isSecret(), MASKED_SECRET, nameParams, paramsFeatureRoutes() (+16 more)

### Community 125 - "Typezilla"
Cohesion: 0.22
Nodes (3): Bugzilla 5 Importer, Custom Fields, Typezilla

### Community 126 - "bugmailDigest.test.ts"
Cohesion: 0.22
Nodes (4): digestApi, getUserPreferenceMock, sendMail, state

### Community 127 - "importPrerequisites.test-int.ts"
Cohesion: 0.14
Nodes (13): CORE_GROUPS, ensureCoreGroups(), runSeed(), USER_PREFERENCE_CATALOG, CORE, Conventions, Environment variables for apps/web, M9 Implementation Brief — Web UI (+5 more)

### Community 128 - "email/page.tsx"
Cohesion: 0.25
Nodes (8): DELIVERY_LABEL_KEYS, DELIVERY_SETTINGS, eventLabel(), MATRIX_EVENT_ROWS, ProfileEmailPage(), ROLE_COLUMNS, ROLE_KEYS, UserPreference

### Community 129 - "chartData.ts"
Cohesion: 0.27
Nodes (8): buildChartData(), ChartInput, ChartOutput, ChartPoint, epochDay(), isCollectionDue(), ChartInput, Point

### Community 130 - "resourceService.ts"
Cohesion: 0.33
Nodes (4): OPERATORS, cf(), customFields, one()

### Community 131 - "FlagType"
Cohesion: 0.21
Nodes (13): Session, FlagType, Keyword, Component, Named, Attachment, Bug, Series (+5 more)

### Community 132 - "accountRecovery.test-int.ts"
Cohesion: 0.36
Nodes (7): changeEmail(), failLogins(), login(), loginAsAdmin(), mailTo(), post(), T0

### Community 133 - "quickSearchToChart"
Cohesion: 0.29
Nodes (4): instant, sendLocalizedMail(), sendMail, state

### Community 134 - "product.ts"
Cohesion: 0.22
Nodes (7): createProductSchema, GROUP_CONTROLS, groupControlSchema, productGroupControlSchema, votePolicySchema, BugVoteCount, castVoteSchema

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

### Community 139 - "dependencyRepository.ts"
Cohesion: 0.29
Nodes (7): M6 — API contracts, Wave 28 (depends on 94; extends task 2), Wave 29 (depends on 95–99), Wave 30 (depends on 100), Wave 31 (depends on 102, 103), Wave 32 (depends on 104, 105), Wave 33 (depends on 101, 106)

### Community 140 - "createApiKeyFor"
Cohesion: 0.03
Nodes (35): createApiKeyFor(), authed(), defaultPreferences, apiHeaders(), authHeaders(), actor(), Actor, actor() (+27 more)

### Community 141 - "bugmailParityPreferences.test.ts"
Cohesion: 0.17
Nodes (7): events, EVT, getPreferencesForUsers, REL, roles, sendMail, state

### Community 142 - "M0-M1 Implementation Plan"
Cohesion: 0.29
Nodes (5): M0-M1 Implementation Brief, mysql-memory-server Integration Testing, BugActivity Audit Rows, M0-M1 Implementation Plan, truncateAll Per-test Reset

### Community 143 - "install.sh"
Cohesion: 0.52
Nodes (6): die(), info(), prompt(), install.sh script, success(), warn()

### Community 144 - "fieldValues.ts"
Cohesion: 0.38
Nodes (5): EDITABLE_FIELD_NAMES, EditableFieldName, editableFieldNameSchema, FieldValueInput, fieldValueInputSchema

### Community 145 - "allowBuilds"
Cohesion: 0.29
Nodes (6): allowBuilds, bcrypt, esbuild, prisma, @prisma/engines, packages

### Community 146 - "voteSearch.test-int.ts"
Cohesion: 0.36
Nodes (5): authed(), marker(), setup(), setVotes(), votesSum()

### Community 147 - "API contract harness (Bugzilla 5.2 parity)"
Cohesion: 0.29
Nodes (6): API contract harness (Bugzilla 5.2 parity), Fixtures, Layout, Real clients (XML-RPC, JSON-RPC and REST), Recording fixtures from the live 5.2 reference, Running the replay (offline, deterministic)

### Community 148 - "server.ts"
Cohesion: 0.29
Nodes (7): BugRow, CLOSED_STATUSES, Comment, commentWordsMatch(), MetaProduct, OPEN_STATUSES, SpecificBugSearchPage()

### Community 149 - "Typezilla Parallel Plan — Full Bugzilla 5.2 Parity (pv3)"
Cohesion: 0.20
Nodes (9): M0 — Specification and harnesses, M8 — Final checks, Risks and mitigations, Rules for every subagent prompt, Scope and acceptance criteria, Typezilla Parallel Plan — Full Bugzilla 5.2 Parity (pv3), Wave 1 (parallel), Wave 37 (depends on 112) (+1 more)

### Community 150 - "authSecurityHardening.test-int.ts"
Cohesion: 0.24
Nodes (4): authHeaders(), editorFixture(), getBug(), putBug()

### Community 151 - "adminUsers.test.ts"
Cohesion: 0.25
Nodes (6): ADMIN, adminSession, db, inject(), plebSession, USER

### Community 152 - "scripts"
Cohesion: 0.33
Nodes (6): scripts, dev, import, seed, test:integration, test:perf

### Community 153 - "bugmailParityAlternatives.test.ts"
Cohesion: 0.29
Nodes (3): getUserPreference, sendMail, state

### Community 155 - "Importer fidelity harness (M0 task 3)"
Cohesion: 0.40
Nodes (4): Current state: reference-generated dump, Importer fidelity harness (M0 task 3), Regenerating the reference dump, Running

### Community 156 - "createUser"
Cohesion: 0.07
Nodes (40): createAttachment(), FIXTURES_DIR, grantAdmin(), grantEditbugs(), referenceTaxonomyTuple(), SeedContext, seedReferenceTaxonomy(), SEEDS (+32 more)

### Community 158 - "M2 — Admin configuration"
Cohesion: 0.29
Nodes (7): M2 — Admin configuration, Wave 10 (depends on 33–39), Wave 11 (depends on 40, 41), Wave 12 (depends on 42, 43), Wave 7 (depends on 21; uses task 6), Wave 8 (depends on 22–29), Wave 9 (depends on 30–32)

### Community 159 - "M3 — Bug features"
Cohesion: 0.29
Nodes (7): M3 — Bug features, Wave 13 (depends on 44), Wave 14 (depends on 45–52), Wave 15 (depends on 53), Wave 16 (depends on 56–59), Wave 17 (depends on 60), Wave 18 (depends on 54–62)

### Community 160 - "scheduler.ts"
Cohesion: 0.09
Nodes (33): buildWhineMail(), BuildWhineMailInput, MAIL_ROW_CAP, WhineRow, WhineSection, claimTick(), deliveryRecipients(), MAIL_COLUMNS (+25 more)

### Community 161 - "server/tsconfig.json"
Cohesion: 0.50
Nodes (3): extends, include, ../../tsconfig.base.json

### Community 164 - "M7 Notifications Brief"
Cohesion: 0.50
Nodes (3): Bugmail Composer, Email Preferences, M7 Notifications Brief

### Community 165 - "quicksearch.ts"
Cohesion: 0.10
Nodes (27): DATE_FIELDS, defaultWords(), EXEC_FIELD_MAP, EXECUTABLE_FIELDS, expandOrTerms(), FIELD_MAP, fieldSyntax(), OPERATOR_SYMBOLS (+19 more)

### Community 166 - "shared/tsconfig.json"
Cohesion: 0.50
Nodes (3): extends, include, ../../tsconfig.base.json

### Community 176 - "Performance baseline — 100k bugs (pv3 M8 tasks 115/117)"
Cohesion: 0.40
Nodes (4): Finding and fix (task 117), Observations (not fixed), Performance baseline — 100k bugs (pv3 M8 tasks 115/117), Results

### Community 178 - "bugTemplates.ts"
Cohesion: 0.38
Nodes (5): BugDescriptionInput, formatBugDescription(), GUIDED_PLACEHOLDER_KEYS, GUIDED_SECTIONS, meaningful()

### Community 179 - "retentionScheduler.test.ts"
Cohesion: 0.33
Nodes (6): M5 — Mail, Wave 23 (depends on 82), Wave 24 (depends on 83–87), Wave 25 (depends on 88), Wave 26 (depends on 89), Wave 27 (depends on 90–93)

### Community 181 - "schemas/flag.ts"
Cohesion: 0.43
Nodes (5): CreateFlagTypeInput, createFlagTypeSchema, FlagStatus, flagStatusSchema, setFlagSchema

### Community 182 - "bugVisibility.test.ts"
Cohesion: 0.13
Nodes (10): ProductGroupControlRecord, VisibilityControl, BugVisibilityContext, CONTROL_VALUES, distinctIds(), groupsAndOutsideUser(), userIdOutsideGroups(), Ctx (+2 more)

### Community 183 - "advancedRegression.test.ts"
Cohesion: 0.43
Nodes (5): clausesToConditions(), clauseToConditions(), clauseToGroups(), quickSearchToChart(), resolveOperator()

### Community 184 - "cadence.ts"
Cohesion: 0.36
Nodes (6): isDue(), isoDayOfWeek(), nextDueAfter(), slotOn(), WhineScheduleSpec, daily

### Community 185 - "permissionRepository.ts"
Cohesion: 0.06
Nodes (56): BugListQuery, ListBugsOptions, CustomFieldView, getUserGroupIds(), AxisDef, buildReportSelect(), combinedReportSelect(), customAxisExtractor() (+48 more)

### Community 186 - "migration20-parity-fields.test-int.ts"
Cohesion: 0.40
Nodes (4): migrationDirs(), MIGRATIONS_DIR, SCRATCH_DB, seedAtMigration19()

### Community 188 - "impersonation.test.ts"
Cohesion: 0.25
Nodes (6): ADMIN, adminSession, db, impersonationSession, inject(), TARGET

### Community 190 - "M4 — Search, lists and reports"
Cohesion: 0.40
Nodes (5): M4 — Search, lists and reports, Wave 19 (depends on 63), Wave 20 (depends on 64–71), Wave 21 (depends on 72–75), Wave 22 (depends on 76–81)

### Community 192 - "migration31-auth-provider.test-int.ts"
Cohesion: 0.29
Nodes (4): SQL_PATH, statusMappings, targetRows(), targetTables()

### Community 194 - "M7 — Importer and XML completeness"
Cohesion: 0.50
Nodes (4): M7 — Importer and XML completeness, Wave 34 (depends on 107), Wave 35 (depends on 108, 109), Wave 36 (depends on 110, 111)

### Community 199 - "NotFoundError"
Cohesion: 0.05
Nodes (69): NotFoundError, recordActivity(), assertAttachmentVisible(), authorizeAttachmentEdit(), deleteAttachment(), FIELD_NAMES, isAdminMember(), markObsolete() (+61 more)

## Knowledge Gaps
- **63 isolated node(s):** `RFC-5322`, `RFC-2865`, `RFC-6238`, `RFC-2822`, `RFC-822` (+58 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 1813 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **21 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `prisma` connect `ref_vitest` to `rpc/xmlrpc.ts`, `whineParity.test-int.ts`, `ref_vitest`, `accountRecovery.test-int.ts`, `ForbiddenError`, `createTaxonomy`, `mfaPolicy.test-int.ts`, `ConflictError`, `helpers/db.ts`, `createApiKeyFor`, `commentRepository.ts`, `services.test-int.ts`, `voteSearch.test-int.ts`, `whineParity.test-int.ts`, `MysqlSourceReader`, `repairs.ts`, `helpers/db.ts`, `rest.ts`, `bugs.ts`, `importWriters.ts`, `jsonrpc.contract.test-int.ts`, `createUser`, `authSecurityHardening.test-int.ts`, `bugService.ts`, `scheduler.ts`, `bugRepository.ts`, `importRun.ts`, `mfaRepository.ts`, `ldapClient.ts`, `seriesRepository.ts`, `getSystemParameterValues`, `routes/auth.ts`, `extensions/registry.ts`, `NotFoundError`, `customFieldRepository.ts`, `permissionRepository.ts`, `requireAuth`, `m1Attachments.test.ts`, `schemas/auth.ts`, `migration20-parity-fields.test-int.ts`, `shadowDb.ts`, `DtdXmlSourceReader`, `migration31-auth-provider.test-int.ts`, `buglistPreferencesRepository.ts`, `ldapClient.test.ts`, `exports`, `NotFoundError`, `bugmail.ts`, `usersAdmin.ts`, `resourceService.ts`, `standardReportRepository.ts`, `buglistFormats.ts`, `ldap.ts`, `emailPreferenceRepository.ts`, `buglistLongFormat.ts`, `parse.ts`, `createGroupRow`, `recoveryCounter.test-int.ts`, `profile/page.tsx`, `mailQueueRetention.test-int.ts`, `collectstats.ts`, `seeAlsoRepository.ts`, `workflowRepository.ts`, `userPreferenceRepository.ts`, `flagTypeAdmin.test-int.ts`, `startMysqlOnceForWorker`, `mfaPersistence.test-int.ts`, `params/registry.ts`, `importPrerequisites.test-int.ts`?**
  _High betweenness centrality (0.092) - this node is a cross-community bridge._
- **Are the 11 inferred relationships involving `insertBug()` (e.g. with `makeBug()` and `makeBug()`) actually correct?**
  _`insertBug()` has 11 INFERRED edges - model-reasoned connections that need verification._
- **What connects `RFC-5322`, `RFC-2865`, `RFC-6238` to the rest of the system?**
  _63 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `compatAdapters.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.11586452762923351 - nodes in this community are weakly interconnected._
- **Why does `mysql2` connect `e2e/helpers.ts` to `migration31-auth-provider.test-int.ts`, `collectstats.ts`, `importRun.ts`, `dependencies`, `ref_vitest`, `createTaxonomy`, `services.test-int.ts`, `startMysqlOnceForWorker`, `whineParity.test-int.ts`, `MysqlSourceReader`, `helpers/db.ts`, `createGroupRow`, `migration20-parity-fields.test-int.ts`?**
  _High betweenness centrality (0.030) - this node is a cross-community bridge._
- **Should `rpc/xmlrpc.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.10953058321479374 - nodes in this community are weakly interconnected._
- **Why does `ValidationError` connect `whineParity.test-int.ts` to `compatAdapters.ts`, `rpc/xmlrpc.ts`, `createTaxonomy`, `ForbiddenError`, `ref_vitest`, `ConflictError`, `createApiKeyFor`, `commentRepository.ts`, `services.test-int.ts`, `tabularReport.ts`, `whineParity.test-int.ts`, `repairs.ts`, `rest.ts`, `bugService.ts`, `bugRepository.ts`, `mfaRepository.ts`, `ldapClient.ts`, `seriesRepository.ts`, `routes/auth.ts`, `NotFoundError`, `customFieldRepository.ts`, `permissionRepository.ts`, `m1Attachments.test.ts`, `requireAuth`, `buglistPreferencesRepository.ts`, `rpc/jsonrpc.ts`, `NotFoundError`, `usersAdmin.ts`, `resourceService.ts`, `buglistFormats.ts`, `ldap.ts`, `emailPreferenceRepository.ts`, `buglistLongFormat.ts`, `parse.ts`, `collectstats.ts`, `ref_node_crypto`, `seeAlsoRepository.ts`, `workflowRepository.ts`, `userPreferenceRepository.ts`, `flagTypeAdmin.test-int.ts`, `compat.ts`, `params/registry.ts`?**
  _High betweenness centrality (0.023) - this node is a cross-community bridge._