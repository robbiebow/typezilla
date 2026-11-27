# Graph Report - typezilla  (2026-11-26)

## Corpus Check
- 758 files · ~491,604 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 12 file(s) not represented in the graph (top: (none) 6, .example 2, .toml 1)

## Summary
- 4236 nodes · 12767 edges · 184 communities (162 shown, 22 thin omitted)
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
- buglistFormats.ts
- recordActivity
- firstParam
- actions.ts
- ref_vitest
- ConflictError
- ValidationError
- e2e/helpers.ts
- errors.ts
- xml.ts
- web/package.json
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
- dependencies
- mfaRepository.ts
- bugExportRepository.ts
- bugVisibility.test.ts
- ldapClient.ts
- massChange.ts
- writers/taxonomy.ts
- m1Attachments.test.ts
- permissionRepository.ts
- recorder.ts
- seeAlso/index.ts
- extensions/registry.ts
- flagRepository.ts
- services.test-int.ts
- ref_node_fs
- buglistLongFormat.ts
- bz52.web
- Typezilla Rebuild Plan
- siteParams.ts
- bugUserLastVisitRepository.ts
- transform/groups.ts
- params/registry.ts
- seeAlsoUpdate.test-int.ts
- mfaPolicy.test-int.ts
- requestQueueRepository.ts
- attachmentBase.ts
- 2026-11-20 — M0 Wave 1
- seeAlsoRepository.ts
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
- mfaPersistence.test-int.ts
- permissions/index.ts
- Typezilla Status
- product.ts
- productRoutes
- mail.ts
- compileChart
- bugRepository.ts
- adminUsers.test.ts
- workflowRepository.ts
- MysqlSourceReader
- M6 Search and Bug Lists Brief
- retentionScheduler.test.ts
- booleanChartCustomFields.test.ts
- recoveryAfterFailures.test-int.ts
- helpers/db.ts
- Bugzilla 5.2 WebService Method Inventory (M0 task 1c)
- pv3 M4 — search, lists, reports, charts, requests, user pages
- mfaLockEnforcement.test-int.ts
- scheduler.ts
- M2 Importer Implementation Brief
- openapi.test-int.ts
- authRepository.ts
- ldapFilter.ts
- depTree.test-int.ts
- bugs/page.tsx
- userPreferenceRepository.ts
- envAuth.ts
- UnauthorizedError
- bugmail.test.ts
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
- schemas/bug.ts
- votes.test.ts
- M1 — Security and data model
- resolveRecipients
- FlagType
- enabled.test.ts
- server.ts
- 2. Cross-cutting shape deltas (the expensive ones)
- BugStatus
- search/report.ts
- Typezilla Status
- Custom Field EAV Storage
- src/db.ts
- impersonation.test.ts
- @fastify/swagger
- M0-M1 Implementation Plan
- install.sh
- tabularReport.test.ts
- allowBuilds
- createTaxonomy
- API contract harness (Bugzilla 5.2 parity)
- M6 — API contracts
- M5 — Mail
- M7 — Importer and XML completeness
- M9 Implementation Brief — Web UI
- M3 — Bug features
- @fastify/cookie
- scripts
- Importer fidelity harness (M0 task 3)
- bugmailTimeRedaction.test.ts
- Bugzilla 5.2 Parity Matrix — Index
- @fastify/multipart
- chartData.test.ts
- scheduler.ts
- server/tsconfig.json
- BugVote Model
- @fastify/rate-limit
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
- @fastify/swagger-ui
- booleanChart.properties.test.ts
- openapi-types@^12.1.3
- @prisma/adapter-mariadb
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

## Communities (184 total, 22 thin omitted)

### Community 0 - "attachmentRepository.ts"
Cohesion: 0.11
Nodes (30): assertAttachmentVisible(), authorizeAttachmentEdit(), deleteAttachment(), FIELD_NAMES, isAdminMember(), markObsolete(), setObsolete(), unmarkObsolete() (+22 more)

### Community 1 - "dependencyGraph.ts"
Cohesion: 0.19
Nodes (16): resolveUser(), deepestLevel(), DependencyTree, DependencyTreeNode, getDependencyTree(), MAX_TREE_BUGS, parseTreeControls(), buildDependencyGraphDot() (+8 more)

### Community 2 - "rest.ts"
Cohesion: 0.04
Nodes (88): ForbiddenError, WatchError, getAttachment(), listCc(), BugListQuery, listActivity(), listBugs(), ListBugsOptions (+80 more)

### Community 3 - "ValidationError"
Cohesion: 0.08
Nodes (29): AxisDef, buildReportSelect(), combinedReportSelect(), customAxisExtractor(), customGroupValue(), CustomValueRow, makeAxisExtractor(), Report (+21 more)

### Community 4 - "ref_vitest"
Cohesion: 0.06
Nodes (34): buildApp(), firstHeader(), loggerConfig(), normalize(), resolveClientIp(), createSessionFor(), loginAs(), attachmentFixture() (+26 more)

### Community 5 - "buglistFormats.ts"
Cohesion: 0.08
Nodes (38): baseUrlFor(), buglistFormatRoutes(), contentType(), Format, formatQuery, FORMATS, parseChart(), REQUIRED_COLUMNS (+30 more)

### Community 6 - "recordActivity"
Cohesion: 0.09
Nodes (31): ActorContext, currentActor(), currentRequestId(), runWithActor(), storage, ActivityChange, activityEntry(), activityValue() (+23 more)

### Community 7 - "firstParam"
Cohesion: 0.07
Nodes (68): ActivatePage(), Classification, ClassificationsPage(), CustomFieldsPage(), Named, FlagTypesPage(), Keyword, KeywordsPage() (+60 more)

### Community 8 - "actions.ts"
Cohesion: 0.08
Nodes (65): addCcAction(), addCommentAction(), addDependencyAction(), addSeeAlsoAction(), adminCrud(), adoptSessionCookie(), controlField(), createBugAction() (+57 more)

### Community 9 - "ref_vitest"
Cohesion: 0.05
Nodes (50): CORE_GROUPS, ensureCoreGroups(), prisma, runSeed(), clearSentMails(), getSentMails(), MailTransport, sentMails (+42 more)

### Community 10 - "ConflictError"
Cohesion: 0.09
Nodes (45): ConflictError, mapAliasConflict(), createClassification(), deleteClassification(), listClassifications(), updateClassification(), assertComponent(), assertProduct() (+37 more)

### Community 11 - "ValidationError"
Cohesion: 0.08
Nodes (39): ValidationError, assertAttachmentSize(), addCustomFieldOption(), afterValue(), assertField(), assertProductsExist(), assertVisibilityControl(), beforeValue() (+31 more)

### Community 12 - "e2e/helpers.ts"
Cohesion: 0.09
Nodes (12): getActivationToken(), ADMIN, API, loginAs(), PASSWORD, USER, bugIds, createdBugs (+4 more)

### Community 13 - "errors.ts"
Cohesion: 0.14
Nodes (25): NotFoundError, deleteBug(), setBugGroups(), getSetting(), getSettingValue(), listSettings(), SELECT, setSettingDefault() (+17 more)

### Community 14 - "xml.ts"
Cohesion: 0.09
Nodes (37): ATTACHMENT_CONTAINERS, ATTACHMENT_SCALARS, AttachmentRow, BUG_CONTAINERS, BUG_SCALARS, BugRow, buildTree(), CcRow (+29 more)

### Community 15 - "web/package.json"
Cohesion: 0.12
Nodes (20): @typezilla/shared@workspace:*, devDependencies, mysql2@^3.24.6, @playwright/test@^1.64.1, @types/node@^26.6.5, @types/react@^19.3.0, @types/react-dom@^19.3.0, typescript@^5.9.3 (+12 more)

### Community 16 - "tabularReport.ts"
Cohesion: 0.14
Nodes (24): RFC-4180, aggregateRows(), chartHeight(), crc32(), CRC_TABLE, csvEscape(), encodePng(), escapeXml() (+16 more)

### Community 17 - "src/index.ts"
Cohesion: 0.08
Nodes (14): VERSION, createAttachmentSchema, EditCommentInput, ListCommentsQuery, listCommentsQuerySchema, EDITABLE_FIELD_NAMES, EditableFieldName, editableFieldNameSchema (+6 more)

### Community 18 - "cli.ts"
Cohesion: 0.05
Nodes (39): CliDeps, defaultSource(), errorText(), issueLines(), Out, printReport(), runCli(), Source (+31 more)

### Community 19 - "ReportBuilder"
Cohesion: 0.07
Nodes (20): EntityCounts, ImportReport, ImportWarning, ReportBuilder, MapDb, WriterContext, writeParameters(), invalidateParameterCache() (+12 more)

### Community 20 - "BooleanChart"
Cohesion: 0.06
Nodes (23): createSavedSearch(), assignBugToGroup(), createBugGroupRow(), restrictedPairFixture(), seedDueWhineOn(), authed(), cleanupProductIds, chart (+15 more)

### Community 21 - "paramAuth.ts"
Cohesion: 0.11
Nodes (18): AuthProvider, fastify, FastifyInstance, getAuthProvider(), ldapEnvConfig(), parseRoleMap(), LDAP_PARAMS, RADIUS_PARAMS (+10 more)

### Community 22 - "repairs.ts"
Cohesion: 0.10
Nodes (31): claimable(), createEnvTransport(), deliver(), flushMailQueue(), getTransport(), isOn(), readParam(), send() (+23 more)

### Community 23 - "bugs.ts"
Cohesion: 0.08
Nodes (29): ACTIVITY_FIELD_NAMES, ActivityLookups, ActivityRow, EMAIL_FIELDS, mapActivity(), BugRow, attachIdFromExtraData(), CommentRow (+21 more)

### Community 24 - "compat.ts"
Cohesion: 0.11
Nodes (41): AttachmentUpload, readAttachmentUpload(), body(), bugNames(), COMPAT_COLUMNS, compatRoutes(), parseIdOrAlias(), Query (+33 more)

### Community 25 - "createUser"
Cohesion: 0.04
Nodes (38): FIXTURES_DIR, SeedContext, SEEDS, seedUser(), createApiKeyFor(), createUser(), authed(), authed() (+30 more)

### Community 26 - "importWriters.ts"
Cohesion: 0.12
Nodes (29): bugBatch(), Ctx, fetchFixtureBlob(), FIXTURE_BLOBS, importAttachments(), importBugs(), importTaxonomy(), importThroughBugs() (+21 more)

### Community 27 - "writers/customFields.ts"
Cohesion: 0.09
Nodes (27): CustomFieldType, inferType(), isBoolean(), isDate(), mapFieldType(), MappedFieldType, MergedOption, mergeOptions() (+19 more)

### Community 28 - "run.ts"
Cohesion: 0.09
Nodes (39): PreflightError, DRY_RUN_TABLES, ImportStageError, runImport(), mapCommentTags(), mapFlagTarget(), mapGroupInheritance(), planParameters() (+31 more)

### Community 29 - "workflow.ts"
Cohesion: 0.08
Nodes (20): BugLookups, mapBug(), mapBugTime(), MappedSeeAlso, SeeAlsoRow, KNOWN_RESOLUTIONS, KNOWN_STATUSES, mapResolution() (+12 more)

### Community 30 - "voteSearch.test-int.ts"
Cohesion: 0.36
Nodes (5): authed(), marker(), setup(), setVotes(), votesSum()

### Community 31 - "requireAdmin"
Cohesion: 0.18
Nodes (19): addMember(), assertNoInheritanceCycle(), createGroup(), grantMembership(), removeMember(), requireBless(), setGroupMfaRequirement(), setGroupVisibility() (+11 more)

### Community 32 - "t.ts"
Cohesion: 0.08
Nodes (25): FeatureCatalog, loadFeatureCatalogs(), mergeFeatureCatalogs(), here, referencedKeys(), SRC_ROOTS, tsFiles(), BugDescriptionInput (+17 more)

### Community 33 - "mysql"
Cohesion: 0.05
Nodes (37): context, dockerfile, mailpit, mysql, DATABASE_URL, HOST, MYSQL_DATABASE, MYSQL_PASSWORD (+29 more)

### Community 34 - "buglistPreferencesRepository.ts"
Cohesion: 0.18
Nodes (12): BuglistPreferences, BuglistPreferencesPatch, BuglistSortKey, decodeColumns(), decodeSort(), getBuglistPreferences(), updateBuglistPreferences(), buglistPreferencesRoutes() (+4 more)

### Community 35 - "flagTypeAdmin.test-int.ts"
Cohesion: 0.14
Nodes (10): createProduct(), createVersion(), authed(), mk(), mkSelect(), useValue(), anyVersion(), authed() (+2 more)

### Community 36 - "importRun.ts"
Cohesion: 0.07
Nodes (33): failingSource(), fakeSource(), FakeSourceOptions, fullColumns(), Row, SchemaColumn, fixtureSql(), FROZEN (+25 more)

### Community 37 - "attachmentTools.ts"
Cohesion: 0.09
Nodes (25): byteLength(), diffPostImages(), displayPath(), escapeHtml(), fileKey(), FileState, hunkHeader(), InterdiffOptions (+17 more)

### Community 38 - "dependencies"
Cohesion: 0.13
Nodes (15): dependencies, bcrypt@^6.0.0, fastify@^5.12.7, fastify-type-provider-zod@^7.0.0, nodemailer@^10.2.0, prisma@^7.10.1, @prisma/client@^7.10.1, tsx@^4.23.15 (+7 more)

### Community 39 - "mfaRepository.ts"
Cohesion: 0.12
Nodes (36): base32Decode(), base32Encode(), generateTotpSecret(), otpauthUrl(), totpAt(), RFC-6238, verifyTotp(), verifyTotpStep() (+28 more)

### Community 40 - "bugExportRepository.ts"
Cohesion: 0.18
Nodes (16): ActivityRow, AttachmentRow, CommentRow, findBug(), isInsider(), loadBugExport(), exportParams, xmlExportRoutes() (+8 more)

### Community 41 - "bugVisibility.test.ts"
Cohesion: 0.13
Nodes (10): ProductGroupControlRecord, VisibilityControl, BugVisibilityContext, CONTROL_VALUES, distinctIds(), groupsAndOutsideUser(), userIdOutsideGroups(), Ctx (+2 more)

### Community 42 - "ldapClient.ts"
Cohesion: 0.10
Nodes (30): bind(), boundConnections, cacheKey(), Connection, encodeLength(), enumerated(), integer(), ldapMessage() (+22 more)

### Community 43 - "massChange.ts"
Cohesion: 0.16
Nodes (21): assertTokenSecretConfigured(), canonicalIds(), decode(), encode(), expiresAt(), issueMassToken(), resolveTokenSecret(), secret() (+13 more)

### Community 44 - "writers/taxonomy.ts"
Cohesion: 0.21
Nodes (10): mapControlValue(), diffVisibility(), GroupControlRow, mapGroupControl(), ClassificationRow, Named, TaxonomyInput, writeGroupControls() (+2 more)

### Community 45 - "m1Attachments.test.ts"
Cohesion: 0.20
Nodes (7): AttachmentRow, mapAttachment(), AttachmentInput, harness(), lookups, lookups, row

### Community 46 - "permissionRepository.ts"
Cohesion: 0.08
Nodes (45): MidairCollisionError, runBugAfterUpdateHooks(), runMailBeforeSendHooks(), errorEnvelope(), HttpError, registerErrorEnvelope(), showsDebug(), toStatus() (+37 more)

### Community 47 - "recorder.ts"
Cohesion: 0.17
Nodes (14): ContractCase, ContractFixture, loadFixtures(), normalizeVolatile(), typezillaPath(), VOLATILE, VOLATILE_KEYS, ADMIN (+6 more)

### Community 48 - "seeAlso/index.ts"
Cohesion: 0.26
Nodes (12): classifyTracker(), invalid(), isSeeAlsoUrl(), NormalizedSeeAlsoUrl, normalizeSeeAlsoUrl(), positiveInt(), seeAlsoMutationBodySchema, seeAlsoReplacementSchema (+4 more)

### Community 49 - "extensions/registry.ts"
Cohesion: 0.10
Nodes (17): bugAfterUpdate, BugAfterUpdateContext, bugBeforeUpdate, BugBeforeUpdateContext, HookHandler, hooks, HookUnregister, HookVetoError (+9 more)

### Community 50 - "flagRepository.ts"
Cohesion: 0.17
Nodes (18): addFlagExclusion(), addFlagInclusion(), addTarget(), FlagTypePatch, removeFlagExclusion(), removeFlagInclusion(), removeTarget(), TargetList (+10 more)

### Community 51 - "services.test-int.ts"
Cohesion: 0.08
Nodes (8): Auth, authed(), ENV_VARS, makeBug(), makeMailedBug(), PARAMS, radiusAccept(), startRadiusServer()

### Community 52 - "ref_node_fs"
Cohesion: 0.05
Nodes (30): FeatureRouteModule, featureRoutes(), loadFeatureRouteModules(), SQL_PATH, statusMappings, targetRows(), targetTables(), fixtureDir (+22 more)

### Community 53 - "buglistLongFormat.ts"
Cohesion: 0.29
Nodes (9): listAttachments(), listAllBugs(), buglistLongFormatRoutes(), longFormatQuery, parseLongFormatChart(), buglistTimeSummaryRoutes(), parseTimeSummaryChart(), timeSummaryQuery (+1 more)

### Community 54 - "bz52.web"
Cohesion: 0.09
Nodes (22): context, dockerfile, build, environment, image, tmpfs, volumes, build (+14 more)

### Community 55 - "Typezilla Rebuild Plan"
Cohesion: 0.09
Nodes (18): Permission Engine Design, Typezilla Rebuild Plan, Monorepo Layout, Test Strategy, Bug Workflow State Machine, M2 Identity and Sessions Brief, Permission Property Invariants, M3 Permission Engine Brief (+10 more)

### Community 56 - "siteParams.ts"
Cohesion: 0.21
Nodes (12): DISPLAY_PARAMS, escapeHtml(), fastify, FastifyRequest, isAdmin(), maskEmails(), pathOf(), PUBLIC_PREFIXES (+4 more)

### Community 57 - "bugUserLastVisitRepository.ts"
Cohesion: 0.27
Nodes (15): assertInvolved(), BUG_SELECT, BugUserLastVisitRow, getLastVisit(), getLastVisits(), insiderEmails(), listLastVisits(), recordLastVisit() (+7 more)

### Community 58 - "transform/groups.ts"
Cohesion: 0.18
Nodes (12): CONTROL_VALUES, flattenGroups(), GroupGroupRow, GroupRow, mapGroup(), mapGroupName(), UserGroupRow, mapUser() (+4 more)

### Community 59 - "params/registry.ts"
Cohesion: 0.09
Nodes (25): CacheConfig, cacheGet(), cacheKey(), cacheSet(), exchange(), pickServer(), INFRA_PARAMS, InfraParams (+17 more)

### Community 60 - "seeAlsoUpdate.test-int.ts"
Cohesion: 0.08
Nodes (23): TestUser, base32Decode(), codeFor(), enrollAndActivate(), passwordLoginForMfa(), post(), STEP, T0 (+15 more)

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
Cohesion: 0.12
Nodes (15): 2026-11-20 — M0 Wave 1, M1 execution and first gate, M2 implementation and working gate, M3 hardening wave and milestone gate (2026-11-25), M3 task 53 + 52 — schema slice and importer M3 (2026-11-22), Next work, Next work, pv3 execution log (+7 more)

### Community 65 - "seeAlsoRepository.ts"
Cohesion: 0.15
Nodes (33): applyCreateParams(), paramFlag(), paramInt(), paramText(), passesGroupParam(), applySearchDefaults(), DEFAULT_QUERY_FIELDS, parseDefaultQuery() (+25 more)

### Community 66 - "Bugzilla 5.2 Parameter Inventory (Reference Only)"
Cohesion: 0.11
Nodes (19): Bugzilla 5.2 Parameter Inventory (Reference Only), Counts, Panel: Admin (`Bugzilla/Config/Admin.pm`, sortkey 200) — 4 parameters, Panel: Advanced (`Bugzilla/Config/Advanced.pm`, sortkey 1700) — 4 parameters, Panel: Attachment (`Bugzilla/Config/Attachment.pm`, sortkey 400) — 5 parameters, Panel: Auth (`Bugzilla/Config/Auth.pm`, sortkey 300) — 14 parameters, Panel: BugChange (`Bugzilla/Config/BugChange.pm`, sortkey 500) — 7 parameters, Panel: BugFields (`Bugzilla/Config/BugFields.pm`, sortkey 600) — 10 parameters (+11 more)

### Community 67 - "mailQueueRetention.ts"
Cohesion: 0.26
Nodes (10): cutoffFor(), parseRetentionDays(), pruneMailQueue(), pruneWhineNagState(), retentionEnabled(), runRetention(), startRetentionScheduler(), MAIL (+2 more)

### Community 68 - "schemas/auth.ts"
Cohesion: 0.17
Nodes (13): activateSchema, createApiKeySchema, emailChangeSchema, forgotPasswordSchema, LoginInput, loginSchema, passwordPolicy(), RegisterInput (+5 more)

### Community 69 - "createGroupRow"
Cohesion: 0.04
Nodes (76): createAttachment(), cachedValues, setSystemParameter(), addToGroup(), createGroupRow(), setControl(), Taxonomy, decoyFixture() (+68 more)

### Community 70 - "savedSearch.ts"
Cohesion: 0.19
Nodes (7): Condition, convertSavedSearch(), FIELDS, IGNORED, NamedQueryRow, SavedSearchesInput, lookups

### Community 71 - "package.json"
Cohesion: 0.12
Nodes (17): devDependencies, typescript@^5.9.3, vitest@^5.0.5, typescript, vitest, name, packageManager, private (+9 more)

### Community 72 - "exports"
Cohesion: 0.06
Nodes (31): dependencies, zod@^4.6.7, devDependencies, fast-check@^4.10.2, @types/node@^26.6.6, typescript@^5.9.3, exports, ./charts/tabularReport (+23 more)

### Community 73 - "lookupMap"
Cohesion: 0.12
Nodes (19): FlagRow, FlagTargetRow, FlagTypeRow, mapFlag(), mapFlagType(), FlagsInput, FlagTargetsInput, writeFlags() (+11 more)

### Community 74 - "cadence.ts"
Cohesion: 0.27
Nodes (7): isDue(), isoDayOfWeek(), nextDueAfter(), slotOn(), WhineScheduleSpec, daily, load()

### Community 75 - "steps"
Cohesion: 0.09
Nodes (28): runs-on, steps, jobs, e2e, security, test, name, on (+20 more)

### Community 76 - "schemas/customFields.ts"
Cohesion: 0.12
Nodes (16): CUSTOM_FIELD_TYPES, CustomFieldInput, customFieldInputSchema, customFieldNameSchema, CustomFieldOptionInput, customFieldOptionInputSchema, CustomFieldType, customFieldTypeSchema (+8 more)

### Community 77 - "requireAuth"
Cohesion: 0.08
Nodes (34): fastify, FastifyRequest, requireAuth(), canonicalDefault(), listSystemParameters(), listUsersForPicker(), HIDDEN, myBugsRoutes() (+26 more)

### Community 78 - "sessionHeaders"
Cohesion: 0.10
Nodes (22): GET(), GET(), FORMATS, GET(), FORMATS, GET(), ImpersonationBanner(), metadata (+14 more)

### Community 79 - "mfaPersistence.test-int.ts"
Cohesion: 0.24
Nodes (9): base32Decode(), codeFor(), enrollAndActivate(), passwordLoginForMfa(), post(), STEP, T0, totpAt() (+1 more)

### Community 80 - "permissions/index.ts"
Cohesion: 0.15
Nodes (18): assertMoveAllowed(), BugVisibilityContext, canSeeBug(), isMemberOf(), canConfirmBug(), canEditBug(), canEnterBug(), canSeeProduct() (+10 more)

### Community 81 - "Typezilla Status"
Cohesion: 0.17
Nodes (11): M1 Parity Fields and Audit Completeness, M2 Bugzilla 5 Importer, M4 Reports and Whining, M5 Voting, Post-v1 Implementation Plan, M4 Outcome Notes, M4 Reports and Whining Brief, M5 Review Follow-ups (+3 more)

### Community 82 - "product.ts"
Cohesion: 0.25
Nodes (8): createProductSchema, GROUP_CONTROLS, groupControlSchema, productGroupControlSchema, votePolicySchema, BugVoteCount, castVoteSchema, INT32_MAX

### Community 83 - "productRoutes"
Cohesion: 0.22
Nodes (8): productRoutes(), 1. Auth (Bugzilla credential forms), 2. login / logout / valid_login, 3. Bug routes and response shapes, 4. cc / votes adapters, product / user / field, 5. Intentional deviations (documented, not chased), 6. Test/verification record, pv2-018 Task 23 — Bugzilla REST v1 compatibility layer

### Community 84 - "mail.ts"
Cohesion: 0.25
Nodes (5): BuildWhineMailInput, MAIL_ROW_CAP, WhineRow, base, load()

### Community 85 - "compileChart"
Cohesion: 0.23
Nodes (7): CHART_FIELDS, compileChart(), one(), single(), one(), single(), TIME_FIELDS

### Community 86 - "bugRepository.ts"
Cohesion: 0.06
Nodes (48): issueUpdateToken(), InvalidReferenceError, WorkflowError, applyBugUpdate(), assertChangeParams(), assertGroupChangeAllowed(), assertMilestoneInProduct(), assertOk() (+40 more)

### Community 87 - "adminUsers.test.ts"
Cohesion: 0.25
Nodes (6): ADMIN, adminSession, db, inject(), plebSession, USER

### Community 88 - "workflowRepository.ts"
Cohesion: 0.16
Nodes (16): assertNoStrandedBugs(), getWorkflowDefinition(), pairKey(), saveWorkflowDefinition(), WorkflowDb, DEFAULT_WORKFLOW, ParsedWorkflowDefinition, statusDefSchema (+8 more)

### Community 89 - "MysqlSourceReader"
Cohesion: 0.19
Nodes (4): isCfName(), MysqlSourceReader, q(), SchemaInfo

### Community 90 - "M6 Search and Bug Lists Brief"
Cohesion: 0.15
Nodes (9): Whine Scheduler, Boolean Chart Query Builder, CSV Export Function, Quicksearch Parser, Saved Searches, M6 Search and Bug Lists Brief, CSV Export, Grouped-Count Reports (+1 more)

### Community 91 - "retentionScheduler.test.ts"
Cohesion: 0.25
Nodes (7): deleteMany, ENV_KEYS, getSystemParameterValues, load(), saved, startCapturing(), updateMany

### Community 92 - "booleanChartCustomFields.test.ts"
Cohesion: 0.33
Nodes (4): OPERATORS, cf(), customFields, one()

### Community 93 - "recoveryAfterFailures.test-int.ts"
Cohesion: 0.26
Nodes (10): base32Decode(), codeFor(), enrollAndActivate(), fourWrongTotp(), passwordLoginForMfa(), post(), STEP, T0 (+2 more)

### Community 94 - "helpers/db.ts"
Cohesion: 0.04
Nodes (74): mysql-memory-server@^1.17.0, SEED_PASSWORD, FIXTURE_DIR, fixtureDbName(), loadBugzillaFixture(), bootStandalone(), bootWorkerDb(), defaultDeps (+66 more)

### Community 95 - "Bugzilla 5.2 WebService Method Inventory (M0 task 1c)"
Cohesion: 0.15
Nodes (13): Bugzilla 5.2 WebService Method Inventory (M0 task 1c), Bugzilla::WebService::Bug, Bugzilla::WebService::BugUserLastVisit, Bugzilla::WebService::Bugzilla, Bugzilla::WebService::Classification, Bugzilla::WebService::Component, Bugzilla::WebService::FlagType, Bugzilla::WebService::Group (+5 more)

### Community 96 - "pv3 M4 — search, lists, reports, charts, requests, user pages"
Cohesion: 0.15
Nodes (12): Checklist, Progress log, pv3 M4 — search, lists, reports, charts, requests, user pages, Scope and reference, Slice order, Wave 1 — request queue (2026-11-25), Wave 2 — most-frequently-reported (2026-11-25), Wave 3 — bug list feeds (2026-11-25) (+4 more)

### Community 97 - "mfaLockEnforcement.test-int.ts"
Cohesion: 0.26
Nodes (10): base32Decode(), codeFor(), enrollAndActivate(), lockOutViaWrongTotp(), passwordLoginForMfa(), post(), STEP, T0 (+2 more)

### Community 99 - "M2 Importer Implementation Brief"
Cohesion: 0.18
Nodes (9): Bugzilla 5 Test Fixture, Golden Import Snapshot, ImportMap Id Mapping, Import Report, M2 Importer Implementation Brief, M2 Outcome Notes, Import Preflight Checks, Source Charset Modes (+1 more)

### Community 100 - "openapi.test-int.ts"
Cohesion: 0.33
Nodes (4): @apidevtools/swagger-parser@^13.1.0, collectEnumValues(), EXPECTED, @apidevtools/swagger-parser

### Community 101 - "authRepository.ts"
Cohesion: 0.09
Nodes (40): applyRegistrationPolicy(), Complexity, COMPLEXITY_RULES, configuredComplexity(), loginPasswordNeedsChange(), parseRegexpParam(), sessionCookieSettings(), ldapOverrides() (+32 more)

### Community 102 - "ldapFilter.ts"
Cohesion: 0.24
Nodes (8): filterAttributes(), LdapFilter, matchesFilter(), parseLdapFilter(), parseOne(), unescapeValue(), values(), RFC-4515

### Community 103 - "depTree.test-int.ts"
Cohesion: 0.36
Nodes (7): configureDot(), link(), makeBugs(), makeFakeDot(), restrictedDependencyFixture(), threeLevelChain(), twoDeepChain()

### Community 104 - "bugs/page.tsx"
Cohesion: 0.17
Nodes (13): BugRow, MassChangeTable(), PRIORITIES, BugListPage(), BuglistPreferences, columnsParam(), resolveColumns(), resolveSort() (+5 more)

### Community 105 - "userPreferenceRepository.ts"
Cohesion: 0.12
Nodes (31): BUG_SELECT, listPersonalBugs(), listPersonalRequests(), listPersonalVotes(), Paged, PersonalBugRole, PersonalBugRow, PersonalRequestRole (+23 more)

### Community 106 - "envAuth.ts"
Cohesion: 0.47
Nodes (5): headerName(), headerValue(), resolveEnvUser(), USER_SELECT, AUTH_PROVIDER_ENV

### Community 107 - "UnauthorizedError"
Cohesion: 0.13
Nodes (22): INVALID_CREDENTIALS, isLocalAccount(), signInDirectoryAccount(), authenticateRadius(), loginInput, RadiusConfig, attribute(), hidePassword() (+14 more)

### Community 109 - "reports/page.tsx"
Cohesion: 0.13
Nodes (16): GROUP_BY_FIELDS, Report, ReportGroup, ReportsPage(), SavedSearch, TabularPage, TabularTable, TimeReport (+8 more)

### Community 110 - "compilerOptions"
Cohesion: 0.18
Nodes (10): compilerOptions, allowJs, incremental, jsx, moduleResolution, plugins, exclude, extends (+2 more)

### Community 111 - "next"
Cohesion: 0.08
Nodes (20): config, AttachmentPage(), SiblingPatch, ToolAttachment, ToolsResponse, BugTreePage(), DependencyTree, TreeBranch() (+12 more)

### Community 113 - "booleanChart.ts"
Cohesion: 0.18
Nodes (14): BooleanChartGroup, BugWhere, compileCondition(), compileCustomCondition(), conditionSchema, customEqualsLeaf(), customRangeLeaf(), Operator (+6 more)

### Community 114 - "attachmentTools.ts"
Cohesion: 0.27
Nodes (12): CodedHttpError, getSystemParameterValuesFresh(), assertAttachmentVisible(), attachmentMeta(), attachmentToolsRoutes(), authorizeContentViewer(), baseConfig(), decodeUtf8() (+4 more)

### Community 115 - "createCustomField"
Cohesion: 0.06
Nodes (18): createCustomField(), invalidate(), authedHeaders(), seed(), mkFields(), authHeaders(), mkFields(), authHeaders() (+10 more)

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
Cohesion: 0.21
Nodes (12): devDependencies, @types/bcrypt@^6.0.0, @types/nodemailer@^8.0.2, typescript@^5.9.3, vitest@^5.0.5, typescript, vitest, name (+4 more)

### Community 120 - "M2 — Admin configuration"
Cohesion: 0.29
Nodes (7): M2 — Admin configuration, Wave 10 (depends on 33–39), Wave 11 (depends on 40, 41), Wave 12 (depends on 42, 43), Wave 7 (depends on 21; uses task 6), Wave 8 (depends on 22–29), Wave 9 (depends on 30–32)

### Community 121 - "compilerOptions"
Cohesion: 0.20
Nodes (9): compilerOptions, esModuleInterop, forceConsistentCasingInFileNames, module, moduleResolution, noEmit, skipLibCheck, strict (+1 more)

### Community 122 - "bugs/[id]/page.tsx"
Cohesion: 0.06
Nodes (54): dependencies, next@^16.4.6, react@^19.3.1, react-dom@^19.3.1, CustomFieldInputs(), Comment(), CommentBody(), CommentData (+46 more)

### Community 123 - "bugzilla-5.2-matrix.md"
Cohesion: 0.22
Nodes (4): Bugzilla 5.2 Reference Inventory — CGI Scripts, email_in.pl, and User Settings, Root CGI scripts and email_in.pl, Row counts, User setting definitions

### Community 124 - "buildCustomFieldsSchema.test.ts"
Cohesion: 0.22
Nodes (9): buildCustomFieldsSchema(), all, create(), due, flag, tags, team, text (+1 more)

### Community 125 - "Typezilla"
Cohesion: 0.22
Nodes (3): Bugzilla 5 Importer, Custom Fields, Typezilla

### Community 126 - "authSecurityHardening.test-int.ts"
Cohesion: 0.24
Nodes (9): base32Decode(), codeFor(), enrollAndActivate(), passwordLoginForMfa(), post(), STEP, T0, totpAt() (+1 more)

### Community 127 - "schemas/bug.ts"
Cohesion: 0.33
Nodes (4): alias, CreateBugInput, isoDate, timeInputSchema

### Community 128 - "votes.test.ts"
Cohesion: 0.60
Nodes (4): canCast(), exceedsBudget(), remainingBudget(), shouldAutoConfirm()

### Community 129 - "M1 — Security and data model"
Cohesion: 0.33
Nodes (6): M1 — Security and data model, Wave 2 (depends on 3, 5, 7), Wave 3 (depends on 8–13), Wave 4 (depends on 14, 15), Wave 5 (depends on 17), Wave 6 (depends on 16–20)

### Community 130 - "resolveRecipients"
Cohesion: 0.12
Nodes (15): BugForRecipients, resolveRecipients(), bug, base, base, Context for the executing session, Execution notes for the orchestrating session, The plan (+7 more)

### Community 131 - "FlagType"
Cohesion: 0.32
Nodes (8): FlagType, Component, Named, Bug, Fragment summary, Owning-task mapping (plan `docs/plans/pv3-019-parallel-plan.md`), Summary, Transport surface notes

### Community 132 - "enabled.test.ts"
Cohesion: 0.50
Nodes (3): ENV_KEYS, load(), saved

### Community 133 - "server.ts"
Cohesion: 0.19
Nodes (7): StartOptions, startServer(), Running, flushMailQueue, Running, startRetentionScheduler, M2 follow-up — MTA queue and stale-assignee persistence (2026-11-22)

### Community 134 - "2. Cross-cutting shape deltas (the expensive ones)"
Cohesion: 0.40
Nodes (5): 2.2 List envelope — `{data,total,limit,offset}` vs `{bugs:[...]}`, 2.3 Field naming — camelCase vs Bugzilla snake_case, 2.4 Auth — `ApiKey` header vs Bugzilla token/key params, 2.5 Login — `/rest/login` does not exist, 2. Cross-cutting shape deltas (the expensive ones)

### Community 135 - "BugStatus"
Cohesion: 0.10
Nodes (16): Corrections made during orchestrator verification, Delegation outcomes, M0 — Specification and harnesses, Wave 1 (parallel), BugStatus, REOPEN_TARGETS, RESOLVED_STATUSES, TRANSITIONS (+8 more)

### Community 136 - "search/report.ts"
Cohesion: 0.29
Nodes (7): FieldDef, GROUP_BY_FIELDS, GROUPABLE_CUSTOM_TYPES, groupRows(), ReportGroup, validateGroupBy(), defs

### Community 137 - "Typezilla Status"
Cohesion: 0.29
Nodes (4): Ops 015 Harness and Hygiene, Phase 5 Cost Results, Parallel Integration Suite, Per-worker Database Schemas

### Community 138 - "Custom Field EAV Storage"
Cohesion: 0.29
Nodes (5): M3 Custom Fields, Runtime Zod Schema Builder, Custom Field EAV Storage, M3 Custom Fields Implementation Brief, M3 Outcome Notes

### Community 139 - "src/db.ts"
Cohesion: 0.08
Nodes (20): adapter, primary, registerInfraEffects(), loadInfraParams(), clients, closeShadowClients(), runWithShadow(), SHADOW_MODELS (+12 more)

### Community 140 - "impersonation.test.ts"
Cohesion: 0.25
Nodes (6): ADMIN, adminSession, db, impersonationSession, inject(), TARGET

### Community 141 - "@fastify/swagger"
Cohesion: 0.33
Nodes (4): @fastify/swagger@^9.9.2, mysql2@^3.24.6, mysql2, @fastify/swagger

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
Nodes (52): createComponent(), createTaxonomy(), insertBug(), makeBugs(), setup(), authorOwnsAttachment(), editorAuthoredAttachmentOnOthersBug(), insertAttachment() (+44 more)

### Community 147 - "API contract harness (Bugzilla 5.2 parity)"
Cohesion: 0.33
Nodes (5): API contract harness (Bugzilla 5.2 parity), Fixtures, Layout, Recording fixtures from the live 5.2 reference, Running the replay (offline, deterministic)

### Community 148 - "M6 — API contracts"
Cohesion: 0.29
Nodes (7): M6 — API contracts, Wave 28 (depends on 94; extends task 2), Wave 29 (depends on 95–99), Wave 30 (depends on 100), Wave 31 (depends on 102, 103), Wave 32 (depends on 104, 105), Wave 33 (depends on 101, 106)

### Community 149 - "M5 — Mail"
Cohesion: 0.33
Nodes (6): M5 — Mail, Wave 23 (depends on 82), Wave 24 (depends on 83–87), Wave 25 (depends on 88), Wave 26 (depends on 89), Wave 27 (depends on 90–93)

### Community 150 - "M7 — Importer and XML completeness"
Cohesion: 0.50
Nodes (4): M7 — Importer and XML completeness, Wave 34 (depends on 107), Wave 35 (depends on 108, 109), Wave 36 (depends on 110, 111)

### Community 151 - "M9 Implementation Brief — Web UI"
Cohesion: 0.22
Nodes (8): Conventions, Environment variables for apps/web, M9 Implementation Brief — Web UI, New packages in apps/web, Next.js app setup in `apps/web/`, Playwright e2e tests (`apps/web/e2e/`), Playwright setup notes, Scope

### Community 152 - "M3 — Bug features"
Cohesion: 0.29
Nodes (7): M3 — Bug features, Wave 13 (depends on 44), Wave 14 (depends on 45–52), Wave 15 (depends on 53), Wave 16 (depends on 56–59), Wave 17 (depends on 60), Wave 18 (depends on 54–62)

### Community 154 - "scripts"
Cohesion: 0.40
Nodes (5): scripts, dev, import, seed, test:integration

### Community 155 - "Importer fidelity harness (M0 task 3)"
Cohesion: 0.40
Nodes (4): Current state: MINIMAL DEV FIXTURE (intentionally red), Importer fidelity harness (M0 task 3), Regenerating the reference dump, Running

### Community 157 - "Bugzilla 5.2 Parity Matrix — Index"
Cohesion: 0.40
Nodes (5): Assessment progress, Bugzilla 5.2 Parity Matrix — Index, Owning milestone/task explanation, Scope definitions, Status of this index

### Community 159 - "chartData.test.ts"
Cohesion: 0.40
Nodes (3): ChartInput, ChartLogic, Point

### Community 160 - "scheduler.ts"
Cohesion: 0.16
Nodes (21): Session, getPreferencesForUsers(), buildWhineMail(), claimTick(), MAIL_COLUMNS, nagStaleAssignees(), periodSlot(), releaseTick() (+13 more)

### Community 161 - "server/tsconfig.json"
Cohesion: 0.50
Nodes (3): extends, include, ../../tsconfig.base.json

### Community 164 - "M7 Notifications Brief"
Cohesion: 0.50
Nodes (3): Bugmail Composer, Email Preferences, M7 Notifications Brief

### Community 165 - "quicksearch.ts"
Cohesion: 0.38
Nodes (5): ChartField, FIELDS, isField(), parseQuickSearch(), SearchClause

### Community 166 - "shared/tsconfig.json"
Cohesion: 0.50
Nodes (3): extends, include, ../../tsconfig.base.json

### Community 177 - "booleanChart.properties.test.ts"
Cohesion: 0.40
Nodes (4): chart, condition, field, operator

### Community 183 - "M4 — Search, lists and reports"
Cohesion: 0.40
Nodes (5): M4 — Search, lists and reports, Wave 19 (depends on 63), Wave 20 (depends on 64–71), Wave 21 (depends on 72–75), Wave 22 (depends on 76–81)

### Community 185 - "series.ts"
Cohesion: 0.06
Nodes (57): CollectResult, collectStats(), isRealCalendarDate(), lockName(), OLD_DATASETS, OPEN_DATASETS, RESOLVED_DATASETS, runCollection() (+49 more)

### Community 187 - "Typezilla Parallel Plan — Full Bugzilla 5.2 Parity (pv3)"
Cohesion: 0.25
Nodes (7): M8 — Final checks, Risks and mitigations, Rules for every subagent prompt, Scope and acceptance criteria, Typezilla Parallel Plan — Full Bugzilla 5.2 Parity (pv3), Wave 37 (depends on 112), Wave 38 (depends on 113–116)

## Knowledge Gaps
- **55 isolated node(s):** `RFC-6238`, `RFC-4514`, `RFC-4515`, `RFC-6238`, `RFC-2865` (+50 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 1532 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **22 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `prisma` connect `ref_vitest` to `attachmentRepository.ts`, `rest.ts`, `ValidationError`, `ref_vitest`, `buglistFormats.ts`, `recordActivity`, `ConflictError`, `src/db.ts`, `ValidationError`, `errors.ts`, `cli.ts`, `ReportBuilder`, `createTaxonomy`, `BooleanChart`, `repairs.ts`, `paramAuth.ts`, `compat.ts`, `createUser`, `importWriters.ts`, `run.ts`, `voteSearch.test-int.ts`, `requireAdmin`, `scheduler.ts`, `buglistPreferencesRepository.ts`, `flagTypeAdmin.test-int.ts`, `importRun.ts`, `mfaRepository.ts`, `bugExportRepository.ts`, `ldapClient.ts`, `permissionRepository.ts`, `extensions/registry.ts`, `flagRepository.ts`, `services.test-int.ts`, `ref_node_fs`, `buglistLongFormat.ts`, `siteParams.ts`, `series.ts`, `bugUserLastVisitRepository.ts`, `params/registry.ts`, `seeAlsoUpdate.test-int.ts`, `mfaPolicy.test-int.ts`, `requestQueueRepository.ts`, `seeAlsoRepository.ts`, `mailQueueRetention.ts`, `createGroupRow`, `requireAuth`, `mfaPersistence.test-int.ts`, `bugRepository.ts`, `workflowRepository.ts`, `recoveryAfterFailures.test-int.ts`, `helpers/db.ts`, `mfaLockEnforcement.test-int.ts`, `authRepository.ts`, `depTree.test-int.ts`, `userPreferenceRepository.ts`, `envAuth.ts`, `UnauthorizedError`, `createCustomField`, `authSecurityHardening.test-int.ts`?**
  _High betweenness centrality (0.088) - this node is a cross-community bridge._
- **Are the 11 inferred relationships involving `insertBug()` (e.g. with `makeBug()` and `makeBug()`) actually correct?**
  _`insertBug()` has 11 INFERRED edges - model-reasoned connections that need verification._
- **What connects `RFC-6238`, `RFC-4514`, `RFC-4515` to the rest of the system?**
  _55 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `attachmentRepository.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.10793650793650794 - nodes in this community are weakly interconnected._
- **Why does `zod` connect `requireAuth` to `attachmentRepository.ts`, `dependencyGraph.ts`, `rest.ts`, `buglistFormats.ts`, `ConflictError`, `ValidationError`, `errors.ts`, `xml.ts`, `src/index.ts`, `requireAdmin`, `t.ts`, `buglistPreferencesRepository.ts`, `mfaRepository.ts`, `bugExportRepository.ts`, `ldapClient.ts`, `massChange.ts`, `seeAlso/index.ts`, `flagRepository.ts`, `buglistLongFormat.ts`, `series.ts`, `bugUserLastVisitRepository.ts`, `schemas/auth.ts`, `exports`, `schemas/customFields.ts`, `product.ts`, `workflowRepository.ts`, `authRepository.ts`, `userPreferenceRepository.ts`, `envAuth.ts`, `UnauthorizedError`, `booleanChart.ts`, `attachmentTools.ts`, `schemas/bug.ts`?**
  _High betweenness centrality (0.033) - this node is a cross-community bridge._
- **Should `rest.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.04303030303030303 - nodes in this community are weakly interconnected._
- **Why does `canSeeBug()` connect `permissions/index.ts` to `M1 — Security and data model`, `bugVisibility.test.ts`, `permissionRepository.ts`, `M1–M8 task index (from `docs/plans/pv3-019-parallel-plan.md`)`, `Typezilla Parallel Plan — Full Bugzilla 5.2 Parity (pv3)`, `run.ts`?**
  _High betweenness centrality (0.026) - this node is a cross-community bridge._