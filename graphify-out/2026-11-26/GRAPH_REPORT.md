# Graph Report - typezilla  (2026-11-26)

## Corpus Check
- 758 files · ~491,413 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 12 file(s) not represented in the graph (top: (none) 6, .example 2, .toml 1)

## Summary
- 4234 nodes · 12765 edges · 184 communities (166 shown, 18 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 307 edges (avg confidence: 0.9)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `1d786557`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- attachmentRepository.ts
- dependencyGraph.ts
- rest.ts
- ValidationError
- ref_vitest
- escape.ts
- voteRepository.ts
- firstParam
- actions.ts
- ref_vitest
- ConflictError
- ValidationError
- e2e/helpers.ts
- errors.ts
- xml.ts
- customFieldRepository.test-int.ts
- tabularReport.ts
- src/index.ts
- cli.ts
- ReportBuilder
- BooleanChart
- paramAuth.ts
- repairs.ts
- bugs.ts
- compat.ts
- createUser
- importWriters.ts
- writers/customFields.ts
- run.ts
- workflow.ts
- voteSearch.test-int.ts
- requireAdmin
- t.ts
- mysql
- buglistPreferencesRepository.ts
- flagTypeAdmin.test-int.ts
- importRun.ts
- attachmentTools.ts
- server/package.json
- mfaRepository.ts
- dependencyRepository.ts
- pv2-018 Task 8 — Extension / REST compatibility recon
- ldapClient.ts
- massChange.ts
- writers/taxonomy.ts
- m1Attachments.test.ts
- permissionRepository.ts
- importRun.ts
- fieldValues.ts
- extensions/registry.ts
- flagRepository.ts
- services.test-int.ts
- ref_node_fs
- buglistLongFormat.ts
- bz52.web
- Typezilla Rebuild Plan
- releaseCheck.ts
- bugUserLastVisitRepository.ts
- transform/groups.ts
- params/registry.ts
- seeAlsoUpdate.test-int.ts
- mfaPolicy.test-int.ts
- requestQueueRepository.ts
- attachmentBase.ts
- 2026-11-20 — M0 Wave 1
- ValidationError
- Bugzilla 5.2 Parameter Inventory (Reference Only)
- mailQueueRetention.ts
- schemas/auth.ts
- createGroupRow
- savedSearch.ts
- package.json
- exports
- lookupMap
- cadence.ts
- steps
- schemas/customFields.ts
- requireAuth
- sessionHeaders
- seeAlsoUpdate.test-int.ts
- permissions/index.ts
- Typezilla Status
- bugs.ts
- transport.ts
- mail.test.ts
- compileChart
- bugRepository.ts
- adminUsers.test.ts
- workflowRepository.ts
- MysqlSourceReader
- M6 Search and Bug Lists Brief
- markdown.ts
- search/columns.ts
- recoveryAfterFailures.test-int.ts
- helpers/db.ts
- Bugzilla 5.2 WebService Method Inventory (M0 task 1c)
- pv3 M4 — search, lists, reports, charts, requests, user pages
- mfaLockEnforcement.test-int.ts
- scheduler.ts
- M2 Importer Implementation Brief
- recoveryCounter.test-int.ts
- authRepository.ts
- ldap.ts
- depTree.test-int.ts
- bugs/page.tsx
- userPreferenceRepository.ts
- i18n.ts
- UnauthorizedError
- ref_node_crypto
- reports/page.tsx
- compilerOptions
- next
- bugmailVisibility.test.ts
- booleanChart.ts
- attachmentTools.ts
- createCustomField
- ldapClient.test.ts
- nav/registry.ts
- M1–M8 task index (from `docs/plans/pv3-019-parallel-plan.md`)
- server/package.json
- M2 — Admin configuration
- compilerOptions
- bugs/[id]/page.tsx
- bugzilla-5.2-matrix.md
- buildCustomFieldsSchema.test.ts
- Typezilla
- authSecurityHardening.test-int.ts
- fidelity.test-int.ts
- userListRepository.ts
- M1 — Security and data model
- resolveRecipients
- FlagType
- enabled.test.ts
- server.ts
- importPrerequisites.test-int.ts
- transitions.test.ts
- search/report.ts
- Typezilla Status
- Custom Field EAV Storage
- shadowDb.ts
- impersonation.test.ts
- bcrypt
- M0-M1 Implementation Plan
- install.sh
- tabularReport.test.ts
- allowBuilds
- createTaxonomy
- API contract harness (Bugzilla 5.2 parity)
- M6 — API contracts
- M5 — Mail
- ical.ts
- M9 Implementation Brief — Web UI
- M3 — Bug features
- customFieldsParity.test-int.ts
- scripts
- Importer fidelity harness (M0 task 3)
- bugmailTimeRedaction.test.ts
- Bugzilla 5.2 Parity Matrix — Index
- customFieldRoutes.test-int.ts
- chartData.test.ts
- scheduler.ts
- server/tsconfig.json
- BugVote Model
- migration29-user-locale.test-int.ts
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
- migration30-whine-claim.test-int.ts
- booleanChart.properties.test.ts
- authProviderDispatch.test-int.ts
- customFieldSearchPerf.test-int.ts
- whines.ts
- M4 — Search, lists and reports
- series.ts
- Typezilla Parallel Plan — Full Bugzilla 5.2 Parity (pv3)

## God Nodes (most connected - your core abstractions)
1. `prisma` - 217 edges
2. `createUser()` - 211 edges
3. `createTaxonomy()` - 187 edges
4. `insertBug()` - 167 edges
5. `ValidationError` - 149 edges
6. `createGroupRow()` - 138 edges
7. `NotFoundError` - 137 edges
8. `buildApp()` - 130 edges
9. `addToGroup()` - 116 edges
10. `restRoutes()` - 101 edges

## Surprising Connections (you probably didn't know these)
- `Wave 4 (depends on 3)` --references--> `LdapAuthProvider`  [INFERRED]
  docs/plans/pv2-018-parallel-plan.md → apps/server/src/auth/providers/ldap.ts
- `Remaining review follow-ups` --references--> `BugChildTable`  [INFERRED]
  docs/plans/pv3-019-execution.md → apps/server/src/sanity/queries.ts
- `Remaining review follow-ups` --references--> `BugIdColumn`  [INFERRED]
  docs/plans/pv3-019-execution.md → apps/server/src/sanity/queries.ts
- `4. cc / votes adapters, product / user / field` --references--> `removeVote()`  [INFERRED]
  docs/plans/pv2-018-task23-compat.md → apps/server/src/repositories/voteRepository.ts
- `2.5 Login — `/rest/login` does not exist` --references--> `createApiKey()`  [INFERRED]
  docs/plans/pv2-018-extension-compat-recon.md → apps/server/src/repositories/authRepository.ts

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

## Communities (184 total, 18 thin omitted)

### Community 0 - "attachmentRepository.ts"
Cohesion: 0.23
Nodes (17): assertAttachmentSize(), assertAttachmentVisible(), authorizeAttachmentEdit(), deleteAttachment(), FIELD_NAMES, isAdminMember(), markObsolete(), setObsolete() (+9 more)

### Community 1 - "dependencyGraph.ts"
Cohesion: 0.08
Nodes (30): resolveUser(), deepestLevel(), DependencyTree, DependencyTreeNode, getDependencyTree(), MAX_TREE_BUGS, parseTreeControls(), buildDependencyGraphDot() (+22 more)

### Community 2 - "rest.ts"
Cohesion: 0.04
Nodes (79): ForbiddenError, WatchError, updateBuglistPreferences(), BugListQuery, listBugs(), ListBugsOptions, orderByInput(), withSeeAlso() (+71 more)

### Community 3 - "ValidationError"
Cohesion: 0.09
Nodes (36): compileBugWhere(), loadDefinitions(), passesGroupParam(), AxisDef, buildReportSelect(), combinedReportSelect(), customAxisExtractor(), customGroupValue() (+28 more)

### Community 4 - "ref_vitest"
Cohesion: 0.07
Nodes (32): buildApp(), firstHeader(), loggerConfig(), normalize(), resolveClientIp(), loginAs(), attachmentFixture(), hiddenAttachment() (+24 more)

### Community 5 - "escape.ts"
Cohesion: 0.19
Nodes (16): baseUrlFor(), buglistFormatRoutes(), contentType(), Format, formatQuery, FORMATS, parseChart(), REQUIRED_COLUMNS (+8 more)

### Community 6 - "voteRepository.ts"
Cohesion: 0.15
Nodes (14): ActorContext, currentActor(), runWithActor(), storage, ActivityChange, activityEntry(), activityValue(), assertApplies() (+6 more)

### Community 7 - "firstParam"
Cohesion: 0.08
Nodes (65): ActivatePage(), Classification, ClassificationsPage(), CustomFieldsPage(), Named, FlagTypesPage(), Keyword, KeywordsPage() (+57 more)

### Community 8 - "actions.ts"
Cohesion: 0.09
Nodes (63): addCcAction(), addCommentAction(), addDependencyAction(), addSeeAlsoAction(), adminCrud(), adoptSessionCookie(), controlField(), createBugAction() (+55 more)

### Community 9 - "ref_vitest"
Cohesion: 0.05
Nodes (36): adapter, primary, prisma, clearSentMails(), getSentMails(), setPreference(), createComponent(), createProduct() (+28 more)

### Community 10 - "ConflictError"
Cohesion: 0.09
Nodes (45): ConflictError, createClassification(), deleteClassification(), listClassifications(), updateClassification(), assertComponent(), assertProduct(), componentInclude (+37 more)

### Community 11 - "ValidationError"
Cohesion: 0.13
Nodes (19): afterValue(), beforeValue(), CustomFieldOptionPatch, customFieldOptionPatchSchema, CustomFieldOptionView, CustomFieldPatch, customFieldPatchSchema, CustomValueChange (+11 more)

### Community 12 - "e2e/helpers.ts"
Cohesion: 0.06
Nodes (33): lockFree(), getActivationToken(), ADMIN, API, loginAs(), PASSWORD, USER, bugIds (+25 more)

### Community 13 - "errors.ts"
Cohesion: 0.16
Nodes (22): NotFoundError, deleteBug(), setBugGroups(), getSetting(), getSettingValue(), listSettings(), SELECT, setSettingDefault() (+14 more)

### Community 14 - "xml.ts"
Cohesion: 0.09
Nodes (37): ATTACHMENT_CONTAINERS, ATTACHMENT_SCALARS, AttachmentRow, BUG_CONTAINERS, BUG_SCALARS, BugRow, buildTree(), CcRow (+29 more)

### Community 15 - "customFieldRepository.test-int.ts"
Cohesion: 0.25
Nodes (11): addCustomFieldOption(), assertField(), assertProductsExist(), assertVisibilityControl(), invalidate(), optionView(), parse(), removeCustomField() (+3 more)

### Community 16 - "tabularReport.ts"
Cohesion: 0.12
Nodes (27): parseChart(), tabularQuery, tabularReportRoutes(), RFC-4180, aggregateRows(), chartHeight(), crc32(), CRC_TABLE (+19 more)

### Community 17 - "src/index.ts"
Cohesion: 0.05
Nodes (32): deriveBugState(), expectTotalsInSync(), reloadBug(), votesSum(), Corrections made during orchestrator verification, VERSION, createAttachmentSchema, alias (+24 more)

### Community 18 - "cli.ts"
Cohesion: 0.06
Nodes (35): CliDeps, defaultSource(), errorText(), issueLines(), Out, printReport(), runCli(), Source (+27 more)

### Community 19 - "ReportBuilder"
Cohesion: 0.07
Nodes (17): EntityCounts, ImportReport, ImportWarning, ReportBuilder, stubContext(), loadParamsTransform(), loadParamsWriter(), loadValuesTransform() (+9 more)

### Community 20 - "BooleanChart"
Cohesion: 0.05
Nodes (32): createSavedSearch(), createWhine(), assignBugToGroup(), createBugGroupRow(), restrictedPairFixture(), seedDueWhineOn(), authed(), cleanupProductIds (+24 more)

### Community 21 - "paramAuth.ts"
Cohesion: 0.11
Nodes (21): AuthProvider, fastify, FastifyInstance, getAuthProvider(), ldapEnvConfig(), parseRoleMap(), LDAP_PARAMS, ldapOverrides() (+13 more)

### Community 22 - "repairs.ts"
Cohesion: 0.14
Nodes (21): ascending(), bugIdsWhere(), runSanityChecks(), SanityProblem, BUG_CHILD_TABLES, BugChildTable, BugIdColumn, deleteOrphanedRows() (+13 more)

### Community 23 - "bugs.ts"
Cohesion: 0.13
Nodes (14): ACTIVITY_FIELD_NAMES, ActivityLookups, EMAIL_FIELDS, mapActivity(), attachIdFromExtraData(), CommentTagRow, mapComment(), mapCommentWorkTime() (+6 more)

### Community 24 - "compat.ts"
Cohesion: 0.09
Nodes (54): currentRequestId(), listAttachments(), addCc(), listCc(), removeCc(), withCustomFields(), withKeywords(), withMyVote() (+46 more)

### Community 25 - "createUser"
Cohesion: 0.04
Nodes (38): seedUser(), createApiKeyFor(), createUser(), authed(), authed(), defaultPreferences, apiHeaders(), authHeaders() (+30 more)

### Community 26 - "importWriters.ts"
Cohesion: 0.12
Nodes (29): bugBatch(), Ctx, fetchFixtureBlob(), FIXTURE_BLOBS, importAttachments(), importBugs(), importTaxonomy(), importThroughBugs() (+21 more)

### Community 27 - "writers/customFields.ts"
Cohesion: 0.09
Nodes (27): CustomFieldType, inferType(), isBoolean(), isDate(), mapFieldType(), MappedFieldType, MergedOption, mergeOptions() (+19 more)

### Community 28 - "run.ts"
Cohesion: 0.12
Nodes (27): PreflightError, DRY_RUN_TABLES, ImportStageError, runImport(), mapCommentTags(), mapFlagTarget(), mapGroupInheritance(), planParameters() (+19 more)

### Community 29 - "workflow.ts"
Cohesion: 0.08
Nodes (20): BugLookups, mapBug(), mapBugTime(), MappedSeeAlso, SeeAlsoRow, KNOWN_RESOLUTIONS, KNOWN_STATUSES, mapResolution() (+12 more)

### Community 30 - "voteSearch.test-int.ts"
Cohesion: 0.36
Nodes (5): authed(), marker(), setup(), setVotes(), votesSum()

### Community 31 - "requireAdmin"
Cohesion: 0.19
Nodes (20): addMember(), assertNoInheritanceCycle(), createGroup(), grantMembership(), removeMember(), requireBless(), setGroupMfaRequirement(), setGroupVisibility() (+12 more)

### Community 32 - "t.ts"
Cohesion: 0.09
Nodes (18): BugDescriptionInput, formatBugDescription(), GUIDED_PLACEHOLDER_KEYS, GUIDED_SECTIONS, meaningful(), Catalog, catalog, en (+10 more)

### Community 33 - "mysql"
Cohesion: 0.05
Nodes (37): context, dockerfile, mailpit, mysql, DATABASE_URL, HOST, MYSQL_DATABASE, MYSQL_PASSWORD (+29 more)

### Community 34 - "buglistPreferencesRepository.ts"
Cohesion: 0.17
Nodes (11): BuglistPreferences, BuglistPreferencesPatch, BuglistSortKey, decodeColumns(), decodeSort(), getBuglistPreferences(), buglistPreferencesRoutes(), preferencesResponse (+3 more)

### Community 35 - "flagTypeAdmin.test-int.ts"
Cohesion: 0.11
Nodes (11): createVersion(), duplicateFixture(), MoveFixture, moveFixture(), anyVersion(), authed(), makeGroupedType(), makeType() (+3 more)

### Community 36 - "importRun.ts"
Cohesion: 0.11
Nodes (21): fakeSource(), FakeSourceOptions, fullColumns(), Row, SchemaColumn, importOptions(), loadCli(), loadPreflight() (+13 more)

### Community 37 - "attachmentTools.ts"
Cohesion: 0.09
Nodes (25): byteLength(), diffPostImages(), displayPath(), escapeHtml(), fileKey(), FileState, hunkHeader(), InterdiffOptions (+17 more)

### Community 38 - "server/package.json"
Cohesion: 0.08
Nodes (34): dependencies, fastify@^5.12.7, @fastify/cookie@^11.1.3, @fastify/multipart@^10.1.5, @fastify/rate-limit@^11.2.1, @fastify/swagger@^9.9.2, @fastify/swagger-ui@^6.1.2, fastify-type-provider-zod@^7.0.0 (+26 more)

### Community 39 - "mfaRepository.ts"
Cohesion: 0.15
Nodes (30): base32Decode(), base32Encode(), generateTotpSecret(), otpauthUrl(), totpAt(), RFC-6238, verifyTotp(), verifyTotpStep() (+22 more)

### Community 40 - "dependencyRepository.ts"
Cohesion: 0.09
Nodes (30): ActivityRow, AttachmentRow, CommentRow, findBug(), isInsider(), loadBugExport(), addDependency(), buildDirectionTree() (+22 more)

### Community 41 - "pv2-018 Task 8 — Extension / REST compatibility recon"
Cohesion: 0.13
Nodes (14): 1.2 `/rest/*` in `apps/server/src/routes/products.ts`, 1.3 Non-`/rest` in `apps/server/src/routes/auth.ts`, 1. Current HTTP surface (authoritative line numbers), 4. Extension-hook seams (the shortlist for Task 18), 6. Recommendations (cheap aliases vs intentional deviations), 7. Open questions for the orchestrator / Task 23, 8. Task 23 outcome (implemented), Explicitly out of scope (per the parallel plan) (+6 more)

### Community 42 - "ldapClient.ts"
Cohesion: 0.15
Nodes (19): bind(), boundConnections, cacheKey(), Connection, encodeLength(), enumerated(), integer(), ldapMessage() (+11 more)

### Community 43 - "massChange.ts"
Cohesion: 0.16
Nodes (21): assertTokenSecretConfigured(), canonicalIds(), decode(), encode(), expiresAt(), issueMassToken(), resolveTokenSecret(), secret() (+13 more)

### Community 44 - "writers/taxonomy.ts"
Cohesion: 0.12
Nodes (18): mapControlValue(), diffVisibility(), GroupControlRow, mapGroupControl(), ClassificationRow, mapClassification(), Named, TaxonomyInput (+10 more)

### Community 45 - "m1Attachments.test.ts"
Cohesion: 0.21
Nodes (8): AttachmentRow, mapAttachment(), AttachmentInput, writeAttachment(), harness(), lookups, lookups, row

### Community 46 - "permissionRepository.ts"
Cohesion: 0.08
Nodes (40): errorEnvelope(), HttpError, registerErrorEnvelope(), showsDebug(), toStatus(), applyCreateParams(), listActivity(), editComment() (+32 more)

### Community 47 - "importRun.ts"
Cohesion: 0.08
Nodes (22): FIXTURE_DIR, fixtureDbName(), loadBugzillaFixture(), startMysqlOnceForWorker(), failingSource(), fixtureSql(), FROZEN, runFixtureImport() (+14 more)

### Community 48 - "fieldValues.ts"
Cohesion: 0.38
Nodes (5): EDITABLE_FIELD_NAMES, EditableFieldName, editableFieldNameSchema, FieldValueInput, fieldValueInputSchema

### Community 49 - "extensions/registry.ts"
Cohesion: 0.07
Nodes (22): bugAfterUpdate, BugAfterUpdateContext, bugBeforeUpdate, BugBeforeUpdateContext, HookHandler, hooks, HookUnregister, HookVetoError (+14 more)

### Community 50 - "flagRepository.ts"
Cohesion: 0.17
Nodes (18): addFlagExclusion(), addFlagInclusion(), addTarget(), FlagTypePatch, removeFlagExclusion(), removeFlagInclusion(), removeTarget(), TargetList (+10 more)

### Community 51 - "services.test-int.ts"
Cohesion: 0.12
Nodes (4): ENV_VARS, PARAMS, radiusAccept(), startRadiusServer()

### Community 52 - "ref_node_fs"
Cohesion: 0.04
Nodes (43): FeatureRouteModule, featureRoutes(), loadFeatureRouteModules(), ContractCase, ContractFixture, loadFixtures(), normalizeVolatile(), typezillaPath() (+35 more)

### Community 53 - "buglistLongFormat.ts"
Cohesion: 0.18
Nodes (16): listAllBugs(), buglistLongFormatRoutes(), longFormatQuery, parseLongFormatChart(), buglistTimeSummaryRoutes(), parseTimeSummaryChart(), timeSummaryQuery, buglistLongHtml() (+8 more)

### Community 54 - "bz52.web"
Cohesion: 0.09
Nodes (22): context, dockerfile, build, environment, image, tmpfs, volumes, build (+14 more)

### Community 55 - "Typezilla Rebuild Plan"
Cohesion: 0.09
Nodes (18): Permission Engine Design, Typezilla Rebuild Plan, Monorepo Layout, Test Strategy, Bug Workflow State Machine, M2 Identity and Sessions Brief, Permission Property Invariants, M3 Permission Engine Brief (+10 more)

### Community 56 - "releaseCheck.ts"
Cohesion: 0.29
Nodes (9): CacheConfig, cacheGet(), cacheKey(), cacheSet(), exchange(), pickServer(), fetchText(), lastAttempt (+1 more)

### Community 57 - "bugUserLastVisitRepository.ts"
Cohesion: 0.27
Nodes (15): assertInvolved(), BUG_SELECT, BugUserLastVisitRow, getLastVisit(), getLastVisits(), insiderEmails(), listLastVisits(), recordLastVisit() (+7 more)

### Community 58 - "transform/groups.ts"
Cohesion: 0.19
Nodes (13): CONTROL_VALUES, flattenGroups(), GroupGroupRow, GroupRow, mapGroup(), mapGroupName(), UserGroupRow, mapUser() (+5 more)

### Community 59 - "params/registry.ts"
Cohesion: 0.07
Nodes (44): headerName(), headerValue(), resolveEnvUser(), USER_SELECT, DISPLAY_PARAMS, escapeHtml(), fastify, FastifyRequest (+36 more)

### Community 60 - "seeAlsoUpdate.test-int.ts"
Cohesion: 0.09
Nodes (25): TestUser, changeEmail(), failLogins(), login(), loginAsAdmin(), post(), T0, base32Decode() (+17 more)

### Community 61 - "mfaPolicy.test-int.ts"
Cohesion: 0.23
Nodes (11): base32Decode(), codeFor(), createAdmin(), enrollAndActivate(), post(), put(), requireMfa(), STEP (+3 more)

### Community 62 - "requestQueueRepository.ts"
Cohesion: 0.21
Nodes (12): GROUP_KEYS, groupKey(), isRequestGroup(), isRequestStatus(), listRequests(), RequestGroup, RequestQueue, RequestQueueQuery (+4 more)

### Community 63 - "attachmentBase.ts"
Cohesion: 0.22
Nodes (13): AttachmentBaseConfig, AttachmentBaseRequest, buildAppBaseRedirect(), buildAttachmentBaseRedirect(), DEFAULT_PORTS, isAttachmentBaseHost(), sameHost(), splitHost() (+5 more)

### Community 64 - "2026-11-20 — M0 Wave 1"
Cohesion: 0.13
Nodes (14): 2026-11-20 — M0 Wave 1, M1 execution and first gate, M2 implementation and working gate, M3 hardening wave and milestone gate (2026-11-25), M3 task 53 + 52 — schema slice and importer M3 (2026-11-22), Next work, Next work, pv3 execution log (+6 more)

### Community 65 - "ValidationError"
Cohesion: 0.16
Nodes (31): ValidationError, recordActivity(), addSeeAlsoUrl(), applyCreateSeeAlso(), assertCanEditAll(), BugLock, isAppError(), listInTx() (+23 more)

### Community 66 - "Bugzilla 5.2 Parameter Inventory (Reference Only)"
Cohesion: 0.11
Nodes (19): Bugzilla 5.2 Parameter Inventory (Reference Only), Counts, Panel: Admin (`Bugzilla/Config/Admin.pm`, sortkey 200) — 4 parameters, Panel: Advanced (`Bugzilla/Config/Advanced.pm`, sortkey 1700) — 4 parameters, Panel: Attachment (`Bugzilla/Config/Attachment.pm`, sortkey 400) — 5 parameters, Panel: Auth (`Bugzilla/Config/Auth.pm`, sortkey 300) — 14 parameters, Panel: BugChange (`Bugzilla/Config/BugChange.pm`, sortkey 500) — 7 parameters, Panel: BugFields (`Bugzilla/Config/BugFields.pm`, sortkey 600) — 10 parameters (+11 more)

### Community 67 - "mailQueueRetention.ts"
Cohesion: 0.13
Nodes (17): cutoffFor(), parseRetentionDays(), pruneMailQueue(), pruneWhineNagState(), retentionEnabled(), runRetention(), startRetentionScheduler(), MAIL (+9 more)

### Community 68 - "schemas/auth.ts"
Cohesion: 0.17
Nodes (13): activateSchema, createApiKeySchema, emailChangeSchema, forgotPasswordSchema, LoginInput, loginSchema, passwordPolicy(), RegisterInput (+5 more)

### Community 69 - "createGroupRow"
Cohesion: 0.04
Nodes (69): createAttachment(), setSystemParameter(), addToGroup(), createGroupRow(), setControl(), Taxonomy, decoyFixture(), file() (+61 more)

### Community 70 - "savedSearch.ts"
Cohesion: 0.21
Nodes (7): Condition, convertSavedSearch(), FIELDS, IGNORED, NamedQueryRow, SavedSearchesInput, lookups

### Community 71 - "package.json"
Cohesion: 0.12
Nodes (17): devDependencies, typescript@^5.9.3, vitest@^5.0.5, typescript, vitest, name, packageManager, private (+9 more)

### Community 72 - "exports"
Cohesion: 0.06
Nodes (31): dependencies, zod@^4.6.7, devDependencies, fast-check@^4.10.2, @types/node@^26.6.6, typescript@^5.9.3, exports, ./charts/tabularReport (+23 more)

### Community 73 - "lookupMap"
Cohesion: 0.19
Nodes (16): FlagRow, FlagTargetRow, FlagTypeRow, mapFlag(), mapFlagType(), lookupMap(), recordMap(), FlagsInput (+8 more)

### Community 74 - "cadence.ts"
Cohesion: 0.27
Nodes (7): isDue(), isoDayOfWeek(), nextDueAfter(), slotOn(), WhineScheduleSpec, daily, load()

### Community 75 - "steps"
Cohesion: 0.09
Nodes (28): runs-on, steps, jobs, e2e, security, test, name, on (+20 more)

### Community 76 - "schemas/customFields.ts"
Cohesion: 0.13
Nodes (15): CUSTOM_FIELD_TYPES, CustomFieldInput, customFieldInputSchema, customFieldNameSchema, CustomFieldOptionInput, customFieldOptionInputSchema, CustomFieldType, customFieldTypeSchema (+7 more)

### Community 77 - "requireAuth"
Cohesion: 0.08
Nodes (30): fastify, FastifyRequest, requireAuth(), listUsersForPicker(), HIDDEN, myBugsRoutes(), quipBody, quipRoutes() (+22 more)

### Community 78 - "sessionHeaders"
Cohesion: 0.10
Nodes (22): GET(), GET(), FORMATS, GET(), FORMATS, GET(), ImpersonationBanner(), metadata (+14 more)

### Community 79 - "seeAlsoUpdate.test-int.ts"
Cohesion: 0.24
Nodes (4): authHeaders(), editorFixture(), getBug(), putBug()

### Community 80 - "permissions/index.ts"
Cohesion: 0.08
Nodes (27): BugVisibilityContext, canSeeBug(), isMemberOf(), canConfirmBug(), canEnterBug(), canSeeComment(), canSeeProduct(), ControlFlag (+19 more)

### Community 81 - "Typezilla Status"
Cohesion: 0.17
Nodes (11): M1 Parity Fields and Audit Completeness, M2 Bugzilla 5 Importer, M4 Reports and Whining, M5 Voting, Post-v1 Implementation Plan, M4 Outcome Notes, M4 Reports and Whining Brief, M5 Review Follow-ups (+3 more)

### Community 82 - "bugs.ts"
Cohesion: 0.10
Nodes (22): ActivityRow, BugRow, CommentRow, BugGroupMapRow, mapBugGroupMap(), BugBatchInput, buildCustomValues(), CommentAttachLink (+14 more)

### Community 83 - "transport.ts"
Cohesion: 0.14
Nodes (22): claimable(), createEnvTransport(), deliver(), flushMailQueue(), getTransport(), isOn(), MailTransport, readParam() (+14 more)

### Community 85 - "compileChart"
Cohesion: 0.15
Nodes (12): booleanChartSchema, CHART_FIELDS, compileChart(), OPERATORS, one(), single(), one(), single() (+4 more)

### Community 86 - "bugRepository.ts"
Cohesion: 0.08
Nodes (55): issueUpdateToken(), InvalidReferenceError, MidairCollisionError, WorkflowError, runBugAfterUpdateHooks(), sendBugMail(), applyBugUpdate(), assertChangeParams() (+47 more)

### Community 87 - "adminUsers.test.ts"
Cohesion: 0.25
Nodes (6): ADMIN, adminSession, db, inject(), plebSession, USER

### Community 88 - "workflowRepository.ts"
Cohesion: 0.16
Nodes (17): invalidateParameterCache(), assertNoStrandedBugs(), getWorkflowDefinition(), pairKey(), saveWorkflowDefinition(), WorkflowDb, DEFAULT_WORKFLOW, ParsedWorkflowDefinition (+9 more)

### Community 89 - "MysqlSourceReader"
Cohesion: 0.14
Nodes (8): isCfName(), MysqlSourceReader, q(), SchemaInfo, decodeText(), SourceCharset, Fixture, openReader()

### Community 90 - "M6 Search and Bug Lists Brief"
Cohesion: 0.15
Nodes (9): Whine Scheduler, Boolean Chart Query Builder, CSV Export Function, Quicksearch Parser, Saved Searches, M6 Search and Bug Lists Brief, CSV Export, Grouped-Count Reports (+1 more)

### Community 91 - "markdown.ts"
Cohesion: 0.31
Nodes (10): codeToken(), escapeHtml(), isBlockStart(), renderBlocks(), renderCommentMarkdown(), renderInline(), renderLinks(), stripDangerousMarkup() (+2 more)

### Community 92 - "search/columns.ts"
Cohesion: 0.33
Nodes (5): COLUMNS, DEFAULT_BUGLIST_COLUMNS, SORTABLE_COLUMNS, sortColumnsQuerySchema, sortDirectionsQuerySchema

### Community 93 - "recoveryAfterFailures.test-int.ts"
Cohesion: 0.26
Nodes (10): base32Decode(), codeFor(), enrollAndActivate(), fourWrongTotp(), passwordLoginForMfa(), post(), STEP, T0 (+2 more)

### Community 94 - "helpers/db.ts"
Cohesion: 0.05
Nodes (47): mysql-memory-server@^1.17.0, bootStandalone(), bootWorkerDb(), defaultDeps, MySQLDB, resolveWorkerId(), schemaNameForWorker(), schemaNameFromUrl() (+39 more)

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

### Community 100 - "recoveryCounter.test-int.ts"
Cohesion: 0.24
Nodes (9): base32Decode(), codeFor(), enrollAndActivate(), passwordLoginForMfa(), post(), STEP, T0, totpAt() (+1 more)

### Community 101 - "authRepository.ts"
Cohesion: 0.10
Nodes (39): applyRegistrationPolicy(), Complexity, COMPLEXITY_RULES, configuredComplexity(), loginPasswordNeedsChange(), parseRegexpParam(), sessionCookieSettings(), activateUser() (+31 more)

### Community 102 - "ldap.ts"
Cohesion: 0.12
Nodes (19): filterAttributes(), LdapFilter, matchesFilter(), parseLdapFilter(), parseOne(), unescapeValue(), values(), attribute() (+11 more)

### Community 103 - "depTree.test-int.ts"
Cohesion: 0.36
Nodes (7): configureDot(), link(), makeBugs(), makeFakeDot(), restrictedDependencyFixture(), threeLevelChain(), twoDeepChain()

### Community 104 - "bugs/page.tsx"
Cohesion: 0.17
Nodes (13): BugRow, MassChangeTable(), PRIORITIES, BugListPage(), BuglistPreferences, columnsParam(), resolveColumns(), resolveSort() (+5 more)

### Community 105 - "userPreferenceRepository.ts"
Cohesion: 0.21
Nodes (21): listPersonalRequests(), listPersonalVotes(), assertKnownSetting(), buildRow(), catalogEntry(), definitionOrThrow(), getUserPreference(), listUserPreferences() (+13 more)

### Community 106 - "i18n.ts"
Cohesion: 0.10
Nodes (18): groupKey(), requesteeLabel(), RequestQueue, RequestRow, RequestsPage(), STATUS_LABEL, FeatureCatalog, loadFeatureCatalogs() (+10 more)

### Community 107 - "UnauthorizedError"
Cohesion: 0.20
Nodes (12): INVALID_CREDENTIALS, isLocalAccount(), signInDirectoryAccount(), authenticateRadius(), loginInput, RadiusConfig, MfaRequiredError, UnauthorizedError (+4 more)

### Community 108 - "ref_node_crypto"
Cohesion: 0.16
Nodes (13): attribute(), hidePassword(), md5(), parseServer(), radiusAuthenticate(), RadiusOptions, challengeRow(), base32Decode() (+5 more)

### Community 109 - "reports/page.tsx"
Cohesion: 0.13
Nodes (16): GROUP_BY_FIELDS, Report, ReportGroup, ReportsPage(), SavedSearch, TabularPage, TabularTable, TimeReport (+8 more)

### Community 110 - "compilerOptions"
Cohesion: 0.18
Nodes (10): compilerOptions, allowJs, incremental, jsx, moduleResolution, plugins, exclude, extends (+2 more)

### Community 111 - "next"
Cohesion: 0.09
Nodes (14): config, SiblingPatch, ToolAttachment, ToolsResponse, BugTreePage(), DependencyTree, TreeBranch(), TreeNode (+6 more)

### Community 113 - "booleanChart.ts"
Cohesion: 0.18
Nodes (14): BooleanChartGroup, BugWhere, compileCondition(), compileCustomCondition(), conditionSchema, customEqualsLeaf(), customRangeLeaf(), Operator (+6 more)

### Community 114 - "attachmentTools.ts"
Cohesion: 0.26
Nodes (12): CodedHttpError, getAttachment(), assertAttachmentVisible(), attachmentMeta(), attachmentToolsRoutes(), authorizeContentViewer(), baseConfig(), decodeUtf8() (+4 more)

### Community 115 - "createCustomField"
Cohesion: 0.22
Nodes (9): createCustomField(), mkFields(), mkFields(), cfActivity(), mkBool(), mkDate(), mkMulti(), mkSelect() (+1 more)

### Community 116 - "ldapClient.test.ts"
Cohesion: 0.33
Nodes (12): encodeLength(), enumerated(), ldapMessage(), ldapResult(), octetString(), parseChildren(), parseTlv(), SearchEvent (+4 more)

### Community 117 - "nav/registry.ts"
Cohesion: 0.36
Nodes (6): navItems, loadNavItems(), NavItemModule, navItemsFor(), NavAudience, NavItem

### Community 118 - "M1–M8 task index (from `docs/plans/pv3-019-parallel-plan.md`)"
Cohesion: 0.20
Nodes (10): M0 — Specification and harnesses (tasks 1–7), M1–M8 task index (from `docs/plans/pv3-019-parallel-plan.md`), M1 — Security and data model (tasks 8–21), M2 — Admin configuration (tasks 22–44), M3 — Bug features (tasks 45–63), M4 — Search, lists and reports (tasks 64–82), M5 — Mail (tasks 83–94), M6 — API contracts (tasks 95–107) (+2 more)

### Community 119 - "server/package.json"
Cohesion: 0.13
Nodes (13): devDependencies, @apidevtools/swagger-parser@^13.1.0, @types/bcrypt@^6.0.0, @types/nodemailer@^8.0.2, typescript@^5.9.3, vitest@^5.0.5, typescript, vitest (+5 more)

### Community 120 - "M2 — Admin configuration"
Cohesion: 0.29
Nodes (7): M2 — Admin configuration, Wave 10 (depends on 33–39), Wave 11 (depends on 40, 41), Wave 12 (depends on 42, 43), Wave 7 (depends on 21; uses task 6), Wave 8 (depends on 22–29), Wave 9 (depends on 30–32)

### Community 121 - "compilerOptions"
Cohesion: 0.20
Nodes (9): compilerOptions, esModuleInterop, forceConsistentCasingInFileNames, module, moduleResolution, noEmit, skipLibCheck, strict (+1 more)

### Community 122 - "bugs/[id]/page.tsx"
Cohesion: 0.06
Nodes (44): dependencies, next@^16.4.6, react@^19.3.1, react-dom@^19.3.1, CustomFieldInputs(), Comment(), CommentBody(), CommentData (+36 more)

### Community 123 - "bugzilla-5.2-matrix.md"
Cohesion: 0.22
Nodes (4): Bugzilla 5.2 Reference Inventory — CGI Scripts, email_in.pl, and User Settings, Root CGI scripts and email_in.pl, Row counts, User setting definitions

### Community 124 - "buildCustomFieldsSchema.test.ts"
Cohesion: 0.20
Nodes (10): buildCustomFieldsSchema(), isClear(), all, create(), due, flag, tags, team (+2 more)

### Community 125 - "Typezilla"
Cohesion: 0.22
Nodes (3): Bugzilla 5 Importer, Custom Fields, Typezilla

### Community 126 - "authSecurityHardening.test-int.ts"
Cohesion: 0.24
Nodes (9): base32Decode(), codeFor(), enrollAndActivate(), passwordLoginForMfa(), post(), STEP, T0, totpAt() (+1 more)

### Community 127 - "fidelity.test-int.ts"
Cohesion: 0.29
Nodes (4): SQL_PATH, statusMappings, targetRows(), targetTables()

### Community 128 - "userListRepository.ts"
Cohesion: 0.20
Nodes (9): BUG_SELECT, listPersonalBugs(), Paged, PersonalBugRole, PersonalBugRow, PersonalRequestRole, PersonalRequestRow, PersonalVoteRow (+1 more)

### Community 129 - "M1 — Security and data model"
Cohesion: 0.33
Nodes (6): M1 — Security and data model, Wave 2 (depends on 3, 5, 7), Wave 3 (depends on 8–13), Wave 4 (depends on 14, 15), Wave 5 (depends on 17), Wave 6 (depends on 16–20)

### Community 130 - "resolveRecipients"
Cohesion: 0.09
Nodes (16): BugForRecipients, resolveRecipients(), sendMail, state, bug, base, base, Context for the executing session (+8 more)

### Community 131 - "FlagType"
Cohesion: 0.32
Nodes (8): FlagType, Component, Named, Bug, Fragment summary, Owning-task mapping (plan `docs/plans/pv3-019-parallel-plan.md`), Summary, Transport surface notes

### Community 132 - "enabled.test.ts"
Cohesion: 0.50
Nodes (3): ENV_KEYS, load(), saved

### Community 133 - "server.ts"
Cohesion: 0.20
Nodes (5): StartOptions, Running, flushMailQueue, Running, startRetentionScheduler

### Community 134 - "importPrerequisites.test-int.ts"
Cohesion: 0.33
Nodes (5): CORE_GROUPS, ensureCoreGroups(), runSeed(), USER_PREFERENCE_CATALOG, CORE

### Community 135 - "transitions.test.ts"
Cohesion: 0.20
Nodes (9): Delegation outcomes, M0 — Specification and harnesses, Wave 1 (parallel), TRANSITIONS, validateTransition(), ALL, EXPECTED, invalidPairs (+1 more)

### Community 136 - "search/report.ts"
Cohesion: 0.29
Nodes (7): FieldDef, GROUP_BY_FIELDS, GROUPABLE_CUSTOM_TYPES, groupRows(), ReportGroup, validateGroupBy(), defs

### Community 137 - "Typezilla Status"
Cohesion: 0.29
Nodes (4): Ops 015 Harness and Hygiene, Phase 5 Cost Results, Parallel Integration Suite, Per-worker Database Schemas

### Community 138 - "Custom Field EAV Storage"
Cohesion: 0.29
Nodes (5): M3 Custom Fields, Runtime Zod Schema Builder, Custom Field EAV Storage, M3 Custom Fields Implementation Brief, M3 Outcome Notes

### Community 139 - "shadowDb.ts"
Cohesion: 0.13
Nodes (16): getDatabaseUrl(), registerInfraEffects(), INFRA_PARAMS, InfraParams, loadInfraParams(), perRequest, readInfraParams(), clients (+8 more)

### Community 140 - "impersonation.test.ts"
Cohesion: 0.25
Nodes (6): ADMIN, adminSession, db, impersonationSession, inject(), TARGET

### Community 141 - "bcrypt"
Cohesion: 0.28
Nodes (6): bcrypt@^6.0.0, SEED_PASSWORD, startMysqlOnce(), API_PORT, globalSetup(), bcrypt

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
Nodes (54): createTaxonomy(), insertBug(), makeBugs(), setup(), authorOwnsAttachment(), editorAuthoredAttachmentOnOthersBug(), insertAttachment(), spies (+46 more)

### Community 147 - "API contract harness (Bugzilla 5.2 parity)"
Cohesion: 0.33
Nodes (5): API contract harness (Bugzilla 5.2 parity), Fixtures, Layout, Recording fixtures from the live 5.2 reference, Running the replay (offline, deterministic)

### Community 148 - "M6 — API contracts"
Cohesion: 0.29
Nodes (7): M6 — API contracts, Wave 28 (depends on 94; extends task 2), Wave 29 (depends on 95–99), Wave 30 (depends on 100), Wave 31 (depends on 102, 103), Wave 32 (depends on 104, 105), Wave 33 (depends on 101, 106)

### Community 149 - "M5 — Mail"
Cohesion: 0.33
Nodes (6): M5 — Mail, Wave 23 (depends on 82), Wave 24 (depends on 83–87), Wave 25 (depends on 88), Wave 26 (depends on 89), Wave 27 (depends on 90–93)

### Community 150 - "ical.ts"
Cohesion: 0.33
Nodes (8): icsLine(), icsText(), icsTimestamp(), icalFeed(), IcalFeedInput, priority(), status(), RFC-5545

### Community 151 - "M9 Implementation Brief — Web UI"
Cohesion: 0.22
Nodes (8): Conventions, Environment variables for apps/web, M9 Implementation Brief — Web UI, New packages in apps/web, Next.js app setup in `apps/web/`, Playwright e2e tests (`apps/web/e2e/`), Playwright setup notes, Scope

### Community 152 - "M3 — Bug features"
Cohesion: 0.29
Nodes (7): M3 — Bug features, Wave 13 (depends on 44), Wave 14 (depends on 45–52), Wave 15 (depends on 53), Wave 16 (depends on 56–59), Wave 17 (depends on 60), Wave 18 (depends on 54–62)

### Community 153 - "customFieldsParity.test-int.ts"
Cohesion: 0.38
Nodes (4): adminPost(), authed(), LARGE, mkController()

### Community 154 - "scripts"
Cohesion: 0.40
Nodes (5): scripts, dev, import, seed, test:integration

### Community 155 - "Importer fidelity harness (M0 task 3)"
Cohesion: 0.40
Nodes (4): Current state: MINIMAL DEV FIXTURE (intentionally red), Importer fidelity harness (M0 task 3), Regenerating the reference dump, Running

### Community 157 - "Bugzilla 5.2 Parity Matrix — Index"
Cohesion: 0.40
Nodes (5): Assessment progress, Bugzilla 5.2 Parity Matrix — Index, Owning milestone/task explanation, Scope definitions, Status of this index

### Community 158 - "customFieldRoutes.test-int.ts"
Cohesion: 0.40
Nodes (4): authed(), mk(), mkSelect(), useValue()

### Community 159 - "chartData.test.ts"
Cohesion: 0.40
Nodes (3): ChartInput, ChartLogic, Point

### Community 160 - "scheduler.ts"
Cohesion: 0.13
Nodes (23): Session, getPreferencesForUsers(), buildWhineMail(), BuildWhineMailInput, MAIL_ROW_CAP, WhineRow, claimTick(), MAIL_COLUMNS (+15 more)

### Community 161 - "server/tsconfig.json"
Cohesion: 0.50
Nodes (3): extends, include, ../../tsconfig.base.json

### Community 163 - "migration29-user-locale.test-int.ts"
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

### Community 176 - "migration30-whine-claim.test-int.ts"
Cohesion: 0.40
Nodes (5): dirs(), migrateAll(), MIGRATIONS_DIR, SCHEMA_FILE, SCRATCH_DB

### Community 177 - "booleanChart.properties.test.ts"
Cohesion: 0.40
Nodes (4): chart, condition, field, operator

### Community 183 - "M4 — Search, lists and reports"
Cohesion: 0.40
Nodes (5): M4 — Search, lists and reports, Wave 19 (depends on 63), Wave 20 (depends on 64–71), Wave 21 (depends on 72–75), Wave 22 (depends on 76–81)

### Community 185 - "series.ts"
Cohesion: 0.07
Nodes (56): CollectResult, collectStats(), isRealCalendarDate(), lockName(), OLD_DATASETS, OPEN_DATASETS, RESOLVED_DATASETS, runCollection() (+48 more)

### Community 187 - "Typezilla Parallel Plan — Full Bugzilla 5.2 Parity (pv3)"
Cohesion: 0.17
Nodes (11): M7 — Importer and XML completeness, M8 — Final checks, Risks and mitigations, Rules for every subagent prompt, Scope and acceptance criteria, Typezilla Parallel Plan — Full Bugzilla 5.2 Parity (pv3), Wave 34 (depends on 107), Wave 35 (depends on 108, 109) (+3 more)

## Knowledge Gaps
- **55 isolated node(s):** `RFC-6238`, `../../tsconfig.base.json`, `RFC-4180`, `../../tsconfig.base.json`, `../../tsconfig.base.json` (+50 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 1530 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **18 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `prisma` connect `ref_vitest` to `attachmentRepository.ts`, `userListRepository.ts`, `rest.ts`, `ValidationError`, `ref_vitest`, `escape.ts`, `importPrerequisites.test-int.ts`, `voteRepository.ts`, `ConflictError`, `shadowDb.ts`, `ValidationError`, `bcrypt`, `errors.ts`, `customFieldRepository.test-int.ts`, `src/index.ts`, `cli.ts`, `createTaxonomy`, `BooleanChart`, `paramAuth.ts`, `repairs.ts`, `compat.ts`, `createUser`, `importWriters.ts`, `customFieldsParity.test-int.ts`, `run.ts`, `customFieldRoutes.test-int.ts`, `requireAdmin`, `scheduler.ts`, `voteSearch.test-int.ts`, `buglistPreferencesRepository.ts`, `flagTypeAdmin.test-int.ts`, `importRun.ts`, `mfaRepository.ts`, `dependencyRepository.ts`, `ldapClient.ts`, `permissionRepository.ts`, `importRun.ts`, `extensions/registry.ts`, `flagRepository.ts`, `authProviderDispatch.test-int.ts`, `customFieldSearchPerf.test-int.ts`, `buglistLongFormat.ts`, `services.test-int.ts`, `series.ts`, `bugUserLastVisitRepository.ts`, `params/registry.ts`, `seeAlsoUpdate.test-int.ts`, `mfaPolicy.test-int.ts`, `requestQueueRepository.ts`, `ValidationError`, `mailQueueRetention.ts`, `createGroupRow`, `requireAuth`, `seeAlsoUpdate.test-int.ts`, `bugs.ts`, `transport.ts`, `bugRepository.ts`, `workflowRepository.ts`, `recoveryAfterFailures.test-int.ts`, `mfaLockEnforcement.test-int.ts`, `recoveryCounter.test-int.ts`, `authRepository.ts`, `ldap.ts`, `depTree.test-int.ts`, `userPreferenceRepository.ts`, `UnauthorizedError`, `createCustomField`, `authSecurityHardening.test-int.ts`, `fidelity.test-int.ts`?**
  _High betweenness centrality (0.101) - this node is a cross-community bridge._
- **Are the 11 inferred relationships involving `insertBug()` (e.g. with `makeBug()` and `makeBug()`) actually correct?**
  _`insertBug()` has 11 INFERRED edges - model-reasoned connections that need verification._
- **What connects `RFC-6238`, `../../tsconfig.base.json`, `RFC-4180` to the rest of the system?**
  _55 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `dependencyGraph.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.08403361344537816 - nodes in this community are weakly interconnected._
- **Why does `Typezilla Parallel Plan — Full Bugzilla 5.2 Parity (pv3)` connect `Typezilla Parallel Plan — Full Bugzilla 5.2 Parity (pv3)` to `M1 — Security and data model`, `transitions.test.ts`, `M6 — API contracts`, `M5 — Mail`, `M4 — Search, lists and reports`, `M2 — Admin configuration`, `M3 — Bug features`?**
  _High betweenness centrality (0.036) - this node is a cross-community bridge._
- **Should `rest.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.041567128523650264 - nodes in this community are weakly interconnected._
- **Why does `canSeeBug()` connect `permissions/index.ts` to `M1 — Security and data model`, `permissionRepository.ts`, `bugRepository.ts`, `M1–M8 task index (from `docs/plans/pv3-019-parallel-plan.md`)`, `Typezilla Parallel Plan — Full Bugzilla 5.2 Parity (pv3)`, `run.ts`?**
  _High betweenness centrality (0.035) - this node is a cross-community bridge._