# Graph Report - typezilla  (2026-11-27)

## Corpus Check
- 780 files · ~517,648 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 12 file(s) not represented in the graph (top: (none) 6, .example 2, .toml 1)

## Summary
- 4431 nodes · 13155 edges · 186 communities (167 shown, 19 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 309 edges (avg confidence: 0.9)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `7a6f0e8e`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- src/index.ts
- createCustomField
- compat.ts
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
- rest.ts
- createUser
- importWriters.ts
- writers/customFields.ts
- m1Attachments.test.ts
- workflow.ts
- flagRepository.ts
- bugs/[id]/page.tsx
- t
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
- commentRepository.ts
- accountRecovery.test-int.ts
- writers/m4.ts
- bugTokens.ts
- extensions/registry.ts
- MysqlSourceReader
- escape.ts
- ref_node_fs
- web/package.json
- bz52.web
- Typezilla Rebuild Plan
- ref_node_path
- product.ts
- transform/groups.ts
- ref_mysql2
- ForbiddenError
- mfaPolicy.test-int.ts
- schemas/customFields.ts
- releaseCheck.ts
- mfaLockEnforcement.test-int.ts
- recoveryCounter.test-int.ts
- Bugzilla 5.2 Parameter Inventory (Reference Only)
- mailQueueRetention.ts
- schemas/auth.ts
- depTree.test-int.ts
- ldapClient.test.ts
- package.json
- bugmail.ts
- new/page.tsx
- cadence.ts
- steps
- recoveryAfterFailures.test-int.ts
- params/registry.ts
- sessionHeaders
- buildCustomFieldsSchema.test.ts
- properties.test.ts
- Typezilla Status
- search/page.tsx
- bugmailParityPreferences.test.ts
- mail.test.ts
- compileChart
- ValidationError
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
- radiusClient.ts
- scheduler.ts
- M2 Importer Implementation Brief
- watchUserRepository.ts
- authRepository.ts
- exports
- createTaxonomy
- bugs/page.tsx
- userPreferenceRepository.ts
- bugmailTimeRedaction.test.ts
- directoryAccount.ts
- bugmailVisibility.test.ts
- reports/page.tsx
- compilerOptions
- privateOnlyBugmail.test.ts
- app/requests/page.tsx
- booleanChart.ts
- specific/page.tsx
- fieldValues.ts
- openapi.test-int.ts
- nav/registry.ts
- M1–M8 task index (from `docs/plans/pv3-019-parallel-plan.md`)
- server/package.json
- schemas/flag.ts
- compilerOptions
- t.ts
- bugzilla-5.2-matrix.md
- migration20-parity-fields.test-int.ts
- Typezilla
- retentionScheduler.test.ts
- voteSearch.test-int.ts
- cli.ts
- services.test-int.ts
- infra/params.ts
- FlagType
- bugsToCSV
- server.ts
- chartData.ts
- migration31-auth-provider.test-int.ts
- writers/taxonomy.ts
- Typezilla Status
- Custom Field EAV Storage
- shadowDb.ts
- bugUserLastVisitRepository.ts
- userListRepository.ts
- M0-M1 Implementation Plan
- install.sh
- tabularReport.test.ts
- allowBuilds
- importPrerequisites.test-int.ts
- API contract harness (Bugzilla 5.2 parity)
- catalogReferences.test.ts
- Typezilla Parallel Plan — Full Bugzilla 5.2 Parity (pv3)
- Typezilla Parallel Plan — Full Bugzilla Parity (pv2)
- bugmailParityAlternatives.test.ts
- scripts
- Importer fidelity harness (M0 task 3)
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
- M1 — Security and data model
- M4 — Search, lists and reports
- impersonation.test.ts
- enabled.test.ts
- authProviderDispatch.test-int.ts

## God Nodes (most connected - your core abstractions)
1. `prisma` - 221 edges
2. `createUser()` - 217 edges
3. `createTaxonomy()` - 188 edges
4. `insertBug()` - 168 edges
5. `ValidationError` - 149 edges
6. `createGroupRow()` - 139 edges
7. `NotFoundError` - 137 edges
8. `buildApp()` - 132 edges
9. `addToGroup()` - 118 edges
10. `createApiKeyFor()` - 103 edges

## Surprising Connections (you probably didn't know these)
- `Remaining review follow-ups` --references--> `BugChildTable`  [INFERRED]
  docs/plans/pv3-019-execution.md → apps/server/src/sanity/queries.ts
- `Remaining review follow-ups` --references--> `BugIdColumn`  [INFERRED]
  docs/plans/pv3-019-execution.md → apps/server/src/sanity/queries.ts
- `7. Open questions for the orchestrator / Task 23` --references--> `sendBugMail()`  [INFERRED]
  docs/plans/pv2-018-extension-compat-recon.md → apps/server/src/notifications/bugmail.ts
- `3.1 Deltas that are *bugs waiting to happen* (not just shape)` --references--> `updateBug()`  [INFERRED]
  docs/plans/pv2-018-extension-compat-recon.md → apps/server/src/repositories/bugRepository.ts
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

## Communities (186 total, 19 thin omitted)

### Community 0 - "src/index.ts"
Cohesion: 0.09
Nodes (10): VERSION, createAttachmentSchema, addMemberSchema, createGroupSchema, NOTIFICATION_EVENTS, notificationEventSchema, base, validPayload (+2 more)

### Community 1 - "createCustomField"
Cohesion: 0.07
Nodes (19): listActivity(), createCustomField(), setup(), setupOutsider(), seed(), mkFields(), authHeaders(), mkFields() (+11 more)

### Community 2 - "compat.ts"
Cohesion: 0.06
Nodes (78): recordActivity(), assertAttachmentSize(), assertAttachmentVisible(), authorizeAttachmentEdit(), deleteAttachment(), FIELD_NAMES, getAttachment(), isAdminMember() (+70 more)

### Community 3 - "ldap.ts"
Cohesion: 0.12
Nodes (19): filterAttributes(), LdapFilter, matchesFilter(), parseLdapFilter(), parseOne(), unescapeValue(), values(), attribute() (+11 more)

### Community 4 - "ref_vitest"
Cohesion: 0.06
Nodes (35): buildApp(), firstHeader(), loggerConfig(), normalize(), resolveClientIp(), createSessionFor(), loginAs(), attachmentFixture() (+27 more)

### Community 5 - "createGroupRow"
Cohesion: 0.04
Nodes (74): createAttachment(), setSystemParameter(), addToGroup(), createGroupRow(), setControl(), Taxonomy, decoyFixture(), file() (+66 more)

### Community 6 - "errorEnvelope.ts"
Cohesion: 0.09
Nodes (22): errorEnvelope(), registerErrorEnvelope(), toStatus(), 1.2 `/rest/*` in `apps/server/src/routes/products.ts`, 1.3 Non-`/rest` in `apps/server/src/routes/auth.ts`, 1. Current HTTP surface (authoritative line numbers), 2.1 Error envelope — incompatible code space, 2.2 List envelope — `{data,total,limit,offset}` vs `{bugs:[...]}` (+14 more)

### Community 7 - "firstParam"
Cohesion: 0.09
Nodes (62): ActivatePage(), Classification, ClassificationsPage(), CustomFieldsPage(), Named, FlagTypesPage(), Keyword, KeywordsPage() (+54 more)

### Community 8 - "actions.ts"
Cohesion: 0.08
Nodes (65): addCcAction(), addCommentAction(), addDependencyAction(), addSeeAlsoAction(), adminCrud(), adoptSessionCookie(), controlField(), createBugAction() (+57 more)

### Community 9 - "ref_vitest"
Cohesion: 0.05
Nodes (55): adapter, primary, prisma, clearSentMails(), getSentMails(), MailTransport, sentMails, updateBug() (+47 more)

### Community 10 - "NotFoundError"
Cohesion: 0.06
Nodes (81): ConflictError, NotFoundError, registerUser(), mapAliasConflict(), createClassification(), deleteClassification(), listClassifications(), updateClassification() (+73 more)

### Community 11 - "seedUsers.ts"
Cohesion: 0.14
Nodes (12): SEED_PASSWORD, startMysqlOnce(), API_PORT, globalSetup(), Conventions, Environment variables for apps/web, M9 Implementation Brief — Web UI, New packages in apps/web (+4 more)

### Community 12 - "e2e/helpers.ts"
Cohesion: 0.11
Nodes (8): ADMIN, API, loginAs(), PASSWORD, USER, bugIds, createdBugs, @playwright/test

### Community 13 - "requireAuth"
Cohesion: 0.05
Nodes (64): headerName(), headerValue(), resolveEnvUser(), USER_SELECT, CodedHttpError, fastify, FastifyRequest, requireAuth() (+56 more)

### Community 14 - "xml.ts"
Cohesion: 0.09
Nodes (35): ATTACHMENT_CONTAINERS, ATTACHMENT_SCALARS, AttachmentRow, BUG_CONTAINERS, BUG_SCALARS, BugRow, buildTree(), CcRow (+27 more)

### Community 15 - "bugRepository.ts"
Cohesion: 0.04
Nodes (104): InvalidReferenceError, MidairCollisionError, WorkflowError, runBugAfterUpdateHooks(), HttpError, showsDebug(), ActivityChange, applyBugUpdate() (+96 more)

### Community 16 - "tabularReport.ts"
Cohesion: 0.14
Nodes (24): RFC-4180, aggregateRows(), chartHeight(), crc32(), CRC_TABLE, csvEscape(), encodePng(), escapeXml() (+16 more)

### Community 17 - "replay.contract.test-int.ts"
Cohesion: 0.17
Nodes (14): ContractCase, ContractFixture, loadFixtures(), normalizeVolatile(), typezillaPath(), VOLATILE, VOLATILE_KEYS, ADMIN (+6 more)

### Community 18 - "run.ts"
Cohesion: 0.06
Nodes (57): PreflightError, DRY_RUN_TABLES, ImportStageError, runImport(), mapCommentTags(), FlagRow, FlagTargetRow, FlagTypeRow (+49 more)

### Community 19 - "ReportBuilder"
Cohesion: 0.06
Nodes (23): EntityCounts, ImportReport, ImportWarning, ReportBuilder, loadParamsTransform(), loadValuesTransform(), loadValuesWriter(), statusRows (+15 more)

### Community 20 - "flagTypeAdmin.test-int.ts"
Cohesion: 0.13
Nodes (8): createVersion(), duplicateFixture(), MoveFixture, moveFixture(), anyVersion(), authed(), makeGroupedType(), makeType()

### Community 21 - "ldap.ts"
Cohesion: 0.09
Nodes (26): AuthProvider, fastify, FastifyInstance, getAuthProvider(), ldapEnvConfig(), parseRoleMap(), LDAP_PARAMS, RADIUS_PARAMS (+18 more)

### Community 22 - "repairs.ts"
Cohesion: 0.09
Nodes (32): claimable(), createEnvTransport(), deliver(), flushMailQueue(), getTransport(), isOn(), readParam(), send() (+24 more)

### Community 23 - "bugs.ts"
Cohesion: 0.08
Nodes (28): ACTIVITY_FIELD_NAMES, ActivityLookups, ActivityRow, EMAIL_FIELDS, mapActivity(), BugRow, attachIdFromExtraData(), CommentRow (+20 more)

### Community 24 - "rest.ts"
Cohesion: 0.05
Nodes (55): withSeeAlso(), listFieldValues(), listKeywords(), id, parseChart(), timeReportQuery, timeTrackingRoutes(), addCommentBody (+47 more)

### Community 25 - "createUser"
Cohesion: 0.03
Nodes (50): FIXTURES_DIR, SeedContext, SEEDS, seedUser(), createApiKeyFor(), createUser(), authed(), authed() (+42 more)

### Community 26 - "importWriters.ts"
Cohesion: 0.12
Nodes (27): bugBatch(), Ctx, fetchFixtureBlob(), FIXTURE_BLOBS, importAttachments(), importBugs(), importTaxonomy(), importThroughBugs() (+19 more)

### Community 27 - "writers/customFields.ts"
Cohesion: 0.09
Nodes (23): existing(), ids(), runPreflight(), SourceReader, CustomFieldType, inferType(), isBoolean(), isDate() (+15 more)

### Community 28 - "m1Attachments.test.ts"
Cohesion: 0.19
Nodes (7): AttachmentRow, mapAttachment(), AttachmentInput, harness(), lookups, lookups, row

### Community 29 - "workflow.ts"
Cohesion: 0.06
Nodes (26): BugLookups, mapBug(), mapBugTime(), Condition, FIELDS, IGNORED, MappedSeeAlso, SeeAlsoRow (+18 more)

### Community 30 - "flagRepository.ts"
Cohesion: 0.11
Nodes (26): ActorContext, currentActor(), currentRequestId(), runWithActor(), storage, activityEntry(), activityValue(), addFlagExclusion() (+18 more)

### Community 31 - "bugs/[id]/page.tsx"
Cohesion: 0.07
Nodes (36): dependencies, next@^16.4.6, react@^19.3.1, react-dom@^19.3.1, Comment(), CommentBody(), CommentData, Activity (+28 more)

### Community 32 - "t"
Cohesion: 0.13
Nodes (19): CustomFieldInputs(), EDITABLE_RESOLUTIONS, EditBug, EditForm(), EditProductOption, BugTimes, TimeTrackingFields(), TreeControls() (+11 more)

### Community 33 - "mysql"
Cohesion: 0.05
Nodes (37): context, dockerfile, mailpit, mysql, DATABASE_URL, HOST, MYSQL_DATABASE, MYSQL_PASSWORD (+29 more)

### Community 34 - "buglistPreferencesRepository.ts"
Cohesion: 0.18
Nodes (12): BuglistPreferences, BuglistPreferencesPatch, BuglistSortKey, decodeColumns(), decodeSort(), getBuglistPreferences(), updateBuglistPreferences(), buglistPreferencesRoutes() (+4 more)

### Community 35 - "resolveUser"
Cohesion: 0.08
Nodes (36): resolveUser(), resolveApiKeyUser(), buildDirectionTree(), deepestLevel(), DependencyTree, DependencyTreeNode, DependencyTreeOptions, expandNode() (+28 more)

### Community 36 - "importRun.ts"
Cohesion: 0.11
Nodes (22): failingSource(), fakeSource(), FakeSourceOptions, fullColumns(), Row, SchemaColumn, importOptions(), loadCli() (+14 more)

### Community 37 - "attachmentTools.ts"
Cohesion: 0.06
Nodes (48): AttachmentBaseConfig, AttachmentBaseRequest, buildAppBaseRedirect(), buildAttachmentBaseRedirect(), DEFAULT_PORTS, isAttachmentBaseHost(), sameHost(), splitHost() (+40 more)

### Community 38 - "server/package.json"
Cohesion: 0.08
Nodes (35): dependencies, bcrypt@^6.0.0, fastify@^5.12.7, @fastify/cookie@^11.1.3, @fastify/multipart@^10.1.5, @fastify/rate-limit@^11.2.1, @fastify/swagger@^9.9.2, @fastify/swagger-ui@^6.1.2 (+27 more)

### Community 39 - "mfaRepository.ts"
Cohesion: 0.12
Nodes (36): base32Decode(), base32Encode(), generateTotpSecret(), otpauthUrl(), totpAt(), RFC-6238, verifyTotp(), verifyTotpStep() (+28 more)

### Community 40 - "2026-11-20 — M0 Wave 1"
Cohesion: 0.11
Nodes (18): toApiBug(), 2026-11-20 — M0 Wave 1, M1 execution and first gate, M2 implementation and working gate, M3 task 53 + 52 — schema slice and importer M3 (2026-11-22), Next work, Next work, pv3 execution log (+10 more)

### Community 41 - "shared/package.json"
Cohesion: 0.19
Nodes (12): dependencies, zod@^4.6.7, devDependencies, fast-check@^4.10.2, @types/node@^26.6.6, typescript@^5.9.3, name, private (+4 more)

### Community 42 - "ldapClient.ts"
Cohesion: 0.15
Nodes (19): bind(), boundConnections, cacheKey(), Connection, encodeLength(), enumerated(), integer(), ldapMessage() (+11 more)

### Community 43 - "mfaPersistence.test-int.ts"
Cohesion: 0.08
Nodes (28): base32Decode(), codeFor(), enrollAndActivate(), passwordLoginForMfa(), post(), STEP, T0, totpAt() (+20 more)

### Community 44 - "seriesRepository.ts"
Cohesion: 0.05
Nodes (67): CollectResult, collectStats(), isRealCalendarDate(), lockName(), OLD_DATASETS, OPEN_DATASETS, RESOLVED_DATASETS, runCollection() (+59 more)

### Community 45 - "commentRepository.ts"
Cohesion: 0.07
Nodes (37): ActivityRow, AttachmentRow, CommentRow, findBug(), isInsider(), loadBugExport(), listAllBugs(), editComment() (+29 more)

### Community 46 - "accountRecovery.test-int.ts"
Cohesion: 0.12
Nodes (14): TestUser, changeEmail(), failLogins(), login(), loginAsAdmin(), mailTo(), post(), T0 (+6 more)

### Community 47 - "writers/m4.ts"
Cohesion: 0.21
Nodes (19): asUtcDate(), BugUserLastVisitRow, CategoryGroupMapRow, NamedqueryFooterLinkRow, NamedqueryGroupMapRow, ProfileSettingRow, SeriesDataRow, seriesDate() (+11 more)

### Community 48 - "bugTokens.ts"
Cohesion: 0.20
Nodes (18): assertTokenSecretConfigured(), canonicalIds(), decode(), encode(), expiresAt(), issueMassToken(), issueUpdateToken(), resolveTokenSecret() (+10 more)

### Community 49 - "extensions/registry.ts"
Cohesion: 0.09
Nodes (18): bugAfterUpdate, BugAfterUpdateContext, bugBeforeUpdate, BugBeforeUpdateContext, HookHandler, hooks, HookUnregister, HookVetoError (+10 more)

### Community 50 - "MysqlSourceReader"
Cohesion: 0.20
Nodes (5): isCfName(), MysqlSourceReader, q(), SchemaInfo, readSource()

### Community 51 - "escape.ts"
Cohesion: 0.13
Nodes (23): atomFeed(), AtomFeedInput, buglistLongHtml(), fieldRow(), LongBug, LongBugAttachment, LongBugComment, truncationNote() (+15 more)

### Community 52 - "ref_node_fs"
Cohesion: 0.09
Nodes (19): FeatureRouteModule, featureRoutes(), loadFeatureRouteModules(), fixtureDir, readme, FIXTURE_README, README, findForbiddenImports() (+11 more)

### Community 53 - "web/package.json"
Cohesion: 0.12
Nodes (20): @typezilla/shared@workspace:*, devDependencies, mysql2@^3.24.6, @playwright/test@^1.64.1, @types/node@^26.6.5, @types/react@^19.3.0, @types/react-dom@^19.3.0, typescript@^5.9.3 (+12 more)

### Community 54 - "bz52.web"
Cohesion: 0.09
Nodes (22): context, dockerfile, build, environment, image, tmpfs, volumes, build (+14 more)

### Community 55 - "Typezilla Rebuild Plan"
Cohesion: 0.09
Nodes (18): Permission Engine Design, Typezilla Rebuild Plan, Monorepo Layout, Test Strategy, Bug Workflow State Machine, M2 Identity and Sessions Brief, Permission Property Invariants, M3 Permission Engine Brief (+10 more)

### Community 56 - "ref_node_path"
Cohesion: 0.11
Nodes (7): root, page(), src(), pages, pages, here, tsFilesUnderApp()

### Community 57 - "product.ts"
Cohesion: 0.18
Nodes (12): createProductSchema, GROUP_CONTROLS, groupControlSchema, productGroupControlSchema, votePolicySchema, BugVoteCount, castVoteSchema, INT32_MAX (+4 more)

### Community 58 - "transform/groups.ts"
Cohesion: 0.19
Nodes (13): CONTROL_VALUES, flattenGroups(), GroupGroupRow, GroupRow, mapGroup(), mapGroupName(), UserGroupRow, mapUser() (+5 more)

### Community 59 - "ref_mysql2"
Cohesion: 0.08
Nodes (24): startMysqlOnceForWorker(), BRIEF_TABLES, Fixture, load(), schemaExists(), lockFree(), dirs(), migrateAll() (+16 more)

### Community 60 - "ForbiddenError"
Cohesion: 0.06
Nodes (53): ForbiddenError, BugListQuery, listBugs(), ListBugsOptions, orderByInput(), createSavedSearch(), deleteSavedSearch(), getSavedSearch() (+45 more)

### Community 61 - "mfaPolicy.test-int.ts"
Cohesion: 0.23
Nodes (11): base32Decode(), codeFor(), createAdmin(), enrollAndActivate(), post(), put(), requireMfa(), STEP (+3 more)

### Community 62 - "schemas/customFields.ts"
Cohesion: 0.10
Nodes (22): CUSTOM_FIELD_TYPES, CustomFieldInput, customFieldInputSchema, customFieldNameSchema, CustomFieldOptionInput, customFieldOptionInputSchema, CustomFieldType, customFieldTypeSchema (+14 more)

### Community 63 - "releaseCheck.ts"
Cohesion: 0.29
Nodes (9): CacheConfig, cacheGet(), cacheKey(), cacheSet(), exchange(), pickServer(), fetchText(), lastAttempt (+1 more)

### Community 64 - "mfaLockEnforcement.test-int.ts"
Cohesion: 0.26
Nodes (10): base32Decode(), codeFor(), enrollAndActivate(), lockOutViaWrongTotp(), passwordLoginForMfa(), post(), STEP, T0 (+2 more)

### Community 65 - "recoveryCounter.test-int.ts"
Cohesion: 0.24
Nodes (9): base32Decode(), codeFor(), enrollAndActivate(), passwordLoginForMfa(), post(), STEP, T0, totpAt() (+1 more)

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
Nodes (24): BugChange, determineEvent(), escapeHtml(), EventType, EVT, FIELD_TO_EVENT, fieldToEvent(), formatInstant() (+16 more)

### Community 73 - "new/page.tsx"
Cohesion: 0.24
Nodes (6): CloneDraft, TEMPLATE_FIELDS, CustomFieldDef, CustomFieldOptionDef, customFieldsFromForm(), defs

### Community 74 - "cadence.ts"
Cohesion: 0.27
Nodes (7): isDue(), isoDayOfWeek(), nextDueAfter(), slotOn(), WhineScheduleSpec, daily, load()

### Community 75 - "steps"
Cohesion: 0.09
Nodes (28): runs-on, steps, jobs, e2e, security, test, name, on (+20 more)

### Community 76 - "recoveryAfterFailures.test-int.ts"
Cohesion: 0.26
Nodes (10): base32Decode(), codeFor(), enrollAndActivate(), fourWrongTotp(), passwordLoginForMfa(), post(), STEP, T0 (+2 more)

### Community 77 - "params/registry.ts"
Cohesion: 0.18
Nodes (9): PARAM_PANELS, PARAMS, ParamSpec, ParamType, SELECT_CHOICES, ValidatedParam, EXPECTED, EXPECTED_PANELS (+1 more)

### Community 78 - "sessionHeaders"
Cohesion: 0.05
Nodes (37): config, GET(), GET(), FORMATS, GET(), FORMATS, GET(), SiblingPatch (+29 more)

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

### Community 85 - "compileChart"
Cohesion: 0.15
Nodes (11): CHART_FIELDS, compileChart(), one(), single(), chart, condition, field, operator (+3 more)

### Community 86 - "ValidationError"
Cohesion: 0.05
Nodes (71): ValidationError, addCustomFieldOption(), afterValue(), assertField(), assertProductsExist(), assertVisibilityControl(), beforeValue(), CustomFieldOptionPatch (+63 more)

### Community 87 - "seeAlso/index.ts"
Cohesion: 0.26
Nodes (12): classifyTracker(), invalid(), isSeeAlsoUrl(), NormalizedSeeAlsoUrl, normalizeSeeAlsoUrl(), positiveInt(), seeAlsoMutationBodySchema, seeAlsoReplacementSchema (+4 more)

### Community 88 - "workflowRepository.ts"
Cohesion: 0.07
Nodes (33): assertNoStrandedBugs(), findTransition(), getWorkflowDefinition(), pairKey(), saveWorkflowDefinition(), WorkflowDb, Corrections made during orchestrator verification, Delegation outcomes (+25 more)

### Community 89 - "bugVisibility.test.ts"
Cohesion: 0.24
Nodes (5): VisibilityControl, CONTROL_VALUES, distinctIds(), groupsAndOutsideUser(), userIdOutsideGroups()

### Community 90 - "M6 Search and Bug Lists Brief"
Cohesion: 0.15
Nodes (9): Whine Scheduler, Boolean Chart Query Builder, CSV Export Function, Quicksearch Parser, Saved Searches, M6 Search and Bug Lists Brief, CSV Export, Grouped-Count Reports (+1 more)

### Community 91 - "importRun.ts"
Cohesion: 0.09
Nodes (19): FIXTURE_DIR, fixtureDbName(), loadBugzillaFixture(), fixtureSql(), FROZEN, runFixtureImport(), snapshotTarget(), tableCounts() (+11 more)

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

### Community 97 - "radiusClient.ts"
Cohesion: 0.36
Nodes (7): attribute(), hidePassword(), md5(), parseServer(), radiusAuthenticate(), RadiusOptions, RFC-2865

### Community 99 - "M2 Importer Implementation Brief"
Cohesion: 0.18
Nodes (9): Bugzilla 5 Test Fixture, Golden Import Snapshot, ImportMap Id Mapping, Import Report, M2 Importer Implementation Brief, M2 Outcome Notes, Import Preflight Checks, Source Charset Modes (+1 more)

### Community 100 - "watchUserRepository.ts"
Cohesion: 0.46
Nodes (5): WatchError, addWatch(), getWatchers(), getWatching(), removeWatch()

### Community 101 - "authRepository.ts"
Cohesion: 0.10
Nodes (36): applyRegistrationPolicy(), Complexity, COMPLEXITY_RULES, configuredComplexity(), loginPasswordNeedsChange(), parseRegexpParam(), sessionCookieSettings(), ldapOverrides() (+28 more)

### Community 102 - "exports"
Cohesion: 0.15
Nodes (13): exports, ./charts/tabularReport, ./i18n, ./import/xml, ./params, ./patch, ./permissions, ./permissions/bugVisibility (+5 more)

### Community 103 - "createTaxonomy"
Cohesion: 0.05
Nodes (51): createComponent(), createProduct(), createTaxonomy(), insertBug(), authorOwnsAttachment(), editorAuthoredAttachmentOnOthersBug(), insertAttachment(), spies (+43 more)

### Community 104 - "bugs/page.tsx"
Cohesion: 0.12
Nodes (19): BugRow, MassChangeTable(), PRIORITIES, BugListPage(), BuglistPreferences, columnsParam(), resolveColumns(), resolveSort() (+11 more)

### Community 105 - "userPreferenceRepository.ts"
Cohesion: 0.22
Nodes (20): listPersonalRequests(), assertKnownSetting(), buildRow(), catalogEntry(), definitionOrThrow(), getUserPreference(), listUserPreferences(), readRow() (+12 more)

### Community 107 - "directoryAccount.ts"
Cohesion: 0.21
Nodes (12): INVALID_CREDENTIALS, isLocalAccount(), signInDirectoryAccount(), loginInput, RadiusConfig, MfaRequiredError, AUTH_PROVIDER_RADIUS, login() (+4 more)

### Community 109 - "reports/page.tsx"
Cohesion: 0.13
Nodes (16): GROUP_BY_FIELDS, Report, ReportGroup, ReportsPage(), SavedSearch, TabularPage, TabularTable, TimeReport (+8 more)

### Community 110 - "compilerOptions"
Cohesion: 0.18
Nodes (10): compilerOptions, allowJs, incremental, jsx, moduleResolution, plugins, exclude, extends (+2 more)

### Community 112 - "app/requests/page.tsx"
Cohesion: 0.32
Nodes (7): groupKey(), requesteeLabel(), RequestQueue, RequestRow, RequestsPage(), STATUS_LABEL, Translate

### Community 113 - "booleanChart.ts"
Cohesion: 0.12
Nodes (22): BooleanChartGroup, BugWhere, ChartField, compileCondition(), compileConditionLeaf(), compileCustomCondition(), Condition, conditionSchema (+14 more)

### Community 114 - "specific/page.tsx"
Cohesion: 0.29
Nodes (7): BugRow, CLOSED_STATUSES, Comment, commentWordsMatch(), MetaProduct, OPEN_STATUSES, SpecificBugSearchPage()

### Community 115 - "fieldValues.ts"
Cohesion: 0.38
Nodes (5): EDITABLE_FIELD_NAMES, EditableFieldName, editableFieldNameSchema, FieldValueInput, fieldValueInputSchema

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
Cohesion: 0.22
Nodes (9): devDependencies, @types/bcrypt@^6.0.0, @types/nodemailer@^8.0.2, typescript@^5.9.3, vitest@^5.0.5, typescript, vitest, @types/bcrypt (+1 more)

### Community 120 - "schemas/flag.ts"
Cohesion: 0.43
Nodes (5): CreateFlagTypeInput, createFlagTypeSchema, FlagStatus, flagStatusSchema, setFlagSchema

### Community 121 - "compilerOptions"
Cohesion: 0.20
Nodes (9): compilerOptions, esModuleInterop, forceConsistentCasingInFileNames, module, moduleResolution, noEmit, skipLibCheck, strict (+1 more)

### Community 122 - "t.ts"
Cohesion: 0.15
Nodes (12): Catalog, catalog, en, Locale, localeSchema, SUPPORTED_LOCALES, UserLocale, mailCatalog (+4 more)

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
Cohesion: 0.07
Nodes (35): CliDeps, defaultSource(), errorText(), issueLines(), Out, printReport(), runCli(), Source (+27 more)

### Community 129 - "services.test-int.ts"
Cohesion: 0.12
Nodes (5): resolveWorkerId(), ENV_VARS, PARAMS, radiusAccept(), startRadiusServer()

### Community 130 - "infra/params.ts"
Cohesion: 0.40
Nodes (5): INFRA_PARAMS, InfraParams, loadInfraParams(), perRequest, readInfraParams()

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

### Community 135 - "migration31-auth-provider.test-int.ts"
Cohesion: 0.40
Nodes (5): dirs(), migrateAll(), MIGRATIONS_DIR, SCHEMA_FILE, SCRATCH_DB

### Community 136 - "writers/taxonomy.ts"
Cohesion: 0.12
Nodes (17): mapControlValue(), diffVisibility(), GroupControlRow, mapGroupControl(), ClassificationRow, mapClassification(), Named, TaxonomyInput (+9 more)

### Community 137 - "Typezilla Status"
Cohesion: 0.29
Nodes (4): Ops 015 Harness and Hygiene, Phase 5 Cost Results, Parallel Integration Suite, Per-worker Database Schemas

### Community 138 - "Custom Field EAV Storage"
Cohesion: 0.29
Nodes (5): M3 Custom Fields, Runtime Zod Schema Builder, Custom Field EAV Storage, M3 Custom Fields Implementation Brief, M3 Outcome Notes

### Community 139 - "shadowDb.ts"
Cohesion: 0.19
Nodes (11): getDatabaseUrl(), registerInfraEffects(), clients, closeShadowClients(), runWithShadow(), SHADOW_MODELS, shadowClientFor(), ShadowConfig (+3 more)

### Community 140 - "bugUserLastVisitRepository.ts"
Cohesion: 0.25
Nodes (16): assertInvolved(), BUG_SELECT, BugUserLastVisitRow, getLastVisit(), getLastVisits(), insiderEmails(), listLastVisits(), pruneLastVisits() (+8 more)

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
Cohesion: 0.33
Nodes (5): CORE_GROUPS, ensureCoreGroups(), runSeed(), USER_PREFERENCE_CATALOG, CORE

### Community 147 - "API contract harness (Bugzilla 5.2 parity)"
Cohesion: 0.33
Nodes (5): API contract harness (Bugzilla 5.2 parity), Fixtures, Layout, Recording fixtures from the live 5.2 reference, Running the replay (offline, deterministic)

### Community 148 - "catalogReferences.test.ts"
Cohesion: 0.31
Nodes (7): FeatureCatalog, loadFeatureCatalogs(), mergeFeatureCatalogs(), here, referencedKeys(), SRC_ROOTS, tsFiles()

### Community 149 - "Typezilla Parallel Plan — Full Bugzilla 5.2 Parity (pv3)"
Cohesion: 0.10
Nodes (19): M0 — Specification and harnesses, M5 — Mail, M7 — Importer and XML completeness, M8 — Final checks, Risks and mitigations, Rules for every subagent prompt, Scope and acceptance criteria, Typezilla Parallel Plan — Full Bugzilla 5.2 Parity (pv3) (+11 more)

### Community 151 - "Typezilla Parallel Plan — Full Bugzilla Parity (pv2)"
Cohesion: 0.50
Nodes (3): Context for the executing session, Execution notes for the orchestrating session, Typezilla Parallel Plan — Full Bugzilla Parity (pv2)

### Community 152 - "bugmailParityAlternatives.test.ts"
Cohesion: 0.29
Nodes (3): getUserPreference, sendMail, state

### Community 154 - "scripts"
Cohesion: 0.40
Nodes (5): scripts, dev, import, seed, test:integration

### Community 155 - "Importer fidelity harness (M0 task 3)"
Cohesion: 0.40
Nodes (4): Current state: MINIMAL DEV FIXTURE (intentionally red), Importer fidelity harness (M0 task 3), Regenerating the reference dump, Running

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
Cohesion: 0.13
Nodes (24): Session, getPreferencesForUsers(), buildWhineMail(), BuildWhineMailInput, MAIL_ROW_CAP, WhineRow, claimTick(), MAIL_COLUMNS (+16 more)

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
Cohesion: 0.09
Nodes (32): clausesToConditions(), clauseToConditions(), clauseToGroups(), DATE_FIELDS, defaultWords(), EXEC_FIELD_MAP, EXECUTABLE_FIELDS, expandOrTerms() (+24 more)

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
Cohesion: 0.09
Nodes (29): mysql-memory-server@^1.17.0, bootStandalone(), bootWorkerDb(), defaultDeps, MySQLDB, schemaNameForWorker(), schemaNameFromUrl(), scratchDbName() (+21 more)

### Community 180 - "adminUsers.test.ts"
Cohesion: 0.25
Nodes (6): ADMIN, adminSession, db, inject(), plebSession, USER

### Community 181 - "migration29-user-locale.test-int.ts"
Cohesion: 0.40
Nodes (5): dirs(), migrateAll(), MIGRATIONS_DIR, SCHEMA_FILE, SCRATCH_DB

### Community 183 - "timeTracking.spec.ts"
Cohesion: 0.40
Nodes (3): bugIds, db(), seedTimes()

### Community 185 - "M1 — Security and data model"
Cohesion: 0.33
Nodes (6): M1 — Security and data model, Wave 2 (depends on 3, 5, 7), Wave 3 (depends on 8–13), Wave 4 (depends on 14, 15), Wave 5 (depends on 17), Wave 6 (depends on 16–20)

### Community 186 - "M4 — Search, lists and reports"
Cohesion: 0.40
Nodes (5): M4 — Search, lists and reports, Wave 19 (depends on 63), Wave 20 (depends on 64–71), Wave 21 (depends on 72–75), Wave 22 (depends on 76–81)

### Community 188 - "impersonation.test.ts"
Cohesion: 0.25
Nodes (6): ADMIN, adminSession, db, impersonationSession, inject(), TARGET

### Community 189 - "enabled.test.ts"
Cohesion: 0.50
Nodes (3): ENV_KEYS, load(), saved

## Knowledge Gaps
- **56 isolated node(s):** `RFC-2865`, `../../tsconfig.base.json`, `RFC-4180`, `RFC-4180`, `RFC-4180` (+51 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 1633 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **19 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `prisma` connect `ref_vitest` to `cli.ts`, `createCustomField`, `infra/params.ts`, `compat.ts`, `ref_vitest`, `createGroupRow`, `services.test-int.ts`, `ldap.ts`, `NotFoundError`, `seedUsers.ts`, `bugUserLastVisitRepository.ts`, `requireAuth`, `userListRepository.ts`, `bugRepository.ts`, `importPrerequisites.test-int.ts`, `run.ts`, `flagTypeAdmin.test-int.ts`, `ldap.ts`, `repairs.ts`, `rest.ts`, `createUser`, `importWriters.ts`, `flagRepository.ts`, `scheduler.ts`, `buglistPreferencesRepository.ts`, `resolveUser`, `importRun.ts`, `mfaRepository.ts`, `ldapClient.ts`, `mfaPersistence.test-int.ts`, `seriesRepository.ts`, `commentRepository.ts`, `accountRecovery.test-int.ts`, `extensions/registry.ts`, `ForbiddenError`, `mfaPolicy.test-int.ts`, `authProviderDispatch.test-int.ts`, `mfaLockEnforcement.test-int.ts`, `recoveryCounter.test-int.ts`, `mailQueueRetention.ts`, `depTree.test-int.ts`, `bugmail.ts`, `recoveryAfterFailures.test-int.ts`, `ValidationError`, `workflowRepository.ts`, `importRun.ts`, `fidelity.test-int.ts`, `watchUserRepository.ts`, `authRepository.ts`, `createTaxonomy`, `userPreferenceRepository.ts`, `directoryAccount.ts`, `migration20-parity-fields.test-int.ts`, `voteSearch.test-int.ts`?**
  _High betweenness centrality (0.078) - this node is a cross-community bridge._
- **Are the 11 inferred relationships involving `insertBug()` (e.g. with `makeBug()` and `makeBug()`) actually correct?**
  _`insertBug()` has 11 INFERRED edges - model-reasoned connections that need verification._
- **What connects `RFC-2865`, `../../tsconfig.base.json`, `RFC-4180` to the rest of the system?**
  _56 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `src/index.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.09401709401709402 - nodes in this community are weakly interconnected._
- **Why does `Typezilla Parallel Plan — Full Bugzilla 5.2 Parity (pv3)` connect `Typezilla Parallel Plan — Full Bugzilla 5.2 Parity (pv3)` to `M2 — Admin configuration`, `M3 — Bug features`, `M6 — API contracts`, `M1 — Security and data model`, `M4 — Search, lists and reports`?**
  _High betweenness centrality (0.037) - this node is a cross-community bridge._
- **Should `createCustomField` be split into smaller, more focused modules?**
  _Cohesion score 0.06685633001422475 - nodes in this community are weakly interconnected._
- **Why does `canSeeBug()` connect `permissions/index.ts` to `bugVisibility.test.ts`, `bugRepository.ts`, `properties.test.ts`, `run.ts`, `Typezilla Parallel Plan — Full Bugzilla 5.2 Parity (pv3)`, `M1–M8 task index (from `docs/plans/pv3-019-parallel-plan.md`)`, `M1 — Security and data model`?**
  _High betweenness centrality (0.035) - this node is a cross-community bridge._