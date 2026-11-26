# Graph Report - typezilla  (2026-11-26)

## Corpus Check
- 734 files · ~472,383 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 12 file(s) not represented in the graph (top: (none) 6, .example 2, .toml 1)

## Summary
- 4046 nodes · 12196 edges · 181 communities (163 shown, 18 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 304 edges (avg confidence: 0.9)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `556e3515`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- canSeeBug
- src/db.ts
- rest.ts
- timeTrackingRepository.ts
- ref_vitest
- buglistFormats.ts
- createCustomField
- firstParam
- actions.ts
- src/db.ts
- ConflictError
- customFieldRepository.ts
- e2e/helpers.ts
- ldap.ts
- xml.ts
- cli.ts
- tabularReport.ts
- bugs/[id]/page.tsx
- bugRepository.ts
- ReportBuilder
- bugExportRepository.ts
- ldap.ts
- repairs.ts
- bugs.ts
- compat.ts
- createApiKeyFor
- importWriters.ts
- writers/customFields.ts
- run.ts
- workflow.ts
- flags.ts
- authSecurityHardening.test-int.ts
- workflow/index.ts
- mysql
- Typezilla Parallel Plan — Full Bugzilla Parity (pv2)
- attachmentTools.ts
- importPreflight.test-int.ts
- attachmentTools.ts
- server/package.json
- mfaRepository.ts
- requireAuth
- 2026-11-20 — M0 Wave 1
- ldapClient.ts
- massChange.ts
- recoveryCounter.test-int.ts
- context.ts
- authRepository.ts
- dependencyGraph.ts
- writers/taxonomy.ts
- bugmail.ts
- flagRepository.ts
- helpers/db.ts
- ref_node_fs
- radiusClient.ts
- bz52.web
- Typezilla Rebuild Plan
- catalogReferences.test.ts
- attachmentRepository.ts
- transform/groups.ts
- params/registry.ts
- seeAlsoUpdate.test-int.ts
- ref_node_url
- services.test-int.ts
- shadowDb.ts
- attachmentTools.ts
- booleanChart.ts
- Bugzilla 5.2 Parameter Inventory (Reference Only)
- releaseCheck.ts
- mfaPolicy.test-int.ts
- createGroupRow
- resolveRecipients
- package.json
- shared/package.json
- accountRecovery.test-int.ts
- cadence.ts
- steps
- schemas/customFields.ts
- ldapClient.test.ts
- api.ts
- search/report.ts
- bugmailTimeRedaction.test.ts
- Typezilla Status
- mailQueueRetention.ts
- M2 — Admin configuration
- mail.ts
- compileChart
- seeAlsoRepository.ts
- requireAdmin
- workflowRepository.ts
- repositories/activity.ts
- M6 Search and Bug Lists Brief
- checker.ts
- dataDriven.ts
- siteParams.ts
- ref_mysql2
- Bugzilla 5.2 WebService Method Inventory (M0 task 1c)
- pv3 M4 — search, lists, reports, charts, requests, user pages
- cli.test.ts
- scheduler.ts
- M2 Importer Implementation Brief
- ForbiddenError
- flushMailQueue
- usersAdmin.ts
- depTree.test-int.ts
- fieldValues.ts
- timeTracking.test-int.ts
- buglistLongFormat.ts
- bugsToCSV
- BugStatus
- reports/page.tsx
- compilerOptions
- markdown.ts
- booleanChartCustomFields.test.ts
- product.ts
- buildCustomFieldsSchema.test.ts
- bugmail.test.ts
- M4 — Search, lists and reports
- nav/registry.ts
- M1–M8 task index (from `docs/plans/pv3-019-parallel-plan.md`)
- server/package.json
- locale.test.ts
- compilerOptions
- bugs/page.tsx
- bugzilla-5.2-matrix.md
- buildCustomFieldsSchema.test.ts
- Typezilla
- radiusClient.ts
- fidelity.test-int.ts
- flagTypeAdmin.test-int.ts
- voteSearch.test-int.ts
- BooleanChart
- FlagType
- requestQueueRepository.ts
- ProductGroupControlRecord
- bugGroupVisibilityHardening.test-int.ts
- server.ts
- importGuard.test.ts
- Typezilla Status
- Custom Field EAV Storage
- impersonation.test.ts
- pv2-018 Task 8 — Extension / REST compatibility recon
- migration20-parity-fields.test-int.ts
- M0-M1 Implementation Plan
- install.sh
- tabularReport.test.ts
- allowBuilds
- migration22-custom-fields.test-int.ts
- API contract harness (Bugzilla 5.2 parity)
- migration30-whine-claim.test-int.ts
- M5 — Mail
- bugmailVisibility.test.ts
- privateOnlyBugmail.test.ts
- M3 — Bug features
- M6 — API contracts
- scripts
- Importer fidelity harness (M0 task 3)
- whines.ts
- Bugzilla 5.2 Parity Matrix — Index
- bugVisibility.test.ts
- votes.test.ts
- scheduler.ts
- server/tsconfig.json
- BugVote Model
- schemas/customFields.test.ts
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
- booleanChart.properties.test.ts
- enabled.test.ts
- PatchBudgetError
- permissionRepository.ts
- Typezilla Parallel Plan — Full Bugzilla 5.2 Parity (pv3)

## God Nodes (most connected - your core abstractions)
1. `prisma` - 207 edges
2. `createUser()` - 203 edges
3. `createTaxonomy()` - 180 edges
4. `insertBug()` - 160 edges
5. `createGroupRow()` - 133 edges
6. `ValidationError` - 131 edges
7. `buildApp()` - 126 edges
8. `NotFoundError` - 125 edges
9. `addToGroup()` - 111 edges
10. `restRoutes()` - 101 edges

## Surprising Connections (you probably didn't know these)
- `Playwright e2e tests (`apps/web/e2e/`)` --references--> `runSeed()`  [INFERRED]
  docs/plans/v1-010-m9-brief.md → apps/server/src/db/seed.ts
- `1. Auth (Bugzilla credential forms)` --references--> `resolveUser()`  [INFERRED]
  docs/plans/pv2-018-task23-compat.md → apps/server/src/middleware/auth.ts
- `7. Open questions for the orchestrator / Task 23` --references--> `sendBugMail()`  [INFERRED]
  docs/plans/pv2-018-extension-compat-recon.md → apps/server/src/notifications/bugmail.ts
- `M3 hardening wave and milestone gate (2026-11-25)` --references--> `activityEntry()`  [INFERRED]
  docs/plans/pv3-019-execution.md → apps/server/src/repositories/activity.ts
- `2.5 Login — `/rest/login` does not exist` --references--> `createApiKey()`  [INFERRED]
  docs/plans/pv2-018-extension-compat-recon.md → apps/server/src/repositories/authRepository.ts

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

## Communities (181 total, 18 thin omitted)

### Community 0 - "canSeeBug"
Cohesion: 0.20
Nodes (11): M1 — Security and data model, M8 — Final checks, Wave 2 (depends on 3, 5, 7), Wave 37 (depends on 112), Wave 38 (depends on 113–116), Wave 3 (depends on 8–13), Wave 4 (depends on 14, 15), Wave 5 (depends on 17) (+3 more)

### Community 1 - "src/db.ts"
Cohesion: 0.07
Nodes (19): adapter, CORE_GROUPS, ensureCoreGroups(), primary, prisma, runSeed(), createProduct(), ENV_VARS (+11 more)

### Community 2 - "rest.ts"
Cohesion: 0.05
Nodes (68): WatchError, getAttachment(), addCc(), listCc(), removeCc(), withCustomFields(), withMyVote(), addComment() (+60 more)

### Community 3 - "timeTrackingRepository.ts"
Cohesion: 0.07
Nodes (59): runBugAfterUpdateHooks(), runMailBeforeSendHooks(), BugChange, sendBugMail(), BugListQuery, compileBugWhere(), getBug(), keywordNames() (+51 more)

### Community 4 - "ref_vitest"
Cohesion: 0.05
Nodes (45): buildApp(), firstHeader(), loggerConfig(), normalize(), resolveClientIp(), FeatureRouteModule, featureRoutes(), loadFeatureRouteModules() (+37 more)

### Community 5 - "buglistFormats.ts"
Cohesion: 0.10
Nodes (29): baseUrlFor(), buglistFormatRoutes(), contentType(), Format, formatQuery, FORMATS, parseChart(), REQUIRED_COLUMNS (+21 more)

### Community 6 - "createCustomField"
Cohesion: 0.06
Nodes (18): createCustomField(), invalidate(), authedHeaders(), seed(), mkFields(), authHeaders(), mkFields(), authHeaders() (+10 more)

### Community 7 - "firstParam"
Cohesion: 0.09
Nodes (52): ActivatePage(), Classification, ClassificationsPage(), CustomFieldsPage(), Named, FlagTypesPage(), Keyword, KeywordsPage() (+44 more)

### Community 8 - "actions.ts"
Cohesion: 0.11
Nodes (64): ProfilePage(), addCcAction(), addCommentAction(), addDependencyAction(), addSeeAlsoAction(), adminCrud(), adoptSessionCookie(), controlField() (+56 more)

### Community 9 - "src/db.ts"
Cohesion: 0.06
Nodes (41): clearSentMails(), getSentMails(), MailTransport, sentMails, getPreferences(), setPreference(), cachedValues, setSystemParameter() (+33 more)

### Community 10 - "ConflictError"
Cohesion: 0.10
Nodes (43): ConflictError, createClassification(), deleteClassification(), listClassifications(), updateClassification(), assertComponent(), assertProduct(), componentInclude (+35 more)

### Community 11 - "customFieldRepository.ts"
Cohesion: 0.12
Nodes (20): afterValue(), beforeValue(), CustomFieldOptionPatch, customFieldOptionPatchSchema, CustomFieldOptionView, CustomFieldPatch, customFieldPatchSchema, CustomFieldView (+12 more)

### Community 12 - "e2e/helpers.ts"
Cohesion: 0.06
Nodes (32): getActivationToken(), ADMIN, API, loginAs(), PASSWORD, USER, bugIds, createdBugs (+24 more)

### Community 13 - "ldap.ts"
Cohesion: 0.12
Nodes (19): filterAttributes(), LdapFilter, matchesFilter(), parseLdapFilter(), parseOne(), unescapeValue(), values(), attribute() (+11 more)

### Community 14 - "xml.ts"
Cohesion: 0.09
Nodes (35): ATTACHMENT_CONTAINERS, ATTACHMENT_SCALARS, AttachmentRow, BUG_CONTAINERS, BUG_SCALARS, BugRow, buildTree(), CcRow (+27 more)

### Community 15 - "cli.ts"
Cohesion: 0.05
Nodes (41): CliDeps, defaultSource(), errorText(), issueLines(), Out, printReport(), runCli(), Source (+33 more)

### Community 16 - "tabularReport.ts"
Cohesion: 0.13
Nodes (27): parseChart(), tabularQuery, tabularReportRoutes(), aggregateRows(), chartHeight(), crc32(), CRC_TABLE, csvEscape() (+19 more)

### Community 17 - "bugs/[id]/page.tsx"
Cohesion: 0.05
Nodes (50): dependencies, next@^16.4.6, react@^19.3.1, react-dom@^19.3.1, CustomFieldInputs(), Comment(), CommentBody(), CommentData (+42 more)

### Community 18 - "bugRepository.ts"
Cohesion: 0.05
Nodes (67): InvalidReferenceError, MidairCollisionError, errorEnvelope(), HttpError, registerErrorEnvelope(), showsDebug(), toStatus(), applyBugUpdate() (+59 more)

### Community 19 - "ReportBuilder"
Cohesion: 0.05
Nodes (24): EntityCounts, ImportReport, ImportWarning, ReportBuilder, harness(), loadParamsTransform(), loadValuesTransform(), loadValuesWriter() (+16 more)

### Community 20 - "bugExportRepository.ts"
Cohesion: 0.16
Nodes (18): ActivityRow, AttachmentRow, CommentRow, findBug(), isInsider(), loadBugExport(), canViewBug(), getViewer() (+10 more)

### Community 21 - "ldap.ts"
Cohesion: 0.09
Nodes (26): AuthProvider, fastify, FastifyInstance, getAuthProvider(), ldapEnvConfig(), parseRoleMap(), LDAP_PARAMS, ldapOverrides() (+18 more)

### Community 22 - "repairs.ts"
Cohesion: 0.20
Nodes (13): BUG_CHILD_TABLES, BugChildTable, BugIdColumn, deleteOrphanedRows(), everconfirmedMismatchWhere(), findMissingGroupControls(), MissingControl, nonTerminalStatuses() (+5 more)

### Community 23 - "bugs.ts"
Cohesion: 0.08
Nodes (29): ACTIVITY_FIELD_NAMES, ActivityLookups, ActivityRow, EMAIL_FIELDS, mapActivity(), BugRow, attachIdFromExtraData(), CommentRow (+21 more)

### Community 24 - "compat.ts"
Cohesion: 0.09
Nodes (49): logout(), withKeywords(), AttachmentUpload, readAttachmentUpload(), body(), bugNames(), COMPAT_COLUMNS, compatRoutes() (+41 more)

### Community 25 - "createApiKeyFor"
Cohesion: 0.05
Nodes (35): seedUser(), createApiKeyFor(), createUser(), authed(), authed(), defaultPreferences, apiHeaders(), authHeaders() (+27 more)

### Community 26 - "importWriters.ts"
Cohesion: 0.12
Nodes (30): convertSavedSearch(), bugBatch(), Ctx, fetchFixtureBlob(), FIXTURE_BLOBS, importAttachments(), importBugs(), importTaxonomy() (+22 more)

### Community 27 - "writers/customFields.ts"
Cohesion: 0.10
Nodes (22): existing(), ids(), runPreflight(), SourceReader, CustomFieldType, inferType(), isBoolean(), isDate() (+14 more)

### Community 28 - "run.ts"
Cohesion: 0.11
Nodes (27): PreflightError, DRY_RUN_TABLES, ImportStageError, runImport(), mapFlagTarget(), mapBugGroupMap(), mapGroupInheritance(), planParameters() (+19 more)

### Community 29 - "workflow.ts"
Cohesion: 0.07
Nodes (21): BugLookups, mapBug(), mapBugTime(), Ctx, KNOWN_RESOLUTIONS, KNOWN_STATUSES, mapResolution(), mapStatus() (+13 more)

### Community 30 - "flags.ts"
Cohesion: 0.12
Nodes (19): FlagRow, FlagTargetRow, FlagTypeRow, mapFlag(), mapFlagType(), FlagsInput, FlagTargetsInput, writeFlags() (+11 more)

### Community 31 - "authSecurityHardening.test-int.ts"
Cohesion: 0.24
Nodes (9): base32Decode(), codeFor(), enrollAndActivate(), passwordLoginForMfa(), post(), STEP, T0, totpAt() (+1 more)

### Community 32 - "workflow/index.ts"
Cohesion: 0.29
Nodes (6): Delegation outcomes, validateTransition(), ALL, EXPECTED, invalidPairs, validPairs

### Community 33 - "mysql"
Cohesion: 0.05
Nodes (37): context, dockerfile, mailpit, mysql, DATABASE_URL, HOST, MYSQL_DATABASE, MYSQL_PASSWORD (+29 more)

### Community 34 - "Typezilla Parallel Plan — Full Bugzilla Parity (pv2)"
Cohesion: 0.50
Nodes (3): Context for the executing session, Execution notes for the orchestrating session, Typezilla Parallel Plan — Full Bugzilla Parity (pv2)

### Community 35 - "attachmentTools.ts"
Cohesion: 0.22
Nodes (13): AttachmentBaseConfig, AttachmentBaseRequest, buildAppBaseRedirect(), buildAttachmentBaseRedirect(), DEFAULT_PORTS, isAttachmentBaseHost(), sameHost(), splitHost() (+5 more)

### Community 36 - "importPreflight.test-int.ts"
Cohesion: 0.08
Nodes (27): failingSource(), fakeSource(), FakeSourceOptions, fullColumns(), Row, SchemaColumn, fixtureSql(), FROZEN (+19 more)

### Community 37 - "attachmentTools.ts"
Cohesion: 0.09
Nodes (24): byteLength(), diffPostImages(), displayPath(), escapeHtml(), fileKey(), FileState, hunkHeader(), InterdiffOptions (+16 more)

### Community 38 - "server/package.json"
Cohesion: 0.08
Nodes (35): dependencies, bcrypt@^6.0.0, fastify@^5.12.7, @fastify/cookie@^11.1.3, @fastify/multipart@^10.1.5, @fastify/rate-limit@^11.2.1, @fastify/swagger@^9.9.2, @fastify/swagger-ui@^6.1.2 (+27 more)

### Community 39 - "mfaRepository.ts"
Cohesion: 0.12
Nodes (35): base32Decode(), base32Encode(), generateTotpSecret(), otpauthUrl(), totpAt(), RFC-6238, verifyTotp(), verifyTotpStep() (+27 more)

### Community 40 - "requireAuth"
Cohesion: 0.08
Nodes (36): fastify, FastifyRequest, requireAuth(), canonicalDefault(), getSystemParameterValue(), listSystemParameters(), HIDDEN, idParams (+28 more)

### Community 41 - "2026-11-20 — M0 Wave 1"
Cohesion: 0.14
Nodes (13): 2026-11-20 — M0 Wave 1, M1 execution and first gate, M2 implementation and working gate, M3 hardening wave and milestone gate (2026-11-25), M3 task 53 + 52 — schema slice and importer M3 (2026-11-22), Next work, Next work, pv3 execution log (+5 more)

### Community 42 - "ldapClient.ts"
Cohesion: 0.15
Nodes (19): bind(), boundConnections, cacheKey(), Connection, encodeLength(), enumerated(), integer(), ldapMessage() (+11 more)

### Community 43 - "massChange.ts"
Cohesion: 0.08
Nodes (30): assertTokenSecretConfigured(), canonicalIds(), decode(), encode(), expiresAt(), issueMassToken(), issueUpdateToken(), resolveTokenSecret() (+22 more)

### Community 44 - "recoveryCounter.test-int.ts"
Cohesion: 0.24
Nodes (9): base32Decode(), codeFor(), enrollAndActivate(), passwordLoginForMfa(), post(), STEP, T0, totpAt() (+1 more)

### Community 45 - "context.ts"
Cohesion: 0.09
Nodes (28): AttachmentRow, mapAttachment(), Condition, FIELDS, IGNORED, NamedQueryRow, AttachmentInput, writeAttachment() (+20 more)

### Community 46 - "authRepository.ts"
Cohesion: 0.08
Nodes (55): applyRegistrationPolicy(), Complexity, COMPLEXITY_RULES, configuredComplexity(), loginPasswordNeedsChange(), parseRegexpParam(), sessionCookieSettings(), headerName() (+47 more)

### Community 47 - "dependencyGraph.ts"
Cohesion: 0.07
Nodes (42): ValidationError, WorkflowError, addCustomFieldOption(), assertField(), assertProductsExist(), assertVisibilityControl(), optionView(), parse() (+34 more)

### Community 48 - "writers/taxonomy.ts"
Cohesion: 0.20
Nodes (11): mapControlValue(), diffVisibility(), GroupControlRow, mapGroupControl(), ClassificationRow, mapClassification(), Named, TaxonomyInput (+3 more)

### Community 49 - "bugmail.ts"
Cohesion: 0.10
Nodes (17): bugAfterUpdate, BugAfterUpdateContext, bugBeforeUpdate, BugBeforeUpdateContext, HookHandler, hooks, HookUnregister, HookVetoError (+9 more)

### Community 50 - "flagRepository.ts"
Cohesion: 0.16
Nodes (19): addFlagExclusion(), addFlagInclusion(), addTarget(), assertApplies(), ccAddresses(), FlagTypePatch, isMemberOf(), removeFlagExclusion() (+11 more)

### Community 51 - "helpers/db.ts"
Cohesion: 0.15
Nodes (17): bootStandalone(), bootWorkerDb(), defaultDeps, MySQLDB, schemaNameForWorker(), schemaNameFromUrl(), SqlConnection, truncateAll() (+9 more)

### Community 52 - "ref_node_fs"
Cohesion: 0.07
Nodes (27): ContractCase, ContractFixture, loadFixtures(), normalizeVolatile(), typezillaPath(), VOLATILE, VOLATILE_KEYS, ADMIN (+19 more)

### Community 53 - "radiusClient.ts"
Cohesion: 0.21
Nodes (14): INVALID_CREDENTIALS, isLocalAccount(), signInDirectoryAccount(), authenticateRadius(), loginInput, RadiusConfig, MfaRequiredError, UnauthorizedError (+6 more)

### Community 54 - "bz52.web"
Cohesion: 0.09
Nodes (22): context, dockerfile, build, environment, image, tmpfs, volumes, build (+14 more)

### Community 55 - "Typezilla Rebuild Plan"
Cohesion: 0.09
Nodes (18): Permission Engine Design, Typezilla Rebuild Plan, Monorepo Layout, Test Strategy, Bug Workflow State Machine, M2 Identity and Sessions Brief, Permission Property Invariants, M3 Permission Engine Brief (+10 more)

### Community 56 - "catalogReferences.test.ts"
Cohesion: 0.07
Nodes (26): FeatureCatalog, loadFeatureCatalogs(), mergeFeatureCatalogs(), fromAcceptLanguage(), resolveLocale(), here, referencedKeys(), SRC_ROOTS (+18 more)

### Community 57 - "attachmentRepository.ts"
Cohesion: 0.16
Nodes (20): assertAttachmentSize(), assertAttachmentVisible(), authorizeAttachmentEdit(), deleteAttachment(), FIELD_NAMES, isAdminMember(), listAttachments(), markObsolete() (+12 more)

### Community 58 - "transform/groups.ts"
Cohesion: 0.18
Nodes (12): CONTROL_VALUES, flattenGroups(), GroupGroupRow, GroupRow, mapGroup(), mapGroupName(), UserGroupRow, mapUser() (+4 more)

### Community 59 - "params/registry.ts"
Cohesion: 0.12
Nodes (16): INFRA_PARAMS, InfraParams, loadInfraParams(), perRequest, readInfraParams(), PARAM_NAMES, PARAM_PANELS, PARAM_REGISTRY (+8 more)

### Community 60 - "seeAlsoUpdate.test-int.ts"
Cohesion: 0.04
Nodes (46): TestUser, apiHeaders(), setupAccess(), base32Decode(), codeFor(), enrollAndActivate(), passwordLoginForMfa(), post() (+38 more)

### Community 61 - "ref_node_url"
Cohesion: 0.13
Nodes (12): dirs(), migrateAll(), MIGRATIONS_DIR, SCHEMA_FILE, SCRATCH_DB, FIXTURE_README, README, compose() (+4 more)

### Community 62 - "services.test-int.ts"
Cohesion: 0.12
Nodes (5): resolveWorkerId(), ENV_VARS, PARAMS, radiusAccept(), startRadiusServer()

### Community 63 - "shadowDb.ts"
Cohesion: 0.20
Nodes (10): getDatabaseUrl(), registerInfraEffects(), clients, closeShadowClients(), runWithShadow(), SHADOW_MODELS, shadowClientFor(), ShadowConfig (+2 more)

### Community 64 - "attachmentTools.ts"
Cohesion: 0.27
Nodes (12): CodedHttpError, getSystemParameterValuesFresh(), assertAttachmentVisible(), attachmentMeta(), attachmentToolsRoutes(), authorizeContentViewer(), baseConfig(), decodeUtf8() (+4 more)

### Community 65 - "booleanChart.ts"
Cohesion: 0.18
Nodes (14): BooleanChartGroup, BugWhere, compileCondition(), compileCustomCondition(), conditionSchema, customEqualsLeaf(), customRangeLeaf(), Operator (+6 more)

### Community 66 - "Bugzilla 5.2 Parameter Inventory (Reference Only)"
Cohesion: 0.11
Nodes (19): Bugzilla 5.2 Parameter Inventory (Reference Only), Counts, Panel: Admin (`Bugzilla/Config/Admin.pm`, sortkey 200) — 4 parameters, Panel: Advanced (`Bugzilla/Config/Advanced.pm`, sortkey 1700) — 4 parameters, Panel: Attachment (`Bugzilla/Config/Attachment.pm`, sortkey 400) — 5 parameters, Panel: Auth (`Bugzilla/Config/Auth.pm`, sortkey 300) — 14 parameters, Panel: BugChange (`Bugzilla/Config/BugChange.pm`, sortkey 500) — 7 parameters, Panel: BugFields (`Bugzilla/Config/BugFields.pm`, sortkey 600) — 10 parameters (+11 more)

### Community 67 - "releaseCheck.ts"
Cohesion: 0.29
Nodes (9): CacheConfig, cacheGet(), cacheKey(), cacheSet(), exchange(), pickServer(), fetchText(), lastAttempt (+1 more)

### Community 68 - "mfaPolicy.test-int.ts"
Cohesion: 0.23
Nodes (11): base32Decode(), codeFor(), createAdmin(), enrollAndActivate(), post(), put(), requireMfa(), STEP (+3 more)

### Community 69 - "createGroupRow"
Cohesion: 0.04
Nodes (98): createAttachment(), addToGroup(), createComponent(), createGroupRow(), createTaxonomy(), insertBug(), setControl(), Taxonomy (+90 more)

### Community 70 - "resolveRecipients"
Cohesion: 0.31
Nodes (5): BugForRecipients, resolveRecipients(), bug, base, base

### Community 71 - "package.json"
Cohesion: 0.12
Nodes (17): devDependencies, typescript@^5.9.3, vitest@^5.0.5, typescript, vitest, name, packageManager, private (+9 more)

### Community 72 - "shared/package.json"
Cohesion: 0.19
Nodes (13): dependencies, zod@^4.6.7, devDependencies, fast-check@^4.10.2, @types/node@^26.6.6, typescript@^5.9.3, @types/node, typescript (+5 more)

### Community 73 - "accountRecovery.test-int.ts"
Cohesion: 0.36
Nodes (7): changeEmail(), failLogins(), login(), loginAsAdmin(), mailTo(), post(), T0

### Community 74 - "cadence.ts"
Cohesion: 0.27
Nodes (7): isDue(), isoDayOfWeek(), nextDueAfter(), slotOn(), WhineScheduleSpec, daily, load()

### Community 75 - "steps"
Cohesion: 0.09
Nodes (28): runs-on, steps, jobs, e2e, security, test, name, on (+20 more)

### Community 76 - "schemas/customFields.ts"
Cohesion: 0.18
Nodes (11): CUSTOM_FIELD_TYPES, CustomFieldInput, CustomFieldOptionInput, customFieldOptionInputSchema, CustomFieldType, customFieldTypeSchema, fieldValueSchema(), httpUrl (+3 more)

### Community 77 - "ldapClient.test.ts"
Cohesion: 0.33
Nodes (12): encodeLength(), enumerated(), ldapMessage(), ldapResult(), octetString(), parseChildren(), parseTlv(), SearchEvent (+4 more)

### Community 78 - "api.ts"
Cohesion: 0.05
Nodes (35): config, GET(), GET(), FORMATS, GET(), FORMATS, GET(), AttachmentPage() (+27 more)

### Community 79 - "search/report.ts"
Cohesion: 0.32
Nodes (5): FieldDef, GROUP_BY_FIELDS, GROUPABLE_CUSTOM_TYPES, ReportGroup, defs

### Community 81 - "Typezilla Status"
Cohesion: 0.17
Nodes (11): M1 Parity Fields and Audit Completeness, M2 Bugzilla 5 Importer, M4 Reports and Whining, M5 Voting, Post-v1 Implementation Plan, M4 Outcome Notes, M4 Reports and Whining Brief, M5 Review Follow-ups (+3 more)

### Community 82 - "mailQueueRetention.ts"
Cohesion: 0.13
Nodes (17): cutoffFor(), parseRetentionDays(), pruneMailQueue(), pruneWhineNagState(), retentionEnabled(), runRetention(), startRetentionScheduler(), MAIL (+9 more)

### Community 83 - "M2 — Admin configuration"
Cohesion: 0.29
Nodes (7): M2 — Admin configuration, Wave 10 (depends on 33–39), Wave 11 (depends on 40, 41), Wave 12 (depends on 42, 43), Wave 7 (depends on 21; uses task 6), Wave 8 (depends on 22–29), Wave 9 (depends on 30–32)

### Community 84 - "mail.ts"
Cohesion: 0.25
Nodes (5): BuildWhineMailInput, MAIL_ROW_CAP, WhineRow, base, load()

### Community 85 - "compileChart"
Cohesion: 0.23
Nodes (7): CHART_FIELDS, compileChart(), one(), single(), one(), single(), TIME_FIELDS

### Community 86 - "seeAlsoRepository.ts"
Cohesion: 0.15
Nodes (34): recordActivity(), assertMoveAllowed(), getProductControls(), addSeeAlsoUrl(), applyCreateSeeAlso(), assertCanEditAll(), BugLock, canEditLocalBug() (+26 more)

### Community 87 - "requireAdmin"
Cohesion: 0.16
Nodes (21): addMember(), assertNoInheritanceCycle(), createGroup(), grantMembership(), removeMember(), requireBless(), setGroupMfaRequirement(), setGroupVisibility() (+13 more)

### Community 88 - "workflowRepository.ts"
Cohesion: 0.22
Nodes (12): invalidateParameterCache(), assertNoStrandedBugs(), getWorkflowDefinition(), pairKey(), saveWorkflowDefinition(), WorkflowDb, DEFAULT_WORKFLOW, transitionMatrix() (+4 more)

### Community 89 - "repositories/activity.ts"
Cohesion: 0.35
Nodes (8): ActorContext, currentActor(), currentRequestId(), runWithActor(), storage, ActivityChange, activityEntry(), activityValue()

### Community 90 - "M6 Search and Bug Lists Brief"
Cohesion: 0.15
Nodes (9): Whine Scheduler, Boolean Chart Query Builder, CSV Export Function, Quicksearch Parser, Saved Searches, M6 Search and Bug Lists Brief, CSV Export, Grouped-Count Reports (+1 more)

### Community 91 - "checker.ts"
Cohesion: 0.29
Nodes (9): getTransport(), ascending(), bugIdsWhere(), runSanityChecks(), SanityProblem, findOrphanedRows(), sendScheduledSanityCheckMail(), loadChecker() (+1 more)

### Community 92 - "dataDriven.ts"
Cohesion: 0.22
Nodes (9): ParsedWorkflowDefinition, statusDefSchema, transitionDefSchema, WorkflowStatusDef, WorkflowTransitionDef, REOPEN_TARGETS, RESOLVED_STATUSES, TRANSITIONS (+1 more)

### Community 93 - "siteParams.ts"
Cohesion: 0.17
Nodes (15): resolveUser(), DISPLAY_PARAMS, escapeHtml(), fastify, FastifyRequest, isAdmin(), maskEmails(), pathOf() (+7 more)

### Community 94 - "ref_mysql2"
Cohesion: 0.08
Nodes (34): FIXTURE_DIR, fixtureDbName(), loadBugzillaFixture(), scratchDbName(), startMysqlOnceForWorker(), BRIEF_TABLES, Fixture, load() (+26 more)

### Community 95 - "Bugzilla 5.2 WebService Method Inventory (M0 task 1c)"
Cohesion: 0.15
Nodes (13): Bugzilla 5.2 WebService Method Inventory (M0 task 1c), Bugzilla::WebService::Bug, Bugzilla::WebService::BugUserLastVisit, Bugzilla::WebService::Bugzilla, Bugzilla::WebService::Classification, Bugzilla::WebService::Component, Bugzilla::WebService::FlagType, Bugzilla::WebService::Group (+5 more)

### Community 96 - "pv3 M4 — search, lists, reports, charts, requests, user pages"
Cohesion: 0.18
Nodes (10): Checklist, Progress log, pv3 M4 — search, lists, reports, charts, requests, user pages, Scope and reference, Slice order, Wave 1 — request queue (2026-11-25), Wave 2 — most-frequently-reported (2026-11-25), Wave 3 — bug list feeds (2026-11-25) (+2 more)

### Community 97 - "cli.test.ts"
Cohesion: 0.19
Nodes (8): loadCli(), fixtureDir, ARGV, BLOCKER, exec(), execXml(), harness(), REPORT

### Community 99 - "M2 Importer Implementation Brief"
Cohesion: 0.18
Nodes (9): Bugzilla 5 Test Fixture, Golden Import Snapshot, ImportMap Id Mapping, Import Report, M2 Importer Implementation Brief, M2 Outcome Notes, Import Preflight Checks, Source Charset Modes (+1 more)

### Community 100 - "ForbiddenError"
Cohesion: 0.10
Nodes (23): ForbiddenError, BuglistPreferences, BuglistPreferencesPatch, BuglistSortKey, decodeColumns(), decodeSort(), getBuglistPreferences(), updateBuglistPreferences() (+15 more)

### Community 101 - "flushMailQueue"
Cohesion: 0.31
Nodes (10): claimable(), createEnvTransport(), deliver(), flushMailQueue(), isOn(), readParam(), send(), sendViaSmtp() (+2 more)

### Community 102 - "usersAdmin.ts"
Cohesion: 0.13
Nodes (27): NotFoundError, deleteBug(), getSetting(), getSettingValue(), listSettings(), SELECT, setSettingDefault(), deleteUser() (+19 more)

### Community 103 - "depTree.test-int.ts"
Cohesion: 0.36
Nodes (7): configureDot(), link(), makeBugs(), makeFakeDot(), restrictedDependencyFixture(), threeLevelChain(), twoDeepChain()

### Community 104 - "fieldValues.ts"
Cohesion: 0.38
Nodes (5): EDITABLE_FIELD_NAMES, EditableFieldName, editableFieldNameSchema, FieldValueInput, fieldValueInputSchema

### Community 105 - "timeTracking.test-int.ts"
Cohesion: 0.22
Nodes (5): Actor, actor(), NULL_TIMES, setupAccess(), TIME_FIELDS

### Community 106 - "buglistLongFormat.ts"
Cohesion: 0.18
Nodes (16): listAllBugs(), buglistLongFormatRoutes(), longFormatQuery, parseLongFormatChart(), buglistTimeSummaryRoutes(), parseTimeSummaryChart(), timeSummaryQuery, buglistLongHtml() (+8 more)

### Community 107 - "bugsToCSV"
Cohesion: 0.15
Nodes (13): exports, ./charts/tabularReport, ./i18n, ./import/xml, ./params, ./patch, ./permissions, ./permissions/bugVisibility (+5 more)

### Community 108 - "BugStatus"
Cohesion: 0.29
Nodes (4): Corrections made during orchestrator verification, BugStatus, NEEDS, OPEN

### Community 109 - "reports/page.tsx"
Cohesion: 0.13
Nodes (16): GROUP_BY_FIELDS, Report, ReportGroup, ReportsPage(), SavedSearch, TabularPage, TabularTable, TimeReport (+8 more)

### Community 110 - "compilerOptions"
Cohesion: 0.18
Nodes (10): compilerOptions, allowJs, incremental, jsx, moduleResolution, plugins, exclude, extends (+2 more)

### Community 111 - "markdown.ts"
Cohesion: 0.31
Nodes (10): codeToken(), escapeHtml(), isBlockStart(), renderBlocks(), renderCommentMarkdown(), renderInline(), renderLinks(), stripDangerousMarkup() (+2 more)

### Community 112 - "booleanChartCustomFields.test.ts"
Cohesion: 0.33
Nodes (4): OPERATORS, cf(), customFields, one()

### Community 113 - "product.ts"
Cohesion: 0.27
Nodes (7): createProductSchema, GROUP_CONTROLS, groupControlSchema, productGroupControlSchema, votePolicySchema, BugVoteCount, castVoteSchema

### Community 114 - "buildCustomFieldsSchema.test.ts"
Cohesion: 0.23
Nodes (6): bugsToCSV(), cell(), RFC-4180, cell, RFC-4180, RFC-4180

### Community 116 - "M4 — Search, lists and reports"
Cohesion: 0.40
Nodes (5): M4 — Search, lists and reports, Wave 19 (depends on 63), Wave 20 (depends on 64–71), Wave 21 (depends on 72–75), Wave 22 (depends on 76–81)

### Community 117 - "nav/registry.ts"
Cohesion: 0.36
Nodes (6): navItems, loadNavItems(), NavItemModule, navItemsFor(), NavAudience, NavItem

### Community 118 - "M1–M8 task index (from `docs/plans/pv3-019-parallel-plan.md`)"
Cohesion: 0.20
Nodes (10): M0 — Specification and harnesses (tasks 1–7), M1–M8 task index (from `docs/plans/pv3-019-parallel-plan.md`), M1 — Security and data model (tasks 8–21), M2 — Admin configuration (tasks 22–44), M3 — Bug features (tasks 45–63), M4 — Search, lists and reports (tasks 64–82), M5 — Mail (tasks 83–94), M6 — API contracts (tasks 95–107) (+2 more)

### Community 119 - "server/package.json"
Cohesion: 0.15
Nodes (13): devDependencies, @apidevtools/swagger-parser@^13.1.0, mysql-memory-server@^1.17.0, @types/bcrypt@^6.0.0, @types/nodemailer@^8.0.2, typescript@^5.9.3, vitest@^5.0.5, typescript (+5 more)

### Community 120 - "locale.test.ts"
Cohesion: 0.50
Nodes (3): NOW, sent, state

### Community 121 - "compilerOptions"
Cohesion: 0.20
Nodes (9): compilerOptions, esModuleInterop, forceConsistentCasingInFileNames, module, moduleResolution, noEmit, skipLibCheck, strict (+1 more)

### Community 122 - "bugs/page.tsx"
Cohesion: 0.18
Nodes (13): BugRow, MassChangeTable(), BugListPage(), BuglistPreferences, columnsParam(), resolveColumns(), resolveSort(), SortKey (+5 more)

### Community 123 - "bugzilla-5.2-matrix.md"
Cohesion: 0.22
Nodes (4): Bugzilla 5.2 Reference Inventory — CGI Scripts, email_in.pl, and User Settings, Root CGI scripts and email_in.pl, Row counts, User setting definitions

### Community 124 - "buildCustomFieldsSchema.test.ts"
Cohesion: 0.20
Nodes (10): buildCustomFieldsSchema(), isClear(), all, create(), due, flag, tags, team (+2 more)

### Community 125 - "Typezilla"
Cohesion: 0.22
Nodes (3): Bugzilla 5 Importer, Custom Fields, Typezilla

### Community 126 - "radiusClient.ts"
Cohesion: 0.36
Nodes (7): attribute(), hidePassword(), md5(), parseServer(), radiusAuthenticate(), RadiusOptions, RFC-2865

### Community 127 - "fidelity.test-int.ts"
Cohesion: 0.29
Nodes (4): SQL_PATH, statusMappings, targetRows(), targetTables()

### Community 128 - "flagTypeAdmin.test-int.ts"
Cohesion: 0.28
Nodes (5): createVersion(), anyVersion(), authed(), makeGroupedType(), makeType()

### Community 129 - "voteSearch.test-int.ts"
Cohesion: 0.36
Nodes (5): authed(), marker(), setup(), setVotes(), votesSum()

### Community 130 - "BooleanChart"
Cohesion: 0.06
Nodes (28): createSavedSearch(), createWhine(), assignBugToGroup(), createBugGroupRow(), restrictedPairFixture(), seedDueWhineOn(), authed(), cleanupProductIds (+20 more)

### Community 131 - "FlagType"
Cohesion: 0.32
Nodes (8): FlagType, Component, Named, Bug, Fragment summary, Owning-task mapping (plan `docs/plans/pv3-019-parallel-plan.md`), Summary, Transport surface notes

### Community 132 - "requestQueueRepository.ts"
Cohesion: 0.09
Nodes (25): Viewer, GROUP_KEYS, groupKey(), isRequestGroup(), isRequestStatus(), listRequests(), RequestGroup, RequestQueue (+17 more)

### Community 133 - "ProductGroupControlRecord"
Cohesion: 0.28
Nodes (5): ProductGroupControlRecord, BugVisibilityContext, Ctx, ctx(), reporterAndCc()

### Community 134 - "bugGroupVisibilityHardening.test-int.ts"
Cohesion: 0.33
Nodes (3): login(), restrictedFixture(), setBugAccessFlags()

### Community 135 - "server.ts"
Cohesion: 0.09
Nodes (18): SEED_PASSWORD, StartOptions, startServer(), startMysqlOnce(), Running, flushMailQueue, Running, startRetentionScheduler (+10 more)

### Community 136 - "importGuard.test.ts"
Cohesion: 0.33
Nodes (5): findForbiddenImports(), IMPORT_DIR, specifiers(), tsFiles(), WORKFLOW_VALIDATORS

### Community 137 - "Typezilla Status"
Cohesion: 0.29
Nodes (4): Ops 015 Harness and Hygiene, Phase 5 Cost Results, Parallel Integration Suite, Per-worker Database Schemas

### Community 138 - "Custom Field EAV Storage"
Cohesion: 0.29
Nodes (5): M3 Custom Fields, Runtime Zod Schema Builder, Custom Field EAV Storage, M3 Custom Fields Implementation Brief, M3 Outcome Notes

### Community 139 - "impersonation.test.ts"
Cohesion: 0.25
Nodes (6): ADMIN, adminSession, db, impersonationSession, inject(), TARGET

### Community 140 - "pv2-018 Task 8 — Extension / REST compatibility recon"
Cohesion: 0.10
Nodes (19): 1.2 `/rest/*` in `apps/server/src/routes/products.ts`, 1.3 Non-`/rest` in `apps/server/src/routes/auth.ts`, 1. Current HTTP surface (authoritative line numbers), 2.1 Error envelope — incompatible code space, 2.2 List envelope — `{data,total,limit,offset}` vs `{bugs:[...]}`, 2.3 Field naming — camelCase vs Bugzilla snake_case, 2.5 Login — `/rest/login` does not exist, 2. Cross-cutting shape deltas (the expensive ones) (+11 more)

### Community 141 - "migration20-parity-fields.test-int.ts"
Cohesion: 0.40
Nodes (4): migrationDirs(), MIGRATIONS_DIR, SCRATCH_DB, seedAtMigration19()

### Community 142 - "M0-M1 Implementation Plan"
Cohesion: 0.29
Nodes (5): M0-M1 Implementation Brief, mysql-memory-server Integration Testing, BugActivity Audit Rows, M0-M1 Implementation Plan, truncateAll Per-test Reset

### Community 143 - "install.sh"
Cohesion: 0.52
Nodes (6): die(), info(), prompt(), install.sh script, success(), warn()

### Community 145 - "allowBuilds"
Cohesion: 0.29
Nodes (6): allowBuilds, bcrypt, esbuild, prisma, @prisma/engines, packages

### Community 146 - "migration22-custom-fields.test-int.ts"
Cohesion: 0.47
Nodes (5): dirs(), migrateAll(), migrateThrough(), MIGRATIONS_DIR, SCRATCH_DB

### Community 147 - "API contract harness (Bugzilla 5.2 parity)"
Cohesion: 0.33
Nodes (5): API contract harness (Bugzilla 5.2 parity), Fixtures, Layout, Recording fixtures from the live 5.2 reference, Running the replay (offline, deterministic)

### Community 148 - "migration30-whine-claim.test-int.ts"
Cohesion: 0.40
Nodes (5): dirs(), migrateAll(), MIGRATIONS_DIR, SCHEMA_FILE, SCRATCH_DB

### Community 149 - "M5 — Mail"
Cohesion: 0.33
Nodes (6): M5 — Mail, Wave 23 (depends on 82), Wave 24 (depends on 83–87), Wave 25 (depends on 88), Wave 26 (depends on 89), Wave 27 (depends on 90–93)

### Community 152 - "M3 — Bug features"
Cohesion: 0.29
Nodes (7): M3 — Bug features, Wave 13 (depends on 44), Wave 14 (depends on 45–52), Wave 15 (depends on 53), Wave 16 (depends on 56–59), Wave 17 (depends on 60), Wave 18 (depends on 54–62)

### Community 153 - "M6 — API contracts"
Cohesion: 0.29
Nodes (7): M6 — API contracts, Wave 28 (depends on 94; extends task 2), Wave 29 (depends on 95–99), Wave 30 (depends on 100), Wave 31 (depends on 102, 103), Wave 32 (depends on 104, 105), Wave 33 (depends on 101, 106)

### Community 154 - "scripts"
Cohesion: 0.40
Nodes (5): scripts, dev, import, seed, test:integration

### Community 155 - "Importer fidelity harness (M0 task 3)"
Cohesion: 0.40
Nodes (4): Current state: MINIMAL DEV FIXTURE (intentionally red), Importer fidelity harness (M0 task 3), Regenerating the reference dump, Running

### Community 157 - "Bugzilla 5.2 Parity Matrix — Index"
Cohesion: 0.40
Nodes (5): Assessment progress, Bugzilla 5.2 Parity Matrix — Index, Owning milestone/task explanation, Scope definitions, Status of this index

### Community 158 - "bugVisibility.test.ts"
Cohesion: 0.24
Nodes (5): VisibilityControl, CONTROL_VALUES, distinctIds(), groupsAndOutsideUser(), userIdOutsideGroups()

### Community 159 - "votes.test.ts"
Cohesion: 0.60
Nodes (4): canCast(), exceedsBudget(), remainingBudget(), shouldAutoConfirm()

### Community 160 - "scheduler.ts"
Cohesion: 0.21
Nodes (18): Session, getPreferencesForUsers(), buildWhineMail(), claimTick(), MAIL_COLUMNS, nagStaleAssignees(), periodSlot(), releaseTick() (+10 more)

### Community 161 - "server/tsconfig.json"
Cohesion: 0.50
Nodes (3): extends, include, ../../tsconfig.base.json

### Community 163 - "schemas/customFields.test.ts"
Cohesion: 0.40
Nodes (4): customFieldInputSchema, customFieldNameSchema, base, opts

### Community 164 - "M7 Notifications Brief"
Cohesion: 0.50
Nodes (3): Bugmail Composer, Email Preferences, M7 Notifications Brief

### Community 165 - "quicksearch.ts"
Cohesion: 0.28
Nodes (5): ChartField, FIELDS, isField(), parseQuickSearch(), SearchClause

### Community 166 - "shared/tsconfig.json"
Cohesion: 0.50
Nodes (3): extends, include, ../../tsconfig.base.json

### Community 176 - "booleanChart.properties.test.ts"
Cohesion: 0.40
Nodes (4): chart, condition, field, operator

### Community 177 - "enabled.test.ts"
Cohesion: 0.50
Nodes (3): ENV_KEYS, load(), saved

### Community 185 - "permissionRepository.ts"
Cohesion: 0.08
Nodes (32): editComment(), listComments(), shapeWorkTime(), BUG_VISIBILITY_SELECT, bugGroupAllCondition(), bugGroupVisibilityCondition(), BugVisibilityRow, getInsiderGroupId() (+24 more)

### Community 187 - "Typezilla Parallel Plan — Full Bugzilla 5.2 Parity (pv3)"
Cohesion: 0.18
Nodes (10): M0 — Specification and harnesses, M7 — Importer and XML completeness, Risks and mitigations, Rules for every subagent prompt, Scope and acceptance criteria, Typezilla Parallel Plan — Full Bugzilla 5.2 Parity (pv3), Wave 1 (parallel), Wave 34 (depends on 107) (+2 more)

## Knowledge Gaps
- **55 isolated node(s):** `RFC-4511`, `RFC-4515`, `RFC-4514`, `RFC-2865`, `RFC-6238` (+50 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 1437 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **18 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `prisma` connect `src/db.ts` to `flagTypeAdmin.test-int.ts`, `voteSearch.test-int.ts`, `rest.ts`, `timeTrackingRepository.ts`, `requestQueueRepository.ts`, `buglistFormats.ts`, `ref_vitest`, `server.ts`, `BooleanChart`, `src/db.ts`, `ConflictError`, `customFieldRepository.ts`, `bugGroupVisibilityHardening.test-int.ts`, `createCustomField`, `migration20-parity-fields.test-int.ts`, `cli.ts`, `ldap.ts`, `bugRepository.ts`, `bugExportRepository.ts`, `ldap.ts`, `repairs.ts`, `compat.ts`, `createApiKeyFor`, `importWriters.ts`, `run.ts`, `authSecurityHardening.test-int.ts`, `scheduler.ts`, `importPreflight.test-int.ts`, `mfaRepository.ts`, `requireAuth`, `ldapClient.ts`, `recoveryCounter.test-int.ts`, `context.ts`, `authRepository.ts`, `dependencyGraph.ts`, `bugmail.ts`, `flagRepository.ts`, `radiusClient.ts`, `attachmentRepository.ts`, `permissionRepository.ts`, `params/registry.ts`, `seeAlsoUpdate.test-int.ts`, `services.test-int.ts`, `mfaPolicy.test-int.ts`, `createGroupRow`, `accountRecovery.test-int.ts`, `mailQueueRetention.ts`, `seeAlsoRepository.ts`, `requireAdmin`, `workflowRepository.ts`, `repositories/activity.ts`, `checker.ts`, `siteParams.ts`, `ForbiddenError`, `usersAdmin.ts`, `depTree.test-int.ts`, `timeTracking.test-int.ts`, `buglistLongFormat.ts`, `fidelity.test-int.ts`?**
  _High betweenness centrality (0.080) - this node is a cross-community bridge._
- **Are the 11 inferred relationships involving `insertBug()` (e.g. with `makeBug()` and `makeBug()`) actually correct?**
  _`insertBug()` has 11 INFERRED edges - model-reasoned connections that need verification._
- **What connects `RFC-4511`, `RFC-4515`, `RFC-4514` to the rest of the system?**
  _55 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `src/db.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.06859903381642513 - nodes in this community are weakly interconnected._
- **Why does `ValidationError` connect `dependencyGraph.ts` to `flagTypeAdmin.test-int.ts`, `src/db.ts`, `BooleanChart`, `timeTrackingRepository.ts`, `rest.ts`, `buglistFormats.ts`, `createCustomField`, `src/db.ts`, `ConflictError`, `customFieldRepository.ts`, `ldap.ts`, `tabularReport.ts`, `bugRepository.ts`, `ldap.ts`, `repairs.ts`, `compat.ts`, `createApiKeyFor`, `mfaRepository.ts`, `requireAuth`, `authRepository.ts`, `flagRepository.ts`, `permissionRepository.ts`, `attachmentRepository.ts`, `createGroupRow`, `seeAlsoRepository.ts`, `requireAdmin`, `workflowRepository.ts`, `ForbiddenError`, `usersAdmin.ts`, `depTree.test-int.ts`, `buglistLongFormat.ts`?**
  _High betweenness centrality (0.029) - this node is a cross-community bridge._
- **Should `rest.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.05094905094905095 - nodes in this community are weakly interconnected._
- **Why does `NotFoundError` connect `usersAdmin.ts` to `flagTypeAdmin.test-int.ts`, `src/db.ts`, `rest.ts`, `timeTrackingRepository.ts`, `BooleanChart`, `src/db.ts`, `ConflictError`, `customFieldRepository.ts`, `bugRepository.ts`, `bugExportRepository.ts`, `compat.ts`, `createApiKeyFor`, `mfaRepository.ts`, `requireAuth`, `authRepository.ts`, `dependencyGraph.ts`, `flagRepository.ts`, `permissionRepository.ts`, `attachmentRepository.ts`, `attachmentTools.ts`, `createGroupRow`, `seeAlsoRepository.ts`, `requireAdmin`, `ForbiddenError`?**
  _High betweenness centrality (0.016) - this node is a cross-community bridge._