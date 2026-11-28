# Graph Report - typezilla  (2026-11-28)

## Corpus Check
- 861 files · ~569,562 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 12 file(s) not represented in the graph (top: (none) 6, .example 2, .toml 1)

## Summary
- 4831 nodes · 14441 edges · 186 communities (169 shown, 17 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 315 edges (avg confidence: 0.9)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `1fc1e88d`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- compat.ts
- rpc/xmlrpc.ts
- bugRepository.ts
- import/cli.ts
- ref_vitest
- writers/customFields.ts
- seeAlsoRepository.ts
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
- setSystemParameter
- createTaxonomy
- ReportBuilder
- exports
- paramAuth.ts
- repairs.ts
- getSystemParameterValues
- rest.ts
- createUser
- importWriters.ts
- whineRepository.ts
- whineParity.test-int.ts
- ldap.ts
- attachmentBase.ts
- src/index.ts
- mysqlReader.ts
- mysql
- xmlReader.ts
- m5.ts
- importRun.ts
- attachmentTools.ts
- server/package.json
- mfaRepository.ts
- 2026-11-20 — M0 Wave 1
- ValidationError
- ldapClient.ts
- t
- seriesRepository.ts
- writers/taxonomy.ts
- timeTrackingRepository.ts
- api.ts
- routes/auth.ts
- extensions/registry.ts
- seeAlso/index.ts
- services.test-int.ts
- activity.test.ts
- standardReportRepository.ts
- bz52.web
- Typezilla Rebuild Plan
- transform/groups.ts
- next
- bugs.ts
- recorder.ts
- ldapClient.test.ts
- attachmentTools.ts
- schemas/customFields.ts
- shadowDb.ts
- requestQueueRepository.ts
- requireAdmin
- Bugzilla 5.2 Parameter Inventory (Reference Only)
- recordActivity
- schemas/auth.ts
- attachmentRepository.ts
- profile/page.tsx
- package.json
- bugmail.ts
- collectstats.ts
- cadence.ts
- steps
- checker.ts
- mailQueueRetention.test-int.ts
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
- workflowRepository.ts
- next
- M6 Search and Bug Lists Brief
- buglistPreferencesRepository.ts
- resolveRecipients
- m4ImportWriters.test-int.ts
- writers/m4.ts
- Bugzilla 5.2 WebService Method Inventory (M0 task 1c)
- pv3 M4 — search, lists, reports, charts, requests, user pages
- depTree.test-int.ts
- scheduler.ts
- M2 Importer Implementation Brief
- fidelity.test-int.ts
- UnauthorizedError
- bugmailDigest.test.ts
- bugTokens.ts
- bugs/page.tsx
- userPreferenceRepository.ts
- bugmailTimeRedaction.test.ts
- buglistLongFormat.ts
- bugmailVisibility.test.ts
- reports/page.tsx
- compilerOptions
- voteSearch.test-int.ts
- M9 Implementation Brief — Web UI
- booleanChart.ts
- server.ts
- helpers/db.ts
- impersonation.test.ts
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
- ref_node_url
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
- migration22-custom-fields.test-int.ts
- M0-M1 Implementation Plan
- install.sh
- importMapMigration.test-int.ts
- allowBuilds
- migration27-user-role-stop.test-int.ts
- API contract harness (Bugzilla 5.2 parity)
- 2. Cross-cutting shape deltas (the expensive ones)
- Typezilla Parallel Plan — Full Bugzilla 5.2 Parity (pv3)
- booleanChart.properties.test.ts
- whines.ts
- bugmailParityAlternatives.test.ts
- bugs/[id]/page.tsx
- enabled.test.ts
- Importer fidelity harness (M0 task 3)
- mfaPersistence.test-int.ts
- Bugzilla 5.2 Parity Matrix — Index
- pv2-018 Task 8 — Extension / REST compatibility recon
- chartData.test.ts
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
- booleanChartSchema
- permissions/index.ts
- search/report.ts
- recoveryCounter.test-int.ts
- migration20-parity-fields.test-int.ts
- M2 — Admin configuration
- migration31-auth-provider.test-int.ts
- watchUserRepository.ts
- tabularReport.test.ts
- mail.test.ts

## God Nodes (most connected - your core abstractions)
1. `createUser()` - 246 edges
2. `prisma` - 244 edges
3. `createTaxonomy()` - 207 edges
4. `insertBug()` - 182 edges
5. `ValidationError` - 181 edges
6. `createGroupRow()` - 150 edges
7. `NotFoundError` - 147 edges
8. `buildApp()` - 140 edges
9. `addToGroup()` - 127 edges
10. `createApiKeyFor()` - 112 edges

## Surprising Connections (you probably didn't know these)
- `Recon already done (paste into task prompts where noted)` --references--> `Session`  [INFERRED]
  docs/plans/pv2-018-parallel-plan.md → apps/server/src/auth/paramAuth.ts
- `Remaining review follow-ups` --references--> `BugChildTable`  [INFERRED]
  docs/plans/pv3-019-execution.md → apps/server/src/sanity/queries.ts
- `Remaining review follow-ups` --references--> `BugIdColumn`  [INFERRED]
  docs/plans/pv3-019-execution.md → apps/server/src/sanity/queries.ts
- `3. Bug routes and response shapes` --references--> `fromBugzillaBugInput()`  [INFERRED]
  docs/plans/pv2-018-task23-compat.md → apps/server/src/routes/compatAdapters.ts
- `Playwright e2e tests (`apps/web/e2e/`)` --references--> `runSeed()`  [INFERRED]
  docs/plans/v1-010-m9-brief.md → apps/server/src/db/seed.ts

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

## Communities (186 total, 17 thin omitted)

### Community 0 - "compat.ts"
Cohesion: 0.06
Nodes (91): getAttachment(), getBug(), keywordNames(), withCustomFields(), withKeywords(), withMyVote(), listApplicableCustomFields(), listCustomFields() (+83 more)

### Community 1 - "rpc/xmlrpc.ts"
Cohesion: 0.10
Nodes (34): logout(), body(), xmlrpcRoutes(), ANONYMOUS, bugAddComment(), bugCreate(), BUGZILLA_VERSION, bugzillaTime() (+26 more)

### Community 2 - "bugRepository.ts"
Cohesion: 0.04
Nodes (88): ForbiddenError, InvalidReferenceError, runBugAfterUpdateHooks(), showsDebug(), isInsider(), loadBugExport(), applyBugUpdate(), applyCreateParams() (+80 more)

### Community 3 - "import/cli.ts"
Cohesion: 0.07
Nodes (26): CliDeps, errorText(), issueLines(), Out, printReport(), runCli(), Source, ImportOptions (+18 more)

### Community 4 - "ref_vitest"
Cohesion: 0.04
Nodes (48): buildApp(), firstHeader(), loggerConfig(), normalize(), resolveClientIp(), INFRA_PARAMS, loadInfraParams(), perRequest (+40 more)

### Community 5 - "writers/customFields.ts"
Cohesion: 0.09
Nodes (26): CustomFieldType, inferType(), isBoolean(), isDate(), mapFieldType(), MappedFieldType, MergedOption, mergeOptions() (+18 more)

### Community 6 - "seeAlsoRepository.ts"
Cohesion: 0.30
Nodes (19): addSeeAlsoUrl(), applyCreateSeeAlso(), assertCanEditAll(), BugLock, canEditLocalBug(), isAppError(), listInTx(), listSeeAlso() (+11 more)

### Community 7 - "firstParam"
Cohesion: 0.06
Nodes (83): ActivatePage(), Classification, ClassificationsPage(), CustomFieldsPage(), Named, FlagTypesPage(), Keyword, KeywordsPage() (+75 more)

### Community 8 - "actions.ts"
Cohesion: 0.09
Nodes (69): GET(), addCcAction(), addCommentAction(), addComponentWatchAction(), addDependencyAction(), addSeeAlsoAction(), adminCrud(), adoptSessionCookie() (+61 more)

### Community 9 - "ref_vitest"
Cohesion: 0.03
Nodes (68): adapter, primary, prisma, clearSentMails(), getSentMails(), MailTransport, sentMails, addComponentWatch() (+60 more)

### Community 10 - "NotFoundError"
Cohesion: 0.10
Nodes (41): ConflictError, createClassification(), deleteClassification(), listClassifications(), updateClassification(), assertComponent(), assertProduct(), componentInclude (+33 more)

### Community 11 - "bugExportRepository.ts"
Cohesion: 0.18
Nodes (14): ActivityRow, AttachmentRow, CommentRow, findBug(), exportParams, xmlExportRoutes(), el(), escapeXml() (+6 more)

### Community 12 - "e2e/helpers.ts"
Cohesion: 0.06
Nodes (32): getActivationToken(), ADMIN, API, loginAs(), PASSWORD, USER, bugIds, createdBugs (+24 more)

### Community 13 - "bugUserLastVisitRepository.ts"
Cohesion: 0.27
Nodes (15): assertInvolved(), BUG_SELECT, BugUserLastVisitRow, getLastVisit(), getLastVisits(), insiderEmails(), listLastVisits(), recordLastVisit() (+7 more)

### Community 14 - "xml.ts"
Cohesion: 0.09
Nodes (35): ATTACHMENT_CONTAINERS, ATTACHMENT_SCALARS, AttachmentRow, BUG_CONTAINERS, BUG_SCALARS, BugRow, buildTree(), CcRow (+27 more)

### Community 15 - "process.ts"
Cohesion: 0.10
Nodes (22): applyCcs(), bugIdFromField(), CommittedEmailIn, EmailActor, EmailInResult, KNOWN_FIELDS, parsePrivateFlag(), processEmailMessage() (+14 more)

### Community 16 - "tabularReport.ts"
Cohesion: 0.13
Nodes (27): parseChart(), tabularQuery, tabularReportRoutes(), RFC-4180, aggregateRows(), chartHeight(), crc32(), CRC_TABLE (+19 more)

### Community 17 - "setSystemParameter"
Cohesion: 0.07
Nodes (24): setSystemParameter(), adminGroup(), editbugsGroup(), file(), makeAuthorAndBug(), makeBug(), setup(), configureBase() (+16 more)

### Community 18 - "createTaxonomy"
Cohesion: 0.03
Nodes (106): createAttachment(), addToGroup(), createGroupRow(), createTaxonomy(), createVersion(), insertBug(), setControl(), makeBugs() (+98 more)

### Community 19 - "ReportBuilder"
Cohesion: 0.06
Nodes (29): EntityCounts, ImportReport, ImportWarning, ReportBuilder, AttachmentRow, mapAttachment(), AttachmentInput, writeAttachment() (+21 more)

### Community 20 - "exports"
Cohesion: 0.06
Nodes (31): dependencies, zod@^4.6.7, devDependencies, fast-check@^4.10.2, @types/node@^26.6.6, typescript@^5.9.3, exports, ./charts/tabularReport (+23 more)

### Community 21 - "paramAuth.ts"
Cohesion: 0.09
Nodes (24): AuthProvider, fastify, FastifyInstance, getAuthProvider(), ldapEnvConfig(), parseRoleMap(), LDAP_PARAMS, ldapOverrides() (+16 more)

### Community 22 - "repairs.ts"
Cohesion: 0.20
Nodes (13): BUG_CHILD_TABLES, BugChildTable, BugIdColumn, deleteOrphanedRows(), everconfirmedMismatchWhere(), findMissingGroupControls(), MissingControl, nonTerminalStatuses() (+5 more)

### Community 23 - "getSystemParameterValues"
Cohesion: 0.10
Nodes (30): applyRegistrationPolicy(), Complexity, COMPLEXITY_RULES, configuredComplexity(), loginPasswordNeedsChange(), parseRegexpParam(), headerName(), headerValue() (+22 more)

### Community 24 - "rest.ts"
Cohesion: 0.04
Nodes (63): cloneCustomFieldValues(), customFieldValue(), customFieldValues(), withSeeAlso(), listComponentWatches(), removeComponentWatch(), getPreferences(), listFieldValues() (+55 more)

### Community 25 - "createUser"
Cohesion: 0.03
Nodes (50): FIXTURES_DIR, grantAdmin(), SeedContext, SEEDS, seedUser(), createApiKeyFor(), createUser(), authed() (+42 more)

### Community 26 - "importWriters.ts"
Cohesion: 0.12
Nodes (29): bugBatch(), Ctx, fetchFixtureBlob(), FIXTURE_BLOBS, importAttachments(), importBugs(), importTaxonomy(), importThroughBugs() (+21 more)

### Community 27 - "whineRepository.ts"
Cohesion: 0.19
Nodes (18): getSetting(), getSettingValue(), listSettings(), SELECT, setSettingDefault(), present(), searchUsers(), SELECT (+10 more)

### Community 28 - "whineParity.test-int.ts"
Cohesion: 0.03
Nodes (42): createSavedSearch(), assignBugToGroup(), createBugGroupRow(), restrictedPairFixture(), seedDueWhineOn(), authed(), cleanupProductIds, authHeaders() (+34 more)

### Community 29 - "ldap.ts"
Cohesion: 0.12
Nodes (19): filterAttributes(), LdapFilter, matchesFilter(), parseLdapFilter(), parseOne(), unescapeValue(), values(), attribute() (+11 more)

### Community 30 - "attachmentBase.ts"
Cohesion: 0.22
Nodes (13): AttachmentBaseConfig, AttachmentBaseRequest, buildAppBaseRedirect(), buildAttachmentBaseRedirect(), DEFAULT_PORTS, isAttachmentBaseHost(), sameHost(), splitHost() (+5 more)

### Community 31 - "src/index.ts"
Cohesion: 0.08
Nodes (20): VERSION, createAttachmentSchema, EditCommentInput, editCommentSchema, ListCommentsQuery, listCommentsQuerySchema, MAX_PAGE_SIZE, Pagination (+12 more)

### Community 32 - "mysqlReader.ts"
Cohesion: 0.11
Nodes (15): SourceCharset, isCfName(), OPTIONAL_SOURCE_COLUMNS, OPTIONAL_SOURCE_TABLES, SELECT_ALTERNATES, SOURCE_COLUMNS, SOURCE_KEYS, MysqlSourceReader (+7 more)

### Community 33 - "mysql"
Cohesion: 0.05
Nodes (37): context, dockerfile, mailpit, mysql, DATABASE_URL, HOST, MYSQL_DATABASE, MYSQL_PASSWORD (+29 more)

### Community 34 - "xmlReader.ts"
Cohesion: 0.14
Nodes (5): defaultSource(), XmlSourceReader, DEFAULT_KEYWORD_IDS, DependencyRow, ParsedBug

### Community 35 - "m5.ts"
Cohesion: 0.10
Nodes (19): ComponentWatchRow, EmailSettingRow, M5Rows, NamedqueryGroupMapRow, RUN_DAY_TO_ISO, runDayCadence(), runTimeHour(), UserGroupRow (+11 more)

### Community 36 - "importRun.ts"
Cohesion: 0.09
Nodes (28): failingSource(), fakeSource(), FakeSourceOptions, fullColumns(), Row, SchemaColumn, FROZEN, importOptions() (+20 more)

### Community 37 - "attachmentTools.ts"
Cohesion: 0.09
Nodes (25): byteLength(), diffPostImages(), displayPath(), escapeHtml(), fileKey(), FileState, hunkHeader(), InterdiffOptions (+17 more)

### Community 38 - "server/package.json"
Cohesion: 0.05
Nodes (51): dependencies, bcrypt@^6.0.0, fastify@^5.12.7, @fastify/cookie@^11.1.3, @fastify/multipart@^10.1.5, @fastify/rate-limit@^11.2.1, @fastify/swagger@^9.9.2, @fastify/swagger-ui@^6.1.2 (+43 more)

### Community 39 - "mfaRepository.ts"
Cohesion: 0.12
Nodes (35): base32Decode(), base32Encode(), generateTotpSecret(), otpauthUrl(), totpAt(), RFC-6238, verifyTotp(), verifyTotpStep() (+27 more)

### Community 40 - "2026-11-20 — M0 Wave 1"
Cohesion: 0.10
Nodes (20): 2026-11-20 — M0 Wave 1, M1 execution and first gate, M2 implementation and working gate, M3 hardening wave and milestone gate (2026-11-25), M3 task 53 + 52 — schema slice and importer M3 (2026-11-22), Next work, Next work, pv3 execution log (+12 more)

### Community 41 - "ValidationError"
Cohesion: 0.06
Nodes (43): BUGZILLA_REST_DOC, BugzillaWsError, MidairCollisionError, WorkflowError, errorEnvelope(), HttpError, registerErrorEnvelope(), toStatus() (+35 more)

### Community 42 - "ldapClient.ts"
Cohesion: 0.15
Nodes (19): bind(), boundConnections, cacheKey(), Connection, encodeLength(), enumerated(), integer(), ldapMessage() (+11 more)

### Community 43 - "t"
Cohesion: 0.05
Nodes (48): CustomFieldInputs(), EDITABLE_RESOLUTIONS, EditBug, EditForm(), EditProductOption, BugTimes, TimeTrackingFields(), TreeControls() (+40 more)

### Community 44 - "seriesRepository.ts"
Cohesion: 0.18
Nodes (27): canViewSeries(), categoryGroupRestrictions(), chartData(), createSeries(), deleteSeries(), getSeries(), isAdmin(), isSubscribed() (+19 more)

### Community 45 - "writers/taxonomy.ts"
Cohesion: 0.10
Nodes (27): FlagRow, FlagTargetRow, FlagTypeRow, mapFlag(), mapFlagType(), mapControlValue(), diffVisibility(), GroupControlRow (+19 more)

### Community 46 - "timeTrackingRepository.ts"
Cohesion: 0.06
Nodes (53): BugListQuery, compileBugWhere(), historyMatchingIds(), listBugs(), ListBugsOptions, orderByInput(), quickSearchGroups(), rawSqlLeaves() (+45 more)

### Community 47 - "api.ts"
Cohesion: 0.12
Nodes (13): GET(), GET(), FORMATS, GET(), FORMATS, GET(), POST(), POST() (+5 more)

### Community 48 - "routes/auth.ts"
Cohesion: 0.10
Nodes (35): sessionCookieSettings(), activateUser(), AUTH_PROVIDER_LOCAL, bcryptRounds(), confirmEmailChange(), createApiKey(), forgotPassword(), getDummyHash() (+27 more)

### Community 49 - "extensions/registry.ts"
Cohesion: 0.10
Nodes (17): bugAfterUpdate, BugAfterUpdateContext, bugBeforeUpdate, BugBeforeUpdateContext, HookHandler, hooks, HookUnregister, HookVetoError (+9 more)

### Community 50 - "seeAlso/index.ts"
Cohesion: 0.26
Nodes (12): classifyTracker(), invalid(), isSeeAlsoUrl(), NormalizedSeeAlsoUrl, normalizeSeeAlsoUrl(), positiveInt(), seeAlsoMutationBodySchema, seeAlsoReplacementSchema (+4 more)

### Community 51 - "services.test-int.ts"
Cohesion: 0.08
Nodes (9): resolveWorkerId(), Auth, authed(), ENV_VARS, makeBug(), makeMailedBug(), PARAMS, radiusAccept() (+1 more)

### Community 52 - "activity.test.ts"
Cohesion: 0.08
Nodes (19): ACTIVITY_FIELD_NAMES, MappedSeeAlso, SeeAlsoRow, KNOWN_RESOLUTIONS, KNOWN_STATUSES, mapResolution(), mapStatus(), STATUS_MAP (+11 more)

### Community 53 - "standardReportRepository.ts"
Cohesion: 0.13
Nodes (19): OPEN_DATASETS, RESOLVED_DATASETS, DuplicateReport, duplicateReport(), DuplicateReportQuery, DuplicateRow, DuplicateSort, EXCEPT_RESOLUTIONS (+11 more)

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
Cohesion: 0.06
Nodes (33): ActivityLookups, ActivityRow, EMAIL_FIELDS, mapActivity(), BugLookups, BugRow, mapBug(), mapBugTime() (+25 more)

### Community 59 - "recorder.ts"
Cohesion: 0.06
Nodes (28): FIXTURES_DIR, JsonRpcCase, SeedContext, SEEDS, seedUser(), withLoginToken(), ContractCase, ContractFixture (+20 more)

### Community 60 - "ldapClient.test.ts"
Cohesion: 0.33
Nodes (12): encodeLength(), enumerated(), ldapMessage(), ldapResult(), octetString(), parseChildren(), parseTlv(), SearchEvent (+4 more)

### Community 61 - "attachmentTools.ts"
Cohesion: 0.29
Nodes (11): CodedHttpError, resolveUser(), attachmentMeta(), attachmentToolsRoutes(), authorizeContentViewer(), baseConfig(), decodeUtf8(), flagOff() (+3 more)

### Community 62 - "schemas/customFields.ts"
Cohesion: 0.08
Nodes (24): buildCustomFieldsSchema(), CUSTOM_FIELD_TYPES, CustomFieldInput, customFieldNameSchema, CustomFieldOptionInput, customFieldOptionInputSchema, CustomFieldType, customFieldTypeSchema (+16 more)

### Community 63 - "shadowDb.ts"
Cohesion: 0.23
Nodes (9): registerInfraEffects(), clients, closeShadowClients(), runWithShadow(), SHADOW_MODELS, shadowClientFor(), ShadowConfig, storage (+1 more)

### Community 64 - "requestQueueRepository.ts"
Cohesion: 0.19
Nodes (13): Viewer, GROUP_KEYS, groupKey(), isRequestGroup(), isRequestStatus(), listRequests(), RequestGroup, RequestQueue (+5 more)

### Community 65 - "requireAdmin"
Cohesion: 0.18
Nodes (19): addMember(), assertNoInheritanceCycle(), createGroup(), grantMembership(), removeMember(), requireBless(), setGroupMfaRequirement(), setGroupVisibility() (+11 more)

### Community 66 - "Bugzilla 5.2 Parameter Inventory (Reference Only)"
Cohesion: 0.11
Nodes (19): Bugzilla 5.2 Parameter Inventory (Reference Only), Counts, Panel: Admin (`Bugzilla/Config/Admin.pm`, sortkey 200) — 4 parameters, Panel: Advanced (`Bugzilla/Config/Advanced.pm`, sortkey 1700) — 4 parameters, Panel: Attachment (`Bugzilla/Config/Attachment.pm`, sortkey 400) — 5 parameters, Panel: Auth (`Bugzilla/Config/Auth.pm`, sortkey 300) — 14 parameters, Panel: BugChange (`Bugzilla/Config/BugChange.pm`, sortkey 500) — 7 parameters, Panel: BugFields (`Bugzilla/Config/BugFields.pm`, sortkey 600) — 10 parameters (+11 more)

### Community 67 - "recordActivity"
Cohesion: 0.12
Nodes (24): ActorContext, currentActor(), currentRequestId(), runWithActor(), storage, activityEntry(), activityValue(), recordActivity() (+16 more)

### Community 68 - "schemas/auth.ts"
Cohesion: 0.17
Nodes (13): activateSchema, createApiKeySchema, emailChangeSchema, forgotPasswordSchema, LoginInput, loginSchema, passwordPolicy(), RegisterInput (+5 more)

### Community 69 - "attachmentRepository.ts"
Cohesion: 0.19
Nodes (19): NotFoundError, assertAttachmentVisible(), authorizeAttachmentEdit(), deleteAttachment(), FIELD_NAMES, isAdminMember(), markObsolete(), setObsolete() (+11 more)

### Community 70 - "profile/page.tsx"
Cohesion: 0.22
Nodes (9): ImpersonationBanner(), metadata, RootLayout(), ProfilePage(), SETTING_LABEL_KEYS, UserPreference, logoutAction(), CurrentUser (+1 more)

### Community 71 - "package.json"
Cohesion: 0.12
Nodes (17): devDependencies, typescript@^5.9.3, vitest@^5.0.5, typescript, vitest, name, packageManager, private (+9 more)

### Community 72 - "bugmail.ts"
Cohesion: 0.06
Nodes (37): runMailBeforeSendHooks(), BugChange, claimableDigest(), determineEvents(), DigestEntry, digestSchedulerEnabled(), escapeHtml(), EventType (+29 more)

### Community 73 - "collectstats.ts"
Cohesion: 0.26
Nodes (8): CollectResult, collectStats(), isRealCalendarDate(), lockName(), OLD_DATASETS, runCollection(), SeriesError, getDatabaseUrl()

### Community 74 - "cadence.ts"
Cohesion: 0.27
Nodes (7): isDue(), isoDayOfWeek(), nextDueAfter(), slotOn(), WhineScheduleSpec, daily, load()

### Community 75 - "steps"
Cohesion: 0.09
Nodes (28): runs-on, steps, jobs, e2e, security, test, name, on (+20 more)

### Community 76 - "checker.ts"
Cohesion: 0.26
Nodes (10): createEnvTransport(), getTransport(), ascending(), bugIdsWhere(), runSanityChecks(), SanityProblem, findOrphanedRows(), sendScheduledSanityCheckMail() (+2 more)

### Community 77 - "mailQueueRetention.test-int.ts"
Cohesion: 0.27
Nodes (11): cutoffFor(), parseRetentionDays(), pruneMailQueue(), prunePendingDigestEntries(), pruneWhineNagState(), retentionEnabled(), runRetention(), startRetentionScheduler() (+3 more)

### Community 78 - "run.ts"
Cohesion: 0.10
Nodes (31): PreflightError, DRY_RUN_TABLES, ImportStageError, runImport(), mapCommentTags(), mapFlagTarget(), mapGroupInheritance(), planParameters() (+23 more)

### Community 79 - "buglistFormats.ts"
Cohesion: 0.08
Nodes (37): baseUrlFor(), buglistFormatRoutes(), contentType(), Format, formatQuery, FORMATS, parseChart(), REQUIRED_COLUMNS (+29 more)

### Community 80 - "errors.ts"
Cohesion: 0.09
Nodes (33): fastify, FastifyRequest, requireAuth(), listSystemParameters(), listUsersForPicker(), HIDDEN, myBugsRoutes(), esc() (+25 more)

### Community 81 - "Typezilla Status"
Cohesion: 0.17
Nodes (11): M1 Parity Fields and Audit Completeness, M2 Bugzilla 5 Importer, M4 Reports and Whining, M5 Voting, Post-v1 Implementation Plan, M4 Outcome Notes, M4 Reports and Whining Brief, M5 Review Follow-ups (+3 more)

### Community 82 - "mfaLockEnforcement.test-int.ts"
Cohesion: 0.26
Nodes (10): base32Decode(), codeFor(), enrollAndActivate(), lockOutViaWrongTotp(), passwordLoginForMfa(), post(), STEP, T0 (+2 more)

### Community 83 - "emailPreferenceRepository.ts"
Cohesion: 0.14
Nodes (20): assertMatrixCellKey(), getMatrixPreference(), getPreferencesForUsers(), isGlobalEvent(), isMatrixEvent(), legacyEventName(), MATRIX_CELLS, matrixCellKey() (+12 more)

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
Cohesion: 0.18
Nodes (13): jsonrpcRoutes(), asParam(), Handler, handlers, idList(), JsonRpcError, JsonRpcRequest, JsonRpcResponse (+5 more)

### Community 88 - "workflowRepository.ts"
Cohesion: 0.08
Nodes (31): assertNoStrandedBugs(), getWorkflowDefinition(), pairKey(), saveWorkflowDefinition(), WorkflowDb, Corrections made during orchestrator verification, Delegation outcomes, DEFAULT_WORKFLOW (+23 more)

### Community 89 - "next"
Cohesion: 0.08
Nodes (17): config, AttachmentPage(), SiblingPatch, ToolAttachment, ToolsResponse, DELIVERY_LABEL_KEYS, DELIVERY_SETTINGS, eventLabel() (+9 more)

### Community 90 - "M6 Search and Bug Lists Brief"
Cohesion: 0.15
Nodes (9): Whine Scheduler, Boolean Chart Query Builder, CSV Export Function, Quicksearch Parser, Saved Searches, M6 Search and Bug Lists Brief, CSV Export, Grouped-Count Reports (+1 more)

### Community 91 - "buglistPreferencesRepository.ts"
Cohesion: 0.18
Nodes (12): BuglistPreferences, BuglistPreferencesPatch, BuglistSortKey, decodeColumns(), decodeSort(), getBuglistPreferences(), updateBuglistPreferences(), buglistPreferencesRoutes() (+4 more)

### Community 92 - "resolveRecipients"
Cohesion: 0.12
Nodes (11): ComponentWatcher, RecipientOptions, resolveRecipients(), sendMail, state, bug, recipientsFor(), bug (+3 more)

### Community 93 - "m4ImportWriters.test-int.ts"
Cohesion: 0.09
Nodes (16): FIXTURE_DIR, fixtureDbName(), loadBugzillaFixture(), startMysqlOnceForWorker(), fixtureSql(), runFixtureImport(), BRIEF_TABLES, Fixture (+8 more)

### Community 94 - "writers/m4.ts"
Cohesion: 0.14
Nodes (24): asUtcDate(), BugUserLastVisitRow, CategoryGroupMapRow, NamedqueryFooterLinkRow, NamedqueryGroupMapRow, ProfileSettingRow, SeriesDataRow, seriesDate() (+16 more)

### Community 95 - "Bugzilla 5.2 WebService Method Inventory (M0 task 1c)"
Cohesion: 0.15
Nodes (13): Bugzilla 5.2 WebService Method Inventory (M0 task 1c), Bugzilla::WebService::Bug, Bugzilla::WebService::BugUserLastVisit, Bugzilla::WebService::Bugzilla, Bugzilla::WebService::Classification, Bugzilla::WebService::Component, Bugzilla::WebService::FlagType, Bugzilla::WebService::Group (+5 more)

### Community 96 - "pv3 M4 — search, lists, reports, charts, requests, user pages"
Cohesion: 0.12
Nodes (15): Checklist, M4 gate — PASS (2026-11-27), Progress log, pv3 M4 — search, lists, reports, charts, requests, user pages, Scope and reference, Slice order, Wave 1 — request queue (2026-11-25), Wave 2 — most-frequently-reported (2026-11-25) (+7 more)

### Community 97 - "depTree.test-int.ts"
Cohesion: 0.07
Nodes (22): FeatureRouteModule, featureRoutes(), loadFeatureRouteModules(), CLIENTS_DIR, execFileAsync, runCli(), runPython(), seedBug() (+14 more)

### Community 99 - "M2 Importer Implementation Brief"
Cohesion: 0.18
Nodes (9): Bugzilla 5 Test Fixture, Golden Import Snapshot, ImportMap Id Mapping, Import Report, M2 Importer Implementation Brief, M2 Outcome Notes, Import Preflight Checks, Source Charset Modes (+1 more)

### Community 100 - "fidelity.test-int.ts"
Cohesion: 0.29
Nodes (4): SQL_PATH, statusMappings, targetRows(), targetTables()

### Community 101 - "UnauthorizedError"
Cohesion: 0.16
Nodes (17): INVALID_CREDENTIALS, isLocalAccount(), signInDirectoryAccount(), authenticateRadius(), loginInput, RadiusConfig, attribute(), hidePassword() (+9 more)

### Community 102 - "bugmailDigest.test.ts"
Cohesion: 0.22
Nodes (4): digestApi, getUserPreferenceMock, sendMail, state

### Community 103 - "bugTokens.ts"
Cohesion: 0.16
Nodes (22): assertTokenSecretConfigured(), canonicalIds(), decode(), encode(), expiresAt(), issueMassToken(), issueUpdateToken(), resolveTokenSecret() (+14 more)

### Community 104 - "bugs/page.tsx"
Cohesion: 0.17
Nodes (13): BugRow, MassChangeTable(), PRIORITIES, BugListPage(), BuglistPreferences, columnsParam(), resolveColumns(), resolveSort() (+5 more)

### Community 105 - "userPreferenceRepository.ts"
Cohesion: 0.12
Nodes (31): BUG_SELECT, listPersonalBugs(), listPersonalRequests(), listPersonalVotes(), Paged, PersonalBugRole, PersonalBugRow, PersonalRequestRole (+23 more)

### Community 107 - "buglistLongFormat.ts"
Cohesion: 0.22
Nodes (12): listAttachments(), listAllBugs(), buglistLongFormatRoutes(), longFormatQuery, parseLongFormatChart(), buglistTimeSummaryRoutes(), parseTimeSummaryChart(), timeSummaryQuery (+4 more)

### Community 109 - "reports/page.tsx"
Cohesion: 0.13
Nodes (16): GROUP_BY_FIELDS, Report, ReportGroup, ReportsPage(), SavedSearch, TabularPage, TabularTable, TimeReport (+8 more)

### Community 110 - "compilerOptions"
Cohesion: 0.18
Nodes (10): compilerOptions, allowJs, incremental, jsx, moduleResolution, plugins, exclude, extends (+2 more)

### Community 111 - "voteSearch.test-int.ts"
Cohesion: 0.36
Nodes (5): authed(), marker(), setup(), setVotes(), votesSum()

### Community 112 - "M9 Implementation Brief — Web UI"
Cohesion: 0.22
Nodes (8): Conventions, Environment variables for apps/web, M9 Implementation Brief — Web UI, New packages in apps/web, Next.js app setup in `apps/web/`, Playwright e2e tests (`apps/web/e2e/`), Playwright setup notes, Scope

### Community 113 - "booleanChart.ts"
Cohesion: 0.12
Nodes (22): BooleanChartGroup, BugWhere, ChartField, compileCondition(), compileConditionLeaf(), compileCustomCondition(), Condition, conditionSchema (+14 more)

### Community 114 - "server.ts"
Cohesion: 0.21
Nodes (6): StartOptions, startServer(), Running, flushMailQueue, Running, startRetentionScheduler

### Community 115 - "helpers/db.ts"
Cohesion: 0.05
Nodes (46): mysql-memory-server@^1.17.0, bootStandalone(), bootWorkerDb(), defaultDeps, MySQLDB, schemaNameForWorker(), schemaNameFromUrl(), scratchDbName() (+38 more)

### Community 116 - "impersonation.test.ts"
Cohesion: 0.25
Nodes (6): ADMIN, adminSession, db, impersonationSession, inject(), TARGET

### Community 117 - "nav/registry.ts"
Cohesion: 0.36
Nodes (6): navItems, loadNavItems(), NavItemModule, navItemsFor(), NavAudience, NavItem

### Community 118 - "M1–M8 task index (from `docs/plans/pv3-019-parallel-plan.md`)"
Cohesion: 0.20
Nodes (10): M0 — Specification and harnesses (tasks 1–7), M1–M8 task index (from `docs/plans/pv3-019-parallel-plan.md`), M1 — Security and data model (tasks 8–21), M2 — Admin configuration (tasks 22–44), M3 — Bug features (tasks 45–63), M4 — Search, lists and reports (tasks 64–82), M5 — Mail (tasks 83–94), M6 — API contracts (tasks 95–107) (+2 more)

### Community 119 - "pv2-018 Task 23 — Bugzilla REST v1 compatibility layer"
Cohesion: 0.25
Nodes (7): 1. Auth (Bugzilla credential forms), 2. login / logout / valid_login, 3. Bug routes and response shapes, 4. cc / votes adapters, product / user / field, 5. Intentional deviations (documented, not chased), 6. Test/verification record, pv2-018 Task 23 — Bugzilla REST v1 compatibility layer

### Community 120 - "ValidationError"
Cohesion: 0.07
Nodes (45): ValidationError, assertAttachmentSize(), listActivity(), addCustomFieldOption(), afterValue(), assertField(), assertProductsExist(), assertVisibilityControl() (+37 more)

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
Cohesion: 0.09
Nodes (20): writeParameters(), invalidateParameterCache(), loadParamsTransform(), loadParamsWriter(), loadValuesTransform(), loadValuesWriter(), statusRows, MULTI_CHOICES (+12 more)

### Community 125 - "Typezilla"
Cohesion: 0.22
Nodes (3): Bugzilla 5 Importer, Custom Fields, Typezilla

### Community 126 - "massChange.ts"
Cohesion: 0.12
Nodes (8): alias, CreateBugInput, createBugSchema, isoDate, timeInputSchema, validPayload, base, validBug

### Community 127 - "ref_node_url"
Cohesion: 0.09
Nodes (14): readme, FIXTURE_README, README, findForbiddenImports(), IMPORT_DIR, specifiers(), tsFiles(), WORKFLOW_VALIDATORS (+6 more)

### Community 128 - "bugmailParityPreferences.test.ts"
Cohesion: 0.18
Nodes (7): events, EVT, getPreferencesForUsers, REL, roles, sendMail, state

### Community 129 - "seeAlsoUpdate.test-int.ts"
Cohesion: 0.07
Nodes (25): TestUser, changeEmail(), failLogins(), login(), loginAsAdmin(), mailTo(), post(), T0 (+17 more)

### Community 130 - "importPrerequisites.test-int.ts"
Cohesion: 0.18
Nodes (9): CORE_GROUPS, ensureCoreGroups(), runSeed(), SEED_PASSWORD, USER_PREFERENCE_CATALOG, startMysqlOnce(), CORE, API_PORT (+1 more)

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
Cohesion: 0.26
Nodes (10): CacheConfig, cacheGet(), cacheKey(), cacheSet(), exchange(), pickServer(), InfraParams, fetchText() (+2 more)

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
Cohesion: 0.15
Nodes (22): addFlagExclusion(), addFlagInclusion(), addTarget(), assertApplies(), ccAddresses(), clearFlag(), FlagTypePatch, isMemberOf() (+14 more)

### Community 141 - "migration22-custom-fields.test-int.ts"
Cohesion: 0.47
Nodes (5): dirs(), migrateAll(), migrateThrough(), MIGRATIONS_DIR, SCRATCH_DB

### Community 142 - "M0-M1 Implementation Plan"
Cohesion: 0.29
Nodes (5): M0-M1 Implementation Brief, mysql-memory-server Integration Testing, BugActivity Audit Rows, M0-M1 Implementation Plan, truncateAll Per-test Reset

### Community 143 - "install.sh"
Cohesion: 0.52
Nodes (6): die(), info(), prompt(), install.sh script, success(), warn()

### Community 144 - "importMapMigration.test-int.ts"
Cohesion: 0.50
Nodes (4): dirs(), migrateAll(), MIGRATIONS_DIR, SCRATCH_DB

### Community 145 - "allowBuilds"
Cohesion: 0.29
Nodes (6): allowBuilds, bcrypt, esbuild, prisma, @prisma/engines, packages

### Community 146 - "migration27-user-role-stop.test-int.ts"
Cohesion: 0.50
Nodes (4): dirs(), migrateAll(), MIGRATIONS_DIR, SCRATCH_DB

### Community 147 - "API contract harness (Bugzilla 5.2 parity)"
Cohesion: 0.33
Nodes (5): API contract harness (Bugzilla 5.2 parity), Fixtures, Layout, Recording fixtures from the live 5.2 reference, Running the replay (offline, deterministic)

### Community 148 - "2. Cross-cutting shape deltas (the expensive ones)"
Cohesion: 0.40
Nodes (5): 2.2 List envelope — `{data,total,limit,offset}` vs `{bugs:[...]}`, 2.3 Field naming — camelCase vs Bugzilla snake_case, 2.4 Auth — `ApiKey` header vs Bugzilla token/key params, 2.5 Login — `/rest/login` does not exist, 2. Cross-cutting shape deltas (the expensive ones)

### Community 149 - "Typezilla Parallel Plan — Full Bugzilla 5.2 Parity (pv3)"
Cohesion: 0.05
Nodes (38): M0 — Specification and harnesses, M3 — Bug features, M4 — Search, lists and reports, M5 — Mail, M6 — API contracts, M7 — Importer and XML completeness, M8 — Final checks, Risks and mitigations (+30 more)

### Community 150 - "booleanChart.properties.test.ts"
Cohesion: 0.40
Nodes (4): chart, condition, field, operator

### Community 152 - "bugmailParityAlternatives.test.ts"
Cohesion: 0.29
Nodes (3): getUserPreference, sendMail, state

### Community 153 - "bugs/[id]/page.tsx"
Cohesion: 0.08
Nodes (35): dependencies, next@^16.4.6, react@^19.3.1, react-dom@^19.3.1, Comment(), CommentBody(), CommentData, Activity (+27 more)

### Community 154 - "enabled.test.ts"
Cohesion: 0.50
Nodes (3): ENV_KEYS, load(), saved

### Community 155 - "Importer fidelity harness (M0 task 3)"
Cohesion: 0.40
Nodes (4): Current state: MINIMAL DEV FIXTURE (intentionally red), Importer fidelity harness (M0 task 3), Regenerating the reference dump, Running

### Community 156 - "mfaPersistence.test-int.ts"
Cohesion: 0.08
Nodes (29): base32Decode(), codeFor(), enrollAndActivate(), passwordLoginForMfa(), post(), STEP, T0, totpAt() (+21 more)

### Community 157 - "Bugzilla 5.2 Parity Matrix — Index"
Cohesion: 0.40
Nodes (5): Assessment progress, Bugzilla 5.2 Parity Matrix — Index, Owning milestone/task explanation, Scope definitions, Status of this index

### Community 158 - "pv2-018 Task 8 — Extension / REST compatibility recon"
Cohesion: 0.20
Nodes (9): 1.2 `/rest/*` in `apps/server/src/routes/products.ts`, 1.3 Non-`/rest` in `apps/server/src/routes/auth.ts`, 1. Current HTTP surface (authoritative line numbers), 6. Recommendations (cheap aliases vs intentional deviations), 7. Open questions for the orchestrator / Task 23, 8. Task 23 outcome (implemented), Explicitly out of scope (per the parallel plan), Keep as intentional deviations (document, don't implement) (+1 more)

### Community 159 - "chartData.test.ts"
Cohesion: 0.40
Nodes (3): ChartInput, ChartLogic, Point

### Community 160 - "scheduler.ts"
Cohesion: 0.10
Nodes (29): buildWhineMail(), BuildWhineMailInput, MAIL_ROW_CAP, WhineRow, WhineSection, claimTick(), deliveryRecipients(), MAIL_COLUMNS (+21 more)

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

### Community 176 - "booleanChartSchema"
Cohesion: 0.47
Nodes (5): clausesToConditions(), clauseToConditions(), clauseToGroups(), quickSearchToChart(), resolveOperator()

### Community 178 - "permissions/index.ts"
Cohesion: 0.06
Nodes (31): M1 — Security and data model, Wave 2 (depends on 3, 5, 7), Wave 3 (depends on 8–13), Wave 4 (depends on 14, 15), Wave 5 (depends on 17), Wave 6 (depends on 16–20), BugVisibilityContext, canSeeBug() (+23 more)

### Community 180 - "search/report.ts"
Cohesion: 0.29
Nodes (7): FieldDef, GROUP_BY_FIELDS, GROUPABLE_CUSTOM_TYPES, groupRows(), ReportGroup, validateGroupBy(), defs

### Community 182 - "recoveryCounter.test-int.ts"
Cohesion: 0.24
Nodes (9): base32Decode(), codeFor(), enrollAndActivate(), passwordLoginForMfa(), post(), STEP, T0, totpAt() (+1 more)

### Community 185 - "migration20-parity-fields.test-int.ts"
Cohesion: 0.40
Nodes (4): migrationDirs(), MIGRATIONS_DIR, SCRATCH_DB, seedAtMigration19()

### Community 187 - "M2 — Admin configuration"
Cohesion: 0.29
Nodes (7): M2 — Admin configuration, Wave 10 (depends on 33–39), Wave 11 (depends on 40, 41), Wave 12 (depends on 42, 43), Wave 7 (depends on 21; uses task 6), Wave 8 (depends on 22–29), Wave 9 (depends on 30–32)

### Community 190 - "migration31-auth-provider.test-int.ts"
Cohesion: 0.40
Nodes (5): dirs(), migrateAll(), MIGRATIONS_DIR, SCHEMA_FILE, SCRATCH_DB

### Community 202 - "watchUserRepository.ts"
Cohesion: 0.46
Nodes (5): WatchError, addWatch(), getWatchers(), getWatching(), removeWatch()

## Knowledge Gaps
- **62 isolated node(s):** `RFC-2865`, `../../tsconfig.base.json`, `RFC-6238`, `RFC-6238`, `RFC-822` (+57 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 1787 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **17 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `prisma` connect `ref_vitest` to `compat.ts`, `rpc/xmlrpc.ts`, `importPrerequisites.test-int.ts`, `import/cli.ts`, `ref_vitest`, `bugRepository.ts`, `seeAlsoRepository.ts`, `seeAlsoUpdate.test-int.ts`, `mfaPolicy.test-int.ts`, `NotFoundError`, `bugExportRepository.ts`, `flagRepository.ts`, `bugUserLastVisitRepository.ts`, `process.ts`, `setSystemParameter`, `createTaxonomy`, `ReportBuilder`, `repairs.ts`, `getSystemParameterValues`, `rest.ts`, `createUser`, `importWriters.ts`, `whineRepository.ts`, `mfaPersistence.test-int.ts`, `whineParity.test-int.ts`, `ldap.ts`, `scheduler.ts`, `importRun.ts`, `mfaRepository.ts`, `ValidationError`, `ldapClient.ts`, `seriesRepository.ts`, `timeTrackingRepository.ts`, `routes/auth.ts`, `extensions/registry.ts`, `services.test-int.ts`, `standardReportRepository.ts`, `recoveryCounter.test-int.ts`, `migration20-parity-fields.test-int.ts`, `recorder.ts`, `requestQueueRepository.ts`, `requireAdmin`, `recordActivity`, `attachmentRepository.ts`, `bugmail.ts`, `collectstats.ts`, `watchUserRepository.ts`, `checker.ts`, `mailQueueRetention.test-int.ts`, `run.ts`, `buglistFormats.ts`, `errors.ts`, `mfaLockEnforcement.test-int.ts`, `emailPreferenceRepository.ts`, `parse.ts`, `workflowRepository.ts`, `buglistPreferencesRepository.ts`, `m4ImportWriters.test-int.ts`, `depTree.test-int.ts`, `fidelity.test-int.ts`, `UnauthorizedError`, `userPreferenceRepository.ts`, `buglistLongFormat.ts`, `voteSearch.test-int.ts`, `helpers/db.ts`, `ValidationError`?**
  _High betweenness centrality (0.085) - this node is a cross-community bridge._
- **Are the 11 inferred relationships involving `insertBug()` (e.g. with `makeBug()` and `makeBug()`) actually correct?**
  _`insertBug()` has 11 INFERRED edges - model-reasoned connections that need verification._
- **What connects `RFC-2865`, `../../tsconfig.base.json`, `RFC-6238` to the rest of the system?**
  _62 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `compat.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.056175047338523035 - nodes in this community are weakly interconnected._
- **Why does `ValidationError` connect `ValidationError` to `compat.ts`, `rpc/xmlrpc.ts`, `bugRepository.ts`, `seeAlsoRepository.ts`, `ref_vitest`, `NotFoundError`, `flagRepository.ts`, `bugUserLastVisitRepository.ts`, `process.ts`, `tabularReport.ts`, `setSystemParameter`, `createTaxonomy`, `paramAuth.ts`, `repairs.ts`, `getSystemParameterValues`, `rest.ts`, `createUser`, `whineRepository.ts`, `whineParity.test-int.ts`, `ldap.ts`, `mfaRepository.ts`, `ValidationError`, `seriesRepository.ts`, `timeTrackingRepository.ts`, `routes/auth.ts`, `requireAdmin`, `recordActivity`, `attachmentRepository.ts`, `collectstats.ts`, `buglistFormats.ts`, `errors.ts`, `emailPreferenceRepository.ts`, `parse.ts`, `rpc/jsonrpc.ts`, `workflowRepository.ts`, `buglistPreferencesRepository.ts`, `depTree.test-int.ts`, `UnauthorizedError`, `userPreferenceRepository.ts`, `buglistLongFormat.ts`?**
  _High betweenness centrality (0.033) - this node is a cross-community bridge._
- **Should `rpc/xmlrpc.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.09871794871794871 - nodes in this community are weakly interconnected._
- **Why does `zod` connect `errors.ts` to `bugRepository.ts`, `schemas/flag.ts`, `NotFoundError`, `bugExportRepository.ts`, `flagRepository.ts`, `bugUserLastVisitRepository.ts`, `xml.ts`, `tabularReport.ts`, `exports`, `getSystemParameterValues`, `rest.ts`, `whineRepository.ts`, `ldap.ts`, `src/index.ts`, `mfaRepository.ts`, `ValidationError`, `t`, `seriesRepository.ts`, `routes/auth.ts`, `seeAlso/index.ts`, `standardReportRepository.ts`, `attachmentTools.ts`, `schemas/customFields.ts`, `requireAdmin`, `schemas/auth.ts`, `attachmentRepository.ts`, `buglistFormats.ts`, `emailPreferenceRepository.ts`, `workflowRepository.ts`, `buglistPreferencesRepository.ts`, `UnauthorizedError`, `bugTokens.ts`, `userPreferenceRepository.ts`, `buglistLongFormat.ts`, `booleanChart.ts`, `ValidationError`, `fieldValues.ts`, `massChange.ts`?**
  _High betweenness centrality (0.030) - this node is a cross-community bridge._