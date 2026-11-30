# Graph Report - typezilla  (2026-11-30)

## Corpus Check
- 869 files · ~597,054 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 12 file(s) not represented in the graph (top: (none) 6, .example 2, .toml 1)

## Summary
- 4913 nodes · 14943 edges · 189 communities (171 shown, 18 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 341 edges (avg confidence: 0.9)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `45741e3a`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- bugService.ts
- rpc/xmlrpc.ts
- canSeeBug
- writers/customFields.ts
- app.ts
- createUser
- ldap.ts
- firstParam
- actions.ts
- ref_vitest
- NotFoundError
- bugTokens.ts
- e2e/helpers.ts
- pv2-018 Task 8 — Extension / REST compatibility recon
- xml.ts
- services.test-int.ts
- tabularReport.ts
- bugs/[id]/page.tsx
- standardReportRepository.ts
- ReportBuilder
- exports
- whineParity.test-int.ts
- repairs.ts
- web/package.json
- rest.ts
- bugExportRepository.ts
- importWriters.ts
- jsonrpc.contract.test-int.ts
- canSeeBug
- api.ts
- bugs.ts
- search/page.tsx
- ForbiddenError
- mysql
- workflow.ts
- bugRepository.ts
- importRun.ts
- attachmentTools.ts
- dependencies
- mfaRepository.ts
- 2026-11-20 — M0 Wave 1
- seeAlso/index.ts
- ldapClient.ts
- attachmentBase.ts
- seriesRepository.ts
- subpathExports.test.ts
- siteParams.ts
- migration20-parity-fields.test-int.ts
- routes/auth.ts
- extensions/registry.ts
- errors.ts
- helpers/db.ts
- markdown.ts
- customFieldRepository.ts
- bz52.web
- Typezilla Rebuild Plan
- transform/groups.ts
- requireAuth
- errors.ts
- ref_node_fs
- import/cli.ts
- xmlrpcHarness.ts
- schemas/customFields.ts
- shadowDb.ts
- DtdXmlSourceReader
- buildCustomFieldsSchema.test.ts
- Bugzilla 5.2 Parameter Inventory (Reference Only)
- attachmentTools.ts
- schemas/auth.ts
- recoveryAfterFailures.test-int.ts
- t.ts
- package.json
- bugmail.ts
- issue
- src/index.ts
- steps
- importxml.ts
- mailQueueRetention.test-int.ts
- xmlReader.ts
- buglistFormats.ts
- paramAuth.ts
- Typezilla Status
- m5.ts
- emailPreferenceRepository.ts
- updateBug
- compileChart
- parse.ts
- ImportMap
- createTaxonomy
- m1Attachments.test.ts
- M6 Search and Bug Lists Brief
- requestQueueRepository.ts
- shared/package.json
- devDependencies
- writers/m4.ts
- Bugzilla 5.2 WebService Method Inventory (M0 task 1c)
- Progress log
- run.ts
- radiusClient.ts
- M2 Importer Implementation Brief
- bugExportRepository.ts
- ref_node_crypto
- TestUser
- workflowRepository.ts
- bugs/page.tsx
- userPreferenceRepository.ts
- ldapClient.test.ts
- flagTypeAdmin.test-int.ts
- replay.contract.test-int.ts
- reports/page.tsx
- compilerOptions
- mfaLockEnforcement.test-int.ts
- pv2-018 Task 23 — Bugzilla REST v1 compatibility layer
- booleanChart.ts
- resolveRecipients
- ref_mysql2
- collectstats.ts
- nav/registry.ts
- M1–M8 task index (from `docs/plans/pv3-019-parallel-plan.md`)
- watchUserRepository.ts
- Bugzilla 5.2 Parity Matrix — Index
- compilerOptions
- mfaPersistence.test-int.ts
- bugzilla-5.2-matrix.md
- params/registry.ts
- Typezilla
- bugmailDigest.test.ts
- server.ts
- parseBug
- csv.properties.test.ts
- booleanChartCustomFields.test.ts
- FlagType
- bugVisibilityOverrides.test.ts
- migration31-auth-provider.test-int.ts
- chartData.ts
- mfaPolicy.test-int.ts
- releaseCheck.ts
- Typezilla Status
- Custom Field EAV Storage
- 2. Cross-cutting shape deltas (the expensive ones)
- createApiKeyFor
- bugmailParityPreferences.test.ts
- M0-M1 Implementation Plan
- install.sh
- Typezilla security audit (pv3 M8 task 114)
- allowBuilds
- adminUsers.test.ts
- API contract harness (Bugzilla 5.2 parity)
- next
- Typezilla Parallel Plan — Full Bugzilla 5.2 Parity (pv3)
- seeAlsoUpdate.test-int.ts
- validateTransition
- scripts
- bugmailParityAlternatives.test.ts
- whines.ts
- Importer fidelity harness (M0 task 3)
- depTree.test-int.ts
- bugmailTimeRedaction.test.ts
- M2 — Admin configuration
- M3 — Bug features
- scheduler.ts
- server/tsconfig.json
- BugVote Model
- bugmailVisibility.test.ts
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
- Performance baseline — 100k bugs (pv3 M8 tasks 115/117)
- openapi.test-int.ts
- Typezilla Parallel Plan — Full Bugzilla Parity (pv2)
- prisma
- bugVisibility.test.ts
- cadence.ts
- permissionRepository.ts
- M4 — Search, lists and reports
- impersonation.test.ts
- fidelity.test-int.ts
- flagRepository.ts
- bugmail.test.ts

## God Nodes (most connected - your core abstractions)
1. `createUser()` - 250 edges
2. `prisma` - 249 edges
3. `createTaxonomy()` - 213 edges
4. `insertBug()` - 185 edges
5. `ValidationError` - 183 edges
6. `createGroupRow()` - 154 edges
7. `NotFoundError` - 151 edges
8. `buildApp()` - 143 edges
9. `addToGroup()` - 131 edges
10. `createApiKeyFor()` - 112 edges

## Surprising Connections (you probably didn't know these)
- `1. Auth (Bugzilla credential forms)` --references--> `resolveUser()`  [INFERRED]
  docs/plans/pv2-018-task23-compat.md → apps/server/src/middleware/auth.ts
- `7. Open questions for the orchestrator / Task 23` --references--> `sendBugMail()`  [INFERRED]
  docs/plans/pv2-018-extension-compat-recon.md → apps/server/src/notifications/bugmail.ts
- `Seam 2 — Bug update before/after ★ primary` --references--> `sendBugMail()`  [INFERRED]
  docs/plans/pv2-018-extension-compat-recon.md → apps/server/src/notifications/bugmail.ts
- `2.5 Login — `/rest/login` does not exist` --references--> `createApiKey()`  [INFERRED]
  docs/plans/pv2-018-extension-compat-recon.md → apps/server/src/repositories/authRepository.ts
- `M3 task 53 + 52 — schema slice and importer M3 (2026-11-22)` --references--> `toApiBug()`  [INFERRED]
  docs/plans/pv3-019-execution.md → apps/server/src/repositories/bugRepository.ts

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

## Communities (189 total, 18 thin omitted)

### Community 0 - "bugService.ts"
Cohesion: 0.04
Nodes (122): issueUpdateToken(), BugzillaWsError, recordActivity(), createAttachment(), addCc(), listCc(), removeCc(), bugVersionIn() (+114 more)

### Community 1 - "rpc/xmlrpc.ts"
Cohesion: 0.10
Nodes (38): resolveApiKeyUser(), revokeApiKeyByValue(), xmlrpcRoutes(), ANONYMOUS, bugAddComment(), bugComments(), bugCreate(), bugGet() (+30 more)

### Community 2 - "canSeeBug"
Cohesion: 0.16
Nodes (18): Permission model under review, BugVisibilityContext, canSeeBug(), isMemberOf(), canConfirmBug(), canEditBug(), canEnterBug(), canSeeProduct() (+10 more)

### Community 3 - "writers/customFields.ts"
Cohesion: 0.07
Nodes (27): SourceReader, CustomFieldType, inferType(), isBoolean(), isDate(), mapFieldType(), MappedFieldType, MergedOption (+19 more)

### Community 4 - "app.ts"
Cohesion: 0.05
Nodes (30): buildApp(), firstHeader(), loggerConfig(), normalize(), resolveClientIp(), INFRA_PARAMS, loadInfraParams(), perRequest (+22 more)

### Community 5 - "createUser"
Cohesion: 0.09
Nodes (23): createUser(), loginAs(), configureBase(), attachmentFixture(), hiddenAttachment(), insider(), multipart(), PATCH_NEW (+15 more)

### Community 6 - "ldap.ts"
Cohesion: 0.08
Nodes (28): unbind(), filterAttributes(), LdapFilter, matchesFilter(), parseLdapFilter(), parseOne(), unescapeValue(), values() (+20 more)

### Community 7 - "firstParam"
Cohesion: 0.08
Nodes (70): ActivatePage(), Classification, ClassificationsPage(), CustomFieldsPage(), Named, FlagTypesPage(), KeywordsPage(), ParamRow (+62 more)

### Community 8 - "actions.ts"
Cohesion: 0.09
Nodes (68): addCcAction(), addCommentAction(), addComponentWatchAction(), addDependencyAction(), adminCrud(), adoptSessionCookie(), controlField(), createBugAction() (+60 more)

### Community 9 - "ref_vitest"
Cohesion: 0.04
Nodes (62): adapter, primary, prisma, clearSentMails(), getSentMails(), MailTransport, sentMails, setPreference() (+54 more)

### Community 10 - "NotFoundError"
Cohesion: 0.05
Nodes (97): BUGZILLA_REST_DOC, ConflictError, NotFoundError, deleteBug(), mapAliasConflict(), createClassification(), deleteClassification(), listClassifications() (+89 more)

### Community 11 - "bugTokens.ts"
Cohesion: 0.11
Nodes (25): assertTokenSecretConfigured(), canonicalIds(), decode(), encode(), expiresAt(), issueMassToken(), resolveTokenSecret(), secret() (+17 more)

### Community 12 - "e2e/helpers.ts"
Cohesion: 0.09
Nodes (12): getActivationToken(), ADMIN, API, loginAs(), PASSWORD, USER, bugIds, createdBugs (+4 more)

### Community 13 - "pv2-018 Task 8 — Extension / REST compatibility recon"
Cohesion: 0.14
Nodes (13): 1.2 `/rest/*` in `apps/server/src/routes/products.ts`, 1.3 Non-`/rest` in `apps/server/src/routes/auth.ts`, 1. Current HTTP surface (authoritative line numbers), 4. Extension-hook seams (the shortlist for Task 18), 6. Recommendations (cheap aliases vs intentional deviations), 7. Open questions for the orchestrator / Task 23, 8. Task 23 outcome (implemented), Explicitly out of scope (per the parallel plan) (+5 more)

### Community 14 - "xml.ts"
Cohesion: 0.07
Nodes (32): ATTACHMENT_CONTAINERS, ATTACHMENT_SCALARS, AttachmentRow, BUG_CONTAINERS, BUG_SCALARS, BugRow, BugzillaDtdAttachment, BugzillaDtdComment (+24 more)

### Community 15 - "services.test-int.ts"
Cohesion: 0.08
Nodes (8): Auth, authed(), ENV_VARS, makeBug(), makeMailedBug(), PARAMS, radiusAccept(), startRadiusServer()

### Community 16 - "tabularReport.ts"
Cohesion: 0.12
Nodes (28): parseChart(), tabularQuery, tabularReportRoutes(), aggregateRows(), chartHeight(), crc32(), CRC_TABLE, csvEscape() (+20 more)

### Community 17 - "bugs/[id]/page.tsx"
Cohesion: 0.07
Nodes (39): CustomFieldInputs(), Comment(), CommentBody(), CommentData, EDITABLE_RESOLUTIONS, EditBug, EditForm(), EditProductOption (+31 more)

### Community 18 - "standardReportRepository.ts"
Cohesion: 0.15
Nodes (17): DuplicateReport, duplicateReport(), DuplicateReportQuery, DuplicateRow, DuplicateSort, EXCEPT_RESOLUTIONS, FULLY_EXCLUDED_STATUSES, PARTLY_EXCLUDED_STATUSES (+9 more)

### Community 19 - "ReportBuilder"
Cohesion: 0.06
Nodes (25): EntityCounts, ImportReport, ImportWarning, ReportBuilder, runM5(), harness(), loadParamsWriter(), loadValuesTransform() (+17 more)

### Community 20 - "exports"
Cohesion: 0.15
Nodes (13): exports, ./charts/tabularReport, ./i18n, ./import/xml, ./params, ./patch, ./permissions, ./permissions/bugVisibility (+5 more)

### Community 21 - "whineParity.test-int.ts"
Cohesion: 0.04
Nodes (40): createSavedSearch(), createWhine(), assignBugToGroup(), createBugGroupRow(), restrictedPairFixture(), seedDueWhineOn(), authed(), cleanupProductIds (+32 more)

### Community 22 - "repairs.ts"
Cohesion: 0.09
Nodes (32): claimable(), createEnvTransport(), deliver(), flushMailQueue(), getTransport(), isOn(), readParam(), send() (+24 more)

### Community 23 - "web/package.json"
Cohesion: 0.12
Nodes (20): @typezilla/shared@workspace:*, devDependencies, mysql2@^3.24.6, @playwright/test@^1.64.1, @types/node@^26.6.5, @types/react@^19.3.0, @types/react-dom@^19.3.0, typescript@^5.9.3 (+12 more)

### Community 24 - "rest.ts"
Cohesion: 0.04
Nodes (59): listComponentWatches(), removeComponentWatch(), getPreferences(), listFieldValues(), listKeywords(), id, parseChart(), timeReportQuery (+51 more)

### Community 25 - "bugExportRepository.ts"
Cohesion: 0.16
Nodes (17): AttachmentRow, CommentRow, findBug(), FlagRow, formatDateOnly(), isInsider(), loadBugExport(), toBuffer() (+9 more)

### Community 26 - "importWriters.ts"
Cohesion: 0.08
Nodes (32): isCfName(), MysqlSourceReader, q(), SchemaInfo, bugBatch(), Ctx, fetchFixtureBlob(), FIXTURE_BLOBS (+24 more)

### Community 27 - "jsonrpc.contract.test-int.ts"
Cohesion: 0.12
Nodes (20): FIXTURES_DIR, JsonRpcCase, SeedContext, SEEDS, seedUser(), withLoginToken(), ContractCase, ContractFixture (+12 more)

### Community 28 - "canSeeBug"
Cohesion: 0.33
Nodes (6): M1 — Security and data model, Wave 2 (depends on 3, 5, 7), Wave 3 (depends on 8–13), Wave 4 (depends on 14, 15), Wave 5 (depends on 17), Wave 6 (depends on 16–20)

### Community 29 - "api.ts"
Cohesion: 0.10
Nodes (22): GET(), GET(), FORMATS, GET(), FORMATS, GET(), ImpersonationBanner(), metadata (+14 more)

### Community 30 - "bugs.ts"
Cohesion: 0.08
Nodes (30): ACTIVITY_FIELD_NAMES, ActivityLookups, ActivityRow, EMAIL_FIELDS, mapActivity(), BugRow, attachIdFromExtraData(), CommentRow (+22 more)

### Community 31 - "search/page.tsx"
Cohesion: 0.13
Nodes (17): AttachmentPage(), SiblingPatch, ToolAttachment, ToolsResponse, BugRow, RunSavedSearchPage(), AdvancedSearchForm(), AdvancedSearchFormProps (+9 more)

### Community 32 - "ForbiddenError"
Cohesion: 0.11
Nodes (34): ForbiddenError, assertAttachmentVisible(), authorizeAttachmentEdit(), deleteAttachment(), FIELD_NAMES, getAttachment(), isAdminMember(), listAttachments() (+26 more)

### Community 33 - "mysql"
Cohesion: 0.05
Nodes (37): context, dockerfile, mailpit, mysql, DATABASE_URL, HOST, MYSQL_DATABASE, MYSQL_PASSWORD (+29 more)

### Community 34 - "workflow.ts"
Cohesion: 0.06
Nodes (26): BugLookups, mapBug(), mapBugTime(), Condition, FIELDS, IGNORED, MappedSeeAlso, SeeAlsoRow (+18 more)

### Community 35 - "bugRepository.ts"
Cohesion: 0.04
Nodes (111): applyCcs(), bugIdFromField(), CommittedEmailIn, EmailActor, EmailInResult, KNOWN_FIELDS, parsePrivateFlag(), processEmailMessage() (+103 more)

### Community 36 - "importRun.ts"
Cohesion: 0.07
Nodes (31): failingSource(), fakeSource(), FakeSourceOptions, fullColumns(), Row, SchemaColumn, FROZEN, importOptions() (+23 more)

### Community 37 - "attachmentTools.ts"
Cohesion: 0.09
Nodes (24): byteLength(), diffPostImages(), displayPath(), escapeHtml(), fileKey(), FileState, hunkHeader(), InterdiffOptions (+16 more)

### Community 38 - "dependencies"
Cohesion: 0.09
Nodes (23): dependencies, bcrypt@^6.0.0, fastify@^5.12.7, @fastify/cookie@^11.1.3, @fastify/multipart@^10.1.5, @fastify/swagger@^9.9.2, @fastify/swagger-ui@^6.1.2, fastify-type-provider-zod@^7.0.0 (+15 more)

### Community 39 - "mfaRepository.ts"
Cohesion: 0.12
Nodes (35): base32Decode(), base32Encode(), generateTotpSecret(), otpauthUrl(), totpAt(), RFC-6238, verifyTotp(), verifyTotpStep() (+27 more)

### Community 40 - "2026-11-20 — M0 Wave 1"
Cohesion: 0.08
Nodes (23): 2026-11-20 — M0 Wave 1, Corrections made during orchestrator verification, M1 execution and first gate, M2 implementation and working gate, M3 task 53 + 52 — schema slice and importer M3 (2026-11-22), Next work, Next work, pv3 execution log (+15 more)

### Community 41 - "seeAlso/index.ts"
Cohesion: 0.14
Nodes (22): dependencies, next@^16.4.6, react@^19.3.1, react-dom@^19.3.1, safeHref(), SeeAlso(), trackerOf(), addSeeAlsoAction() (+14 more)

### Community 42 - "ldapClient.ts"
Cohesion: 0.16
Nodes (18): bind(), boundConnections, cacheKey(), Connection, encodeLength(), enumerated(), integer(), ldapMessage() (+10 more)

### Community 43 - "attachmentBase.ts"
Cohesion: 0.22
Nodes (13): AttachmentBaseConfig, AttachmentBaseRequest, buildAppBaseRedirect(), buildAttachmentBaseRedirect(), DEFAULT_PORTS, isAttachmentBaseHost(), sameHost(), splitHost() (+5 more)

### Community 44 - "seriesRepository.ts"
Cohesion: 0.19
Nodes (27): canViewSeries(), categoryGroupRestrictions(), chartData(), createSeries(), deleteSeries(), getSeries(), isAdmin(), isSubscribed() (+19 more)

### Community 45 - "subpathExports.test.ts"
Cohesion: 0.39
Nodes (4): canCast(), exceedsBudget(), remainingBudget(), shouldAutoConfirm()

### Community 46 - "siteParams.ts"
Cohesion: 0.21
Nodes (12): DISPLAY_PARAMS, escapeHtml(), fastify, FastifyRequest, isAdmin(), maskEmails(), pathOf(), PUBLIC_PREFIXES (+4 more)

### Community 47 - "migration20-parity-fields.test-int.ts"
Cohesion: 0.40
Nodes (4): migrationDirs(), MIGRATIONS_DIR, SCRATCH_DB, seedAtMigration19()

### Community 48 - "routes/auth.ts"
Cohesion: 0.11
Nodes (42): applyRegistrationPolicy(), Complexity, COMPLEXITY_RULES, configuredComplexity(), loginPasswordNeedsChange(), parseRegexpParam(), sessionCookieSettings(), headerName() (+34 more)

### Community 49 - "extensions/registry.ts"
Cohesion: 0.10
Nodes (17): bugAfterUpdate, BugAfterUpdateContext, bugBeforeUpdate, BugBeforeUpdateContext, HookHandler, hooks, HookUnregister, HookVetoError (+9 more)

### Community 50 - "errors.ts"
Cohesion: 0.12
Nodes (26): applyCreateDependencies(), buildDirectionTree(), deepestLevel(), DependencyTree, DependencyTreeNode, DependencyTreeOptions, expandNode(), getDependencyTree() (+18 more)

### Community 51 - "helpers/db.ts"
Cohesion: 0.08
Nodes (26): mysql-memory-server@^1.17.0, bootStandalone(), bootWorkerDb(), closeTruncateConnection(), createCachedConnect(), defaultDeps, MySQLDB, resolveWorkerId() (+18 more)

### Community 52 - "markdown.ts"
Cohesion: 0.31
Nodes (10): codeToken(), escapeHtml(), isBlockStart(), renderBlocks(), renderCommentMarkdown(), renderInline(), renderLinks(), stripDangerousMarkup() (+2 more)

### Community 53 - "customFieldRepository.ts"
Cohesion: 0.10
Nodes (32): addCustomFieldOption(), afterValue(), assertField(), assertProductsExist(), assertVisibilityControl(), beforeValue(), CustomFieldOptionPatch, customFieldOptionPatchSchema (+24 more)

### Community 54 - "bz52.web"
Cohesion: 0.09
Nodes (22): context, dockerfile, build, environment, image, tmpfs, volumes, build (+14 more)

### Community 55 - "Typezilla Rebuild Plan"
Cohesion: 0.09
Nodes (18): Permission Engine Design, Typezilla Rebuild Plan, Monorepo Layout, Test Strategy, Bug Workflow State Machine, M2 Identity and Sessions Brief, Permission Property Invariants, M3 Permission Engine Brief (+10 more)

### Community 56 - "transform/groups.ts"
Cohesion: 0.10
Nodes (23): CONTROL_VALUES, flattenGroups(), GroupGroupRow, GroupRow, mapControlValue(), mapGroup(), mapGroupName(), UserGroupRow (+15 more)

### Community 57 - "requireAuth"
Cohesion: 0.07
Nodes (40): fastify, FastifyRequest, requireAuth(), listAllBugs(), paramInt(), canonicalDefault(), getSystemParameterValue(), listSystemParameters() (+32 more)

### Community 58 - "errors.ts"
Cohesion: 0.27
Nodes (15): assertInvolved(), BUG_SELECT, BugUserLastVisitRow, getLastVisit(), getLastVisits(), insiderEmails(), listLastVisits(), recordLastVisit() (+7 more)

### Community 59 - "ref_node_fs"
Cohesion: 0.04
Nodes (40): FeatureRouteModule, featureRoutes(), loadFeatureRouteModules(), fixtureDir, readme, FIXTURE_README, README, findForbiddenImports() (+32 more)

### Community 60 - "import/cli.ts"
Cohesion: 0.07
Nodes (37): CliDeps, defaultSource(), errorText(), issueLines(), legacyXml(), Out, printReport(), printWarnings() (+29 more)

### Community 61 - "xmlrpcHarness.ts"
Cohesion: 0.17
Nodes (17): decodeEntities(), decodeValue(), decodeXmlRpcResponse(), encodeValue(), encodeXmlRpcCall(), escapeXml(), loadXmlRpcFixtures(), normalizeXmlRpcVolatile() (+9 more)

### Community 62 - "schemas/customFields.ts"
Cohesion: 0.10
Nodes (19): CUSTOM_FIELD_TYPES, CustomFieldInput, customFieldNameSchema, CustomFieldOptionInput, customFieldOptionInputSchema, CustomFieldType, customFieldTypeSchema, FieldDef (+11 more)

### Community 63 - "shadowDb.ts"
Cohesion: 0.18
Nodes (12): @prisma/adapter-mariadb@^7.10.1, getDatabaseUrl(), registerInfraEffects(), clients, closeShadowClients(), runWithShadow(), SHADOW_MODELS, shadowClientFor() (+4 more)

### Community 64 - "DtdXmlSourceReader"
Cohesion: 0.18
Nodes (3): decimal2(), DtdXmlSourceReader, SourceRow

### Community 65 - "buildCustomFieldsSchema.test.ts"
Cohesion: 0.20
Nodes (10): buildCustomFieldsSchema(), isClear(), all, create(), due, flag, tags, team (+2 more)

### Community 66 - "Bugzilla 5.2 Parameter Inventory (Reference Only)"
Cohesion: 0.11
Nodes (19): Bugzilla 5.2 Parameter Inventory (Reference Only), Counts, Panel: Admin (`Bugzilla/Config/Admin.pm`, sortkey 200) — 4 parameters, Panel: Advanced (`Bugzilla/Config/Advanced.pm`, sortkey 1700) — 4 parameters, Panel: Attachment (`Bugzilla/Config/Attachment.pm`, sortkey 400) — 5 parameters, Panel: Auth (`Bugzilla/Config/Auth.pm`, sortkey 300) — 14 parameters, Panel: BugChange (`Bugzilla/Config/BugChange.pm`, sortkey 500) — 7 parameters, Panel: BugFields (`Bugzilla/Config/BugFields.pm`, sortkey 600) — 10 parameters (+11 more)

### Community 67 - "attachmentTools.ts"
Cohesion: 0.26
Nodes (13): CodedHttpError, resolveUser(), getSystemParameterValuesFresh(), attachmentMeta(), attachmentToolsRoutes(), authorizeContentViewer(), baseConfig(), decodeUtf8() (+5 more)

### Community 68 - "schemas/auth.ts"
Cohesion: 0.17
Nodes (13): activateSchema, createApiKeySchema, emailChangeSchema, forgotPasswordSchema, LoginInput, loginSchema, passwordPolicy(), RegisterInput (+5 more)

### Community 69 - "recoveryAfterFailures.test-int.ts"
Cohesion: 0.26
Nodes (10): base32Decode(), codeFor(), enrollAndActivate(), fourWrongTotp(), passwordLoginForMfa(), post(), STEP, T0 (+2 more)

### Community 70 - "t.ts"
Cohesion: 0.18
Nodes (12): Catalog, catalog, en, localeSchema, SUPPORTED_LOCALES, UserLocale, mailCatalog, mailEn (+4 more)

### Community 71 - "package.json"
Cohesion: 0.12
Nodes (18): devDependencies, typescript@^5.9.3, vitest@^5.0.5, typescript, vitest, name, packageManager, private (+10 more)

### Community 72 - "bugmail.ts"
Cohesion: 0.06
Nodes (37): runMailBeforeSendHooks(), BugChange, claimableDigest(), determineEvents(), DigestEntry, digestSchedulerEnabled(), escapeHtml(), EventType (+29 more)

### Community 73 - "issue"
Cohesion: 0.37
Nodes (18): dtdChild(), dtdInt(), dtdOptDate(), dtdOptInt(), dtdOptStr(), dtdPerson(), dtdReqDate(), dtdReqInt() (+10 more)

### Community 74 - "src/index.ts"
Cohesion: 0.06
Nodes (23): DELIVERY_LABEL_KEYS, DELIVERY_SETTINGS, eventLabel(), MATRIX_EVENT_ROWS, ProfileEmailPage(), ROLE_COLUMNS, ROLE_KEYS, UserPreference (+15 more)

### Community 75 - "steps"
Cohesion: 0.09
Nodes (28): runs-on, steps, jobs, e2e, security, test, name, on (+20 more)

### Community 76 - "importxml.ts"
Cohesion: 0.15
Nodes (12): DtdWarning, Prisma, ResolvedAttachment, ResolvedBug, ResolvedComment, ResolvedFlag, BugzillaDtdBug, BugzillaDtdDocument (+4 more)

### Community 77 - "mailQueueRetention.test-int.ts"
Cohesion: 0.13
Nodes (19): cutoffFor(), parseRetentionDays(), pruneMailQueue(), prunePendingDigestEntries(), pruneWhineNagState(), retentionEnabled(), runRetention(), startRetentionScheduler() (+11 more)

### Community 78 - "xmlReader.ts"
Cohesion: 0.17
Nodes (7): XmlSourceReader, DEFAULT_KEYWORD_IDS, DependencyRow, parseBugzillaXml(), parseBugzillaXmlByBug(), ParsedBug, parse()

### Community 79 - "buglistFormats.ts"
Cohesion: 0.06
Nodes (53): BuglistPreferences, BuglistPreferencesPatch, BuglistSortKey, decodeColumns(), decodeSort(), getBuglistPreferences(), updateBuglistPreferences(), baseUrlFor() (+45 more)

### Community 80 - "paramAuth.ts"
Cohesion: 0.07
Nodes (37): AuthProvider, fastify, FastifyInstance, getAuthProvider(), ldapEnvConfig(), parseRoleMap(), LDAP_PARAMS, ldapOverrides() (+29 more)

### Community 81 - "Typezilla Status"
Cohesion: 0.17
Nodes (11): M1 Parity Fields and Audit Completeness, M2 Bugzilla 5 Importer, M4 Reports and Whining, M5 Voting, Post-v1 Implementation Plan, M4 Outcome Notes, M4 Reports and Whining Brief, M5 Review Follow-ups (+3 more)

### Community 82 - "m5.ts"
Cohesion: 0.10
Nodes (19): ComponentWatchRow, EmailSettingRow, M5Rows, NamedqueryGroupMapRow, RUN_DAY_TO_ISO, runDayCadence(), runTimeHour(), UserGroupRow (+11 more)

### Community 83 - "emailPreferenceRepository.ts"
Cohesion: 0.18
Nodes (15): assertMatrixCellKey(), getPreferencesForUsers(), isGlobalEvent(), isMatrixEvent(), legacyEventName(), MATRIX_CELLS, matrixCellKey(), EMAIL_EVENT (+7 more)

### Community 84 - "updateBug"
Cohesion: 0.05
Nodes (25): updateBug(), createCustomField(), invalidate(), authedHeaders(), seed(), mkFields(), authHeaders(), mkFields() (+17 more)

### Community 85 - "compileChart"
Cohesion: 0.15
Nodes (11): CHART_FIELDS, compileChart(), one(), single(), chart, condition, field, operator (+3 more)

### Community 86 - "parse.ts"
Cohesion: 0.18
Nodes (20): EmailCliDeps, Out, runEmailCli(), RFC-2822, collectParts(), decodeAttachmentBody(), decodeQuotedPrintable(), decodeText() (+12 more)

### Community 88 - "createTaxonomy"
Cohesion: 0.03
Nodes (108): addToGroup(), createGroupRow(), createTaxonomy(), insertBug(), setControl(), authed(), file(), flipFixture() (+100 more)

### Community 89 - "m1Attachments.test.ts"
Cohesion: 0.23
Nodes (7): AttachmentRow, mapAttachment(), AttachmentInput, writeAttachment(), lookups, lookups, row

### Community 90 - "M6 Search and Bug Lists Brief"
Cohesion: 0.15
Nodes (9): Whine Scheduler, Boolean Chart Query Builder, CSV Export Function, Quicksearch Parser, Saved Searches, M6 Search and Bug Lists Brief, CSV Export, Grouped-Count Reports (+1 more)

### Community 91 - "requestQueueRepository.ts"
Cohesion: 0.19
Nodes (13): Viewer, GROUP_KEYS, groupKey(), isRequestGroup(), isRequestStatus(), listRequests(), RequestGroup, RequestQueue (+5 more)

### Community 92 - "shared/package.json"
Cohesion: 0.19
Nodes (13): dependencies, zod@^4.6.7, devDependencies, fast-check@^4.10.2, @types/node@^26.6.6, typescript@^5.9.3, @types/node, typescript (+5 more)

### Community 93 - "devDependencies"
Cohesion: 0.13
Nodes (18): @fastify/rate-limit@^11.2.1, @typezilla/shared@workspace:*, devDependencies, @apidevtools/swagger-parser@^13.1.0, @types/bcrypt@^6.0.0, @types/nodemailer@^8.0.2, typescript@^5.9.3, vitest@^5.0.5 (+10 more)

### Community 94 - "writers/m4.ts"
Cohesion: 0.21
Nodes (19): asUtcDate(), BugUserLastVisitRow, CategoryGroupMapRow, NamedqueryFooterLinkRow, NamedqueryGroupMapRow, ProfileSettingRow, SeriesDataRow, seriesDate() (+11 more)

### Community 95 - "Bugzilla 5.2 WebService Method Inventory (M0 task 1c)"
Cohesion: 0.15
Nodes (13): Bugzilla 5.2 WebService Method Inventory (M0 task 1c), Bugzilla::WebService::Bug, Bugzilla::WebService::BugUserLastVisit, Bugzilla::WebService::Bugzilla, Bugzilla::WebService::Classification, Bugzilla::WebService::Component, Bugzilla::WebService::FlagType, Bugzilla::WebService::Group (+5 more)

### Community 96 - "Progress log"
Cohesion: 0.12
Nodes (15): Checklist, M4 gate — PASS (2026-11-27), Progress log, pv3 M4 — search, lists, reports, charts, requests, user pages, Scope and reference, Slice order, Wave 1 — request queue (2026-11-25), Wave 2 — most-frequently-reported (2026-11-25) (+7 more)

### Community 97 - "run.ts"
Cohesion: 0.07
Nodes (50): PreflightError, DRY_RUN_TABLES, ImportStageError, runImport(), mapCommentTags(), FlagRow, FlagTargetRow, FlagTypeRow (+42 more)

### Community 98 - "radiusClient.ts"
Cohesion: 0.36
Nodes (7): attribute(), hidePassword(), md5(), parseServer(), radiusAuthenticate(), RadiusOptions, RFC-2865

### Community 99 - "M2 Importer Implementation Brief"
Cohesion: 0.18
Nodes (9): Bugzilla 5 Test Fixture, Golden Import Snapshot, ImportMap Id Mapping, Import Report, M2 Importer Implementation Brief, M2 Outcome Notes, Import Preflight Checks, Source Charset Modes (+1 more)

### Community 100 - "bugExportRepository.ts"
Cohesion: 0.22
Nodes (14): boolAttr(), el(), escapeAttribute(), escapeXml(), flagTag(), formatDate(), formatTime(), formatTimestamp() (+6 more)

### Community 101 - "ref_node_crypto"
Cohesion: 0.20
Nodes (14): INVALID_CREDENTIALS, isLocalAccount(), signInDirectoryAccount(), loginInput, RadiusConfig, MfaRequiredError, UnauthorizedError, AUTH_PROVIDER_RADIUS (+6 more)

### Community 102 - "TestUser"
Cohesion: 0.09
Nodes (16): TestUser, changeEmail(), failLogins(), login(), loginAsAdmin(), mailTo(), post(), T0 (+8 more)

### Community 103 - "workflowRepository.ts"
Cohesion: 0.12
Nodes (21): assertNoStrandedBugs(), getWorkflowDefinition(), pairKey(), saveWorkflowDefinition(), WorkflowDb, DEFAULT_WORKFLOW, ParsedWorkflowDefinition, statusDefSchema (+13 more)

### Community 104 - "bugs/page.tsx"
Cohesion: 0.17
Nodes (13): BugRow, MassChangeTable(), PRIORITIES, BugListPage(), BuglistPreferences, columnsParam(), resolveColumns(), resolveSort() (+5 more)

### Community 105 - "userPreferenceRepository.ts"
Cohesion: 0.11
Nodes (33): getMatrixPreference(), saveMatrixPreference(), BUG_SELECT, listPersonalBugs(), listPersonalRequests(), listPersonalVotes(), Paged, PersonalBugRole (+25 more)

### Community 106 - "ldapClient.test.ts"
Cohesion: 0.33
Nodes (12): encodeLength(), enumerated(), ldapMessage(), ldapResult(), octetString(), parseChildren(), parseTlv(), SearchEvent (+4 more)

### Community 107 - "flagTypeAdmin.test-int.ts"
Cohesion: 0.06
Nodes (23): addComponentWatch(), ComponentWatcherRef, ComponentWatchListRow, createComponent(), createProduct(), createSessionFor(), createVersion(), Taxonomy (+15 more)

### Community 108 - "replay.contract.test-int.ts"
Cohesion: 0.22
Nodes (8): FIXTURES_DIR, grantAdmin(), grantEditbugs(), referenceTaxonomyTuple(), SeedContext, seedReferenceTaxonomy(), SEEDS, seedUser()

### Community 109 - "reports/page.tsx"
Cohesion: 0.13
Nodes (16): GROUP_BY_FIELDS, Report, ReportGroup, ReportsPage(), SavedSearch, TabularPage, TabularTable, TimeReport (+8 more)

### Community 110 - "compilerOptions"
Cohesion: 0.18
Nodes (10): compilerOptions, allowJs, incremental, jsx, moduleResolution, plugins, exclude, extends (+2 more)

### Community 111 - "mfaLockEnforcement.test-int.ts"
Cohesion: 0.26
Nodes (10): base32Decode(), codeFor(), enrollAndActivate(), lockOutViaWrongTotp(), passwordLoginForMfa(), post(), STEP, T0 (+2 more)

### Community 112 - "pv2-018 Task 23 — Bugzilla REST v1 compatibility layer"
Cohesion: 0.25
Nodes (7): 1. Auth (Bugzilla credential forms), 2. login / logout / valid_login, 3. Bug routes and response shapes, 4. cc / votes adapters, product / user / field, 5. Intentional deviations (documented, not chased), 6. Test/verification record, pv2-018 Task 23 — Bugzilla REST v1 compatibility layer

### Community 113 - "booleanChart.ts"
Cohesion: 0.14
Nodes (19): BooleanChartGroup, BugWhere, ChartField, compileCondition(), compileConditionLeaf(), compileCustomCondition(), conditionSchema, customEqualsLeaf() (+11 more)

### Community 114 - "resolveRecipients"
Cohesion: 0.21
Nodes (9): ComponentWatcher, RecipientOptions, resolveRecipients(), bug, recipientsFor(), base, base, Wave 1 (parallel — all red tests + recon; no two tasks touch the same file) (+1 more)

### Community 115 - "ref_mysql2"
Cohesion: 0.04
Nodes (52): FIXTURE_DIR, fixtureDbName(), loadBugzillaFixture(), scratchDbName(), startMysqlOnceForWorker(), BRIEF_TABLES, Fixture, load() (+44 more)

### Community 116 - "collectstats.ts"
Cohesion: 0.27
Nodes (9): CollectResult, collectStats(), isRealCalendarDate(), lockName(), OLD_DATASETS, OPEN_DATASETS, RESOLVED_DATASETS, runCollection() (+1 more)

### Community 117 - "nav/registry.ts"
Cohesion: 0.36
Nodes (6): navItems, loadNavItems(), NavItemModule, navItemsFor(), NavAudience, NavItem

### Community 118 - "M1–M8 task index (from `docs/plans/pv3-019-parallel-plan.md`)"
Cohesion: 0.20
Nodes (10): M0 — Specification and harnesses (tasks 1–7), M1–M8 task index (from `docs/plans/pv3-019-parallel-plan.md`), M1 — Security and data model (tasks 8–21), M2 — Admin configuration (tasks 22–44), M3 — Bug features (tasks 45–63), M4 — Search, lists and reports (tasks 64–82), M5 — Mail (tasks 83–94), M6 — API contracts (tasks 95–107) (+2 more)

### Community 119 - "watchUserRepository.ts"
Cohesion: 0.46
Nodes (5): WatchError, addWatch(), getWatchers(), getWatching(), removeWatch()

### Community 120 - "Bugzilla 5.2 Parity Matrix — Index"
Cohesion: 0.29
Nodes (7): Accepted non-blocking gaps, Assessment progress, Bugzilla 5.2 Parity Matrix — Index, M8 closure counts, Owning milestone/task explanation, Scope definitions, Status of this index

### Community 121 - "compilerOptions"
Cohesion: 0.20
Nodes (9): compilerOptions, esModuleInterop, forceConsistentCasingInFileNames, module, moduleResolution, noEmit, skipLibCheck, strict (+1 more)

### Community 122 - "mfaPersistence.test-int.ts"
Cohesion: 0.06
Nodes (37): base32Decode(), codeFor(), enrollAndActivate(), passwordLoginForMfa(), post(), STEP, T0, totpAt() (+29 more)

### Community 123 - "bugzilla-5.2-matrix.md"
Cohesion: 0.22
Nodes (4): Bugzilla 5.2 Reference Inventory — CGI Scripts, email_in.pl, and User Settings, Root CGI scripts and email_in.pl, Row counts, User setting definitions

### Community 124 - "params/registry.ts"
Cohesion: 0.15
Nodes (15): writeParameters(), invalidateParameterCache(), loadParamsTransform(), MULTI_CHOICES, PARAM_NAMES, PARAM_PANELS, PARAM_REGISTRY, PARAMS (+7 more)

### Community 125 - "Typezilla"
Cohesion: 0.22
Nodes (3): Bugzilla 5 Importer, Custom Fields, Typezilla

### Community 126 - "bugmailDigest.test.ts"
Cohesion: 0.22
Nodes (4): digestApi, getUserPreferenceMock, sendMail, state

### Community 127 - "server.ts"
Cohesion: 0.07
Nodes (23): CORE_GROUPS, ensureCoreGroups(), runSeed(), SEED_PASSWORD, USER_PREFERENCE_CATALOG, StartOptions, startServer(), startMysqlOnce() (+15 more)

### Community 128 - "parseBug"
Cohesion: 0.62
Nodes (7): fields(), literalInt(), makeAccessors(), parseAttachment(), parseBug(), parseComment(), parseFlag()

### Community 129 - "csv.properties.test.ts"
Cohesion: 0.23
Nodes (6): bugsToCSV(), cell(), RFC-4180, cell, RFC-4180, RFC-4180

### Community 130 - "booleanChartCustomFields.test.ts"
Cohesion: 0.33
Nodes (4): OPERATORS, cf(), customFields, one()

### Community 131 - "FlagType"
Cohesion: 0.21
Nodes (13): Session, FlagType, Keyword, Component, Named, Attachment, Bug, Series (+5 more)

### Community 132 - "bugVisibilityOverrides.test.ts"
Cohesion: 0.28
Nodes (5): ProductGroupControlRecord, BugVisibilityContext, Ctx, ctx(), reporterAndCc()

### Community 133 - "migration31-auth-provider.test-int.ts"
Cohesion: 0.40
Nodes (5): dirs(), migrateAll(), MIGRATIONS_DIR, SCHEMA_FILE, SCRATCH_DB

### Community 134 - "chartData.ts"
Cohesion: 0.27
Nodes (8): buildChartData(), ChartInput, ChartOutput, ChartPoint, epochDay(), isCollectionDue(), ChartInput, Point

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

### Community 139 - "2. Cross-cutting shape deltas (the expensive ones)"
Cohesion: 0.33
Nodes (6): 2.1 Error envelope — incompatible code space, 2.2 List envelope — `{data,total,limit,offset}` vs `{bugs:[...]}`, 2.3 Field naming — camelCase vs Bugzilla snake_case, 2.4 Auth — `ApiKey` header vs Bugzilla token/key params, 2.5 Login — `/rest/login` does not exist, 2. Cross-cutting shape deltas (the expensive ones)

### Community 140 - "createApiKeyFor"
Cohesion: 0.04
Nodes (36): createApiKeyFor(), authed(), defaultPreferences, apiHeaders(), actor(), Actor, actor(), enableTagging() (+28 more)

### Community 141 - "bugmailParityPreferences.test.ts"
Cohesion: 0.17
Nodes (7): events, EVT, getPreferencesForUsers, REL, roles, sendMail, state

### Community 142 - "M0-M1 Implementation Plan"
Cohesion: 0.29
Nodes (5): M0-M1 Implementation Brief, mysql-memory-server Integration Testing, BugActivity Audit Rows, M0-M1 Implementation Plan, truncateAll Per-test Reset

### Community 143 - "install.sh"
Cohesion: 0.52
Nodes (6): die(), info(), prompt(), install.sh script, success(), warn()

### Community 144 - "Typezilla security audit (pv3 M8 task 114)"
Cohesion: 0.33
Nodes (5): Findings, Low — observations, no change required, Residual risk, Typezilla security audit (pv3 M8 task 114), Verified controls

### Community 145 - "allowBuilds"
Cohesion: 0.29
Nodes (6): allowBuilds, bcrypt, esbuild, prisma, @prisma/engines, packages

### Community 146 - "adminUsers.test.ts"
Cohesion: 0.25
Nodes (6): ADMIN, adminSession, db, inject(), plebSession, USER

### Community 147 - "API contract harness (Bugzilla 5.2 parity)"
Cohesion: 0.29
Nodes (6): API contract harness (Bugzilla 5.2 parity), Fixtures, Layout, Real clients (XML-RPC, JSON-RPC and REST), Recording fixtures from the live 5.2 reference, Running the replay (offline, deterministic)

### Community 148 - "next"
Cohesion: 0.08
Nodes (18): config, BugTreePage(), DependencyTree, TreeBranch(), TreeNode, TreeControls(), GET(), BugRow (+10 more)

### Community 149 - "Typezilla Parallel Plan — Full Bugzilla 5.2 Parity (pv3)"
Cohesion: 0.08
Nodes (24): M5 — Mail, M6 — API contracts, M7 — Importer and XML completeness, M8 — Final checks, Risks and mitigations, Rules for every subagent prompt, Scope and acceptance criteria, Typezilla Parallel Plan — Full Bugzilla 5.2 Parity (pv3) (+16 more)

### Community 150 - "seeAlsoUpdate.test-int.ts"
Cohesion: 0.24
Nodes (4): authHeaders(), editorFixture(), getBug(), putBug()

### Community 151 - "validateTransition"
Cohesion: 0.50
Nodes (4): Delegation outcomes, M0 — Specification and harnesses, Wave 1 (parallel), validateTransition()

### Community 152 - "scripts"
Cohesion: 0.33
Nodes (6): scripts, dev, import, seed, test:integration, test:perf

### Community 153 - "bugmailParityAlternatives.test.ts"
Cohesion: 0.29
Nodes (3): getUserPreference, sendMail, state

### Community 155 - "Importer fidelity harness (M0 task 3)"
Cohesion: 0.40
Nodes (4): Current state: reference-generated dump, Importer fidelity harness (M0 task 3), Regenerating the reference dump, Running

### Community 156 - "depTree.test-int.ts"
Cohesion: 0.17
Nodes (13): CLIENTS_DIR, execFileAsync, runCli(), runProcess(), runPython(), seedBug(), configureDot(), link() (+5 more)

### Community 158 - "M2 — Admin configuration"
Cohesion: 0.29
Nodes (7): M2 — Admin configuration, Wave 10 (depends on 33–39), Wave 11 (depends on 40, 41), Wave 12 (depends on 42, 43), Wave 7 (depends on 21; uses task 6), Wave 8 (depends on 22–29), Wave 9 (depends on 30–32)

### Community 159 - "M3 — Bug features"
Cohesion: 0.29
Nodes (7): M3 — Bug features, Wave 13 (depends on 44), Wave 14 (depends on 45–52), Wave 15 (depends on 53), Wave 16 (depends on 56–59), Wave 17 (depends on 60), Wave 18 (depends on 54–62)

### Community 160 - "scheduler.ts"
Cohesion: 0.08
Nodes (33): buildWhineMail(), BuildWhineMailInput, MAIL_ROW_CAP, WhineRow, WhineSection, claimTick(), deliveryRecipients(), MAIL_COLUMNS (+25 more)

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

### Community 176 - "Performance baseline — 100k bugs (pv3 M8 tasks 115/117)"
Cohesion: 0.40
Nodes (4): Finding and fix (task 117), Observations (not fixed), Performance baseline — 100k bugs (pv3 M8 tasks 115/117), Results

### Community 178 - "Typezilla Parallel Plan — Full Bugzilla Parity (pv2)"
Cohesion: 0.50
Nodes (3): Context for the executing session, Execution notes for the orchestrating session, Typezilla Parallel Plan — Full Bugzilla Parity (pv2)

### Community 182 - "bugVisibility.test.ts"
Cohesion: 0.24
Nodes (5): VisibilityControl, CONTROL_VALUES, distinctIds(), groupsAndOutsideUser(), userIdOutsideGroups()

### Community 184 - "cadence.ts"
Cohesion: 0.36
Nodes (6): isDue(), isoDayOfWeek(), nextDueAfter(), slotOn(), WhineScheduleSpec, daily

### Community 185 - "permissionRepository.ts"
Cohesion: 0.05
Nodes (81): errorEnvelope(), HttpError, registerErrorEnvelope(), showsDebug(), toStatus(), applyCreateParams(), BugListQuery, ListBugsOptions (+73 more)

### Community 187 - "M4 — Search, lists and reports"
Cohesion: 0.40
Nodes (5): M4 — Search, lists and reports, Wave 19 (depends on 63), Wave 20 (depends on 64–71), Wave 21 (depends on 72–75), Wave 22 (depends on 76–81)

### Community 188 - "impersonation.test.ts"
Cohesion: 0.25
Nodes (6): ADMIN, adminSession, db, impersonationSession, inject(), TARGET

### Community 192 - "fidelity.test-int.ts"
Cohesion: 0.29
Nodes (4): SQL_PATH, statusMappings, targetRows(), targetTables()

### Community 199 - "flagRepository.ts"
Cohesion: 0.07
Nodes (35): ActorContext, currentActor(), currentRequestId(), runWithActor(), storage, activityEntry(), activityValue(), addFlagExclusion() (+27 more)

## Knowledge Gaps
- **63 isolated node(s):** `RFC-4511`, `RFC-4515`, `RFC-4514`, `RFC-2865`, `RFC-6238` (+58 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 1776 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **18 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `prisma` connect `ref_vitest` to `bugService.ts`, `rpc/xmlrpc.ts`, `app.ts`, `createUser`, `ldap.ts`, `mfaPolicy.test-int.ts`, `NotFoundError`, `createApiKeyFor`, `services.test-int.ts`, `standardReportRepository.ts`, `whineParity.test-int.ts`, `repairs.ts`, `seeAlsoUpdate.test-int.ts`, `rest.ts`, `bugExportRepository.ts`, `importWriters.ts`, `jsonrpc.contract.test-int.ts`, `depTree.test-int.ts`, `ForbiddenError`, `scheduler.ts`, `bugRepository.ts`, `importRun.ts`, `mfaRepository.ts`, `ldapClient.ts`, `seriesRepository.ts`, `siteParams.ts`, `migration20-parity-fields.test-int.ts`, `routes/auth.ts`, `extensions/registry.ts`, `errors.ts`, `customFieldRepository.ts`, `permissionRepository.ts`, `errors.ts`, `requireAuth`, `import/cli.ts`, `fidelity.test-int.ts`, `recoveryAfterFailures.test-int.ts`, `flagRepository.ts`, `bugmail.ts`, `importxml.ts`, `mailQueueRetention.test-int.ts`, `buglistFormats.ts`, `emailPreferenceRepository.ts`, `updateBug`, `parse.ts`, `createTaxonomy`, `requestQueueRepository.ts`, `run.ts`, `ref_node_crypto`, `TestUser`, `workflowRepository.ts`, `userPreferenceRepository.ts`, `flagTypeAdmin.test-int.ts`, `replay.contract.test-int.ts`, `mfaLockEnforcement.test-int.ts`, `ref_mysql2`, `collectstats.ts`, `watchUserRepository.ts`, `mfaPersistence.test-int.ts`, `server.ts`?**
  _High betweenness centrality (0.087) - this node is a cross-community bridge._
- **Are the 11 inferred relationships involving `insertBug()` (e.g. with `makeBug()` and `makeBug()`) actually correct?**
  _`insertBug()` has 11 INFERRED edges - model-reasoned connections that need verification._
- **What connects `RFC-4511`, `RFC-4515`, `RFC-4514` to the rest of the system?**
  _63 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `bugService.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.043899782135076254 - nodes in this community are weakly interconnected._
- **Why does `ValidationError` connect `bugRepository.ts` to `bugService.ts`, `rpc/xmlrpc.ts`, `app.ts`, `ldap.ts`, `ref_vitest`, `NotFoundError`, `createApiKeyFor`, `tabularReport.ts`, `whineParity.test-int.ts`, `repairs.ts`, `rest.ts`, `depTree.test-int.ts`, `ForbiddenError`, `mfaRepository.ts`, `seriesRepository.ts`, `routes/auth.ts`, `errors.ts`, `customFieldRepository.ts`, `permissionRepository.ts`, `errors.ts`, `requireAuth`, `flagRepository.ts`, `buglistFormats.ts`, `paramAuth.ts`, `emailPreferenceRepository.ts`, `updateBug`, `parse.ts`, `createTaxonomy`, `ref_node_crypto`, `workflowRepository.ts`, `userPreferenceRepository.ts`, `flagTypeAdmin.test-int.ts`, `collectstats.ts`?**
  _High betweenness centrality (0.028) - this node is a cross-community bridge._
- **Should `rpc/xmlrpc.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.10104529616724739 - nodes in this community are weakly interconnected._
- **Why does `Bug` connect `FlagType` to `Bugzilla 5.2 Parity Matrix — Index`, `bugs/[id]/page.tsx`?**
  _High betweenness centrality (0.024) - this node is a cross-community bridge._