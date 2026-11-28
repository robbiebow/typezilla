# Graph Report - typezilla  (2026-11-28)

## Corpus Check
- 861 files · ~569,892 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 12 file(s) not represented in the graph (top: (none) 6, .example 2, .toml 1)

## Summary
- 4835 nodes · 14450 edges · 183 communities (166 shown, 17 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 315 edges (avg confidence: 0.9)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `1fc1e88d`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- bugService.ts
- rpc/xmlrpc.ts
- bugRepository.ts
- import/cli.ts
- ref_vitest
- writers/customFields.ts
- createTaxonomy
- firstParam
- actions.ts
- ref_vitest
- NotFoundError
- bugExportRepository.ts
- e2e/helpers.ts
- bugUserLastVisitRepository.ts
- xml.ts
- process.ts
- tabularReport.ts
- bugs/[id]/page.tsx
- createTaxonomy
- ReportBuilder
- exports
- paramAuth.ts
- repairs.ts
- siteParams.ts
- rest.ts
- createApiKeyFor
- importWriters.ts
- createCustomField
- whineParity.test-int.ts
- ldap.ts
- workflow.ts
- src/index.ts
- mysqlReader.ts
- mysql
- import/cli.ts
- m5.ts
- importRun.ts
- attachmentTools.ts
- server/package.json
- mfaRepository.ts
- 2026-11-20 — M0 Wave 1
- ValidationError
- ldapClient.ts
- i18n.ts
- seriesRepository.ts
- writers/taxonomy.ts
- timeTrackingRepository.ts
- api.ts
- routes/auth.ts
- extensions/registry.ts
- seeAlso/index.ts
- services.test-int.ts
- savedSearch.test.ts
- helpers/db.ts
- bz52.web
- Typezilla Rebuild Plan
- transform/groups.ts
- next
- bugs.ts
- recorder.ts
- ldapClient.test.ts
- compatAdapters.ts
- schemas/customFields.ts
- shadowDb.ts
- writers/taxonomy.ts
- workflowRepository.ts
- Bugzilla 5.2 Parameter Inventory (Reference Only)
- m1Attachments.test.ts
- schemas/auth.ts
- ForbiddenError
- resourceService.ts
- package.json
- bugmail.ts
- recoveryAfterFailures.test-int.ts
- cadence.ts
- steps
- checker.ts
- systemParameterRepository.ts
- run.ts
- buglistFormats.ts
- errors.ts
- Typezilla Status
- mfaLockEnforcement.test-int.ts
- emailPreferenceRepository.ts
- flushMailQueue
- booleanChartCustomFields.test.ts
- parse.ts
- rpc/jsonrpc.ts
- BugStatus
- next
- M6 Search and Bug Lists Brief
- buglistPreferencesRepository.ts
- resolveRecipients
- devDependencies
- writers/m4.ts
- Bugzilla 5.2 WebService Method Inventory (M0 task 1c)
- pv3 M4 — search, lists, reports, charts, requests, user pages
- flagTypeAdmin.test-int.ts
- scheduler.ts
- M2 Importer Implementation Brief
- fidelity.test-int.ts
- radiusClient.ts
- bugmailDigest.test.ts
- bugTokens.ts
- bugs/page.tsx
- userPreferenceRepository.ts
- bugmailTimeRedaction.test.ts
- depTree.test-int.ts
- bugmailVisibility.test.ts
- reports/page.tsx
- compilerOptions
- adminUsers.test.ts
- email/page.tsx
- booleanChart.ts
- server.ts
- ref_mysql2
- privateOnlyBugmail.test.ts
- nav/registry.ts
- M1–M8 task index (from `docs/plans/pv3-019-parallel-plan.md`)
- pv2-018 Task 23 — Bugzilla REST v1 compatibility layer
- ValidationError
- compilerOptions
- fieldValues.ts
- bugzilla-5.2-matrix.md
- params/registry.ts
- Typezilla
- massChange.ts
- M3 — Bug features
- bugmailParityPreferences.test.ts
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
- retentionScheduler.test.ts
- flagRepository.ts
- bugTemplates.ts
- M0-M1 Implementation Plan
- install.sh
- properties.test.ts
- allowBuilds
- migration29-user-locale.test-int.ts
- API contract harness (Bugzilla 5.2 parity)
- 2. Cross-cutting shape deltas (the expensive ones)
- Typezilla Parallel Plan — Full Bugzilla 5.2 Parity (pv3)
- booleanChart.properties.test.ts
- whines.ts
- scripts
- bugs/[id]/page.tsx
- Typezilla Parallel Plan — Full Bugzilla Parity (pv2)
- Importer fidelity harness (M0 task 3)
- mfaPersistence.test-int.ts
- Bugzilla 5.2 Parity Matrix — Index
- pv2-018 Task 8 — Extension / REST compatibility recon
- chartData.test.ts
- scheduler.ts
- server/tsconfig.json
- BugVote Model
- params/registry.test.ts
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
- booleanChartSchema
- permissions/index.ts
- search/report.ts
- migration20-parity-fields.test-int.ts
- watchUserRepository.ts
- tabularReport.test.ts

## God Nodes (most connected - your core abstractions)
1. `createUser()` - 246 edges
2. `prisma` - 244 edges
3. `createTaxonomy()` - 207 edges
4. `insertBug()` - 182 edges
5. `ValidationError` - 181 edges
6. `createGroupRow()` - 150 edges
7. `NotFoundError` - 148 edges
8. `buildApp()` - 140 edges
9. `addToGroup()` - 127 edges
10. `createApiKeyFor()` - 112 edges

## Surprising Connections (you probably didn't know these)
- `3. Bug routes and response shapes` --references--> `fromBugzillaBugInput()`  [INFERRED]
  docs/plans/pv2-018-task23-compat.md → apps/server/src/routes/compatAdapters.ts
- `Remaining review follow-ups` --references--> `BugChildTable`  [INFERRED]
  docs/plans/pv3-019-execution.md → apps/server/src/sanity/queries.ts
- `Remaining review follow-ups` --references--> `BugIdColumn`  [INFERRED]
  docs/plans/pv3-019-execution.md → apps/server/src/sanity/queries.ts
- `M3 task 53 + 52 — schema slice and importer M3 (2026-11-22)` --references--> `toApiBug()`  [INFERRED]
  docs/plans/pv3-019-execution.md → apps/server/src/repositories/bugRepository.ts
- `M3 hardening wave and milestone gate (2026-11-25)` --references--> `activityEntry()`  [INFERRED]
  docs/plans/pv3-019-execution.md → apps/server/src/repositories/activity.ts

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

## Communities (183 total, 17 thin omitted)

### Community 0 - "bugService.ts"
Cohesion: 0.13
Nodes (37): AttachmentUpload, compatRoutes(), toBugzillaAttachment(), wrapBugList(), wrapBugListProjected(), wrapBugs(), wrapChanges(), wrapComments() (+29 more)

### Community 1 - "rpc/xmlrpc.ts"
Cohesion: 0.11
Nodes (35): applyFieldFilters(), xmlrpcRoutes(), ANONYMOUS, bugAddComment(), bugComments(), bugGet(), bugUpdate(), BUGZILLA_VERSION (+27 more)

### Community 2 - "bugRepository.ts"
Cohesion: 0.05
Nodes (59): CodedHttpError, InvalidReferenceError, MidairCollisionError, WorkflowError, runBugAfterUpdateHooks(), applyBugUpdate(), applyCreateParams(), assertChangeParams() (+51 more)

### Community 3 - "import/cli.ts"
Cohesion: 0.08
Nodes (22): existing(), EXPECTED_CHARSET, ids(), PreflightResult, runPreflight(), COLUMN_ALTERNATES, OPTIONAL_FIELDDEFS_COLUMNS, OPTIONAL_SOURCE_COLUMNS (+14 more)

### Community 4 - "ref_vitest"
Cohesion: 0.04
Nodes (58): buildApp(), firstHeader(), loggerConfig(), fastify, FastifyInstance, getAuthProvider(), normalize(), resolveClientIp() (+50 more)

### Community 5 - "writers/customFields.ts"
Cohesion: 0.09
Nodes (25): CustomFieldType, inferType(), isBoolean(), isDate(), mapFieldType(), MappedFieldType, MergedOption, mergeOptions() (+17 more)

### Community 6 - "createTaxonomy"
Cohesion: 0.04
Nodes (67): CLIENTS_DIR, execFileAsync, runCli(), runPython(), seedBug(), createComponent(), createProduct(), createTaxonomy() (+59 more)

### Community 7 - "firstParam"
Cohesion: 0.09
Nodes (69): ActivatePage(), Classification, ClassificationsPage(), CustomFieldsPage(), Named, FlagTypesPage(), Keyword, KeywordsPage() (+61 more)

### Community 8 - "actions.ts"
Cohesion: 0.07
Nodes (66): addCcAction(), addCommentAction(), addComponentWatchAction(), addDependencyAction(), adminCrud(), adoptSessionCookie(), controlField(), createBugAction() (+58 more)

### Community 9 - "ref_vitest"
Cohesion: 0.03
Nodes (70): adapter, primary, prisma, clearSentMails(), getSentMails(), MailTransport, sentMails, updateBug() (+62 more)

### Community 10 - "NotFoundError"
Cohesion: 0.06
Nodes (80): ConflictError, NotFoundError, deleteBug(), createClassification(), deleteClassification(), listClassifications(), updateClassification(), assertComponent() (+72 more)

### Community 11 - "bugExportRepository.ts"
Cohesion: 0.15
Nodes (21): ActivityRow, AttachmentRow, CommentRow, findBug(), isInsider(), loadBugExport(), getInsiderGroupId(), getVisibleProductIds() (+13 more)

### Community 12 - "e2e/helpers.ts"
Cohesion: 0.10
Nodes (11): ADMIN, API, loginAs(), PASSWORD, USER, bugIds, createdBugs, bugIds (+3 more)

### Community 13 - "bugUserLastVisitRepository.ts"
Cohesion: 0.27
Nodes (15): assertInvolved(), BUG_SELECT, BugUserLastVisitRow, getLastVisit(), getLastVisits(), insiderEmails(), listLastVisits(), recordLastVisit() (+7 more)

### Community 14 - "xml.ts"
Cohesion: 0.09
Nodes (35): ATTACHMENT_CONTAINERS, ATTACHMENT_SCALARS, AttachmentRow, BUG_CONTAINERS, BUG_SCALARS, BugRow, buildTree(), CcRow (+27 more)

### Community 15 - "process.ts"
Cohesion: 0.08
Nodes (47): applyCcs(), bugIdFromField(), CommittedEmailIn, EmailActor, EmailInResult, KNOWN_FIELDS, parsePrivateFlag(), processEmailMessage() (+39 more)

### Community 16 - "tabularReport.ts"
Cohesion: 0.13
Nodes (27): parseChart(), tabularQuery, tabularReportRoutes(), RFC-4180, aggregateRows(), chartHeight(), crc32(), CRC_TABLE (+19 more)

### Community 17 - "bugs/[id]/page.tsx"
Cohesion: 0.08
Nodes (37): CustomFieldInputs(), EDITABLE_RESOLUTIONS, EditBug, EditForm(), EditProductOption, Activity, BugPage(), CommentRow (+29 more)

### Community 18 - "createTaxonomy"
Cohesion: 0.04
Nodes (72): createAttachment(), setSystemParameter(), FIXTURES_DIR, grantAdmin(), SeedContext, SEEDS, seedUser(), addToGroup() (+64 more)

### Community 19 - "ReportBuilder"
Cohesion: 0.06
Nodes (21): EntityCounts, ImportReport, ImportWarning, ReportBuilder, loadParamsTransform(), loadValuesTransform(), loadValuesWriter(), statusRows (+13 more)

### Community 20 - "exports"
Cohesion: 0.06
Nodes (31): dependencies, zod@^4.6.7, devDependencies, fast-check@^4.10.2, @types/node@^26.6.6, typescript@^5.9.3, exports, ./charts/tabularReport (+23 more)

### Community 21 - "paramAuth.ts"
Cohesion: 0.07
Nodes (38): INVALID_CREDENTIALS, isLocalAccount(), signInDirectoryAccount(), AuthProvider, ldapEnvConfig(), parseRoleMap(), LDAP_PARAMS, RADIUS_PARAMS (+30 more)

### Community 22 - "repairs.ts"
Cohesion: 0.20
Nodes (13): BUG_CHILD_TABLES, BugChildTable, BugIdColumn, deleteOrphanedRows(), everconfirmedMismatchWhere(), findMissingGroupControls(), MissingControl, nonTerminalStatuses() (+5 more)

### Community 23 - "siteParams.ts"
Cohesion: 0.21
Nodes (12): DISPLAY_PARAMS, escapeHtml(), fastify, FastifyRequest, isAdmin(), maskEmails(), pathOf(), PUBLIC_PREFIXES (+4 more)

### Community 24 - "rest.ts"
Cohesion: 0.03
Nodes (71): getAttachment(), addCc(), listCc(), removeCc(), withSeeAlso(), listComponentWatches(), removeComponentWatch(), addDependency() (+63 more)

### Community 25 - "createApiKeyFor"
Cohesion: 0.03
Nodes (36): createApiKeyFor(), authed(), auth(), bugList(), meta(), STANDARD_OPERATORS, authed(), defaultPreferences (+28 more)

### Community 26 - "importWriters.ts"
Cohesion: 0.13
Nodes (28): bugBatch(), Ctx, fetchFixtureBlob(), FIXTURE_BLOBS, importAttachments(), importBugs(), importTaxonomy(), importThroughBugs() (+20 more)

### Community 27 - "createCustomField"
Cohesion: 0.06
Nodes (22): listActivity(), createCustomField(), invalidate(), authedHeaders(), seed(), mkFields(), authHeaders(), mkFields() (+14 more)

### Community 28 - "whineParity.test-int.ts"
Cohesion: 0.05
Nodes (38): createSavedSearch(), createUser(), assignBugToGroup(), createBugGroupRow(), restrictedPairFixture(), seedDueWhineOn(), many(), seed() (+30 more)

### Community 29 - "ldap.ts"
Cohesion: 0.17
Nodes (11): filterAttributes(), LdapFilter, matchesFilter(), parseLdapFilter(), parseOne(), unescapeValue(), values(), attribute() (+3 more)

### Community 30 - "workflow.ts"
Cohesion: 0.09
Nodes (18): BugLookups, mapBug(), mapBugTime(), MappedSeeAlso, SeeAlsoRow, Ctx, KNOWN_RESOLUTIONS, KNOWN_STATUSES (+10 more)

### Community 31 - "src/index.ts"
Cohesion: 0.09
Nodes (19): VERSION, createAttachmentSchema, EditCommentInput, editCommentSchema, ListCommentsQuery, listCommentsQuerySchema, addMemberSchema, createGroupSchema (+11 more)

### Community 32 - "mysqlReader.ts"
Cohesion: 0.19
Nodes (5): SourceCharset, isCfName(), MysqlSourceReader, q(), SchemaInfo

### Community 33 - "mysql"
Cohesion: 0.05
Nodes (37): context, dockerfile, mailpit, mysql, DATABASE_URL, HOST, MYSQL_DATABASE, MYSQL_PASSWORD (+29 more)

### Community 34 - "import/cli.ts"
Cohesion: 0.08
Nodes (19): CliDeps, defaultSource(), errorText(), issueLines(), Out, printReport(), runCli(), Source (+11 more)

### Community 35 - "m5.ts"
Cohesion: 0.11
Nodes (19): Condition, FIELDS, IGNORED, NamedQueryRow, ComponentWatchRow, EmailSettingRow, M5Input, M5Rows (+11 more)

### Community 36 - "importRun.ts"
Cohesion: 0.07
Nodes (33): failingSource(), fakeSource(), FakeSourceOptions, fullColumns(), Row, SchemaColumn, FROZEN, importOptions() (+25 more)

### Community 37 - "attachmentTools.ts"
Cohesion: 0.06
Nodes (48): getSystemParameterValuesFresh(), AttachmentBaseConfig, AttachmentBaseRequest, buildAppBaseRedirect(), buildAttachmentBaseRedirect(), DEFAULT_PORTS, isAttachmentBaseHost(), sameHost() (+40 more)

### Community 38 - "server/package.json"
Cohesion: 0.08
Nodes (35): dependencies, bcrypt@^6.0.0, fastify@^5.12.7, @fastify/cookie@^11.1.3, @fastify/multipart@^10.1.5, @fastify/rate-limit@^11.2.1, @fastify/swagger@^9.9.2, @fastify/swagger-ui@^6.1.2 (+27 more)

### Community 39 - "mfaRepository.ts"
Cohesion: 0.12
Nodes (35): base32Decode(), base32Encode(), generateTotpSecret(), otpauthUrl(), totpAt(), RFC-6238, verifyTotp(), verifyTotpStep() (+27 more)

### Community 40 - "2026-11-20 — M0 Wave 1"
Cohesion: 0.09
Nodes (21): 2026-11-20 — M0 Wave 1, M1 execution and first gate, M2 implementation and working gate, M3 hardening wave and milestone gate (2026-11-25), M3 task 53 + 52 — schema slice and importer M3 (2026-11-22), Next work, Next work, pv3 execution log (+13 more)

### Community 41 - "ValidationError"
Cohesion: 0.12
Nodes (28): resolveUser(), applyCreateDependencies(), buildDirectionTree(), deepestLevel(), DependencyTree, DependencyTreeNode, DependencyTreeOptions, expandNode() (+20 more)

### Community 42 - "ldapClient.ts"
Cohesion: 0.15
Nodes (20): bind(), boundConnections, cacheKey(), Connection, encodeLength(), enumerated(), integer(), ldapMessage() (+12 more)

### Community 43 - "i18n.ts"
Cohesion: 0.06
Nodes (29): cadenceLabel(), DAY_KEYS, SavedSearch, Whine, FeatureCatalog, loadFeatureCatalogs(), mergeFeatureCatalogs(), featureCatalogs (+21 more)

### Community 44 - "seriesRepository.ts"
Cohesion: 0.05
Nodes (66): CollectResult, collectStats(), isRealCalendarDate(), lockName(), OLD_DATASETS, OPEN_DATASETS, RESOLVED_DATASETS, runCollection() (+58 more)

### Community 45 - "writers/taxonomy.ts"
Cohesion: 0.19
Nodes (16): FlagRow, FlagTargetRow, FlagTypeRow, mapFlag(), mapFlagType(), lookupMap(), recordMap(), FlagsInput (+8 more)

### Community 46 - "timeTrackingRepository.ts"
Cohesion: 0.05
Nodes (75): assertGroupChangeAllowed(), BugListQuery, compileBugWhere(), listBugs(), ListBugsOptions, orderByInput(), quickSearchGroups(), rawSqlLeaves() (+67 more)

### Community 47 - "api.ts"
Cohesion: 0.10
Nodes (24): GET(), GET(), FORMATS, GET(), FORMATS, GET(), ImpersonationBanner(), metadata (+16 more)

### Community 48 - "routes/auth.ts"
Cohesion: 0.09
Nodes (39): applyRegistrationPolicy(), Complexity, COMPLEXITY_RULES, configuredComplexity(), loginPasswordNeedsChange(), parseRegexpParam(), sessionCookieSettings(), ldapOverrides() (+31 more)

### Community 49 - "extensions/registry.ts"
Cohesion: 0.10
Nodes (17): bugAfterUpdate, BugAfterUpdateContext, bugBeforeUpdate, BugBeforeUpdateContext, HookHandler, hooks, HookUnregister, HookVetoError (+9 more)

### Community 50 - "seeAlso/index.ts"
Cohesion: 0.26
Nodes (12): classifyTracker(), invalid(), isSeeAlsoUrl(), NormalizedSeeAlsoUrl, normalizeSeeAlsoUrl(), positiveInt(), seeAlsoMutationBodySchema, seeAlsoReplacementSchema (+4 more)

### Community 51 - "services.test-int.ts"
Cohesion: 0.09
Nodes (9): FeatureRouteModule, featureRoutes(), loadFeatureRouteModules(), resolveWorkerId(), ENV_VARS, PARAMS, radiusAccept(), startRadiusServer() (+1 more)

### Community 52 - "savedSearch.test.ts"
Cohesion: 0.18
Nodes (6): row, users, load(), collectWarnings(), Warning, lookups

### Community 53 - "helpers/db.ts"
Cohesion: 0.10
Nodes (24): mysql-memory-server@^1.17.0, SEED_PASSWORD, bootStandalone(), bootWorkerDb(), defaultDeps, MySQLDB, schemaNameForWorker(), schemaNameFromUrl() (+16 more)

### Community 54 - "bz52.web"
Cohesion: 0.09
Nodes (22): context, dockerfile, build, environment, image, tmpfs, volumes, build (+14 more)

### Community 55 - "Typezilla Rebuild Plan"
Cohesion: 0.09
Nodes (18): Permission Engine Design, Typezilla Rebuild Plan, Monorepo Layout, Test Strategy, Bug Workflow State Machine, M2 Identity and Sessions Brief, Permission Property Invariants, M3 Permission Engine Brief (+10 more)

### Community 56 - "transform/groups.ts"
Cohesion: 0.19
Nodes (13): CONTROL_VALUES, flattenGroups(), GroupGroupRow, GroupRow, mapGroup(), mapGroupName(), UserGroupRow, mapUser() (+5 more)

### Community 57 - "next"
Cohesion: 0.17
Nodes (10): AdvancedSearchForm(), AdvancedSearchFormProps, ConditionRow, EMPTY_ROW, BugRow, isChartJson(), MetaResponse, SearchPage() (+2 more)

### Community 58 - "bugs.ts"
Cohesion: 0.08
Nodes (29): ACTIVITY_FIELD_NAMES, ActivityLookups, ActivityRow, EMAIL_FIELDS, mapActivity(), BugRow, attachIdFromExtraData(), CommentRow (+21 more)

### Community 59 - "recorder.ts"
Cohesion: 0.04
Nodes (42): FIXTURES_DIR, JsonRpcCase, SeedContext, SEEDS, seedUser(), withLoginToken(), ContractCase, ContractFixture (+34 more)

### Community 60 - "ldapClient.test.ts"
Cohesion: 0.33
Nodes (12): encodeLength(), enumerated(), ldapMessage(), ldapResult(), octetString(), parseChildren(), parseTlv(), SearchEvent (+4 more)

### Community 61 - "compatAdapters.ts"
Cohesion: 0.13
Nodes (26): applyFieldFiltersDeep(), BUG_FIELD_NAMES, BugNames, bugzillaFieldName(), camelToSnake(), formatLastChangeTime(), fromBugzillaBugInput(), HistoryEntry (+18 more)

### Community 62 - "schemas/customFields.ts"
Cohesion: 0.08
Nodes (24): buildCustomFieldsSchema(), CUSTOM_FIELD_TYPES, CustomFieldInput, customFieldNameSchema, CustomFieldOptionInput, customFieldOptionInputSchema, CustomFieldType, customFieldTypeSchema (+16 more)

### Community 63 - "shadowDb.ts"
Cohesion: 0.20
Nodes (10): getDatabaseUrl(), registerInfraEffects(), clients, closeShadowClients(), runWithShadow(), SHADOW_MODELS, shadowClientFor(), ShadowConfig (+2 more)

### Community 64 - "writers/taxonomy.ts"
Cohesion: 0.12
Nodes (17): mapControlValue(), diffVisibility(), GroupControlRow, mapGroupControl(), ClassificationRow, mapClassification(), Named, TaxonomyInput (+9 more)

### Community 65 - "workflowRepository.ts"
Cohesion: 0.16
Nodes (16): assertNoStrandedBugs(), getWorkflowDefinition(), pairKey(), saveWorkflowDefinition(), WorkflowDb, DEFAULT_WORKFLOW, ParsedWorkflowDefinition, statusDefSchema (+8 more)

### Community 66 - "Bugzilla 5.2 Parameter Inventory (Reference Only)"
Cohesion: 0.11
Nodes (19): Bugzilla 5.2 Parameter Inventory (Reference Only), Counts, Panel: Admin (`Bugzilla/Config/Admin.pm`, sortkey 200) — 4 parameters, Panel: Advanced (`Bugzilla/Config/Advanced.pm`, sortkey 1700) — 4 parameters, Panel: Attachment (`Bugzilla/Config/Attachment.pm`, sortkey 400) — 5 parameters, Panel: Auth (`Bugzilla/Config/Auth.pm`, sortkey 300) — 14 parameters, Panel: BugChange (`Bugzilla/Config/BugChange.pm`, sortkey 500) — 7 parameters, Panel: BugFields (`Bugzilla/Config/BugFields.pm`, sortkey 600) — 10 parameters (+11 more)

### Community 67 - "m1Attachments.test.ts"
Cohesion: 0.21
Nodes (8): AttachmentRow, mapAttachment(), AttachmentInput, writeAttachment(), harness(), lookups, lookups, row

### Community 68 - "schemas/auth.ts"
Cohesion: 0.17
Nodes (13): activateSchema, createApiKeySchema, emailChangeSchema, forgotPasswordSchema, LoginInput, loginSchema, passwordPolicy(), RegisterInput (+5 more)

### Community 69 - "ForbiddenError"
Cohesion: 0.08
Nodes (41): BUGZILLA_REST_DOC, ForbiddenError, errorEnvelope(), HttpError, registerErrorEnvelope(), showsDebug(), toStatus(), assertAttachmentVisible() (+33 more)

### Community 70 - "resourceService.ts"
Cohesion: 0.22
Nodes (14): toBugzillaField(), toBugzillaUser(), wrapFields(), wrapUsers(), BUGZILLA_VERSION, getUser(), getUsers(), getVersionInfo() (+6 more)

### Community 71 - "package.json"
Cohesion: 0.12
Nodes (17): devDependencies, typescript@^5.9.3, vitest@^5.0.5, typescript, vitest, name, packageManager, private (+9 more)

### Community 72 - "bugmail.ts"
Cohesion: 0.06
Nodes (38): runMailBeforeSendHooks(), BugChange, claimableDigest(), determineEvents(), DigestEntry, digestSchedulerEnabled(), escapeHtml(), EventType (+30 more)

### Community 73 - "recoveryAfterFailures.test-int.ts"
Cohesion: 0.26
Nodes (10): base32Decode(), codeFor(), enrollAndActivate(), fourWrongTotp(), passwordLoginForMfa(), post(), STEP, T0 (+2 more)

### Community 74 - "cadence.ts"
Cohesion: 0.27
Nodes (7): isDue(), isoDayOfWeek(), nextDueAfter(), slotOn(), WhineScheduleSpec, daily, load()

### Community 75 - "steps"
Cohesion: 0.09
Nodes (28): runs-on, steps, jobs, e2e, security, test, name, on (+20 more)

### Community 76 - "checker.ts"
Cohesion: 0.26
Nodes (10): createEnvTransport(), getTransport(), ascending(), bugIdsWhere(), runSanityChecks(), SanityProblem, findOrphanedRows(), sendScheduledSanityCheckMail() (+2 more)

### Community 77 - "systemParameterRepository.ts"
Cohesion: 0.12
Nodes (24): headerName(), headerValue(), resolveEnvUser(), USER_SELECT, cutoffFor(), parseRetentionDays(), pruneMailQueue(), prunePendingDigestEntries() (+16 more)

### Community 78 - "run.ts"
Cohesion: 0.08
Nodes (39): PreflightError, DRY_RUN_TABLES, ImportStageError, runImport(), mapCommentTags(), mapFlagTarget(), mapGroupInheritance(), planParameters() (+31 more)

### Community 79 - "buglistFormats.ts"
Cohesion: 0.08
Nodes (37): baseUrlFor(), buglistFormatRoutes(), contentType(), Format, formatQuery, FORMATS, parseChart(), REQUIRED_COLUMNS (+29 more)

### Community 80 - "errors.ts"
Cohesion: 0.06
Nodes (54): fastify, FastifyRequest, requireAuth(), listAttachments(), listAllBugs(), listComments(), paramInt(), getSystemParameterValue() (+46 more)

### Community 81 - "Typezilla Status"
Cohesion: 0.17
Nodes (11): M1 Parity Fields and Audit Completeness, M2 Bugzilla 5 Importer, M4 Reports and Whining, M5 Voting, Post-v1 Implementation Plan, M4 Outcome Notes, M4 Reports and Whining Brief, M5 Review Follow-ups (+3 more)

### Community 82 - "mfaLockEnforcement.test-int.ts"
Cohesion: 0.26
Nodes (10): base32Decode(), codeFor(), enrollAndActivate(), lockOutViaWrongTotp(), passwordLoginForMfa(), post(), STEP, T0 (+2 more)

### Community 83 - "emailPreferenceRepository.ts"
Cohesion: 0.14
Nodes (19): assertMatrixCellKey(), getMatrixPreference(), isGlobalEvent(), isMatrixEvent(), legacyEventName(), MATRIX_CELLS, matrixCellKey(), saveMatrixPreference() (+11 more)

### Community 84 - "flushMailQueue"
Cohesion: 0.36
Nodes (9): claimable(), deliver(), flushMailQueue(), isOn(), readParam(), send(), sendViaSmtp(), smtpLogger() (+1 more)

### Community 85 - "booleanChartCustomFields.test.ts"
Cohesion: 0.14
Nodes (12): booleanChartSchema, CHART_FIELDS, compileChart(), OPERATORS, one(), single(), one(), single() (+4 more)

### Community 86 - "parse.ts"
Cohesion: 0.18
Nodes (20): EmailCliDeps, Out, runEmailCli(), RFC-2822, collectParts(), decodeAttachmentBody(), decodeQuotedPrintable(), decodeText() (+12 more)

### Community 87 - "rpc/jsonrpc.ts"
Cohesion: 0.14
Nodes (17): logout(), jsonrpcRoutes(), asParam(), Handler, handlers, idList(), JsonRpcError, JsonRpcRequest (+9 more)

### Community 88 - "BugStatus"
Cohesion: 0.10
Nodes (17): Corrections made during orchestrator verification, Delegation outcomes, M0 — Specification and harnesses, Wave 1 (parallel), BugStatus, REOPEN_TARGETS, RESOLVED_STATUSES, TRANSITIONS (+9 more)

### Community 89 - "next"
Cohesion: 0.08
Nodes (19): config, SiblingPatch, ToolAttachment, ToolsResponse, BugTreePage(), DependencyTree, TreeBranch(), TreeNode (+11 more)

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
Cohesion: 0.21
Nodes (19): asUtcDate(), BugUserLastVisitRow, CategoryGroupMapRow, NamedqueryFooterLinkRow, NamedqueryGroupMapRow, ProfileSettingRow, SeriesDataRow, seriesDate() (+11 more)

### Community 95 - "Bugzilla 5.2 WebService Method Inventory (M0 task 1c)"
Cohesion: 0.15
Nodes (13): Bugzilla 5.2 WebService Method Inventory (M0 task 1c), Bugzilla::WebService::Bug, Bugzilla::WebService::BugUserLastVisit, Bugzilla::WebService::Bugzilla, Bugzilla::WebService::Classification, Bugzilla::WebService::Component, Bugzilla::WebService::FlagType, Bugzilla::WebService::Group (+5 more)

### Community 96 - "pv3 M4 — search, lists, reports, charts, requests, user pages"
Cohesion: 0.12
Nodes (15): Checklist, M4 gate — PASS (2026-11-27), Progress log, pv3 M4 — search, lists, reports, charts, requests, user pages, Scope and reference, Slice order, Wave 1 — request queue (2026-11-25), Wave 2 — most-frequently-reported (2026-11-25) (+7 more)

### Community 97 - "flagTypeAdmin.test-int.ts"
Cohesion: 0.07
Nodes (14): createVersion(), duplicateFixture(), MoveFixture, moveFixture(), apiUser(), BINARY, MailOptions, SERVER_DIR (+6 more)

### Community 99 - "M2 Importer Implementation Brief"
Cohesion: 0.18
Nodes (9): Bugzilla 5 Test Fixture, Golden Import Snapshot, ImportMap Id Mapping, Import Report, M2 Importer Implementation Brief, M2 Outcome Notes, Import Preflight Checks, Source Charset Modes (+1 more)

### Community 100 - "fidelity.test-int.ts"
Cohesion: 0.15
Nodes (9): SQL_PATH, statusMappings, targetRows(), targetTables(), dirs(), migrateAll(), MIGRATIONS_DIR, SCHEMA_FILE (+1 more)

### Community 101 - "radiusClient.ts"
Cohesion: 0.36
Nodes (7): attribute(), hidePassword(), md5(), parseServer(), radiusAuthenticate(), RadiusOptions, RFC-2865

### Community 102 - "bugmailDigest.test.ts"
Cohesion: 0.22
Nodes (4): digestApi, getUserPreferenceMock, sendMail, state

### Community 103 - "bugTokens.ts"
Cohesion: 0.20
Nodes (18): assertTokenSecretConfigured(), canonicalIds(), decode(), encode(), expiresAt(), issueMassToken(), issueUpdateToken(), resolveTokenSecret() (+10 more)

### Community 104 - "bugs/page.tsx"
Cohesion: 0.17
Nodes (13): BugRow, MassChangeTable(), PRIORITIES, BugListPage(), BuglistPreferences, columnsParam(), resolveColumns(), resolveSort() (+5 more)

### Community 105 - "userPreferenceRepository.ts"
Cohesion: 0.12
Nodes (31): BUG_SELECT, listPersonalBugs(), listPersonalRequests(), listPersonalVotes(), Paged, PersonalBugRole, PersonalBugRow, PersonalRequestRole (+23 more)

### Community 107 - "depTree.test-int.ts"
Cohesion: 0.36
Nodes (7): configureDot(), link(), makeBugs(), makeFakeDot(), restrictedDependencyFixture(), threeLevelChain(), twoDeepChain()

### Community 109 - "reports/page.tsx"
Cohesion: 0.12
Nodes (15): GROUP_BY_FIELDS, Report, ReportGroup, SavedSearch, TabularPage, TabularTable, TimeReport, TimeReportGroup (+7 more)

### Community 110 - "compilerOptions"
Cohesion: 0.18
Nodes (10): compilerOptions, allowJs, incremental, jsx, moduleResolution, plugins, exclude, extends (+2 more)

### Community 111 - "adminUsers.test.ts"
Cohesion: 0.25
Nodes (6): ADMIN, adminSession, db, inject(), plebSession, USER

### Community 112 - "email/page.tsx"
Cohesion: 0.25
Nodes (7): DELIVERY_LABEL_KEYS, DELIVERY_SETTINGS, eventLabel(), MATRIX_EVENT_ROWS, ROLE_COLUMNS, ROLE_KEYS, UserPreference

### Community 113 - "booleanChart.ts"
Cohesion: 0.12
Nodes (22): BooleanChartGroup, BugWhere, ChartField, compileCondition(), compileConditionLeaf(), compileCustomCondition(), Condition, conditionSchema (+14 more)

### Community 114 - "server.ts"
Cohesion: 0.21
Nodes (6): StartOptions, startServer(), Running, flushMailQueue, Running, startRetentionScheduler

### Community 115 - "ref_mysql2"
Cohesion: 0.05
Nodes (44): FIXTURE_DIR, fixtureDbName(), loadBugzillaFixture(), scratchDbName(), startMysqlOnceForWorker(), BRIEF_TABLES, Fixture, load() (+36 more)

### Community 117 - "nav/registry.ts"
Cohesion: 0.36
Nodes (6): navItems, loadNavItems(), NavItemModule, navItemsFor(), NavAudience, NavItem

### Community 118 - "M1–M8 task index (from `docs/plans/pv3-019-parallel-plan.md`)"
Cohesion: 0.20
Nodes (10): M0 — Specification and harnesses (tasks 1–7), M1–M8 task index (from `docs/plans/pv3-019-parallel-plan.md`), M1 — Security and data model (tasks 8–21), M2 — Admin configuration (tasks 22–44), M3 — Bug features (tasks 45–63), M4 — Search, lists and reports (tasks 64–82), M5 — Mail (tasks 83–94), M6 — API contracts (tasks 95–107) (+2 more)

### Community 119 - "pv2-018 Task 23 — Bugzilla REST v1 compatibility layer"
Cohesion: 0.29
Nodes (6): 1. Auth (Bugzilla credential forms), 2. login / logout / valid_login, 3. Bug routes and response shapes, 4. cc / votes adapters, product / user / field, 5. Intentional deviations (documented, not chased), pv2-018 Task 23 — Bugzilla REST v1 compatibility layer

### Community 120 - "ValidationError"
Cohesion: 0.10
Nodes (34): ValidationError, assertAttachmentSize(), addCustomFieldOption(), afterValue(), assertField(), assertProductsExist(), assertVisibilityControl(), beforeValue() (+26 more)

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
Cohesion: 0.14
Nodes (14): INFRA_PARAMS, InfraParams, loadInfraParams(), perRequest, readInfraParams(), MULTI_CHOICES, PARAM_NAMES, PARAM_PANELS (+6 more)

### Community 125 - "Typezilla"
Cohesion: 0.22
Nodes (3): Bugzilla 5 Importer, Custom Fields, Typezilla

### Community 126 - "massChange.ts"
Cohesion: 0.12
Nodes (8): alias, CreateBugInput, createBugSchema, isoDate, timeInputSchema, validPayload, base, validBug

### Community 127 - "M3 — Bug features"
Cohesion: 0.29
Nodes (7): M3 — Bug features, Wave 13 (depends on 44), Wave 14 (depends on 45–52), Wave 15 (depends on 53), Wave 16 (depends on 56–59), Wave 17 (depends on 60), Wave 18 (depends on 54–62)

### Community 128 - "bugmailParityPreferences.test.ts"
Cohesion: 0.18
Nodes (7): events, EVT, getPreferencesForUsers, REL, roles, sendMail, state

### Community 129 - "seeAlsoUpdate.test-int.ts"
Cohesion: 0.07
Nodes (23): TestUser, changeEmail(), failLogins(), login(), loginAsAdmin(), mailTo(), post(), T0 (+15 more)

### Community 130 - "importPrerequisites.test-int.ts"
Cohesion: 0.14
Nodes (13): CORE_GROUPS, ensureCoreGroups(), runSeed(), USER_PREFERENCE_CATALOG, CORE, Conventions, Environment variables for apps/web, M9 Implementation Brief — Web UI (+5 more)

### Community 131 - "FlagType"
Cohesion: 0.32
Nodes (8): FlagType, Component, Named, Bug, Fragment summary, Owning-task mapping (plan `docs/plans/pv3-019-parallel-plan.md`), Summary, Transport surface notes

### Community 132 - "xmlrpcHarness.ts"
Cohesion: 0.18
Nodes (16): decodeEntities(), decodeValue(), decodeXmlRpcResponse(), encodeValue(), encodeXmlRpcCall(), escapeXml(), loadXmlRpcFixtures(), normalizeXmlRpcVolatile() (+8 more)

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

### Community 139 - "retentionScheduler.test.ts"
Cohesion: 0.22
Nodes (8): deleteMany, digestDeleteMany, ENV_KEYS, getSystemParameterValues, load(), saved, startCapturing(), updateMany

### Community 140 - "flagRepository.ts"
Cohesion: 0.13
Nodes (24): ActorContext, currentActor(), currentRequestId(), runWithActor(), storage, activityEntry(), activityValue(), addFlagExclusion() (+16 more)

### Community 141 - "bugTemplates.ts"
Cohesion: 0.38
Nodes (5): BugDescriptionInput, formatBugDescription(), GUIDED_PLACEHOLDER_KEYS, GUIDED_SECTIONS, meaningful()

### Community 142 - "M0-M1 Implementation Plan"
Cohesion: 0.29
Nodes (5): M0-M1 Implementation Brief, mysql-memory-server Integration Testing, BugActivity Audit Rows, M0-M1 Implementation Plan, truncateAll Per-test Reset

### Community 143 - "install.sh"
Cohesion: 0.52
Nodes (6): die(), info(), prompt(), install.sh script, success(), warn()

### Community 144 - "properties.test.ts"
Cohesion: 0.29
Nodes (5): canSeeComment(), control, controls, flagFns, groupIds

### Community 145 - "allowBuilds"
Cohesion: 0.29
Nodes (6): allowBuilds, bcrypt, esbuild, prisma, @prisma/engines, packages

### Community 146 - "migration29-user-locale.test-int.ts"
Cohesion: 0.40
Nodes (5): dirs(), migrateAll(), MIGRATIONS_DIR, SCHEMA_FILE, SCRATCH_DB

### Community 147 - "API contract harness (Bugzilla 5.2 parity)"
Cohesion: 0.33
Nodes (5): API contract harness (Bugzilla 5.2 parity), Fixtures, Layout, Recording fixtures from the live 5.2 reference, Running the replay (offline, deterministic)

### Community 148 - "2. Cross-cutting shape deltas (the expensive ones)"
Cohesion: 0.29
Nodes (7): resolveApiKeyUser(), 2.1 Error envelope — incompatible code space, 2.2 List envelope — `{data,total,limit,offset}` vs `{bugs:[...]}`, 2.3 Field naming — camelCase vs Bugzilla snake_case, 2.4 Auth — `ApiKey` header vs Bugzilla token/key params, 2.5 Login — `/rest/login` does not exist, 2. Cross-cutting shape deltas (the expensive ones)

### Community 149 - "Typezilla Parallel Plan — Full Bugzilla 5.2 Parity (pv3)"
Cohesion: 0.06
Nodes (33): M2 — Admin configuration, M4 — Search, lists and reports, M5 — Mail, M6 — API contracts, M7 — Importer and XML completeness, Risks and mitigations, Rules for every subagent prompt, Scope and acceptance criteria (+25 more)

### Community 150 - "booleanChart.properties.test.ts"
Cohesion: 0.40
Nodes (4): chart, condition, field, operator

### Community 152 - "scripts"
Cohesion: 0.40
Nodes (5): scripts, dev, import, seed, test:integration

### Community 153 - "bugs/[id]/page.tsx"
Cohesion: 0.06
Nodes (39): dependencies, next@^16.4.6, react@^19.3.1, react-dom@^19.3.1, @typezilla/shared@workspace:*, devDependencies, mysql2@^3.24.6, @playwright/test@^1.64.1 (+31 more)

### Community 154 - "Typezilla Parallel Plan — Full Bugzilla Parity (pv2)"
Cohesion: 0.50
Nodes (3): Context for the executing session, Execution notes for the orchestrating session, Typezilla Parallel Plan — Full Bugzilla Parity (pv2)

### Community 155 - "Importer fidelity harness (M0 task 3)"
Cohesion: 0.40
Nodes (4): Current state: MINIMAL DEV FIXTURE (intentionally red), Importer fidelity harness (M0 task 3), Regenerating the reference dump, Running

### Community 156 - "mfaPersistence.test-int.ts"
Cohesion: 0.08
Nodes (28): base32Decode(), codeFor(), enrollAndActivate(), passwordLoginForMfa(), post(), STEP, T0, totpAt() (+20 more)

### Community 157 - "Bugzilla 5.2 Parity Matrix — Index"
Cohesion: 0.40
Nodes (5): Assessment progress, Bugzilla 5.2 Parity Matrix — Index, Owning milestone/task explanation, Scope definitions, Status of this index

### Community 158 - "pv2-018 Task 8 — Extension / REST compatibility recon"
Cohesion: 0.13
Nodes (14): 1.2 `/rest/*` in `apps/server/src/routes/products.ts`, 1.3 Non-`/rest` in `apps/server/src/routes/auth.ts`, 1. Current HTTP surface (authoritative line numbers), 4. Extension-hook seams (the shortlist for Task 18), 6. Recommendations (cheap aliases vs intentional deviations), 7. Open questions for the orchestrator / Task 23, 8. Task 23 outcome (implemented), Explicitly out of scope (per the parallel plan) (+6 more)

### Community 159 - "chartData.test.ts"
Cohesion: 0.40
Nodes (3): ChartInput, ChartLogic, Point

### Community 160 - "scheduler.ts"
Cohesion: 0.09
Nodes (32): getPreferencesForUsers(), buildWhineMail(), BuildWhineMailInput, MAIL_ROW_CAP, WhineRow, WhineSection, claimTick(), deliveryRecipients() (+24 more)

### Community 161 - "server/tsconfig.json"
Cohesion: 0.50
Nodes (3): extends, include, ../../tsconfig.base.json

### Community 163 - "params/registry.test.ts"
Cohesion: 0.50
Nodes (3): EXPECTED, EXPECTED_PANELS, load()

### Community 164 - "M7 Notifications Brief"
Cohesion: 0.50
Nodes (3): Bugmail Composer, Email Preferences, M7 Notifications Brief

### Community 165 - "quicksearch.ts"
Cohesion: 0.10
Nodes (27): DATE_FIELDS, defaultWords(), EXEC_FIELD_MAP, EXECUTABLE_FIELDS, expandOrTerms(), FIELD_MAP, fieldSyntax(), OPERATOR_SYMBOLS (+19 more)

### Community 166 - "shared/tsconfig.json"
Cohesion: 0.50
Nodes (3): extends, include, ../../tsconfig.base.json

### Community 176 - "booleanChartSchema"
Cohesion: 0.47
Nodes (5): clausesToConditions(), clauseToConditions(), clauseToGroups(), quickSearchToChart(), resolveOperator()

### Community 178 - "permissions/index.ts"
Cohesion: 0.08
Nodes (25): M1 — Security and data model, M8 — Final checks, Wave 2 (depends on 3, 5, 7), Wave 37 (depends on 112), Wave 38 (depends on 113–116), Wave 3 (depends on 8–13), Wave 4 (depends on 14, 15), Wave 5 (depends on 17) (+17 more)

### Community 180 - "search/report.ts"
Cohesion: 0.29
Nodes (7): FieldDef, GROUP_BY_FIELDS, GROUPABLE_CUSTOM_TYPES, groupRows(), ReportGroup, validateGroupBy(), defs

### Community 185 - "migration20-parity-fields.test-int.ts"
Cohesion: 0.40
Nodes (4): migrationDirs(), MIGRATIONS_DIR, SCRATCH_DB, seedAtMigration19()

### Community 202 - "watchUserRepository.ts"
Cohesion: 0.26
Nodes (7): BugzillaWsError, WatchError, addWatch(), getWatching(), removeWatch(), logsFor(), respond()

## Knowledge Gaps
- **62 isolated node(s):** `RFC-2865`, `../../tsconfig.base.json`, `RFC-6238`, `RFC-6238`, `RFC-822` (+57 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 1789 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **17 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `prisma` connect `ref_vitest` to `bugService.ts`, `rpc/xmlrpc.ts`, `importPrerequisites.test-int.ts`, `import/cli.ts`, `bugRepository.ts`, `ref_vitest`, `createTaxonomy`, `seeAlsoUpdate.test-int.ts`, `mfaPolicy.test-int.ts`, `NotFoundError`, `bugExportRepository.ts`, `flagRepository.ts`, `bugUserLastVisitRepository.ts`, `process.ts`, `createTaxonomy`, `paramAuth.ts`, `repairs.ts`, `siteParams.ts`, `rest.ts`, `createApiKeyFor`, `importWriters.ts`, `createCustomField`, `mfaPersistence.test-int.ts`, `whineParity.test-int.ts`, `scheduler.ts`, `import/cli.ts`, `importRun.ts`, `mfaRepository.ts`, `ValidationError`, `ldapClient.ts`, `seriesRepository.ts`, `timeTrackingRepository.ts`, `routes/auth.ts`, `extensions/registry.ts`, `services.test-int.ts`, `helpers/db.ts`, `migration20-parity-fields.test-int.ts`, `recorder.ts`, `workflowRepository.ts`, `ForbiddenError`, `resourceService.ts`, `bugmail.ts`, `recoveryAfterFailures.test-int.ts`, `watchUserRepository.ts`, `checker.ts`, `systemParameterRepository.ts`, `run.ts`, `buglistFormats.ts`, `errors.ts`, `mfaLockEnforcement.test-int.ts`, `emailPreferenceRepository.ts`, `parse.ts`, `buglistPreferencesRepository.ts`, `flagTypeAdmin.test-int.ts`, `fidelity.test-int.ts`, `userPreferenceRepository.ts`, `depTree.test-int.ts`, `ref_mysql2`, `ValidationError`, `params/registry.ts`?**
  _High betweenness centrality (0.071) - this node is a cross-community bridge._
- **Are the 11 inferred relationships involving `insertBug()` (e.g. with `makeBug()` and `makeBug()`) actually correct?**
  _`insertBug()` has 11 INFERRED edges - model-reasoned connections that need verification._
- **What connects `RFC-2865`, `../../tsconfig.base.json`, `RFC-6238` to the rest of the system?**
  _62 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `bugService.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.12955465587044535 - nodes in this community are weakly interconnected._
- **Why does `zod` connect `errors.ts` to `bugRepository.ts`, `schemas/flag.ts`, `NotFoundError`, `bugExportRepository.ts`, `bugUserLastVisitRepository.ts`, `xml.ts`, `tabularReport.ts`, `exports`, `paramAuth.ts`, `rest.ts`, `src/index.ts`, `attachmentTools.ts`, `mfaRepository.ts`, `ValidationError`, `i18n.ts`, `seriesRepository.ts`, `timeTrackingRepository.ts`, `routes/auth.ts`, `seeAlso/index.ts`, `schemas/customFields.ts`, `workflowRepository.ts`, `schemas/auth.ts`, `ForbiddenError`, `systemParameterRepository.ts`, `buglistFormats.ts`, `emailPreferenceRepository.ts`, `buglistPreferencesRepository.ts`, `userPreferenceRepository.ts`, `booleanChart.ts`, `ValidationError`, `fieldValues.ts`, `massChange.ts`?**
  _High betweenness centrality (0.038) - this node is a cross-community bridge._
- **Should `rpc/xmlrpc.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.11201079622132254 - nodes in this community are weakly interconnected._
- **Why does `ValidationError` connect `ValidationError` to `bugService.ts`, `rpc/xmlrpc.ts`, `bugRepository.ts`, `ref_vitest`, `createTaxonomy`, `ref_vitest`, `NotFoundError`, `flagRepository.ts`, `bugUserLastVisitRepository.ts`, `process.ts`, `tabularReport.ts`, `createTaxonomy`, `paramAuth.ts`, `repairs.ts`, `rest.ts`, `createCustomField`, `whineParity.test-int.ts`, `mfaRepository.ts`, `ValidationError`, `seriesRepository.ts`, `timeTrackingRepository.ts`, `routes/auth.ts`, `compatAdapters.ts`, `workflowRepository.ts`, `ForbiddenError`, `resourceService.ts`, `watchUserRepository.ts`, `systemParameterRepository.ts`, `buglistFormats.ts`, `errors.ts`, `emailPreferenceRepository.ts`, `parse.ts`, `rpc/jsonrpc.ts`, `buglistPreferencesRepository.ts`, `flagTypeAdmin.test-int.ts`, `userPreferenceRepository.ts`, `depTree.test-int.ts`?**
  _High betweenness centrality (0.035) - this node is a cross-community bridge._