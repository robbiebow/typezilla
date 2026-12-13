# Graph Report - typezilla  (2026-12-12)

## Corpus Check
- 887 files · ~609,163 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 12 file(s) not represented in the graph (top: (none) 6, .example 2, .toml 1)

## Summary
- 5017 nodes · 15039 edges · 187 communities (166 shown, 21 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 346 edges (avg confidence: 0.9)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `713e860c`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- ConflictError
- rpc/xmlrpc.ts
- process.ts
- writers/customFields.ts
- ref_vitest
- web/package.json
- flagRepository.ts
- firstParam
- actions.ts
- ref_vitest
- NotFoundError
- helpers/db.ts
- e2e/helpers.ts
- pv2-018 Task 8 — Extension / REST compatibility recon
- xml.ts
- services.test-int.ts
- tabularReport.ts
- src/index.ts
- biome.json
- ReportBuilder
- whineParity.test-int.ts
- updateBug
- repairs.ts
- createTaxonomy
- rest.ts
- serializers/xmlExport.ts
- importWriters.ts
- jsonrpc.contract.test-int.ts
- schemas/customFields.ts
- api.ts
- workflow.ts
- email/page.tsx
- bugService.ts
- mysql
- m1BugAccess.test.ts
- bugRepository.ts
- importPreflight.test-int.ts
- attachmentTools.ts
- dependencies
- mfaRepository.ts
- 2026-11-20 — M0 Wave 1
- savedSearch.ts
- ldap.ts
- ldap.ts
- seriesRepository.ts
- helpers/db.ts
- depTree.test-int.ts
- attachmentBase.ts
- routes/auth.ts
- extensions/registry.ts
- dependencyRepository.ts
- flags.ts
- markdown.test.ts
- customFieldRepository.ts
- bz52.web
- Typezilla Rebuild Plan
- Tooling and CI Parity Gates
- errors.ts
- markdown.test.ts
- rpc/jsonrpc.ts
- canSeeBug
- usersAdmin.ts
- recoveryCounter.test-int.ts
- shadowDb.ts
- DtdXmlSourceReader
- m1GroupsUsers.test.ts
- Bugzilla 5.2 Parameter Inventory (Reference Only)
- schemas/auth.ts
- bugmailParityPreferences.test.ts
- ldapClient.test.ts
- authSecurityHardening.test-int.ts
- package.json
- bugmail.ts
- import/cli.ts
- t
- steps
- jsonrpc.contract.test-int.ts
- bugTokens.ts
- m1Attachments.test.ts
- buglistFormats.ts
- bugmailTimeRedaction.test.ts
- Typezilla Status
- m5.ts
- emailPreferenceRepository.ts
- bugmailVisibility.test.ts
- XmlSourceReader
- parse.ts
- ImportMap
- createGroupRow
- ldapClient.test.ts
- M6 Search and Bug Lists Brief
- requestQueueRepository.ts
- exports
- openapi.test-int.ts
- writers/m4.ts
- Bugzilla 5.2 WebService Method Inventory (M0 task 1c)
- Progress log
- MysqlSourceReader
- mailQueueRetention.test-int.ts
- M2 Importer Implementation Brief
- server.ts
- directoryAccount.ts
- siteParams.ts
- workflowRepository.ts
- app/bugs/page.tsx
- userPreferenceRepository.ts
- src/index.ts
- flagTypeAdmin.test-int.ts
- TestUser
- reports/page.tsx
- compilerOptions
- importGuard.test.ts
- booleanChart.properties.test.ts
- booleanChart.ts
- server/package.json
- helpers/db.ts
- ref_node_fs
- mfaPersistence.test-int.ts
- M1–M8 task index (from `docs/plans/pv3-019-parallel-plan.md`)
- customFieldRoutes.test-int.ts
- Bugzilla 5.2 Parity Matrix — Index
- compilerOptions
- seeAlsoRepository.ts
- bugzilla-5.2-matrix.md
- params/registry.ts
- Typezilla
- bugmailDigest.test.ts
- migration20-parity-fields.test-int.ts
- attachmentTools.ts
- fidelity.test-int.ts
- nav/registry.ts
- FlagType
- resolution.test.ts
- bugmailParityAlternatives.test.ts
- search/page.tsx
- mfaPolicy.test-int.ts
- releaseCheck.ts
- Typezilla Status
- Custom Field EAV Storage
- Mozilla-inspired UI first iteration
- createUser
- enabled.test.ts
- M0-M1 Implementation Plan
- install.sh
- fieldValues.ts
- allowBuilds
- PatchBudgetError
- API contract harness (Bugzilla 5.2 parity)
- privateOnlyBugmail.test.ts
- Typezilla Parallel Plan — Full Bugzilla 5.2 Parity (pv3)
- adminUsers.test.ts
- scripts
- bugTemplates.ts
- Importer fidelity harness (M0 task 3)
- scheduler.ts
- server/tsconfig.json
- BugVote Model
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
- watchUserRepository.ts
- mfa.test-int.ts
- bugVisibility.test.ts
- cadence.ts
- errors.ts
- Private Cloudflare demo
- pv2-018 Task 23 — Bugzilla REST v1 compatibility layer
- impersonation.test.ts
- schemas/flag.ts
- features/buglistTimeSummary.ts
- Performance baseline — 100k bugs (pv3 M8 tasks 115/117)
- shadowDb.ts
- bugmailParityHeaders.test.ts
- Chrome DevTools UX review — 2026-12-11
- compose.test.ts
- whines.ts

## God Nodes (most connected - your core abstractions)
1. `createUser()` - 250 edges
2. `prisma` - 249 edges
3. `createTaxonomy()` - 213 edges
4. `insertBug()` - 185 edges
5. `ValidationError` - 183 edges
6. `createGroupRow()` - 155 edges
7. `NotFoundError` - 151 edges
8. `buildApp()` - 143 edges
9. `addToGroup()` - 132 edges
10. `createApiKeyFor()` - 112 edges

## Surprising Connections (you probably didn't know these)
- `Remaining review follow-ups` --references--> `BugChildTable`  [INFERRED]
  docs/plans/pv3-019-execution.md → apps/server/src/sanity/queries.ts
- `Remaining review follow-ups` --references--> `BugIdColumn`  [INFERRED]
  docs/plans/pv3-019-execution.md → apps/server/src/sanity/queries.ts
- `pv3 M4 — wave 1 (2026-11-25)` --references--> `canViewBugRow()`  [INFERRED]
  docs/plans/pv3-019-execution.md → apps/server/src/repositories/permissionRepository.ts
- `Wave 1 — request queue (2026-11-25)` --references--> `canViewBugRow()`  [INFERRED]
  docs/plans/pv3-020-m4.md → apps/server/src/repositories/permissionRepository.ts
- `Playwright e2e tests (`apps/web/e2e/`)` --references--> `runSeed()`  [INFERRED]
  docs/plans/v1-010-m9-brief.md → apps/server/src/db/seed.ts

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

## Communities (187 total, 21 thin omitted)

### Community 0 - "ConflictError"
Cohesion: 0.05
Nodes (77): ConflictError, NotFoundError, createClassification(), deleteClassification(), listClassifications(), updateClassification(), assertComponent(), assertProduct() (+69 more)

### Community 1 - "rpc/xmlrpc.ts"
Cohesion: 0.09
Nodes (42): logout(), resolveApiKeyUser(), revokeApiKeyByValue(), xmlrpcRoutes(), ANONYMOUS, bugAddComment(), bugComments(), bugCreate() (+34 more)

### Community 2 - "process.ts"
Cohesion: 0.11
Nodes (25): bugIdFromField(), CommittedEmailIn, EmailActor, EmailInResult, KNOWN_FIELDS, parsePrivateFlag(), processEmailMessage(), resolveAssignee() (+17 more)

### Community 3 - "writers/customFields.ts"
Cohesion: 0.09
Nodes (26): CustomFieldType, inferType(), isBoolean(), isDate(), mapFieldType(), MappedFieldType, MergedOption, mergeOptions() (+18 more)

### Community 4 - "ref_vitest"
Cohesion: 0.04
Nodes (43): buildApp(), firstHeader(), loggerConfig(), CORE_GROUPS, ensureCoreGroups(), runSeed(), normalize(), resolveClientIp() (+35 more)

### Community 5 - "web/package.json"
Cohesion: 0.10
Nodes (24): dependencies, next@^16.4.6, react@^19.3.1, react-dom@^19.3.1, @typezilla/shared@workspace:*, devDependencies, mysql2@^3.24.6, @playwright/test@^1.64.1 (+16 more)

### Community 6 - "flagRepository.ts"
Cohesion: 0.13
Nodes (25): ActorContext, currentActor(), currentRequestId(), runWithActor(), storage, ActivityChange, activityEntry(), activityValue() (+17 more)

### Community 7 - "firstParam"
Cohesion: 0.06
Nodes (73): config, Classification, FlagTypesPage(), KeywordsPage(), ParamListBody, ParamRow, ParamsPage(), ControlSelect() (+65 more)

### Community 8 - "actions.ts"
Cohesion: 0.08
Nodes (73): ActivatePage(), ClassificationsPage(), CustomFieldsPage(), addCcAction(), addCommentAction(), addComponentWatchAction(), addDependencyAction(), addSeeAlsoAction() (+65 more)

### Community 9 - "ref_vitest"
Cohesion: 0.04
Nodes (75): adapter, primary, prisma, claimable(), clearSentMails(), createEnvTransport(), deliver(), flushMailQueue() (+67 more)

### Community 10 - "NotFoundError"
Cohesion: 0.19
Nodes (18): getSetting(), getSettingValue(), listSettings(), SELECT, setSettingDefault(), deleteUser(), present(), searchUsers() (+10 more)

### Community 11 - "helpers/db.ts"
Cohesion: 0.11
Nodes (27): PreflightError, DRY_RUN_TABLES, ImportStageError, runImport(), mapGroupInheritance(), MappedFieldValue, mapStatusWorkflow(), mapValueListRow() (+19 more)

### Community 12 - "e2e/helpers.ts"
Cohesion: 0.09
Nodes (12): getActivationToken(), ADMIN, API, loginAs(), PASSWORD, USER, bugIds, createdBugs (+4 more)

### Community 13 - "pv2-018 Task 8 — Extension / REST compatibility recon"
Cohesion: 0.11
Nodes (18): 1.2 `/rest/*` in `apps/server/src/routes/products.ts`, 1.3 Non-`/rest` in `apps/server/src/routes/auth.ts`, 1. Current HTTP surface (authoritative line numbers), 2.2 List envelope — `{data,total,limit,offset}` vs `{bugs:[...]}`, 2.3 Field naming — camelCase vs Bugzilla snake_case, 2.4 Auth — `ApiKey` header vs Bugzilla token/key params, 2.5 Login — `/rest/login` does not exist, 2. Cross-cutting shape deltas (the expensive ones) (+10 more)

### Community 14 - "xml.ts"
Cohesion: 0.06
Nodes (67): ResolvedBug, ATTACHMENT_CONTAINERS, ATTACHMENT_SCALARS, AttachmentRow, BUG_CONTAINERS, BUG_SCALARS, BugRow, BugzillaDtdAttachment (+59 more)

### Community 15 - "services.test-int.ts"
Cohesion: 0.08
Nodes (8): Auth, authed(), ENV_VARS, makeBug(), makeMailedBug(), PARAMS, radiusAccept(), startRadiusServer()

### Community 16 - "tabularReport.ts"
Cohesion: 0.12
Nodes (28): parseChart(), tabularQuery, tabularReportRoutes(), aggregateRows(), chartHeight(), crc32(), CRC_TABLE, csvEscape() (+20 more)

### Community 17 - "src/index.ts"
Cohesion: 0.06
Nodes (43): Named, CustomFieldInputs(), EDITABLE_RESOLUTIONS, EditBug, EditForm(), EditProductOption, Activity, BugPage() (+35 more)

### Community 18 - "biome.json"
Cohesion: 0.22
Nodes (10): mapControlValue(), diffVisibility(), GroupControlRow, mapGroupControl(), ClassificationRow, mapClassification(), Named, TaxonomyInput (+2 more)

### Community 19 - "ReportBuilder"
Cohesion: 0.06
Nodes (22): EntityCounts, ImportReport, ImportWarning, ReportBuilder, harness(), loadParamsWriter(), loadValuesTransform(), statusRows (+14 more)

### Community 20 - "whineParity.test-int.ts"
Cohesion: 0.06
Nodes (21): authed(), cleanupProductIds, authed(), marker(), setup(), setVotes(), votesSum(), createParityWhine (+13 more)

### Community 21 - "updateBug"
Cohesion: 0.06
Nodes (22): updateBug(), createCustomField(), invalidate(), authedHeaders(), seed(), mkFields(), authHeaders(), mkFields() (+14 more)

### Community 22 - "repairs.ts"
Cohesion: 0.14
Nodes (21): ascending(), bugIdsWhere(), runSanityChecks(), SanityProblem, BUG_CHILD_TABLES, BugChildTable, BugIdColumn, deleteOrphanedRows() (+13 more)

### Community 23 - "createTaxonomy"
Cohesion: 0.04
Nodes (55): createTaxonomy(), insertBug(), makeBugs(), setup(), authorOwnsAttachment(), editorAuthoredAttachmentOnOthersBug(), insertAttachment(), spies (+47 more)

### Community 24 - "rest.ts"
Cohesion: 0.04
Nodes (88): ForbiddenError, ValidationError, assertAttachmentSize(), listBugs(), listComponentWatches(), removeComponentWatch(), addCustomFieldOption(), assertField() (+80 more)

### Community 25 - "serializers/xmlExport.ts"
Cohesion: 0.11
Nodes (28): AttachmentRow, CommentRow, findBug(), FlagRow, formatDateOnly(), isInsider(), loadBugExport(), toBuffer() (+20 more)

### Community 26 - "importWriters.ts"
Cohesion: 0.11
Nodes (30): bugBatch(), Ctx, fetchFixtureBlob(), FIXTURE_BLOBS, importAttachments(), importBugs(), importTaxonomy(), importThroughBugs() (+22 more)

### Community 27 - "jsonrpc.contract.test-int.ts"
Cohesion: 0.17
Nodes (14): ContractCase, ContractFixture, loadFixtures(), normalizeVolatile(), typezillaPath(), VOLATILE, VOLATILE_KEYS, ADMIN (+6 more)

### Community 28 - "schemas/customFields.ts"
Cohesion: 0.08
Nodes (26): buildCustomFieldsSchema(), CUSTOM_FIELD_TYPES, CustomFieldInput, CustomFieldOptionInput, customFieldOptionInputSchema, CustomFieldType, customFieldTypeSchema, FieldDef (+18 more)

### Community 29 - "api.ts"
Cohesion: 0.08
Nodes (24): GET(), GET(), FORMATS, GET(), FORMATS, GET(), ImpersonationBanner(), metadata (+16 more)

### Community 30 - "workflow.ts"
Cohesion: 0.07
Nodes (31): ACTIVITY_FIELD_NAMES, ActivityLookups, ActivityRow, EMAIL_FIELDS, mapActivity(), BugRow, attachIdFromExtraData(), CommentRow (+23 more)

### Community 31 - "email/page.tsx"
Cohesion: 0.25
Nodes (8): DELIVERY_LABEL_KEYS, DELIVERY_SETTINGS, eventLabel(), MATRIX_EVENT_ROWS, ProfileEmailPage(), ROLE_COLUMNS, ROLE_KEYS, UserPreference

### Community 32 - "bugService.ts"
Cohesion: 0.05
Nodes (111): assertAttachmentVisible(), authorizeAttachmentEdit(), deleteAttachment(), FIELD_NAMES, getAttachment(), isAdminMember(), listAttachments(), markObsolete() (+103 more)

### Community 33 - "mysql"
Cohesion: 0.05
Nodes (37): context, dockerfile, mailpit, mysql, DATABASE_URL, HOST, MYSQL_DATABASE, MYSQL_PASSWORD (+29 more)

### Community 34 - "m1BugAccess.test.ts"
Cohesion: 0.09
Nodes (19): BugLookups, mapBug(), mapBugTime(), MappedSeeAlso, mapSeeAlso(), SeeAlsoRow, Ctx, KNOWN_RESOLUTIONS (+11 more)

### Community 35 - "bugRepository.ts"
Cohesion: 0.04
Nodes (70): applyCcs(), InvalidReferenceError, MidairCollisionError, WorkflowError, applyBugUpdate(), applyCreateParams(), assertChangeParams(), assertGroupChangeAllowed() (+62 more)

### Community 36 - "importPreflight.test-int.ts"
Cohesion: 0.06
Nodes (34): failingSource(), fakeSource(), FakeSourceOptions, fullColumns(), Row, SchemaColumn, fixtureSql(), FROZEN (+26 more)

### Community 37 - "attachmentTools.ts"
Cohesion: 0.09
Nodes (24): byteLength(), diffPostImages(), displayPath(), escapeHtml(), fileKey(), FileState, hunkHeader(), InterdiffOptions (+16 more)

### Community 38 - "dependencies"
Cohesion: 0.08
Nodes (31): dependencies, bcrypt@^6.0.0, fastify@^5.12.7, @fastify/cookie@^11.1.3, @fastify/multipart@^10.1.5, @fastify/rate-limit@^11.2.1, @fastify/swagger@^9.9.2, @fastify/swagger-ui@^6.1.2 (+23 more)

### Community 39 - "mfaRepository.ts"
Cohesion: 0.12
Nodes (37): base32Decode(), base32Encode(), generateTotpSecret(), otpauthUrl(), totpAt(), RFC-6238, verifyTotp(), verifyTotpStep() (+29 more)

### Community 40 - "2026-11-20 — M0 Wave 1"
Cohesion: 0.08
Nodes (23): 2026-11-20 — M0 Wave 1, M1 execution and first gate, M2 implementation and working gate, M3 hardening wave and milestone gate (2026-11-25), M3 task 53 + 52 — schema slice and importer M3 (2026-11-22), Next work, Next work, pv3 execution log (+15 more)

### Community 41 - "savedSearch.ts"
Cohesion: 0.11
Nodes (14): Condition, convertSavedSearch(), FIELDS, IGNORED, NamedQueryRow, M5Input, SavedSearchesInput, writeSavedSearches() (+6 more)

### Community 42 - "ldap.ts"
Cohesion: 0.08
Nodes (39): bind(), boundConnections, cacheKey(), Connection, encodeLength(), enumerated(), integer(), ldapMessage() (+31 more)

### Community 43 - "ldap.ts"
Cohesion: 0.09
Nodes (26): AuthProvider, fastify, FastifyInstance, getAuthProvider(), ldapEnvConfig(), parseRoleMap(), LDAP_PARAMS, ldapOverrides() (+18 more)

### Community 44 - "seriesRepository.ts"
Cohesion: 0.06
Nodes (62): CollectResult, collectStats(), isRealCalendarDate(), lockName(), OLD_DATASETS, OPEN_DATASETS, RESOLVED_DATASETS, runCollection() (+54 more)

### Community 45 - "helpers/db.ts"
Cohesion: 0.10
Nodes (23): bootStandalone(), bootWorkerDb(), createCachedConnect(), defaultDeps, MySQLDB, resolveWorkerId(), schemaNameForWorker(), schemaNameFromUrl() (+15 more)

### Community 46 - "depTree.test-int.ts"
Cohesion: 0.12
Nodes (19): CLIENTS_DIR, execFileAsync, runCli(), runProcess(), runPython(), seedBug(), configureDot(), link() (+11 more)

### Community 47 - "attachmentBase.ts"
Cohesion: 0.22
Nodes (11): AttachmentBaseConfig, AttachmentBaseRequest, buildAttachmentBaseRedirect(), DEFAULT_PORTS, sameHost(), splitHost(), stripTrailingSlash(), validAttachmentBase() (+3 more)

### Community 48 - "routes/auth.ts"
Cohesion: 0.10
Nodes (44): applyRegistrationPolicy(), Complexity, COMPLEXITY_RULES, configuredComplexity(), loginPasswordNeedsChange(), parseRegexpParam(), sessionCookieSettings(), activateUser() (+36 more)

### Community 49 - "extensions/registry.ts"
Cohesion: 0.10
Nodes (17): bugAfterUpdate, BugAfterUpdateContext, bugBeforeUpdate, BugBeforeUpdateContext, HookHandler, hooks, HookUnregister, HookVetoError (+9 more)

### Community 50 - "dependencyRepository.ts"
Cohesion: 0.11
Nodes (28): addDependency(), applyCreateDependencies(), buildDirectionTree(), deepestLevel(), DependencyTree, DependencyTreeNode, DependencyTreeOptions, expandNode() (+20 more)

### Community 51 - "flags.ts"
Cohesion: 0.16
Nodes (18): FlagRow, FlagTargetRow, FlagTypeRow, mapFlag(), mapFlagTarget(), mapFlagType(), lookupMap(), recordMap() (+10 more)

### Community 52 - "markdown.test.ts"
Cohesion: 0.31
Nodes (10): codeToken(), escapeHtml(), isBlockStart(), renderBlocks(), renderCommentMarkdown(), renderInline(), renderLinks(), stripDangerousMarkup() (+2 more)

### Community 53 - "customFieldRepository.ts"
Cohesion: 0.11
Nodes (21): afterValue(), beforeValue(), CustomFieldOptionPatch, customFieldOptionPatchSchema, CustomFieldOptionView, CustomFieldPatch, customFieldPatchSchema, CustomValueChange (+13 more)

### Community 54 - "bz52.web"
Cohesion: 0.09
Nodes (22): context, dockerfile, build, environment, image, tmpfs, volumes, build (+14 more)

### Community 55 - "Typezilla Rebuild Plan"
Cohesion: 0.09
Nodes (18): Permission Engine Design, Typezilla Rebuild Plan, Monorepo Layout, Test Strategy, Bug Workflow State Machine, M2 Identity and Sessions Brief, Permission Property Invariants, M3 Permission Engine Brief (+10 more)

### Community 56 - "Tooling and CI Parity Gates"
Cohesion: 0.19
Nodes (13): CONTROL_VALUES, flattenGroups(), GroupGroupRow, GroupRow, mapGroup(), mapGroupName(), UserGroupRow, mapUser() (+5 more)

### Community 57 - "errors.ts"
Cohesion: 0.05
Nodes (76): BugzillaWsError, fastify, FastifyRequest, requireAuth(), updateAttachment(), deleteBug(), assertInvolved(), BUG_SELECT (+68 more)

### Community 58 - "markdown.test.ts"
Cohesion: 0.18
Nodes (7): Comment(), CommentBody(), CommentData, translations, appendQuotedReply(), quoteCommentReply(), react-dom

### Community 59 - "rpc/jsonrpc.ts"
Cohesion: 0.18
Nodes (13): jsonrpcRoutes(), asParam(), Handler, handlers, idList(), JsonRpcError, JsonRpcRequest, JsonRpcResponse (+5 more)

### Community 60 - "canSeeBug"
Cohesion: 0.12
Nodes (21): M1 — Security and data model, Wave 2 (depends on 3, 5, 7), Wave 3 (depends on 8–13), Wave 4 (depends on 14, 15), Wave 5 (depends on 17), Wave 6 (depends on 16–20), Findings, Low — observations, no change required (+13 more)

### Community 61 - "usersAdmin.ts"
Cohesion: 0.15
Nodes (20): FIXTURES_DIR, SEEDS, seedUser(), decodeEntities(), decodeValue(), decodeXmlRpcResponse(), encodeValue(), encodeXmlRpcCall() (+12 more)

### Community 62 - "recoveryCounter.test-int.ts"
Cohesion: 0.24
Nodes (9): base32Decode(), codeFor(), enrollAndActivate(), passwordLoginForMfa(), post(), STEP, T0, totpAt() (+1 more)

### Community 63 - "shadowDb.ts"
Cohesion: 0.29
Nodes (9): registerInfraEffects(), INFRA_PARAMS, InfraParams, loadInfraParams(), perRequest, readInfraParams(), closeShadowClients(), runWithShadow() (+1 more)

### Community 64 - "DtdXmlSourceReader"
Cohesion: 0.18
Nodes (3): decimal2(), DtdXmlSourceReader, SourceRow

### Community 65 - "m1GroupsUsers.test.ts"
Cohesion: 0.06
Nodes (30): DtdWarning, Prisma, ResolvedAttachment, ResolvedComment, ResolvedFlag, existing(), EXPECTED_CHARSET, ids() (+22 more)

### Community 66 - "Bugzilla 5.2 Parameter Inventory (Reference Only)"
Cohesion: 0.11
Nodes (19): Bugzilla 5.2 Parameter Inventory (Reference Only), Counts, Panel: Admin (`Bugzilla/Config/Admin.pm`, sortkey 200) — 4 parameters, Panel: Advanced (`Bugzilla/Config/Advanced.pm`, sortkey 1700) — 4 parameters, Panel: Attachment (`Bugzilla/Config/Attachment.pm`, sortkey 400) — 5 parameters, Panel: Auth (`Bugzilla/Config/Auth.pm`, sortkey 300) — 14 parameters, Panel: BugChange (`Bugzilla/Config/BugChange.pm`, sortkey 500) — 7 parameters, Panel: BugFields (`Bugzilla/Config/BugFields.pm`, sortkey 600) — 10 parameters (+11 more)

### Community 67 - "schemas/auth.ts"
Cohesion: 0.17
Nodes (13): activateSchema, createApiKeySchema, emailChangeSchema, forgotPasswordSchema, LoginInput, loginSchema, passwordPolicy(), RegisterInput (+5 more)

### Community 68 - "bugmailParityPreferences.test.ts"
Cohesion: 0.17
Nodes (7): events, EVT, getPreferencesForUsers, REL, roles, sendMail, state

### Community 69 - "ldapClient.test.ts"
Cohesion: 0.26
Nodes (10): base32Decode(), codeFor(), enrollAndActivate(), fourWrongTotp(), passwordLoginForMfa(), post(), STEP, T0 (+2 more)

### Community 70 - "authSecurityHardening.test-int.ts"
Cohesion: 0.24
Nodes (9): base32Decode(), codeFor(), enrollAndActivate(), passwordLoginForMfa(), post(), STEP, T0, totpAt() (+1 more)

### Community 71 - "package.json"
Cohesion: 0.12
Nodes (18): devDependencies, typescript@^5.9.3, vitest@^5.0.5, typescript, vitest, name, packageManager, private (+10 more)

### Community 72 - "bugmail.ts"
Cohesion: 0.07
Nodes (34): runMailBeforeSendHooks(), BugChange, claimableDigest(), determineEvents(), DigestEntry, digestSchedulerEnabled(), escapeHtml(), EventType (+26 more)

### Community 73 - "import/cli.ts"
Cohesion: 0.14
Nodes (17): CliDeps, defaultSource(), errorText(), issueLines(), legacyXml(), Out, printReport(), printWarnings() (+9 more)

### Community 74 - "t"
Cohesion: 0.18
Nodes (12): Catalog, catalog, en, localeSchema, SUPPORTED_LOCALES, UserLocale, mailCatalog, mailEn (+4 more)

### Community 75 - "steps"
Cohesion: 0.09
Nodes (28): runs-on, steps, jobs, e2e, security, test, name, on (+20 more)

### Community 76 - "jsonrpc.contract.test-int.ts"
Cohesion: 0.29
Nodes (6): FIXTURES_DIR, JsonRpcCase, SeedContext, SEEDS, seedUser(), withLoginToken()

### Community 77 - "bugTokens.ts"
Cohesion: 0.15
Nodes (23): assertTokenSecretConfigured(), canonicalIds(), decode(), encode(), expiresAt(), issueMassToken(), issueUpdateToken(), resolveTokenSecret() (+15 more)

### Community 78 - "m1Attachments.test.ts"
Cohesion: 0.23
Nodes (7): AttachmentRow, mapAttachment(), AttachmentInput, writeAttachment(), lookups, lookups, row

### Community 79 - "buglistFormats.ts"
Cohesion: 0.06
Nodes (49): BuglistPreferences, BuglistPreferencesPatch, BuglistSortKey, decodeColumns(), decodeSort(), getBuglistPreferences(), updateBuglistPreferences(), baseUrlFor() (+41 more)

### Community 81 - "Typezilla Status"
Cohesion: 0.17
Nodes (11): M1 Parity Fields and Audit Completeness, M2 Bugzilla 5 Importer, M4 Reports and Whining, M5 Voting, Post-v1 Implementation Plan, M4 Outcome Notes, M4 Reports and Whining Brief, M5 Review Follow-ups (+3 more)

### Community 82 - "m5.ts"
Cohesion: 0.10
Nodes (20): ComponentWatchRow, EmailSettingRow, M5Rows, NamedqueryGroupMapRow, RUN_DAY_TO_ISO, runDayCadence(), runTimeHour(), UserGroupRow (+12 more)

### Community 83 - "emailPreferenceRepository.ts"
Cohesion: 0.13
Nodes (23): assertMatrixCellKey(), getMatrixPreference(), getPreferences(), getPreferencesForUsers(), isGlobalEvent(), isMatrixEvent(), legacyEventName(), MATRIX_CELLS (+15 more)

### Community 86 - "parse.ts"
Cohesion: 0.18
Nodes (20): EmailCliDeps, Out, runEmailCli(), RFC-2822, collectParts(), decodeAttachmentBody(), decodeQuotedPrintable(), decodeText() (+12 more)

### Community 88 - "createGroupRow"
Cohesion: 0.03
Nodes (83): createAttachment(), setSystemParameter(), FIXTURES_DIR, grantAdmin(), grantEditbugs(), referenceTaxonomyTuple(), SeedContext, seedReferenceTaxonomy() (+75 more)

### Community 89 - "ldapClient.test.ts"
Cohesion: 0.33
Nodes (12): encodeLength(), enumerated(), ldapMessage(), ldapResult(), octetString(), parseChildren(), parseTlv(), SearchEvent (+4 more)

### Community 90 - "M6 Search and Bug Lists Brief"
Cohesion: 0.15
Nodes (9): Whine Scheduler, Boolean Chart Query Builder, CSV Export Function, Quicksearch Parser, Saved Searches, M6 Search and Bug Lists Brief, CSV Export, Grouped-Count Reports (+1 more)

### Community 91 - "requestQueueRepository.ts"
Cohesion: 0.21
Nodes (12): GROUP_KEYS, groupKey(), isRequestGroup(), isRequestStatus(), listRequests(), RequestGroup, RequestQueue, RequestQueueQuery (+4 more)

### Community 92 - "exports"
Cohesion: 0.06
Nodes (32): dependencies, zod@^4.6.7, devDependencies, fast-check@^4.10.2, @types/node@^26.6.6, typescript@^5.9.3, exports, ./charts/tabularReport (+24 more)

### Community 93 - "openapi.test-int.ts"
Cohesion: 0.12
Nodes (15): devDependencies, @apidevtools/swagger-parser@^13.1.0, mysql-memory-server@^1.17.0, @types/bcrypt@^6.0.0, @types/nodemailer@^8.0.2, typescript@^5.9.3, vitest@^5.0.5, typescript (+7 more)

### Community 94 - "writers/m4.ts"
Cohesion: 0.24
Nodes (17): asUtcDate(), BugUserLastVisitRow, CategoryGroupMapRow, NamedqueryFooterLinkRow, NamedqueryGroupMapRow, ProfileSettingRow, SeriesDataRow, seriesDate() (+9 more)

### Community 95 - "Bugzilla 5.2 WebService Method Inventory (M0 task 1c)"
Cohesion: 0.15
Nodes (13): Bugzilla 5.2 WebService Method Inventory (M0 task 1c), Bugzilla::WebService::Bug, Bugzilla::WebService::BugUserLastVisit, Bugzilla::WebService::Bugzilla, Bugzilla::WebService::Classification, Bugzilla::WebService::Component, Bugzilla::WebService::FlagType, Bugzilla::WebService::Group (+5 more)

### Community 96 - "Progress log"
Cohesion: 0.12
Nodes (15): Checklist, M4 gate — PASS (2026-11-27), Progress log, pv3 M4 — search, lists, reports, charts, requests, user pages, Scope and reference, Slice order, Wave 1 — request queue (2026-11-25), Wave 2 — most-frequently-reported (2026-11-25) (+7 more)

### Community 97 - "MysqlSourceReader"
Cohesion: 0.19
Nodes (5): isCfName(), MysqlSourceReader, q(), SchemaInfo, M4_TABLES

### Community 98 - "mailQueueRetention.test-int.ts"
Cohesion: 0.13
Nodes (19): cutoffFor(), parseRetentionDays(), pruneMailQueue(), prunePendingDigestEntries(), pruneWhineNagState(), retentionEnabled(), runRetention(), startRetentionScheduler() (+11 more)

### Community 99 - "M2 Importer Implementation Brief"
Cohesion: 0.18
Nodes (9): Bugzilla 5 Test Fixture, Golden Import Snapshot, ImportMap Id Mapping, Import Report, M2 Importer Implementation Brief, M2 Outcome Notes, Import Preflight Checks, Source Charset Modes (+1 more)

### Community 100 - "server.ts"
Cohesion: 0.09
Nodes (18): SEED_PASSWORD, StartOptions, startServer(), startMysqlOnce(), Running, flushMailQueue, Running, startRetentionScheduler (+10 more)

### Community 101 - "directoryAccount.ts"
Cohesion: 0.16
Nodes (15): INVALID_CREDENTIALS, isLocalAccount(), signInDirectoryAccount(), loginInput, RadiusConfig, attribute(), hidePassword(), md5() (+7 more)

### Community 102 - "siteParams.ts"
Cohesion: 0.21
Nodes (12): DISPLAY_PARAMS, escapeHtml(), fastify, FastifyRequest, isAdmin(), maskEmails(), pathOf(), PUBLIC_PREFIXES (+4 more)

### Community 103 - "workflowRepository.ts"
Cohesion: 0.08
Nodes (30): assertNoStrandedBugs(), getWorkflowDefinition(), pairKey(), saveWorkflowDefinition(), WorkflowDb, Corrections made during orchestrator verification, Delegation outcomes, M0 — Specification and harnesses (+22 more)

### Community 104 - "app/bugs/page.tsx"
Cohesion: 0.06
Nodes (41): ColumnPicker(), BugRow, MassChangeTable(), PRIORITIES, SortHeader, BugListPage(), BuglistPreferences, columnsParam() (+33 more)

### Community 105 - "userPreferenceRepository.ts"
Cohesion: 0.12
Nodes (31): BUG_SELECT, listPersonalBugs(), listPersonalRequests(), listPersonalVotes(), Paged, PersonalBugRole, PersonalBugRow, PersonalRequestRole (+23 more)

### Community 106 - "src/index.ts"
Cohesion: 0.06
Nodes (16): VERSION, createAttachmentSchema, alias, CreateBugInput, createBugSchema, isoDate, timeInputSchema, addMemberSchema (+8 more)

### Community 107 - "flagTypeAdmin.test-int.ts"
Cohesion: 0.07
Nodes (16): createComponent(), createProduct(), createVersion(), duplicateFixture(), MoveFixture, moveFixture(), apiUser(), BINARY (+8 more)

### Community 108 - "TestUser"
Cohesion: 0.10
Nodes (22): TestUser, changeEmail(), failLogins(), login(), loginAsAdmin(), mailTo(), post(), T0 (+14 more)

### Community 109 - "reports/page.tsx"
Cohesion: 0.13
Nodes (16): GROUP_BY_FIELDS, Report, ReportGroup, ReportsPage(), SavedSearch, TabularPage, TabularTable, TimeReport (+8 more)

### Community 110 - "compilerOptions"
Cohesion: 0.18
Nodes (10): compilerOptions, allowJs, incremental, jsx, moduleResolution, plugins, exclude, extends (+2 more)

### Community 111 - "importGuard.test.ts"
Cohesion: 0.33
Nodes (5): findForbiddenImports(), IMPORT_DIR, specifiers(), tsFiles(), WORKFLOW_VALIDATORS

### Community 112 - "booleanChart.properties.test.ts"
Cohesion: 0.40
Nodes (4): chart, condition, field, operator

### Community 113 - "booleanChart.ts"
Cohesion: 0.08
Nodes (32): BooleanChartGroup, booleanChartSchema, BugWhere, CHART_FIELDS, ChartField, compileChart(), compileCondition(), compileConditionLeaf() (+24 more)

### Community 114 - "server/package.json"
Cohesion: 0.23
Nodes (8): ComponentWatcher, RecipientOptions, resolveRecipients(), bug, recipientsFor(), base, base, Wave 2 (depends on 1 — green for wave-1 behaviors; builders need their red tests to exist)

### Community 115 - "helpers/db.ts"
Cohesion: 0.05
Nodes (54): FIXTURE_DIR, fixtureDbName(), loadBugzillaFixture(), scratchDbName(), startMysqlOnceForWorker(), BRIEF_TABLES, Fixture, load() (+46 more)

### Community 116 - "ref_node_fs"
Cohesion: 0.05
Nodes (31): FeatureRouteModule, featureRoutes(), loadFeatureRouteModules(), fixtureDir, readme, FIXTURE_README, README, around() (+23 more)

### Community 117 - "mfaPersistence.test-int.ts"
Cohesion: 0.14
Nodes (15): headerName(), headerValue(), resolveEnvUser(), USER_SELECT, AUTH_PROVIDER_ENV, base32Decode(), challengeRow(), codeFor() (+7 more)

### Community 118 - "M1–M8 task index (from `docs/plans/pv3-019-parallel-plan.md`)"
Cohesion: 0.20
Nodes (10): M0 — Specification and harnesses (tasks 1–7), M1–M8 task index (from `docs/plans/pv3-019-parallel-plan.md`), M1 — Security and data model (tasks 8–21), M2 — Admin configuration (tasks 22–44), M3 — Bug features (tasks 45–63), M4 — Search, lists and reports (tasks 64–82), M5 — Mail (tasks 83–94), M6 — API contracts (tasks 95–107) (+2 more)

### Community 119 - "customFieldRoutes.test-int.ts"
Cohesion: 0.40
Nodes (4): authed(), mk(), mkSelect(), useValue()

### Community 120 - "Bugzilla 5.2 Parity Matrix — Index"
Cohesion: 0.29
Nodes (7): Accepted non-blocking gaps, Assessment progress, Bugzilla 5.2 Parity Matrix — Index, M8 closure counts, Owning milestone/task explanation, Scope definitions, Status of this index

### Community 121 - "compilerOptions"
Cohesion: 0.20
Nodes (9): compilerOptions, esModuleInterop, forceConsistentCasingInFileNames, module, moduleResolution, noEmit, skipLibCheck, strict (+1 more)

### Community 122 - "seeAlsoRepository.ts"
Cohesion: 0.15
Nodes (31): recordActivity(), addSeeAlsoUrl(), applyCreateSeeAlso(), assertCanEditAll(), BugLock, canEditLocalBug(), isAppError(), listInTx() (+23 more)

### Community 123 - "bugzilla-5.2-matrix.md"
Cohesion: 0.22
Nodes (4): Bugzilla 5.2 Reference Inventory — CGI Scripts, email_in.pl, and User Settings, Root CGI scripts and email_in.pl, Row counts, User setting definitions

### Community 124 - "params/registry.ts"
Cohesion: 0.14
Nodes (16): planParameters(), writeParameters(), invalidateParameterCache(), loadParamsTransform(), MULTI_CHOICES, PARAM_NAMES, PARAM_PANELS, PARAM_REGISTRY (+8 more)

### Community 125 - "Typezilla"
Cohesion: 0.22
Nodes (3): Bugzilla 5 Importer, Custom Fields, Typezilla

### Community 126 - "bugmailDigest.test.ts"
Cohesion: 0.22
Nodes (4): digestApi, getUserPreferenceMock, sendMail, state

### Community 127 - "migration20-parity-fields.test-int.ts"
Cohesion: 0.40
Nodes (4): migrationDirs(), MIGRATIONS_DIR, SCRATCH_DB, seedAtMigration19()

### Community 128 - "attachmentTools.ts"
Cohesion: 0.22
Nodes (16): CodedHttpError, resolveUser(), getSystemParameterValuesFresh(), buildAppBaseRedirect(), isAttachmentBaseHost(), attachmentMeta(), attachmentToolsRoutes(), authorizeContentViewer() (+8 more)

### Community 129 - "fidelity.test-int.ts"
Cohesion: 0.29
Nodes (4): SQL_PATH, statusMappings, targetRows(), targetTables()

### Community 130 - "nav/registry.ts"
Cohesion: 0.36
Nodes (6): navItems, loadNavItems(), NavItemModule, navItemsFor(), NavAudience, NavItem

### Community 131 - "FlagType"
Cohesion: 0.21
Nodes (13): Session, FlagType, Keyword, Component, Named, Attachment, Bug, Series (+5 more)

### Community 133 - "bugmailParityAlternatives.test.ts"
Cohesion: 0.29
Nodes (3): getUserPreference, sendMail, state

### Community 134 - "search/page.tsx"
Cohesion: 0.21
Nodes (10): AdvancedSearchForm(), AdvancedSearchFormProps, ConditionRow, EMPTY_ROW, BugRow, isChartJson(), MetaResponse, SearchPage() (+2 more)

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

### Community 139 - "Mozilla-inspired UI first iteration"
Cohesion: 0.25
Nodes (7): Design, Goal, Mozilla-inspired UI first iteration, Risks, Scope, Tasks, Test strategy

### Community 140 - "createUser"
Cohesion: 0.04
Nodes (44): createApiKeyFor(), createUser(), authed(), authed(), defaultPreferences, apiHeaders(), authHeaders(), setup() (+36 more)

### Community 141 - "enabled.test.ts"
Cohesion: 0.50
Nodes (3): ENV_KEYS, load(), saved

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

### Community 147 - "API contract harness (Bugzilla 5.2 parity)"
Cohesion: 0.29
Nodes (6): API contract harness (Bugzilla 5.2 parity), Fixtures, Layout, Real clients (XML-RPC, JSON-RPC and REST), Recording fixtures from the live 5.2 reference, Running the replay (offline, deterministic)

### Community 149 - "Typezilla Parallel Plan — Full Bugzilla 5.2 Parity (pv3)"
Cohesion: 0.05
Nodes (43): M2 — Admin configuration, M3 — Bug features, M4 — Search, lists and reports, M5 — Mail, M6 — API contracts, M7 — Importer and XML completeness, M8 — Final checks, Risks and mitigations (+35 more)

### Community 151 - "adminUsers.test.ts"
Cohesion: 0.25
Nodes (6): ADMIN, adminSession, db, inject(), plebSession, USER

### Community 152 - "scripts"
Cohesion: 0.33
Nodes (6): scripts, dev, import, seed, test:integration, test:perf

### Community 153 - "bugTemplates.ts"
Cohesion: 0.38
Nodes (5): BugDescriptionInput, formatBugDescription(), GUIDED_PLACEHOLDER_KEYS, GUIDED_SECTIONS, meaningful()

### Community 155 - "Importer fidelity harness (M0 task 3)"
Cohesion: 0.40
Nodes (4): Current state: reference-generated dump, Importer fidelity harness (M0 task 3), Regenerating the reference dump, Running

### Community 160 - "scheduler.ts"
Cohesion: 0.09
Nodes (30): buildWhineMail(), BuildWhineMailInput, MAIL_ROW_CAP, WhineRow, WhineSection, claimTick(), deliveryRecipients(), MAIL_COLUMNS (+22 more)

### Community 161 - "server/tsconfig.json"
Cohesion: 0.50
Nodes (3): extends, include, ../../tsconfig.base.json

### Community 164 - "M7 Notifications Brief"
Cohesion: 0.50
Nodes (3): Bugmail Composer, Email Preferences, M7 Notifications Brief

### Community 165 - "quicksearch.ts"
Cohesion: 0.09
Nodes (33): Operator, clausesToConditions(), clauseToConditions(), clauseToGroups(), DATE_FIELDS, defaultWords(), EXEC_FIELD_MAP, EXECUTABLE_FIELDS (+25 more)

### Community 166 - "shared/tsconfig.json"
Cohesion: 0.50
Nodes (3): extends, include, ../../tsconfig.base.json

### Community 177 - "watchUserRepository.ts"
Cohesion: 0.46
Nodes (5): WatchError, addWatch(), getWatchers(), getWatching(), removeWatch()

### Community 180 - "mfa.test-int.ts"
Cohesion: 0.27
Nodes (9): base32Decode(), codeFor(), enrollAndActivate(), passwordLoginForMfa(), post(), STEP, T0, totpAt() (+1 more)

### Community 182 - "bugVisibility.test.ts"
Cohesion: 0.13
Nodes (10): ProductGroupControlRecord, VisibilityControl, BugVisibilityContext, CONTROL_VALUES, distinctIds(), groupsAndOutsideUser(), userIdOutsideGroups(), Ctx (+2 more)

### Community 184 - "cadence.ts"
Cohesion: 0.36
Nodes (6): isDue(), isoDayOfWeek(), nextDueAfter(), slotOn(), WhineScheduleSpec, daily

### Community 185 - "errors.ts"
Cohesion: 0.05
Nodes (83): BUGZILLA_REST_DOC, runBugAfterUpdateHooks(), errorEnvelope(), HttpError, registerErrorEnvelope(), showsDebug(), toStatus(), compileBugWhere() (+75 more)

### Community 186 - "Private Cloudflare demo"
Cohesion: 0.29
Nodes (6): Data and accounts, Making it public later, Persistent local services, Private Cloudflare demo, Running deployment, UI milestone and verification

### Community 187 - "pv2-018 Task 23 — Bugzilla REST v1 compatibility layer"
Cohesion: 0.29
Nodes (6): 1. Auth (Bugzilla credential forms), 2. login / logout / valid_login, 3. Bug routes and response shapes, 4. cc / votes adapters, product / user / field, 5. Intentional deviations (documented, not chased), pv2-018 Task 23 — Bugzilla REST v1 compatibility layer

### Community 188 - "impersonation.test.ts"
Cohesion: 0.25
Nodes (6): ADMIN, adminSession, db, impersonationSession, inject(), TARGET

### Community 190 - "schemas/flag.ts"
Cohesion: 0.43
Nodes (5): CreateFlagTypeInput, createFlagTypeSchema, FlagStatus, flagStatusSchema, setFlagSchema

### Community 193 - "features/buglistTimeSummary.ts"
Cohesion: 0.20
Nodes (11): listAllBugs(), buglistLongFormatRoutes(), longFormatQuery, parseLongFormatChart(), buglistTimeSummaryRoutes(), parseTimeSummaryChart(), timeSummaryQuery, buglistTimeSummaryHtml() (+3 more)

### Community 194 - "Performance baseline — 100k bugs (pv3 M8 tasks 115/117)"
Cohesion: 0.40
Nodes (4): Finding and fix (task 117), Observations (not fixed), Performance baseline — 100k bugs (pv3 M8 tasks 115/117), Results

### Community 199 - "shadowDb.ts"
Cohesion: 0.16
Nodes (8): getDatabaseUrl(), clients, SHADOW_MODELS, ShadowConfig, storage, withShadowRouting(), closeTruncateConnection(), resetInProcessState()

### Community 207 - "Chrome DevTools UX review — 2026-12-11"
Cohesion: 0.40
Nodes (4): Chrome DevTools UX review — 2026-12-11, Findings and adjustments, Follow-up: column chooser, Walkthrough

### Community 208 - "compose.test.ts"
Cohesion: 0.53
Nodes (4): compose(), install(), read(), readme()

## Knowledge Gaps
- **63 isolated node(s):** `RFC-2865`, `RFC-6238`, `../../tsconfig.base.json`, `RFC-4180`, `RFC-6238` (+58 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 1849 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **21 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `prisma` connect `ref_vitest` to `ConflictError`, `rpc/xmlrpc.ts`, `process.ts`, `fidelity.test-int.ts`, `ref_vitest`, `flagRepository.ts`, `mfaPolicy.test-int.ts`, `NotFoundError`, `helpers/db.ts`, `createUser`, `services.test-int.ts`, `whineParity.test-int.ts`, `updateBug`, `repairs.ts`, `createTaxonomy`, `rest.ts`, `serializers/xmlExport.ts`, `importWriters.ts`, `bugService.ts`, `scheduler.ts`, `bugRepository.ts`, `importPreflight.test-int.ts`, `mfaRepository.ts`, `ldap.ts`, `ldap.ts`, `seriesRepository.ts`, `depTree.test-int.ts`, `routes/auth.ts`, `watchUserRepository.ts`, `dependencyRepository.ts`, `extensions/registry.ts`, `mfa.test-int.ts`, `customFieldRepository.ts`, `errors.ts`, `errors.ts`, `usersAdmin.ts`, `recoveryCounter.test-int.ts`, `shadowDb.ts`, `m1GroupsUsers.test.ts`, `features/buglistTimeSummary.ts`, `ldapClient.test.ts`, `authSecurityHardening.test-int.ts`, `bugmail.ts`, `import/cli.ts`, `jsonrpc.contract.test-int.ts`, `buglistFormats.ts`, `emailPreferenceRepository.ts`, `parse.ts`, `createGroupRow`, `requestQueueRepository.ts`, `mailQueueRetention.test-int.ts`, `server.ts`, `directoryAccount.ts`, `siteParams.ts`, `workflowRepository.ts`, `userPreferenceRepository.ts`, `flagTypeAdmin.test-int.ts`, `TestUser`, `helpers/db.ts`, `mfaPersistence.test-int.ts`, `customFieldRoutes.test-int.ts`, `seeAlsoRepository.ts`, `migration20-parity-fields.test-int.ts`?**
  _High betweenness centrality (0.086) - this node is a cross-community bridge._
- **Are the 11 inferred relationships involving `insertBug()` (e.g. with `makeBug()` and `makeBug()`) actually correct?**
  _`insertBug()` has 11 INFERRED edges - model-reasoned connections that need verification._
- **What connects `RFC-2865`, `RFC-6238`, `../../tsconfig.base.json` to the rest of the system?**
  _63 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `ConflictError` be split into smaller, more focused modules?**
  _Cohesion score 0.05428150641699979 - nodes in this community are weakly interconnected._
- **Why does `mysql2` connect `helpers/db.ts` to `m1GroupsUsers.test.ts`, `fidelity.test-int.ts`, `importPreflight.test-int.ts`, `ref_vitest`, `dependencies`, `seriesRepository.ts`, `helpers/db.ts`, `e2e/helpers.ts`, `services.test-int.ts`, `createTaxonomy`, `migration20-parity-fields.test-int.ts`?**
  _High betweenness centrality (0.031) - this node is a cross-community bridge._
- **Should `rpc/xmlrpc.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.08973172987974098 - nodes in this community are weakly interconnected._
- **Why does `ValidationError` connect `rest.ts` to `ConflictError`, `rpc/xmlrpc.ts`, `process.ts`, `ref_vitest`, `flagRepository.ts`, `ref_vitest`, `NotFoundError`, `createUser`, `tabularReport.ts`, `updateBug`, `repairs.ts`, `createTaxonomy`, `bugService.ts`, `bugRepository.ts`, `mfaRepository.ts`, `ldap.ts`, `ldap.ts`, `seriesRepository.ts`, `depTree.test-int.ts`, `routes/auth.ts`, `dependencyRepository.ts`, `customFieldRepository.ts`, `errors.ts`, `errors.ts`, `rpc/jsonrpc.ts`, `features/buglistTimeSummary.ts`, `buglistFormats.ts`, `emailPreferenceRepository.ts`, `parse.ts`, `createGroupRow`, `directoryAccount.ts`, `workflowRepository.ts`, `userPreferenceRepository.ts`, `flagTypeAdmin.test-int.ts`, `seeAlsoRepository.ts`?**
  _High betweenness centrality (0.030) - this node is a cross-community bridge._