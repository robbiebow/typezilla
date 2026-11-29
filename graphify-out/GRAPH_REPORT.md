# Graph Report - typezilla  (2026-11-28)

## Corpus Check
- 863 files · ~575,964 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 12 file(s) not represented in the graph (top: (none) 6, .example 2, .toml 1)

## Summary
- 4856 nodes · 14585 edges · 195 communities (175 shown, 20 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 317 edges (avg confidence: 0.9)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `a9b39d05`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- bugService.ts
- rpc/xmlrpc.ts
- bugRepository.ts
- writers/customFields.ts
- ref_vitest
- createTaxonomy
- createGroupRow
- firstParam
- actions.ts
- ref_vitest
- NotFoundError
- resolveUser
- e2e/helpers.ts
- workflow.ts
- xml.ts
- seeAlsoRepository.ts
- tabularReport.ts
- bugs/[id]/page.tsx
- timeTracking.test-int.ts
- ReportBuilder
- exports
- paramAuth.ts
- repairs.ts
- attachmentTools.ts
- rest.ts
- createApiKeyFor
- importWriters.ts
- jsonrpc.contract.test-int.ts
- whineParity.test-int.ts
- flagRepository.ts
- bugs.ts
- src/index.ts
- mysqlReader.ts
- mysql
- m5.ts
- import/cli.ts
- importRun.ts
- attachmentTools.ts
- server/package.json
- mfaRepository.ts
- 2026-11-20 — M0 Wave 1
- ValidationError
- ldapClient.ts
- t.ts
- seriesRepository.ts
- context.ts
- timeTrackingRepository.ts
- api.ts
- routes/auth.ts
- extensions/registry.ts
- customFieldRepository.test-int.ts
- services.test-int.ts
- xmlReader.ts
- mysqlReader.ts
- bz52.web
- Typezilla Rebuild Plan
- transform/groups.ts
- next
- activity.test.ts
- recorder.ts
- mailQueueRetention.test-int.ts
- seeAlso/index.ts
- schemas/customFields.ts
- shadowDb.ts
- writers/taxonomy.ts
- workflowRepository.ts
- Bugzilla 5.2 Parameter Inventory (Reference Only)
- siteParams.ts
- schemas/auth.ts
- getTransport
- createCustomField
- package.json
- bugmail.ts
- userListRepository.ts
- cadence.ts
- steps
- ldapClient.test.ts
- bugTokens.ts
- run.ts
- buglistFormats.ts
- errors.ts
- Typezilla Status
- usersAdmin.ts
- emailPreferenceRepository.ts
- server.ts
- compileChart
- parse.ts
- rpc/jsonrpc.ts
- replay.contract.test-int.ts
- email/page.tsx
- M6 Search and Bug Lists Brief
- buglistPreferencesRepository.ts
- resolveRecipients
- devDependencies
- writers/m4.ts
- Bugzilla 5.2 WebService Method Inventory (M0 task 1c)
- Progress log
- emailIn.test-int.ts
- scheduler.ts
- M2 Importer Implementation Brief
- fidelity.test-int.ts
- directoryAccount.ts
- bugmailDigest.test.ts
- search/report.ts
- bugs/page.tsx
- userPreferenceRepository.ts
- markdown.test.ts
- depTree.test-int.ts
- mfaLockEnforcement.test-int.ts
- reports/page.tsx
- compilerOptions
- adminUsers.test.ts
- writers/customFields.test.ts
- booleanChart.ts
- importPrivateActivity.test-int.ts
- ref_mysql2
- privateOnlyBugmail.test.ts
- nav/registry.ts
- M1–M8 task index (from `docs/plans/pv3-019-parallel-plan.md`)
- pv2-018 Task 23 — Bugzilla REST v1 compatibility layer
- customFieldRepository.ts
- compilerOptions
- fieldValues.ts
- bugzilla-5.2-matrix.md
- params/registry.ts
- Typezilla
- retentionScheduler.test.ts
- advancedRegression.test.ts
- M9 Implementation Brief — Web UI
- seeAlsoUpdate.test-int.ts
- importPrerequisites.test-int.ts
- FlagType
- xmlrpcHarness.ts
- schemas/flag.ts
- chartData.ts
- mfaPolicy.test-int.ts
- releaseCheck.ts
- Typezilla Status
- Custom Field EAV Storage
- infra/params.ts
- watchUserRepository.ts
- impersonation.test.ts
- M0-M1 Implementation Plan
- install.sh
- bugmailParityAlternatives.test.ts
- allowBuilds
- buildCustomFieldsSchema.test.ts
- API contract harness (Bugzilla 5.2 parity)
- csv.properties.test.ts
- Typezilla Parallel Plan — Full Bugzilla 5.2 Parity (pv3)
- migration31-auth-provider.test-int.ts
- whines.ts
- scripts
- web/package.json
- bugmailParityLocalization.test.ts
- Importer fidelity harness (M0 task 3)
- tree/page.tsx
- bugmailTimeRedaction.test.ts
- pv2-018 Task 8 — Extension / REST compatibility recon
- chartData.test.ts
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
- catalogReferences.test.ts
- bugmailVisibility.test.ts
- permissions/index.ts
- M3 — Bug features
- specific/page.tsx
- properties.test.ts
- booleanChartCustomFields.test.ts
- migration30-whine-claim.test-int.ts
- bugmailParityHeaders.test.ts
- migration20-parity-fields.test-int.ts
- product.ts
- importMapMigration.test-int.ts
- enabled.test.ts
- locale.test.ts
- mail.test.ts
- Typezilla Parallel Plan — Full Bugzilla Parity (pv2)
- search/timeTracking.test.ts
- tabularReport.test.ts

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
- `2.5 Login — `/rest/login` does not exist` --references--> `createApiKey()`  [INFERRED]
  docs/plans/pv2-018-extension-compat-recon.md → apps/server/src/repositories/authRepository.ts
- `M1 — Security and data model (tasks 8–21)` --references--> `canSeeBug()`  [INFERRED]
  docs/parity/bugzilla-5.2-matrix.md → packages/shared/src/permissions/bugVisibility.ts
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

## Communities (195 total, 20 thin omitted)

### Community 0 - "bugService.ts"
Cohesion: 0.05
Nodes (95): issueUpdateToken(), getBug(), getBugVersion(), keywordNames(), listActivity(), withKeywords(), withMyVote(), searchCommentTags() (+87 more)

### Community 1 - "rpc/xmlrpc.ts"
Cohesion: 0.10
Nodes (39): resolveApiKeyUser(), revokeApiKeyByValue(), xmlrpcRoutes(), ANONYMOUS, bugAddComment(), bugComments(), bugCreate(), bugGet() (+31 more)

### Community 2 - "bugRepository.ts"
Cohesion: 0.03
Nodes (93): applyCcs(), bugIdFromField(), CommittedEmailIn, EmailActor, EmailInResult, KNOWN_FIELDS, parsePrivateFlag(), processEmailMessage() (+85 more)

### Community 3 - "writers/customFields.ts"
Cohesion: 0.07
Nodes (28): existing(), ids(), runPreflight(), SourceReader, SourceRow, CustomFieldType, inferType(), isBoolean() (+20 more)

### Community 4 - "ref_vitest"
Cohesion: 0.04
Nodes (42): buildApp(), firstHeader(), loggerConfig(), normalize(), resolveClientIp(), FIXTURES_DIR, SEEDS, seedUser() (+34 more)

### Community 5 - "createTaxonomy"
Cohesion: 0.04
Nodes (57): createTaxonomy(), insertBug(), makeBugs(), setup(), authorOwnsAttachment(), editorAuthoredAttachmentOnOthersBug(), insertAttachment(), spies (+49 more)

### Community 6 - "createGroupRow"
Cohesion: 0.04
Nodes (74): createAttachment(), cachedValues, setSystemParameter(), addToGroup(), createGroupRow(), setControl(), decoyFixture(), file() (+66 more)

### Community 7 - "firstParam"
Cohesion: 0.07
Nodes (66): ActivatePage(), Classification, ClassificationsPage(), CustomFieldsPage(), Named, FlagTypesPage(), Keyword, KeywordsPage() (+58 more)

### Community 8 - "actions.ts"
Cohesion: 0.08
Nodes (74): Classification, Product, ProductEditPage(), ProfilePage(), SETTING_LABEL_KEYS, UserPreference, addCcAction(), addCommentAction() (+66 more)

### Community 9 - "ref_vitest"
Cohesion: 0.03
Nodes (76): adapter, primary, prisma, clearSentMails(), getSentMails(), MailTransport, sentMails, addComponentWatch() (+68 more)

### Community 10 - "NotFoundError"
Cohesion: 0.06
Nodes (74): ConflictError, NotFoundError, deleteBug(), createClassification(), deleteClassification(), listClassifications(), updateClassification(), assertComponent() (+66 more)

### Community 11 - "resolveUser"
Cohesion: 0.18
Nodes (15): resolveUser(), ActivityRow, AttachmentRow, CommentRow, findBug(), exportParams, xmlExportRoutes(), el() (+7 more)

### Community 12 - "e2e/helpers.ts"
Cohesion: 0.10
Nodes (11): ADMIN, API, loginAs(), PASSWORD, USER, bugIds, createdBugs, bugIds (+3 more)

### Community 13 - "workflow.ts"
Cohesion: 0.07
Nodes (21): BugLookups, mapBug(), mapBugTime(), MappedSeeAlso, SeeAlsoRow, KNOWN_RESOLUTIONS, KNOWN_STATUSES, mapResolution() (+13 more)

### Community 14 - "xml.ts"
Cohesion: 0.09
Nodes (35): ATTACHMENT_CONTAINERS, ATTACHMENT_SCALARS, AttachmentRow, BUG_CONTAINERS, BUG_SCALARS, BugRow, buildTree(), CcRow (+27 more)

### Community 15 - "seeAlsoRepository.ts"
Cohesion: 0.11
Nodes (40): BUGZILLA_REST_DOC, errorEnvelope(), HttpError, registerErrorEnvelope(), showsDebug(), toStatus(), applyCreateParams(), inGroupParam() (+32 more)

### Community 16 - "tabularReport.ts"
Cohesion: 0.14
Nodes (24): RFC-4180, aggregateRows(), chartHeight(), crc32(), CRC_TABLE, csvEscape(), encodePng(), escapeXml() (+16 more)

### Community 17 - "bugs/[id]/page.tsx"
Cohesion: 0.08
Nodes (38): CustomFieldInputs(), EDITABLE_RESOLUTIONS, EditBug, EditForm(), EditProductOption, Activity, BugPage(), CommentRow (+30 more)

### Community 18 - "timeTracking.test-int.ts"
Cohesion: 0.07
Nodes (13): authed(), cleanupProductIds, Actor, actor(), NULL_TIMES, setupAccess(), TIME_FIELDS, authed() (+5 more)

### Community 19 - "ReportBuilder"
Cohesion: 0.06
Nodes (23): EntityCounts, ImportReport, ImportWarning, ReportBuilder, harness(), loadParamsTransform(), loadValuesTransform(), loadValuesWriter() (+15 more)

### Community 20 - "exports"
Cohesion: 0.09
Nodes (25): dependencies, zod@^4.6.7, devDependencies, fast-check@^4.10.2, @types/node@^26.6.6, typescript@^5.9.3, exports, ./charts/tabularReport (+17 more)

### Community 21 - "paramAuth.ts"
Cohesion: 0.08
Nodes (32): AuthProvider, fastify, FastifyInstance, getAuthProvider(), ldapEnvConfig(), parseRoleMap(), LDAP_PARAMS, ldapOverrides() (+24 more)

### Community 22 - "repairs.ts"
Cohesion: 0.16
Nodes (19): ascending(), bugIdsWhere(), runSanityChecks(), SanityProblem, BUG_CHILD_TABLES, BugChildTable, BugIdColumn, deleteOrphanedRows() (+11 more)

### Community 23 - "attachmentTools.ts"
Cohesion: 0.16
Nodes (22): AttachmentBaseConfig, AttachmentBaseRequest, buildAppBaseRedirect(), buildAttachmentBaseRedirect(), DEFAULT_PORTS, isAttachmentBaseHost(), sameHost(), splitHost() (+14 more)

### Community 24 - "rest.ts"
Cohesion: 0.03
Nodes (101): ForbiddenError, recordActivity(), assertAttachmentVisible(), authorizeAttachmentEdit(), deleteAttachment(), FIELD_NAMES, getAttachment(), isAdminMember() (+93 more)

### Community 25 - "createApiKeyFor"
Cohesion: 0.03
Nodes (42): invalidate(), createApiKeyFor(), createUser(), authed(), authed(), defaultPreferences, apiHeaders(), authHeaders() (+34 more)

### Community 26 - "importWriters.ts"
Cohesion: 0.13
Nodes (28): bugBatch(), Ctx, fetchFixtureBlob(), FIXTURE_BLOBS, importAttachments(), importBugs(), importTaxonomy(), importThroughBugs() (+20 more)

### Community 27 - "jsonrpc.contract.test-int.ts"
Cohesion: 0.12
Nodes (20): FIXTURES_DIR, JsonRpcCase, SeedContext, SEEDS, seedUser(), withLoginToken(), ContractCase, ContractFixture (+12 more)

### Community 28 - "whineParity.test-int.ts"
Cohesion: 0.05
Nodes (32): createSavedSearch(), assignBugToGroup(), createBugGroupRow(), restrictedPairFixture(), seedDueWhineOn(), authed(), chart, makeWhineFor() (+24 more)

### Community 29 - "flagRepository.ts"
Cohesion: 0.15
Nodes (21): ActorContext, currentActor(), currentRequestId(), runWithActor(), storage, activityEntry(), activityValue(), addFlagExclusion() (+13 more)

### Community 30 - "bugs.ts"
Cohesion: 0.08
Nodes (28): ACTIVITY_FIELD_NAMES, ActivityLookups, ActivityRow, EMAIL_FIELDS, mapActivity(), BugRow, attachIdFromExtraData(), CommentRow (+20 more)

### Community 31 - "src/index.ts"
Cohesion: 0.05
Nodes (24): VERSION, createAttachmentSchema, alias, CreateBugInput, isoDate, EditCommentInput, editCommentSchema, ListCommentsQuery (+16 more)

### Community 32 - "mysqlReader.ts"
Cohesion: 0.22
Nodes (4): isCfName(), MysqlSourceReader, q(), SchemaInfo

### Community 33 - "mysql"
Cohesion: 0.05
Nodes (37): context, dockerfile, mailpit, mysql, DATABASE_URL, HOST, MYSQL_DATABASE, MYSQL_PASSWORD (+29 more)

### Community 34 - "m5.ts"
Cohesion: 0.11
Nodes (19): Condition, FIELDS, IGNORED, NamedQueryRow, ComponentWatchRow, EmailSettingRow, M5Input, M5Rows (+11 more)

### Community 35 - "import/cli.ts"
Cohesion: 0.18
Nodes (13): CliDeps, errorText(), issueLines(), Out, printReport(), runCli(), Source, ImportOptions (+5 more)

### Community 36 - "importRun.ts"
Cohesion: 0.07
Nodes (31): failingSource(), fakeSource(), FakeSourceOptions, fullColumns(), Row, SchemaColumn, FROZEN, importOptions() (+23 more)

### Community 37 - "attachmentTools.ts"
Cohesion: 0.09
Nodes (25): byteLength(), diffPostImages(), displayPath(), escapeHtml(), fileKey(), FileState, hunkHeader(), InterdiffOptions (+17 more)

### Community 38 - "server/package.json"
Cohesion: 0.08
Nodes (34): dependencies, bcrypt@^6.0.0, fastify@^5.12.7, @fastify/cookie@^11.1.3, @fastify/multipart@^10.1.5, @fastify/rate-limit@^11.2.1, @fastify/swagger@^9.9.2, @fastify/swagger-ui@^6.1.2 (+26 more)

### Community 39 - "mfaRepository.ts"
Cohesion: 0.12
Nodes (36): base32Decode(), base32Encode(), generateTotpSecret(), otpauthUrl(), totpAt(), RFC-6238, verifyTotp(), verifyTotpStep() (+28 more)

### Community 40 - "2026-11-20 — M0 Wave 1"
Cohesion: 0.08
Nodes (23): 2026-11-20 — M0 Wave 1, Corrections made during orchestrator verification, M1 execution and first gate, M2 implementation and working gate, M3 hardening wave and milestone gate (2026-11-25), M3 task 53 + 52 — schema slice and importer M3 (2026-11-22), Next work, Next work (+15 more)

### Community 41 - "ValidationError"
Cohesion: 0.08
Nodes (36): WorkflowError, addDependency(), applyCreateDependencies(), buildDirectionTree(), deepestLevel(), DependencyTree, DependencyTreeNode, DependencyTreeOptions (+28 more)

### Community 42 - "ldapClient.ts"
Cohesion: 0.08
Nodes (38): bind(), boundConnections, cacheKey(), Connection, encodeLength(), enumerated(), integer(), ldapMessage() (+30 more)

### Community 43 - "t.ts"
Cohesion: 0.09
Nodes (19): fromAcceptLanguage(), resolveLocale(), BugDescriptionInput, formatBugDescription(), GUIDED_PLACEHOLDER_KEYS, GUIDED_SECTIONS, meaningful(), Catalog (+11 more)

### Community 44 - "seriesRepository.ts"
Cohesion: 0.05
Nodes (66): CollectResult, collectStats(), isRealCalendarDate(), lockName(), OLD_DATASETS, OPEN_DATASETS, RESOLVED_DATASETS, runCollection() (+58 more)

### Community 45 - "context.ts"
Cohesion: 0.09
Nodes (28): AttachmentRow, mapAttachment(), FlagRow, FlagTargetRow, FlagTypeRow, mapFlag(), mapFlagType(), convertSavedSearch() (+20 more)

### Community 46 - "timeTrackingRepository.ts"
Cohesion: 0.06
Nodes (55): BugListQuery, listAllBugs(), listBugs(), ListBugsOptions, orderByInput(), listComments(), CustomFieldView, getUserGroupIds() (+47 more)

### Community 47 - "api.ts"
Cohesion: 0.09
Nodes (20): GET(), GET(), FORMATS, GET(), FORMATS, GET(), ImpersonationBanner(), metadata (+12 more)

### Community 48 - "routes/auth.ts"
Cohesion: 0.09
Nodes (42): applyRegistrationPolicy(), Complexity, COMPLEXITY_RULES, configuredComplexity(), loginPasswordNeedsChange(), parseRegexpParam(), sessionCookieSettings(), headerName() (+34 more)

### Community 49 - "extensions/registry.ts"
Cohesion: 0.10
Nodes (17): bugAfterUpdate, BugAfterUpdateContext, bugBeforeUpdate, BugBeforeUpdateContext, HookHandler, hooks, HookUnregister, HookVetoError (+9 more)

### Community 50 - "customFieldRepository.test-int.ts"
Cohesion: 0.24
Nodes (9): addCustomFieldOption(), assertField(), assertProductsExist(), assertVisibilityControl(), optionView(), parse(), removeCustomField(), updateCustomField() (+1 more)

### Community 51 - "services.test-int.ts"
Cohesion: 0.12
Nodes (5): resolveWorkerId(), ENV_VARS, PARAMS, radiusAccept(), startRadiusServer()

### Community 52 - "xmlReader.ts"
Cohesion: 0.14
Nodes (5): defaultSource(), XmlSourceReader, DEFAULT_KEYWORD_IDS, DependencyRow, ParsedBug

### Community 53 - "mysqlReader.ts"
Cohesion: 0.16
Nodes (15): EXPECTED_CHARSET, PreflightIssue, PreflightResult, COLUMN_ALTERNATES, OPTIONAL_FIELDDEFS_COLUMNS, OPTIONAL_SOURCE_COLUMNS, OPTIONAL_SOURCE_TABLES, SELECT_ALTERNATES (+7 more)

### Community 54 - "bz52.web"
Cohesion: 0.09
Nodes (22): context, dockerfile, build, environment, image, tmpfs, volumes, build (+14 more)

### Community 55 - "Typezilla Rebuild Plan"
Cohesion: 0.09
Nodes (18): Permission Engine Design, Typezilla Rebuild Plan, Monorepo Layout, Test Strategy, Bug Workflow State Machine, M2 Identity and Sessions Brief, Permission Property Invariants, M3 Permission Engine Brief (+10 more)

### Community 56 - "transform/groups.ts"
Cohesion: 0.18
Nodes (14): CONTROL_VALUES, flattenGroups(), GroupGroupRow, GroupRow, mapControlValue(), mapGroup(), mapGroupName(), UserGroupRow (+6 more)

### Community 57 - "next"
Cohesion: 0.07
Nodes (22): config, AttachmentPage(), SiblingPatch, ToolAttachment, ToolsResponse, BugRow, RunSavedSearchPage(), AdvancedSearchForm() (+14 more)

### Community 58 - "activity.test.ts"
Cohesion: 0.18
Nodes (6): row, users, load(), collectWarnings(), Warning, lookups

### Community 59 - "recorder.ts"
Cohesion: 0.06
Nodes (26): FeatureRouteModule, featureRoutes(), loadFeatureRouteModules(), fixtureDir, readme, FIXTURE_README, README, findForbiddenImports() (+18 more)

### Community 60 - "mailQueueRetention.test-int.ts"
Cohesion: 0.27
Nodes (11): cutoffFor(), parseRetentionDays(), pruneMailQueue(), prunePendingDigestEntries(), pruneWhineNagState(), retentionEnabled(), runRetention(), startRetentionScheduler() (+3 more)

### Community 61 - "seeAlso/index.ts"
Cohesion: 0.26
Nodes (12): classifyTracker(), invalid(), isSeeAlsoUrl(), NormalizedSeeAlsoUrl, normalizeSeeAlsoUrl(), positiveInt(), seeAlsoMutationBodySchema, seeAlsoReplacementSchema (+4 more)

### Community 62 - "schemas/customFields.ts"
Cohesion: 0.13
Nodes (15): CUSTOM_FIELD_TYPES, CustomFieldInput, customFieldInputSchema, customFieldNameSchema, CustomFieldOptionInput, customFieldOptionInputSchema, CustomFieldType, customFieldTypeSchema (+7 more)

### Community 63 - "shadowDb.ts"
Cohesion: 0.18
Nodes (11): getDatabaseUrl(), registerInfraEffects(), clients, closeShadowClients(), runWithShadow(), SHADOW_MODELS, shadowClientFor(), ShadowConfig (+3 more)

### Community 64 - "writers/taxonomy.ts"
Cohesion: 0.12
Nodes (17): diffVisibility(), GroupControlRow, mapGroupControl(), ClassificationRow, mapClassification(), Named, TaxonomyInput, writeGroupControls() (+9 more)

### Community 65 - "workflowRepository.ts"
Cohesion: 0.10
Nodes (22): Delegation outcomes, M0 — Specification and harnesses, Wave 1 (parallel), DEFAULT_WORKFLOW, ParsedWorkflowDefinition, statusDefSchema, transitionDefSchema, transitionMatrix() (+14 more)

### Community 66 - "Bugzilla 5.2 Parameter Inventory (Reference Only)"
Cohesion: 0.11
Nodes (19): Bugzilla 5.2 Parameter Inventory (Reference Only), Counts, Panel: Admin (`Bugzilla/Config/Admin.pm`, sortkey 200) — 4 parameters, Panel: Advanced (`Bugzilla/Config/Advanced.pm`, sortkey 1700) — 4 parameters, Panel: Attachment (`Bugzilla/Config/Attachment.pm`, sortkey 400) — 5 parameters, Panel: Auth (`Bugzilla/Config/Auth.pm`, sortkey 300) — 14 parameters, Panel: BugChange (`Bugzilla/Config/BugChange.pm`, sortkey 500) — 7 parameters, Panel: BugFields (`Bugzilla/Config/BugFields.pm`, sortkey 600) — 10 parameters (+11 more)

### Community 67 - "siteParams.ts"
Cohesion: 0.21
Nodes (12): DISPLAY_PARAMS, escapeHtml(), fastify, FastifyRequest, isAdmin(), maskEmails(), pathOf(), PUBLIC_PREFIXES (+4 more)

### Community 68 - "schemas/auth.ts"
Cohesion: 0.17
Nodes (13): activateSchema, createApiKeySchema, emailChangeSchema, forgotPasswordSchema, LoginInput, loginSchema, passwordPolicy(), RegisterInput (+5 more)

### Community 69 - "getTransport"
Cohesion: 0.23
Nodes (12): claimable(), createEnvTransport(), deliver(), flushMailQueue(), getTransport(), isOn(), readParam(), send() (+4 more)

### Community 70 - "createCustomField"
Cohesion: 0.22
Nodes (9): createCustomField(), mkFields(), mkFields(), cfActivity(), mkBool(), mkDate(), mkMulti(), mkSelect() (+1 more)

### Community 71 - "package.json"
Cohesion: 0.12
Nodes (17): devDependencies, typescript@^5.9.3, vitest@^5.0.5, typescript, vitest, name, packageManager, private (+9 more)

### Community 72 - "bugmail.ts"
Cohesion: 0.10
Nodes (26): runMailBeforeSendHooks(), BugChange, claimableDigest(), determineEvents(), DigestEntry, digestSchedulerEnabled(), escapeHtml(), EventType (+18 more)

### Community 73 - "userListRepository.ts"
Cohesion: 0.17
Nodes (11): BUG_SELECT, listPersonalBugs(), listPersonalRequests(), listPersonalVotes(), Paged, PersonalBugRole, PersonalBugRow, PersonalRequestRole (+3 more)

### Community 74 - "cadence.ts"
Cohesion: 0.27
Nodes (7): isDue(), isoDayOfWeek(), nextDueAfter(), slotOn(), WhineScheduleSpec, daily, load()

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
Cohesion: 0.11
Nodes (30): PreflightError, DRY_RUN_TABLES, ImportStageError, runImport(), mapCommentTags(), mapFlagTarget(), mapGroupInheritance(), planParameters() (+22 more)

### Community 79 - "buglistFormats.ts"
Cohesion: 0.07
Nodes (41): baseUrlFor(), buglistFormatRoutes(), contentType(), Format, formatQuery, FORMATS, parseChart(), REQUIRED_COLUMNS (+33 more)

### Community 80 - "errors.ts"
Cohesion: 0.05
Nodes (73): BugzillaWsError, CodedHttpError, fastify, FastifyRequest, requireAuth(), BugPatch, assertInvolved(), BUG_SELECT (+65 more)

### Community 81 - "Typezilla Status"
Cohesion: 0.17
Nodes (11): M1 Parity Fields and Audit Completeness, M2 Bugzilla 5 Importer, M4 Reports and Whining, M5 Voting, Post-v1 Implementation Plan, M4 Outcome Notes, M4 Reports and Whining Brief, M5 Review Follow-ups (+3 more)

### Community 82 - "usersAdmin.ts"
Cohesion: 0.12
Nodes (25): getSetting(), getSettingValue(), listSettings(), SELECT, setSettingDefault(), deleteUser(), present(), searchUsers() (+17 more)

### Community 83 - "emailPreferenceRepository.ts"
Cohesion: 0.08
Nodes (30): assertMatrixCellKey(), getMatrixPreference(), getPreferencesForUsers(), isGlobalEvent(), isMatrixEvent(), legacyEventName(), MATRIX_CELLS, matrixCellKey() (+22 more)

### Community 84 - "server.ts"
Cohesion: 0.19
Nodes (7): StartOptions, startServer(), Running, flushMailQueue, Running, startRetentionScheduler, M2 follow-up — MTA queue and stale-assignee persistence (2026-11-22)

### Community 85 - "compileChart"
Cohesion: 0.21
Nodes (9): compileChart(), one(), single(), chart, condition, field, operator, one() (+1 more)

### Community 86 - "parse.ts"
Cohesion: 0.18
Nodes (20): EmailCliDeps, Out, runEmailCli(), RFC-2822, collectParts(), decodeAttachmentBody(), decodeQuotedPrintable(), decodeText() (+12 more)

### Community 87 - "rpc/jsonrpc.ts"
Cohesion: 0.18
Nodes (13): jsonrpcRoutes(), asParam(), Handler, handlers, idList(), JsonRpcError, JsonRpcRequest, JsonRpcResponse (+5 more)

### Community 88 - "replay.contract.test-int.ts"
Cohesion: 0.22
Nodes (8): FIXTURES_DIR, grantAdmin(), grantEditbugs(), referenceTaxonomyTuple(), SeedContext, seedReferenceTaxonomy(), SEEDS, seedUser()

### Community 89 - "email/page.tsx"
Cohesion: 0.25
Nodes (8): DELIVERY_LABEL_KEYS, DELIVERY_SETTINGS, eventLabel(), MATRIX_EVENT_ROWS, ProfileEmailPage(), ROLE_COLUMNS, ROLE_KEYS, UserPreference

### Community 90 - "M6 Search and Bug Lists Brief"
Cohesion: 0.15
Nodes (9): Whine Scheduler, Boolean Chart Query Builder, CSV Export Function, Quicksearch Parser, Saved Searches, M6 Search and Bug Lists Brief, CSV Export, Grouped-Count Reports (+1 more)

### Community 91 - "buglistPreferencesRepository.ts"
Cohesion: 0.18
Nodes (12): BuglistPreferences, BuglistPreferencesPatch, BuglistSortKey, decodeColumns(), decodeSort(), getBuglistPreferences(), updateBuglistPreferences(), buglistPreferencesRoutes() (+4 more)

### Community 92 - "resolveRecipients"
Cohesion: 0.12
Nodes (11): ComponentWatcher, RecipientOptions, resolveRecipients(), sendMail, state, bug, recipientsFor(), bug (+3 more)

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

### Community 97 - "emailIn.test-int.ts"
Cohesion: 0.10
Nodes (12): CLIENTS_DIR, execFileAsync, runCli(), runProcess(), runPython(), seedBug(), apiUser(), BINARY (+4 more)

### Community 99 - "M2 Importer Implementation Brief"
Cohesion: 0.18
Nodes (9): Bugzilla 5 Test Fixture, Golden Import Snapshot, ImportMap Id Mapping, Import Report, M2 Importer Implementation Brief, M2 Outcome Notes, Import Preflight Checks, Source Charset Modes (+1 more)

### Community 100 - "fidelity.test-int.ts"
Cohesion: 0.29
Nodes (4): SQL_PATH, statusMappings, targetRows(), targetTables()

### Community 101 - "directoryAccount.ts"
Cohesion: 0.13
Nodes (19): INVALID_CREDENTIALS, isLocalAccount(), signInDirectoryAccount(), loginInput, RadiusConfig, attribute(), hidePassword(), md5() (+11 more)

### Community 102 - "bugmailDigest.test.ts"
Cohesion: 0.22
Nodes (4): digestApi, getUserPreferenceMock, sendMail, state

### Community 103 - "search/report.ts"
Cohesion: 0.29
Nodes (7): FieldDef, GROUP_BY_FIELDS, GROUPABLE_CUSTOM_TYPES, groupRows(), ReportGroup, validateGroupBy(), defs

### Community 104 - "bugs/page.tsx"
Cohesion: 0.12
Nodes (18): dependencies, next@^16.4.6, react@^19.3.1, react-dom@^19.3.1, BugRow, MassChangeTable(), PRIORITIES, BugListPage() (+10 more)

### Community 105 - "userPreferenceRepository.ts"
Cohesion: 0.20
Nodes (21): saveMatrixPreference(), assertKnownSetting(), buildRow(), catalogEntry(), definitionOrThrow(), getUserPreference(), listUserPreferences(), readRow() (+13 more)

### Community 106 - "markdown.test.ts"
Cohesion: 0.16
Nodes (14): Comment(), CommentBody(), CommentData, codeToken(), escapeHtml(), isBlockStart(), renderBlocks(), renderCommentMarkdown() (+6 more)

### Community 107 - "depTree.test-int.ts"
Cohesion: 0.36
Nodes (7): configureDot(), link(), makeBugs(), makeFakeDot(), restrictedDependencyFixture(), threeLevelChain(), twoDeepChain()

### Community 108 - "mfaLockEnforcement.test-int.ts"
Cohesion: 0.26
Nodes (10): base32Decode(), codeFor(), enrollAndActivate(), lockOutViaWrongTotp(), passwordLoginForMfa(), post(), STEP, T0 (+2 more)

### Community 109 - "reports/page.tsx"
Cohesion: 0.13
Nodes (16): GROUP_BY_FIELDS, Report, ReportGroup, ReportsPage(), SavedSearch, TabularPage, TabularTable, TimeReport (+8 more)

### Community 110 - "compilerOptions"
Cohesion: 0.18
Nodes (10): compilerOptions, allowJs, incremental, jsx, moduleResolution, plugins, exclude, extends (+2 more)

### Community 111 - "adminUsers.test.ts"
Cohesion: 0.25
Nodes (6): ADMIN, adminSession, db, inject(), plebSession, USER

### Community 112 - "writers/customFields.test.ts"
Cohesion: 0.20
Nodes (7): CUSTOMFIELDS_COLS, FIELDDEF_COLS, load(), plan(), Row, Stub, stubSource()

### Community 113 - "booleanChart.ts"
Cohesion: 0.12
Nodes (22): BooleanChartGroup, BugWhere, ChartField, compileCondition(), compileConditionLeaf(), compileCustomCondition(), Condition, conditionSchema (+14 more)

### Community 114 - "importPrivateActivity.test-int.ts"
Cohesion: 0.20
Nodes (4): fixtureSql(), Fixture, Fixture, importedFixture()

### Community 115 - "ref_mysql2"
Cohesion: 0.05
Nodes (60): mysql-memory-server@^1.17.0, FIXTURE_DIR, fixtureDbName(), loadBugzillaFixture(), bootStandalone(), bootWorkerDb(), defaultDeps, MySQLDB (+52 more)

### Community 117 - "nav/registry.ts"
Cohesion: 0.36
Nodes (6): navItems, loadNavItems(), NavItemModule, navItemsFor(), NavAudience, NavItem

### Community 118 - "M1–M8 task index (from `docs/plans/pv3-019-parallel-plan.md`)"
Cohesion: 0.20
Nodes (10): M0 — Specification and harnesses (tasks 1–7), M1–M8 task index (from `docs/plans/pv3-019-parallel-plan.md`), M1 — Security and data model (tasks 8–21), M2 — Admin configuration (tasks 22–44), M3 — Bug features (tasks 45–63), M4 — Search, lists and reports (tasks 64–82), M5 — Mail (tasks 83–94), M6 — API contracts (tasks 95–107) (+2 more)

### Community 119 - "pv2-018 Task 23 — Bugzilla REST v1 compatibility layer"
Cohesion: 0.29
Nodes (6): 1. Auth (Bugzilla credential forms), 2. login / logout / valid_login, 4. cc / votes adapters, product / user / field, 5. Intentional deviations (documented, not chased), 6. Test/verification record, pv2-018 Task 23 — Bugzilla REST v1 compatibility layer

### Community 120 - "customFieldRepository.ts"
Cohesion: 0.13
Nodes (19): afterValue(), beforeValue(), CustomFieldOptionPatch, customFieldOptionPatchSchema, CustomFieldOptionView, CustomFieldPatch, customFieldPatchSchema, CustomValueChange (+11 more)

### Community 121 - "compilerOptions"
Cohesion: 0.20
Nodes (9): compilerOptions, esModuleInterop, forceConsistentCasingInFileNames, module, moduleResolution, noEmit, skipLibCheck, strict (+1 more)

### Community 122 - "fieldValues.ts"
Cohesion: 0.38
Nodes (5): EDITABLE_FIELD_NAMES, EditableFieldName, editableFieldNameSchema, FieldValueInput, fieldValueInputSchema

### Community 123 - "bugzilla-5.2-matrix.md"
Cohesion: 0.22
Nodes (4): Bugzilla 5.2 Reference Inventory — CGI Scripts, email_in.pl, and User Settings, Root CGI scripts and email_in.pl, Row counts, User setting definitions

### Community 124 - "params/registry.ts"
Cohesion: 0.12
Nodes (16): writeParameters(), invalidateParameterCache(), loadParamsWriter(), MULTI_CHOICES, PARAM_NAMES, PARAM_PANELS, PARAM_REGISTRY, PARAMS (+8 more)

### Community 125 - "Typezilla"
Cohesion: 0.22
Nodes (3): Bugzilla 5 Importer, Custom Fields, Typezilla

### Community 126 - "retentionScheduler.test.ts"
Cohesion: 0.22
Nodes (8): deleteMany, digestDeleteMany, ENV_KEYS, getSystemParameterValues, load(), saved, startCapturing(), updateMany

### Community 127 - "advancedRegression.test.ts"
Cohesion: 0.36
Nodes (6): booleanChartSchema, clausesToConditions(), clauseToConditions(), clauseToGroups(), quickSearchToChart(), resolveOperator()

### Community 128 - "M9 Implementation Brief — Web UI"
Cohesion: 0.22
Nodes (8): Conventions, Environment variables for apps/web, M9 Implementation Brief — Web UI, New packages in apps/web, Next.js app setup in `apps/web/`, Playwright e2e tests (`apps/web/e2e/`), Playwright setup notes, Scope

### Community 129 - "seeAlsoUpdate.test-int.ts"
Cohesion: 0.04
Nodes (54): TestUser, auth(), bugList(), meta(), STANDARD_OPERATORS, base32Decode(), codeFor(), enrollAndActivate() (+46 more)

### Community 130 - "importPrerequisites.test-int.ts"
Cohesion: 0.18
Nodes (9): CORE_GROUPS, ensureCoreGroups(), runSeed(), SEED_PASSWORD, USER_PREFERENCE_CATALOG, startMysqlOnce(), CORE, API_PORT (+1 more)

### Community 131 - "FlagType"
Cohesion: 0.19
Nodes (13): FlagType, Component, Named, Bug, Assessment progress, Bugzilla 5.2 Parity Matrix — Index, Fragment summary, Owning milestone/task explanation (+5 more)

### Community 132 - "xmlrpcHarness.ts"
Cohesion: 0.17
Nodes (17): decodeEntities(), decodeValue(), decodeXmlRpcResponse(), encodeValue(), encodeXmlRpcCall(), escapeXml(), loadXmlRpcFixtures(), normalizeXmlRpcVolatile() (+9 more)

### Community 133 - "schemas/flag.ts"
Cohesion: 0.43
Nodes (5): CreateFlagTypeInput, createFlagTypeSchema, FlagStatus, flagStatusSchema, setFlagSchema

### Community 134 - "chartData.ts"
Cohesion: 0.33
Nodes (5): ChartInput, ChartOutput, ChartPoint, epochDay(), isCollectionDue()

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

### Community 139 - "infra/params.ts"
Cohesion: 0.40
Nodes (5): INFRA_PARAMS, InfraParams, loadInfraParams(), perRequest, readInfraParams()

### Community 140 - "watchUserRepository.ts"
Cohesion: 0.46
Nodes (5): WatchError, addWatch(), getWatchers(), getWatching(), removeWatch()

### Community 141 - "impersonation.test.ts"
Cohesion: 0.25
Nodes (6): ADMIN, adminSession, db, impersonationSession, inject(), TARGET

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

### Community 148 - "csv.properties.test.ts"
Cohesion: 0.23
Nodes (6): bugsToCSV(), cell(), RFC-4180, cell, RFC-4180, RFC-4180

### Community 149 - "Typezilla Parallel Plan — Full Bugzilla 5.2 Parity (pv3)"
Cohesion: 0.05
Nodes (36): M2 — Admin configuration, M4 — Search, lists and reports, M5 — Mail, M6 — API contracts, M7 — Importer and XML completeness, M8 — Final checks, Risks and mitigations, Rules for every subagent prompt (+28 more)

### Community 150 - "migration31-auth-provider.test-int.ts"
Cohesion: 0.40
Nodes (5): dirs(), migrateAll(), MIGRATIONS_DIR, SCHEMA_FILE, SCRATCH_DB

### Community 152 - "scripts"
Cohesion: 0.40
Nodes (5): scripts, dev, import, seed, test:integration

### Community 153 - "web/package.json"
Cohesion: 0.12
Nodes (20): @typezilla/shared@workspace:*, devDependencies, mysql2@^3.24.6, @playwright/test@^1.64.1, @types/node@^26.6.5, @types/react@^19.3.0, @types/react-dom@^19.3.0, typescript@^5.9.3 (+12 more)

### Community 154 - "bugmailParityLocalization.test.ts"
Cohesion: 0.29
Nodes (4): instant, sendLocalizedMail(), sendMail, state

### Community 155 - "Importer fidelity harness (M0 task 3)"
Cohesion: 0.40
Nodes (4): Current state: MINIMAL DEV FIXTURE (intentionally red), Importer fidelity harness (M0 task 3), Regenerating the reference dump, Running

### Community 156 - "tree/page.tsx"
Cohesion: 0.50
Nodes (4): BugTreePage(), DependencyTree, TreeBranch(), TreeNode

### Community 158 - "pv2-018 Task 8 — Extension / REST compatibility recon"
Cohesion: 0.12
Nodes (15): 1.2 `/rest/*` in `apps/server/src/routes/products.ts`, 1.3 Non-`/rest` in `apps/server/src/routes/auth.ts`, 1. Current HTTP surface (authoritative line numbers), 2.1 Error envelope — incompatible code space, 2.2 List envelope — `{data,total,limit,offset}` vs `{bugs:[...]}`, 2.3 Field naming — camelCase vs Bugzilla snake_case, 2.4 Auth — `ApiKey` header vs Bugzilla token/key params, 2.5 Login — `/rest/login` does not exist (+7 more)

### Community 159 - "chartData.test.ts"
Cohesion: 0.40
Nodes (3): ChartInput, ChartLogic, Point

### Community 160 - "scheduler.ts"
Cohesion: 0.16
Nodes (22): buildWhineMail(), BuildWhineMailInput, MAIL_ROW_CAP, WhineRow, WhineSection, claimTick(), deliveryRecipients(), MAIL_COLUMNS (+14 more)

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

### Community 176 - "catalogReferences.test.ts"
Cohesion: 0.31
Nodes (7): FeatureCatalog, loadFeatureCatalogs(), mergeFeatureCatalogs(), here, referencedKeys(), SRC_ROOTS, tsFiles()

### Community 178 - "permissions/index.ts"
Cohesion: 0.08
Nodes (23): M1 — Security and data model, Wave 2 (depends on 3, 5, 7), Wave 3 (depends on 8–13), Wave 4 (depends on 14, 15), Wave 5 (depends on 17), Wave 6 (depends on 16–20), BugVisibilityContext, canSeeBug() (+15 more)

### Community 179 - "M3 — Bug features"
Cohesion: 0.29
Nodes (7): M3 — Bug features, Wave 13 (depends on 44), Wave 14 (depends on 45–52), Wave 15 (depends on 53), Wave 16 (depends on 56–59), Wave 17 (depends on 60), Wave 18 (depends on 54–62)

### Community 180 - "specific/page.tsx"
Cohesion: 0.29
Nodes (7): BugRow, CLOSED_STATUSES, Comment, commentWordsMatch(), MetaProduct, OPEN_STATUSES, SpecificBugSearchPage()

### Community 181 - "properties.test.ts"
Cohesion: 0.29
Nodes (5): canSeeComment(), control, controls, flagFns, groupIds

### Community 182 - "booleanChartCustomFields.test.ts"
Cohesion: 0.33
Nodes (4): OPERATORS, cf(), customFields, one()

### Community 183 - "migration30-whine-claim.test-int.ts"
Cohesion: 0.40
Nodes (5): dirs(), migrateAll(), MIGRATIONS_DIR, SCHEMA_FILE, SCRATCH_DB

### Community 185 - "migration20-parity-fields.test-int.ts"
Cohesion: 0.40
Nodes (4): migrationDirs(), MIGRATIONS_DIR, SCRATCH_DB, seedAtMigration19()

### Community 186 - "product.ts"
Cohesion: 0.53
Nodes (4): createProductSchema, groupControlSchema, productGroupControlSchema, votePolicySchema

### Community 187 - "importMapMigration.test-int.ts"
Cohesion: 0.50
Nodes (4): dirs(), migrateAll(), MIGRATIONS_DIR, SCRATCH_DB

### Community 188 - "enabled.test.ts"
Cohesion: 0.50
Nodes (3): ENV_KEYS, load(), saved

### Community 189 - "locale.test.ts"
Cohesion: 0.50
Nodes (3): NOW, sent, state

### Community 192 - "Typezilla Parallel Plan — Full Bugzilla Parity (pv2)"
Cohesion: 0.50
Nodes (3): Context for the executing session, Execution notes for the orchestrating session, Typezilla Parallel Plan — Full Bugzilla Parity (pv2)

## Knowledge Gaps
- **62 isolated node(s):** `RFC-2865`, `../../tsconfig.base.json`, `RFC-6238`, `RFC-6238`, `RFC-6238` (+57 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 1794 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **20 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `prisma` connect `ref_vitest` to `bugService.ts`, `rpc/xmlrpc.ts`, `importPrerequisites.test-int.ts`, `bugRepository.ts`, `ref_vitest`, `seeAlsoUpdate.test-int.ts`, `createGroupRow`, `createTaxonomy`, `mfaPolicy.test-int.ts`, `NotFoundError`, `infra/params.ts`, `resolveUser`, `watchUserRepository.ts`, `seeAlsoRepository.ts`, `timeTracking.test-int.ts`, `paramAuth.ts`, `repairs.ts`, `rest.ts`, `createApiKeyFor`, `importWriters.ts`, `jsonrpc.contract.test-int.ts`, `whineParity.test-int.ts`, `flagRepository.ts`, `scheduler.ts`, `import/cli.ts`, `importRun.ts`, `seeAlsoUpdate.test-int.ts`, `mfaRepository.ts`, `ValidationError`, `ldapClient.ts`, `seriesRepository.ts`, `context.ts`, `timeTrackingRepository.ts`, `routes/auth.ts`, `extensions/registry.ts`, `customFieldRepository.test-int.ts`, `services.test-int.ts`, `mysqlReader.ts`, `migration20-parity-fields.test-int.ts`, `mailQueueRetention.test-int.ts`, `siteParams.ts`, `createCustomField`, `bugmail.ts`, `userListRepository.ts`, `run.ts`, `buglistFormats.ts`, `errors.ts`, `usersAdmin.ts`, `emailPreferenceRepository.ts`, `parse.ts`, `replay.contract.test-int.ts`, `buglistPreferencesRepository.ts`, `emailIn.test-int.ts`, `fidelity.test-int.ts`, `directoryAccount.ts`, `userPreferenceRepository.ts`, `depTree.test-int.ts`, `mfaLockEnforcement.test-int.ts`, `importPrivateActivity.test-int.ts`, `ref_mysql2`, `customFieldRepository.ts`?**
  _High betweenness centrality (0.084) - this node is a cross-community bridge._
- **What connects `RFC-2865`, `../../tsconfig.base.json`, `RFC-6238` to the rest of the system?**
  _62 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `bugService.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.05494078819646671 - nodes in this community are weakly interconnected._
- **Why does `canSeeBug()` connect `permissions/index.ts` to `run.ts`, `bugRepository.ts`, `Typezilla Parallel Plan — Full Bugzilla 5.2 Parity (pv3)`, `M1–M8 task index (from `docs/plans/pv3-019-parallel-plan.md`)`?**
  _High betweenness centrality (0.026) - this node is a cross-community bridge._
- **Should `rpc/xmlrpc.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.09856035437430787 - nodes in this community are weakly interconnected._
- **Why does `Bugzilla 5.2 Database Table Inventory` connect `run.ts` to `writers/taxonomy.ts`, `context.ts`, `permissions/index.ts`, `bugzilla-5.2-matrix.md`, `bugs.ts`?**
  _High betweenness centrality (0.024) - this node is a cross-community bridge._
- **Should `bugRepository.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.034183164791340266 - nodes in this community are weakly interconnected._