# Graph Report - typezilla  (2026-11-26)

## Corpus Check
- 745 files · ~483,233 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 12 file(s) not represented in the graph (top: (none) 6, .example 2, .toml 1)

## Summary
- 4142 nodes · 12481 edges · 175 communities (161 shown, 14 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 305 edges (avg confidence: 0.9)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `3adfd440`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- ldap.ts
- dependencyRepository.ts
- rest.ts
- ValidationError
- ref_vitest
- buglistFormats.ts
- ref_mysql2
- firstParam
- actions.ts
- ref_vitest
- NotFoundError
- ValidationError
- e2e/helpers.ts
- migration22-custom-fields.test-int.ts
- xml.ts
- createCustomField
- tabularReport.ts
- t
- BooleanChart
- ReportBuilder
- bugmail.ts
- ldap.ts
- repairs.ts
- bugs.ts
- compat.ts
- createApiKeyFor
- importWriters.ts
- cli.ts
- run.ts
- workflow.ts
- writers/customFields.ts
- authSecurityHardening.test-int.ts
- collectstats.ts
- mysql
- pv2-018 Task 8 — Extension / REST compatibility recon
- flagTypeAdmin.test-int.ts
- importPreflight.test-int.ts
- attachmentTools.ts
- server/package.json
- mfaRepository.ts
- bugLifecycle.test-int.ts
- standardReportRepository.ts
- ldapClient.ts
- massChange.ts
- releaseCheck.ts
- context.ts
- ForbiddenError
- buglistPreferencesRepository.ts
- recorder.ts
- bugmail.ts
- flagRepository.ts
- services.test-int.ts
- ref_node_fs
- UnauthorizedError
- bz52.web
- Typezilla Rebuild Plan
- mfaPolicy.test-int.ts
- seeAlso/index.ts
- transform/groups.ts
- params/registry.ts
- mfaPersistence.test-int.ts
- extensions/registry.ts
- requestQueueRepository.ts
- attachmentBase.ts
- server.ts
- booleanChart.ts
- Bugzilla 5.2 Parameter Inventory (Reference Only)
- mailQueueRetention.ts
- schemas/auth.ts
- createUser
- recoveryCounter.test-int.ts
- package.json
- shared/package.json
- lookupMap
- cadence.ts
- steps
- schemas/customFields.ts
- siteParams.ts
- sessionHeaders
- exports
- ProductGroupControlRecord
- Typezilla Status
- ldapClient.test.ts
- seeAlsoUpdate.test-int.ts
- mail.ts
- compileChart
- bugRepository.ts
- adminUsers.test.ts
- workflowRepository.ts
- bugsToCSV
- M6 Search and Bug Lists Brief
- markdown.test.ts
- subpathExports.test.ts
- permissions/index.ts
- helpers/db.ts
- Bugzilla 5.2 WebService Method Inventory (M0 task 1c)
- pv3 M4 — search, lists, reports, charts, requests, user pages
- mfaLockEnforcement.test-int.ts
- scheduler.ts
- M2 Importer Implementation Brief
- bugGroupVisibilityHardening.test-int.ts
- authRepository.ts
- customFieldsParity.test-int.ts
- depTree.test-int.ts
- src/index.ts
- server.ts
- recoveryAfterFailures.test-int.ts
- importGuard.test.ts
- search/report.ts
- reports/page.tsx
- compilerOptions
- fieldValues.ts
- booleanChartCustomFields.test.ts
- openapi.test-int.ts
- bugVisibility.test.ts
- migration29-user-locale.test-int.ts
- infra/params.ts
- nav/registry.ts
- M1–M8 task index (from `docs/plans/pv3-019-parallel-plan.md`)
- server/package.json
- compose.test.ts
- compilerOptions
- bugs/[id]/page.tsx
- bugzilla-5.2-matrix.md
- buildCustomFieldsSchema.test.ts
- Typezilla
- properties.test.ts
- fidelity.test-int.ts
- chartData.ts
- booleanChart.properties.test.ts
- locale.test.ts
- FlagType
- Typezilla Parallel Plan — Full Bugzilla Parity (pv2)
- Typezilla Status
- Custom Field EAV Storage
- impersonation.test.ts
- envAuth.ts
- M0-M1 Implementation Plan
- install.sh
- tabularReport.test.ts
- allowBuilds
- createTaxonomy
- API contract harness (Bugzilla 5.2 parity)
- M6 — API contracts
- M5 — Mail
- privateOnlyBugmail.test.ts
- M3 — Bug features
- migration20-parity-fields.test-int.ts
- scripts
- Importer fidelity harness (M0 task 3)
- next
- Bugzilla 5.2 Parity Matrix — Index
- chartData.test.ts
- scheduler.ts
- server/tsconfig.json
- BugVote Model
- migration31-auth-provider.test-int.ts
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
- enabled.test.ts
- massChange.ts
- whines.ts
- M4 — Search, lists and reports
- ValidationError
- Typezilla Parallel Plan — Full Bugzilla 5.2 Parity (pv3)

## God Nodes (most connected - your core abstractions)
1. `prisma` - 212 edges
2. `createUser()` - 207 edges
3. `createTaxonomy()` - 182 edges
4. `insertBug()` - 162 edges
5. `ValidationError` - 141 edges
6. `createGroupRow()` - 136 edges
7. `NotFoundError` - 132 edges
8. `buildApp()` - 128 edges
9. `addToGroup()` - 115 edges
10. `restRoutes()` - 101 edges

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
- 3-file cycle: `apps/server/src/repositories/bugRepository.ts -> apps/server/src/repositories/timeTrackingRepository.ts -> apps/server/src/repositories/savedSearchRepository.ts -> apps/server/src/repositories/bugRepository.ts`
- 3-file cycle: `apps/server/src/repositories/bugRepository.ts -> apps/server/src/repositories/timeTrackingRepository.ts -> apps/server/src/repositories/reportRepository.ts -> apps/server/src/repositories/bugRepository.ts`
- 3-file cycle: `apps/server/src/notifications/bugmail.ts -> apps/server/src/repositories/timeTrackingRepository.ts -> apps/server/src/repositories/bugRepository.ts -> apps/server/src/notifications/bugmail.ts`
- 4-file cycle: `apps/server/src/notifications/bugmail.ts -> apps/server/src/repositories/timeTrackingRepository.ts -> apps/server/src/repositories/savedSearchRepository.ts -> apps/server/src/repositories/bugRepository.ts -> apps/server/src/notifications/bugmail.ts`
- 4-file cycle: `apps/server/src/repositories/bugRepository.ts -> apps/server/src/repositories/timeTrackingRepository.ts -> apps/server/src/repositories/reportRepository.ts -> apps/server/src/repositories/savedSearchRepository.ts -> apps/server/src/repositories/bugRepository.ts`
- 4-file cycle: `apps/server/src/notifications/bugmail.ts -> apps/server/src/repositories/timeTrackingRepository.ts -> apps/server/src/repositories/reportRepository.ts -> apps/server/src/repositories/bugRepository.ts -> apps/server/src/notifications/bugmail.ts`
- 5-file cycle: `apps/server/src/notifications/bugmail.ts -> apps/server/src/repositories/timeTrackingRepository.ts -> apps/server/src/repositories/reportRepository.ts -> apps/server/src/repositories/savedSearchRepository.ts -> apps/server/src/repositories/bugRepository.ts -> apps/server/src/notifications/bugmail.ts`

## Hyperedges (group relationships)
- **Post-v1 milestone sequence M1-M5** — docs_plans_pv1_011_post_v1_brief_m1_parity_fields, docs_plans_pv1_011_post_v1_brief_m2_importer, docs_plans_pv1_011_post_v1_brief_m3_custom_fields, docs_plans_pv1_011_post_v1_brief_m4_reports_whining, docs_plans_pv1_011_post_v1_brief_m5_voting [EXTRACTED 1.00]
- **v1 rebuild milestone briefs implementing the rebuild plan** — docs_plans_v1_001_typezilla_rebuild_rebuild_plan, docs_plans_v1_002_m0_m1_brief_m0_m1_brief, docs_plans_v1_003_m2_brief_identity_sessions, docs_plans_v1_004_m3_brief_permission_engine_brief, docs_plans_v1_005_m4_brief_bug_lifecycle_brief, docs_plans_v1_006_m5_brief_attachments_flags_brief, docs_plans_v1_007_m6_brief_search_brief, docs_plans_v1_008_m7_brief_notifications_brief, docs_plans_v1_009_m8_brief_rest_hardening_brief [EXTRACTED 1.00]
- **Whining feature stack: scheduler, at-most-once sends, user-facing docs** — readme_whining, docs_plans_pv1_014_m4_brief_whine_scheduler, docs_plans_pv1_014_m4_brief_at_most_once_sends [INFERRED 0.85]

## Communities (175 total, 14 thin omitted)

### Community 0 - "ldap.ts"
Cohesion: 0.12
Nodes (19): filterAttributes(), LdapFilter, matchesFilter(), parseLdapFilter(), parseOne(), unescapeValue(), values(), attribute() (+11 more)

### Community 1 - "dependencyRepository.ts"
Cohesion: 0.08
Nodes (35): resolveUser(), addDependency(), buildDirectionTree(), deepestLevel(), DependencyTree, DependencyTreeNode, DependencyTreeOptions, expandNode() (+27 more)

### Community 2 - "rest.ts"
Cohesion: 0.05
Nodes (77): WatchError, listBugs(), getPreferences(), listFieldValues(), listKeywords(), getUserGroupIds(), runReport(), createSavedSearch() (+69 more)

### Community 3 - "ValidationError"
Cohesion: 0.06
Nodes (43): clauseToCondition(), compileBugWhere(), CustomFieldView, AxisDef, buildReportSelect(), combinedReportSelect(), customAxisExtractor(), customGroupValue() (+35 more)

### Community 4 - "ref_vitest"
Cohesion: 0.06
Nodes (37): buildApp(), firstHeader(), loggerConfig(), normalize(), resolveClientIp(), FeatureRouteModule, featureRoutes(), loadFeatureRouteModules() (+29 more)

### Community 5 - "buglistFormats.ts"
Cohesion: 0.11
Nodes (25): atomFeed(), AtomFeedInput, buglistLongHtml(), fieldRow(), LongBug, LongBugAttachment, LongBugComment, buglistTimeSummaryHtml() (+17 more)

### Community 6 - "ref_mysql2"
Cohesion: 0.07
Nodes (37): FIXTURE_DIR, fixtureDbName(), loadBugzillaFixture(), scratchDbName(), startMysqlOnceForWorker(), BRIEF_TABLES, Fixture, load() (+29 more)

### Community 7 - "firstParam"
Cohesion: 0.07
Nodes (67): ActivatePage(), Classification, ClassificationsPage(), CustomFieldsPage(), Named, FlagTypesPage(), Keyword, KeywordsPage() (+59 more)

### Community 8 - "actions.ts"
Cohesion: 0.08
Nodes (62): addCcAction(), addCommentAction(), addDependencyAction(), addSeeAlsoAction(), adminCrud(), adoptSessionCookie(), controlField(), createBugAction() (+54 more)

### Community 9 - "ref_vitest"
Cohesion: 0.04
Nodes (67): adapter, primary, prisma, clients, SHADOW_MODELS, ShadowConfig, storage, withShadowRouting() (+59 more)

### Community 10 - "NotFoundError"
Cohesion: 0.04
Nodes (114): ConflictError, NotFoundError, fastify, FastifyRequest, requireAuth(), deleteBug(), mapAliasConflict(), createClassification() (+106 more)

### Community 11 - "ValidationError"
Cohesion: 0.10
Nodes (32): addCustomFieldOption(), afterValue(), assertField(), assertProductsExist(), assertVisibilityControl(), beforeValue(), CustomFieldOptionPatch, customFieldOptionPatchSchema (+24 more)

### Community 12 - "e2e/helpers.ts"
Cohesion: 0.06
Nodes (32): getActivationToken(), ADMIN, API, loginAs(), PASSWORD, USER, bugIds, createdBugs (+24 more)

### Community 13 - "migration22-custom-fields.test-int.ts"
Cohesion: 0.47
Nodes (5): dirs(), migrateAll(), migrateThrough(), MIGRATIONS_DIR, SCRATCH_DB

### Community 14 - "xml.ts"
Cohesion: 0.09
Nodes (35): ATTACHMENT_CONTAINERS, ATTACHMENT_SCALARS, AttachmentRow, BUG_CONTAINERS, BUG_SCALARS, BugRow, buildTree(), CcRow (+27 more)

### Community 15 - "createCustomField"
Cohesion: 0.07
Nodes (19): createCustomField(), invalidate(), seed(), mkFields(), authHeaders(), mkFields(), authHeaders(), seedShapes() (+11 more)

### Community 16 - "tabularReport.ts"
Cohesion: 0.11
Nodes (27): parseChart(), tabularQuery, tabularReportRoutes(), RFC-4180, aggregateRows(), chartHeight(), crc32(), CRC_TABLE (+19 more)

### Community 17 - "t"
Cohesion: 0.08
Nodes (33): CustomFieldInputs(), EDITABLE_RESOLUTIONS, EditBug, EditForm(), EditProductOption, BugTimes, TimeTrackingFields(), BugForm() (+25 more)

### Community 18 - "BooleanChart"
Cohesion: 0.09
Nodes (12): authed(), cleanupProductIds, authed(), marker(), setup(), setVotes(), votesSum(), authed() (+4 more)

### Community 19 - "ReportBuilder"
Cohesion: 0.07
Nodes (17): EntityCounts, ImportReport, ImportWarning, ReportBuilder, loadParamsWriter(), loadValuesTransform(), loadValuesWriter(), statusRows (+9 more)

### Community 20 - "bugmail.ts"
Cohesion: 0.06
Nodes (22): runMailBeforeSendHooks(), BugChange, sendBugMail(), BugForRecipients, resolveRecipients(), canViewBugRow(), isolatedProductIds(), sendMail (+14 more)

### Community 21 - "ldap.ts"
Cohesion: 0.09
Nodes (27): AuthProvider, fastify, FastifyInstance, getAuthProvider(), ldapEnvConfig(), parseRoleMap(), LDAP_PARAMS, ldapOverrides() (+19 more)

### Community 22 - "repairs.ts"
Cohesion: 0.09
Nodes (32): claimable(), createEnvTransport(), deliver(), flushMailQueue(), getTransport(), isOn(), readParam(), send() (+24 more)

### Community 23 - "bugs.ts"
Cohesion: 0.06
Nodes (30): ActivityRow, BugRow, attachIdFromExtraData(), CommentRow, CommentTagRow, mapComment(), mapCommentWorkTime(), BugGroupMapRow (+22 more)

### Community 24 - "compat.ts"
Cohesion: 0.06
Nodes (72): getAttachment(), listAttachments(), addCc(), listCc(), removeCc(), getBug(), keywordNames(), listActivity() (+64 more)

### Community 25 - "createApiKeyFor"
Cohesion: 0.04
Nodes (31): FIXTURES_DIR, SeedContext, SEEDS, seedUser(), createApiKeyFor(), Taxonomy, authed(), defaultPreferences (+23 more)

### Community 26 - "importWriters.ts"
Cohesion: 0.08
Nodes (33): isCfName(), MysqlSourceReader, q(), SchemaInfo, bugBatch(), Ctx, fetchFixtureBlob(), FIXTURE_BLOBS (+25 more)

### Community 27 - "cli.ts"
Cohesion: 0.06
Nodes (39): CliDeps, defaultSource(), errorText(), issueLines(), Out, printReport(), runCli(), Source (+31 more)

### Community 28 - "run.ts"
Cohesion: 0.10
Nodes (33): PreflightError, DRY_RUN_TABLES, ImportStageError, runImport(), mapCommentTags(), mapFlagTarget(), mapGroupInheritance(), planParameters() (+25 more)

### Community 29 - "workflow.ts"
Cohesion: 0.06
Nodes (30): ACTIVITY_FIELD_NAMES, ActivityLookups, EMAIL_FIELDS, mapActivity(), BugLookups, mapBug(), mapBugTime(), foldEmail() (+22 more)

### Community 30 - "writers/customFields.ts"
Cohesion: 0.14
Nodes (19): CustomFieldType, inferType(), isBoolean(), isDate(), mapFieldType(), MappedFieldType, MergedOption, mergeOptions() (+11 more)

### Community 31 - "authSecurityHardening.test-int.ts"
Cohesion: 0.24
Nodes (9): base32Decode(), codeFor(), enrollAndActivate(), passwordLoginForMfa(), post(), STEP, T0, totpAt() (+1 more)

### Community 32 - "collectstats.ts"
Cohesion: 0.17
Nodes (12): prisma@^7.10.1, CollectResult, collectStats(), isRealCalendarDate(), lockName(), OLD_DATASETS, OPEN_DATASETS, RESOLVED_DATASETS (+4 more)

### Community 33 - "mysql"
Cohesion: 0.05
Nodes (37): context, dockerfile, mailpit, mysql, DATABASE_URL, HOST, MYSQL_DATABASE, MYSQL_PASSWORD (+29 more)

### Community 34 - "pv2-018 Task 8 — Extension / REST compatibility recon"
Cohesion: 0.13
Nodes (14): 1.2 `/rest/*` in `apps/server/src/routes/products.ts`, 1.3 Non-`/rest` in `apps/server/src/routes/auth.ts`, 1. Current HTTP surface (authoritative line numbers), 2.1 Error envelope — incompatible code space, 2.2 List envelope — `{data,total,limit,offset}` vs `{bugs:[...]}`, 2.3 Field naming — camelCase vs Bugzilla snake_case, 2.5 Login — `/rest/login` does not exist, 2. Cross-cutting shape deltas (the expensive ones) (+6 more)

### Community 35 - "flagTypeAdmin.test-int.ts"
Cohesion: 0.22
Nodes (6): createProduct(), createVersion(), anyVersion(), authed(), makeGroupedType(), makeType()

### Community 36 - "importPreflight.test-int.ts"
Cohesion: 0.07
Nodes (34): failingSource(), fakeSource(), FakeSourceOptions, fullColumns(), Row, SchemaColumn, fixtureSql(), FROZEN (+26 more)

### Community 37 - "attachmentTools.ts"
Cohesion: 0.09
Nodes (25): byteLength(), diffPostImages(), displayPath(), escapeHtml(), fileKey(), FileState, hunkHeader(), InterdiffOptions (+17 more)

### Community 38 - "server/package.json"
Cohesion: 0.08
Nodes (31): dependencies, bcrypt@^6.0.0, fastify@^5.12.7, @fastify/cookie@^11.1.3, @fastify/multipart@^10.1.5, @fastify/rate-limit@^11.2.1, @fastify/swagger@^9.9.2, @fastify/swagger-ui@^6.1.2 (+23 more)

### Community 39 - "mfaRepository.ts"
Cohesion: 0.11
Nodes (37): base32Decode(), base32Encode(), generateTotpSecret(), otpauthUrl(), totpAt(), RFC-6238, verifyTotp(), verifyTotpStep() (+29 more)

### Community 40 - "bugLifecycle.test-int.ts"
Cohesion: 0.14
Nodes (21): ActivityRow, AttachmentRow, CommentRow, findBug(), isInsider(), loadBugExport(), getVisibleProductIds(), weeklyReport() (+13 more)

### Community 41 - "standardReportRepository.ts"
Cohesion: 0.16
Nodes (14): DuplicateReport, duplicateReport(), DuplicateReportQuery, DuplicateRow, DuplicateSort, EXCEPT_RESOLUTIONS, FULLY_EXCLUDED_STATUSES, PARTLY_EXCLUDED_STATUSES (+6 more)

### Community 42 - "ldapClient.ts"
Cohesion: 0.15
Nodes (19): bind(), boundConnections, cacheKey(), Connection, encodeLength(), enumerated(), integer(), ldapMessage() (+11 more)

### Community 43 - "massChange.ts"
Cohesion: 0.20
Nodes (18): assertTokenSecretConfigured(), canonicalIds(), decode(), encode(), expiresAt(), issueMassToken(), issueUpdateToken(), resolveTokenSecret() (+10 more)

### Community 44 - "releaseCheck.ts"
Cohesion: 0.26
Nodes (10): CacheConfig, cacheGet(), cacheKey(), cacheSet(), exchange(), pickServer(), InfraParams, fetchText() (+2 more)

### Community 45 - "context.ts"
Cohesion: 0.10
Nodes (27): AttachmentRow, mapAttachment(), mapControlValue(), diffVisibility(), GroupControlRow, mapGroupControl(), convertSavedSearch(), NamedQueryRow (+19 more)

### Community 46 - "ForbiddenError"
Cohesion: 0.08
Nodes (42): ForbiddenError, recordActivity(), assertAttachmentVisible(), authorizeAttachmentEdit(), deleteAttachment(), FIELD_NAMES, isAdminMember(), markObsolete() (+34 more)

### Community 47 - "buglistPreferencesRepository.ts"
Cohesion: 0.26
Nodes (11): BuglistPreferences, BuglistPreferencesPatch, BuglistSortKey, decodeColumns(), decodeSort(), getBuglistPreferences(), updateBuglistPreferences(), buglistPreferencesRoutes() (+3 more)

### Community 48 - "recorder.ts"
Cohesion: 0.17
Nodes (14): ContractCase, ContractFixture, loadFixtures(), normalizeVolatile(), typezillaPath(), VOLATILE, VOLATILE_KEYS, ADMIN (+6 more)

### Community 49 - "bugmail.ts"
Cohesion: 0.16
Nodes (7): hooks, HookVetoError, resetHooks(), sendBugMail, { fakeT, stamp }, sent, state

### Community 50 - "flagRepository.ts"
Cohesion: 0.13
Nodes (22): ActorContext, currentActor(), currentRequestId(), runWithActor(), storage, ActivityChange, activityEntry(), activityValue() (+14 more)

### Community 51 - "services.test-int.ts"
Cohesion: 0.12
Nodes (5): resolveWorkerId(), ENV_VARS, PARAMS, radiusAccept(), startRadiusServer()

### Community 52 - "ref_node_fs"
Cohesion: 0.06
Nodes (23): fixtureDir, readme, FIXTURE_README, README, around(), README, text(), root (+15 more)

### Community 53 - "UnauthorizedError"
Cohesion: 0.13
Nodes (19): INVALID_CREDENTIALS, isLocalAccount(), signInDirectoryAccount(), loginInput, RadiusConfig, attribute(), hidePassword(), md5() (+11 more)

### Community 54 - "bz52.web"
Cohesion: 0.09
Nodes (22): context, dockerfile, build, environment, image, tmpfs, volumes, build (+14 more)

### Community 55 - "Typezilla Rebuild Plan"
Cohesion: 0.09
Nodes (18): Permission Engine Design, Typezilla Rebuild Plan, Monorepo Layout, Test Strategy, Bug Workflow State Machine, M2 Identity and Sessions Brief, Permission Property Invariants, M3 Permission Engine Brief (+10 more)

### Community 56 - "mfaPolicy.test-int.ts"
Cohesion: 0.23
Nodes (11): base32Decode(), codeFor(), createAdmin(), enrollAndActivate(), post(), put(), requireMfa(), STEP (+3 more)

### Community 57 - "seeAlso/index.ts"
Cohesion: 0.26
Nodes (12): classifyTracker(), invalid(), isSeeAlsoUrl(), NormalizedSeeAlsoUrl, normalizeSeeAlsoUrl(), positiveInt(), seeAlsoMutationBodySchema, seeAlsoReplacementSchema (+4 more)

### Community 58 - "transform/groups.ts"
Cohesion: 0.19
Nodes (13): CONTROL_VALUES, flattenGroups(), GroupGroupRow, GroupRow, mapGroup(), mapGroupName(), UserGroupRow, mapUser() (+5 more)

### Community 59 - "params/registry.ts"
Cohesion: 0.11
Nodes (22): canonicalDefault(), listSystemParameters(), esc(), isSecret(), MASKED_SECRET, nameParams, paramsFeatureRoutes(), putBody (+14 more)

### Community 60 - "mfaPersistence.test-int.ts"
Cohesion: 0.09
Nodes (21): TestUser, base32Decode(), codeFor(), enrollAndActivate(), passwordLoginForMfa(), post(), STEP, T0 (+13 more)

### Community 61 - "extensions/registry.ts"
Cohesion: 0.18
Nodes (10): bugAfterUpdate, BugAfterUpdateContext, bugBeforeUpdate, BugBeforeUpdateContext, HookHandler, HookUnregister, mailBeforeSend, MailBeforeSendContext (+2 more)

### Community 62 - "requestQueueRepository.ts"
Cohesion: 0.17
Nodes (14): GROUP_KEYS, groupKey(), isRequestGroup(), isRequestStatus(), listRequests(), RequestGroup, RequestQueue, RequestQueueQuery (+6 more)

### Community 63 - "attachmentBase.ts"
Cohesion: 0.15
Nodes (23): getSystemParameterValuesFresh(), AttachmentBaseConfig, AttachmentBaseRequest, buildAppBaseRedirect(), buildAttachmentBaseRedirect(), DEFAULT_PORTS, isAttachmentBaseHost(), sameHost() (+15 more)

### Community 64 - "server.ts"
Cohesion: 0.21
Nodes (6): StartOptions, startServer(), Running, flushMailQueue, Running, startRetentionScheduler

### Community 65 - "booleanChart.ts"
Cohesion: 0.18
Nodes (14): BooleanChartGroup, BugWhere, compileCondition(), compileCustomCondition(), conditionSchema, customEqualsLeaf(), customRangeLeaf(), Operator (+6 more)

### Community 66 - "Bugzilla 5.2 Parameter Inventory (Reference Only)"
Cohesion: 0.11
Nodes (19): Bugzilla 5.2 Parameter Inventory (Reference Only), Counts, Panel: Admin (`Bugzilla/Config/Admin.pm`, sortkey 200) — 4 parameters, Panel: Advanced (`Bugzilla/Config/Advanced.pm`, sortkey 1700) — 4 parameters, Panel: Attachment (`Bugzilla/Config/Attachment.pm`, sortkey 400) — 5 parameters, Panel: Auth (`Bugzilla/Config/Auth.pm`, sortkey 300) — 14 parameters, Panel: BugChange (`Bugzilla/Config/BugChange.pm`, sortkey 500) — 7 parameters, Panel: BugFields (`Bugzilla/Config/BugFields.pm`, sortkey 600) — 10 parameters (+11 more)

### Community 67 - "mailQueueRetention.ts"
Cohesion: 0.13
Nodes (17): cutoffFor(), parseRetentionDays(), pruneMailQueue(), pruneWhineNagState(), retentionEnabled(), runRetention(), startRetentionScheduler(), MAIL (+9 more)

### Community 68 - "schemas/auth.ts"
Cohesion: 0.17
Nodes (13): activateSchema, createApiKeySchema, emailChangeSchema, forgotPasswordSchema, LoginInput, loginSchema, passwordPolicy(), RegisterInput (+5 more)

### Community 69 - "createUser"
Cohesion: 0.05
Nodes (67): createAttachment(), addToGroup(), createGroupRow(), createUser(), setControl(), authed(), decoyFixture(), file() (+59 more)

### Community 70 - "recoveryCounter.test-int.ts"
Cohesion: 0.24
Nodes (9): base32Decode(), codeFor(), enrollAndActivate(), passwordLoginForMfa(), post(), STEP, T0, totpAt() (+1 more)

### Community 71 - "package.json"
Cohesion: 0.12
Nodes (17): devDependencies, typescript@^5.9.3, vitest@^5.0.5, typescript, vitest, name, packageManager, private (+9 more)

### Community 72 - "shared/package.json"
Cohesion: 0.19
Nodes (12): dependencies, zod@^4.6.7, devDependencies, fast-check@^4.10.2, @types/node@^26.6.6, typescript@^5.9.3, name, private (+4 more)

### Community 73 - "lookupMap"
Cohesion: 0.12
Nodes (20): FlagRow, FlagTargetRow, FlagTypeRow, mapFlag(), mapFlagType(), FlagsInput, FlagTargetsInput, writeFlags() (+12 more)

### Community 74 - "cadence.ts"
Cohesion: 0.27
Nodes (7): isDue(), isoDayOfWeek(), nextDueAfter(), slotOn(), WhineScheduleSpec, daily, load()

### Community 75 - "steps"
Cohesion: 0.09
Nodes (28): runs-on, steps, jobs, e2e, security, test, name, on (+20 more)

### Community 76 - "schemas/customFields.ts"
Cohesion: 0.13
Nodes (15): CUSTOM_FIELD_TYPES, CustomFieldInput, customFieldInputSchema, customFieldNameSchema, CustomFieldOptionInput, customFieldOptionInputSchema, CustomFieldType, customFieldTypeSchema (+7 more)

### Community 77 - "siteParams.ts"
Cohesion: 0.21
Nodes (12): DISPLAY_PARAMS, escapeHtml(), fastify, FastifyRequest, isAdmin(), maskEmails(), pathOf(), PUBLIC_PREFIXES (+4 more)

### Community 78 - "sessionHeaders"
Cohesion: 0.11
Nodes (21): GET(), GET(), FORMATS, GET(), FORMATS, GET(), ImpersonationBanner(), metadata (+13 more)

### Community 79 - "exports"
Cohesion: 0.15
Nodes (13): exports, ./charts/tabularReport, ./i18n, ./import/xml, ./params, ./patch, ./permissions, ./permissions/bugVisibility (+5 more)

### Community 80 - "ProductGroupControlRecord"
Cohesion: 0.22
Nodes (5): ProductGroupControlRecord, Ctx, ctx(), reporterAndCc(), Flag

### Community 81 - "Typezilla Status"
Cohesion: 0.17
Nodes (11): M1 Parity Fields and Audit Completeness, M2 Bugzilla 5 Importer, M4 Reports and Whining, M5 Voting, Post-v1 Implementation Plan, M4 Outcome Notes, M4 Reports and Whining Brief, M5 Review Follow-ups (+3 more)

### Community 82 - "ldapClient.test.ts"
Cohesion: 0.33
Nodes (12): encodeLength(), enumerated(), ldapMessage(), ldapResult(), octetString(), parseChildren(), parseTlv(), SearchEvent (+4 more)

### Community 83 - "seeAlsoUpdate.test-int.ts"
Cohesion: 0.24
Nodes (4): authHeaders(), editorFixture(), getBug(), putBug()

### Community 84 - "mail.ts"
Cohesion: 0.25
Nodes (5): BuildWhineMailInput, MAIL_ROW_CAP, WhineRow, base, load()

### Community 85 - "compileChart"
Cohesion: 0.23
Nodes (7): CHART_FIELDS, compileChart(), one(), single(), one(), single(), TIME_FIELDS

### Community 86 - "bugRepository.ts"
Cohesion: 0.05
Nodes (91): InvalidReferenceError, MidairCollisionError, WorkflowError, runBugAfterUpdateHooks(), errorEnvelope(), HttpError, registerErrorEnvelope(), showsDebug() (+83 more)

### Community 87 - "adminUsers.test.ts"
Cohesion: 0.25
Nodes (6): ADMIN, adminSession, db, inject(), plebSession, USER

### Community 88 - "workflowRepository.ts"
Cohesion: 0.05
Nodes (45): assertNoStrandedBugs(), getWorkflowDefinition(), pairKey(), saveWorkflowDefinition(), WorkflowDb, 2026-11-20 — M0 Wave 1, Corrections made during orchestrator verification, Delegation outcomes (+37 more)

### Community 89 - "bugsToCSV"
Cohesion: 0.23
Nodes (6): bugsToCSV(), cell(), RFC-4180, cell, RFC-4180, RFC-4180

### Community 90 - "M6 Search and Bug Lists Brief"
Cohesion: 0.15
Nodes (9): Whine Scheduler, Boolean Chart Query Builder, CSV Export Function, Quicksearch Parser, Saved Searches, M6 Search and Bug Lists Brief, CSV Export, Grouped-Count Reports (+1 more)

### Community 91 - "markdown.test.ts"
Cohesion: 0.31
Nodes (10): codeToken(), escapeHtml(), isBlockStart(), renderBlocks(), renderCommentMarkdown(), renderInline(), renderLinks(), stripDangerousMarkup() (+2 more)

### Community 92 - "subpathExports.test.ts"
Cohesion: 0.39
Nodes (4): canCast(), exceedsBudget(), remainingBudget(), shouldAutoConfirm()

### Community 93 - "permissions/index.ts"
Cohesion: 0.15
Nodes (16): M1 — Security and data model, Wave 2 (depends on 3, 5, 7), Wave 3 (depends on 8–13), Wave 4 (depends on 14, 15), Wave 5 (depends on 17), Wave 6 (depends on 16–20), BugVisibilityContext, canSeeBug() (+8 more)

### Community 94 - "helpers/db.ts"
Cohesion: 0.15
Nodes (18): bootStandalone(), bootWorkerDb(), defaultDeps, MySQLDB, schemaNameForWorker(), schemaNameFromUrl(), SqlConnection, truncateAll() (+10 more)

### Community 95 - "Bugzilla 5.2 WebService Method Inventory (M0 task 1c)"
Cohesion: 0.15
Nodes (13): Bugzilla 5.2 WebService Method Inventory (M0 task 1c), Bugzilla::WebService::Bug, Bugzilla::WebService::BugUserLastVisit, Bugzilla::WebService::Bugzilla, Bugzilla::WebService::Classification, Bugzilla::WebService::Component, Bugzilla::WebService::FlagType, Bugzilla::WebService::Group (+5 more)

### Community 96 - "pv3 M4 — search, lists, reports, charts, requests, user pages"
Cohesion: 0.17
Nodes (11): Checklist, Progress log, pv3 M4 — search, lists, reports, charts, requests, user pages, Scope and reference, Slice order, Wave 1 — request queue (2026-11-25), Wave 2 — most-frequently-reported (2026-11-25), Wave 3 — bug list feeds (2026-11-25) (+3 more)

### Community 97 - "mfaLockEnforcement.test-int.ts"
Cohesion: 0.26
Nodes (10): base32Decode(), codeFor(), enrollAndActivate(), lockOutViaWrongTotp(), passwordLoginForMfa(), post(), STEP, T0 (+2 more)

### Community 99 - "M2 Importer Implementation Brief"
Cohesion: 0.18
Nodes (9): Bugzilla 5 Test Fixture, Golden Import Snapshot, ImportMap Id Mapping, Import Report, M2 Importer Implementation Brief, M2 Outcome Notes, Import Preflight Checks, Source Charset Modes (+1 more)

### Community 100 - "bugGroupVisibilityHardening.test-int.ts"
Cohesion: 0.33
Nodes (3): login(), restrictedFixture(), setBugAccessFlags()

### Community 101 - "authRepository.ts"
Cohesion: 0.13
Nodes (38): applyRegistrationPolicy(), Complexity, COMPLEXITY_RULES, configuredComplexity(), loginPasswordNeedsChange(), parseRegexpParam(), sessionCookieSettings(), activateUser() (+30 more)

### Community 102 - "customFieldsParity.test-int.ts"
Cohesion: 0.38
Nodes (4): adminPost(), authed(), LARGE, mkController()

### Community 103 - "depTree.test-int.ts"
Cohesion: 0.36
Nodes (7): configureDot(), link(), makeBugs(), makeFakeDot(), restrictedDependencyFixture(), threeLevelChain(), twoDeepChain()

### Community 104 - "src/index.ts"
Cohesion: 0.06
Nodes (31): BugRow, MassChangeTable(), PRIORITIES, BugListPage(), BuglistPreferences, columnsParam(), resolveColumns(), resolveSort() (+23 more)

### Community 105 - "server.ts"
Cohesion: 0.11
Nodes (16): CORE_GROUPS, ensureCoreGroups(), runSeed(), SEED_PASSWORD, startMysqlOnce(), CORE, API_PORT, globalSetup() (+8 more)

### Community 106 - "recoveryAfterFailures.test-int.ts"
Cohesion: 0.26
Nodes (10): base32Decode(), codeFor(), enrollAndActivate(), fourWrongTotp(), passwordLoginForMfa(), post(), STEP, T0 (+2 more)

### Community 107 - "importGuard.test.ts"
Cohesion: 0.33
Nodes (5): findForbiddenImports(), IMPORT_DIR, specifiers(), tsFiles(), WORKFLOW_VALIDATORS

### Community 108 - "search/report.ts"
Cohesion: 0.32
Nodes (5): FieldDef, GROUP_BY_FIELDS, GROUPABLE_CUSTOM_TYPES, ReportGroup, defs

### Community 109 - "reports/page.tsx"
Cohesion: 0.13
Nodes (16): GROUP_BY_FIELDS, Report, ReportGroup, ReportsPage(), SavedSearch, TabularPage, TabularTable, TimeReport (+8 more)

### Community 110 - "compilerOptions"
Cohesion: 0.18
Nodes (10): compilerOptions, allowJs, incremental, jsx, moduleResolution, plugins, exclude, extends (+2 more)

### Community 111 - "fieldValues.ts"
Cohesion: 0.38
Nodes (5): EDITABLE_FIELD_NAMES, EditableFieldName, editableFieldNameSchema, FieldValueInput, fieldValueInputSchema

### Community 112 - "booleanChartCustomFields.test.ts"
Cohesion: 0.33
Nodes (4): OPERATORS, cf(), customFields, one()

### Community 113 - "openapi.test-int.ts"
Cohesion: 0.33
Nodes (4): @apidevtools/swagger-parser@^13.1.0, collectEnumValues(), EXPECTED, @apidevtools/swagger-parser

### Community 114 - "bugVisibility.test.ts"
Cohesion: 0.22
Nodes (6): VisibilityControl, BugVisibilityContext, CONTROL_VALUES, distinctIds(), groupsAndOutsideUser(), userIdOutsideGroups()

### Community 115 - "migration29-user-locale.test-int.ts"
Cohesion: 0.40
Nodes (5): dirs(), migrateAll(), MIGRATIONS_DIR, SCHEMA_FILE, SCRATCH_DB

### Community 116 - "infra/params.ts"
Cohesion: 0.33
Nodes (8): registerInfraEffects(), INFRA_PARAMS, loadInfraParams(), perRequest, readInfraParams(), closeShadowClients(), runWithShadow(), shadowClientFor()

### Community 117 - "nav/registry.ts"
Cohesion: 0.36
Nodes (6): navItems, loadNavItems(), NavItemModule, navItemsFor(), NavAudience, NavItem

### Community 118 - "M1–M8 task index (from `docs/plans/pv3-019-parallel-plan.md`)"
Cohesion: 0.20
Nodes (10): M0 — Specification and harnesses (tasks 1–7), M1–M8 task index (from `docs/plans/pv3-019-parallel-plan.md`), M1 — Security and data model (tasks 8–21), M2 — Admin configuration (tasks 22–44), M3 — Bug features (tasks 45–63), M4 — Search, lists and reports (tasks 64–82), M5 — Mail (tasks 83–94), M6 — API contracts (tasks 95–107) (+2 more)

### Community 119 - "server/package.json"
Cohesion: 0.20
Nodes (10): devDependencies, mysql-memory-server@^1.17.0, @types/bcrypt@^6.0.0, @types/nodemailer@^8.0.2, typescript@^5.9.3, vitest@^5.0.5, typescript, vitest (+2 more)

### Community 120 - "compose.test.ts"
Cohesion: 0.53
Nodes (4): compose(), install(), read(), readme()

### Community 121 - "compilerOptions"
Cohesion: 0.20
Nodes (9): compilerOptions, esModuleInterop, forceConsistentCasingInFileNames, module, moduleResolution, noEmit, skipLibCheck, strict (+1 more)

### Community 122 - "bugs/[id]/page.tsx"
Cohesion: 0.09
Nodes (26): dependencies, next@^16.4.6, react@^19.3.1, react-dom@^19.3.1, Comment(), CommentBody(), CommentData, Activity (+18 more)

### Community 123 - "bugzilla-5.2-matrix.md"
Cohesion: 0.22
Nodes (4): Bugzilla 5.2 Reference Inventory — CGI Scripts, email_in.pl, and User Settings, Root CGI scripts and email_in.pl, Row counts, User setting definitions

### Community 124 - "buildCustomFieldsSchema.test.ts"
Cohesion: 0.20
Nodes (10): buildCustomFieldsSchema(), isClear(), all, create(), due, flag, tags, team (+2 more)

### Community 125 - "Typezilla"
Cohesion: 0.22
Nodes (3): Bugzilla 5 Importer, Custom Fields, Typezilla

### Community 126 - "properties.test.ts"
Cohesion: 0.40
Nodes (4): control, controls, flagFns, groupIds

### Community 127 - "fidelity.test-int.ts"
Cohesion: 0.29
Nodes (4): SQL_PATH, statusMappings, targetRows(), targetTables()

### Community 128 - "chartData.ts"
Cohesion: 0.33
Nodes (5): ChartInput, ChartOutput, ChartPoint, epochDay(), isCollectionDue()

### Community 129 - "booleanChart.properties.test.ts"
Cohesion: 0.40
Nodes (4): chart, condition, field, operator

### Community 130 - "locale.test.ts"
Cohesion: 0.50
Nodes (3): NOW, sent, state

### Community 131 - "FlagType"
Cohesion: 0.32
Nodes (8): FlagType, Component, Named, Bug, Fragment summary, Owning-task mapping (plan `docs/plans/pv3-019-parallel-plan.md`), Summary, Transport surface notes

### Community 132 - "Typezilla Parallel Plan — Full Bugzilla Parity (pv2)"
Cohesion: 0.50
Nodes (3): Context for the executing session, Execution notes for the orchestrating session, Typezilla Parallel Plan — Full Bugzilla Parity (pv2)

### Community 137 - "Typezilla Status"
Cohesion: 0.29
Nodes (4): Ops 015 Harness and Hygiene, Phase 5 Cost Results, Parallel Integration Suite, Per-worker Database Schemas

### Community 138 - "Custom Field EAV Storage"
Cohesion: 0.29
Nodes (5): M3 Custom Fields, Runtime Zod Schema Builder, Custom Field EAV Storage, M3 Custom Fields Implementation Brief, M3 Outcome Notes

### Community 140 - "impersonation.test.ts"
Cohesion: 0.25
Nodes (6): ADMIN, adminSession, db, impersonationSession, inject(), TARGET

### Community 141 - "envAuth.ts"
Cohesion: 0.47
Nodes (5): headerName(), headerValue(), resolveEnvUser(), USER_SELECT, AUTH_PROVIDER_ENV

### Community 142 - "M0-M1 Implementation Plan"
Cohesion: 0.29
Nodes (5): M0-M1 Implementation Brief, mysql-memory-server Integration Testing, BugActivity Audit Rows, M0-M1 Implementation Plan, truncateAll Per-test Reset

### Community 143 - "install.sh"
Cohesion: 0.52
Nodes (6): die(), info(), prompt(), install.sh script, success(), warn()

### Community 145 - "allowBuilds"
Cohesion: 0.29
Nodes (6): allowBuilds, bcrypt, esbuild, prisma, @prisma/engines, packages

### Community 146 - "createTaxonomy"
Cohesion: 0.04
Nodes (57): createComponent(), createTaxonomy(), insertBug(), makeBugs(), setup(), authorOwnsAttachment(), editorAuthoredAttachmentOnOthersBug(), insertAttachment() (+49 more)

### Community 147 - "API contract harness (Bugzilla 5.2 parity)"
Cohesion: 0.33
Nodes (5): API contract harness (Bugzilla 5.2 parity), Fixtures, Layout, Recording fixtures from the live 5.2 reference, Running the replay (offline, deterministic)

### Community 148 - "M6 — API contracts"
Cohesion: 0.29
Nodes (7): M6 — API contracts, Wave 28 (depends on 94; extends task 2), Wave 29 (depends on 95–99), Wave 30 (depends on 100), Wave 31 (depends on 102, 103), Wave 32 (depends on 104, 105), Wave 33 (depends on 101, 106)

### Community 149 - "M5 — Mail"
Cohesion: 0.33
Nodes (6): M5 — Mail, Wave 23 (depends on 82), Wave 24 (depends on 83–87), Wave 25 (depends on 88), Wave 26 (depends on 89), Wave 27 (depends on 90–93)

### Community 152 - "M3 — Bug features"
Cohesion: 0.29
Nodes (7): M3 — Bug features, Wave 13 (depends on 44), Wave 14 (depends on 45–52), Wave 15 (depends on 53), Wave 16 (depends on 56–59), Wave 17 (depends on 60), Wave 18 (depends on 54–62)

### Community 153 - "migration20-parity-fields.test-int.ts"
Cohesion: 0.40
Nodes (4): migrationDirs(), MIGRATIONS_DIR, SCRATCH_DB, seedAtMigration19()

### Community 154 - "scripts"
Cohesion: 0.40
Nodes (5): scripts, dev, import, seed, test:integration

### Community 155 - "Importer fidelity harness (M0 task 3)"
Cohesion: 0.40
Nodes (4): Current state: MINIMAL DEV FIXTURE (intentionally red), Importer fidelity harness (M0 task 3), Regenerating the reference dump, Running

### Community 156 - "next"
Cohesion: 0.09
Nodes (14): config, SiblingPatch, ToolAttachment, ToolsResponse, BugTreePage(), DependencyTree, TreeBranch(), TreeNode (+6 more)

### Community 157 - "Bugzilla 5.2 Parity Matrix — Index"
Cohesion: 0.40
Nodes (5): Assessment progress, Bugzilla 5.2 Parity Matrix — Index, Owning milestone/task explanation, Scope definitions, Status of this index

### Community 159 - "chartData.test.ts"
Cohesion: 0.40
Nodes (3): ChartInput, ChartLogic, Point

### Community 160 - "scheduler.ts"
Cohesion: 0.21
Nodes (18): Session, getPreferencesForUsers(), buildWhineMail(), claimTick(), MAIL_COLUMNS, nagStaleAssignees(), periodSlot(), releaseTick() (+10 more)

### Community 161 - "server/tsconfig.json"
Cohesion: 0.50
Nodes (3): extends, include, ../../tsconfig.base.json

### Community 163 - "migration31-auth-provider.test-int.ts"
Cohesion: 0.40
Nodes (5): dirs(), migrateAll(), MIGRATIONS_DIR, SCHEMA_FILE, SCRATCH_DB

### Community 164 - "M7 Notifications Brief"
Cohesion: 0.50
Nodes (3): Bugmail Composer, Email Preferences, M7 Notifications Brief

### Community 165 - "quicksearch.ts"
Cohesion: 0.38
Nodes (5): ChartField, FIELDS, isField(), parseQuickSearch(), SearchClause

### Community 166 - "shared/tsconfig.json"
Cohesion: 0.50
Nodes (3): extends, include, ../../tsconfig.base.json

### Community 177 - "enabled.test.ts"
Cohesion: 0.50
Nodes (3): ENV_KEYS, load(), saved

### Community 178 - "massChange.ts"
Cohesion: 0.18
Nodes (9): CodedHttpError, invalidToken(), massChangeRoutes(), massIds, massPatchSchema, alias, CreateBugInput, isoDate (+1 more)

### Community 183 - "M4 — Search, lists and reports"
Cohesion: 0.40
Nodes (5): M4 — Search, lists and reports, Wave 19 (depends on 63), Wave 20 (depends on 64–71), Wave 21 (depends on 72–75), Wave 22 (depends on 76–81)

### Community 185 - "ValidationError"
Cohesion: 0.10
Nodes (39): ValidationError, assertAttachmentSize(), getViewer(), chartData(), createSeries(), deleteSeries(), getSeries(), isAdmin() (+31 more)

### Community 187 - "Typezilla Parallel Plan — Full Bugzilla 5.2 Parity (pv3)"
Cohesion: 0.10
Nodes (20): M0 — Specification and harnesses, M2 — Admin configuration, M7 — Importer and XML completeness, M8 — Final checks, Risks and mitigations, Rules for every subagent prompt, Scope and acceptance criteria, Typezilla Parallel Plan — Full Bugzilla 5.2 Parity (pv3) (+12 more)

## Knowledge Gaps
- **55 isolated node(s):** `RFC-4514`, `RFC-4515`, `RFC-6238`, `../../tsconfig.base.json`, `RFC-4180` (+50 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 1487 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **14 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `prisma` connect `ref_vitest` to `ldap.ts`, `dependencyRepository.ts`, `rest.ts`, `ValidationError`, `ref_vitest`, `NotFoundError`, `ValidationError`, `envAuth.ts`, `createCustomField`, `createTaxonomy`, `BooleanChart`, `bugmail.ts`, `ldap.ts`, `repairs.ts`, `compat.ts`, `createApiKeyFor`, `importWriters.ts`, `cli.ts`, `run.ts`, `migration20-parity-fields.test-int.ts`, `authSecurityHardening.test-int.ts`, `collectstats.ts`, `scheduler.ts`, `flagTypeAdmin.test-int.ts`, `importPreflight.test-int.ts`, `mfaRepository.ts`, `bugLifecycle.test-int.ts`, `standardReportRepository.ts`, `ldapClient.ts`, `context.ts`, `ForbiddenError`, `buglistPreferencesRepository.ts`, `bugmail.ts`, `flagRepository.ts`, `services.test-int.ts`, `UnauthorizedError`, `mfaPolicy.test-int.ts`, `ValidationError`, `params/registry.ts`, `mfaPersistence.test-int.ts`, `requestQueueRepository.ts`, `mailQueueRetention.ts`, `createUser`, `recoveryCounter.test-int.ts`, `siteParams.ts`, `seeAlsoUpdate.test-int.ts`, `bugRepository.ts`, `workflowRepository.ts`, `mfaLockEnforcement.test-int.ts`, `bugGroupVisibilityHardening.test-int.ts`, `authRepository.ts`, `customFieldsParity.test-int.ts`, `depTree.test-int.ts`, `server.ts`, `recoveryAfterFailures.test-int.ts`, `infra/params.ts`, `fidelity.test-int.ts`?**
  _High betweenness centrality (0.077) - this node is a cross-community bridge._
- **Are the 11 inferred relationships involving `insertBug()` (e.g. with `makeBug()` and `makeBug()`) actually correct?**
  _`insertBug()` has 11 INFERRED edges - model-reasoned connections that need verification._
- **What connects `RFC-4514`, `RFC-4515`, `RFC-6238` to the rest of the system?**
  _55 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `ldap.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.12 - nodes in this community are weakly interconnected._
- **Why does `canSeeBug()` connect `permissions/index.ts` to `ForbiddenError`, `ProductGroupControlRecord`, `bugVisibility.test.ts`, `bugmail.ts`, `M1–M8 task index (from `docs/plans/pv3-019-parallel-plan.md`)`, `bugRepository.ts`, `Typezilla Parallel Plan — Full Bugzilla 5.2 Parity (pv3)`, `run.ts`?**
  _High betweenness centrality (0.032) - this node is a cross-community bridge._
- **Should `dependencyRepository.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.08246225319396051 - nodes in this community are weakly interconnected._
- **Why does `ValidationError` connect `ValidationError` to `ldap.ts`, `dependencyRepository.ts`, `rest.ts`, `ValidationError`, `ref_vitest`, `ref_vitest`, `NotFoundError`, `ValidationError`, `createCustomField`, `tabularReport.ts`, `createTaxonomy`, `ldap.ts`, `repairs.ts`, `compat.ts`, `collectstats.ts`, `flagTypeAdmin.test-int.ts`, `mfaRepository.ts`, `ForbiddenError`, `buglistPreferencesRepository.ts`, `flagRepository.ts`, `params/registry.ts`, `createUser`, `bugRepository.ts`, `workflowRepository.ts`, `authRepository.ts`, `depTree.test-int.ts`?**
  _High betweenness centrality (0.029) - this node is a cross-community bridge._