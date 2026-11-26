# Graph Report - typezilla  (2026-11-26)

## Corpus Check
- 745 files · ~482,914 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 12 file(s) not represented in the graph (top: (none) 6, .example 2, .toml 1)

## Summary
- 4140 nodes · 12479 edges · 190 communities (165 shown, 25 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 305 edges (avg confidence: 0.9)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `3adfd440`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- ldap.ts
- dependencyRepository.ts
- rest.ts
- ValidationError
- ref_vitest
- buglistFormats.ts
- startMysqlOnceForWorker
- firstParam
- actions.ts
- ref_vitest
- NotFoundError
- ValidationError
- e2e/helpers.ts
- ref_mysql2
- xml.ts
- mysqlReader.ts
- tabularReport.ts
- t
- MysqlSourceReader
- ReportBuilder
- permissionRepository.ts
- ldap.ts
- repairs.ts
- bugs.ts
- compat.ts
- createUser
- importWriters.ts
- writers/customFields.ts
- run.ts
- workflow.ts
- layout.tsx
- authSecurityHardening.test-int.ts
- web/package.json
- mysql
- Recon already done (paste into task prompts where noted)
- flagTypeAdmin.test-int.ts
- importPreflight.test-int.ts
- attachmentTools.ts
- dependencies
- mfaRepository.ts
- bugLifecycle.test-int.ts
- savedSearch.ts
- ldapClient.ts
- massChange.ts
- cli.ts
- m1Attachments.test.ts
- ForbiddenError
- requireAuth
- recorder.ts
- bugmail.ts
- flagRepository.ts
- services.test-int.ts
- ref_node_fs
- UnauthorizedError
- bz52.web
- Typezilla Rebuild Plan
- requireAdmin
- seeAlso/index.ts
- transform/groups.ts
- params/registry.ts
- mfaPersistence.test-int.ts
- accountRecovery.test-int.ts
- requestQueueRepository.ts
- attachmentBase.ts
- usersAdmin.ts
- booleanChart.ts
- Bugzilla 5.2 Parameter Inventory (Reference Only)
- mailQueueRetention.ts
- schemas/auth.ts
- createGroupRow
- attachmentTools.ts
- package.json
- shared/package.json
- lookupMap
- cadence.ts
- steps
- schemas/customFields.ts
- siteParams.ts
- sessionHeaders
- exports
- bugParityUpdate.test-int.ts
- Typezilla Status
- ldapClient.test.ts
- M2 — Admin configuration
- mail.test.ts
- compileChart
- bugRepository.ts
- t.ts
- workflowRepository.ts
- bugsToCSV
- M6 Search and Bug Lists Brief
- markdown.test.ts
- xmlReader.ts
- permissions/index.ts
- helpers/db.ts
- Bugzilla 5.2 WebService Method Inventory (M0 task 1c)
- pv3 M4 — search, lists, reports, charts, requests, user pages
- mfaLockEnforcement.test-int.ts
- scheduler.ts
- M2 Importer Implementation Brief
- writers/taxonomy.ts
- authRepository.ts
- parseBug
- depTree.test-int.ts
- src/index.ts
- server.ts
- recoveryAfterFailures.test-int.ts
- 2026-11-20 — M0 Wave 1
- search/report.ts
- reports/page.tsx
- compilerOptions
- BugStatus
- features/params.ts
- openapi.test-int.ts
- bugVisibility.test.ts
- flagTypes.ts
- src/db.ts
- nav/registry.ts
- M1–M8 task index (from `docs/plans/pv3-019-parallel-plan.md`)
- server/package.json
- resolveLocale.test.ts
- compilerOptions
- bugs/page.tsx
- bugzilla-5.2-matrix.md
- buildCustomFieldsSchema.test.ts
- Typezilla
- timeTracking.test-int.ts
- fidelity.test-int.ts
- chartData.ts
- catalogReferences.test.ts
- @fastify/cookie
- FlagType
- transitions.test.ts
- pv2-018 Task 23 — Bugzilla REST v1 compatibility layer
- fastify-type-provider-zod
- @fastify/rate-limit
- product.ts
- Typezilla Status
- Custom Field EAV Storage
- bugTemplates.ts
- impersonation.test.ts
- envAuth.ts
- M0-M1 Implementation Plan
- install.sh
- tabularReport.test.ts
- allowBuilds
- createTaxonomy
- API contract harness (Bugzilla 5.2 parity)
- M6 — API contracts
- M5 — Mail
- bugmailVisibility.test.ts
- privateOnlyBugmail.test.ts
- M3 — Bug features
- migration20-parity-fields.test-int.ts
- scripts
- Importer fidelity harness (M0 task 3)
- next.config.ts
- Bugzilla 5.2 Parity Matrix — Index
- chartData.test.ts
- scheduler.ts
- server/tsconfig.json
- BugVote Model
- migration31-auth-provider.test-int.ts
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
- timeTracking.spec.ts
- enabled.test.ts
- schemas/bug.ts
- importMapMigration.test-int.ts
- migration25-voting.test-int.ts
- whineSchema.test-int.ts
- whines.ts
- M4 — Search, lists and reports
- @fastify/multipart
- series.ts
- @fastify/swagger-ui
- Typezilla Parallel Plan — Full Bugzilla 5.2 Parity (pv3)
- @prisma/adapter-mariadb
- @prisma/client@^7.10.1

## God Nodes (most connected - your core abstractions)
1. `prisma` - 212 edges
2. `createUser()` - 207 edges
3. `createTaxonomy()` - 182 edges
4. `insertBug()` - 162 edges
5. `ValidationError` - 141 edges
6. `createGroupRow()` - 136 edges
7. `NotFoundError` - 132 edges
8. `buildApp()` - 128 edges
9. `addToGroup()` - 115 edges
10. `restRoutes()` - 101 edges

## Surprising Connections (you probably didn't know these)
- `Wave 4 (depends on 3)` --references--> `LdapAuthProvider`  [INFERRED]
  docs/plans/pv2-018-parallel-plan.md → apps/server/src/auth/providers/ldap.ts
- `Remaining review follow-ups` --references--> `BugChildTable`  [INFERRED]
  docs/plans/pv3-019-execution.md → apps/server/src/sanity/queries.ts
- `Remaining review follow-ups` --references--> `BugIdColumn`  [INFERRED]
  docs/plans/pv3-019-execution.md → apps/server/src/sanity/queries.ts
- `1. Auth (Bugzilla credential forms)` --references--> `resolveUser()`  [INFERRED]
  docs/plans/pv2-018-task23-compat.md → apps/server/src/middleware/auth.ts
- `2.5 Login — `/rest/login` does not exist` --references--> `createApiKey()`  [INFERRED]
  docs/plans/pv2-018-extension-compat-recon.md → apps/server/src/repositories/authRepository.ts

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

## Communities (190 total, 25 thin omitted)

### Community 0 - "ldap.ts"
Cohesion: 0.12
Nodes (19): filterAttributes(), LdapFilter, matchesFilter(), parseLdapFilter(), parseOne(), unescapeValue(), values(), attribute() (+11 more)

### Community 1 - "dependencyRepository.ts"
Cohesion: 0.09
Nodes (37): WorkflowError, assertMoveAllowed(), addDependency(), applyCreateDependencies(), buildDirectionTree(), deepestLevel(), DependencyTree, DependencyTreeNode (+29 more)

### Community 2 - "rest.ts"
Cohesion: 0.05
Nodes (83): WatchError, getAttachment(), cloneCustomFieldValues(), customFieldValue(), customFieldValues(), getBug(), keywordNames(), listBugs() (+75 more)

### Community 3 - "ValidationError"
Cohesion: 0.06
Nodes (42): clauseToCondition(), compileBugWhere(), CustomFieldView, getViewer(), AxisDef, buildReportSelect(), combinedReportSelect(), customAxisExtractor() (+34 more)

### Community 4 - "ref_vitest"
Cohesion: 0.05
Nodes (42): buildApp(), firstHeader(), loggerConfig(), normalize(), resolveClientIp(), FeatureRouteModule, featureRoutes(), loadFeatureRouteModules() (+34 more)

### Community 5 - "buglistFormats.ts"
Cohesion: 0.06
Nodes (50): BuglistPreferences, BuglistPreferencesPatch, BuglistSortKey, decodeColumns(), decodeSort(), getBuglistPreferences(), updateBuglistPreferences(), baseUrlFor() (+42 more)

### Community 6 - "startMysqlOnceForWorker"
Cohesion: 0.13
Nodes (12): FIXTURE_DIR, fixtureDbName(), loadBugzillaFixture(), startMysqlOnceForWorker(), fixtureSql(), BRIEF_TABLES, Fixture, load() (+4 more)

### Community 7 - "firstParam"
Cohesion: 0.07
Nodes (74): ActivatePage(), Classification, ClassificationsPage(), CustomFieldsPage(), Named, FlagTypesPage(), Keyword, KeywordsPage() (+66 more)

### Community 8 - "actions.ts"
Cohesion: 0.08
Nodes (64): GET(), addCcAction(), addCommentAction(), addDependencyAction(), addSeeAlsoAction(), adminCrud(), adoptSessionCookie(), controlField() (+56 more)

### Community 9 - "ref_vitest"
Cohesion: 0.04
Nodes (57): CORE_GROUPS, ensureCoreGroups(), prisma, runSeed(), clearSentMails(), getSentMails(), MailTransport, sentMails (+49 more)

### Community 10 - "NotFoundError"
Cohesion: 0.07
Nodes (65): ConflictError, NotFoundError, mapAliasConflict(), createClassification(), deleteClassification(), listClassifications(), updateClassification(), assertComponent() (+57 more)

### Community 11 - "ValidationError"
Cohesion: 0.07
Nodes (46): ValidationError, assertAttachmentSize(), addCustomFieldOption(), afterValue(), assertField(), assertProductsExist(), assertVisibilityControl(), beforeValue() (+38 more)

### Community 12 - "e2e/helpers.ts"
Cohesion: 0.11
Nodes (8): ADMIN, API, loginAs(), PASSWORD, USER, bugIds, createdBugs, @playwright/test

### Community 13 - "ref_mysql2"
Cohesion: 0.11
Nodes (17): lockFree(), dirs(), migrateAll(), migrateThrough(), MIGRATIONS_DIR, SCRATCH_DB, dirs(), migrateAll() (+9 more)

### Community 14 - "xml.ts"
Cohesion: 0.08
Nodes (26): ATTACHMENT_CONTAINERS, ATTACHMENT_SCALARS, AttachmentRow, BUG_CONTAINERS, BUG_SCALARS, BugRow, buildTree(), CcRow (+18 more)

### Community 15 - "mysqlReader.ts"
Cohesion: 0.18
Nodes (10): SourceCharset, OPTIONAL_SOURCE_COLUMNS, OPTIONAL_SOURCE_TABLES, SELECT_ALTERNATES, SOURCE_COLUMNS, SOURCE_KEYS, decodeText(), SourceCharset (+2 more)

### Community 16 - "tabularReport.ts"
Cohesion: 0.12
Nodes (27): parseChart(), tabularQuery, tabularReportRoutes(), RFC-4180, aggregateRows(), chartHeight(), crc32(), CRC_TABLE (+19 more)

### Community 17 - "t"
Cohesion: 0.08
Nodes (40): CustomFieldInputs(), EDITABLE_RESOLUTIONS, EditBug, EditForm(), EditProductOption, Activity, BugPage(), CommentRow (+32 more)

### Community 18 - "MysqlSourceReader"
Cohesion: 0.19
Nodes (6): isCfName(), MysqlSourceReader, q(), SchemaInfo, runFixtureImport(), readSource()

### Community 19 - "ReportBuilder"
Cohesion: 0.05
Nodes (25): EntityCounts, ImportReport, ImportWarning, ReportBuilder, harness(), loadParamsWriter(), loadValuesTransform(), loadValuesWriter() (+17 more)

### Community 20 - "permissionRepository.ts"
Cohesion: 0.05
Nodes (56): runBugAfterUpdateHooks(), runMailBeforeSendHooks(), errorEnvelope(), HttpError, registerErrorEnvelope(), showsDebug(), toStatus(), BugChange (+48 more)

### Community 21 - "ldap.ts"
Cohesion: 0.13
Nodes (17): AuthProvider, fastify, FastifyInstance, getAuthProvider(), ldapEnvConfig(), parseRoleMap(), LDAP_PARAMS, ldapOverrides() (+9 more)

### Community 22 - "repairs.ts"
Cohesion: 0.09
Nodes (32): claimable(), createEnvTransport(), deliver(), flushMailQueue(), getTransport(), isOn(), readParam(), send() (+24 more)

### Community 23 - "bugs.ts"
Cohesion: 0.08
Nodes (28): ACTIVITY_FIELD_NAMES, ActivityLookups, ActivityRow, EMAIL_FIELDS, mapActivity(), BugRow, attachIdFromExtraData(), CommentRow (+20 more)

### Community 24 - "compat.ts"
Cohesion: 0.06
Nodes (65): ActorContext, currentActor(), currentRequestId(), runWithActor(), storage, ActivityChange, activityEntry(), activityValue() (+57 more)

### Community 25 - "createUser"
Cohesion: 0.03
Nodes (46): FIXTURES_DIR, SeedContext, SEEDS, seedUser(), createApiKeyFor(), createUser(), authed(), defaultPreferences (+38 more)

### Community 26 - "importWriters.ts"
Cohesion: 0.12
Nodes (28): bugBatch(), Ctx, fetchFixtureBlob(), FIXTURE_BLOBS, importAttachments(), importBugs(), importTaxonomy(), importThroughBugs() (+20 more)

### Community 27 - "writers/customFields.ts"
Cohesion: 0.07
Nodes (34): existing(), EXPECTED_CHARSET, ids(), PreflightIssue, PreflightResult, runPreflight(), COLUMN_ALTERNATES, OPTIONAL_FIELDDEFS_COLUMNS (+26 more)

### Community 28 - "run.ts"
Cohesion: 0.09
Nodes (37): PreflightError, DRY_RUN_TABLES, ImportStageError, runImport(), mapCommentTags(), mapFlagTarget(), mapGroupInheritance(), planParameters() (+29 more)

### Community 29 - "workflow.ts"
Cohesion: 0.08
Nodes (20): BugLookups, mapBug(), mapBugTime(), MappedSeeAlso, SeeAlsoRow, KNOWN_RESOLUTIONS, KNOWN_STATUSES, mapResolution() (+12 more)

### Community 30 - "layout.tsx"
Cohesion: 0.27
Nodes (6): ImpersonationBanner(), metadata, ProfilePage(), logoutAction(), CurrentUser, currentUser

### Community 31 - "authSecurityHardening.test-int.ts"
Cohesion: 0.24
Nodes (9): base32Decode(), codeFor(), enrollAndActivate(), passwordLoginForMfa(), post(), STEP, T0, totpAt() (+1 more)

### Community 32 - "web/package.json"
Cohesion: 0.12
Nodes (20): @typezilla/shared@workspace:*, devDependencies, mysql2@^3.24.6, @playwright/test@^1.64.1, @types/node@^26.6.5, @types/react@^19.3.0, @types/react-dom@^19.3.0, typescript@^5.9.3 (+12 more)

### Community 33 - "mysql"
Cohesion: 0.05
Nodes (37): context, dockerfile, mailpit, mysql, DATABASE_URL, HOST, MYSQL_DATABASE, MYSQL_PASSWORD (+29 more)

### Community 34 - "Recon already done (paste into task prompts where noted)"
Cohesion: 0.09
Nodes (26): Session, resolveApiKeyUser(), claimTick(), releaseTick(), runDueWhines(), startWhineScheduler(), whineEnabled(), NOW (+18 more)

### Community 35 - "flagTypeAdmin.test-int.ts"
Cohesion: 0.28
Nodes (5): createVersion(), anyVersion(), authed(), makeGroupedType(), makeType()

### Community 36 - "importPreflight.test-int.ts"
Cohesion: 0.09
Nodes (29): failingSource(), fakeSource(), FakeSourceOptions, fullColumns(), Row, SchemaColumn, FROZEN, importOptions() (+21 more)

### Community 37 - "attachmentTools.ts"
Cohesion: 0.09
Nodes (25): byteLength(), diffPostImages(), displayPath(), escapeHtml(), fileKey(), FileState, hunkHeader(), InterdiffOptions (+17 more)

### Community 38 - "dependencies"
Cohesion: 0.12
Nodes (16): dependencies, bcrypt@^6.0.0, fastify@^5.12.7, @fastify/swagger@^9.9.2, nodemailer@^10.2.0, openapi-types@^12.1.3, prisma@^7.10.1, tsx@^4.23.15 (+8 more)

### Community 39 - "mfaRepository.ts"
Cohesion: 0.12
Nodes (35): base32Decode(), base32Encode(), generateTotpSecret(), otpauthUrl(), totpAt(), RFC-6238, verifyTotp(), verifyTotpStep() (+27 more)

### Community 40 - "bugLifecycle.test-int.ts"
Cohesion: 0.17
Nodes (17): resolveUser(), ActivityRow, AttachmentRow, CommentRow, findBug(), isInsider(), loadBugExport(), exportParams (+9 more)

### Community 41 - "savedSearch.ts"
Cohesion: 0.21
Nodes (7): Condition, convertSavedSearch(), FIELDS, IGNORED, NamedQueryRow, SavedSearchesInput, lookups

### Community 42 - "ldapClient.ts"
Cohesion: 0.15
Nodes (19): bind(), boundConnections, cacheKey(), Connection, encodeLength(), enumerated(), integer(), ldapMessage() (+11 more)

### Community 43 - "massChange.ts"
Cohesion: 0.16
Nodes (22): assertTokenSecretConfigured(), canonicalIds(), decode(), encode(), expiresAt(), issueMassToken(), issueUpdateToken(), resolveTokenSecret() (+14 more)

### Community 44 - "cli.ts"
Cohesion: 0.21
Nodes (12): CliDeps, errorText(), issueLines(), Out, printReport(), runCli(), Source, ImportOptions (+4 more)

### Community 45 - "m1Attachments.test.ts"
Cohesion: 0.23
Nodes (7): AttachmentRow, mapAttachment(), AttachmentInput, writeAttachment(), lookups, lookups, row

### Community 46 - "ForbiddenError"
Cohesion: 0.12
Nodes (29): ForbiddenError, assertAttachmentVisible(), authorizeAttachmentEdit(), deleteAttachment(), FIELD_NAMES, isAdminMember(), listAttachments(), markObsolete() (+21 more)

### Community 47 - "requireAuth"
Cohesion: 0.13
Nodes (19): fastify, FastifyRequest, requireAuth(), deleteBug(), findMatches(), listUsersForPicker(), matchUsers(), UserMatch (+11 more)

### Community 48 - "recorder.ts"
Cohesion: 0.17
Nodes (14): ContractCase, ContractFixture, loadFixtures(), normalizeVolatile(), typezillaPath(), VOLATILE, VOLATILE_KEYS, ADMIN (+6 more)

### Community 49 - "bugmail.ts"
Cohesion: 0.10
Nodes (17): bugAfterUpdate, BugAfterUpdateContext, bugBeforeUpdate, BugBeforeUpdateContext, HookHandler, hooks, HookUnregister, HookVetoError (+9 more)

### Community 50 - "flagRepository.ts"
Cohesion: 0.22
Nodes (12): assertApplies(), ccAddresses(), clearFlag(), FlagTypePatch, isMemberOf(), setFlag(), TargetList, CreateFlagTypeInput (+4 more)

### Community 51 - "services.test-int.ts"
Cohesion: 0.08
Nodes (8): Auth, authed(), ENV_VARS, makeBug(), makeMailedBug(), PARAMS, radiusAccept(), startRadiusServer()

### Community 52 - "ref_node_fs"
Cohesion: 0.06
Nodes (22): readme, FIXTURE_README, README, findForbiddenImports(), IMPORT_DIR, specifiers(), tsFiles(), WORKFLOW_VALIDATORS (+14 more)

### Community 53 - "UnauthorizedError"
Cohesion: 0.14
Nodes (21): INVALID_CREDENTIALS, isLocalAccount(), signInDirectoryAccount(), authenticateRadius(), loginInput, RadiusConfig, attribute(), hidePassword() (+13 more)

### Community 54 - "bz52.web"
Cohesion: 0.09
Nodes (22): context, dockerfile, build, environment, image, tmpfs, volumes, build (+14 more)

### Community 55 - "Typezilla Rebuild Plan"
Cohesion: 0.09
Nodes (18): Permission Engine Design, Typezilla Rebuild Plan, Monorepo Layout, Test Strategy, Bug Workflow State Machine, M2 Identity and Sessions Brief, Permission Property Invariants, M3 Permission Engine Brief (+10 more)

### Community 56 - "requireAdmin"
Cohesion: 0.39
Nodes (8): requireBless(), setGroupMfaRequirement(), setGroupVisibility(), requireAdmin(), addMemberBody, groupRoutes(), mfaPolicySchema, updateGroupBody

### Community 57 - "seeAlso/index.ts"
Cohesion: 0.22
Nodes (12): classifyTracker(), invalid(), isSeeAlsoUrl(), NormalizedSeeAlsoUrl, normalizeSeeAlsoUrl(), positiveInt(), seeAlsoMutationBodySchema, seeAlsoReplacementSchema (+4 more)

### Community 58 - "transform/groups.ts"
Cohesion: 0.19
Nodes (13): CONTROL_VALUES, flattenGroups(), GroupGroupRow, GroupRow, mapGroup(), mapGroupName(), UserGroupRow, mapUser() (+5 more)

### Community 59 - "params/registry.ts"
Cohesion: 0.14
Nodes (12): loadParamsTransform(), PARAM_NAMES, PARAM_PANELS, PARAM_REGISTRY, PARAMS, ParamSpec, ParamType, SELECT_CHOICES (+4 more)

### Community 60 - "mfaPersistence.test-int.ts"
Cohesion: 0.05
Nodes (42): TestUser, base32Decode(), codeFor(), enrollAndActivate(), passwordLoginForMfa(), post(), STEP, T0 (+34 more)

### Community 61 - "accountRecovery.test-int.ts"
Cohesion: 0.36
Nodes (7): changeEmail(), failLogins(), login(), loginAsAdmin(), mailTo(), post(), T0

### Community 62 - "requestQueueRepository.ts"
Cohesion: 0.16
Nodes (15): GROUP_KEYS, groupKey(), isRequestGroup(), isRequestStatus(), listRequests(), RequestGroup, RequestQueue, RequestQueueQuery (+7 more)

### Community 63 - "attachmentBase.ts"
Cohesion: 0.22
Nodes (13): AttachmentBaseConfig, AttachmentBaseRequest, buildAppBaseRedirect(), buildAttachmentBaseRedirect(), DEFAULT_PORTS, isAttachmentBaseHost(), sameHost(), splitHost() (+5 more)

### Community 64 - "usersAdmin.ts"
Cohesion: 0.23
Nodes (14): getSetting(), getSettingValue(), listSettings(), SELECT, setSettingDefault(), searchUsers(), adminDeleteWhine(), adminUpdateWhine() (+6 more)

### Community 65 - "booleanChart.ts"
Cohesion: 0.18
Nodes (14): BooleanChartGroup, BugWhere, compileCondition(), compileCustomCondition(), conditionSchema, customEqualsLeaf(), customRangeLeaf(), Operator (+6 more)

### Community 66 - "Bugzilla 5.2 Parameter Inventory (Reference Only)"
Cohesion: 0.11
Nodes (19): Bugzilla 5.2 Parameter Inventory (Reference Only), Counts, Panel: Admin (`Bugzilla/Config/Admin.pm`, sortkey 200) — 4 parameters, Panel: Advanced (`Bugzilla/Config/Advanced.pm`, sortkey 1700) — 4 parameters, Panel: Attachment (`Bugzilla/Config/Attachment.pm`, sortkey 400) — 5 parameters, Panel: Auth (`Bugzilla/Config/Auth.pm`, sortkey 300) — 14 parameters, Panel: BugChange (`Bugzilla/Config/BugChange.pm`, sortkey 500) — 7 parameters, Panel: BugFields (`Bugzilla/Config/BugFields.pm`, sortkey 600) — 10 parameters (+11 more)

### Community 67 - "mailQueueRetention.ts"
Cohesion: 0.09
Nodes (27): CacheConfig, cacheGet(), cacheKey(), cacheSet(), exchange(), pickServer(), InfraParams, fetchText() (+19 more)

### Community 68 - "schemas/auth.ts"
Cohesion: 0.17
Nodes (13): activateSchema, createApiKeySchema, emailChangeSchema, forgotPasswordSchema, LoginInput, loginSchema, passwordPolicy(), RegisterInput (+5 more)

### Community 69 - "createGroupRow"
Cohesion: 0.04
Nodes (66): createAttachment(), cachedValues, setSystemParameter(), addToGroup(), createGroupRow(), authed(), decoyFixture(), file() (+58 more)

### Community 70 - "attachmentTools.ts"
Cohesion: 0.27
Nodes (12): CodedHttpError, getSystemParameterValuesFresh(), assertAttachmentVisible(), attachmentMeta(), attachmentToolsRoutes(), authorizeContentViewer(), baseConfig(), decodeUtf8() (+4 more)

### Community 71 - "package.json"
Cohesion: 0.12
Nodes (17): devDependencies, typescript@^5.9.3, vitest@^5.0.5, typescript, vitest, name, packageManager, private (+9 more)

### Community 72 - "shared/package.json"
Cohesion: 0.13
Nodes (16): dependencies, zod@^4.6.7, devDependencies, fast-check@^4.10.2, @types/node@^26.6.6, typescript@^5.9.3, name, private (+8 more)

### Community 73 - "lookupMap"
Cohesion: 0.19
Nodes (16): FlagRow, FlagTargetRow, FlagTypeRow, mapFlag(), mapFlagType(), lookupMap(), recordMap(), FlagsInput (+8 more)

### Community 74 - "cadence.ts"
Cohesion: 0.27
Nodes (7): isDue(), isoDayOfWeek(), nextDueAfter(), slotOn(), WhineScheduleSpec, daily, load()

### Community 75 - "steps"
Cohesion: 0.09
Nodes (28): runs-on, steps, jobs, e2e, security, test, name, on (+20 more)

### Community 76 - "schemas/customFields.ts"
Cohesion: 0.13
Nodes (14): CUSTOM_FIELD_TYPES, CustomFieldInput, customFieldNameSchema, CustomFieldOptionInput, customFieldOptionInputSchema, CustomFieldType, customFieldTypeSchema, fieldValueSchema() (+6 more)

### Community 77 - "siteParams.ts"
Cohesion: 0.21
Nodes (12): DISPLAY_PARAMS, escapeHtml(), fastify, FastifyRequest, isAdmin(), maskEmails(), pathOf(), PUBLIC_PREFIXES (+4 more)

### Community 78 - "sessionHeaders"
Cohesion: 0.12
Nodes (13): GET(), GET(), FORMATS, GET(), FORMATS, GET(), POST(), POST() (+5 more)

### Community 79 - "exports"
Cohesion: 0.15
Nodes (13): exports, ./charts/tabularReport, ./i18n, ./import/xml, ./params, ./patch, ./permissions, ./permissions/bugVisibility (+5 more)

### Community 80 - "bugParityUpdate.test-int.ts"
Cohesion: 0.16
Nodes (6): listActivity(), setup(), setupOutsider(), authed(), keywordActivity(), makeBug()

### Community 81 - "Typezilla Status"
Cohesion: 0.17
Nodes (11): M1 Parity Fields and Audit Completeness, M2 Bugzilla 5 Importer, M4 Reports and Whining, M5 Voting, Post-v1 Implementation Plan, M4 Outcome Notes, M4 Reports and Whining Brief, M5 Review Follow-ups (+3 more)

### Community 82 - "ldapClient.test.ts"
Cohesion: 0.33
Nodes (12): encodeLength(), enumerated(), ldapMessage(), ldapResult(), octetString(), parseChildren(), parseTlv(), SearchEvent (+4 more)

### Community 83 - "M2 — Admin configuration"
Cohesion: 0.29
Nodes (7): M2 — Admin configuration, Wave 10 (depends on 33–39), Wave 11 (depends on 40, 41), Wave 12 (depends on 42, 43), Wave 7 (depends on 21; uses task 6), Wave 8 (depends on 22–29), Wave 9 (depends on 30–32)

### Community 85 - "compileChart"
Cohesion: 0.14
Nodes (11): CHART_FIELDS, compileChart(), OPERATORS, one(), single(), one(), single(), cf() (+3 more)

### Community 86 - "bugRepository.ts"
Cohesion: 0.07
Nodes (60): InvalidReferenceError, MidairCollisionError, recordActivity(), applyBugUpdate(), assertChangeParams(), assertGroupChangeAllowed(), assertMilestoneInProduct(), assertOk() (+52 more)

### Community 87 - "t.ts"
Cohesion: 0.17
Nodes (12): Catalog, catalog, en, localeSchema, SUPPORTED_LOCALES, UserLocale, mailCatalog, mailEn (+4 more)

### Community 88 - "workflowRepository.ts"
Cohesion: 0.16
Nodes (16): assertNoStrandedBugs(), getWorkflowDefinition(), pairKey(), saveWorkflowDefinition(), WorkflowDb, DEFAULT_WORKFLOW, ParsedWorkflowDefinition, statusDefSchema (+8 more)

### Community 89 - "bugsToCSV"
Cohesion: 0.23
Nodes (6): bugsToCSV(), cell(), RFC-4180, cell, RFC-4180, RFC-4180

### Community 90 - "M6 Search and Bug Lists Brief"
Cohesion: 0.15
Nodes (9): Whine Scheduler, Boolean Chart Query Builder, CSV Export Function, Quicksearch Parser, Saved Searches, M6 Search and Bug Lists Brief, CSV Export, Grouped-Count Reports (+1 more)

### Community 91 - "markdown.test.ts"
Cohesion: 0.16
Nodes (14): Comment(), CommentBody(), CommentData, codeToken(), escapeHtml(), isBlockStart(), renderBlocks(), renderCommentMarkdown() (+6 more)

### Community 92 - "xmlReader.ts"
Cohesion: 0.21
Nodes (5): defaultSource(), XmlSourceReader, DEFAULT_KEYWORD_IDS, DependencyRow, ParsedBug

### Community 93 - "permissions/index.ts"
Cohesion: 0.12
Nodes (20): BugVisibilityContext, canSeeBug(), isMemberOf(), canConfirmBug(), canEnterBug(), canSeeProduct(), ControlFlag, Controls (+12 more)

### Community 94 - "helpers/db.ts"
Cohesion: 0.09
Nodes (29): mysql-memory-server@^1.17.0, bootStandalone(), bootWorkerDb(), defaultDeps, MySQLDB, resolveWorkerId(), schemaNameForWorker(), schemaNameFromUrl() (+21 more)

### Community 95 - "Bugzilla 5.2 WebService Method Inventory (M0 task 1c)"
Cohesion: 0.15
Nodes (13): Bugzilla 5.2 WebService Method Inventory (M0 task 1c), Bugzilla::WebService::Bug, Bugzilla::WebService::BugUserLastVisit, Bugzilla::WebService::Bugzilla, Bugzilla::WebService::Classification, Bugzilla::WebService::Component, Bugzilla::WebService::FlagType, Bugzilla::WebService::Group (+5 more)

### Community 96 - "pv3 M4 — search, lists, reports, charts, requests, user pages"
Cohesion: 0.18
Nodes (10): Checklist, Progress log, pv3 M4 — search, lists, reports, charts, requests, user pages, Scope and reference, Slice order, Wave 1 — request queue (2026-11-25), Wave 2 — most-frequently-reported (2026-11-25), Wave 3 — bug list feeds (2026-11-25) (+2 more)

### Community 97 - "mfaLockEnforcement.test-int.ts"
Cohesion: 0.26
Nodes (10): base32Decode(), codeFor(), enrollAndActivate(), lockOutViaWrongTotp(), passwordLoginForMfa(), post(), STEP, T0 (+2 more)

### Community 99 - "M2 Importer Implementation Brief"
Cohesion: 0.18
Nodes (9): Bugzilla 5 Test Fixture, Golden Import Snapshot, ImportMap Id Mapping, Import Report, M2 Importer Implementation Brief, M2 Outcome Notes, Import Preflight Checks, Source Charset Modes (+1 more)

### Community 100 - "writers/taxonomy.ts"
Cohesion: 0.12
Nodes (17): mapControlValue(), diffVisibility(), GroupControlRow, mapGroupControl(), ClassificationRow, mapClassification(), Named, TaxonomyInput (+9 more)

### Community 101 - "authRepository.ts"
Cohesion: 0.13
Nodes (37): applyRegistrationPolicy(), Complexity, COMPLEXITY_RULES, configuredComplexity(), loginPasswordNeedsChange(), parseRegexpParam(), sessionCookieSettings(), activateUser() (+29 more)

### Community 102 - "parseBug"
Cohesion: 0.56
Nodes (9): fields(), issue(), literalInt(), makeAccessors(), parseAttachment(), parseBug(), parseBugzillaXmlByBug(), parseComment() (+1 more)

### Community 103 - "depTree.test-int.ts"
Cohesion: 0.24
Nodes (8): configureDot(), link(), makeBugs(), makeFakeDot(), restrictedDependencyFixture(), threeLevelChain(), twoDeepChain(), fixtureDir

### Community 104 - "src/index.ts"
Cohesion: 0.06
Nodes (29): castVote(), CastVoteResult, mapTxError(), removeVote(), VoteState, expectTotalsInSync(), reloadBug(), votesSum() (+21 more)

### Community 105 - "server.ts"
Cohesion: 0.09
Nodes (18): SEED_PASSWORD, StartOptions, startServer(), startMysqlOnce(), Running, flushMailQueue, Running, startRetentionScheduler (+10 more)

### Community 106 - "recoveryAfterFailures.test-int.ts"
Cohesion: 0.26
Nodes (10): base32Decode(), codeFor(), enrollAndActivate(), fourWrongTotp(), passwordLoginForMfa(), post(), STEP, T0 (+2 more)

### Community 107 - "2026-11-20 — M0 Wave 1"
Cohesion: 0.13
Nodes (14): 2026-11-20 — M0 Wave 1, M1 execution and first gate, M2 implementation and working gate, M2 reviewer pass (2026-11-21), M3 hardening wave and milestone gate (2026-11-25), M3 task 53 + 52 — schema slice and importer M3 (2026-11-22), Next work, Next work (+6 more)

### Community 108 - "search/report.ts"
Cohesion: 0.28
Nodes (5): FieldDef, GROUP_BY_FIELDS, GROUPABLE_CUSTOM_TYPES, ReportGroup, defs

### Community 109 - "reports/page.tsx"
Cohesion: 0.12
Nodes (15): GROUP_BY_FIELDS, Report, ReportGroup, SavedSearch, TabularPage, TabularTable, TimeReport, TimeReportGroup (+7 more)

### Community 110 - "compilerOptions"
Cohesion: 0.18
Nodes (10): compilerOptions, allowJs, incremental, jsx, moduleResolution, plugins, exclude, extends (+2 more)

### Community 111 - "BugStatus"
Cohesion: 0.18
Nodes (8): Corrections made during orchestrator verification, BugStatus, REOPEN_TARGETS, Resolution, RESOLVED_STATUSES, ValidationResult, NEEDS, OPEN

### Community 112 - "features/params.ts"
Cohesion: 0.29
Nodes (10): canonicalDefault(), listSystemParameters(), esc(), isSecret(), MASKED_SECRET, nameParams, paramsFeatureRoutes(), putBody (+2 more)

### Community 113 - "openapi.test-int.ts"
Cohesion: 0.33
Nodes (4): @apidevtools/swagger-parser@^13.1.0, collectEnumValues(), EXPECTED, @apidevtools/swagger-parser

### Community 114 - "bugVisibility.test.ts"
Cohesion: 0.22
Nodes (6): VisibilityControl, BugVisibilityContext, CONTROL_VALUES, distinctIds(), groupsAndOutsideUser(), userIdOutsideGroups()

### Community 115 - "flagTypes.ts"
Cohesion: 0.31
Nodes (9): addFlagExclusion(), addFlagInclusion(), removeFlagExclusion(), removeFlagInclusion(), removeTarget(), flagTypeFeatureRoutes(), idParams, patchBody (+1 more)

### Community 116 - "src/db.ts"
Cohesion: 0.07
Nodes (23): adapter, primary, registerInfraEffects(), INFRA_PARAMS, loadInfraParams(), perRequest, readInfraParams(), clients (+15 more)

### Community 117 - "nav/registry.ts"
Cohesion: 0.36
Nodes (6): navItems, loadNavItems(), NavItemModule, navItemsFor(), NavAudience, NavItem

### Community 118 - "M1–M8 task index (from `docs/plans/pv3-019-parallel-plan.md`)"
Cohesion: 0.20
Nodes (10): M0 — Specification and harnesses (tasks 1–7), M1–M8 task index (from `docs/plans/pv3-019-parallel-plan.md`), M1 — Security and data model (tasks 8–21), M2 — Admin configuration (tasks 22–44), M3 — Bug features (tasks 45–63), M4 — Search, lists and reports (tasks 64–82), M5 — Mail (tasks 83–94), M6 — API contracts (tasks 95–107) (+2 more)

### Community 119 - "server/package.json"
Cohesion: 0.21
Nodes (12): devDependencies, @types/bcrypt@^6.0.0, @types/nodemailer@^8.0.2, typescript@^5.9.3, vitest@^5.0.5, typescript, vitest, name (+4 more)

### Community 121 - "compilerOptions"
Cohesion: 0.20
Nodes (9): compilerOptions, esModuleInterop, forceConsistentCasingInFileNames, module, moduleResolution, noEmit, skipLibCheck, strict (+1 more)

### Community 122 - "bugs/page.tsx"
Cohesion: 0.12
Nodes (18): dependencies, next@^16.4.6, react@^19.3.1, react-dom@^19.3.1, BugRow, MassChangeTable(), PRIORITIES, BugListPage() (+10 more)

### Community 123 - "bugzilla-5.2-matrix.md"
Cohesion: 0.22
Nodes (4): Bugzilla 5.2 Reference Inventory — CGI Scripts, email_in.pl, and User Settings, Root CGI scripts and email_in.pl, Row counts, User setting definitions

### Community 124 - "buildCustomFieldsSchema.test.ts"
Cohesion: 0.20
Nodes (10): buildCustomFieldsSchema(), isClear(), all, create(), due, flag, tags, team (+2 more)

### Community 125 - "Typezilla"
Cohesion: 0.22
Nodes (3): Bugzilla 5 Importer, Custom Fields, Typezilla

### Community 126 - "timeTracking.test-int.ts"
Cohesion: 0.22
Nodes (5): Actor, actor(), NULL_TIMES, setupAccess(), TIME_FIELDS

### Community 127 - "fidelity.test-int.ts"
Cohesion: 0.29
Nodes (4): SQL_PATH, statusMappings, targetRows(), targetTables()

### Community 128 - "chartData.ts"
Cohesion: 0.33
Nodes (5): ChartInput, ChartOutput, ChartPoint, epochDay(), isCollectionDue()

### Community 129 - "catalogReferences.test.ts"
Cohesion: 0.31
Nodes (7): FeatureCatalog, loadFeatureCatalogs(), mergeFeatureCatalogs(), here, referencedKeys(), SRC_ROOTS, tsFiles()

### Community 131 - "FlagType"
Cohesion: 0.32
Nodes (8): FlagType, Component, Named, Bug, Fragment summary, Owning-task mapping (plan `docs/plans/pv3-019-parallel-plan.md`), Summary, Transport surface notes

### Community 132 - "transitions.test.ts"
Cohesion: 0.20
Nodes (9): Delegation outcomes, M0 — Specification and harnesses, Wave 1 (parallel), TRANSITIONS, validateTransition(), ALL, EXPECTED, invalidPairs (+1 more)

### Community 133 - "pv2-018 Task 23 — Bugzilla REST v1 compatibility layer"
Cohesion: 0.25
Nodes (7): 1. Auth (Bugzilla credential forms), 2. login / logout / valid_login, 3. Bug routes and response shapes, 4. cc / votes adapters, product / user / field, 5. Intentional deviations (documented, not chased), 6. Test/verification record, pv2-018 Task 23 — Bugzilla REST v1 compatibility layer

### Community 135 - "@fastify/rate-limit"
Cohesion: 0.33
Nodes (4): @fastify/rate-limit@^11.2.1, mysql2@^3.24.6, mysql2, @fastify/rate-limit

### Community 136 - "product.ts"
Cohesion: 0.33
Nodes (6): productSettingsSchema, votes, createProductSchema, groupControlSchema, productGroupControlSchema, votePolicySchema

### Community 137 - "Typezilla Status"
Cohesion: 0.29
Nodes (4): Ops 015 Harness and Hygiene, Phase 5 Cost Results, Parallel Integration Suite, Per-worker Database Schemas

### Community 138 - "Custom Field EAV Storage"
Cohesion: 0.29
Nodes (5): M3 Custom Fields, Runtime Zod Schema Builder, Custom Field EAV Storage, M3 Custom Fields Implementation Brief, M3 Outcome Notes

### Community 139 - "bugTemplates.ts"
Cohesion: 0.38
Nodes (5): BugDescriptionInput, formatBugDescription(), GUIDED_PLACEHOLDER_KEYS, GUIDED_SECTIONS, meaningful()

### Community 140 - "impersonation.test.ts"
Cohesion: 0.25
Nodes (6): ADMIN, adminSession, db, impersonationSession, inject(), TARGET

### Community 141 - "envAuth.ts"
Cohesion: 0.47
Nodes (5): headerName(), headerValue(), resolveEnvUser(), USER_SELECT, AUTH_PROVIDER_ENV

### Community 142 - "M0-M1 Implementation Plan"
Cohesion: 0.29
Nodes (5): M0-M1 Implementation Brief, mysql-memory-server Integration Testing, BugActivity Audit Rows, M0-M1 Implementation Plan, truncateAll Per-test Reset

### Community 143 - "install.sh"
Cohesion: 0.52
Nodes (6): die(), info(), prompt(), install.sh script, success(), warn()

### Community 145 - "allowBuilds"
Cohesion: 0.29
Nodes (6): allowBuilds, bcrypt, esbuild, prisma, @prisma/engines, packages

### Community 146 - "createTaxonomy"
Cohesion: 0.04
Nodes (59): createComponent(), createProduct(), createTaxonomy(), insertBug(), setControl(), Taxonomy, makeBugs(), setup() (+51 more)

### Community 147 - "API contract harness (Bugzilla 5.2 parity)"
Cohesion: 0.33
Nodes (5): API contract harness (Bugzilla 5.2 parity), Fixtures, Layout, Recording fixtures from the live 5.2 reference, Running the replay (offline, deterministic)

### Community 148 - "M6 — API contracts"
Cohesion: 0.29
Nodes (7): M6 — API contracts, Wave 28 (depends on 94; extends task 2), Wave 29 (depends on 95–99), Wave 30 (depends on 100), Wave 31 (depends on 102, 103), Wave 32 (depends on 104, 105), Wave 33 (depends on 101, 106)

### Community 149 - "M5 — Mail"
Cohesion: 0.33
Nodes (6): M5 — Mail, Wave 23 (depends on 82), Wave 24 (depends on 83–87), Wave 25 (depends on 88), Wave 26 (depends on 89), Wave 27 (depends on 90–93)

### Community 152 - "M3 — Bug features"
Cohesion: 0.29
Nodes (7): M3 — Bug features, Wave 13 (depends on 44), Wave 14 (depends on 45–52), Wave 15 (depends on 53), Wave 16 (depends on 56–59), Wave 17 (depends on 60), Wave 18 (depends on 54–62)

### Community 153 - "migration20-parity-fields.test-int.ts"
Cohesion: 0.40
Nodes (4): migrationDirs(), MIGRATIONS_DIR, SCRATCH_DB, seedAtMigration19()

### Community 154 - "scripts"
Cohesion: 0.40
Nodes (5): scripts, dev, import, seed, test:integration

### Community 155 - "Importer fidelity harness (M0 task 3)"
Cohesion: 0.40
Nodes (4): Current state: MINIMAL DEV FIXTURE (intentionally red), Importer fidelity harness (M0 task 3), Regenerating the reference dump, Running

### Community 157 - "Bugzilla 5.2 Parity Matrix — Index"
Cohesion: 0.40
Nodes (5): Assessment progress, Bugzilla 5.2 Parity Matrix — Index, Owning milestone/task explanation, Scope definitions, Status of this index

### Community 159 - "chartData.test.ts"
Cohesion: 0.40
Nodes (3): ChartInput, ChartLogic, Point

### Community 160 - "scheduler.ts"
Cohesion: 0.20
Nodes (14): getPreferencesForUsers(), buildWhineMail(), BuildWhineMailInput, MAIL_ROW_CAP, WhineRow, MAIL_COLUMNS, nagStaleAssignees(), periodSlot() (+6 more)

### Community 161 - "server/tsconfig.json"
Cohesion: 0.50
Nodes (3): extends, include, ../../tsconfig.base.json

### Community 163 - "migration31-auth-provider.test-int.ts"
Cohesion: 0.40
Nodes (5): dirs(), migrateAll(), MIGRATIONS_DIR, SCHEMA_FILE, SCRATCH_DB

### Community 164 - "M7 Notifications Brief"
Cohesion: 0.50
Nodes (3): Bugmail Composer, Email Preferences, M7 Notifications Brief

### Community 165 - "quicksearch.ts"
Cohesion: 0.38
Nodes (5): ChartField, FIELDS, isField(), parseQuickSearch(), SearchClause

### Community 166 - "shared/tsconfig.json"
Cohesion: 0.50
Nodes (3): extends, include, ../../tsconfig.base.json

### Community 176 - "timeTracking.spec.ts"
Cohesion: 0.40
Nodes (3): bugIds, db(), seedTimes()

### Community 177 - "enabled.test.ts"
Cohesion: 0.50
Nodes (3): ENV_KEYS, load(), saved

### Community 178 - "schemas/bug.ts"
Cohesion: 0.33
Nodes (4): alias, CreateBugInput, isoDate, timeInputSchema

### Community 179 - "importMapMigration.test-int.ts"
Cohesion: 0.50
Nodes (4): dirs(), migrateAll(), MIGRATIONS_DIR, SCRATCH_DB

### Community 180 - "migration25-voting.test-int.ts"
Cohesion: 0.50
Nodes (4): dirs(), migrateAll(), MIGRATIONS_DIR, SCRATCH_DB

### Community 181 - "whineSchema.test-int.ts"
Cohesion: 0.50
Nodes (4): dirs(), migrateAll(), MIGRATIONS_DIR, SCRATCH_DB

### Community 183 - "M4 — Search, lists and reports"
Cohesion: 0.40
Nodes (5): M4 — Search, lists and reports, Wave 19 (depends on 63), Wave 20 (depends on 64–71), Wave 21 (depends on 72–75), Wave 22 (depends on 76–81)

### Community 185 - "series.ts"
Cohesion: 0.07
Nodes (51): CollectResult, collectStats(), isRealCalendarDate(), lockName(), OLD_DATASETS, OPEN_DATASETS, RESOLVED_DATASETS, runCollection() (+43 more)

### Community 187 - "Typezilla Parallel Plan — Full Bugzilla 5.2 Parity (pv3)"
Cohesion: 0.11
Nodes (17): M1 — Security and data model, M7 — Importer and XML completeness, M8 — Final checks, Risks and mitigations, Rules for every subagent prompt, Scope and acceptance criteria, Typezilla Parallel Plan — Full Bugzilla 5.2 Parity (pv3), Wave 2 (depends on 3, 5, 7) (+9 more)

## Knowledge Gaps
- **55 isolated node(s):** `../../tsconfig.base.json`, `RFC-4180`, `../../tsconfig.base.json`, `../../tsconfig.base.json`, `RFC-4514` (+50 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 1485 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **25 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `prisma` connect `ref_vitest` to `ldap.ts`, `dependencyRepository.ts`, `rest.ts`, `ValidationError`, `ref_vitest`, `buglistFormats.ts`, `startMysqlOnceForWorker`, `product.ts`, `NotFoundError`, `ValidationError`, `envAuth.ts`, `createTaxonomy`, `permissionRepository.ts`, `repairs.ts`, `compat.ts`, `createUser`, `importWriters.ts`, `writers/customFields.ts`, `run.ts`, `migration20-parity-fields.test-int.ts`, `authSecurityHardening.test-int.ts`, `scheduler.ts`, `flagTypeAdmin.test-int.ts`, `importPreflight.test-int.ts`, `mfaRepository.ts`, `bugLifecycle.test-int.ts`, `ldapClient.ts`, `cli.ts`, `ForbiddenError`, `requireAuth`, `bugmail.ts`, `flagRepository.ts`, `services.test-int.ts`, `UnauthorizedError`, `series.ts`, `mfaPersistence.test-int.ts`, `accountRecovery.test-int.ts`, `requestQueueRepository.ts`, `usersAdmin.ts`, `mailQueueRetention.ts`, `createGroupRow`, `siteParams.ts`, `bugParityUpdate.test-int.ts`, `bugRepository.ts`, `workflowRepository.ts`, `mfaLockEnforcement.test-int.ts`, `authRepository.ts`, `depTree.test-int.ts`, `src/index.ts`, `server.ts`, `recoveryAfterFailures.test-int.ts`, `features/params.ts`, `src/db.ts`, `timeTracking.test-int.ts`, `fidelity.test-int.ts`?**
  _High betweenness centrality (0.071) - this node is a cross-community bridge._
- **Are the 11 inferred relationships involving `insertBug()` (e.g. with `makeBug()` and `makeBug()`) actually correct?**
  _`insertBug()` has 11 INFERRED edges - model-reasoned connections that need verification._
- **What connects `../../tsconfig.base.json`, `RFC-4180`, `../../tsconfig.base.json` to the rest of the system?**
  _55 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `ldap.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.12 - nodes in this community are weakly interconnected._
- **Why does `ValidationError` connect `ValidationError` to `ldap.ts`, `dependencyRepository.ts`, `rest.ts`, `ValidationError`, `buglistFormats.ts`, `product.ts`, `ref_vitest`, `NotFoundError`, `tabularReport.ts`, `createTaxonomy`, `permissionRepository.ts`, `ldap.ts`, `repairs.ts`, `compat.ts`, `createUser`, `flagTypeAdmin.test-int.ts`, `mfaRepository.ts`, `ForbiddenError`, `requireAuth`, `flagRepository.ts`, `series.ts`, `usersAdmin.ts`, `createGroupRow`, `bugParityUpdate.test-int.ts`, `bugRepository.ts`, `workflowRepository.ts`, `authRepository.ts`, `depTree.test-int.ts`, `src/index.ts`, `features/params.ts`, `src/db.ts`?**
  _High betweenness centrality (0.032) - this node is a cross-community bridge._
- **Should `dependencyRepository.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.08879492600422834 - nodes in this community are weakly interconnected._
- **Why does `ImportMap` connect `scheduler.ts` to `Recon already done (paste into task prompts where noted)`?**
  _High betweenness centrality (0.029) - this node is a cross-community bridge._