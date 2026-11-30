# Graph Report - typezilla  (2026-11-30)

## Corpus Check
- 864 files · ~590,071 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 12 file(s) not represented in the graph (top: (none) 6, .example 2, .toml 1)

## Summary
- 4984 nodes · 14899 edges · 200 communities (178 shown, 22 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 326 edges (avg confidence: 0.9)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `903de96c`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- bugService.ts
- rpc/xmlrpc.ts
- bugRepository.ts
- writers/customFields.ts
- ref_vitest
- createTaxonomy
- import/cli.ts
- firstParam
- actions.ts
- ref_vitest
- ConflictError
- compatAdapters.ts
- e2e/helpers.ts
- pv2-018 Task 8 — Extension / REST compatibility recon
- xml.ts
- ldap.ts
- tabularReport.ts
- bugs/[id]/page.tsx
- services.test-int.ts
- ReportBuilder
- shared/package.json
- whineParity.test-int.ts
- repairs.ts
- web/package.json
- rest.ts
- createApiKeyFor
- importWriters.ts
- jsonrpc.contract.test-int.ts
- permissions/index.ts
- api.ts
- bugs.ts
- search/page.tsx
- permissionRepository.ts
- mysql
- workflow.ts
- ValidationError
- importRun.ts
- attachmentTools.ts
- dependencies
- mfaRepository.ts
- 2026-11-20 — M0 Wave 1
- seeAlso/index.ts
- ldapClient.ts
- bugTokens.ts
- seriesRepository.ts
- 1.1 `/rest/*` in `apps/server/src/routes/rest.ts` (786 lines total)
- activity.test.ts
- migration20-parity-fields.test-int.ts
- routes/auth.ts
- extensions/registry.ts
- errors.ts
- helpers/db.ts
- markdown.test.ts
- customFieldRepository.ts
- bz52.web
- Typezilla Rebuild Plan
- transform/groups.ts
- requireAuth
- errors.ts
- ref_node_fs
- source/columns.ts
- customFieldRepository.test-int.ts
- schemas/customFields.ts
- shadowDb.ts
- DtdXmlSourceReader
- buildCustomFieldsSchema.test.ts
- Bugzilla 5.2 Parameter Inventory (Reference Only)
- m1Attachments.test.ts
- schemas/auth.ts
- recoveryAfterFailures.test-int.ts
- t.ts
- package.json
- bugmail.ts
- importxml.ts
- schemas/bug.ts
- steps
- bugParityUpdate.test-int.ts
- mailQueueRetention.test-int.ts
- email/page.tsx
- buglistFormats.ts
- paramAuth.ts
- Typezilla Status
- m5.ts
- emailPreferenceRepository.ts
- createCustomField
- compileChart
- parse.ts
- ImportMap
- createGroupRow
- rpc/jsonrpc.ts
- M6 Search and Bug Lists Brief
- buglistPreferencesRepository.ts
- xmlReader.ts
- devDependencies
- writers/m4.ts
- Bugzilla 5.2 WebService Method Inventory (M0 task 1c)
- Progress log
- run.ts
- buglistLong.ts
- M2 Importer Implementation Brief
- bugExportRepository.ts
- ref_node_crypto
- timeTracking.test-int.ts
- workflowRepository.ts
- bugs/page.tsx
- userPreferenceRepository.ts
- ldapClient.test.ts
- flagTypeAdmin.test-int.ts
- exports
- reports/page.tsx
- compilerOptions
- workflow/index.ts
- MysqlSourceReader
- booleanChart.ts
- resolveRecipients
- ref_mysql2
- authSecurityHardening.test-int.ts
- nav/registry.ts
- M1–M8 task index (from `docs/plans/pv3-019-parallel-plan.md`)
- mfaLockEnforcement.test-int.ts
- writers/taxonomy.ts
- compilerOptions
- mfaPersistence.test-int.ts
- bugzilla-5.2-matrix.md
- params/registry.ts
- Typezilla
- bugmailDigest.test.ts
- importPrerequisites.test-int.ts
- search/report.ts
- csv.properties.test.ts
- watchUserRepository.ts
- FlagType
- advancedSearch.test-int.ts
- resourceService.ts
- chartData.ts
- mfaPolicy.test-int.ts
- releaseCheck.ts
- Typezilla Status
- Custom Field EAV Storage
- privateOnlyBugmail.test.ts
- csvRoutes.test-int.ts
- bugmailParityPreferences.test.ts
- M0-M1 Implementation Plan
- install.sh
- whines.ts
- allowBuilds
- adminUsers.test.ts
- API contract harness (Bugzilla 5.2 parity)
- specific/page.tsx
- Typezilla Parallel Plan — Full Bugzilla 5.2 Parity (pv3)
- seeAlsoUpdate.test-int.ts
- transitions.test.ts
- scripts
- bugmailParityAlternatives.test.ts
- subpathExports.test.ts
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
- M6 — API contracts
- infra/params.ts
- migration31-auth-provider.test-int.ts
- product.ts
- M5 — Mail
- bugVisibility.test.ts
- booleanChartSchema
- cadence.ts
- getUserGroupIds
- tree/page.tsx
- M4 — Search, lists and reports
- impersonation.test.ts
- customFieldSearchPerf.test-int.ts
- enabled.test.ts
- fidelity.test-int.ts
- dataDriven.test.ts
- mail.test.ts
- bugmailParityLocalization.test.ts
- importGuard.test.ts
- @prisma/adapter-mariadb
- flagRepository.ts
- bugmail.test.ts

## God Nodes (most connected - your core abstractions)
1. `createUser()` - 249 edges
2. `prisma` - 248 edges
3. `createTaxonomy()` - 212 edges
4. `insertBug()` - 185 edges
5. `ValidationError` - 183 edges
6. `createGroupRow()` - 154 edges
7. `NotFoundError` - 150 edges
8. `buildApp()` - 142 edges
9. `addToGroup()` - 131 edges
10. `createApiKeyFor()` - 112 edges

## Surprising Connections (you probably didn't know these)
- `Remaining review follow-ups` --references--> `BugChildTable`  [INFERRED]
  docs/plans/pv3-019-execution.md → apps/server/src/sanity/queries.ts
- `Remaining review follow-ups` --references--> `BugIdColumn`  [INFERRED]
  docs/plans/pv3-019-execution.md → apps/server/src/sanity/queries.ts
- `Recon already done (paste into task prompts where noted)` --references--> `Session`  [INFERRED]
  docs/plans/pv2-018-parallel-plan.md → apps/server/src/auth/paramAuth.ts
- `3. Bug routes and response shapes` --references--> `fromBugzillaBugInput()`  [INFERRED]
  docs/plans/pv2-018-task23-compat.md → apps/server/src/routes/compatAdapters.ts
- `Wave 1 (parallel)` --references--> `validateTransition()`  [INFERRED]
  docs/plans/pv3-019-parallel-plan.md → packages/shared/src/workflow/index.ts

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

## Communities (200 total, 22 thin omitted)

### Community 0 - "bugService.ts"
Cohesion: 0.12
Nodes (41): getAttachment(), listAttachments(), listCc(), getBug(), keywordNames(), withKeywords(), withMyVote(), getDependencies() (+33 more)

### Community 1 - "rpc/xmlrpc.ts"
Cohesion: 0.09
Nodes (40): revokeApiKeyByValue(), body(), applyFieldFilters(), xmlrpcRoutes(), ANONYMOUS, bugAddComment(), bugComments(), bugGet() (+32 more)

### Community 2 - "bugRepository.ts"
Cohesion: 0.04
Nodes (77): InvalidReferenceError, MidairCollisionError, WorkflowError, runBugAfterUpdateHooks(), recordActivity(), applyBugUpdate(), applyCreateParams(), assertChangeParams() (+69 more)

### Community 3 - "writers/customFields.ts"
Cohesion: 0.09
Nodes (26): CustomFieldType, inferType(), isBoolean(), isDate(), mapFieldType(), MappedFieldType, MergedOption, mergeOptions() (+18 more)

### Community 4 - "ref_vitest"
Cohesion: 0.04
Nodes (59): buildApp(), firstHeader(), loggerConfig(), normalize(), resolveClientIp(), FIXTURES_DIR, JsonRpcCase, SeedContext (+51 more)

### Community 5 - "createTaxonomy"
Cohesion: 0.04
Nodes (70): createTaxonomy(), insertBug(), makeBugs(), setup(), file(), makeBug(), setup(), makeBug() (+62 more)

### Community 6 - "import/cli.ts"
Cohesion: 0.13
Nodes (18): CliDeps, defaultSource(), errorText(), issueLines(), legacyXml(), Out, printReport(), printWarnings() (+10 more)

### Community 7 - "firstParam"
Cohesion: 0.07
Nodes (62): Classification, ClassificationsPage(), CustomFieldsPage(), Named, FlagTypesPage(), Keyword, KeywordsPage(), ParamRow (+54 more)

### Community 8 - "actions.ts"
Cohesion: 0.09
Nodes (72): ActivatePage(), addCcAction(), addCommentAction(), addComponentWatchAction(), addDependencyAction(), addSeeAlsoAction(), adminCrud(), adoptSessionCookie() (+64 more)

### Community 9 - "ref_vitest"
Cohesion: 0.04
Nodes (56): adapter, primary, prisma, clearSentMails(), getSentMails(), MailTransport, sentMails, addCc() (+48 more)

### Community 10 - "ConflictError"
Cohesion: 0.06
Nodes (81): ConflictError, NotFoundError, deleteBug(), mapAliasConflict(), createClassification(), deleteClassification(), listClassifications(), updateClassification() (+73 more)

### Community 11 - "compatAdapters.ts"
Cohesion: 0.11
Nodes (31): applyFieldFiltersDeep(), BUG_FIELD_NAMES, BugNames, bugzillaFieldName(), camelToSnake(), formatLastChangeTime(), fromBugzillaBugInput(), HistoryEntry (+23 more)

### Community 12 - "e2e/helpers.ts"
Cohesion: 0.09
Nodes (12): getActivationToken(), ADMIN, API, loginAs(), PASSWORD, USER, bugIds, createdBugs (+4 more)

### Community 13 - "pv2-018 Task 8 — Extension / REST compatibility recon"
Cohesion: 0.12
Nodes (15): 1.2 `/rest/*` in `apps/server/src/routes/products.ts`, 1.3 Non-`/rest` in `apps/server/src/routes/auth.ts`, 1. Current HTTP surface (authoritative line numbers), 2.2 List envelope — `{data,total,limit,offset}` vs `{bugs:[...]}`, 2.3 Field naming — camelCase vs Bugzilla snake_case, 2.5 Login — `/rest/login` does not exist, 2. Cross-cutting shape deltas (the expensive ones), 3.1 Deltas that are *bugs waiting to happen* (not just shape) (+7 more)

### Community 14 - "xml.ts"
Cohesion: 0.06
Nodes (66): ATTACHMENT_CONTAINERS, ATTACHMENT_SCALARS, AttachmentRow, BUG_CONTAINERS, BUG_SCALARS, BugRow, BugzillaDtdAttachment, BugzillaDtdBug (+58 more)

### Community 15 - "ldap.ts"
Cohesion: 0.12
Nodes (19): filterAttributes(), LdapFilter, matchesFilter(), parseLdapFilter(), parseOne(), unescapeValue(), values(), attribute() (+11 more)

### Community 16 - "tabularReport.ts"
Cohesion: 0.12
Nodes (27): parseChart(), tabularQuery, tabularReportRoutes(), aggregateRows(), chartHeight(), crc32(), CRC_TABLE, csvEscape() (+19 more)

### Community 17 - "bugs/[id]/page.tsx"
Cohesion: 0.05
Nodes (57): dependencies, next@^16.4.6, react@^19.3.1, react-dom@^19.3.1, CustomFieldInputs(), Comment(), CommentBody(), CommentData (+49 more)

### Community 18 - "services.test-int.ts"
Cohesion: 0.08
Nodes (8): Auth, authed(), ENV_VARS, makeBug(), makeMailedBug(), PARAMS, radiusAccept(), startRadiusServer()

### Community 19 - "ReportBuilder"
Cohesion: 0.05
Nodes (24): EntityCounts, ImportReport, ImportWarning, ReportBuilder, harness(), loadParamsWriter(), loadValuesTransform(), loadValuesWriter() (+16 more)

### Community 20 - "shared/package.json"
Cohesion: 0.19
Nodes (12): dependencies, zod@^4.6.7, devDependencies, fast-check@^4.10.2, @types/node@^26.6.6, typescript@^5.9.3, name, private (+4 more)

### Community 21 - "whineParity.test-int.ts"
Cohesion: 0.07
Nodes (21): addComponentWatch(), Taxonomy, recipients(), Seed, seed(), apiUser(), BINARY, MailOptions (+13 more)

### Community 22 - "repairs.ts"
Cohesion: 0.09
Nodes (32): claimable(), createEnvTransport(), deliver(), flushMailQueue(), getTransport(), isOn(), readParam(), send() (+24 more)

### Community 23 - "web/package.json"
Cohesion: 0.12
Nodes (20): @typezilla/shared@workspace:*, devDependencies, mysql2@^3.24.6, @playwright/test@^1.64.1, @types/node@^26.6.5, @types/react@^19.3.0, @types/react-dom@^19.3.0, typescript@^5.9.3 (+12 more)

### Community 24 - "rest.ts"
Cohesion: 0.03
Nodes (66): withSeeAlso(), assertVisibilityValue(), BUG_COLUMN, createFieldValue(), deleteFieldValue(), findOrThrow(), listFieldValues(), updateFieldValue() (+58 more)

### Community 25 - "createApiKeyFor"
Cohesion: 0.04
Nodes (30): createApiKeyFor(), authed(), apiHeaders(), authHeaders(), actor(), Actor, actor(), ensureInsiderGroup() (+22 more)

### Community 26 - "importWriters.ts"
Cohesion: 0.13
Nodes (28): bugBatch(), Ctx, fetchFixtureBlob(), FIXTURE_BLOBS, importAttachments(), importBugs(), importTaxonomy(), importThroughBugs() (+20 more)

### Community 27 - "jsonrpc.contract.test-int.ts"
Cohesion: 0.17
Nodes (14): ContractCase, ContractFixture, loadFixtures(), normalizeVolatile(), typezillaPath(), VOLATILE, VOLATILE_KEYS, ADMIN (+6 more)

### Community 28 - "permissions/index.ts"
Cohesion: 0.12
Nodes (17): M1 — Security and data model, Wave 2 (depends on 3, 5, 7), Wave 3 (depends on 8–13), Wave 4 (depends on 14, 15), Wave 5 (depends on 17), Wave 6 (depends on 16–20), BugVisibilityContext, canSeeBug() (+9 more)

### Community 29 - "api.ts"
Cohesion: 0.05
Nodes (34): config, GET(), GET(), FORMATS, GET(), FORMATS, GET(), ImpersonationBanner() (+26 more)

### Community 30 - "bugs.ts"
Cohesion: 0.10
Nodes (25): ActivityLookups, ActivityRow, EMAIL_FIELDS, mapActivity(), BugRow, attachIdFromExtraData(), CommentRow, CommentTagRow (+17 more)

### Community 31 - "search/page.tsx"
Cohesion: 0.11
Nodes (17): AttachmentPage(), SiblingPatch, ToolAttachment, ToolsResponse, BugRow, RunSavedSearchPage(), AdvancedSearchForm(), AdvancedSearchFormProps (+9 more)

### Community 32 - "permissionRepository.ts"
Cohesion: 0.05
Nodes (62): assertAttachmentSize(), assertAttachmentVisible(), authorizeAttachmentEdit(), deleteAttachment(), FIELD_NAMES, isAdminMember(), markObsolete(), setObsolete() (+54 more)

### Community 33 - "mysql"
Cohesion: 0.05
Nodes (37): context, dockerfile, mailpit, mysql, DATABASE_URL, HOST, MYSQL_DATABASE, MYSQL_PASSWORD (+29 more)

### Community 34 - "workflow.ts"
Cohesion: 0.09
Nodes (16): BugLookups, mapBug(), mapBugTime(), MappedSeeAlso, SeeAlsoRow, KNOWN_RESOLUTIONS, KNOWN_STATUSES, mapResolution() (+8 more)

### Community 35 - "ValidationError"
Cohesion: 0.08
Nodes (36): applyCcs(), bugIdFromField(), CommittedEmailIn, EmailActor, EmailInResult, KNOWN_FIELDS, parsePrivateFlag(), processEmailMessage() (+28 more)

### Community 36 - "importRun.ts"
Cohesion: 0.08
Nodes (30): failingSource(), fakeSource(), FakeSourceOptions, fullColumns(), Row, SchemaColumn, FROZEN, importOptions() (+22 more)

### Community 37 - "attachmentTools.ts"
Cohesion: 0.06
Nodes (49): CodedHttpError, AttachmentBaseConfig, AttachmentBaseRequest, buildAppBaseRedirect(), buildAttachmentBaseRedirect(), DEFAULT_PORTS, isAttachmentBaseHost(), sameHost() (+41 more)

### Community 38 - "dependencies"
Cohesion: 0.09
Nodes (23): dependencies, bcrypt@^6.0.0, fastify@^5.12.7, @fastify/cookie@^11.1.3, @fastify/rate-limit@^11.2.1, @fastify/swagger@^9.9.2, @fastify/swagger-ui@^6.1.2, fastify-type-provider-zod@^7.0.0 (+15 more)

### Community 39 - "mfaRepository.ts"
Cohesion: 0.12
Nodes (35): base32Decode(), base32Encode(), generateTotpSecret(), otpauthUrl(), totpAt(), RFC-6238, verifyTotp(), verifyTotpStep() (+27 more)

### Community 40 - "2026-11-20 — M0 Wave 1"
Cohesion: 0.09
Nodes (21): 2026-11-20 — M0 Wave 1, M1 execution and first gate, M2 implementation and working gate, M3 hardening wave and milestone gate (2026-11-25), Next work, Next work, pv3 execution log, pv3 M4 gate — PASS (2026-11-27) (+13 more)

### Community 41 - "seeAlso/index.ts"
Cohesion: 0.26
Nodes (12): classifyTracker(), invalid(), isSeeAlsoUrl(), NormalizedSeeAlsoUrl, normalizeSeeAlsoUrl(), positiveInt(), seeAlsoMutationBodySchema, seeAlsoReplacementSchema (+4 more)

### Community 42 - "ldapClient.ts"
Cohesion: 0.15
Nodes (19): bind(), boundConnections, cacheKey(), Connection, encodeLength(), enumerated(), integer(), ldapMessage() (+11 more)

### Community 43 - "bugTokens.ts"
Cohesion: 0.18
Nodes (20): assertTokenSecretConfigured(), canonicalIds(), decode(), encode(), expiresAt(), issueMassToken(), issueUpdateToken(), resolveTokenSecret() (+12 more)

### Community 44 - "seriesRepository.ts"
Cohesion: 0.12
Nodes (37): CollectResult, collectStats(), isRealCalendarDate(), lockName(), OLD_DATASETS, OPEN_DATASETS, RESOLVED_DATASETS, runCollection() (+29 more)

### Community 45 - "1.1 `/rest/*` in `apps/server/src/routes/rest.ts` (786 lines total)"
Cohesion: 0.16
Nodes (16): removeCc(), withCustomFields(), castVote(), CastVoteResult, getVoteState(), mapTxError(), removeVote(), VoteState (+8 more)

### Community 46 - "activity.test.ts"
Cohesion: 0.12
Nodes (10): ACTIVITY_FIELD_NAMES, UPDATABLE_FIELDS, fields, lookups, row, users, load(), collectWarnings() (+2 more)

### Community 47 - "migration20-parity-fields.test-int.ts"
Cohesion: 0.40
Nodes (4): migrationDirs(), MIGRATIONS_DIR, SCRATCH_DB, seedAtMigration19()

### Community 48 - "routes/auth.ts"
Cohesion: 0.09
Nodes (43): applyRegistrationPolicy(), Complexity, COMPLEXITY_RULES, configuredComplexity(), loginPasswordNeedsChange(), parseRegexpParam(), sessionCookieSettings(), ldapOverrides() (+35 more)

### Community 49 - "extensions/registry.ts"
Cohesion: 0.10
Nodes (17): bugAfterUpdate, BugAfterUpdateContext, bugBeforeUpdate, BugBeforeUpdateContext, HookHandler, hooks, HookUnregister, HookVetoError (+9 more)

### Community 50 - "errors.ts"
Cohesion: 0.11
Nodes (28): addDependency(), applyCreateDependencies(), buildDirectionTree(), deepestLevel(), DependencyTree, DependencyTreeNode, DependencyTreeOptions, expandNode() (+20 more)

### Community 51 - "helpers/db.ts"
Cohesion: 0.08
Nodes (26): mysql-memory-server@^1.17.0, bootStandalone(), bootWorkerDb(), closeTruncateConnection(), createCachedConnect(), defaultDeps, MySQLDB, resolveWorkerId() (+18 more)

### Community 52 - "markdown.test.ts"
Cohesion: 0.31
Nodes (10): codeToken(), escapeHtml(), isBlockStart(), renderBlocks(), renderCommentMarkdown(), renderInline(), renderLinks(), stripDangerousMarkup() (+2 more)

### Community 53 - "customFieldRepository.ts"
Cohesion: 0.13
Nodes (18): afterValue(), beforeValue(), CustomFieldOptionPatch, customFieldOptionPatchSchema, CustomFieldOptionView, CustomFieldPatch, customFieldPatchSchema, CustomValueChange (+10 more)

### Community 54 - "bz52.web"
Cohesion: 0.09
Nodes (22): context, dockerfile, build, environment, image, tmpfs, volumes, build (+14 more)

### Community 55 - "Typezilla Rebuild Plan"
Cohesion: 0.09
Nodes (18): Permission Engine Design, Typezilla Rebuild Plan, Monorepo Layout, Test Strategy, Bug Workflow State Machine, M2 Identity and Sessions Brief, Permission Property Invariants, M3 Permission Engine Brief (+10 more)

### Community 56 - "transform/groups.ts"
Cohesion: 0.19
Nodes (13): CONTROL_VALUES, flattenGroups(), GroupGroupRow, GroupRow, mapGroup(), mapGroupName(), UserGroupRow, mapUser() (+5 more)

### Community 57 - "requireAuth"
Cohesion: 0.05
Nodes (60): fastify, FastifyRequest, requireAuth(), resolveUser(), DISPLAY_PARAMS, escapeHtml(), fastify, FastifyRequest (+52 more)

### Community 58 - "errors.ts"
Cohesion: 0.12
Nodes (24): BUGZILLA_REST_DOC, BugzillaWsError, assertInvolved(), BUG_SELECT, BugUserLastVisitRow, getLastVisit(), getLastVisits(), insiderEmails() (+16 more)

### Community 59 - "ref_node_fs"
Cohesion: 0.05
Nodes (27): FeatureRouteModule, featureRoutes(), loadFeatureRouteModules(), fixtureDir, readme, FIXTURE_README, README, compose() (+19 more)

### Community 60 - "source/columns.ts"
Cohesion: 0.08
Nodes (22): existing(), EXPECTED_CHARSET, ids(), PreflightResult, runPreflight(), COLUMN_ALTERNATES, OPTIONAL_FIELDDEFS_COLUMNS, OPTIONAL_SOURCE_COLUMNS (+14 more)

### Community 61 - "customFieldRepository.test-int.ts"
Cohesion: 0.22
Nodes (13): addCustomFieldOption(), assertField(), assertProductsExist(), assertVisibilityControl(), invalidate(), listApplicableCustomFields(), listCustomFields(), optionView() (+5 more)

### Community 62 - "schemas/customFields.ts"
Cohesion: 0.13
Nodes (15): CUSTOM_FIELD_TYPES, CustomFieldInput, customFieldInputSchema, customFieldNameSchema, CustomFieldOptionInput, customFieldOptionInputSchema, CustomFieldType, customFieldTypeSchema (+7 more)

### Community 63 - "shadowDb.ts"
Cohesion: 0.17
Nodes (12): prisma@^7.10.1, getDatabaseUrl(), registerInfraEffects(), clients, closeShadowClients(), runWithShadow(), SHADOW_MODELS, shadowClientFor() (+4 more)

### Community 64 - "DtdXmlSourceReader"
Cohesion: 0.17
Nodes (3): decimal2(), DtdXmlSourceReader, SourceRow

### Community 65 - "buildCustomFieldsSchema.test.ts"
Cohesion: 0.20
Nodes (10): buildCustomFieldsSchema(), isClear(), all, create(), due, flag, tags, team (+2 more)

### Community 66 - "Bugzilla 5.2 Parameter Inventory (Reference Only)"
Cohesion: 0.11
Nodes (19): Bugzilla 5.2 Parameter Inventory (Reference Only), Counts, Panel: Admin (`Bugzilla/Config/Admin.pm`, sortkey 200) — 4 parameters, Panel: Advanced (`Bugzilla/Config/Advanced.pm`, sortkey 1700) — 4 parameters, Panel: Attachment (`Bugzilla/Config/Attachment.pm`, sortkey 400) — 5 parameters, Panel: Auth (`Bugzilla/Config/Auth.pm`, sortkey 300) — 14 parameters, Panel: BugChange (`Bugzilla/Config/BugChange.pm`, sortkey 500) — 7 parameters, Panel: BugFields (`Bugzilla/Config/BugFields.pm`, sortkey 600) — 10 parameters (+11 more)

### Community 67 - "m1Attachments.test.ts"
Cohesion: 0.23
Nodes (7): AttachmentRow, mapAttachment(), AttachmentInput, writeAttachment(), lookups, lookups, row

### Community 68 - "schemas/auth.ts"
Cohesion: 0.17
Nodes (13): activateSchema, createApiKeySchema, emailChangeSchema, forgotPasswordSchema, LoginInput, loginSchema, passwordPolicy(), RegisterInput (+5 more)

### Community 69 - "recoveryAfterFailures.test-int.ts"
Cohesion: 0.12
Nodes (19): base32Decode(), codeFor(), enrollAndActivate(), fourWrongTotp(), passwordLoginForMfa(), post(), STEP, T0 (+11 more)

### Community 70 - "t.ts"
Cohesion: 0.12
Nodes (18): FeatureCatalog, loadFeatureCatalogs(), mergeFeatureCatalogs(), here, referencedKeys(), SRC_ROOTS, tsFiles(), Catalog (+10 more)

### Community 71 - "package.json"
Cohesion: 0.12
Nodes (17): devDependencies, typescript@^5.9.3, vitest@^5.0.5, typescript, vitest, name, packageManager, private (+9 more)

### Community 72 - "bugmail.ts"
Cohesion: 0.07
Nodes (38): runMailBeforeSendHooks(), BugChange, claimableDigest(), determineEvents(), DigestEntry, digestSchedulerEnabled(), escapeHtml(), EventType (+30 more)

### Community 73 - "importxml.ts"
Cohesion: 0.22
Nodes (6): DtdWarning, Prisma, ResolvedAttachment, ResolvedBug, ResolvedComment, ResolvedFlag

### Community 74 - "schemas/bug.ts"
Cohesion: 0.12
Nodes (8): alias, CreateBugInput, createBugSchema, isoDate, timeInputSchema, validPayload, base, validBug

### Community 75 - "steps"
Cohesion: 0.09
Nodes (28): runs-on, steps, jobs, e2e, security, test, name, on (+20 more)

### Community 76 - "bugParityUpdate.test-int.ts"
Cohesion: 0.16
Nodes (6): listActivity(), setup(), setupOutsider(), authed(), keywordActivity(), makeBug()

### Community 77 - "mailQueueRetention.test-int.ts"
Cohesion: 0.13
Nodes (19): cutoffFor(), parseRetentionDays(), pruneMailQueue(), prunePendingDigestEntries(), pruneWhineNagState(), retentionEnabled(), runRetention(), startRetentionScheduler() (+11 more)

### Community 78 - "email/page.tsx"
Cohesion: 0.25
Nodes (8): DELIVERY_LABEL_KEYS, DELIVERY_SETTINGS, eventLabel(), MATRIX_EVENT_ROWS, ProfileEmailPage(), ROLE_COLUMNS, ROLE_KEYS, UserPreference

### Community 79 - "buglistFormats.ts"
Cohesion: 0.14
Nodes (24): baseUrlFor(), buglistFormatRoutes(), contentType(), Format, formatQuery, FORMATS, parseChart(), REQUIRED_COLUMNS (+16 more)

### Community 80 - "paramAuth.ts"
Cohesion: 0.09
Nodes (25): AuthProvider, fastify, FastifyInstance, getAuthProvider(), ldapEnvConfig(), parseRoleMap(), LDAP_PARAMS, RADIUS_PARAMS (+17 more)

### Community 81 - "Typezilla Status"
Cohesion: 0.17
Nodes (11): M1 Parity Fields and Audit Completeness, M2 Bugzilla 5 Importer, M4 Reports and Whining, M5 Voting, Post-v1 Implementation Plan, M4 Outcome Notes, M4 Reports and Whining Brief, M5 Review Follow-ups (+3 more)

### Community 82 - "m5.ts"
Cohesion: 0.11
Nodes (20): Condition, FIELDS, IGNORED, NamedQueryRow, ComponentWatchRow, EmailSettingRow, M5Input, M5Rows (+12 more)

### Community 83 - "emailPreferenceRepository.ts"
Cohesion: 0.12
Nodes (22): assertMatrixCellKey(), getMatrixPreference(), getPreferences(), isGlobalEvent(), isMatrixEvent(), legacyEventName(), MATRIX_CELLS, matrixCellKey() (+14 more)

### Community 84 - "createCustomField"
Cohesion: 0.22
Nodes (9): createCustomField(), mkFields(), mkFields(), cfActivity(), mkBool(), mkDate(), mkMulti(), mkSelect() (+1 more)

### Community 85 - "compileChart"
Cohesion: 0.13
Nodes (13): compileChart(), OPERATORS, one(), single(), chart, condition, field, operator (+5 more)

### Community 86 - "parse.ts"
Cohesion: 0.09
Nodes (37): EmailCliDeps, Out, runEmailCli(), RFC-2822, collectParts(), decodeAttachmentBody(), decodeQuotedPrintable(), decodeText() (+29 more)

### Community 88 - "createGroupRow"
Cohesion: 0.04
Nodes (76): createAttachment(), addComment(), setSystemParameter(), FIXTURES_DIR, grantAdmin(), grantEditbugs(), referenceTaxonomyTuple(), SeedContext (+68 more)

### Community 89 - "rpc/jsonrpc.ts"
Cohesion: 0.15
Nodes (15): jsonrpcRoutes(), asParam(), Handler, handlers, idList(), JsonRpcError, JsonRpcRequest, JsonRpcResponse (+7 more)

### Community 90 - "M6 Search and Bug Lists Brief"
Cohesion: 0.15
Nodes (9): Whine Scheduler, Boolean Chart Query Builder, CSV Export Function, Quicksearch Parser, Saved Searches, M6 Search and Bug Lists Brief, CSV Export, Grouped-Count Reports (+1 more)

### Community 91 - "buglistPreferencesRepository.ts"
Cohesion: 0.18
Nodes (12): BuglistPreferences, BuglistPreferencesPatch, BuglistSortKey, decodeColumns(), decodeSort(), getBuglistPreferences(), updateBuglistPreferences(), buglistPreferencesRoutes() (+4 more)

### Community 92 - "xmlReader.ts"
Cohesion: 0.15
Nodes (4): XmlSourceReader, DEFAULT_KEYWORD_IDS, DependencyRow, ParsedBug

### Community 93 - "devDependencies"
Cohesion: 0.13
Nodes (18): @fastify/multipart@^10.1.5, @prisma/client@^7.10.1, devDependencies, @apidevtools/swagger-parser@^13.1.0, @types/bcrypt@^6.0.0, @types/nodemailer@^8.0.2, typescript@^5.9.3, vitest@^5.0.5 (+10 more)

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
Cohesion: 0.10
Nodes (33): PreflightError, DRY_RUN_TABLES, ImportStageError, runImport(), mapCommentTags(), mapFlagTarget(), mapGroupInheritance(), planParameters() (+25 more)

### Community 98 - "buglistLong.ts"
Cohesion: 0.24
Nodes (11): buglistLongHtml(), fieldRow(), LongBug, LongBugAttachment, LongBugComment, truncationNote(), buglistTimeSummaryHtml(), formatTime() (+3 more)

### Community 99 - "M2 Importer Implementation Brief"
Cohesion: 0.18
Nodes (9): Bugzilla 5 Test Fixture, Golden Import Snapshot, ImportMap Id Mapping, Import Report, M2 Importer Implementation Brief, M2 Outcome Notes, Import Preflight Checks, Source Charset Modes (+1 more)

### Community 100 - "bugExportRepository.ts"
Cohesion: 0.11
Nodes (28): AttachmentRow, CommentRow, findBug(), FlagRow, formatDateOnly(), isInsider(), loadBugExport(), toBuffer() (+20 more)

### Community 101 - "ref_node_crypto"
Cohesion: 0.15
Nodes (18): INVALID_CREDENTIALS, isLocalAccount(), signInDirectoryAccount(), authenticateRadius(), loginInput, RadiusConfig, attribute(), hidePassword() (+10 more)

### Community 102 - "timeTracking.test-int.ts"
Cohesion: 0.08
Nodes (22): TestUser, changeEmail(), failLogins(), login(), loginAsAdmin(), mailTo(), post(), T0 (+14 more)

### Community 103 - "workflowRepository.ts"
Cohesion: 0.18
Nodes (15): assertNoStrandedBugs(), getWorkflowDefinition(), pairKey(), saveWorkflowDefinition(), WorkflowDb, DEFAULT_WORKFLOW, ParsedWorkflowDefinition, statusDefSchema (+7 more)

### Community 104 - "bugs/page.tsx"
Cohesion: 0.17
Nodes (14): BugRow, MassChangeTable(), BugListPage(), BuglistPreferences, columnsParam(), resolveColumns(), resolveSort(), SortKey (+6 more)

### Community 105 - "userPreferenceRepository.ts"
Cohesion: 0.12
Nodes (31): BUG_SELECT, listPersonalBugs(), listPersonalRequests(), listPersonalVotes(), Paged, PersonalBugRole, PersonalBugRow, PersonalRequestRole (+23 more)

### Community 106 - "ldapClient.test.ts"
Cohesion: 0.33
Nodes (12): encodeLength(), enumerated(), ldapMessage(), ldapResult(), octetString(), parseChildren(), parseTlv(), SearchEvent (+4 more)

### Community 107 - "flagTypeAdmin.test-int.ts"
Cohesion: 0.07
Nodes (14): createVersion(), duplicateFixture(), MoveFixture, moveFixture(), apiUser(), BINARY, MailOptions, SERVER_DIR (+6 more)

### Community 108 - "exports"
Cohesion: 0.15
Nodes (13): exports, ./charts/tabularReport, ./i18n, ./import/xml, ./params, ./patch, ./permissions, ./permissions/bugVisibility (+5 more)

### Community 109 - "reports/page.tsx"
Cohesion: 0.13
Nodes (16): GROUP_BY_FIELDS, Report, ReportGroup, ReportsPage(), SavedSearch, TabularPage, TabularTable, TimeReport (+8 more)

### Community 110 - "compilerOptions"
Cohesion: 0.18
Nodes (10): compilerOptions, allowJs, incremental, jsx, moduleResolution, plugins, exclude, extends (+2 more)

### Community 111 - "workflow/index.ts"
Cohesion: 0.18
Nodes (9): Corrections made during orchestrator verification, BugStatus, REOPEN_TARGETS, Resolution, RESOLVED_STATUSES, validateResolution(), ValidationResult, NEEDS (+1 more)

### Community 112 - "MysqlSourceReader"
Cohesion: 0.22
Nodes (4): isCfName(), MysqlSourceReader, q(), SchemaInfo

### Community 113 - "booleanChart.ts"
Cohesion: 0.12
Nodes (22): BooleanChartGroup, BugWhere, ChartField, compileCondition(), compileConditionLeaf(), compileCustomCondition(), Condition, conditionSchema (+14 more)

### Community 114 - "resolveRecipients"
Cohesion: 0.23
Nodes (8): ComponentWatcher, RecipientOptions, resolveRecipients(), bug, recipientsFor(), base, base, Wave 2 (depends on 1 — green for wave-1 behaviors; builders need their red tests to exist)

### Community 115 - "ref_mysql2"
Cohesion: 0.05
Nodes (49): FIXTURE_DIR, fixtureDbName(), loadBugzillaFixture(), scratchDbName(), startMysqlOnceForWorker(), BRIEF_TABLES, Fixture, load() (+41 more)

### Community 116 - "authSecurityHardening.test-int.ts"
Cohesion: 0.24
Nodes (9): base32Decode(), codeFor(), enrollAndActivate(), passwordLoginForMfa(), post(), STEP, T0, totpAt() (+1 more)

### Community 117 - "nav/registry.ts"
Cohesion: 0.36
Nodes (6): navItems, loadNavItems(), NavItemModule, navItemsFor(), NavAudience, NavItem

### Community 118 - "M1–M8 task index (from `docs/plans/pv3-019-parallel-plan.md`)"
Cohesion: 0.20
Nodes (10): M0 — Specification and harnesses (tasks 1–7), M1–M8 task index (from `docs/plans/pv3-019-parallel-plan.md`), M1 — Security and data model (tasks 8–21), M2 — Admin configuration (tasks 22–44), M3 — Bug features (tasks 45–63), M4 — Search, lists and reports (tasks 64–82), M5 — Mail (tasks 83–94), M6 — API contracts (tasks 95–107) (+2 more)

### Community 119 - "mfaLockEnforcement.test-int.ts"
Cohesion: 0.26
Nodes (10): base32Decode(), codeFor(), enrollAndActivate(), lockOutViaWrongTotp(), passwordLoginForMfa(), post(), STEP, T0 (+2 more)

### Community 120 - "writers/taxonomy.ts"
Cohesion: 0.08
Nodes (34): FlagRow, FlagTargetRow, FlagTypeRow, mapFlag(), mapFlagType(), mapControlValue(), diffVisibility(), GroupControlRow (+26 more)

### Community 121 - "compilerOptions"
Cohesion: 0.20
Nodes (9): compilerOptions, esModuleInterop, forceConsistentCasingInFileNames, module, moduleResolution, noEmit, skipLibCheck, strict (+1 more)

### Community 122 - "mfaPersistence.test-int.ts"
Cohesion: 0.14
Nodes (15): headerName(), headerValue(), resolveEnvUser(), USER_SELECT, AUTH_PROVIDER_ENV, base32Decode(), challengeRow(), codeFor() (+7 more)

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

### Community 127 - "importPrerequisites.test-int.ts"
Cohesion: 0.07
Nodes (23): CORE_GROUPS, ensureCoreGroups(), runSeed(), SEED_PASSWORD, USER_PREFERENCE_CATALOG, StartOptions, startServer(), startMysqlOnce() (+15 more)

### Community 128 - "search/report.ts"
Cohesion: 0.29
Nodes (7): FieldDef, GROUP_BY_FIELDS, GROUPABLE_CUSTOM_TYPES, groupRows(), ReportGroup, validateGroupBy(), defs

### Community 129 - "csv.properties.test.ts"
Cohesion: 0.23
Nodes (6): bugsToCSV(), cell(), RFC-4180, cell, RFC-4180, RFC-4180

### Community 130 - "watchUserRepository.ts"
Cohesion: 0.46
Nodes (5): WatchError, addWatch(), getWatchers(), getWatching(), removeWatch()

### Community 131 - "FlagType"
Cohesion: 0.19
Nodes (13): FlagType, Component, Named, Bug, Assessment progress, Bugzilla 5.2 Parity Matrix — Index, Fragment summary, Owning milestone/task explanation (+5 more)

### Community 132 - "advancedSearch.test-int.ts"
Cohesion: 0.22
Nodes (5): auth(), bugList(), meta(), STANDARD_OPERATORS, ENV_VARS

### Community 133 - "resourceService.ts"
Cohesion: 0.21
Nodes (18): toBugzillaField(), toBugzillaProduct(), wrapFields(), wrapUsers(), BUGZILLA_VERSION, getProduct(), getUser(), getUsers() (+10 more)

### Community 134 - "chartData.ts"
Cohesion: 0.27
Nodes (8): buildChartData(), ChartInput, ChartOutput, ChartPoint, epochDay(), isCollectionDue(), ChartInput, Point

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

### Community 140 - "csvRoutes.test-int.ts"
Cohesion: 0.05
Nodes (14): authed(), cleanupProductIds, authHeaders(), seedShapes(), authed(), cleanupProductIds, chart, createSearch() (+6 more)

### Community 141 - "bugmailParityPreferences.test.ts"
Cohesion: 0.17
Nodes (7): events, EVT, getPreferencesForUsers, REL, roles, sendMail, state

### Community 142 - "M0-M1 Implementation Plan"
Cohesion: 0.29
Nodes (5): M0-M1 Implementation Brief, mysql-memory-server Integration Testing, BugActivity Audit Rows, M0-M1 Implementation Plan, truncateAll Per-test Reset

### Community 143 - "install.sh"
Cohesion: 0.52
Nodes (6): die(), info(), prompt(), install.sh script, success(), warn()

### Community 145 - "allowBuilds"
Cohesion: 0.29
Nodes (6): allowBuilds, bcrypt, esbuild, prisma, @prisma/engines, packages

### Community 146 - "adminUsers.test.ts"
Cohesion: 0.25
Nodes (6): ADMIN, adminSession, db, inject(), plebSession, USER

### Community 147 - "API contract harness (Bugzilla 5.2 parity)"
Cohesion: 0.29
Nodes (6): API contract harness (Bugzilla 5.2 parity), Fixtures, Layout, Real clients (XML-RPC, JSON-RPC and REST), Recording fixtures from the live 5.2 reference, Running the replay (offline, deterministic)

### Community 148 - "specific/page.tsx"
Cohesion: 0.29
Nodes (7): BugRow, CLOSED_STATUSES, Comment, commentWordsMatch(), MetaProduct, OPEN_STATUSES, SpecificBugSearchPage()

### Community 149 - "Typezilla Parallel Plan — Full Bugzilla 5.2 Parity (pv3)"
Cohesion: 0.14
Nodes (13): M0 — Specification and harnesses, M7 — Importer and XML completeness, M8 — Final checks, Risks and mitigations, Rules for every subagent prompt, Scope and acceptance criteria, Typezilla Parallel Plan — Full Bugzilla 5.2 Parity (pv3), Wave 1 (parallel) (+5 more)

### Community 150 - "seeAlsoUpdate.test-int.ts"
Cohesion: 0.24
Nodes (4): authHeaders(), editorFixture(), getBug(), putBug()

### Community 151 - "transitions.test.ts"
Cohesion: 0.25
Nodes (7): Delegation outcomes, TRANSITIONS, validateTransition(), ALL, EXPECTED, invalidPairs, validPairs

### Community 152 - "scripts"
Cohesion: 0.40
Nodes (5): scripts, dev, import, seed, test:integration

### Community 153 - "bugmailParityAlternatives.test.ts"
Cohesion: 0.29
Nodes (3): getUserPreference, sendMail, state

### Community 154 - "subpathExports.test.ts"
Cohesion: 0.29
Nodes (4): DEFAULT_COLUMNS, SORTABLE_COLUMNS, sortColumnsQuerySchema, sortDirectionsQuerySchema

### Community 155 - "Importer fidelity harness (M0 task 3)"
Cohesion: 0.40
Nodes (4): Current state: reference-generated dump, Importer fidelity harness (M0 task 3), Regenerating the reference dump, Running

### Community 156 - "depTree.test-int.ts"
Cohesion: 0.12
Nodes (19): CLIENTS_DIR, execFileAsync, runCli(), runProcess(), runPython(), seedBug(), configureDot(), link() (+11 more)

### Community 158 - "M2 — Admin configuration"
Cohesion: 0.29
Nodes (7): M2 — Admin configuration, Wave 10 (depends on 33–39), Wave 11 (depends on 40, 41), Wave 12 (depends on 42, 43), Wave 7 (depends on 21; uses task 6), Wave 8 (depends on 22–29), Wave 9 (depends on 30–32)

### Community 159 - "M3 — Bug features"
Cohesion: 0.29
Nodes (7): M3 — Bug features, Wave 13 (depends on 44), Wave 14 (depends on 45–52), Wave 15 (depends on 53), Wave 16 (depends on 56–59), Wave 17 (depends on 60), Wave 18 (depends on 54–62)

### Community 160 - "scheduler.ts"
Cohesion: 0.10
Nodes (30): getPreferencesForUsers(), buildWhineMail(), BuildWhineMailInput, MAIL_ROW_CAP, WhineRow, WhineSection, claimTick(), deliveryRecipients() (+22 more)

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

### Community 176 - "M6 — API contracts"
Cohesion: 0.29
Nodes (7): M6 — API contracts, Wave 28 (depends on 94; extends task 2), Wave 29 (depends on 95–99), Wave 30 (depends on 100), Wave 31 (depends on 102, 103), Wave 32 (depends on 104, 105), Wave 33 (depends on 101, 106)

### Community 177 - "infra/params.ts"
Cohesion: 0.40
Nodes (5): INFRA_PARAMS, InfraParams, loadInfraParams(), perRequest, readInfraParams()

### Community 178 - "migration31-auth-provider.test-int.ts"
Cohesion: 0.40
Nodes (5): dirs(), migrateAll(), MIGRATIONS_DIR, SCHEMA_FILE, SCRATCH_DB

### Community 179 - "product.ts"
Cohesion: 0.25
Nodes (8): createProductSchema, GROUP_CONTROLS, groupControlSchema, productGroupControlSchema, votePolicySchema, BugVoteCount, castVoteSchema, INT32_MAX

### Community 180 - "M5 — Mail"
Cohesion: 0.33
Nodes (6): M5 — Mail, Wave 23 (depends on 82), Wave 24 (depends on 83–87), Wave 25 (depends on 88), Wave 26 (depends on 89), Wave 27 (depends on 90–93)

### Community 182 - "bugVisibility.test.ts"
Cohesion: 0.15
Nodes (8): BugVisibilityContext, CONTROL_VALUES, distinctIds(), groupsAndOutsideUser(), userIdOutsideGroups(), Ctx, ctx(), reporterAndCc()

### Community 183 - "booleanChartSchema"
Cohesion: 0.21
Nodes (8): booleanChartSchema, CHART_FIELDS, clausesToConditions(), clauseToConditions(), clauseToGroups(), quickSearchToChart(), resolveOperator(), TIME_FIELDS

### Community 184 - "cadence.ts"
Cohesion: 0.36
Nodes (6): isDue(), isoDayOfWeek(), nextDueAfter(), slotOn(), WhineScheduleSpec, daily

### Community 185 - "getUserGroupIds"
Cohesion: 0.05
Nodes (86): ForbiddenError, errorEnvelope(), HttpError, registerErrorEnvelope(), showsDebug(), toStatus(), BugListQuery, compileBugWhere() (+78 more)

### Community 186 - "tree/page.tsx"
Cohesion: 0.50
Nodes (4): BugTreePage(), DependencyTree, TreeBranch(), TreeNode

### Community 187 - "M4 — Search, lists and reports"
Cohesion: 0.40
Nodes (5): M4 — Search, lists and reports, Wave 19 (depends on 63), Wave 20 (depends on 64–71), Wave 21 (depends on 72–75), Wave 22 (depends on 76–81)

### Community 188 - "impersonation.test.ts"
Cohesion: 0.25
Nodes (6): ADMIN, adminSession, db, impersonationSession, inject(), TARGET

### Community 190 - "enabled.test.ts"
Cohesion: 0.50
Nodes (3): ENV_KEYS, load(), saved

### Community 192 - "fidelity.test-int.ts"
Cohesion: 0.29
Nodes (4): SQL_PATH, statusMappings, targetRows(), targetTables()

### Community 195 - "bugmailParityLocalization.test.ts"
Cohesion: 0.29
Nodes (4): instant, sendLocalizedMail(), sendMail, state

### Community 196 - "importGuard.test.ts"
Cohesion: 0.33
Nodes (5): findForbiddenImports(), IMPORT_DIR, specifiers(), tsFiles(), WORKFLOW_VALIDATORS

### Community 199 - "flagRepository.ts"
Cohesion: 0.11
Nodes (30): ActorContext, currentActor(), currentRequestId(), runWithActor(), storage, activityEntry(), activityValue(), addFlagExclusion() (+22 more)

## Knowledge Gaps
- **61 isolated node(s):** `RFC-2865`, `RFC-6238`, `RFC-2822`, `RFC-822`, `../../tsconfig.base.json` (+56 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 1843 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **22 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `prisma` connect `ref_vitest` to `bugService.ts`, `rpc/xmlrpc.ts`, `bugRepository.ts`, `watchUserRepository.ts`, `ref_vitest`, `resourceService.ts`, `import/cli.ts`, `advancedSearch.test-int.ts`, `createTaxonomy`, `mfaPolicy.test-int.ts`, `ConflictError`, `csvRoutes.test-int.ts`, `ldap.ts`, `services.test-int.ts`, `whineParity.test-int.ts`, `repairs.ts`, `seeAlsoUpdate.test-int.ts`, `rest.ts`, `createApiKeyFor`, `importWriters.ts`, `depTree.test-int.ts`, `permissionRepository.ts`, `scheduler.ts`, `ValidationError`, `importRun.ts`, `mfaRepository.ts`, `ldapClient.ts`, `seriesRepository.ts`, `1.1 `/rest/*` in `apps/server/src/routes/rest.ts` (786 lines total)`, `migration20-parity-fields.test-int.ts`, `routes/auth.ts`, `infra/params.ts`, `errors.ts`, `helpers/db.ts`, `extensions/registry.ts`, `customFieldRepository.ts`, `requireAuth`, `errors.ts`, `getUserGroupIds`, `source/columns.ts`, `customFieldRepository.test-int.ts`, `customFieldSearchPerf.test-int.ts`, `fidelity.test-int.ts`, `recoveryAfterFailures.test-int.ts`, `flagRepository.ts`, `bugmail.ts`, `importxml.ts`, `bugParityUpdate.test-int.ts`, `mailQueueRetention.test-int.ts`, `buglistFormats.ts`, `paramAuth.ts`, `emailPreferenceRepository.ts`, `createCustomField`, `parse.ts`, `createGroupRow`, `buglistPreferencesRepository.ts`, `run.ts`, `bugExportRepository.ts`, `ref_node_crypto`, `timeTracking.test-int.ts`, `workflowRepository.ts`, `userPreferenceRepository.ts`, `flagTypeAdmin.test-int.ts`, `ref_mysql2`, `authSecurityHardening.test-int.ts`, `mfaLockEnforcement.test-int.ts`, `mfaPersistence.test-int.ts`, `importPrerequisites.test-int.ts`?**
  _High betweenness centrality (0.080) - this node is a cross-community bridge._
- **Are the 11 inferred relationships involving `insertBug()` (e.g. with `makeBug()` and `makeBug()`) actually correct?**
  _`insertBug()` has 11 INFERRED edges - model-reasoned connections that need verification._
- **What connects `RFC-2865`, `RFC-6238`, `RFC-2822` to the rest of the system?**
  _61 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `bugService.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.12070874861572536 - nodes in this community are weakly interconnected._
- **Why does `ValidationError` connect `ValidationError` to `bugService.ts`, `rpc/xmlrpc.ts`, `bugRepository.ts`, `advancedSearch.test-int.ts`, `resourceService.ts`, `createTaxonomy`, `ref_vitest`, `ConflictError`, `compatAdapters.ts`, `csvRoutes.test-int.ts`, `ldap.ts`, `tabularReport.ts`, `repairs.ts`, `rest.ts`, `depTree.test-int.ts`, `permissionRepository.ts`, `mfaRepository.ts`, `seriesRepository.ts`, `1.1 `/rest/*` in `apps/server/src/routes/rest.ts` (786 lines total)`, `routes/auth.ts`, `errors.ts`, `customFieldRepository.ts`, `getUserGroupIds`, `errors.ts`, `requireAuth`, `customFieldRepository.test-int.ts`, `flagRepository.ts`, `bugParityUpdate.test-int.ts`, `buglistFormats.ts`, `paramAuth.ts`, `emailPreferenceRepository.ts`, `createCustomField`, `parse.ts`, `createGroupRow`, `rpc/jsonrpc.ts`, `buglistPreferencesRepository.ts`, `ref_node_crypto`, `workflowRepository.ts`, `userPreferenceRepository.ts`, `flagTypeAdmin.test-int.ts`?**
  _High betweenness centrality (0.030) - this node is a cross-community bridge._
- **Should `rpc/xmlrpc.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.09468599033816426 - nodes in this community are weakly interconnected._
- **Why does `zod` connect `rest.ts` to `bugRepository.ts`, `ConflictError`, `xml.ts`, `ldap.ts`, `tabularReport.ts`, `bugs/[id]/page.tsx`, `shared/package.json`, `subpathExports.test.ts`, `permissionRepository.ts`, `ValidationError`, `attachmentTools.ts`, `mfaRepository.ts`, `seeAlso/index.ts`, `seriesRepository.ts`, `routes/auth.ts`, `errors.ts`, `product.ts`, `customFieldRepository.ts`, `getUserGroupIds`, `errors.ts`, `requireAuth`, `schemas/customFields.ts`, `schemas/auth.ts`, `t.ts`, `flagRepository.ts`, `schemas/bug.ts`, `buglistFormats.ts`, `emailPreferenceRepository.ts`, `buglistPreferencesRepository.ts`, `ref_node_crypto`, `workflowRepository.ts`, `userPreferenceRepository.ts`, `booleanChart.ts`, `mfaPersistence.test-int.ts`?**
  _High betweenness centrality (0.029) - this node is a cross-community bridge._