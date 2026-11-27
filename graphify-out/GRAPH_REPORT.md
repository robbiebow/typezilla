# Graph Report - typezilla  (2026-11-26)

## Corpus Check
- 774 files · ~507,379 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 12 file(s) not represented in the graph (top: (none) 6, .example 2, .toml 1)

## Summary
- 4359 nodes · 13020 edges · 185 communities (166 shown, 19 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 309 edges (avg confidence: 0.9)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `5422d357`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- flagRepository.ts
- errors.ts
- rest.ts
- next
- ref_vitest
- buglistFormats.ts
- pv2-018 Task 8 — Extension / REST compatibility recon
- firstParam
- actions.ts
- ref_vitest
- NotFoundError
- bugmailTimeRedaction.test.ts
- e2e/helpers.ts
- requireAuth
- xml.ts
- bugRepository.ts
- tabularReport.ts
- subpathExports.test.ts
- run.ts
- ReportBuilder
- createCustomField
- paramAuth.ts
- repairs.ts
- bugs.ts
- restRoutes
- createUser
- importWriters.ts
- writers/customFields.ts
- m1Attachments.test.ts
- workflow.ts
- transport.ts
- bugs/[id]/page.tsx
- whineRepository.ts
- mysql
- buglistPreferencesRepository.ts
- MysqlSourceReader
- importRun.ts
- attachmentTools.ts
- server/package.json
- mfaRepository.ts
- permissionRepository.ts
- standardReportRepository.ts
- ldapClient.ts
- massChange.ts
- standardReportRepository.ts
- bugExportRepository.ts
- BooleanChart
- writers/m4.ts
- customFieldRepository.ts
- extensions/registry.ts
- MysqlSourceReader
- buglistFormats.ts
- ref_node_fs
- savedSearch.ts
- bz52.web
- Typezilla Rebuild Plan
- siteParams.ts
- replay.contract.test-int.ts
- transform/groups.ts
- bugParityUpdate.test-int.ts
- requestQueueRepository.ts
- mfaPolicy.test-int.ts
- buildCustomFieldsSchema.test.ts
- shadowDb.ts
- attachmentBase.ts
- seeAlsoRepository.ts
- Bugzilla 5.2 Parameter Inventory (Reference Only)
- mailQueueRetention.ts
- schemas/auth.ts
- depTree.test-int.ts
- privateOnlyBugmail.test.ts
- package.json
- shared/package.json
- lookupMap
- cadence.ts
- steps
- schemas/customFields.ts
- product.ts
- sessionHeaders
- accountRecovery.test-int.ts
- permissions/index.ts
- Typezilla Status
- attachmentTools.ts
- envAuth.ts
- mail.ts
- booleanChartSchema
- timeTrackingRepository.ts
- M5 — Mail
- workflowRepository.ts
- customFieldRepository.test-int.ts
- M6 Search and Bug Lists Brief
- retentionScheduler.test.ts
- releaseCheck.ts
- authSecurityHardening.test-int.ts
- startMysqlOnceForWorker
- Bugzilla 5.2 WebService Method Inventory (M0 task 1c)
- pv3 M4 — search, lists, reports, charts, requests, user pages
- mfaLockEnforcement.test-int.ts
- scheduler.ts
- M2 Importer Implementation Brief
- mfaPersistence.test-int.ts
- authRepository.ts
- recoveryAfterFailures.test-int.ts
- createTaxonomy
- bugs/page.tsx
- userPreferenceRepository.ts
- recoveryCounter.test-int.ts
- UnauthorizedError
- fidelity.test-int.ts
- reports/page.tsx
- compilerOptions
- timeTracking.test-int.ts
- search/report.ts
- booleanChart.ts
- search/page.tsx
- services.test-int.ts
- ldapClient.test.ts
- nav/registry.ts
- M1–M8 task index (from `docs/plans/pv3-019-parallel-plan.md`)
- server/package.json
- M2 — Admin configuration
- compilerOptions
- src/index.ts
- bugzilla-5.2-matrix.md
- bugmailVisibility.test.ts
- Typezilla
- parseBug
- ProductGroupControlRecord
- specific/page.tsx
- canSeeBug
- resolveRecipients
- FlagType
- infra/params.ts
- server.ts
- bugGroupVisibilityHardening.test-int.ts
- customFieldsParity.test-int.ts
- exports
- Typezilla Status
- Custom Field EAV Storage
- features/params.ts
- bugsToCSV
- sanityCheck.test-int.ts
- M0-M1 Implementation Plan
- install.sh
- tabularReport.test.ts
- allowBuilds
- createGroupRow
- API contract harness (Bugzilla 5.2 parity)
- M6 — API contracts
- Typezilla Parallel Plan — Full Bugzilla 5.2 Parity (pv3)
- markdown.ts
- layout.tsx
- pv2-018 Task 23 — Bugzilla REST v1 compatibility layer
- M3 — Bug features
- scripts
- Importer fidelity harness (M0 task 3)
- resolveApiKeyUser
- Bugzilla 5.2 Parity Matrix — Index
- seeAlsoUpdate.test-int.ts
- chartData.test.ts
- scheduler.ts
- server/tsconfig.json
- BugVote Model
- customFieldRoutes.test-int.ts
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
- migration20-parity-fields.test-int.ts
- enabled.test.ts
- migration30-whine-claim.test-int.ts
- whines.ts
- PatchBudgetError
- params/registry.test.ts
- parseBugzillaXml
- fieldValues.ts
- impersonation.test.ts

## God Nodes (most connected - your core abstractions)
1. `prisma` - 220 edges
2. `createUser()` - 212 edges
3. `createTaxonomy()` - 188 edges
4. `insertBug()` - 168 edges
5. `ValidationError` - 149 edges
6. `createGroupRow()` - 139 edges
7. `NotFoundError` - 137 edges
8. `buildApp()` - 131 edges
9. `addToGroup()` - 117 edges
10. `createApiKeyFor()` - 103 edges

## Surprising Connections (you probably didn't know these)
- `Corrections made during orchestrator verification` --references--> `BugStatus`  [INFERRED]
  docs/plans/pv3-019-execution.md → packages/shared/src/workflow/index.ts
- `Remaining review follow-ups` --references--> `BugChildTable`  [INFERRED]
  docs/plans/pv3-019-execution.md → apps/server/src/sanity/queries.ts
- `Remaining review follow-ups` --references--> `BugIdColumn`  [INFERRED]
  docs/plans/pv3-019-execution.md → apps/server/src/sanity/queries.ts
- `M3 task 53 + 52 — schema slice and importer M3 (2026-11-22)` --references--> `toApiBug()`  [INFERRED]
  docs/plans/pv3-019-execution.md → apps/server/src/repositories/bugRepository.ts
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

## Communities (185 total, 19 thin omitted)

### Community 0 - "flagRepository.ts"
Cohesion: 0.08
Nodes (38): ActorContext, currentActor(), currentRequestId(), runWithActor(), storage, sendBugMail(), ActivityChange, activityEntry() (+30 more)

### Community 1 - "errors.ts"
Cohesion: 0.11
Nodes (26): addDependency(), buildDirectionTree(), deepestLevel(), DependencyTree, DependencyTreeNode, DependencyTreeOptions, expandNode(), getDependencyTree() (+18 more)

### Community 2 - "rest.ts"
Cohesion: 0.05
Nodes (56): WatchError, getPreferences(), listFieldValues(), listKeywords(), addWatch(), getWatchers(), getWatching(), removeWatch() (+48 more)

### Community 3 - "next"
Cohesion: 0.08
Nodes (17): config, AttachmentPage(), SiblingPatch, ToolAttachment, ToolsResponse, BugTreePage(), DependencyTree, TreeBranch() (+9 more)

### Community 4 - "ref_vitest"
Cohesion: 0.06
Nodes (39): buildApp(), firstHeader(), loggerConfig(), normalize(), resolveClientIp(), loginAs(), attachmentFixture(), hiddenAttachment() (+31 more)

### Community 5 - "buglistFormats.ts"
Cohesion: 0.18
Nodes (15): buglistLongHtml(), fieldRow(), LongBug, LongBugAttachment, LongBugComment, htmlEscape(), icsLine(), icsText() (+7 more)

### Community 6 - "pv2-018 Task 8 — Extension / REST compatibility recon"
Cohesion: 0.20
Nodes (9): 1.2 `/rest/*` in `apps/server/src/routes/products.ts`, 1.3 Non-`/rest` in `apps/server/src/routes/auth.ts`, 1. Current HTTP surface (authoritative line numbers), 6. Recommendations (cheap aliases vs intentional deviations), 7. Open questions for the orchestrator / Task 23, 8. Task 23 outcome (implemented), Explicitly out of scope (per the parallel plan), Keep as intentional deviations (document, don't implement) (+1 more)

### Community 7 - "firstParam"
Cohesion: 0.07
Nodes (67): Classification, ClassificationsPage(), CustomFieldsPage(), Named, FlagTypesPage(), Keyword, KeywordsPage(), ParamRow (+59 more)

### Community 8 - "actions.ts"
Cohesion: 0.09
Nodes (67): ActivatePage(), ProfilePage(), SETTING_LABEL_KEYS, UserPreference, addCcAction(), addCommentAction(), addDependencyAction(), addSeeAlsoAction() (+59 more)

### Community 9 - "ref_vitest"
Cohesion: 0.04
Nodes (45): adapter, primary, prisma, clearSentMails(), getSentMails(), setPreference(), createComponent(), createProduct() (+37 more)

### Community 10 - "NotFoundError"
Cohesion: 0.06
Nodes (80): ConflictError, NotFoundError, deleteBug(), mapAliasConflict(), createClassification(), deleteClassification(), listClassifications(), updateClassification() (+72 more)

### Community 12 - "e2e/helpers.ts"
Cohesion: 0.06
Nodes (37): lockFree(), getActivationToken(), ADMIN, API, loginAs(), PASSWORD, USER, bugIds (+29 more)

### Community 13 - "requireAuth"
Cohesion: 0.06
Nodes (52): ForbiddenError, ValidationError, fastify, FastifyRequest, requireAuth(), assertAttachmentSize(), listAllBugs(), assertInvolved() (+44 more)

### Community 14 - "xml.ts"
Cohesion: 0.09
Nodes (24): ATTACHMENT_CONTAINERS, ATTACHMENT_SCALARS, AttachmentRow, BUG_CONTAINERS, BUG_SCALARS, BugRow, buildTree(), CcRow (+16 more)

### Community 15 - "bugRepository.ts"
Cohesion: 0.04
Nodes (53): InvalidReferenceError, MidairCollisionError, WorkflowError, runBugAfterUpdateHooks(), applyBugUpdate(), assertChangeParams(), assertGroupChangeAllowed(), assertMilestoneInProduct() (+45 more)

### Community 16 - "tabularReport.ts"
Cohesion: 0.14
Nodes (24): RFC-4180, aggregateRows(), chartHeight(), crc32(), CRC_TABLE, csvEscape(), encodePng(), escapeXml() (+16 more)

### Community 17 - "subpathExports.test.ts"
Cohesion: 0.39
Nodes (4): canCast(), exceedsBudget(), remainingBudget(), shouldAutoConfirm()

### Community 18 - "run.ts"
Cohesion: 0.09
Nodes (37): PreflightError, DRY_RUN_TABLES, ImportStageError, runImport(), mapCommentTags(), mapFlagTarget(), mapGroupInheritance(), planParameters() (+29 more)

### Community 19 - "ReportBuilder"
Cohesion: 0.06
Nodes (22): EntityCounts, ImportReport, ImportWarning, ReportBuilder, loadParamsTransform(), loadValuesTransform(), loadValuesWriter(), statusRows (+14 more)

### Community 20 - "createCustomField"
Cohesion: 0.22
Nodes (9): createCustomField(), mkFields(), mkFields(), cfActivity(), mkBool(), mkDate(), mkMulti(), mkSelect() (+1 more)

### Community 21 - "paramAuth.ts"
Cohesion: 0.11
Nodes (20): AuthProvider, fastify, FastifyInstance, getAuthProvider(), ldapEnvConfig(), parseRoleMap(), LDAP_PARAMS, RADIUS_PARAMS (+12 more)

### Community 22 - "repairs.ts"
Cohesion: 0.14
Nodes (21): ascending(), bugIdsWhere(), runSanityChecks(), SanityProblem, BUG_CHILD_TABLES, BugChildTable, BugIdColumn, deleteOrphanedRows() (+13 more)

### Community 23 - "bugs.ts"
Cohesion: 0.08
Nodes (28): ACTIVITY_FIELD_NAMES, ActivityLookups, ActivityRow, EMAIL_FIELDS, mapActivity(), BugRow, attachIdFromExtraData(), CommentRow (+20 more)

### Community 24 - "restRoutes"
Cohesion: 0.06
Nodes (92): recordActivity(), assertAttachmentVisible(), authorizeAttachmentEdit(), deleteAttachment(), FIELD_NAMES, getAttachment(), isAdminMember(), listAttachments() (+84 more)

### Community 25 - "createUser"
Cohesion: 0.04
Nodes (39): seedUser(), createApiKeyFor(), createUser(), authed(), defaultPreferences, apiHeaders(), authHeaders(), authHeaders() (+31 more)

### Community 26 - "importWriters.ts"
Cohesion: 0.11
Nodes (29): bugBatch(), Ctx, fetchFixtureBlob(), FIXTURE_BLOBS, importAttachments(), importBugs(), importTaxonomy(), importThroughBugs() (+21 more)

### Community 27 - "writers/customFields.ts"
Cohesion: 0.11
Nodes (19): SourceReader, CustomFieldType, inferType(), isBoolean(), isDate(), mapFieldType(), MappedFieldType, MergedOption (+11 more)

### Community 28 - "m1Attachments.test.ts"
Cohesion: 0.21
Nodes (8): AttachmentRow, mapAttachment(), AttachmentInput, writeAttachment(), harness(), lookups, lookups, row

### Community 29 - "workflow.ts"
Cohesion: 0.07
Nodes (22): BugLookups, mapBug(), mapBugTime(), MappedSeeAlso, SeeAlsoRow, Ctx, KNOWN_RESOLUTIONS, KNOWN_STATUSES (+14 more)

### Community 30 - "transport.ts"
Cohesion: 0.15
Nodes (21): claimable(), createEnvTransport(), deliver(), flushMailQueue(), getTransport(), isOn(), MailTransport, readParam() (+13 more)

### Community 31 - "bugs/[id]/page.tsx"
Cohesion: 0.07
Nodes (40): CustomFieldInputs(), Comment(), CommentBody(), CommentData, EDITABLE_RESOLUTIONS, EditBug, EditForm(), EditProductOption (+32 more)

### Community 32 - "whineRepository.ts"
Cohesion: 0.15
Nodes (21): getSetting(), getSettingValue(), listSettings(), SELECT, setSettingDefault(), searchUsers(), assertCatalogValue(), adminDeleteWhine() (+13 more)

### Community 33 - "mysql"
Cohesion: 0.05
Nodes (37): context, dockerfile, mailpit, mysql, DATABASE_URL, HOST, MYSQL_DATABASE, MYSQL_PASSWORD (+29 more)

### Community 34 - "buglistPreferencesRepository.ts"
Cohesion: 0.18
Nodes (12): BuglistPreferences, BuglistPreferencesPatch, BuglistSortKey, decodeColumns(), decodeSort(), getBuglistPreferences(), updateBuglistPreferences(), buglistPreferencesRoutes() (+4 more)

### Community 35 - "MysqlSourceReader"
Cohesion: 0.07
Nodes (30): CliDeps, defaultSource(), errorText(), issueLines(), Out, printReport(), runCli(), Source (+22 more)

### Community 36 - "importRun.ts"
Cohesion: 0.06
Nodes (35): failingSource(), fakeSource(), FakeSourceOptions, fullColumns(), Row, SchemaColumn, fixtureSql(), FROZEN (+27 more)

### Community 37 - "attachmentTools.ts"
Cohesion: 0.09
Nodes (24): byteLength(), diffPostImages(), displayPath(), escapeHtml(), fileKey(), FileState, hunkHeader(), InterdiffOptions (+16 more)

### Community 38 - "server/package.json"
Cohesion: 0.08
Nodes (34): dependencies, bcrypt@^6.0.0, fastify@^5.12.7, @fastify/cookie@^11.1.3, @fastify/multipart@^10.1.5, @fastify/rate-limit@^11.2.1, @fastify/swagger@^9.9.2, @fastify/swagger-ui@^6.1.2 (+26 more)

### Community 39 - "mfaRepository.ts"
Cohesion: 0.11
Nodes (38): base32Decode(), base32Encode(), generateTotpSecret(), otpauthUrl(), totpAt(), RFC-6238, verifyTotp(), verifyTotpStep() (+30 more)

### Community 40 - "permissionRepository.ts"
Cohesion: 0.07
Nodes (47): runMailBeforeSendHooks(), errorEnvelope(), HttpError, registerErrorEnvelope(), showsDebug(), toStatus(), BugChange, isInsider() (+39 more)

### Community 41 - "standardReportRepository.ts"
Cohesion: 0.24
Nodes (5): VisibilityControl, CONTROL_VALUES, distinctIds(), groupsAndOutsideUser(), userIdOutsideGroups()

### Community 42 - "ldapClient.ts"
Cohesion: 0.08
Nodes (38): bind(), boundConnections, cacheKey(), Connection, encodeLength(), enumerated(), integer(), ldapMessage() (+30 more)

### Community 43 - "massChange.ts"
Cohesion: 0.08
Nodes (30): assertTokenSecretConfigured(), canonicalIds(), decode(), encode(), expiresAt(), issueMassToken(), issueUpdateToken(), resolveTokenSecret() (+22 more)

### Community 44 - "standardReportRepository.ts"
Cohesion: 0.07
Nodes (56): CollectResult, collectStats(), isRealCalendarDate(), lockName(), OLD_DATASETS, OPEN_DATASETS, RESOLVED_DATASETS, runCollection() (+48 more)

### Community 45 - "bugExportRepository.ts"
Cohesion: 0.18
Nodes (14): ActivityRow, AttachmentRow, CommentRow, findBug(), exportParams, xmlExportRoutes(), el(), escapeXml() (+6 more)

### Community 46 - "BooleanChart"
Cohesion: 0.08
Nodes (22): createSavedSearch(), createWhine(), assignBugToGroup(), createBugGroupRow(), restrictedPairFixture(), seedDueWhineOn(), authed(), cleanupProductIds (+14 more)

### Community 47 - "writers/m4.ts"
Cohesion: 0.33
Nodes (14): asUtcDate(), BugUserLastVisitRow, CategoryGroupMapRow, NamedqueryFooterLinkRow, NamedqueryGroupMapRow, ProfileSettingRow, SeriesDataRow, seriesDate() (+6 more)

### Community 48 - "customFieldRepository.ts"
Cohesion: 0.13
Nodes (19): afterValue(), beforeValue(), CustomFieldOptionPatch, customFieldOptionPatchSchema, CustomFieldOptionView, CustomFieldPatch, customFieldPatchSchema, CustomValueChange (+11 more)

### Community 49 - "extensions/registry.ts"
Cohesion: 0.10
Nodes (17): bugAfterUpdate, BugAfterUpdateContext, bugBeforeUpdate, BugBeforeUpdateContext, HookHandler, hooks, HookUnregister, HookVetoError (+9 more)

### Community 50 - "MysqlSourceReader"
Cohesion: 0.09
Nodes (17): SourceCharset, isCfName(), OPTIONAL_SOURCE_COLUMNS, OPTIONAL_SOURCE_TABLES, SELECT_ALTERNATES, SOURCE_COLUMNS, SOURCE_KEYS, MysqlSourceReader (+9 more)

### Community 51 - "buglistFormats.ts"
Cohesion: 0.13
Nodes (20): baseUrlFor(), buglistFormatRoutes(), contentType(), Format, formatQuery, FORMATS, parseChart(), REQUIRED_COLUMNS (+12 more)

### Community 52 - "ref_node_fs"
Cohesion: 0.06
Nodes (28): FeatureRouteModule, featureRoutes(), loadFeatureRouteModules(), dirs(), migrateAll(), MIGRATIONS_DIR, SCRATCH_DB, fixtureDir (+20 more)

### Community 53 - "savedSearch.ts"
Cohesion: 0.12
Nodes (12): Condition, convertSavedSearch(), FIELDS, IGNORED, NamedQueryRow, SavedSearchesInput, row, users (+4 more)

### Community 54 - "bz52.web"
Cohesion: 0.09
Nodes (22): context, dockerfile, build, environment, image, tmpfs, volumes, build (+14 more)

### Community 55 - "Typezilla Rebuild Plan"
Cohesion: 0.09
Nodes (18): Permission Engine Design, Typezilla Rebuild Plan, Monorepo Layout, Test Strategy, Bug Workflow State Machine, M2 Identity and Sessions Brief, Permission Property Invariants, M3 Permission Engine Brief (+10 more)

### Community 56 - "siteParams.ts"
Cohesion: 0.21
Nodes (12): DISPLAY_PARAMS, escapeHtml(), fastify, FastifyRequest, isAdmin(), maskEmails(), pathOf(), PUBLIC_PREFIXES (+4 more)

### Community 57 - "replay.contract.test-int.ts"
Cohesion: 0.15
Nodes (17): ContractCase, ContractFixture, loadFixtures(), normalizeVolatile(), typezillaPath(), VOLATILE, VOLATILE_KEYS, ADMIN (+9 more)

### Community 58 - "transform/groups.ts"
Cohesion: 0.19
Nodes (13): CONTROL_VALUES, flattenGroups(), GroupGroupRow, GroupRow, mapGroup(), mapGroupName(), UserGroupRow, mapUser() (+5 more)

### Community 60 - "requestQueueRepository.ts"
Cohesion: 0.21
Nodes (12): GROUP_KEYS, groupKey(), isRequestGroup(), isRequestStatus(), listRequests(), RequestGroup, RequestQueue, RequestQueueQuery (+4 more)

### Community 61 - "mfaPolicy.test-int.ts"
Cohesion: 0.23
Nodes (11): base32Decode(), codeFor(), createAdmin(), enrollAndActivate(), post(), put(), requireMfa(), STEP (+3 more)

### Community 62 - "buildCustomFieldsSchema.test.ts"
Cohesion: 0.20
Nodes (10): buildCustomFieldsSchema(), isClear(), all, create(), due, flag, tags, team (+2 more)

### Community 63 - "shadowDb.ts"
Cohesion: 0.19
Nodes (11): getDatabaseUrl(), registerInfraEffects(), clients, closeShadowClients(), runWithShadow(), SHADOW_MODELS, shadowClientFor(), ShadowConfig (+3 more)

### Community 64 - "attachmentBase.ts"
Cohesion: 0.22
Nodes (13): AttachmentBaseConfig, AttachmentBaseRequest, buildAppBaseRedirect(), buildAttachmentBaseRedirect(), DEFAULT_PORTS, isAttachmentBaseHost(), sameHost(), splitHost() (+5 more)

### Community 65 - "seeAlsoRepository.ts"
Cohesion: 0.11
Nodes (42): applyCreateParams(), createBug(), applyCreateDependencies(), paramFlag(), paramText(), passesGroupParam(), getProductControls(), applySearchDefaults() (+34 more)

### Community 66 - "Bugzilla 5.2 Parameter Inventory (Reference Only)"
Cohesion: 0.11
Nodes (19): Bugzilla 5.2 Parameter Inventory (Reference Only), Counts, Panel: Admin (`Bugzilla/Config/Admin.pm`, sortkey 200) — 4 parameters, Panel: Advanced (`Bugzilla/Config/Advanced.pm`, sortkey 1700) — 4 parameters, Panel: Attachment (`Bugzilla/Config/Attachment.pm`, sortkey 400) — 5 parameters, Panel: Auth (`Bugzilla/Config/Auth.pm`, sortkey 300) — 14 parameters, Panel: BugChange (`Bugzilla/Config/BugChange.pm`, sortkey 500) — 7 parameters, Panel: BugFields (`Bugzilla/Config/BugFields.pm`, sortkey 600) — 10 parameters (+11 more)

### Community 67 - "mailQueueRetention.ts"
Cohesion: 0.26
Nodes (10): cutoffFor(), parseRetentionDays(), pruneMailQueue(), pruneWhineNagState(), retentionEnabled(), runRetention(), startRetentionScheduler(), MAIL (+2 more)

### Community 68 - "schemas/auth.ts"
Cohesion: 0.17
Nodes (13): activateSchema, createApiKeySchema, emailChangeSchema, forgotPasswordSchema, LoginInput, loginSchema, passwordPolicy(), RegisterInput (+5 more)

### Community 69 - "depTree.test-int.ts"
Cohesion: 0.36
Nodes (7): configureDot(), link(), makeBugs(), makeFakeDot(), restrictedDependencyFixture(), threeLevelChain(), twoDeepChain()

### Community 71 - "package.json"
Cohesion: 0.12
Nodes (17): devDependencies, typescript@^5.9.3, vitest@^5.0.5, typescript, vitest, name, packageManager, private (+9 more)

### Community 72 - "shared/package.json"
Cohesion: 0.19
Nodes (12): dependencies, zod@^4.6.7, devDependencies, fast-check@^4.10.2, @types/node@^26.6.6, typescript@^5.9.3, name, private (+4 more)

### Community 73 - "lookupMap"
Cohesion: 0.08
Nodes (34): FlagRow, FlagTargetRow, FlagTypeRow, mapFlag(), mapFlagType(), mapControlValue(), diffVisibility(), GroupControlRow (+26 more)

### Community 74 - "cadence.ts"
Cohesion: 0.27
Nodes (7): isDue(), isoDayOfWeek(), nextDueAfter(), slotOn(), WhineScheduleSpec, daily, load()

### Community 75 - "steps"
Cohesion: 0.09
Nodes (28): runs-on, steps, jobs, e2e, security, test, name, on (+20 more)

### Community 76 - "schemas/customFields.ts"
Cohesion: 0.13
Nodes (15): CUSTOM_FIELD_TYPES, CustomFieldInput, customFieldInputSchema, customFieldNameSchema, CustomFieldOptionInput, customFieldOptionInputSchema, CustomFieldType, customFieldTypeSchema (+7 more)

### Community 77 - "product.ts"
Cohesion: 0.27
Nodes (7): createProductSchema, GROUP_CONTROLS, groupControlSchema, productGroupControlSchema, votePolicySchema, BugVoteCount, castVoteSchema

### Community 78 - "sessionHeaders"
Cohesion: 0.12
Nodes (13): GET(), GET(), FORMATS, GET(), FORMATS, GET(), POST(), POST() (+5 more)

### Community 79 - "accountRecovery.test-int.ts"
Cohesion: 0.11
Nodes (21): TestUser, changeEmail(), failLogins(), login(), loginAsAdmin(), mailTo(), post(), T0 (+13 more)

### Community 80 - "permissions/index.ts"
Cohesion: 0.16
Nodes (14): canConfirmBug(), canEditBug(), canEnterBug(), canSeeComment(), ControlFlag, Controls, GroupIds, hasFlag() (+6 more)

### Community 81 - "Typezilla Status"
Cohesion: 0.17
Nodes (11): M1 Parity Fields and Audit Completeness, M2 Bugzilla 5 Importer, M4 Reports and Whining, M5 Voting, Post-v1 Implementation Plan, M4 Outcome Notes, M4 Reports and Whining Brief, M5 Review Follow-ups (+3 more)

### Community 82 - "attachmentTools.ts"
Cohesion: 0.27
Nodes (13): CodedHttpError, resolveUser(), getSystemParameterValuesFresh(), assertAttachmentVisible(), attachmentMeta(), attachmentToolsRoutes(), authorizeContentViewer(), baseConfig() (+5 more)

### Community 83 - "envAuth.ts"
Cohesion: 0.47
Nodes (5): headerName(), headerValue(), resolveEnvUser(), USER_SELECT, AUTH_PROVIDER_ENV

### Community 84 - "mail.ts"
Cohesion: 0.25
Nodes (5): BuildWhineMailInput, MAIL_ROW_CAP, WhineRow, base, load()

### Community 85 - "booleanChartSchema"
Cohesion: 0.11
Nodes (16): booleanChartSchema, CHART_FIELDS, compileChart(), OPERATORS, one(), single(), chart, condition (+8 more)

### Community 86 - "timeTrackingRepository.ts"
Cohesion: 0.07
Nodes (36): CustomFieldView, AxisDef, buildReportSelect(), combinedReportSelect(), customAxisExtractor(), customGroupValue(), CustomValueRow, makeAxisExtractor() (+28 more)

### Community 87 - "M5 — Mail"
Cohesion: 0.33
Nodes (6): M5 — Mail, Wave 23 (depends on 82), Wave 24 (depends on 83–87), Wave 25 (depends on 88), Wave 26 (depends on 89), Wave 27 (depends on 90–93)

### Community 88 - "workflowRepository.ts"
Cohesion: 0.05
Nodes (44): assertNoStrandedBugs(), getWorkflowDefinition(), pairKey(), saveWorkflowDefinition(), WorkflowDb, 2026-11-20 — M0 Wave 1, Corrections made during orchestrator verification, Delegation outcomes (+36 more)

### Community 89 - "customFieldRepository.test-int.ts"
Cohesion: 0.25
Nodes (11): addCustomFieldOption(), assertField(), assertProductsExist(), assertVisibilityControl(), invalidate(), optionView(), parse(), removeCustomField() (+3 more)

### Community 90 - "M6 Search and Bug Lists Brief"
Cohesion: 0.15
Nodes (9): Whine Scheduler, Boolean Chart Query Builder, CSV Export Function, Quicksearch Parser, Saved Searches, M6 Search and Bug Lists Brief, CSV Export, Grouped-Count Reports (+1 more)

### Community 91 - "retentionScheduler.test.ts"
Cohesion: 0.25
Nodes (7): deleteMany, ENV_KEYS, getSystemParameterValues, load(), saved, startCapturing(), updateMany

### Community 92 - "releaseCheck.ts"
Cohesion: 0.29
Nodes (9): CacheConfig, cacheGet(), cacheKey(), cacheSet(), exchange(), pickServer(), fetchText(), lastAttempt (+1 more)

### Community 93 - "authSecurityHardening.test-int.ts"
Cohesion: 0.24
Nodes (9): base32Decode(), codeFor(), enrollAndActivate(), passwordLoginForMfa(), post(), STEP, T0, totpAt() (+1 more)

### Community 94 - "startMysqlOnceForWorker"
Cohesion: 0.06
Nodes (37): FIXTURE_DIR, fixtureDbName(), loadBugzillaFixture(), scratchDbName(), startMysqlOnceForWorker(), BRIEF_TABLES, Fixture, load() (+29 more)

### Community 95 - "Bugzilla 5.2 WebService Method Inventory (M0 task 1c)"
Cohesion: 0.15
Nodes (13): Bugzilla 5.2 WebService Method Inventory (M0 task 1c), Bugzilla::WebService::Bug, Bugzilla::WebService::BugUserLastVisit, Bugzilla::WebService::Bugzilla, Bugzilla::WebService::Classification, Bugzilla::WebService::Component, Bugzilla::WebService::FlagType, Bugzilla::WebService::Group (+5 more)

### Community 96 - "pv3 M4 — search, lists, reports, charts, requests, user pages"
Cohesion: 0.13
Nodes (14): Checklist, Progress log, pv3 M4 — search, lists, reports, charts, requests, user pages, Scope and reference, Slice order, Wave 1 — request queue (2026-11-25), Wave 2 — most-frequently-reported (2026-11-25), Wave 3 — bug list feeds (2026-11-25) (+6 more)

### Community 97 - "mfaLockEnforcement.test-int.ts"
Cohesion: 0.26
Nodes (10): base32Decode(), codeFor(), enrollAndActivate(), lockOutViaWrongTotp(), passwordLoginForMfa(), post(), STEP, T0 (+2 more)

### Community 99 - "M2 Importer Implementation Brief"
Cohesion: 0.18
Nodes (9): Bugzilla 5 Test Fixture, Golden Import Snapshot, ImportMap Id Mapping, Import Report, M2 Importer Implementation Brief, M2 Outcome Notes, Import Preflight Checks, Source Charset Modes (+1 more)

### Community 100 - "mfaPersistence.test-int.ts"
Cohesion: 0.24
Nodes (9): base32Decode(), codeFor(), enrollAndActivate(), passwordLoginForMfa(), post(), STEP, T0, totpAt() (+1 more)

### Community 101 - "authRepository.ts"
Cohesion: 0.09
Nodes (45): applyRegistrationPolicy(), Complexity, COMPLEXITY_RULES, configuredComplexity(), loginPasswordNeedsChange(), parseRegexpParam(), sessionCookieSettings(), ldapOverrides() (+37 more)

### Community 102 - "recoveryAfterFailures.test-int.ts"
Cohesion: 0.26
Nodes (10): base32Decode(), codeFor(), enrollAndActivate(), fourWrongTotp(), passwordLoginForMfa(), post(), STEP, T0 (+2 more)

### Community 103 - "createTaxonomy"
Cohesion: 0.04
Nodes (68): createTaxonomy(), insertBug(), setControl(), Taxonomy, makeBugs(), setup(), makeBug(), twoBugs() (+60 more)

### Community 104 - "bugs/page.tsx"
Cohesion: 0.16
Nodes (14): BugRow, MassChangeTable(), PRIORITIES, BugListPage(), BuglistPreferences, columnsParam(), resolveColumns(), resolveSort() (+6 more)

### Community 105 - "userPreferenceRepository.ts"
Cohesion: 0.06
Nodes (47): CORE_GROUPS, ensureCoreGroups(), runSeed(), SEED_PASSWORD, BUG_SELECT, listPersonalBugs(), listPersonalRequests(), listPersonalVotes() (+39 more)

### Community 106 - "recoveryCounter.test-int.ts"
Cohesion: 0.24
Nodes (9): base32Decode(), codeFor(), enrollAndActivate(), passwordLoginForMfa(), post(), STEP, T0, totpAt() (+1 more)

### Community 107 - "UnauthorizedError"
Cohesion: 0.16
Nodes (16): INVALID_CREDENTIALS, isLocalAccount(), signInDirectoryAccount(), authenticateRadius(), loginInput, RadiusConfig, attribute(), hidePassword() (+8 more)

### Community 108 - "fidelity.test-int.ts"
Cohesion: 0.29
Nodes (4): SQL_PATH, statusMappings, targetRows(), targetTables()

### Community 109 - "reports/page.tsx"
Cohesion: 0.13
Nodes (16): GROUP_BY_FIELDS, Report, ReportGroup, ReportsPage(), SavedSearch, TabularPage, TabularTable, TimeReport (+8 more)

### Community 110 - "compilerOptions"
Cohesion: 0.18
Nodes (10): compilerOptions, allowJs, incremental, jsx, moduleResolution, plugins, exclude, extends (+2 more)

### Community 111 - "timeTracking.test-int.ts"
Cohesion: 0.22
Nodes (5): Actor, actor(), NULL_TIMES, setupAccess(), TIME_FIELDS

### Community 112 - "search/report.ts"
Cohesion: 0.29
Nodes (7): FieldDef, GROUP_BY_FIELDS, GROUPABLE_CUSTOM_TYPES, groupRows(), ReportGroup, validateGroupBy(), defs

### Community 113 - "booleanChart.ts"
Cohesion: 0.12
Nodes (22): BooleanChartGroup, BugWhere, ChartField, compileCondition(), compileConditionLeaf(), compileCustomCondition(), Condition, conditionSchema (+14 more)

### Community 114 - "search/page.tsx"
Cohesion: 0.15
Nodes (12): BugRow, RunSavedSearchPage(), AdvancedSearchForm(), AdvancedSearchFormProps, ConditionRow, EMPTY_ROW, BugRow, isChartJson() (+4 more)

### Community 115 - "services.test-int.ts"
Cohesion: 0.07
Nodes (24): mysql-memory-server@^1.17.0, bootStandalone(), bootWorkerDb(), defaultDeps, MySQLDB, resolveWorkerId(), schemaNameForWorker(), schemaNameFromUrl() (+16 more)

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

### Community 122 - "src/index.ts"
Cohesion: 0.05
Nodes (34): FeatureCatalog, loadFeatureCatalogs(), mergeFeatureCatalogs(), fromAcceptLanguage(), resolveLocale(), here, referencedKeys(), SRC_ROOTS (+26 more)

### Community 123 - "bugzilla-5.2-matrix.md"
Cohesion: 0.22
Nodes (4): Bugzilla 5.2 Reference Inventory — CGI Scripts, email_in.pl, and User Settings, Root CGI scripts and email_in.pl, Row counts, User setting definitions

### Community 125 - "Typezilla"
Cohesion: 0.22
Nodes (3): Bugzilla 5 Importer, Custom Fields, Typezilla

### Community 126 - "parseBug"
Cohesion: 0.56
Nodes (9): fields(), issue(), literalInt(), makeAccessors(), parseAttachment(), parseBug(), parseBugzillaXmlByBug(), parseComment() (+1 more)

### Community 127 - "ProductGroupControlRecord"
Cohesion: 0.28
Nodes (5): ProductGroupControlRecord, BugVisibilityContext, Ctx, ctx(), reporterAndCc()

### Community 128 - "specific/page.tsx"
Cohesion: 0.29
Nodes (7): BugRow, CLOSED_STATUSES, Comment, commentWordsMatch(), MetaProduct, OPEN_STATUSES, SpecificBugSearchPage()

### Community 129 - "canSeeBug"
Cohesion: 0.18
Nodes (12): M1 — Security and data model, M8 — Final checks, Wave 2 (depends on 3, 5, 7), Wave 37 (depends on 112), Wave 38 (depends on 113–116), Wave 3 (depends on 8–13), Wave 4 (depends on 14, 15), Wave 5 (depends on 17) (+4 more)

### Community 130 - "resolveRecipients"
Cohesion: 0.09
Nodes (16): BugForRecipients, resolveRecipients(), sendMail, state, bug, base, base, Context for the executing session (+8 more)

### Community 131 - "FlagType"
Cohesion: 0.32
Nodes (8): FlagType, Component, Named, Bug, Fragment summary, Owning-task mapping (plan `docs/plans/pv3-019-parallel-plan.md`), Summary, Transport surface notes

### Community 132 - "infra/params.ts"
Cohesion: 0.33
Nodes (6): INFRA_PARAMS, InfraParams, loadInfraParams(), perRequest, readInfraParams(), PARAM_REGISTRY

### Community 133 - "server.ts"
Cohesion: 0.20
Nodes (5): StartOptions, Running, flushMailQueue, Running, startRetentionScheduler

### Community 134 - "bugGroupVisibilityHardening.test-int.ts"
Cohesion: 0.33
Nodes (3): login(), restrictedFixture(), setBugAccessFlags()

### Community 135 - "customFieldsParity.test-int.ts"
Cohesion: 0.38
Nodes (4): adminPost(), authed(), LARGE, mkController()

### Community 136 - "exports"
Cohesion: 0.15
Nodes (13): exports, ./charts/tabularReport, ./i18n, ./import/xml, ./params, ./patch, ./permissions, ./permissions/bugVisibility (+5 more)

### Community 137 - "Typezilla Status"
Cohesion: 0.29
Nodes (4): Ops 015 Harness and Hygiene, Phase 5 Cost Results, Parallel Integration Suite, Per-worker Database Schemas

### Community 138 - "Custom Field EAV Storage"
Cohesion: 0.29
Nodes (5): M3 Custom Fields, Runtime Zod Schema Builder, Custom Field EAV Storage, M3 Custom Fields Implementation Brief, M3 Outcome Notes

### Community 139 - "features/params.ts"
Cohesion: 0.16
Nodes (16): listSystemParameters(), esc(), isSecret(), MASKED_SECRET, nameParams, paramsFeatureRoutes(), putBody, readableValue() (+8 more)

### Community 140 - "bugsToCSV"
Cohesion: 0.23
Nodes (6): bugsToCSV(), cell(), RFC-4180, cell, RFC-4180, RFC-4180

### Community 141 - "sanityCheck.test-int.ts"
Cohesion: 0.33
Nodes (4): authed(), deleteBugIgnoringFks(), makeBug(), makeOrphanedBug()

### Community 142 - "M0-M1 Implementation Plan"
Cohesion: 0.29
Nodes (5): M0-M1 Implementation Brief, mysql-memory-server Integration Testing, BugActivity Audit Rows, M0-M1 Implementation Plan, truncateAll Per-test Reset

### Community 143 - "install.sh"
Cohesion: 0.52
Nodes (6): die(), info(), prompt(), install.sh script, success(), warn()

### Community 145 - "allowBuilds"
Cohesion: 0.29
Nodes (6): allowBuilds, bcrypt, esbuild, prisma, @prisma/engines, packages

### Community 146 - "createGroupRow"
Cohesion: 0.05
Nodes (53): createAttachment(), setSystemParameter(), addToGroup(), createGroupRow(), authed(), decoyFixture(), file(), adminGroup() (+45 more)

### Community 147 - "API contract harness (Bugzilla 5.2 parity)"
Cohesion: 0.33
Nodes (5): API contract harness (Bugzilla 5.2 parity), Fixtures, Layout, Recording fixtures from the live 5.2 reference, Running the replay (offline, deterministic)

### Community 148 - "M6 — API contracts"
Cohesion: 0.29
Nodes (7): M6 — API contracts, Wave 28 (depends on 94; extends task 2), Wave 29 (depends on 95–99), Wave 30 (depends on 100), Wave 31 (depends on 102, 103), Wave 32 (depends on 104, 105), Wave 33 (depends on 101, 106)

### Community 149 - "Typezilla Parallel Plan — Full Bugzilla 5.2 Parity (pv3)"
Cohesion: 0.12
Nodes (15): M0 — Specification and harnesses, M4 — Search, lists and reports, M7 — Importer and XML completeness, Risks and mitigations, Rules for every subagent prompt, Scope and acceptance criteria, Typezilla Parallel Plan — Full Bugzilla 5.2 Parity (pv3), Wave 19 (depends on 63) (+7 more)

### Community 150 - "markdown.ts"
Cohesion: 0.31
Nodes (10): codeToken(), escapeHtml(), isBlockStart(), renderBlocks(), renderCommentMarkdown(), renderInline(), renderLinks(), stripDangerousMarkup() (+2 more)

### Community 151 - "layout.tsx"
Cohesion: 0.38
Nodes (4): ImpersonationBanner(), metadata, RootLayout(), CurrentUser

### Community 152 - "pv2-018 Task 23 — Bugzilla REST v1 compatibility layer"
Cohesion: 0.29
Nodes (6): 1. Auth (Bugzilla credential forms), 2. login / logout / valid_login, 3. Bug routes and response shapes, 4. cc / votes adapters, product / user / field, 5. Intentional deviations (documented, not chased), pv2-018 Task 23 — Bugzilla REST v1 compatibility layer

### Community 153 - "M3 — Bug features"
Cohesion: 0.29
Nodes (7): M3 — Bug features, Wave 13 (depends on 44), Wave 14 (depends on 45–52), Wave 15 (depends on 53), Wave 16 (depends on 56–59), Wave 17 (depends on 60), Wave 18 (depends on 54–62)

### Community 154 - "scripts"
Cohesion: 0.40
Nodes (5): scripts, dev, import, seed, test:integration

### Community 155 - "Importer fidelity harness (M0 task 3)"
Cohesion: 0.40
Nodes (4): Current state: MINIMAL DEV FIXTURE (intentionally red), Importer fidelity harness (M0 task 3), Regenerating the reference dump, Running

### Community 156 - "resolveApiKeyUser"
Cohesion: 0.33
Nodes (6): resolveApiKeyUser(), 2.2 List envelope — `{data,total,limit,offset}` vs `{bugs:[...]}`, 2.3 Field naming — camelCase vs Bugzilla snake_case, 2.4 Auth — `ApiKey` header vs Bugzilla token/key params, 2.5 Login — `/rest/login` does not exist, 2. Cross-cutting shape deltas (the expensive ones)

### Community 157 - "Bugzilla 5.2 Parity Matrix — Index"
Cohesion: 0.40
Nodes (5): Assessment progress, Bugzilla 5.2 Parity Matrix — Index, Owning milestone/task explanation, Scope definitions, Status of this index

### Community 158 - "seeAlsoUpdate.test-int.ts"
Cohesion: 0.24
Nodes (4): authHeaders(), editorFixture(), getBug(), putBug()

### Community 159 - "chartData.test.ts"
Cohesion: 0.40
Nodes (3): ChartInput, ChartLogic, Point

### Community 160 - "scheduler.ts"
Cohesion: 0.16
Nodes (21): Session, getPreferencesForUsers(), buildWhineMail(), claimTick(), MAIL_COLUMNS, nagStaleAssignees(), periodSlot(), releaseTick() (+13 more)

### Community 161 - "server/tsconfig.json"
Cohesion: 0.50
Nodes (3): extends, include, ../../tsconfig.base.json

### Community 163 - "customFieldRoutes.test-int.ts"
Cohesion: 0.40
Nodes (4): authed(), mk(), mkSelect(), useValue()

### Community 164 - "M7 Notifications Brief"
Cohesion: 0.50
Nodes (3): Bugmail Composer, Email Preferences, M7 Notifications Brief

### Community 165 - "quicksearch.ts"
Cohesion: 0.10
Nodes (29): clausesToConditions(), clauseToConditions(), DATE_FIELDS, defaultWords(), EXEC_FIELD_MAP, EXECUTABLE_FIELDS, expandOrTerms(), FIELD_MAP (+21 more)

### Community 166 - "shared/tsconfig.json"
Cohesion: 0.50
Nodes (3): extends, include, ../../tsconfig.base.json

### Community 176 - "migration20-parity-fields.test-int.ts"
Cohesion: 0.40
Nodes (4): migrationDirs(), MIGRATIONS_DIR, SCRATCH_DB, seedAtMigration19()

### Community 177 - "enabled.test.ts"
Cohesion: 0.50
Nodes (3): ENV_KEYS, load(), saved

### Community 178 - "migration30-whine-claim.test-int.ts"
Cohesion: 0.40
Nodes (5): dirs(), migrateAll(), MIGRATIONS_DIR, SCHEMA_FILE, SCRATCH_DB

### Community 181 - "params/registry.test.ts"
Cohesion: 0.50
Nodes (3): EXPECTED, EXPECTED_PANELS, load()

### Community 186 - "fieldValues.ts"
Cohesion: 0.38
Nodes (5): EDITABLE_FIELD_NAMES, EditableFieldName, editableFieldNameSchema, FieldValueInput, fieldValueInputSchema

### Community 188 - "impersonation.test.ts"
Cohesion: 0.25
Nodes (6): ADMIN, adminSession, db, impersonationSession, inject(), TARGET

## Knowledge Gaps
- **55 isolated node(s):** `RFC-2865`, `../../tsconfig.base.json`, `RFC-4180`, `RFC-4180`, `RFC-4180` (+50 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 1591 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **19 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `prisma` connect `ref_vitest` to `flagRepository.ts`, `errors.ts`, `rest.ts`, `infra/params.ts`, `ref_vitest`, `bugGroupVisibilityHardening.test-int.ts`, `customFieldsParity.test-int.ts`, `NotFoundError`, `features/params.ts`, `requireAuth`, `sanityCheck.test-int.ts`, `bugRepository.ts`, `run.ts`, `createGroupRow`, `createCustomField`, `paramAuth.ts`, `repairs.ts`, `restRoutes`, `createUser`, `importWriters.ts`, `transport.ts`, `seeAlsoUpdate.test-int.ts`, `whineRepository.ts`, `scheduler.ts`, `buglistPreferencesRepository.ts`, `MysqlSourceReader`, `importRun.ts`, `customFieldRoutes.test-int.ts`, `mfaRepository.ts`, `permissionRepository.ts`, `ldapClient.ts`, `standardReportRepository.ts`, `bugExportRepository.ts`, `BooleanChart`, `customFieldRepository.ts`, `migration20-parity-fields.test-int.ts`, `extensions/registry.ts`, `buglistFormats.ts`, `siteParams.ts`, `bugParityUpdate.test-int.ts`, `requestQueueRepository.ts`, `mfaPolicy.test-int.ts`, `seeAlsoRepository.ts`, `mailQueueRetention.ts`, `depTree.test-int.ts`, `accountRecovery.test-int.ts`, `envAuth.ts`, `timeTrackingRepository.ts`, `workflowRepository.ts`, `customFieldRepository.test-int.ts`, `authSecurityHardening.test-int.ts`, `mfaLockEnforcement.test-int.ts`, `mfaPersistence.test-int.ts`, `authRepository.ts`, `recoveryAfterFailures.test-int.ts`, `createTaxonomy`, `userPreferenceRepository.ts`, `recoveryCounter.test-int.ts`, `UnauthorizedError`, `fidelity.test-int.ts`, `timeTracking.test-int.ts`, `services.test-int.ts`?**
  _High betweenness centrality (0.082) - this node is a cross-community bridge._
- **Are the 11 inferred relationships involving `insertBug()` (e.g. with `makeBug()` and `makeBug()`) actually correct?**
  _`insertBug()` has 11 INFERRED edges - model-reasoned connections that need verification._
- **What connects `RFC-2865`, `../../tsconfig.base.json`, `RFC-4180` to the rest of the system?**
  _55 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `flagRepository.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.0782608695652174 - nodes in this community are weakly interconnected._
- **Why does `canSeeBug()` connect `canSeeBug` to `permissionRepository.ts`, `standardReportRepository.ts`, `permissions/index.ts`, `run.ts`, `M1–M8 task index (from `docs/plans/pv3-019-parallel-plan.md`)`, `ProductGroupControlRecord`?**
  _High betweenness centrality (0.034) - this node is a cross-community bridge._
- **Should `errors.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.11491935483870967 - nodes in this community are weakly interconnected._
- **Why does `ValidationError` connect `requireAuth` to `flagRepository.ts`, `errors.ts`, `rest.ts`, `ref_vitest`, `NotFoundError`, `features/params.ts`, `sanityCheck.test-int.ts`, `bugRepository.ts`, `createGroupRow`, `createCustomField`, `paramAuth.ts`, `repairs.ts`, `restRoutes`, `createUser`, `whineRepository.ts`, `buglistPreferencesRepository.ts`, `mfaRepository.ts`, `permissionRepository.ts`, `ldapClient.ts`, `standardReportRepository.ts`, `BooleanChart`, `customFieldRepository.ts`, `buglistFormats.ts`, `seeAlsoRepository.ts`, `depTree.test-int.ts`, `timeTrackingRepository.ts`, `workflowRepository.ts`, `customFieldRepository.test-int.ts`, `authRepository.ts`, `createTaxonomy`, `userPreferenceRepository.ts`?**
  _High betweenness centrality (0.030) - this node is a cross-community bridge._