# Graph Report - typezilla  (2026-11-27)

## Corpus Check
- 779 files · ~517,420 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 12 file(s) not represented in the graph (top: (none) 6, .example 2, .toml 1)

## Summary
- 4429 nodes · 13142 edges · 194 communities (175 shown, 19 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 309 edges (avg confidence: 0.9)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `7a6f0e8e`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- src/index.ts
- createCustomField
- rest.ts
- ldap.ts
- ref_vitest
- createGroupRow
- errorEnvelope.ts
- firstParam
- actions.ts
- ref_vitest
- NotFoundError
- seedUsers.ts
- e2e/helpers.ts
- requireAuth
- xml.ts
- bugRepository.ts
- tabularReport.ts
- replay.contract.test-int.ts
- run.ts
- ReportBuilder
- flagTypeAdmin.test-int.ts
- ldap.ts
- repairs.ts
- bugs.ts
- restRoutes
- createApiKeyFor
- importWriters.ts
- writers/customFields.ts
- context.ts
- workflow.ts
- flagRepository.ts
- bugs/[id]/page.tsx
- mysqlReader.ts
- mysql
- buglistPreferencesRepository.ts
- resolveUser
- importRun.ts
- attachmentTools.ts
- server/package.json
- mfaRepository.ts
- 2026-11-20 — M0 Wave 1
- shared/package.json
- ldapClient.ts
- mfaPersistence.test-int.ts
- seriesRepository.ts
- bugExportRepository.ts
- bugGroupsDerivedRead.test-int.ts
- writers/m4.ts
- customFieldRepository.ts
- extensions/registry.ts
- MysqlSourceReader
- escape.ts
- ref_node_fs
- web/package.json
- bz52.web
- Typezilla Rebuild Plan
- siteParams.ts
- BugStatus
- transform/groups.ts
- ref_mysql2
- usersAdmin.ts
- mfaPolicy.test-int.ts
- schemas/customFields.ts
- releaseCheck.ts
- mfaPersistence.test-int.ts
- seeAlsoRepository.ts
- Bugzilla 5.2 Parameter Inventory (Reference Only)
- mailQueueRetention.ts
- schemas/auth.ts
- depTree.test-int.ts
- ldapClient.test.ts
- package.json
- bugmail.ts
- lookupMap
- cadence.ts
- steps
- recoveryAfterFailures.test-int.ts
- activity.test.ts
- sessionHeaders
- buildCustomFieldsSchema.test.ts
- properties.test.ts
- Typezilla Status
- search/page.tsx
- bugmailParityPreferences.test.ts
- mail.ts
- compileChart
- timeTrackingRepository.ts
- seeAlso/index.ts
- workflowRepository.ts
- bugVisibility.test.ts
- M6 Search and Bug Lists Brief
- importRun.ts
- resolveRecipients
- permissions/index.ts
- fidelity.test-int.ts
- Bugzilla 5.2 WebService Method Inventory (M0 task 1c)
- pv3 M4 — search, lists, reports, charts, requests, user pages
- seeAlsoUpdate.test-int.ts
- scheduler.ts
- M2 Importer Implementation Brief
- permissionRepository.ts
- authRepository.ts
- exports
- createTaxonomy
- bugs/page.tsx
- userPreferenceRepository.ts
- bugmailTimeRedaction.test.ts
- UnauthorizedError
- bugmailVisibility.test.ts
- reports/page.tsx
- compilerOptions
- privateOnlyBugmail.test.ts
- search/report.ts
- booleanChart.ts
- search/page.tsx
- timeTracking.test-int.ts
- openapi.test-int.ts
- nav/registry.ts
- M1–M8 task index (from `docs/plans/pv3-019-parallel-plan.md`)
- server/package.json
- pv2-018 Task 23 — Bugzilla REST v1 compatibility layer
- compilerOptions
- t.ts
- bugzilla-5.2-matrix.md
- migration20-parity-fields.test-int.ts
- Typezilla
- retentionScheduler.test.ts
- voteSearch.test-int.ts
- cli.ts
- services.test-int.ts
- search/columns.ts
- FlagType
- bugsToCSV
- server.ts
- chartData.ts
- actorContext.ts
- writers/taxonomy.ts
- Typezilla Status
- Custom Field EAV Storage
- shadowDb.ts
- ValidationError
- userListRepository.ts
- M0-M1 Implementation Plan
- install.sh
- tabularReport.test.ts
- allowBuilds
- importPrerequisites.test-int.ts
- API contract harness (Bugzilla 5.2 parity)
- i18n.ts
- Typezilla Parallel Plan — Full Bugzilla 5.2 Parity (pv3)
- markdown.ts
- Typezilla Parallel Plan — Full Bugzilla Parity (pv2)
- bugmailParityAlternatives.test.ts
- customFieldsParity.test-int.ts
- scripts
- Importer fidelity harness (M0 task 3)
- bugmailParityLocalization.test.ts
- Bugzilla 5.2 Parity Matrix — Index
- booleanChartCustomFields.test.ts
- chartData.test.ts
- scheduler.ts
- server/tsconfig.json
- BugVote Model
- M2 — Admin configuration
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
- M3 — Bug features
- M6 — API contracts
- helpers/db.ts
- whines.ts
- adminUsers.test.ts
- migration29-user-locale.test-int.ts
- bugmailParityHeaders.test.ts
- timeTracking.spec.ts
- clauseToConditions
- M1 — Security and data model
- M4 — Search, lists and reports
- getDatabaseUrl
- impersonation.test.ts
- enabled.test.ts
- importMapMigration.test-int.ts
- whineSchema.test-int.ts
- authProviderDispatch.test-int.ts
- search/timeTracking.test.ts

## God Nodes (most connected - your core abstractions)
1. `prisma` - 220 edges
2. `createUser()` - 213 edges
3. `createTaxonomy()` - 188 edges
4. `insertBug()` - 168 edges
5. `ValidationError` - 149 edges
6. `createGroupRow()` - 139 edges
7. `NotFoundError` - 137 edges
8. `buildApp()` - 132 edges
9. `addToGroup()` - 118 edges
10. `createApiKeyFor()` - 103 edges

## Surprising Connections (you probably didn't know these)
- `7. Open questions for the orchestrator / Task 23` --references--> `sendBugMail()`  [INFERRED]
  docs/plans/pv2-018-extension-compat-recon.md → apps/server/src/notifications/bugmail.ts
- `Recon already done (paste into task prompts where noted)` --references--> `Session`  [INFERRED]
  docs/plans/pv2-018-parallel-plan.md → apps/server/src/auth/paramAuth.ts
- `Corrections made during orchestrator verification` --references--> `BugStatus`  [INFERRED]
  docs/plans/pv3-019-execution.md → packages/shared/src/workflow/index.ts
- `pv3 M4 — wave 1 (2026-11-25)` --references--> `canViewBugRow()`  [INFERRED]
  docs/plans/pv3-019-execution.md → apps/server/src/repositories/permissionRepository.ts
- `Wave 1 — request queue (2026-11-25)` --references--> `canViewBugRow()`  [INFERRED]
  docs/plans/pv3-020-m4.md → apps/server/src/repositories/permissionRepository.ts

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

## Communities (194 total, 19 thin omitted)

### Community 0 - "src/index.ts"
Cohesion: 0.04
Nodes (38): expectTotalsInSync(), reloadBug(), votesSum(), logsFor(), respond(), VERSION, createAttachmentSchema, alias (+30 more)

### Community 1 - "createCustomField"
Cohesion: 0.06
Nodes (20): createCustomField(), invalidate(), authedHeaders(), seed(), mkFields(), authHeaders(), mkFields(), authHeaders() (+12 more)

### Community 2 - "rest.ts"
Cohesion: 0.05
Nodes (94): NotFoundError, recordActivity(), assertAttachmentVisible(), authorizeAttachmentEdit(), deleteAttachment(), FIELD_NAMES, getAttachment(), isAdminMember() (+86 more)

### Community 3 - "ldap.ts"
Cohesion: 0.12
Nodes (19): filterAttributes(), LdapFilter, matchesFilter(), parseLdapFilter(), parseOne(), unescapeValue(), values(), attribute() (+11 more)

### Community 4 - "ref_vitest"
Cohesion: 0.06
Nodes (35): buildApp(), firstHeader(), loggerConfig(), normalize(), resolveClientIp(), createSessionFor(), loginAs(), attachmentFixture() (+27 more)

### Community 5 - "createGroupRow"
Cohesion: 0.04
Nodes (77): createAttachment(), setSystemParameter(), addToGroup(), createGroupRow(), createUser(), setControl(), Taxonomy, authed() (+69 more)

### Community 6 - "errorEnvelope.ts"
Cohesion: 0.13
Nodes (14): 1.2 `/rest/*` in `apps/server/src/routes/products.ts`, 1.3 Non-`/rest` in `apps/server/src/routes/auth.ts`, 1. Current HTTP surface (authoritative line numbers), 2.1 Error envelope — incompatible code space, 2.2 List envelope — `{data,total,limit,offset}` vs `{bugs:[...]}`, 2.3 Field naming — camelCase vs Bugzilla snake_case, 2.5 Login — `/rest/login` does not exist, 2. Cross-cutting shape deltas (the expensive ones) (+6 more)

### Community 7 - "firstParam"
Cohesion: 0.08
Nodes (65): ActivatePage(), Classification, ClassificationsPage(), CustomFieldsPage(), Named, FlagTypesPage(), Keyword, KeywordsPage() (+57 more)

### Community 8 - "actions.ts"
Cohesion: 0.08
Nodes (64): addCcAction(), addCommentAction(), addDependencyAction(), addSeeAlsoAction(), adminCrud(), adoptSessionCookie(), controlField(), createBugAction() (+56 more)

### Community 9 - "ref_vitest"
Cohesion: 0.05
Nodes (52): adapter, primary, prisma, claimable(), clearSentMails(), createEnvTransport(), deliver(), flushMailQueue() (+44 more)

### Community 10 - "NotFoundError"
Cohesion: 0.06
Nodes (56): ConflictError, createClassification(), deleteClassification(), listClassifications(), updateClassification(), assertComponent(), assertProduct(), componentInclude (+48 more)

### Community 11 - "seedUsers.ts"
Cohesion: 0.22
Nodes (8): Conventions, Environment variables for apps/web, M9 Implementation Brief — Web UI, New packages in apps/web, Next.js app setup in `apps/web/`, Playwright e2e tests (`apps/web/e2e/`), Playwright setup notes, Scope

### Community 12 - "e2e/helpers.ts"
Cohesion: 0.12
Nodes (7): ADMIN, API, loginAs(), PASSWORD, USER, createdBugs, @playwright/test

### Community 13 - "requireAuth"
Cohesion: 0.06
Nodes (58): fastify, FastifyRequest, requireAuth(), deleteBug(), serializeComponent(), addFlagExclusion(), addFlagInclusion(), addTarget() (+50 more)

### Community 14 - "xml.ts"
Cohesion: 0.09
Nodes (35): ATTACHMENT_CONTAINERS, ATTACHMENT_SCALARS, AttachmentRow, BUG_CONTAINERS, BUG_SCALARS, BugRow, buildTree(), CcRow (+27 more)

### Community 15 - "bugRepository.ts"
Cohesion: 0.04
Nodes (59): InvalidReferenceError, assertReferencesExist(), BugListAll, BugReferences, BugRow, BugVersion, bugVersionIn(), cloneCustomFieldValues() (+51 more)

### Community 16 - "tabularReport.ts"
Cohesion: 0.14
Nodes (24): RFC-4180, aggregateRows(), chartHeight(), crc32(), CRC_TABLE, csvEscape(), encodePng(), escapeXml() (+16 more)

### Community 17 - "replay.contract.test-int.ts"
Cohesion: 0.17
Nodes (14): ContractCase, ContractFixture, loadFixtures(), normalizeVolatile(), typezillaPath(), VOLATILE, VOLATILE_KEYS, ADMIN (+6 more)

### Community 18 - "run.ts"
Cohesion: 0.07
Nodes (36): DRY_RUN_TABLES, ImportStageError, runImport(), mapBugGroupMap(), mapGroupInheritance(), planParameters(), MappedSeeAlso, mapSeeAlso() (+28 more)

### Community 19 - "ReportBuilder"
Cohesion: 0.06
Nodes (23): EntityCounts, ImportReport, ImportWarning, ReportBuilder, harness(), loadParamsWriter(), loadValuesTransform(), loadValuesWriter() (+15 more)

### Community 20 - "flagTypeAdmin.test-int.ts"
Cohesion: 0.28
Nodes (5): createVersion(), anyVersion(), authed(), makeGroupedType(), makeType()

### Community 21 - "ldap.ts"
Cohesion: 0.09
Nodes (25): AuthProvider, fastify, FastifyInstance, getAuthProvider(), ldapEnvConfig(), parseRoleMap(), LDAP_PARAMS, RADIUS_PARAMS (+17 more)

### Community 22 - "repairs.ts"
Cohesion: 0.15
Nodes (19): ascending(), bugIdsWhere(), runSanityChecks(), SanityProblem, BUG_CHILD_TABLES, deleteOrphanedRows(), everconfirmedMismatchWhere(), findMissingGroupControls() (+11 more)

### Community 23 - "bugs.ts"
Cohesion: 0.09
Nodes (25): ActivityLookups, ActivityRow, EMAIL_FIELDS, mapActivity(), BugRow, attachIdFromExtraData(), CommentRow, CommentTagRow (+17 more)

### Community 24 - "restRoutes"
Cohesion: 0.12
Nodes (39): logout(), body(), bugNames(), COMPAT_COLUMNS, compatRoutes(), parseIdOrAlias(), Query, queryInt() (+31 more)

### Community 25 - "createApiKeyFor"
Cohesion: 0.05
Nodes (28): FIXTURES_DIR, SeedContext, SEEDS, seedUser(), createApiKeyFor(), auth(), bugList(), meta() (+20 more)

### Community 26 - "importWriters.ts"
Cohesion: 0.12
Nodes (27): bugBatch(), Ctx, fetchFixtureBlob(), FIXTURE_BLOBS, importAttachments(), importBugs(), importTaxonomy(), importThroughBugs() (+19 more)

### Community 27 - "writers/customFields.ts"
Cohesion: 0.09
Nodes (27): CustomFieldType, inferType(), isBoolean(), isDate(), mapFieldType(), MappedFieldType, MergedOption, mergeOptions() (+19 more)

### Community 28 - "context.ts"
Cohesion: 0.12
Nodes (21): AttachmentRow, mapAttachment(), AttachmentInput, writeAttachment(), CommentTagInput, writeCommentTags(), loadMap(), lookupMap() (+13 more)

### Community 29 - "workflow.ts"
Cohesion: 0.08
Nodes (19): BugLookups, mapBug(), mapBugTime(), KNOWN_RESOLUTIONS, KNOWN_STATUSES, mapResolution(), mapStatus(), STATUS_MAP (+11 more)

### Community 30 - "flagRepository.ts"
Cohesion: 0.15
Nodes (18): currentActor(), ActivityChange, activityEntry(), activityValue(), assertApplies(), ccAddresses(), FlagTypePatch, isMemberOf() (+10 more)

### Community 31 - "bugs/[id]/page.tsx"
Cohesion: 0.06
Nodes (46): dependencies, next@^16.4.6, react@^19.3.1, react-dom@^19.3.1, CustomFieldInputs(), Comment(), CommentBody(), CommentData (+38 more)

### Community 32 - "mysqlReader.ts"
Cohesion: 0.19
Nodes (10): SourceCharset, OPTIONAL_SOURCE_COLUMNS, OPTIONAL_SOURCE_TABLES, SELECT_ALTERNATES, SOURCE_COLUMNS, SOURCE_KEYS, decodeText(), SourceCharset (+2 more)

### Community 33 - "mysql"
Cohesion: 0.05
Nodes (37): context, dockerfile, mailpit, mysql, DATABASE_URL, HOST, MYSQL_DATABASE, MYSQL_PASSWORD (+29 more)

### Community 34 - "buglistPreferencesRepository.ts"
Cohesion: 0.18
Nodes (12): BuglistPreferences, BuglistPreferencesPatch, BuglistSortKey, decodeColumns(), decodeSort(), getBuglistPreferences(), updateBuglistPreferences(), buglistPreferencesRoutes() (+4 more)

### Community 35 - "resolveUser"
Cohesion: 0.12
Nodes (27): resolveUser(), resolveApiKeyUser(), buildDirectionTree(), deepestLevel(), DependencyTree, DependencyTreeNode, DependencyTreeOptions, expandNode() (+19 more)

### Community 36 - "importRun.ts"
Cohesion: 0.11
Nodes (22): failingSource(), fakeSource(), FakeSourceOptions, fullColumns(), Row, SchemaColumn, importOptions(), loadCli() (+14 more)

### Community 37 - "attachmentTools.ts"
Cohesion: 0.06
Nodes (49): CodedHttpError, getSystemParameterValuesFresh(), AttachmentBaseConfig, AttachmentBaseRequest, buildAppBaseRedirect(), buildAttachmentBaseRedirect(), DEFAULT_PORTS, isAttachmentBaseHost() (+41 more)

### Community 38 - "server/package.json"
Cohesion: 0.08
Nodes (32): dependencies, bcrypt@^6.0.0, fastify@^5.12.7, @fastify/cookie@^11.1.3, @fastify/multipart@^10.1.5, @fastify/rate-limit@^11.2.1, @fastify/swagger@^9.9.2, @fastify/swagger-ui@^6.1.2 (+24 more)

### Community 39 - "mfaRepository.ts"
Cohesion: 0.12
Nodes (35): base32Decode(), base32Encode(), generateTotpSecret(), otpauthUrl(), totpAt(), RFC-6238, verifyTotp(), verifyTotpStep() (+27 more)

### Community 40 - "2026-11-20 — M0 Wave 1"
Cohesion: 0.10
Nodes (19): 2026-11-20 — M0 Wave 1, Corrections made during orchestrator verification, M1 execution and first gate, M2 implementation and working gate, M3 hardening wave and milestone gate (2026-11-25), M3 task 53 + 52 — schema slice and importer M3 (2026-11-22), Next work, Next work (+11 more)

### Community 41 - "shared/package.json"
Cohesion: 0.19
Nodes (12): dependencies, zod@^4.6.7, devDependencies, fast-check@^4.10.2, @types/node@^26.6.6, typescript@^5.9.3, name, private (+4 more)

### Community 42 - "ldapClient.ts"
Cohesion: 0.15
Nodes (19): bind(), boundConnections, cacheKey(), Connection, encodeLength(), enumerated(), integer(), ldapMessage() (+11 more)

### Community 43 - "mfaPersistence.test-int.ts"
Cohesion: 0.06
Nodes (46): assertTokenSecretConfigured(), canonicalIds(), decode(), encode(), expiresAt(), issueMassToken(), issueUpdateToken(), resolveTokenSecret() (+38 more)

### Community 44 - "seriesRepository.ts"
Cohesion: 0.05
Nodes (66): CollectResult, collectStats(), isRealCalendarDate(), lockName(), OLD_DATASETS, OPEN_DATASETS, RESOLVED_DATASETS, runCollection() (+58 more)

### Community 45 - "bugExportRepository.ts"
Cohesion: 0.16
Nodes (19): ActivityRow, AttachmentRow, CommentRow, findBug(), isInsider(), loadBugExport(), getVisibleProductIds(), isTimeActivityField() (+11 more)

### Community 46 - "bugGroupsDerivedRead.test-int.ts"
Cohesion: 0.06
Nodes (27): createSavedSearch(), createWhine(), assignBugToGroup(), createBugGroupRow(), restrictedPairFixture(), seedDueWhineOn(), authed(), cleanupProductIds (+19 more)

### Community 47 - "writers/m4.ts"
Cohesion: 0.13
Nodes (25): asUtcDate(), BugUserLastVisitRow, CategoryGroupMapRow, NamedqueryFooterLinkRow, NamedqueryGroupMapRow, ProfileSettingRow, SeriesDataRow, seriesDate() (+17 more)

### Community 48 - "customFieldRepository.ts"
Cohesion: 0.11
Nodes (26): addCustomFieldOption(), afterValue(), assertField(), assertProductsExist(), assertVisibilityControl(), beforeValue(), CustomFieldOptionPatch, customFieldOptionPatchSchema (+18 more)

### Community 49 - "extensions/registry.ts"
Cohesion: 0.09
Nodes (18): bugAfterUpdate, BugAfterUpdateContext, bugBeforeUpdate, BugBeforeUpdateContext, HookHandler, hooks, HookUnregister, HookVetoError (+10 more)

### Community 50 - "MysqlSourceReader"
Cohesion: 0.20
Nodes (5): isCfName(), MysqlSourceReader, q(), SchemaInfo, readSource()

### Community 51 - "escape.ts"
Cohesion: 0.11
Nodes (27): atomFeed(), AtomFeedInput, buglistLongHtml(), fieldRow(), LongBug, LongBugAttachment, LongBugComment, truncationNote() (+19 more)

### Community 52 - "ref_node_fs"
Cohesion: 0.05
Nodes (26): FeatureRouteModule, featureRoutes(), loadFeatureRouteModules(), fixtureDir, readme, FIXTURE_README, README, findForbiddenImports() (+18 more)

### Community 53 - "web/package.json"
Cohesion: 0.12
Nodes (20): @typezilla/shared@workspace:*, devDependencies, mysql2@^3.24.6, @playwright/test@^1.64.1, @types/node@^26.6.5, @types/react@^19.3.0, @types/react-dom@^19.3.0, typescript@^5.9.3 (+12 more)

### Community 54 - "bz52.web"
Cohesion: 0.09
Nodes (22): context, dockerfile, build, environment, image, tmpfs, volumes, build (+14 more)

### Community 55 - "Typezilla Rebuild Plan"
Cohesion: 0.09
Nodes (18): Permission Engine Design, Typezilla Rebuild Plan, Monorepo Layout, Test Strategy, Bug Workflow State Machine, M2 Identity and Sessions Brief, Permission Property Invariants, M3 Permission Engine Brief (+10 more)

### Community 56 - "siteParams.ts"
Cohesion: 0.21
Nodes (12): DISPLAY_PARAMS, escapeHtml(), fastify, FastifyRequest, isAdmin(), maskEmails(), pathOf(), PUBLIC_PREFIXES (+4 more)

### Community 57 - "BugStatus"
Cohesion: 0.15
Nodes (11): Delegation outcomes, isReopen(), REOPEN_TARGETS, RESOLVED_STATUSES, TRANSITIONS, validateTransition(), ValidationResult, ALL (+3 more)

### Community 58 - "transform/groups.ts"
Cohesion: 0.19
Nodes (13): CONTROL_VALUES, flattenGroups(), GroupGroupRow, GroupRow, mapGroup(), mapGroupName(), UserGroupRow, mapUser() (+5 more)

### Community 59 - "ref_mysql2"
Cohesion: 0.12
Nodes (12): lockFree(), dirs(), migrateAll(), migrateThrough(), MIGRATIONS_DIR, SCRATCH_DB, dirs(), migrateAll() (+4 more)

### Community 60 - "usersAdmin.ts"
Cohesion: 0.13
Nodes (24): getSetting(), getSettingValue(), listSettings(), SELECT, setSettingDefault(), deleteUser(), present(), searchUsers() (+16 more)

### Community 61 - "mfaPolicy.test-int.ts"
Cohesion: 0.23
Nodes (11): base32Decode(), codeFor(), createAdmin(), enrollAndActivate(), post(), put(), requireMfa(), STEP (+3 more)

### Community 62 - "schemas/customFields.ts"
Cohesion: 0.13
Nodes (15): CUSTOM_FIELD_TYPES, CustomFieldInput, customFieldInputSchema, customFieldNameSchema, CustomFieldOptionInput, customFieldOptionInputSchema, CustomFieldType, customFieldTypeSchema (+7 more)

### Community 63 - "releaseCheck.ts"
Cohesion: 0.29
Nodes (9): CacheConfig, cacheGet(), cacheKey(), cacheSet(), exchange(), pickServer(), fetchText(), lastAttempt (+1 more)

### Community 64 - "mfaPersistence.test-int.ts"
Cohesion: 0.09
Nodes (27): TestUser, changeEmail(), failLogins(), login(), loginAsAdmin(), mailTo(), post(), T0 (+19 more)

### Community 65 - "seeAlsoRepository.ts"
Cohesion: 0.30
Nodes (19): addSeeAlsoUrl(), applyCreateSeeAlso(), assertCanEditAll(), BugLock, canEditLocalBug(), isAppError(), listInTx(), listSeeAlso() (+11 more)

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

### Community 70 - "ldapClient.test.ts"
Cohesion: 0.33
Nodes (12): encodeLength(), enumerated(), ldapMessage(), ldapResult(), octetString(), parseChildren(), parseTlv(), SearchEvent (+4 more)

### Community 71 - "package.json"
Cohesion: 0.12
Nodes (17): devDependencies, typescript@^5.9.3, vitest@^5.0.5, typescript, vitest, name, packageManager, private (+9 more)

### Community 72 - "bugmail.ts"
Cohesion: 0.10
Nodes (18): BugChange, determineEvent(), escapeHtml(), EventType, EVT, FIELD_TO_EVENT, fieldToEvent(), formatInstant() (+10 more)

### Community 73 - "lookupMap"
Cohesion: 0.18
Nodes (14): FlagRow, FlagTargetRow, FlagTypeRow, mapFlag(), mapFlagTarget(), mapFlagType(), FlagsInput, FlagTargetsInput (+6 more)

### Community 74 - "cadence.ts"
Cohesion: 0.27
Nodes (7): isDue(), isoDayOfWeek(), nextDueAfter(), slotOn(), WhineScheduleSpec, daily, load()

### Community 75 - "steps"
Cohesion: 0.09
Nodes (28): runs-on, steps, jobs, e2e, security, test, name, on (+20 more)

### Community 76 - "recoveryAfterFailures.test-int.ts"
Cohesion: 0.26
Nodes (10): base32Decode(), codeFor(), enrollAndActivate(), fourWrongTotp(), passwordLoginForMfa(), post(), STEP, T0 (+2 more)

### Community 77 - "activity.test.ts"
Cohesion: 0.14
Nodes (9): ACTIVITY_FIELD_NAMES, fields, lookups, row, users, load(), collectWarnings(), Warning (+1 more)

### Community 78 - "sessionHeaders"
Cohesion: 0.10
Nodes (22): GET(), GET(), FORMATS, GET(), FORMATS, GET(), ImpersonationBanner(), metadata (+14 more)

### Community 79 - "buildCustomFieldsSchema.test.ts"
Cohesion: 0.20
Nodes (10): buildCustomFieldsSchema(), isClear(), all, create(), due, flag, tags, team (+2 more)

### Community 80 - "properties.test.ts"
Cohesion: 0.20
Nodes (6): ProductGroupControlRecord, BugVisibilityContext, Ctx, ctx(), reporterAndCc(), Flag

### Community 81 - "Typezilla Status"
Cohesion: 0.17
Nodes (11): M1 Parity Fields and Audit Completeness, M2 Bugzilla 5 Importer, M4 Reports and Whining, M5 Voting, Post-v1 Implementation Plan, M4 Outcome Notes, M4 Reports and Whining Brief, M5 Review Follow-ups (+3 more)

### Community 82 - "search/page.tsx"
Cohesion: 0.17
Nodes (10): AdvancedSearchForm(), AdvancedSearchFormProps, ConditionRow, EMPTY_ROW, BugRow, isChartJson(), MetaResponse, SearchPage() (+2 more)

### Community 83 - "bugmailParityPreferences.test.ts"
Cohesion: 0.18
Nodes (7): events, EVT, getPreferencesForUsers, REL, roles, sendMail, state

### Community 84 - "mail.ts"
Cohesion: 0.25
Nodes (5): BuildWhineMailInput, MAIL_ROW_CAP, WhineRow, base, load()

### Community 85 - "compileChart"
Cohesion: 0.21
Nodes (9): compileChart(), one(), single(), chart, condition, field, operator, one() (+1 more)

### Community 86 - "timeTrackingRepository.ts"
Cohesion: 0.08
Nodes (40): ForbiddenError, BugListQuery, ListBugsOptions, CustomFieldView, loadDefinitions(), passesGroupParam(), AxisDef, buildReportSelect() (+32 more)

### Community 87 - "seeAlso/index.ts"
Cohesion: 0.22
Nodes (12): classifyTracker(), invalid(), isSeeAlsoUrl(), NormalizedSeeAlsoUrl, normalizeSeeAlsoUrl(), positiveInt(), seeAlsoMutationBodySchema, seeAlsoReplacementSchema (+4 more)

### Community 88 - "workflowRepository.ts"
Cohesion: 0.16
Nodes (16): assertNoStrandedBugs(), getWorkflowDefinition(), pairKey(), saveWorkflowDefinition(), WorkflowDb, DEFAULT_WORKFLOW, ParsedWorkflowDefinition, statusDefSchema (+8 more)

### Community 89 - "bugVisibility.test.ts"
Cohesion: 0.24
Nodes (5): VisibilityControl, CONTROL_VALUES, distinctIds(), groupsAndOutsideUser(), userIdOutsideGroups()

### Community 90 - "M6 Search and Bug Lists Brief"
Cohesion: 0.15
Nodes (9): Whine Scheduler, Boolean Chart Query Builder, CSV Export Function, Quicksearch Parser, Saved Searches, M6 Search and Bug Lists Brief, CSV Export, Grouped-Count Reports (+1 more)

### Community 91 - "importRun.ts"
Cohesion: 0.10
Nodes (17): FIXTURE_DIR, fixtureDbName(), loadBugzillaFixture(), fixtureSql(), FROZEN, runFixtureImport(), snapshotTarget(), tableCounts() (+9 more)

### Community 92 - "resolveRecipients"
Cohesion: 0.16
Nodes (7): BugForRecipients, resolveRecipients(), sendMail, state, bug, base, base

### Community 93 - "permissions/index.ts"
Cohesion: 0.17
Nodes (16): BugVisibilityContext, canSeeBug(), isMemberOf(), canConfirmBug(), canEnterBug(), canSeeComment(), canSeeProduct(), ControlFlag (+8 more)

### Community 94 - "fidelity.test-int.ts"
Cohesion: 0.29
Nodes (4): SQL_PATH, statusMappings, targetRows(), targetTables()

### Community 95 - "Bugzilla 5.2 WebService Method Inventory (M0 task 1c)"
Cohesion: 0.15
Nodes (13): Bugzilla 5.2 WebService Method Inventory (M0 task 1c), Bugzilla::WebService::Bug, Bugzilla::WebService::BugUserLastVisit, Bugzilla::WebService::Bugzilla, Bugzilla::WebService::Classification, Bugzilla::WebService::Component, Bugzilla::WebService::FlagType, Bugzilla::WebService::Group (+5 more)

### Community 96 - "pv3 M4 — search, lists, reports, charts, requests, user pages"
Cohesion: 0.12
Nodes (15): Checklist, M4 gate — PASS (2026-11-27), Progress log, pv3 M4 — search, lists, reports, charts, requests, user pages, Scope and reference, Slice order, Wave 1 — request queue (2026-11-25), Wave 2 — most-frequently-reported (2026-11-25) (+7 more)

### Community 97 - "seeAlsoUpdate.test-int.ts"
Cohesion: 0.24
Nodes (4): authHeaders(), editorFixture(), getBug(), putBug()

### Community 99 - "M2 Importer Implementation Brief"
Cohesion: 0.18
Nodes (9): Bugzilla 5 Test Fixture, Golden Import Snapshot, ImportMap Id Mapping, Import Report, M2 Importer Implementation Brief, M2 Outcome Notes, Import Preflight Checks, Source Charset Modes (+1 more)

### Community 100 - "permissionRepository.ts"
Cohesion: 0.06
Nodes (67): MidairCollisionError, WorkflowError, runBugAfterUpdateHooks(), errorEnvelope(), HttpError, registerErrorEnvelope(), showsDebug(), toStatus() (+59 more)

### Community 101 - "authRepository.ts"
Cohesion: 0.08
Nodes (48): applyRegistrationPolicy(), Complexity, COMPLEXITY_RULES, configuredComplexity(), loginPasswordNeedsChange(), parseRegexpParam(), sessionCookieSettings(), headerName() (+40 more)

### Community 102 - "exports"
Cohesion: 0.15
Nodes (13): exports, ./charts/tabularReport, ./i18n, ./import/xml, ./params, ./patch, ./permissions, ./permissions/bugVisibility (+5 more)

### Community 103 - "createTaxonomy"
Cohesion: 0.04
Nodes (60): createComponent(), createProduct(), createTaxonomy(), insertBug(), makeBugs(), setup(), authorOwnsAttachment(), editorAuthoredAttachmentOnOthersBug() (+52 more)

### Community 104 - "bugs/page.tsx"
Cohesion: 0.16
Nodes (14): BugRow, MassChangeTable(), PRIORITIES, BugListPage(), BuglistPreferences, columnsParam(), resolveColumns(), resolveSort() (+6 more)

### Community 105 - "userPreferenceRepository.ts"
Cohesion: 0.20
Nodes (21): getPrefValue(), listPersonalRequests(), assertKnownSetting(), buildRow(), catalogEntry(), definitionOrThrow(), getUserPreference(), listUserPreferences() (+13 more)

### Community 107 - "UnauthorizedError"
Cohesion: 0.15
Nodes (18): INVALID_CREDENTIALS, isLocalAccount(), signInDirectoryAccount(), authenticateRadius(), loginInput, RadiusConfig, attribute(), hidePassword() (+10 more)

### Community 109 - "reports/page.tsx"
Cohesion: 0.13
Nodes (16): GROUP_BY_FIELDS, Report, ReportGroup, ReportsPage(), SavedSearch, TabularPage, TabularTable, TimeReport (+8 more)

### Community 110 - "compilerOptions"
Cohesion: 0.18
Nodes (10): compilerOptions, allowJs, incremental, jsx, moduleResolution, plugins, exclude, extends (+2 more)

### Community 112 - "search/report.ts"
Cohesion: 0.29
Nodes (7): FieldDef, GROUP_BY_FIELDS, GROUPABLE_CUSTOM_TYPES, groupRows(), ReportGroup, validateGroupBy(), defs

### Community 113 - "booleanChart.ts"
Cohesion: 0.12
Nodes (22): BooleanChartGroup, BugWhere, ChartField, compileCondition(), compileConditionLeaf(), compileCustomCondition(), Condition, conditionSchema (+14 more)

### Community 114 - "search/page.tsx"
Cohesion: 0.08
Nodes (16): config, SiblingPatch, ToolAttachment, ToolsResponse, GET(), BugRow, CLOSED_STATUSES, Comment (+8 more)

### Community 115 - "timeTracking.test-int.ts"
Cohesion: 0.22
Nodes (5): Actor, actor(), NULL_TIMES, setupAccess(), TIME_FIELDS

### Community 116 - "openapi.test-int.ts"
Cohesion: 0.33
Nodes (4): @apidevtools/swagger-parser@^13.1.0, collectEnumValues(), EXPECTED, @apidevtools/swagger-parser

### Community 117 - "nav/registry.ts"
Cohesion: 0.36
Nodes (6): navItems, loadNavItems(), NavItemModule, navItemsFor(), NavAudience, NavItem

### Community 118 - "M1–M8 task index (from `docs/plans/pv3-019-parallel-plan.md`)"
Cohesion: 0.20
Nodes (10): M0 — Specification and harnesses (tasks 1–7), M1–M8 task index (from `docs/plans/pv3-019-parallel-plan.md`), M1 — Security and data model (tasks 8–21), M2 — Admin configuration (tasks 22–44), M3 — Bug features (tasks 45–63), M4 — Search, lists and reports (tasks 64–82), M5 — Mail (tasks 83–94), M6 — API contracts (tasks 95–107) (+2 more)

### Community 119 - "server/package.json"
Cohesion: 0.18
Nodes (11): devDependencies, mysql-memory-server@^1.17.0, @types/bcrypt@^6.0.0, @types/nodemailer@^8.0.2, typescript@^5.9.3, vitest@^5.0.5, typescript, vitest (+3 more)

### Community 120 - "pv2-018 Task 23 — Bugzilla REST v1 compatibility layer"
Cohesion: 0.22
Nodes (8): fromBugzillaBugInput(), numericId(), 1. Auth (Bugzilla credential forms), 2. login / logout / valid_login, 3. Bug routes and response shapes, 4. cc / votes adapters, product / user / field, 5. Intentional deviations (documented, not chased), pv2-018 Task 23 — Bugzilla REST v1 compatibility layer

### Community 121 - "compilerOptions"
Cohesion: 0.20
Nodes (9): compilerOptions, esModuleInterop, forceConsistentCasingInFileNames, module, moduleResolution, noEmit, skipLibCheck, strict (+1 more)

### Community 122 - "t.ts"
Cohesion: 0.12
Nodes (17): BugDescriptionInput, formatBugDescription(), GUIDED_PLACEHOLDER_KEYS, GUIDED_SECTIONS, meaningful(), Catalog, catalog, en (+9 more)

### Community 123 - "bugzilla-5.2-matrix.md"
Cohesion: 0.22
Nodes (4): Bugzilla 5.2 Reference Inventory — CGI Scripts, email_in.pl, and User Settings, Root CGI scripts and email_in.pl, Row counts, User setting definitions

### Community 124 - "migration20-parity-fields.test-int.ts"
Cohesion: 0.40
Nodes (4): migrationDirs(), MIGRATIONS_DIR, SCRATCH_DB, seedAtMigration19()

### Community 125 - "Typezilla"
Cohesion: 0.22
Nodes (3): Bugzilla 5 Importer, Custom Fields, Typezilla

### Community 126 - "retentionScheduler.test.ts"
Cohesion: 0.25
Nodes (7): deleteMany, ENV_KEYS, getSystemParameterValues, load(), saved, startCapturing(), updateMany

### Community 127 - "voteSearch.test-int.ts"
Cohesion: 0.36
Nodes (5): authed(), marker(), setup(), setVotes(), votesSum()

### Community 128 - "cli.ts"
Cohesion: 0.06
Nodes (32): CliDeps, defaultSource(), errorText(), issueLines(), Out, printReport(), runCli(), Source (+24 more)

### Community 129 - "services.test-int.ts"
Cohesion: 0.12
Nodes (5): resolveWorkerId(), ENV_VARS, PARAMS, radiusAccept(), startRadiusServer()

### Community 130 - "search/columns.ts"
Cohesion: 0.32
Nodes (5): COLUMNS, DEFAULT_COLUMNS, SORTABLE_COLUMNS, sortColumnsQuerySchema, sortDirectionsQuerySchema

### Community 131 - "FlagType"
Cohesion: 0.32
Nodes (8): FlagType, Component, Named, Bug, Fragment summary, Owning-task mapping (plan `docs/plans/pv3-019-parallel-plan.md`), Summary, Transport surface notes

### Community 132 - "bugsToCSV"
Cohesion: 0.23
Nodes (6): bugsToCSV(), cell(), RFC-4180, cell, RFC-4180, RFC-4180

### Community 133 - "server.ts"
Cohesion: 0.21
Nodes (6): StartOptions, startServer(), Running, flushMailQueue, Running, startRetentionScheduler

### Community 134 - "chartData.ts"
Cohesion: 0.33
Nodes (5): ChartInput, ChartOutput, ChartPoint, epochDay(), isCollectionDue()

### Community 135 - "actorContext.ts"
Cohesion: 0.38
Nodes (4): ActorContext, currentRequestId(), runWithActor(), storage

### Community 136 - "writers/taxonomy.ts"
Cohesion: 0.18
Nodes (12): mapControlValue(), diffVisibility(), GroupControlRow, mapGroupControl(), ClassificationRow, mapClassification(), Named, TaxonomyInput (+4 more)

### Community 137 - "Typezilla Status"
Cohesion: 0.29
Nodes (4): Ops 015 Harness and Hygiene, Phase 5 Cost Results, Parallel Integration Suite, Per-worker Database Schemas

### Community 138 - "Custom Field EAV Storage"
Cohesion: 0.29
Nodes (5): M3 Custom Fields, Runtime Zod Schema Builder, Custom Field EAV Storage, M3 Custom Fields Implementation Brief, M3 Outcome Notes

### Community 139 - "shadowDb.ts"
Cohesion: 0.17
Nodes (14): registerInfraEffects(), INFRA_PARAMS, InfraParams, loadInfraParams(), perRequest, readInfraParams(), clients, closeShadowClients() (+6 more)

### Community 140 - "ValidationError"
Cohesion: 0.08
Nodes (36): ValidationError, WatchError, listAllBugs(), assertInvolved(), BUG_SELECT, BugUserLastVisitRow, getLastVisit(), getLastVisits() (+28 more)

### Community 141 - "userListRepository.ts"
Cohesion: 0.18
Nodes (10): BUG_SELECT, listPersonalBugs(), listPersonalVotes(), Paged, PersonalBugRole, PersonalBugRow, PersonalRequestRole, PersonalRequestRow (+2 more)

### Community 142 - "M0-M1 Implementation Plan"
Cohesion: 0.29
Nodes (5): M0-M1 Implementation Brief, mysql-memory-server Integration Testing, BugActivity Audit Rows, M0-M1 Implementation Plan, truncateAll Per-test Reset

### Community 143 - "install.sh"
Cohesion: 0.52
Nodes (6): die(), info(), prompt(), install.sh script, success(), warn()

### Community 145 - "allowBuilds"
Cohesion: 0.29
Nodes (6): allowBuilds, bcrypt, esbuild, prisma, @prisma/engines, packages

### Community 146 - "importPrerequisites.test-int.ts"
Cohesion: 0.18
Nodes (9): CORE_GROUPS, ensureCoreGroups(), runSeed(), SEED_PASSWORD, USER_PREFERENCE_CATALOG, startMysqlOnce(), CORE, API_PORT (+1 more)

### Community 147 - "API contract harness (Bugzilla 5.2 parity)"
Cohesion: 0.33
Nodes (5): API contract harness (Bugzilla 5.2 parity), Fixtures, Layout, Recording fixtures from the live 5.2 reference, Running the replay (offline, deterministic)

### Community 148 - "i18n.ts"
Cohesion: 0.09
Nodes (18): groupKey(), requesteeLabel(), RequestQueue, RequestRow, RequestsPage(), STATUS_LABEL, FeatureCatalog, loadFeatureCatalogs() (+10 more)

### Community 149 - "Typezilla Parallel Plan — Full Bugzilla 5.2 Parity (pv3)"
Cohesion: 0.10
Nodes (19): M0 — Specification and harnesses, M5 — Mail, M7 — Importer and XML completeness, M8 — Final checks, Risks and mitigations, Rules for every subagent prompt, Scope and acceptance criteria, Typezilla Parallel Plan — Full Bugzilla 5.2 Parity (pv3) (+11 more)

### Community 150 - "markdown.ts"
Cohesion: 0.31
Nodes (10): codeToken(), escapeHtml(), isBlockStart(), renderBlocks(), renderCommentMarkdown(), renderInline(), renderLinks(), stripDangerousMarkup() (+2 more)

### Community 151 - "Typezilla Parallel Plan — Full Bugzilla Parity (pv2)"
Cohesion: 0.50
Nodes (3): Context for the executing session, Execution notes for the orchestrating session, Typezilla Parallel Plan — Full Bugzilla Parity (pv2)

### Community 152 - "bugmailParityAlternatives.test.ts"
Cohesion: 0.29
Nodes (3): getUserPreference, sendMail, state

### Community 153 - "customFieldsParity.test-int.ts"
Cohesion: 0.38
Nodes (4): adminPost(), authed(), LARGE, mkController()

### Community 154 - "scripts"
Cohesion: 0.40
Nodes (5): scripts, dev, import, seed, test:integration

### Community 155 - "Importer fidelity harness (M0 task 3)"
Cohesion: 0.40
Nodes (4): Current state: MINIMAL DEV FIXTURE (intentionally red), Importer fidelity harness (M0 task 3), Regenerating the reference dump, Running

### Community 156 - "bugmailParityLocalization.test.ts"
Cohesion: 0.29
Nodes (4): instant, sendLocalizedMail(), sendMail, state

### Community 157 - "Bugzilla 5.2 Parity Matrix — Index"
Cohesion: 0.40
Nodes (5): Assessment progress, Bugzilla 5.2 Parity Matrix — Index, Owning milestone/task explanation, Scope definitions, Status of this index

### Community 158 - "booleanChartCustomFields.test.ts"
Cohesion: 0.33
Nodes (4): OPERATORS, cf(), customFields, one()

### Community 159 - "chartData.test.ts"
Cohesion: 0.40
Nodes (3): ChartInput, ChartLogic, Point

### Community 160 - "scheduler.ts"
Cohesion: 0.17
Nodes (20): getPreferencesForUsers(), buildWhineMail(), claimTick(), MAIL_COLUMNS, nagStaleAssignees(), periodSlot(), releaseTick(), runDueWhines() (+12 more)

### Community 161 - "server/tsconfig.json"
Cohesion: 0.50
Nodes (3): extends, include, ../../tsconfig.base.json

### Community 163 - "M2 — Admin configuration"
Cohesion: 0.29
Nodes (7): M2 — Admin configuration, Wave 10 (depends on 33–39), Wave 11 (depends on 40, 41), Wave 12 (depends on 42, 43), Wave 7 (depends on 21; uses task 6), Wave 8 (depends on 22–29), Wave 9 (depends on 30–32)

### Community 164 - "M7 Notifications Brief"
Cohesion: 0.50
Nodes (3): Bugmail Composer, Email Preferences, M7 Notifications Brief

### Community 165 - "quicksearch.ts"
Cohesion: 0.10
Nodes (27): DATE_FIELDS, defaultWords(), EXEC_FIELD_MAP, EXECUTABLE_FIELDS, expandOrTerms(), FIELD_MAP, fieldSyntax(), OPERATOR_SYMBOLS (+19 more)

### Community 166 - "shared/tsconfig.json"
Cohesion: 0.50
Nodes (3): extends, include, ../../tsconfig.base.json

### Community 176 - "M3 — Bug features"
Cohesion: 0.29
Nodes (7): M3 — Bug features, Wave 13 (depends on 44), Wave 14 (depends on 45–52), Wave 15 (depends on 53), Wave 16 (depends on 56–59), Wave 17 (depends on 60), Wave 18 (depends on 54–62)

### Community 177 - "M6 — API contracts"
Cohesion: 0.29
Nodes (7): M6 — API contracts, Wave 28 (depends on 94; extends task 2), Wave 29 (depends on 95–99), Wave 30 (depends on 100), Wave 31 (depends on 102, 103), Wave 32 (depends on 104, 105), Wave 33 (depends on 101, 106)

### Community 178 - "helpers/db.ts"
Cohesion: 0.06
Nodes (41): bootStandalone(), bootWorkerDb(), defaultDeps, MySQLDB, schemaNameForWorker(), schemaNameFromUrl(), scratchDbName(), SqlConnection (+33 more)

### Community 180 - "adminUsers.test.ts"
Cohesion: 0.25
Nodes (6): ADMIN, adminSession, db, inject(), plebSession, USER

### Community 181 - "migration29-user-locale.test-int.ts"
Cohesion: 0.40
Nodes (5): dirs(), migrateAll(), MIGRATIONS_DIR, SCHEMA_FILE, SCRATCH_DB

### Community 183 - "timeTracking.spec.ts"
Cohesion: 0.40
Nodes (3): bugIds, db(), seedTimes()

### Community 184 - "clauseToConditions"
Cohesion: 0.43
Nodes (5): clausesToConditions(), clauseToConditions(), clauseToGroups(), quickSearchToChart(), resolveOperator()

### Community 185 - "M1 — Security and data model"
Cohesion: 0.33
Nodes (6): M1 — Security and data model, Wave 2 (depends on 3, 5, 7), Wave 3 (depends on 8–13), Wave 4 (depends on 14, 15), Wave 5 (depends on 17), Wave 6 (depends on 16–20)

### Community 186 - "M4 — Search, lists and reports"
Cohesion: 0.40
Nodes (5): M4 — Search, lists and reports, Wave 19 (depends on 63), Wave 20 (depends on 64–71), Wave 21 (depends on 72–75), Wave 22 (depends on 76–81)

### Community 187 - "getDatabaseUrl"
Cohesion: 0.50
Nodes (3): prisma@^7.10.1, getDatabaseUrl(), prisma

### Community 188 - "impersonation.test.ts"
Cohesion: 0.25
Nodes (6): ADMIN, adminSession, db, impersonationSession, inject(), TARGET

### Community 189 - "enabled.test.ts"
Cohesion: 0.50
Nodes (3): ENV_KEYS, load(), saved

### Community 190 - "importMapMigration.test-int.ts"
Cohesion: 0.50
Nodes (4): dirs(), migrateAll(), MIGRATIONS_DIR, SCRATCH_DB

### Community 191 - "whineSchema.test-int.ts"
Cohesion: 0.50
Nodes (4): dirs(), migrateAll(), MIGRATIONS_DIR, SCRATCH_DB

## Knowledge Gaps
- **56 isolated node(s):** `RFC-5322`, `RFC-2865`, `../../tsconfig.base.json`, `RFC-6238`, `RFC-6238` (+51 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 1633 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **19 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `prisma` connect `ref_vitest` to `cli.ts`, `createCustomField`, `rest.ts`, `services.test-int.ts`, `ref_vitest`, `createGroupRow`, `src/index.ts`, `ldap.ts`, `NotFoundError`, `shadowDb.ts`, `ValidationError`, `requireAuth`, `userListRepository.ts`, `bugRepository.ts`, `importPrerequisites.test-int.ts`, `run.ts`, `flagTypeAdmin.test-int.ts`, `ldap.ts`, `repairs.ts`, `restRoutes`, `createApiKeyFor`, `importWriters.ts`, `customFieldsParity.test-int.ts`, `context.ts`, `flagRepository.ts`, `scheduler.ts`, `buglistPreferencesRepository.ts`, `resolveUser`, `importRun.ts`, `mfaRepository.ts`, `ldapClient.ts`, `mfaPersistence.test-int.ts`, `seriesRepository.ts`, `bugExportRepository.ts`, `bugGroupsDerivedRead.test-int.ts`, `customFieldRepository.ts`, `extensions/registry.ts`, `siteParams.ts`, `usersAdmin.ts`, `mfaPolicy.test-int.ts`, `mfaPersistence.test-int.ts`, `seeAlsoRepository.ts`, `authProviderDispatch.test-int.ts`, `mailQueueRetention.ts`, `depTree.test-int.ts`, `bugmail.ts`, `recoveryAfterFailures.test-int.ts`, `timeTrackingRepository.ts`, `workflowRepository.ts`, `importRun.ts`, `fidelity.test-int.ts`, `seeAlsoUpdate.test-int.ts`, `permissionRepository.ts`, `authRepository.ts`, `createTaxonomy`, `userPreferenceRepository.ts`, `UnauthorizedError`, `timeTracking.test-int.ts`, `migration20-parity-fields.test-int.ts`, `voteSearch.test-int.ts`?**
  _High betweenness centrality (0.074) - this node is a cross-community bridge._
- **Are the 11 inferred relationships involving `insertBug()` (e.g. with `makeBug()` and `makeBug()`) actually correct?**
  _`insertBug()` has 11 INFERRED edges - model-reasoned connections that need verification._
- **What connects `RFC-5322`, `RFC-2865`, `../../tsconfig.base.json` to the rest of the system?**
  _56 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `src/index.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.04375 - nodes in this community are weakly interconnected._
- **Why does `NotFoundError` connect `rest.ts` to `src/index.ts`, `createGroupRow`, `ref_vitest`, `NotFoundError`, `ValidationError`, `requireAuth`, `bugRepository.ts`, `flagTypeAdmin.test-int.ts`, `restRoutes`, `flagRepository.ts`, `resolveUser`, `attachmentTools.ts`, `mfaRepository.ts`, `seriesRepository.ts`, `bugExportRepository.ts`, `bugGroupsDerivedRead.test-int.ts`, `customFieldRepository.ts`, `usersAdmin.ts`, `seeAlsoRepository.ts`, `timeTrackingRepository.ts`, `permissionRepository.ts`, `authRepository.ts`, `createTaxonomy`, `userPreferenceRepository.ts`?**
  _High betweenness centrality (0.026) - this node is a cross-community bridge._
- **Should `createCustomField` be split into smaller, more focused modules?**
  _Cohesion score 0.05735430157261795 - nodes in this community are weakly interconnected._
- **Why does `ValidationError` connect `ValidationError` to `src/index.ts`, `createCustomField`, `rest.ts`, `ldap.ts`, `createGroupRow`, `ref_vitest`, `NotFoundError`, `requireAuth`, `bugRepository.ts`, `flagTypeAdmin.test-int.ts`, `ldap.ts`, `repairs.ts`, `restRoutes`, `flagRepository.ts`, `buglistPreferencesRepository.ts`, `resolveUser`, `mfaRepository.ts`, `seriesRepository.ts`, `bugGroupsDerivedRead.test-int.ts`, `customFieldRepository.ts`, `usersAdmin.ts`, `authProviderDispatch.test-int.ts`, `seeAlsoRepository.ts`, `depTree.test-int.ts`, `timeTrackingRepository.ts`, `workflowRepository.ts`, `permissionRepository.ts`, `authRepository.ts`, `createTaxonomy`, `userPreferenceRepository.ts`?**
  _High betweenness centrality (0.023) - this node is a cross-community bridge._