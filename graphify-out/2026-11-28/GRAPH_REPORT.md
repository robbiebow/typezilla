# Graph Report - typezilla  (2026-11-28)

## Corpus Check
- 862 files · ~573,418 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 12 file(s) not represented in the graph (top: (none) 6, .example 2, .toml 1)

## Summary
- 4850 nodes · 14542 edges · 184 communities (168 shown, 16 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 315 edges (avg confidence: 0.9)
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
- ValidationError
- createTaxonomy
- firstParam
- actions.ts
- ref_vitest
- NotFoundError
- bugExportRepository.ts
- e2e/helpers.ts
- bugUserLastVisitRepository.ts
- xml.ts
- seeAlsoRepository.ts
- tabularReport.ts
- bugs/[id]/page.tsx
- setSystemParameter
- ReportBuilder
- shared/package.json
- paramAuth.ts
- repairs.ts
- attachmentTools.ts
- rest.ts
- createApiKeyFor
- importWriters.ts
- helpers/db.ts
- whineParity.test-int.ts
- restRoutes
- bugs.ts
- src/index.ts
- mysqlReader.ts
- mysql
- voteSearch.test-int.ts
- ldap.ts
- importRun.ts
- attachmentTools.ts
- server/package.json
- mfaRepository.ts
- 2026-11-20 — M0 Wave 1
- ValidationError
- ldapClient.ts
- t.ts
- seriesRepository.ts
- writers/taxonomy.ts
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
- standardReportRepository.ts
- flagRepository.ts
- schemas/customFields.ts
- shadowDb.ts
- writers/taxonomy.ts
- workflowRepository.ts
- Bugzilla 5.2 Parameter Inventory (Reference Only)
- m1Attachments.test.ts
- schemas/auth.ts
- permissionRepository.ts
- createCustomField
- package.json
- bugmail.ts
- recoveryAfterFailures.test-int.ts
- cadence.ts
- steps
- ldapClient.test.ts
- server.ts
- run.ts
- buglistFormats.ts
- errors.ts
- Typezilla Status
- usersAdmin.ts
- emailPreferenceRepository.ts
- buglistLongFormat.ts
- booleanChartCustomFields.test.ts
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
- canViewBugRow
- flagTypeAdmin.test-int.ts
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
- importGuard.test.ts
- reports/page.tsx
- compilerOptions
- adminUsers.test.ts
- M6 — API contracts
- booleanChart.ts
- exports
- ref_mysql2
- privateOnlyBugmail.test.ts
- nav/registry.ts
- M1–M8 task index (from `docs/plans/pv3-019-parallel-plan.md`)
- requireAdmin
- customFieldRepository.ts
- compilerOptions
- fieldValues.ts
- bugzilla-5.2-matrix.md
- params/registry.ts
- Typezilla
- massChange.ts
- advancedRegression.test.ts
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
- infra/params.ts
- realClients.contract.test-int.ts
- bugTemplates.ts
- M0-M1 Implementation Plan
- install.sh
- migration29-user-locale.test-int.ts
- allowBuilds
- buildCustomFieldsSchema.test.ts
- API contract harness (Bugzilla 5.2 parity)
- csv.properties.test.ts
- Typezilla Parallel Plan — Full Bugzilla 5.2 Parity (pv3)
- migration31-auth-provider.test-int.ts
- whines.ts
- scripts
- web/package.json
- whineSchema.test-int.ts
- Importer fidelity harness (M0 task 3)
- tree/page.tsx
- Bugzilla 5.2 Parity Matrix — Index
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
- permissions/index.ts
- specific/page.tsx
- openapi.test-int.ts
- migration30-whine-claim.test-int.ts
- bugmailParityHeaders.test.ts
- tabularReport.test.ts

## God Nodes (most connected - your core abstractions)
1. `createUser()` - 246 edges
2. `prisma` - 246 edges
3. `createTaxonomy()` - 207 edges
4. `ValidationError` - 183 edges
5. `insertBug()` - 182 edges
6. `NotFoundError` - 150 edges
7. `createGroupRow()` - 150 edges
8. `buildApp()` - 140 edges
9. `addToGroup()` - 128 edges
10. `createApiKeyFor()` - 112 edges

## Surprising Connections (you probably didn't know these)
- `3. Bug routes and response shapes` --references--> `fromBugzillaBugInput()`  [INFERRED]
  docs/plans/pv2-018-task23-compat.md → apps/server/src/routes/compatAdapters.ts
- `Recon already done (paste into task prompts where noted)` --references--> `Session`  [INFERRED]
  docs/plans/pv2-018-parallel-plan.md → apps/server/src/auth/paramAuth.ts
- `Remaining review follow-ups` --references--> `BugChildTable`  [INFERRED]
  docs/plans/pv3-019-execution.md → apps/server/src/sanity/queries.ts
- `Remaining review follow-ups` --references--> `BugIdColumn`  [INFERRED]
  docs/plans/pv3-019-execution.md → apps/server/src/sanity/queries.ts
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

## Communities (184 total, 16 thin omitted)

### Community 0 - "bugService.ts"
Cohesion: 0.06
Nodes (89): BugzillaWsError, getBugVersion(), listActivity(), withKeywords(), getVisibleProductIds(), assertPrivateAttachmentAllowed(), AttachmentUpload, readAttachmentUpload() (+81 more)

### Community 1 - "rpc/xmlrpc.ts"
Cohesion: 0.11
Nodes (34): xmlrpcRoutes(), ANONYMOUS, bugAddComment(), bugComments(), bugCreate(), bugGet(), bugSearch(), bugUpdate() (+26 more)

### Community 2 - "bugRepository.ts"
Cohesion: 0.05
Nodes (49): InvalidReferenceError, WorkflowError, runBugAfterUpdateHooks(), applyBugUpdate(), assertChangeParams(), assertGroupChangeAllowed(), assertMilestoneInProduct(), assertMoveAllowed() (+41 more)

### Community 3 - "writers/customFields.ts"
Cohesion: 0.05
Nodes (45): CliDeps, errorText(), issueLines(), Out, printReport(), runCli(), Source, ImportOptions (+37 more)

### Community 4 - "ref_vitest"
Cohesion: 0.04
Nodes (48): buildApp(), firstHeader(), loggerConfig(), normalize(), resolveClientIp(), createSessionFor(), loginAs(), fixtureSql() (+40 more)

### Community 5 - "ValidationError"
Cohesion: 0.10
Nodes (25): applyCcs(), bugIdFromField(), CommittedEmailIn, EmailActor, EmailInResult, KNOWN_FIELDS, parsePrivateFlag(), processEmailMessage() (+17 more)

### Community 6 - "createTaxonomy"
Cohesion: 0.03
Nodes (101): createAttachment(), addToGroup(), createGroupRow(), createProduct(), createTaxonomy(), insertBug(), setControl(), makeBugs() (+93 more)

### Community 7 - "firstParam"
Cohesion: 0.06
Nodes (68): Named, Keyword, KeywordsPage(), ParamRow, ParamsPage(), ControlSelect(), GroupControl, GroupControlsPage() (+60 more)

### Community 8 - "actions.ts"
Cohesion: 0.09
Nodes (72): Classification, ClassificationsPage(), CustomFieldsPage(), FlagTypesPage(), MfaLoginPage(), SavedSearch, SavedSearchesPage(), addCcAction() (+64 more)

### Community 9 - "ref_vitest"
Cohesion: 0.04
Nodes (68): adapter, primary, prisma, WatchError, TABLES, clearSentMails(), getSentMails(), MailTransport (+60 more)

### Community 10 - "NotFoundError"
Cohesion: 0.10
Nodes (45): ConflictError, NotFoundError, mapAliasConflict(), createClassification(), deleteClassification(), listClassifications(), updateClassification(), assertComponent() (+37 more)

### Community 11 - "bugExportRepository.ts"
Cohesion: 0.12
Nodes (23): ActivityRow, AttachmentRow, CommentRow, findBug(), isInsider(), loadBugExport(), BUG_VISIBILITY_SELECT, bugGroupAllCondition() (+15 more)

### Community 12 - "e2e/helpers.ts"
Cohesion: 0.10
Nodes (11): ADMIN, API, loginAs(), PASSWORD, USER, bugIds, createdBugs, bugIds (+3 more)

### Community 13 - "bugUserLastVisitRepository.ts"
Cohesion: 0.27
Nodes (15): assertInvolved(), BUG_SELECT, BugUserLastVisitRow, getLastVisit(), getLastVisits(), insiderEmails(), listLastVisits(), recordLastVisit() (+7 more)

### Community 14 - "xml.ts"
Cohesion: 0.09
Nodes (35): ATTACHMENT_CONTAINERS, ATTACHMENT_SCALARS, AttachmentRow, BUG_CONTAINERS, BUG_SCALARS, BugRow, buildTree(), CcRow (+27 more)

### Community 15 - "seeAlsoRepository.ts"
Cohesion: 0.13
Nodes (38): applyCreateParams(), createBug(), applyCreateDependencies(), wouldCreateCycle(), paramFlag(), paramText(), getProductControls(), addSeeAlsoUrl() (+30 more)

### Community 16 - "tabularReport.ts"
Cohesion: 0.12
Nodes (27): parseChart(), tabularQuery, tabularReportRoutes(), RFC-4180, aggregateRows(), chartHeight(), crc32(), CRC_TABLE (+19 more)

### Community 17 - "bugs/[id]/page.tsx"
Cohesion: 0.08
Nodes (39): CustomFieldInputs(), EDITABLE_RESOLUTIONS, EditBug, EditForm(), EditProductOption, Activity, BugPage(), CommentRow (+31 more)

### Community 18 - "setSystemParameter"
Cohesion: 0.06
Nodes (26): setSystemParameter(), adminGroup(), editbugsGroup(), file(), makeAuthorAndBug(), makeBug(), setup(), configureBase() (+18 more)

### Community 19 - "ReportBuilder"
Cohesion: 0.05
Nodes (29): EntityCounts, ImportReport, ImportWarning, ReportBuilder, loadParamsWriter(), loadValuesTransform(), loadValuesWriter(), statusRows (+21 more)

### Community 20 - "shared/package.json"
Cohesion: 0.13
Nodes (16): dependencies, zod@^4.6.7, devDependencies, fast-check@^4.10.2, @types/node@^26.6.6, typescript@^5.9.3, name, private (+8 more)

### Community 21 - "paramAuth.ts"
Cohesion: 0.08
Nodes (25): AuthProvider, fastify, FastifyInstance, getAuthProvider(), ldapEnvConfig(), parseRoleMap(), LDAP_PARAMS, ldapOverrides() (+17 more)

### Community 22 - "repairs.ts"
Cohesion: 0.09
Nodes (32): claimable(), createEnvTransport(), deliver(), flushMailQueue(), getTransport(), isOn(), readParam(), send() (+24 more)

### Community 23 - "attachmentTools.ts"
Cohesion: 0.08
Nodes (39): CodedHttpError, MidairCollisionError, resolveUser(), DISPLAY_PARAMS, escapeHtml(), fastify, FastifyRequest, isAdmin() (+31 more)

### Community 24 - "rest.ts"
Cohesion: 0.04
Nodes (42): listFieldValues(), listKeywords(), addCommentBody, createWhineBody, csvExportQuery, id, idOrAliasParams, idParams (+34 more)

### Community 25 - "createApiKeyFor"
Cohesion: 0.03
Nodes (44): createApiKeyFor(), createUser(), authed(), authed(), defaultPreferences, apiHeaders(), authHeaders(), authHeaders() (+36 more)

### Community 26 - "importWriters.ts"
Cohesion: 0.13
Nodes (28): bugBatch(), Ctx, fetchFixtureBlob(), FIXTURE_BLOBS, importAttachments(), importBugs(), importTaxonomy(), importThroughBugs() (+20 more)

### Community 27 - "helpers/db.ts"
Cohesion: 0.10
Nodes (24): mysql-memory-server@^1.17.0, SEED_PASSWORD, bootStandalone(), bootWorkerDb(), defaultDeps, MySQLDB, resolveWorkerId(), schemaNameForWorker() (+16 more)

### Community 28 - "whineParity.test-int.ts"
Cohesion: 0.03
Nodes (40): createSavedSearch(), assignBugToGroup(), createBugGroupRow(), restrictedPairFixture(), seedDueWhineOn(), authed(), cleanupProductIds, authed() (+32 more)

### Community 29 - "restRoutes"
Cohesion: 0.07
Nodes (55): ActorContext, currentActor(), currentRequestId(), runWithActor(), storage, activityEntry(), activityValue(), recordActivity() (+47 more)

### Community 30 - "bugs.ts"
Cohesion: 0.05
Nodes (46): ActivityLookups, ActivityRow, EMAIL_FIELDS, mapActivity(), BugLookups, BugRow, mapBug(), mapBugTime() (+38 more)

### Community 31 - "src/index.ts"
Cohesion: 0.09
Nodes (19): VERSION, createAttachmentSchema, EditCommentInput, editCommentSchema, ListCommentsQuery, listCommentsQuerySchema, addMemberSchema, createGroupSchema (+11 more)

### Community 32 - "mysqlReader.ts"
Cohesion: 0.22
Nodes (4): isCfName(), MysqlSourceReader, q(), SchemaInfo

### Community 33 - "mysql"
Cohesion: 0.05
Nodes (37): context, dockerfile, mailpit, mysql, DATABASE_URL, HOST, MYSQL_DATABASE, MYSQL_PASSWORD (+29 more)

### Community 34 - "voteSearch.test-int.ts"
Cohesion: 0.36
Nodes (5): authed(), marker(), setup(), setVotes(), votesSum()

### Community 35 - "ldap.ts"
Cohesion: 0.12
Nodes (19): filterAttributes(), LdapFilter, matchesFilter(), parseLdapFilter(), parseOne(), unescapeValue(), values(), attribute() (+11 more)

### Community 36 - "importRun.ts"
Cohesion: 0.08
Nodes (29): failingSource(), fakeSource(), FakeSourceOptions, fullColumns(), Row, SchemaColumn, FROZEN, importOptions() (+21 more)

### Community 37 - "attachmentTools.ts"
Cohesion: 0.09
Nodes (25): byteLength(), diffPostImages(), displayPath(), escapeHtml(), fileKey(), FileState, hunkHeader(), InterdiffOptions (+17 more)

### Community 38 - "server/package.json"
Cohesion: 0.08
Nodes (34): dependencies, bcrypt@^6.0.0, fastify@^5.12.7, @fastify/cookie@^11.1.3, @fastify/multipart@^10.1.5, @fastify/rate-limit@^11.2.1, @fastify/swagger@^9.9.2, @fastify/swagger-ui@^6.1.2 (+26 more)

### Community 39 - "mfaRepository.ts"
Cohesion: 0.12
Nodes (37): base32Decode(), base32Encode(), generateTotpSecret(), otpauthUrl(), totpAt(), RFC-6238, verifyTotp(), verifyTotpStep() (+29 more)

### Community 40 - "2026-11-20 — M0 Wave 1"
Cohesion: 0.10
Nodes (20): 2026-11-20 — M0 Wave 1, M1 execution and first gate, M2 implementation and working gate, M3 hardening wave and milestone gate (2026-11-25), Next work, Next work, pv3 execution log, pv3 M4 gate — PASS (2026-11-27) (+12 more)

### Community 41 - "ValidationError"
Cohesion: 0.13
Nodes (25): addDependency(), buildDirectionTree(), deepestLevel(), DependencyTree, DependencyTreeNode, DependencyTreeOptions, expandNode(), getDependencyTree() (+17 more)

### Community 42 - "ldapClient.ts"
Cohesion: 0.15
Nodes (19): bind(), boundConnections, cacheKey(), Connection, encodeLength(), enumerated(), integer(), ldapMessage() (+11 more)

### Community 43 - "t.ts"
Cohesion: 0.17
Nodes (12): Catalog, catalog, en, localeSchema, SUPPORTED_LOCALES, UserLocale, mailCatalog, mailEn (+4 more)

### Community 44 - "seriesRepository.ts"
Cohesion: 0.13
Nodes (34): CollectResult, collectStats(), isRealCalendarDate(), lockName(), OLD_DATASETS, runCollection(), SeriesError, canViewSeries() (+26 more)

### Community 45 - "writers/taxonomy.ts"
Cohesion: 0.12
Nodes (19): FlagRow, FlagTargetRow, FlagTypeRow, mapFlag(), mapFlagType(), FlagsInput, FlagTargetsInput, writeFlags() (+11 more)

### Community 46 - "timeTrackingRepository.ts"
Cohesion: 0.05
Nodes (73): ForbiddenError, BugListQuery, compileBugWhere(), ListBugsOptions, quickSearchGroups(), rawSqlLeaves(), editComment(), listComments() (+65 more)

### Community 47 - "api.ts"
Cohesion: 0.06
Nodes (32): config, ActivatePage(), GET(), GET(), FORMATS, GET(), FORMATS, GET() (+24 more)

### Community 48 - "routes/auth.ts"
Cohesion: 0.07
Nodes (53): applyRegistrationPolicy(), Complexity, COMPLEXITY_RULES, configuredComplexity(), loginPasswordNeedsChange(), parseRegexpParam(), sessionCookieSettings(), assertAttachmentSize() (+45 more)

### Community 49 - "extensions/registry.ts"
Cohesion: 0.10
Nodes (17): bugAfterUpdate, BugAfterUpdateContext, bugBeforeUpdate, BugBeforeUpdateContext, HookHandler, hooks, HookUnregister, HookVetoError (+9 more)

### Community 50 - "customFieldRepository.test-int.ts"
Cohesion: 0.18
Nodes (16): addCustomFieldOption(), assertField(), assertProductsExist(), assertVisibilityControl(), getView(), invalidate(), listApplicableCustomFields(), listCustomFields() (+8 more)

### Community 51 - "services.test-int.ts"
Cohesion: 0.08
Nodes (8): Auth, authed(), ENV_VARS, makeBug(), makeMailedBug(), PARAMS, radiusAccept(), startRadiusServer()

### Community 52 - "xmlReader.ts"
Cohesion: 0.14
Nodes (5): defaultSource(), XmlSourceReader, DEFAULT_KEYWORD_IDS, DependencyRow, ParsedBug

### Community 53 - "mysqlReader.ts"
Cohesion: 0.18
Nodes (11): SourceCharset, OPTIONAL_SOURCE_COLUMNS, OPTIONAL_SOURCE_TABLES, SELECT_ALTERNATES, SOURCE_COLUMNS, SOURCE_KEYS, decodeText(), SourceCharset (+3 more)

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

### Community 58 - "activity.test.ts"
Cohesion: 0.13
Nodes (9): ACTIVITY_FIELD_NAMES, fields, lookups, row, users, load(), collectWarnings(), Warning (+1 more)

### Community 59 - "recorder.ts"
Cohesion: 0.04
Nodes (41): FeatureRouteModule, featureRoutes(), loadFeatureRouteModules(), FIXTURES_DIR, JsonRpcCase, SeedContext, SEEDS, seedUser() (+33 more)

### Community 60 - "standardReportRepository.ts"
Cohesion: 0.13
Nodes (19): OPEN_DATASETS, RESOLVED_DATASETS, DuplicateReport, duplicateReport(), DuplicateReportQuery, DuplicateRow, DuplicateSort, EXCEPT_RESOLUTIONS (+11 more)

### Community 61 - "flagRepository.ts"
Cohesion: 0.24
Nodes (14): addFlagExclusion(), addFlagInclusion(), addTarget(), FlagTypePatch, isMemberOf(), removeFlagExclusion(), removeFlagInclusion(), removeTarget() (+6 more)

### Community 62 - "schemas/customFields.ts"
Cohesion: 0.13
Nodes (15): CUSTOM_FIELD_TYPES, CustomFieldInput, customFieldInputSchema, customFieldNameSchema, CustomFieldOptionInput, customFieldOptionInputSchema, CustomFieldType, customFieldTypeSchema (+7 more)

### Community 63 - "shadowDb.ts"
Cohesion: 0.18
Nodes (10): getDatabaseUrl(), registerInfraEffects(), clients, closeShadowClients(), runWithShadow(), SHADOW_MODELS, shadowClientFor(), ShadowConfig (+2 more)

### Community 64 - "writers/taxonomy.ts"
Cohesion: 0.20
Nodes (11): mapControlValue(), diffVisibility(), GroupControlRow, mapGroupControl(), ClassificationRow, mapClassification(), Named, TaxonomyInput (+3 more)

### Community 65 - "workflowRepository.ts"
Cohesion: 0.07
Nodes (28): Corrections made during orchestrator verification, Delegation outcomes, M0 — Specification and harnesses, Wave 1 (parallel), DEFAULT_WORKFLOW, ParsedWorkflowDefinition, statusDefSchema, transitionDefSchema (+20 more)

### Community 66 - "Bugzilla 5.2 Parameter Inventory (Reference Only)"
Cohesion: 0.11
Nodes (19): Bugzilla 5.2 Parameter Inventory (Reference Only), Counts, Panel: Admin (`Bugzilla/Config/Admin.pm`, sortkey 200) — 4 parameters, Panel: Advanced (`Bugzilla/Config/Advanced.pm`, sortkey 1700) — 4 parameters, Panel: Attachment (`Bugzilla/Config/Attachment.pm`, sortkey 400) — 5 parameters, Panel: Auth (`Bugzilla/Config/Auth.pm`, sortkey 300) — 14 parameters, Panel: BugChange (`Bugzilla/Config/BugChange.pm`, sortkey 500) — 7 parameters, Panel: BugFields (`Bugzilla/Config/BugFields.pm`, sortkey 600) — 10 parameters (+11 more)

### Community 67 - "m1Attachments.test.ts"
Cohesion: 0.21
Nodes (8): AttachmentRow, mapAttachment(), AttachmentInput, writeAttachment(), harness(), lookups, lookups, row

### Community 68 - "schemas/auth.ts"
Cohesion: 0.17
Nodes (13): activateSchema, createApiKeySchema, emailChangeSchema, forgotPasswordSchema, LoginInput, loginSchema, passwordPolicy(), RegisterInput (+5 more)

### Community 69 - "permissionRepository.ts"
Cohesion: 0.10
Nodes (26): errorEnvelope(), HttpError, registerErrorEnvelope(), showsDebug(), toStatus(), listAllBugs(), listBugs(), orderByInput() (+18 more)

### Community 70 - "createCustomField"
Cohesion: 0.22
Nodes (9): createCustomField(), mkFields(), mkFields(), cfActivity(), mkBool(), mkDate(), mkMulti(), mkSelect() (+1 more)

### Community 71 - "package.json"
Cohesion: 0.12
Nodes (17): devDependencies, typescript@^5.9.3, vitest@^5.0.5, typescript, vitest, name, packageManager, private (+9 more)

### Community 72 - "bugmail.ts"
Cohesion: 0.05
Nodes (43): runMailBeforeSendHooks(), BugChange, claimableDigest(), determineEvents(), DigestEntry, digestSchedulerEnabled(), escapeHtml(), EventType (+35 more)

### Community 73 - "recoveryAfterFailures.test-int.ts"
Cohesion: 0.26
Nodes (10): base32Decode(), codeFor(), enrollAndActivate(), fourWrongTotp(), passwordLoginForMfa(), post(), STEP, T0 (+2 more)

### Community 74 - "cadence.ts"
Cohesion: 0.27
Nodes (7): isDue(), isoDayOfWeek(), nextDueAfter(), slotOn(), WhineScheduleSpec, daily, load()

### Community 75 - "steps"
Cohesion: 0.09
Nodes (28): runs-on, steps, jobs, e2e, security, test, name, on (+20 more)

### Community 76 - "ldapClient.test.ts"
Cohesion: 0.33
Nodes (12): encodeLength(), enumerated(), ldapMessage(), ldapResult(), octetString(), parseChildren(), parseTlv(), SearchEvent (+4 more)

### Community 77 - "server.ts"
Cohesion: 0.06
Nodes (43): assertTokenSecretConfigured(), canonicalIds(), decode(), encode(), expiresAt(), issueMassToken(), issueUpdateToken(), resolveTokenSecret() (+35 more)

### Community 78 - "run.ts"
Cohesion: 0.07
Nodes (52): PreflightError, DRY_RUN_TABLES, ImportStageError, runImport(), mapCommentTags(), mapFlagTarget(), mapGroupInheritance(), planParameters() (+44 more)

### Community 79 - "buglistFormats.ts"
Cohesion: 0.09
Nodes (35): canonicalDefault(), getSystemParameterValue(), listSystemParameters(), baseUrlFor(), buglistFormatRoutes(), contentType(), Format, formatQuery (+27 more)

### Community 80 - "errors.ts"
Cohesion: 0.06
Nodes (42): headerName(), headerValue(), resolveEnvUser(), USER_SELECT, BUGZILLA_REST_DOC, fastify, FastifyRequest, requireAuth() (+34 more)

### Community 81 - "Typezilla Status"
Cohesion: 0.17
Nodes (11): M1 Parity Fields and Audit Completeness, M2 Bugzilla 5 Importer, M4 Reports and Whining, M5 Voting, Post-v1 Implementation Plan, M4 Outcome Notes, M4 Reports and Whining Brief, M5 Review Follow-ups (+3 more)

### Community 82 - "usersAdmin.ts"
Cohesion: 0.18
Nodes (19): getSetting(), getSettingValue(), listSettings(), SELECT, setSettingDefault(), deleteUser(), present(), searchUsers() (+11 more)

### Community 83 - "emailPreferenceRepository.ts"
Cohesion: 0.13
Nodes (21): assertMatrixCellKey(), getMatrixPreference(), getPreferences(), getPreferencesForUsers(), isGlobalEvent(), isMatrixEvent(), legacyEventName(), MATRIX_CELLS (+13 more)

### Community 84 - "buglistLongFormat.ts"
Cohesion: 0.29
Nodes (10): buglistLongFormatRoutes(), longFormatQuery, parseLongFormatChart(), buglistLongHtml(), fieldRow(), LongBug, LongBugAttachment, LongBugComment (+2 more)

### Community 85 - "booleanChartCustomFields.test.ts"
Cohesion: 0.14
Nodes (11): CHART_FIELDS, compileChart(), OPERATORS, one(), single(), one(), single(), cf() (+3 more)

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
Cohesion: 0.22
Nodes (9): devDependencies, @types/bcrypt@^6.0.0, @types/nodemailer@^8.0.2, typescript@^5.9.3, vitest@^5.0.5, typescript, vitest, @types/bcrypt (+1 more)

### Community 94 - "writers/m4.ts"
Cohesion: 0.21
Nodes (19): asUtcDate(), BugUserLastVisitRow, CategoryGroupMapRow, NamedqueryFooterLinkRow, NamedqueryGroupMapRow, ProfileSettingRow, SeriesDataRow, seriesDate() (+11 more)

### Community 95 - "Bugzilla 5.2 WebService Method Inventory (M0 task 1c)"
Cohesion: 0.15
Nodes (13): Bugzilla 5.2 WebService Method Inventory (M0 task 1c), Bugzilla::WebService::Bug, Bugzilla::WebService::BugUserLastVisit, Bugzilla::WebService::Bugzilla, Bugzilla::WebService::Classification, Bugzilla::WebService::Component, Bugzilla::WebService::FlagType, Bugzilla::WebService::Group (+5 more)

### Community 96 - "canViewBugRow"
Cohesion: 0.07
Nodes (32): canViewBugRow(), isolatedProductIds(), GROUP_KEYS, groupKey(), isRequestGroup(), isRequestStatus(), listRequests(), RequestGroup (+24 more)

### Community 97 - "flagTypeAdmin.test-int.ts"
Cohesion: 0.06
Nodes (19): addComponentWatch(), createComponent(), createVersion(), Taxonomy, MoveFixture, recipients(), Seed, seed() (+11 more)

### Community 99 - "M2 Importer Implementation Brief"
Cohesion: 0.18
Nodes (9): Bugzilla 5 Test Fixture, Golden Import Snapshot, ImportMap Id Mapping, Import Report, M2 Importer Implementation Brief, M2 Outcome Notes, Import Preflight Checks, Source Charset Modes (+1 more)

### Community 100 - "fidelity.test-int.ts"
Cohesion: 0.29
Nodes (4): SQL_PATH, statusMappings, targetRows(), targetTables()

### Community 101 - "directoryAccount.ts"
Cohesion: 0.13
Nodes (18): INVALID_CREDENTIALS, isLocalAccount(), signInDirectoryAccount(), authenticateRadius(), loginInput, RadiusConfig, attribute(), hidePassword() (+10 more)

### Community 102 - "bugmailDigest.test.ts"
Cohesion: 0.22
Nodes (4): digestApi, getUserPreferenceMock, sendMail, state

### Community 103 - "search/report.ts"
Cohesion: 0.29
Nodes (7): FieldDef, GROUP_BY_FIELDS, GROUPABLE_CUSTOM_TYPES, groupRows(), ReportGroup, validateGroupBy(), defs

### Community 104 - "bugs/page.tsx"
Cohesion: 0.12
Nodes (19): BugRow, MassChangeTable(), PRIORITIES, BugListPage(), BuglistPreferences, columnsParam(), resolveColumns(), resolveSort() (+11 more)

### Community 105 - "userPreferenceRepository.ts"
Cohesion: 0.12
Nodes (31): BUG_SELECT, listPersonalBugs(), listPersonalRequests(), listPersonalVotes(), Paged, PersonalBugRole, PersonalBugRow, PersonalRequestRole (+23 more)

### Community 106 - "markdown.test.ts"
Cohesion: 0.16
Nodes (15): Comment(), CommentBody(), CommentData, codeToken(), escapeHtml(), isBlockStart(), renderBlocks(), renderCommentMarkdown() (+7 more)

### Community 107 - "depTree.test-int.ts"
Cohesion: 0.36
Nodes (7): configureDot(), link(), makeBugs(), makeFakeDot(), restrictedDependencyFixture(), threeLevelChain(), twoDeepChain()

### Community 108 - "importGuard.test.ts"
Cohesion: 0.33
Nodes (5): findForbiddenImports(), IMPORT_DIR, specifiers(), tsFiles(), WORKFLOW_VALIDATORS

### Community 109 - "reports/page.tsx"
Cohesion: 0.13
Nodes (16): GROUP_BY_FIELDS, Report, ReportGroup, ReportsPage(), SavedSearch, TabularPage, TabularTable, TimeReport (+8 more)

### Community 110 - "compilerOptions"
Cohesion: 0.18
Nodes (10): compilerOptions, allowJs, incremental, jsx, moduleResolution, plugins, exclude, extends (+2 more)

### Community 111 - "adminUsers.test.ts"
Cohesion: 0.25
Nodes (6): ADMIN, adminSession, db, inject(), plebSession, USER

### Community 112 - "M6 — API contracts"
Cohesion: 0.29
Nodes (7): M6 — API contracts, Wave 28 (depends on 94; extends task 2), Wave 29 (depends on 95–99), Wave 30 (depends on 100), Wave 31 (depends on 102, 103), Wave 32 (depends on 104, 105), Wave 33 (depends on 101, 106)

### Community 113 - "booleanChart.ts"
Cohesion: 0.13
Nodes (21): BooleanChartGroup, BugWhere, ChartField, compileCondition(), compileConditionLeaf(), compileCustomCondition(), conditionSchema, customEqualsLeaf() (+13 more)

### Community 114 - "exports"
Cohesion: 0.15
Nodes (13): exports, ./charts/tabularReport, ./i18n, ./import/xml, ./params, ./patch, ./permissions, ./permissions/bugVisibility (+5 more)

### Community 115 - "ref_mysql2"
Cohesion: 0.05
Nodes (42): FIXTURE_DIR, fixtureDbName(), loadBugzillaFixture(), scratchDbName(), startMysqlOnceForWorker(), BRIEF_TABLES, Fixture, load() (+34 more)

### Community 117 - "nav/registry.ts"
Cohesion: 0.36
Nodes (6): navItems, loadNavItems(), NavItemModule, navItemsFor(), NavAudience, NavItem

### Community 118 - "M1–M8 task index (from `docs/plans/pv3-019-parallel-plan.md`)"
Cohesion: 0.20
Nodes (10): M0 — Specification and harnesses (tasks 1–7), M1–M8 task index (from `docs/plans/pv3-019-parallel-plan.md`), M1 — Security and data model (tasks 8–21), M2 — Admin configuration (tasks 22–44), M3 — Bug features (tasks 45–63), M4 — Search, lists and reports (tasks 64–82), M5 — Mail (tasks 83–94), M6 — API contracts (tasks 95–107) (+2 more)

### Community 119 - "requireAdmin"
Cohesion: 0.13
Nodes (25): addMember(), assertNoInheritanceCycle(), createGroup(), grantMembership(), removeMember(), requireBless(), setGroupMfaRequirement(), setGroupVisibility() (+17 more)

### Community 120 - "customFieldRepository.ts"
Cohesion: 0.15
Nodes (16): afterValue(), beforeValue(), CustomFieldOptionPatch, customFieldOptionPatchSchema, CustomFieldOptionView, CustomFieldPatch, customFieldPatchSchema, CustomValueChange (+8 more)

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
Nodes (16): writeParameters(), invalidateParameterCache(), loadParamsTransform(), MULTI_CHOICES, PARAM_NAMES, PARAM_PANELS, PARAM_REGISTRY, PARAMS (+8 more)

### Community 125 - "Typezilla"
Cohesion: 0.22
Nodes (3): Bugzilla 5 Importer, Custom Fields, Typezilla

### Community 126 - "massChange.ts"
Cohesion: 0.12
Nodes (8): alias, CreateBugInput, createBugSchema, isoDate, timeInputSchema, validPayload, base, validBug

### Community 127 - "advancedRegression.test.ts"
Cohesion: 0.43
Nodes (5): clausesToConditions(), clauseToConditions(), clauseToGroups(), quickSearchToChart(), resolveOperator()

### Community 128 - "bugmailParityPreferences.test.ts"
Cohesion: 0.18
Nodes (7): events, EVT, getPreferencesForUsers, REL, roles, sendMail, state

### Community 129 - "seeAlsoUpdate.test-int.ts"
Cohesion: 0.04
Nodes (59): TestUser, changeEmail(), failLogins(), login(), loginAsAdmin(), mailTo(), post(), T0 (+51 more)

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

### Community 139 - "infra/params.ts"
Cohesion: 0.40
Nodes (5): INFRA_PARAMS, InfraParams, loadInfraParams(), perRequest, readInfraParams()

### Community 140 - "realClients.contract.test-int.ts"
Cohesion: 0.47
Nodes (5): CLIENTS_DIR, execFileAsync, runCli(), runPython(), seedBug()

### Community 141 - "bugTemplates.ts"
Cohesion: 0.38
Nodes (5): BugDescriptionInput, formatBugDescription(), GUIDED_PLACEHOLDER_KEYS, GUIDED_SECTIONS, meaningful()

### Community 142 - "M0-M1 Implementation Plan"
Cohesion: 0.29
Nodes (5): M0-M1 Implementation Brief, mysql-memory-server Integration Testing, BugActivity Audit Rows, M0-M1 Implementation Plan, truncateAll Per-test Reset

### Community 143 - "install.sh"
Cohesion: 0.52
Nodes (6): die(), info(), prompt(), install.sh script, success(), warn()

### Community 144 - "migration29-user-locale.test-int.ts"
Cohesion: 0.40
Nodes (5): dirs(), migrateAll(), MIGRATIONS_DIR, SCHEMA_FILE, SCRATCH_DB

### Community 145 - "allowBuilds"
Cohesion: 0.29
Nodes (6): allowBuilds, bcrypt, esbuild, prisma, @prisma/engines, packages

### Community 146 - "buildCustomFieldsSchema.test.ts"
Cohesion: 0.20
Nodes (10): buildCustomFieldsSchema(), isClear(), all, create(), due, flag, tags, team (+2 more)

### Community 147 - "API contract harness (Bugzilla 5.2 parity)"
Cohesion: 0.33
Nodes (5): API contract harness (Bugzilla 5.2 parity), Fixtures, Layout, Recording fixtures from the live 5.2 reference, Running the replay (offline, deterministic)

### Community 148 - "csv.properties.test.ts"
Cohesion: 0.23
Nodes (6): bugsToCSV(), cell(), RFC-4180, cell, RFC-4180, RFC-4180

### Community 149 - "Typezilla Parallel Plan — Full Bugzilla 5.2 Parity (pv3)"
Cohesion: 0.05
Nodes (36): M2 — Admin configuration, M3 — Bug features, M4 — Search, lists and reports, M5 — Mail, M7 — Importer and XML completeness, M8 — Final checks, Risks and mitigations, Rules for every subagent prompt (+28 more)

### Community 150 - "migration31-auth-provider.test-int.ts"
Cohesion: 0.40
Nodes (5): dirs(), migrateAll(), MIGRATIONS_DIR, SCHEMA_FILE, SCRATCH_DB

### Community 152 - "scripts"
Cohesion: 0.40
Nodes (5): scripts, dev, import, seed, test:integration

### Community 153 - "web/package.json"
Cohesion: 0.10
Nodes (25): dependencies, next@^16.4.6, react@^19.3.1, react-dom@^19.3.1, @typezilla/shared@workspace:*, devDependencies, mysql2@^3.24.6, @playwright/test@^1.64.1 (+17 more)

### Community 154 - "whineSchema.test-int.ts"
Cohesion: 0.40
Nodes (4): dirs(), migrateAll(), MIGRATIONS_DIR, SCRATCH_DB

### Community 155 - "Importer fidelity harness (M0 task 3)"
Cohesion: 0.40
Nodes (4): Current state: MINIMAL DEV FIXTURE (intentionally red), Importer fidelity harness (M0 task 3), Regenerating the reference dump, Running

### Community 156 - "tree/page.tsx"
Cohesion: 0.50
Nodes (4): BugTreePage(), DependencyTree, TreeBranch(), TreeNode

### Community 157 - "Bugzilla 5.2 Parity Matrix — Index"
Cohesion: 0.40
Nodes (5): Assessment progress, Bugzilla 5.2 Parity Matrix — Index, Owning milestone/task explanation, Scope definitions, Status of this index

### Community 158 - "pv2-018 Task 8 — Extension / REST compatibility recon"
Cohesion: 0.10
Nodes (19): 1.2 `/rest/*` in `apps/server/src/routes/products.ts`, 1.3 Non-`/rest` in `apps/server/src/routes/auth.ts`, 1. Current HTTP surface (authoritative line numbers), 2.1 Error envelope — incompatible code space, 2.3 Field naming — camelCase vs Bugzilla snake_case, 2.5 Login — `/rest/login` does not exist, 2. Cross-cutting shape deltas (the expensive ones), 4. Extension-hook seams (the shortlist for Task 18) (+11 more)

### Community 159 - "chartData.test.ts"
Cohesion: 0.40
Nodes (3): ChartInput, ChartLogic, Point

### Community 160 - "scheduler.ts"
Cohesion: 0.08
Nodes (34): buildWhineMail(), BuildWhineMailInput, MAIL_ROW_CAP, WhineRow, WhineSection, claimTick(), deliveryRecipients(), MAIL_COLUMNS (+26 more)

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
Cohesion: 0.07
Nodes (33): M1 — Security and data model, Wave 2 (depends on 3, 5, 7), Wave 3 (depends on 8–13), Wave 4 (depends on 14, 15), Wave 5 (depends on 17), Wave 6 (depends on 16–20), BugVisibilityContext, canSeeBug() (+25 more)

### Community 180 - "specific/page.tsx"
Cohesion: 0.29
Nodes (7): BugRow, CLOSED_STATUSES, Comment, commentWordsMatch(), MetaProduct, OPEN_STATUSES, SpecificBugSearchPage()

### Community 182 - "openapi.test-int.ts"
Cohesion: 0.33
Nodes (4): @apidevtools/swagger-parser@^13.1.0, collectEnumValues(), EXPECTED, @apidevtools/swagger-parser

### Community 183 - "migration30-whine-claim.test-int.ts"
Cohesion: 0.40
Nodes (5): dirs(), migrateAll(), MIGRATIONS_DIR, SCHEMA_FILE, SCRATCH_DB

## Knowledge Gaps
- **62 isolated node(s):** `RFC-2865`, `../../tsconfig.base.json`, `RFC-6238`, `RFC-6238`, `RFC-6238` (+57 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 1793 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **16 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `prisma` connect `ref_vitest` to `bugService.ts`, `rpc/xmlrpc.ts`, `importPrerequisites.test-int.ts`, `writers/customFields.ts`, `bugRepository.ts`, `ValidationError`, `ref_vitest`, `seeAlsoUpdate.test-int.ts`, `createTaxonomy`, `mfaPolicy.test-int.ts`, `NotFoundError`, `infra/params.ts`, `bugExportRepository.ts`, `bugUserLastVisitRepository.ts`, `realClients.contract.test-int.ts`, `seeAlsoRepository.ts`, `setSystemParameter`, `paramAuth.ts`, `repairs.ts`, `attachmentTools.ts`, `rest.ts`, `createApiKeyFor`, `importWriters.ts`, `helpers/db.ts`, `whineParity.test-int.ts`, `restRoutes`, `scheduler.ts`, `voteSearch.test-int.ts`, `seeAlsoUpdate.test-int.ts`, `importRun.ts`, `ldap.ts`, `mfaRepository.ts`, `ValidationError`, `ldapClient.ts`, `seriesRepository.ts`, `timeTrackingRepository.ts`, `routes/auth.ts`, `extensions/registry.ts`, `customFieldRepository.test-int.ts`, `services.test-int.ts`, `recorder.ts`, `standardReportRepository.ts`, `flagRepository.ts`, `permissionRepository.ts`, `createCustomField`, `bugmail.ts`, `recoveryAfterFailures.test-int.ts`, `server.ts`, `run.ts`, `buglistFormats.ts`, `errors.ts`, `usersAdmin.ts`, `emailPreferenceRepository.ts`, `buglistLongFormat.ts`, `parse.ts`, `replay.contract.test-int.ts`, `buglistPreferencesRepository.ts`, `canViewBugRow`, `flagTypeAdmin.test-int.ts`, `fidelity.test-int.ts`, `directoryAccount.ts`, `userPreferenceRepository.ts`, `depTree.test-int.ts`, `ref_mysql2`, `requireAdmin`, `customFieldRepository.ts`?**
  _High betweenness centrality (0.074) - this node is a cross-community bridge._
- **What connects `RFC-2865`, `../../tsconfig.base.json`, `RFC-6238` to the rest of the system?**
  _62 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `bugService.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.058848797250859106 - nodes in this community are weakly interconnected._
- **Why does `ValidationError` connect `ValidationError` to `bugService.ts`, `rpc/xmlrpc.ts`, `bugRepository.ts`, `ref_vitest`, `createTaxonomy`, `ref_vitest`, `NotFoundError`, `bugUserLastVisitRepository.ts`, `seeAlsoRepository.ts`, `tabularReport.ts`, `setSystemParameter`, `paramAuth.ts`, `repairs.ts`, `rest.ts`, `createApiKeyFor`, `whineParity.test-int.ts`, `restRoutes`, `ldap.ts`, `mfaRepository.ts`, `ValidationError`, `seriesRepository.ts`, `timeTrackingRepository.ts`, `routes/auth.ts`, `customFieldRepository.test-int.ts`, `flagRepository.ts`, `permissionRepository.ts`, `createCustomField`, `buglistFormats.ts`, `errors.ts`, `usersAdmin.ts`, `emailPreferenceRepository.ts`, `buglistLongFormat.ts`, `parse.ts`, `rpc/jsonrpc.ts`, `buglistPreferencesRepository.ts`, `flagTypeAdmin.test-int.ts`, `directoryAccount.ts`, `userPreferenceRepository.ts`, `depTree.test-int.ts`, `requireAdmin`, `customFieldRepository.ts`?**
  _High betweenness centrality (0.032) - this node is a cross-community bridge._
- **Should `rpc/xmlrpc.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.10953058321479374 - nodes in this community are weakly interconnected._
- **Why does `errorMessage()` connect `actions.ts` to `firstParam`, `bugs/page.tsx`, `reports/page.tsx`, `api.ts`, `bugs/[id]/page.tsx`, `specific/page.tsx`, `email/page.tsx`, `recorder.ts`, `tree/page.tsx`, `next`?**
  _High betweenness centrality (0.022) - this node is a cross-community bridge._
- **Should `bugRepository.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.047086247086247084 - nodes in this community are weakly interconnected._