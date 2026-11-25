# Graph Report - typezilla  (2026-11-25)

## Corpus Check
- 690 files · ~447,875 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 12 file(s) not represented in the graph (top: (none) 6, .example 2, .toml 1)

## Summary
- 3836 nodes · 11473 edges · 173 communities (161 shown, 12 thin omitted)
- Extraction: 97% EXTRACTED · 3% INFERRED · 0% AMBIGUOUS · INFERRED: 291 edges (avg confidence: 0.9)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `859bb761`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- permissions/index.ts
- createUser
- rest.ts
- ForbiddenError
- ref_vitest
- permissionRepository.ts
- requireAuth
- firstParam
- actions.ts
- src/db.ts
- ConflictError
- customFieldRepository.ts
- e2e/helpers.ts
- writers/customFields.test.ts
- xml.ts
- writers/customFields.ts
- systemParameterRepository.ts
- bugs/[id]/page.tsx
- bugRepository.ts
- ReportBuilder
- authRepository.ts
- server.ts
- repairs.ts
- bugs.ts
- restRoutes
- createApiKeyFor
- importWriters.ts
- ValidationError
- run.ts
- workflow.ts
- importRun.ts
- voteSearch.test-int.ts
- markdown.test.ts
- mysql
- bugmail.ts
- flagRepository.ts
- cli.test.ts
- attachmentTools.ts
- server/package.json
- mfaRepository.ts
- replay.contract.test-int.ts
- MysqlSourceReader
- ldap.ts
- bugTokens.ts
- dependencyRepository.ts
- importGuard.test.ts
- mailQueueRetention.ts
- requireAdmin
- writers/taxonomy.ts
- bugmail.ts
- usersAdmin.ts
- lookupMap
- ref_node_fs
- radius.ts
- bz52.web
- Typezilla Rebuild Plan
- t.ts
- dependencyRepository.ts
- transform/groups.ts
- systemParameterRepository.ts
- mfaPersistence.test-int.ts
- bugGroupsDerivedRead.test-int.ts
- services.test-int.ts
- seeAlso/index.ts
- startMysqlOnceForWorker
- compileChart
- Bugzilla 5.2 Parameter Inventory (Reference Only)
- customFieldRepository.test-int.ts
- mfaPolicy.test-int.ts
- createTaxonomy
- bugs/page.tsx
- package.json
- shared/package.json
- cli.ts
- workflow/index.ts
- steps
- schemas/customFields.ts
- xmlReader.ts
- api.ts
- quicksearch.ts
- bugExportRepository.ts
- Typezilla Status
- releaseCheck.ts
- Typezilla Parallel Plan — Full Bugzilla 5.2 Parity (pv3)
- customFieldWrite.test-int.ts
- booleanChart.ts
- seeAlsoRepository.ts
- migration27-user-role-stop.test-int.ts
- workflowRepository.ts
- transport.ts
- M6 Search and Bug Lists Brief
- run/page.tsx
- next
- siteParams.ts
- services.test-int.ts
- Bugzilla 5.2 WebService Method Inventory (M0 task 1c)
- authSecurityHardening.test-int.ts
- M9 Implementation Brief — Web UI
- scheduler.ts
- M2 Importer Implementation Brief
- impersonation.test.ts
- mfaLockEnforcement.test-int.ts
- infra/params.ts
- exports
- savedSearch.ts
- openapi.test-int.ts
- csv.properties.test.ts
- Typezilla Parallel Plan — Full Bugzilla Parity (pv2)
- schemas/bug.ts
- reports/page.tsx
- compilerOptions
- markdown.ts
- cadence.ts
- depTree.test-int.ts
- pv2-018 Task 23 — Bugzilla REST v1 compatibility layer
- 2026-11-20 — M0 Wave 1
- product.ts
- nav/registry.ts
- M1–M8 task index (from `docs/plans/pv3-019-parallel-plan.md`)
- devDependencies
- fieldValues.ts
- compilerOptions
- buildCustomFieldsSchema.test.ts
- bugzilla-5.2-matrix.md
- web/src/i18n/index.ts
- Typezilla
- mail.ts
- fidelity.test-int.ts
- retentionScheduler.test.ts
- adminUsers.test.ts
- subpathExports.test.ts
- FlagType
- bugGroupVisibilityHardening.test-int.ts
- bugTemplates.ts
- booleanChartCustomFields.test.ts
- migration20-parity-fields.test-int.ts
- envAuth.ts
- Typezilla Status
- Custom Field EAV Storage
- M1 — Security and data model
- migration25-voting.test-int.ts
- whineSchema.test-int.ts
- M0-M1 Implementation Plan
- install.sh
- migration30-whine-claim.test-int.ts
- allowBuilds
- columns.test.ts
- API contract harness (Bugzilla 5.2 parity)
- pv2-018 Task 8 — Extension / REST compatibility recon
- migration31-auth-provider.test-int.ts
- src/index.ts
- scripts
- Importer fidelity harness (M0 task 3)
- whines.ts
- Bugzilla 5.2 Parity Matrix — Index
- bugVisibility.test.ts
- scheduler.ts
- server/tsconfig.json
- BugVote Model
- M7 Notifications Brief
- shared/tsconfig.json
- feature.ts
- AGENTS.md
- noDefaultExport.ts
- Breaking Next.js Changes Warning
- noItems.ts
- Agent Model Pins
- Test Gate Commands
- current.md
- shadowDb.ts
- enabled.test.ts
- booleanChart.properties.test.ts

## God Nodes (most connected - your core abstractions)
1. `prisma` - 194 edges
2. `createUser()` - 191 edges
3. `createTaxonomy()` - 170 edges
4. `insertBug()` - 150 edges
5. `createGroupRow()` - 125 edges
6. `NotFoundError` - 123 edges
7. `ValidationError` - 119 edges
8. `buildApp()` - 118 edges
9. `addToGroup()` - 106 edges
10. `restRoutes()` - 98 edges

## Surprising Connections (you probably didn't know these)
- `Corrections made during orchestrator verification` --references--> `BugStatus`  [INFERRED]
  docs/plans/pv3-019-execution.md → packages/shared/src/workflow/index.ts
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

## Communities (173 total, 12 thin omitted)

### Community 0 - "permissions/index.ts"
Cohesion: 0.16
Nodes (17): BugVisibilityContext, canSeeBug(), isMemberOf(), canConfirmBug(), canEditBug(), canEnterBug(), canSeeProduct(), ControlFlag (+9 more)

### Community 1 - "createUser"
Cohesion: 0.06
Nodes (45): addToGroup(), createGroupRow(), createUser(), createVersion(), setControl(), Taxonomy, authed(), decoyFixture() (+37 more)

### Community 2 - "rest.ts"
Cohesion: 0.05
Nodes (51): WatchError, listFieldValues(), addWatch(), getWatchers(), getWatching(), removeWatch(), assertKnownRecipients(), CreateWhineInput (+43 more)

### Community 3 - "ForbiddenError"
Cohesion: 0.07
Nodes (46): BugListQuery, clauseToCondition(), compileBugWhere(), listBugs(), ListBugsOptions, orderByInput(), CustomFieldView, buildReportSelect() (+38 more)

### Community 4 - "ref_vitest"
Cohesion: 0.08
Nodes (33): buildApp(), firstHeader(), loggerConfig(), normalize(), resolveClientIp(), createSessionFor(), loginAs(), post() (+25 more)

### Community 5 - "permissionRepository.ts"
Cohesion: 0.06
Nodes (49): CORE_GROUPS, ensureCoreGroups(), runSeed(), errorEnvelope(), HttpError, registerErrorEnvelope(), showsDebug(), toStatus() (+41 more)

### Community 6 - "requireAuth"
Cohesion: 0.08
Nodes (36): fastify, FastifyRequest, requireAuth(), deleteBug(), canonicalDefault(), getSystemParameterValue(), listSystemParameters(), deleteUser() (+28 more)

### Community 7 - "firstParam"
Cohesion: 0.13
Nodes (38): ActivatePage(), Classification, ClassificationsPage(), CustomFieldsPage(), Named, FlagTypesPage(), Keyword, KeywordsPage() (+30 more)

### Community 8 - "actions.ts"
Cohesion: 0.11
Nodes (58): ProfilePage(), addCcAction(), addCommentAction(), addDependencyAction(), addSeeAlsoAction(), adminCrud(), adoptSessionCookie(), controlField() (+50 more)

### Community 9 - "src/db.ts"
Cohesion: 0.05
Nodes (43): adapter, primary, prisma, clearSentMails(), getSentMails(), getPreferences(), setPreference(), createProduct() (+35 more)

### Community 10 - "ConflictError"
Cohesion: 0.07
Nodes (55): ConflictError, NotFoundError, createClassification(), deleteClassification(), listClassifications(), updateClassification(), assertComponent(), assertProduct() (+47 more)

### Community 11 - "customFieldRepository.ts"
Cohesion: 0.13
Nodes (18): afterValue(), beforeValue(), CustomFieldOptionPatch, customFieldOptionPatchSchema, CustomFieldOptionView, CustomFieldPatch, customFieldPatchSchema, CustomValueChange (+10 more)

### Community 12 - "e2e/helpers.ts"
Cohesion: 0.06
Nodes (32): getActivationToken(), ADMIN, API, loginAs(), PASSWORD, USER, bugIds, createdBugs (+24 more)

### Community 13 - "writers/customFields.test.ts"
Cohesion: 0.20
Nodes (7): CUSTOMFIELDS_COLS, FIELDDEF_COLS, load(), plan(), Row, Stub, stubSource()

### Community 14 - "xml.ts"
Cohesion: 0.09
Nodes (35): ATTACHMENT_CONTAINERS, ATTACHMENT_SCALARS, AttachmentRow, BUG_CONTAINERS, BUG_SCALARS, BugRow, buildTree(), CcRow (+27 more)

### Community 15 - "writers/customFields.ts"
Cohesion: 0.07
Nodes (33): existing(), EXPECTED_CHARSET, ids(), PreflightIssue, PreflightResult, runPreflight(), COLUMN_ALTERNATES, OPTIONAL_FIELDDEFS_COLUMNS (+25 more)

### Community 16 - "systemParameterRepository.ts"
Cohesion: 0.07
Nodes (32): cachedValues, setSystemParameter(), adminGroup(), editbugsGroup(), file(), makeAuthorAndBug(), makeBug(), setup() (+24 more)

### Community 17 - "bugs/[id]/page.tsx"
Cohesion: 0.08
Nodes (38): CustomFieldInputs(), EDITABLE_RESOLUTIONS, EditBug, EditForm(), EditProductOption, Activity, BugPage(), CommentRow (+30 more)

### Community 18 - "bugRepository.ts"
Cohesion: 0.05
Nodes (49): ForbiddenError, InvalidReferenceError, MidairCollisionError, runBugAfterUpdateHooks(), sendBugMail(), applyBugUpdate(), assertGroupChangeAllowed(), assertMilestoneInProduct() (+41 more)

### Community 19 - "ReportBuilder"
Cohesion: 0.07
Nodes (22): EntityCounts, ImportReport, ImportWarning, ReportBuilder, AttachmentRow, mapAttachment(), AttachmentInput, writeAttachment() (+14 more)

### Community 20 - "authRepository.ts"
Cohesion: 0.08
Nodes (56): applyRegistrationPolicy(), Complexity, COMPLEXITY_RULES, configuredComplexity(), loginPasswordNeedsChange(), parseRegexpParam(), sessionCookieSettings(), activateUser() (+48 more)

### Community 21 - "server.ts"
Cohesion: 0.20
Nodes (5): StartOptions, Running, flushMailQueue, Running, startRetentionScheduler

### Community 22 - "repairs.ts"
Cohesion: 0.16
Nodes (19): ascending(), bugIdsWhere(), runSanityChecks(), SanityProblem, BUG_CHILD_TABLES, BugChildTable, BugIdColumn, deleteOrphanedRows() (+11 more)

### Community 23 - "bugs.ts"
Cohesion: 0.08
Nodes (29): ACTIVITY_FIELD_NAMES, ActivityLookups, ActivityRow, EMAIL_FIELDS, mapActivity(), BugRow, attachIdFromExtraData(), CommentRow (+21 more)

### Community 24 - "restRoutes"
Cohesion: 0.06
Nodes (85): recordActivity(), assertAttachmentVisible(), authorizeAttachmentEdit(), createAttachment(), deleteAttachment(), FIELD_NAMES, getAttachment(), isAdminMember() (+77 more)

### Community 25 - "createApiKeyFor"
Cohesion: 0.04
Nodes (22): FIXTURES_DIR, SeedContext, SEEDS, seedUser(), createApiKeyFor(), authHeaders(), Actor, actor() (+14 more)

### Community 26 - "importWriters.ts"
Cohesion: 0.12
Nodes (29): bugBatch(), Ctx, fetchFixtureBlob(), FIXTURE_BLOBS, importAttachments(), importBugs(), importTaxonomy(), importThroughBugs() (+21 more)

### Community 27 - "ValidationError"
Cohesion: 0.08
Nodes (24): AuthProvider, fastify, FastifyInstance, getAuthProvider(), ldapEnvConfig(), parseRoleMap(), LDAP_PARAMS, ldapOverrides() (+16 more)

### Community 28 - "run.ts"
Cohesion: 0.10
Nodes (32): PreflightError, DRY_RUN_TABLES, ImportStageError, runImport(), mapCommentTags(), mapFlagTarget(), mapGroupInheritance(), planParameters() (+24 more)

### Community 29 - "workflow.ts"
Cohesion: 0.08
Nodes (21): BugLookups, mapBug(), mapBugTime(), MappedSeeAlso, SeeAlsoRow, KNOWN_RESOLUTIONS, KNOWN_STATUSES, mapResolution() (+13 more)

### Community 30 - "importRun.ts"
Cohesion: 0.08
Nodes (26): failingSource(), fakeSource(), FakeSourceOptions, fullColumns(), Row, SchemaColumn, fixtureSql(), FROZEN (+18 more)

### Community 31 - "voteSearch.test-int.ts"
Cohesion: 0.36
Nodes (5): authed(), marker(), setup(), setVotes(), votesSum()

### Community 32 - "markdown.test.ts"
Cohesion: 0.16
Nodes (8): dependencies, next@^16.4.6, react@^19.3.1, react-dom@^19.3.1, Comment(), CommentBody(), CommentData, react-dom

### Community 33 - "mysql"
Cohesion: 0.05
Nodes (37): context, dockerfile, mailpit, mysql, DATABASE_URL, HOST, MYSQL_DATABASE, MYSQL_PASSWORD (+29 more)

### Community 34 - "bugmail.ts"
Cohesion: 0.06
Nodes (15): BugChange, BugForRecipients, resolveRecipients(), Viewer, sendMail, state, sendMail, state (+7 more)

### Community 35 - "flagRepository.ts"
Cohesion: 0.09
Nodes (30): ActorContext, currentActor(), currentRequestId(), runWithActor(), storage, ActivityChange, activityEntry(), activityValue() (+22 more)

### Community 36 - "cli.test.ts"
Cohesion: 0.15
Nodes (11): FeatureRouteModule, featureRoutes(), loadFeatureRouteModules(), loadCli(), fixtureDir, ARGV, BLOCKER, exec() (+3 more)

### Community 37 - "attachmentTools.ts"
Cohesion: 0.06
Nodes (50): CodedHttpError, getSystemParameterValuesFresh(), AttachmentBaseConfig, AttachmentBaseRequest, buildAppBaseRedirect(), buildAttachmentBaseRedirect(), DEFAULT_PORTS, isAttachmentBaseHost() (+42 more)

### Community 38 - "server/package.json"
Cohesion: 0.09
Nodes (32): dependencies, bcrypt@^6.0.0, fastify@^5.12.7, @fastify/cookie@^11.1.3, @fastify/multipart@^10.1.5, @fastify/rate-limit@^11.2.1, @fastify/swagger@^9.9.2, @fastify/swagger-ui@^6.1.2 (+24 more)

### Community 39 - "mfaRepository.ts"
Cohesion: 0.12
Nodes (35): base32Decode(), base32Encode(), generateTotpSecret(), otpauthUrl(), totpAt(), RFC-6238, verifyTotp(), verifyTotpStep() (+27 more)

### Community 40 - "replay.contract.test-int.ts"
Cohesion: 0.12
Nodes (15): ContractCase, ContractFixture, loadFixtures(), normalizeVolatile(), typezillaPath(), VOLATILE, VOLATILE_KEYS, ADMIN (+7 more)

### Community 41 - "MysqlSourceReader"
Cohesion: 0.12
Nodes (14): SourceCharset, isCfName(), OPTIONAL_SOURCE_COLUMNS, OPTIONAL_SOURCE_TABLES, SELECT_ALTERNATES, SOURCE_COLUMNS, SOURCE_KEYS, MysqlSourceReader (+6 more)

### Community 42 - "ldap.ts"
Cohesion: 0.06
Nodes (50): bind(), boundConnections, cacheKey(), Connection, encodeLength(), enumerated(), integer(), ldapMessage() (+42 more)

### Community 43 - "bugTokens.ts"
Cohesion: 0.15
Nodes (23): assertTokenSecretConfigured(), canonicalIds(), decode(), encode(), expiresAt(), issueMassToken(), issueUpdateToken(), resolveTokenSecret() (+15 more)

### Community 44 - "dependencyRepository.ts"
Cohesion: 0.12
Nodes (18): WorkflowError, assertChangeParams(), assertOk(), addDependency(), applyCreateDependencies(), buildDirectionTree(), DependencyTreeOptions, expandNode() (+10 more)

### Community 45 - "importGuard.test.ts"
Cohesion: 0.33
Nodes (5): findForbiddenImports(), IMPORT_DIR, specifiers(), tsFiles(), WORKFLOW_VALIDATORS

### Community 46 - "mailQueueRetention.ts"
Cohesion: 0.26
Nodes (10): cutoffFor(), parseRetentionDays(), pruneMailQueue(), pruneWhineNagState(), retentionEnabled(), runRetention(), startRetentionScheduler(), MAIL (+2 more)

### Community 47 - "requireAdmin"
Cohesion: 0.17
Nodes (19): ValidationError, assertAttachmentSize(), addMember(), assertNoInheritanceCycle(), createGroup(), grantMembership(), removeMember(), requireBless() (+11 more)

### Community 48 - "writers/taxonomy.ts"
Cohesion: 0.12
Nodes (17): mapControlValue(), diffVisibility(), GroupControlRow, mapGroupControl(), ClassificationRow, mapClassification(), Named, TaxonomyInput (+9 more)

### Community 49 - "bugmail.ts"
Cohesion: 0.09
Nodes (18): bugAfterUpdate, BugAfterUpdateContext, bugBeforeUpdate, BugBeforeUpdateContext, HookHandler, hooks, HookUnregister, HookVetoError (+10 more)

### Community 50 - "usersAdmin.ts"
Cohesion: 0.23
Nodes (14): getSetting(), getSettingValue(), listSettings(), SELECT, setSettingDefault(), searchUsers(), adminDeleteWhine(), adminUpdateWhine() (+6 more)

### Community 51 - "lookupMap"
Cohesion: 0.19
Nodes (16): FlagRow, FlagTargetRow, FlagTypeRow, mapFlag(), mapFlagType(), lookupMap(), recordMap(), FlagsInput (+8 more)

### Community 52 - "ref_node_fs"
Cohesion: 0.07
Nodes (22): dirs(), migrateAll(), MIGRATIONS_DIR, SCRATCH_DB, readme, FIXTURE_README, README, compose() (+14 more)

### Community 53 - "radius.ts"
Cohesion: 0.16
Nodes (17): INVALID_CREDENTIALS, isLocalAccount(), signInDirectoryAccount(), authenticateRadius(), loginInput, RadiusConfig, attribute(), hidePassword() (+9 more)

### Community 54 - "bz52.web"
Cohesion: 0.09
Nodes (22): context, dockerfile, build, environment, image, tmpfs, volumes, build (+14 more)

### Community 55 - "Typezilla Rebuild Plan"
Cohesion: 0.09
Nodes (18): Permission Engine Design, Typezilla Rebuild Plan, Monorepo Layout, Test Strategy, Bug Workflow State Machine, M2 Identity and Sessions Brief, Permission Property Invariants, M3 Permission Engine Brief (+10 more)

### Community 56 - "t.ts"
Cohesion: 0.19
Nodes (11): Catalog, catalog, en, localeSchema, UserLocale, mailCatalog, mailEn, mailNo (+3 more)

### Community 57 - "dependencyRepository.ts"
Cohesion: 0.17
Nodes (18): resolveUser(), resolveApiKeyUser(), deepestLevel(), DependencyTree, DependencyTreeNode, getDependencyTree(), MAX_TREE_BUGS, parseTreeControls() (+10 more)

### Community 58 - "transform/groups.ts"
Cohesion: 0.19
Nodes (13): CONTROL_VALUES, flattenGroups(), GroupGroupRow, GroupRow, mapGroup(), mapGroupName(), UserGroupRow, mapUser() (+5 more)

### Community 59 - "systemParameterRepository.ts"
Cohesion: 0.09
Nodes (19): writeParameters(), invalidateParameterCache(), loadParamsTransform(), loadParamsWriter(), loadValuesTransform(), loadValuesWriter(), statusRows, PARAM_NAMES (+11 more)

### Community 60 - "mfaPersistence.test-int.ts"
Cohesion: 0.05
Nodes (43): TestUser, base32Decode(), codeFor(), enrollAndActivate(), passwordLoginForMfa(), post(), STEP, T0 (+35 more)

### Community 61 - "bugGroupsDerivedRead.test-int.ts"
Cohesion: 0.05
Nodes (30): createSavedSearch(), createWhine(), assignBugToGroup(), createBugGroupRow(), restrictedPairFixture(), seedDueWhineOn(), authed(), cleanupProductIds (+22 more)

### Community 62 - "services.test-int.ts"
Cohesion: 0.12
Nodes (5): resolveWorkerId(), ENV_VARS, PARAMS, radiusAccept(), startRadiusServer()

### Community 63 - "seeAlso/index.ts"
Cohesion: 0.15
Nodes (15): safeHref(), SeeAlso(), trackerOf(), classifyTracker(), invalid(), isSeeAlsoUrl(), NormalizedSeeAlsoUrl, normalizeSeeAlsoUrl() (+7 more)

### Community 64 - "startMysqlOnceForWorker"
Cohesion: 0.11
Nodes (23): FIXTURE_DIR, fixtureDbName(), loadBugzillaFixture(), scratchDbName(), startMysqlOnceForWorker(), BRIEF_TABLES, Fixture, load() (+15 more)

### Community 65 - "compileChart"
Cohesion: 0.23
Nodes (8): booleanChartSchema, CHART_FIELDS, compileChart(), one(), single(), one(), single(), TIME_FIELDS

### Community 66 - "Bugzilla 5.2 Parameter Inventory (Reference Only)"
Cohesion: 0.11
Nodes (19): Bugzilla 5.2 Parameter Inventory (Reference Only), Counts, Panel: Admin (`Bugzilla/Config/Admin.pm`, sortkey 200) — 4 parameters, Panel: Advanced (`Bugzilla/Config/Advanced.pm`, sortkey 1700) — 4 parameters, Panel: Attachment (`Bugzilla/Config/Attachment.pm`, sortkey 400) — 5 parameters, Panel: Auth (`Bugzilla/Config/Auth.pm`, sortkey 300) — 14 parameters, Panel: BugChange (`Bugzilla/Config/BugChange.pm`, sortkey 500) — 7 parameters, Panel: BugFields (`Bugzilla/Config/BugFields.pm`, sortkey 600) — 10 parameters (+11 more)

### Community 67 - "customFieldRepository.test-int.ts"
Cohesion: 0.21
Nodes (14): addCustomFieldOption(), assertField(), assertProductsExist(), assertVisibilityControl(), invalidate(), listApplicableCustomFields(), listCustomFields(), loadDefinitions() (+6 more)

### Community 68 - "mfaPolicy.test-int.ts"
Cohesion: 0.23
Nodes (11): base32Decode(), codeFor(), createAdmin(), enrollAndActivate(), post(), put(), requireMfa(), STEP (+3 more)

### Community 69 - "createTaxonomy"
Cohesion: 0.05
Nodes (49): createComponent(), createTaxonomy(), insertBug(), authorOwnsAttachment(), editorAuthoredAttachmentOnOthersBug(), insertAttachment(), spies, makeBug() (+41 more)

### Community 70 - "bugs/page.tsx"
Cohesion: 0.47
Nodes (5): BugRow, MassChangeTable(), BUG_SORTS, BugListPage(), toInt()

### Community 71 - "package.json"
Cohesion: 0.12
Nodes (17): devDependencies, typescript@^5.9.3, vitest@^5.0.5, typescript, vitest, name, packageManager, private (+9 more)

### Community 72 - "shared/package.json"
Cohesion: 0.19
Nodes (13): dependencies, zod@^4.6.7, devDependencies, fast-check@^4.10.2, @types/node@^26.6.6, typescript@^5.9.3, @types/node, typescript (+5 more)

### Community 73 - "cli.ts"
Cohesion: 0.21
Nodes (12): CliDeps, errorText(), issueLines(), Out, printReport(), runCli(), Source, ImportOptions (+4 more)

### Community 74 - "workflow/index.ts"
Cohesion: 0.15
Nodes (11): Delegation outcomes, isReopen(), REOPEN_TARGETS, RESOLVED_STATUSES, TRANSITIONS, validateTransition(), ValidationResult, ALL (+3 more)

### Community 75 - "steps"
Cohesion: 0.09
Nodes (28): runs-on, steps, jobs, e2e, security, test, name, on (+20 more)

### Community 76 - "schemas/customFields.ts"
Cohesion: 0.13
Nodes (15): CUSTOM_FIELD_TYPES, CustomFieldInput, customFieldInputSchema, customFieldNameSchema, CustomFieldOptionInput, customFieldOptionInputSchema, CustomFieldType, customFieldTypeSchema (+7 more)

### Community 77 - "xmlReader.ts"
Cohesion: 0.19
Nodes (5): defaultSource(), XmlSourceReader, DEFAULT_KEYWORD_IDS, DependencyRow, ParsedBug

### Community 78 - "api.ts"
Cohesion: 0.17
Nodes (14): GET(), GET(), ImpersonationBanner(), metadata, RootLayout(), POST(), POST(), GET() (+6 more)

### Community 79 - "quicksearch.ts"
Cohesion: 0.32
Nodes (5): ChartField, FIELDS, isField(), parseQuickSearch(), SearchClause

### Community 80 - "bugExportRepository.ts"
Cohesion: 0.17
Nodes (18): ActivityRow, AttachmentRow, CommentRow, findBug(), isInsider(), loadBugExport(), isTimeActivityField(), redactTimeActivity() (+10 more)

### Community 81 - "Typezilla Status"
Cohesion: 0.17
Nodes (11): M1 Parity Fields and Audit Completeness, M2 Bugzilla 5 Importer, M4 Reports and Whining, M5 Voting, Post-v1 Implementation Plan, M4 Outcome Notes, M4 Reports and Whining Brief, M5 Review Follow-ups (+3 more)

### Community 82 - "releaseCheck.ts"
Cohesion: 0.29
Nodes (9): CacheConfig, cacheGet(), cacheKey(), cacheSet(), exchange(), pickServer(), fetchText(), lastAttempt (+1 more)

### Community 83 - "Typezilla Parallel Plan — Full Bugzilla 5.2 Parity (pv3)"
Cohesion: 0.04
Nodes (45): M0 — Specification and harnesses, M2 — Admin configuration, M3 — Bug features, M4 — Search, lists and reports, M5 — Mail, M6 — API contracts, M7 — Importer and XML completeness, M8 — Final checks (+37 more)

### Community 84 - "customFieldWrite.test-int.ts"
Cohesion: 0.22
Nodes (9): createCustomField(), mkFields(), mkFields(), cfActivity(), mkBool(), mkDate(), mkMulti(), mkSelect() (+1 more)

### Community 85 - "booleanChart.ts"
Cohesion: 0.18
Nodes (14): BooleanChartGroup, BugWhere, compileCondition(), compileCustomCondition(), conditionSchema, customEqualsLeaf(), customRangeLeaf(), Operator (+6 more)

### Community 86 - "seeAlsoRepository.ts"
Cohesion: 0.32
Nodes (18): addSeeAlsoUrl(), applyCreateSeeAlso(), assertCanEditAll(), BugLock, canEditLocalBug(), isAppError(), listInTx(), listSeeAlso() (+10 more)

### Community 87 - "migration27-user-role-stop.test-int.ts"
Cohesion: 0.50
Nodes (4): dirs(), migrateAll(), MIGRATIONS_DIR, SCRATCH_DB

### Community 88 - "workflowRepository.ts"
Cohesion: 0.15
Nodes (17): assertNoStrandedBugs(), findTransition(), getWorkflowDefinition(), pairKey(), saveWorkflowDefinition(), WorkflowDb, DEFAULT_WORKFLOW, ParsedWorkflowDefinition (+9 more)

### Community 89 - "transport.ts"
Cohesion: 0.19
Nodes (18): claimable(), createEnvTransport(), deliver(), flushMailQueue(), getTransport(), isOn(), MailTransport, readParam() (+10 more)

### Community 90 - "M6 Search and Bug Lists Brief"
Cohesion: 0.15
Nodes (9): Whine Scheduler, Boolean Chart Query Builder, CSV Export Function, Quicksearch Parser, Saved Searches, M6 Search and Bug Lists Brief, CSV Export, Grouped-Count Reports (+1 more)

### Community 91 - "run/page.tsx"
Cohesion: 0.22
Nodes (9): AttachmentPage(), SiblingPatch, ToolAttachment, ToolsResponse, BugRow, RunSavedSearchPage(), numericIdOrNotFound(), CsvExportQuery (+1 more)

### Community 92 - "next"
Cohesion: 0.08
Nodes (15): config, BugTreePage(), DependencyTree, TreeBranch(), TreeNode, TreeControls(), GET(), EditBugSnapshot (+7 more)

### Community 93 - "siteParams.ts"
Cohesion: 0.21
Nodes (12): DISPLAY_PARAMS, escapeHtml(), fastify, FastifyRequest, isAdmin(), maskEmails(), pathOf(), PUBLIC_PREFIXES (+4 more)

### Community 94 - "services.test-int.ts"
Cohesion: 0.13
Nodes (19): mysql-memory-server@^1.17.0, bootStandalone(), bootWorkerDb(), defaultDeps, MySQLDB, schemaNameForWorker(), schemaNameFromUrl(), SqlConnection (+11 more)

### Community 95 - "Bugzilla 5.2 WebService Method Inventory (M0 task 1c)"
Cohesion: 0.15
Nodes (13): Bugzilla 5.2 WebService Method Inventory (M0 task 1c), Bugzilla::WebService::Bug, Bugzilla::WebService::BugUserLastVisit, Bugzilla::WebService::Bugzilla, Bugzilla::WebService::Classification, Bugzilla::WebService::Component, Bugzilla::WebService::FlagType, Bugzilla::WebService::Group (+5 more)

### Community 96 - "authSecurityHardening.test-int.ts"
Cohesion: 0.24
Nodes (9): base32Decode(), codeFor(), enrollAndActivate(), passwordLoginForMfa(), post(), STEP, T0, totpAt() (+1 more)

### Community 97 - "M9 Implementation Brief — Web UI"
Cohesion: 0.14
Nodes (12): SEED_PASSWORD, startMysqlOnce(), API_PORT, globalSetup(), Conventions, Environment variables for apps/web, M9 Implementation Brief — Web UI, New packages in apps/web (+4 more)

### Community 99 - "M2 Importer Implementation Brief"
Cohesion: 0.18
Nodes (9): Bugzilla 5 Test Fixture, Golden Import Snapshot, ImportMap Id Mapping, Import Report, M2 Importer Implementation Brief, M2 Outcome Notes, Import Preflight Checks, Source Charset Modes (+1 more)

### Community 100 - "impersonation.test.ts"
Cohesion: 0.25
Nodes (6): ADMIN, adminSession, db, impersonationSession, inject(), TARGET

### Community 101 - "mfaLockEnforcement.test-int.ts"
Cohesion: 0.26
Nodes (10): base32Decode(), codeFor(), enrollAndActivate(), lockOutViaWrongTotp(), passwordLoginForMfa(), post(), STEP, T0 (+2 more)

### Community 102 - "infra/params.ts"
Cohesion: 0.29
Nodes (9): registerInfraEffects(), INFRA_PARAMS, InfraParams, loadInfraParams(), perRequest, readInfraParams(), closeShadowClients(), runWithShadow() (+1 more)

### Community 103 - "exports"
Cohesion: 0.17
Nodes (12): exports, ./i18n, ./import/xml, ./params, ./patch, ./permissions, ./permissions/bugVisibility, ./search (+4 more)

### Community 104 - "savedSearch.ts"
Cohesion: 0.12
Nodes (12): Condition, convertSavedSearch(), FIELDS, IGNORED, NamedQueryRow, SavedSearchesInput, row, users (+4 more)

### Community 105 - "openapi.test-int.ts"
Cohesion: 0.33
Nodes (4): @apidevtools/swagger-parser@^13.1.0, collectEnumValues(), EXPECTED, @apidevtools/swagger-parser

### Community 106 - "csv.properties.test.ts"
Cohesion: 0.23
Nodes (6): bugsToCSV(), cell(), RFC-4180, cell, RFC-4180, RFC-4180

### Community 107 - "Typezilla Parallel Plan — Full Bugzilla Parity (pv2)"
Cohesion: 0.50
Nodes (3): Context for the executing session, Execution notes for the orchestrating session, Typezilla Parallel Plan — Full Bugzilla Parity (pv2)

### Community 108 - "schemas/bug.ts"
Cohesion: 0.12
Nodes (8): alias, CreateBugInput, createBugSchema, isoDate, timeInputSchema, validPayload, base, validBug

### Community 109 - "reports/page.tsx"
Cohesion: 0.25
Nodes (8): GROUP_BY_FIELDS, Report, ReportGroup, ReportsPage(), SavedSearch, TimeReport, TimeReportGroup, barWidth()

### Community 110 - "compilerOptions"
Cohesion: 0.18
Nodes (10): compilerOptions, allowJs, incremental, jsx, moduleResolution, plugins, exclude, extends (+2 more)

### Community 111 - "markdown.ts"
Cohesion: 0.20
Nodes (10): codeToken(), escapeHtml(), isBlockStart(), renderBlocks(), renderCommentMarkdown(), renderInline(), renderLinks(), stripDangerousMarkup() (+2 more)

### Community 112 - "cadence.ts"
Cohesion: 0.27
Nodes (7): isDue(), isoDayOfWeek(), nextDueAfter(), slotOn(), WhineScheduleSpec, daily, load()

### Community 113 - "depTree.test-int.ts"
Cohesion: 0.36
Nodes (7): configureDot(), link(), makeBugs(), makeFakeDot(), restrictedDependencyFixture(), threeLevelChain(), twoDeepChain()

### Community 114 - "pv2-018 Task 23 — Bugzilla REST v1 compatibility layer"
Cohesion: 0.25
Nodes (7): 1. Auth (Bugzilla credential forms), 2. login / logout / valid_login, 3. Bug routes and response shapes, 4. cc / votes adapters, product / user / field, 5. Intentional deviations (documented, not chased), 6. Test/verification record, pv2-018 Task 23 — Bugzilla REST v1 compatibility layer

### Community 115 - "2026-11-20 — M0 Wave 1"
Cohesion: 0.17
Nodes (11): 2026-11-20 — M0 Wave 1, Corrections made during orchestrator verification, M1 execution and first gate, M2 implementation and working gate, M3 hardening wave and milestone gate (2026-11-25), M3 task 53 + 52 — schema slice and importer M3 (2026-11-22), Next work, Next work (+3 more)

### Community 116 - "product.ts"
Cohesion: 0.25
Nodes (8): createProductSchema, GROUP_CONTROLS, groupControlSchema, productGroupControlSchema, votePolicySchema, BugVoteCount, castVoteSchema, INT32_MAX

### Community 117 - "nav/registry.ts"
Cohesion: 0.36
Nodes (6): navItems, loadNavItems(), NavItemModule, navItemsFor(), NavAudience, NavItem

### Community 118 - "M1–M8 task index (from `docs/plans/pv3-019-parallel-plan.md`)"
Cohesion: 0.20
Nodes (10): M0 — Specification and harnesses (tasks 1–7), M1–M8 task index (from `docs/plans/pv3-019-parallel-plan.md`), M1 — Security and data model (tasks 8–21), M2 — Admin configuration (tasks 22–44), M3 — Bug features (tasks 45–63), M4 — Search, lists and reports (tasks 64–82), M5 — Mail (tasks 83–94), M6 — API contracts (tasks 95–107) (+2 more)

### Community 119 - "devDependencies"
Cohesion: 0.22
Nodes (9): devDependencies, @types/bcrypt@^6.0.0, @types/nodemailer@^8.0.2, typescript@^5.9.3, vitest@^5.0.5, typescript, vitest, @types/bcrypt (+1 more)

### Community 120 - "fieldValues.ts"
Cohesion: 0.38
Nodes (5): EDITABLE_FIELD_NAMES, EditableFieldName, editableFieldNameSchema, FieldValueInput, fieldValueInputSchema

### Community 121 - "compilerOptions"
Cohesion: 0.20
Nodes (9): compilerOptions, esModuleInterop, forceConsistentCasingInFileNames, module, moduleResolution, noEmit, skipLibCheck, strict (+1 more)

### Community 122 - "buildCustomFieldsSchema.test.ts"
Cohesion: 0.20
Nodes (10): buildCustomFieldsSchema(), isClear(), all, create(), due, flag, tags, team (+2 more)

### Community 123 - "bugzilla-5.2-matrix.md"
Cohesion: 0.22
Nodes (4): Bugzilla 5.2 Reference Inventory — CGI Scripts, email_in.pl, and User Settings, Root CGI scripts and email_in.pl, Row counts, User setting definitions

### Community 124 - "web/src/i18n/index.ts"
Cohesion: 0.70
Nodes (3): FeatureCatalog, loadFeatureCatalogs(), mergeFeatureCatalogs()

### Community 125 - "Typezilla"
Cohesion: 0.22
Nodes (3): Bugzilla 5 Importer, Custom Fields, Typezilla

### Community 126 - "mail.ts"
Cohesion: 0.25
Nodes (5): BuildWhineMailInput, MAIL_ROW_CAP, WhineRow, base, load()

### Community 127 - "fidelity.test-int.ts"
Cohesion: 0.29
Nodes (4): SQL_PATH, statusMappings, targetRows(), targetTables()

### Community 128 - "retentionScheduler.test.ts"
Cohesion: 0.25
Nodes (7): deleteMany, ENV_KEYS, getSystemParameterValues, load(), saved, startCapturing(), updateMany

### Community 129 - "adminUsers.test.ts"
Cohesion: 0.25
Nodes (6): ADMIN, adminSession, db, inject(), plebSession, USER

### Community 130 - "subpathExports.test.ts"
Cohesion: 0.39
Nodes (4): canCast(), exceedsBudget(), remainingBudget(), shouldAutoConfirm()

### Community 131 - "FlagType"
Cohesion: 0.32
Nodes (8): FlagType, Component, Named, Bug, Fragment summary, Owning-task mapping (plan `docs/plans/pv3-019-parallel-plan.md`), Summary, Transport surface notes

### Community 132 - "bugGroupVisibilityHardening.test-int.ts"
Cohesion: 0.33
Nodes (3): login(), restrictedFixture(), setBugAccessFlags()

### Community 133 - "bugTemplates.ts"
Cohesion: 0.38
Nodes (5): BugDescriptionInput, formatBugDescription(), GUIDED_PLACEHOLDER_KEYS, GUIDED_SECTIONS, meaningful()

### Community 134 - "booleanChartCustomFields.test.ts"
Cohesion: 0.33
Nodes (4): OPERATORS, cf(), customFields, one()

### Community 135 - "migration20-parity-fields.test-int.ts"
Cohesion: 0.40
Nodes (4): migrationDirs(), MIGRATIONS_DIR, SCRATCH_DB, seedAtMigration19()

### Community 136 - "envAuth.ts"
Cohesion: 0.47
Nodes (5): headerName(), headerValue(), resolveEnvUser(), USER_SELECT, AUTH_PROVIDER_ENV

### Community 137 - "Typezilla Status"
Cohesion: 0.29
Nodes (4): Ops 015 Harness and Hygiene, Phase 5 Cost Results, Parallel Integration Suite, Per-worker Database Schemas

### Community 138 - "Custom Field EAV Storage"
Cohesion: 0.29
Nodes (5): M3 Custom Fields, Runtime Zod Schema Builder, Custom Field EAV Storage, M3 Custom Fields Implementation Brief, M3 Outcome Notes

### Community 139 - "M1 — Security and data model"
Cohesion: 0.33
Nodes (6): M1 — Security and data model, Wave 2 (depends on 3, 5, 7), Wave 3 (depends on 8–13), Wave 4 (depends on 14, 15), Wave 5 (depends on 17), Wave 6 (depends on 16–20)

### Community 140 - "migration25-voting.test-int.ts"
Cohesion: 0.50
Nodes (4): dirs(), migrateAll(), MIGRATIONS_DIR, SCRATCH_DB

### Community 141 - "whineSchema.test-int.ts"
Cohesion: 0.50
Nodes (4): dirs(), migrateAll(), MIGRATIONS_DIR, SCRATCH_DB

### Community 142 - "M0-M1 Implementation Plan"
Cohesion: 0.29
Nodes (5): M0-M1 Implementation Brief, mysql-memory-server Integration Testing, BugActivity Audit Rows, M0-M1 Implementation Plan, truncateAll Per-test Reset

### Community 143 - "install.sh"
Cohesion: 0.52
Nodes (6): die(), info(), prompt(), install.sh script, success(), warn()

### Community 144 - "migration30-whine-claim.test-int.ts"
Cohesion: 0.40
Nodes (5): dirs(), migrateAll(), MIGRATIONS_DIR, SCHEMA_FILE, SCRATCH_DB

### Community 145 - "allowBuilds"
Cohesion: 0.29
Nodes (6): allowBuilds, bcrypt, esbuild, prisma, @prisma/engines, packages

### Community 146 - "columns.test.ts"
Cohesion: 0.60
Nodes (3): COLUMNS, DEFAULT_COLUMNS, SORTABLE_COLUMNS

### Community 147 - "API contract harness (Bugzilla 5.2 parity)"
Cohesion: 0.33
Nodes (5): API contract harness (Bugzilla 5.2 parity), Fixtures, Layout, Recording fixtures from the live 5.2 reference, Running the replay (offline, deterministic)

### Community 148 - "pv2-018 Task 8 — Extension / REST compatibility recon"
Cohesion: 0.10
Nodes (19): 1.2 `/rest/*` in `apps/server/src/routes/products.ts`, 1.3 Non-`/rest` in `apps/server/src/routes/auth.ts`, 1. Current HTTP surface (authoritative line numbers), 2.1 Error envelope — incompatible code space, 2.2 List envelope — `{data,total,limit,offset}` vs `{bugs:[...]}`, 2.3 Field naming — camelCase vs Bugzilla snake_case, 2.5 Login — `/rest/login` does not exist, 2. Cross-cutting shape deltas (the expensive ones) (+11 more)

### Community 149 - "migration31-auth-provider.test-int.ts"
Cohesion: 0.40
Nodes (5): dirs(), migrateAll(), MIGRATIONS_DIR, SCHEMA_FILE, SCRATCH_DB

### Community 153 - "src/index.ts"
Cohesion: 0.10
Nodes (8): here, tsFilesUnderApp(), VERSION, createAttachmentSchema, MAX_PAGE_SIZE, Pagination, paginationSchema, base

### Community 154 - "scripts"
Cohesion: 0.40
Nodes (5): scripts, dev, import, seed, test:integration

### Community 155 - "Importer fidelity harness (M0 task 3)"
Cohesion: 0.40
Nodes (4): Current state: MINIMAL DEV FIXTURE (intentionally red), Importer fidelity harness (M0 task 3), Regenerating the reference dump, Running

### Community 157 - "Bugzilla 5.2 Parity Matrix — Index"
Cohesion: 0.40
Nodes (5): Assessment progress, Bugzilla 5.2 Parity Matrix — Index, Owning milestone/task explanation, Scope definitions, Status of this index

### Community 158 - "bugVisibility.test.ts"
Cohesion: 0.13
Nodes (10): ProductGroupControlRecord, VisibilityControl, BugVisibilityContext, CONTROL_VALUES, distinctIds(), groupsAndOutsideUser(), userIdOutsideGroups(), Ctx (+2 more)

### Community 160 - "scheduler.ts"
Cohesion: 0.18
Nodes (20): getPreferencesForUsers(), getSystemParameter(), buildWhineMail(), claimTick(), MAIL_COLUMNS, nagStaleAssignees(), periodSlot(), releaseTick() (+12 more)

### Community 161 - "server/tsconfig.json"
Cohesion: 0.50
Nodes (3): extends, include, ../../tsconfig.base.json

### Community 164 - "M7 Notifications Brief"
Cohesion: 0.50
Nodes (3): Bugmail Composer, Email Preferences, M7 Notifications Brief

### Community 166 - "shared/tsconfig.json"
Cohesion: 0.50
Nodes (3): extends, include, ../../tsconfig.base.json

### Community 176 - "shadowDb.ts"
Cohesion: 0.14
Nodes (11): prisma@^7.10.1, @prisma/adapter-mariadb@^7.10.1, getDatabaseUrl(), clients, SHADOW_MODELS, ShadowConfig, storage, withShadowRouting() (+3 more)

### Community 178 - "enabled.test.ts"
Cohesion: 0.50
Nodes (3): ENV_KEYS, load(), saved

### Community 179 - "booleanChart.properties.test.ts"
Cohesion: 0.40
Nodes (4): chart, condition, field, operator

## Knowledge Gaps
- **52 isolated node(s):** `RFC-6238`, `RFC-4180`, `RFC-4180`, `RFC-4180`, `../../tsconfig.base.json` (+47 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 1370 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **12 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `prisma` connect `src/db.ts` to `createUser`, `rest.ts`, `ForbiddenError`, `ref_vitest`, `permissionRepository.ts`, `requireAuth`, `bugGroupVisibilityHardening.test-int.ts`, `envAuth.ts`, `migration20-parity-fields.test-int.ts`, `ConflictError`, `customFieldRepository.ts`, `writers/customFields.ts`, `systemParameterRepository.ts`, `bugRepository.ts`, `ReportBuilder`, `authRepository.ts`, `repairs.ts`, `restRoutes`, `createApiKeyFor`, `importWriters.ts`, `ValidationError`, `run.ts`, `importRun.ts`, `voteSearch.test-int.ts`, `scheduler.ts`, `bugmail.ts`, `flagRepository.ts`, `mfaRepository.ts`, `ldap.ts`, `dependencyRepository.ts`, `mailQueueRetention.ts`, `requireAdmin`, `bugmail.ts`, `usersAdmin.ts`, `radius.ts`, `mfaPersistence.test-int.ts`, `bugGroupsDerivedRead.test-int.ts`, `services.test-int.ts`, `customFieldRepository.test-int.ts`, `mfaPolicy.test-int.ts`, `createTaxonomy`, `cli.ts`, `bugExportRepository.ts`, `customFieldWrite.test-int.ts`, `seeAlsoRepository.ts`, `workflowRepository.ts`, `transport.ts`, `siteParams.ts`, `authSecurityHardening.test-int.ts`, `M9 Implementation Brief — Web UI`, `mfaLockEnforcement.test-int.ts`, `infra/params.ts`, `depTree.test-int.ts`, `fidelity.test-int.ts`?**
  _High betweenness centrality (0.068) - this node is a cross-community bridge._
- **Are the 11 inferred relationships involving `insertBug()` (e.g. with `makeBug()` and `makeBug()`) actually correct?**
  _`insertBug()` has 11 INFERRED edges - model-reasoned connections that need verification._
- **What connects `RFC-6238`, `RFC-4180`, `RFC-4180` to the rest of the system?**
  _52 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `createUser` be split into smaller, more focused modules?**
  _Cohesion score 0.06269592476489028 - nodes in this community are weakly interconnected._
- **Why does `canSeeBug()` connect `permissions/index.ts` to `permissionRepository.ts`, `M1 — Security and data model`, `Typezilla Parallel Plan — Full Bugzilla 5.2 Parity (pv3)`, `M1–M8 task index (from `docs/plans/pv3-019-parallel-plan.md`)`, `run.ts`, `bugVisibility.test.ts`?**
  _High betweenness centrality (0.035) - this node is a cross-community bridge._
- **Should `rest.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.053185271770894216 - nodes in this community are weakly interconnected._
- **Should `ForbiddenError` be split into smaller, more focused modules?**
  _Cohesion score 0.06778476589797344 - nodes in this community are weakly interconnected._