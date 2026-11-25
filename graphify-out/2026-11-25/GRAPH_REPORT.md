# Graph Report - typezilla  (2026-11-24)

## Corpus Check
- 690 files · ~447,133 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 12 file(s) not represented in the graph (top: (none) 6, .example 2, .toml 1)

## Summary
- 3835 nodes · 11471 edges · 181 communities (153 shown, 28 thin omitted)
- Extraction: 97% EXTRACTED · 3% INFERRED · 0% AMBIGUOUS · INFERRED: 290 edges (avg confidence: 0.9)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `6aebae7a`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- permissions/index.ts
- createUser
- rest.ts
- ForbiddenError
- ref_vitest
- attachmentTools.ts
- requireAuth
- firstParam
- actions.ts
- src/db.ts
- ConflictError
- ValidationError
- e2e/helpers.ts
- writers/customFields.ts
- xml.ts
- run.ts
- migration22-custom-fields.test-int.ts
- bugs/[id]/page.tsx
- bugRepository.ts
- ReportBuilder
- authRepository.ts
- server.ts
- repairs.ts
- bugs.ts
- compat.ts
- createApiKeyFor
- importWriters.ts
- ValidationError
- run.ts
- workflow.ts
- importRun.ts
- voteSearch.test-int.ts
- web/package.json
- mysql
- resolveRecipients
- flagRepository.ts
- ref_node_fs
- attachmentTools.ts
- dependencies
- mfaRepository.ts
- replay.contract.test-int.ts
- errors.ts
- ldap.ts
- bugTokens.ts
- customFieldsParity.test-int.ts
- importGuard.test.ts
- mailQueueRetention.ts
- requireAdmin
- m1Attachments.test.ts
- bugmail.ts
- usersAdmin.ts
- SeeAlso.tsx
- ref_node_url
- radius.ts
- bz52.web
- Typezilla Rebuild Plan
- t.ts
- dependencyRepository.ts
- transform/groups.ts
- systemParameterRepository.ts
- mfaPersistence.test-int.ts
- whineRoutes.test-int.ts
- services.test-int.ts
- seeAlso/index.ts
- ref_mysql2
- compileChart
- Bugzilla 5.2 Parameter Inventory (Reference Only)
- timeTracking.spec.ts
- mfaPolicy.test-int.ts
- createTaxonomy
- bugs/page.tsx
- package.json
- shared/package.json
- attachmentRepository.ts
- attachmentTools.ts
- steps
- schemas/customFields.ts
- bugGroupsDerivedRead.test-int.ts
- api.ts
- quicksearch.ts
- bugExportRepository.ts
- Typezilla Status
- migration26-impersonation.test-int.ts
- Typezilla Parallel Plan — Full Bugzilla 5.2 Parity (pv3)
- authRepository.ts
- booleanChart.ts
- seeAlsoRepository.ts
- migration27-user-role-stop.test-int.ts
- workflowRepository.ts
- transport.ts
- M6 Search and Bug Lists Brief
- flagTypeAdmin.test-int.ts
- next
- siteParams.ts
- services.test-int.ts
- Bugzilla 5.2 WebService Method Inventory (M0 task 1c)
- M9 Implementation Brief — Web UI
- scheduler.ts
- M2 Importer Implementation Brief
- impersonation.test.ts
- seeAlso.spec.ts
- recoveryAfterFailures.test-int.ts
- exports
- savedSearch.ts
- openapi.test-int.ts
- csv.properties.test.ts
- The plan
- schemas/bug.ts
- reports/page.tsx
- compilerOptions
- markdown.ts
- cadence.ts
- depTree.test-int.ts
- pv2-018 Task 23 — Bugzilla REST v1 compatibility layer
- 2026-11-20 — M0 Wave 1
- bugmailVisibility.test.ts
- nav/registry.ts
- M1–M8 task index (from `docs/plans/pv3-019-parallel-plan.md`)
- devDependencies
- fieldValues.ts
- compilerOptions
- buildCustomFieldsSchema.test.ts
- bugzilla-5.2-matrix.md
- web/src/i18n/index.ts
- Typezilla
- mail.test.ts
- fidelity.test-int.ts
- seeAlsoUpdate.test-int.ts
- adminUsers.test.ts
- @fastify/cookie
- FlagType
- massChange.spec.ts
- bugmail.ts
- migration20-parity-fields.test-int.ts
- bugmail.ts
- Typezilla Status
- Custom Field EAV Storage
- Typezilla Parallel Plan — Full Bugzilla 5.2 Parity (pv3)
- auth.spec.ts
- Typezilla Parallel Plan — Full Bugzilla 5.2 Parity (pv3)
- M0-M1 Implementation Plan
- install.sh
- migration30-whine-claim.test-int.ts
- allowBuilds
- migration29-user-locale.test-int.ts
- API contract harness (Bugzilla 5.2 parity)
- pv2-018 Task 8 — Extension / REST compatibility recon
- migration31-auth-provider.test-int.ts
- @fastify/multipart
- @fastify/swagger-ui
- schemas/flag.ts
- src/index.ts
- scripts
- Importer fidelity harness (M0 task 3)
- i18n.ts
- Bugzilla 5.2 Parity Matrix — Index
- bugVisibility.test.ts
- fastify-type-provider-zod
- scheduler.ts
- server/tsconfig.json
- BugVote Model
- PatchBudgetError
- M7 Notifications Brief
- nodemailer
- shared/tsconfig.json
- feature.ts
- AGENTS.md
- noDefaultExport.ts
- Breaking Next.js Changes Warning
- noItems.ts
- Agent Model Pins
- Test Gate Commands
- current.md
- @prisma/adapter-mariadb
- @prisma/client@^7.10.1
- enabled.test.ts
- booleanChart.properties.test.ts
- zod@^4.6.7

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
- `Remaining review follow-ups` --references--> `BugChildTable`  [INFERRED]
  docs/plans/pv3-019-execution.md → apps/server/src/sanity/queries.ts
- `Remaining review follow-ups` --references--> `BugIdColumn`  [INFERRED]
  docs/plans/pv3-019-execution.md → apps/server/src/sanity/queries.ts
- `Wave 4 (depends on 3)` --references--> `LdapAuthProvider`  [INFERRED]
  docs/plans/pv2-018-parallel-plan.md → apps/server/src/auth/providers/ldap.ts
- `Bugzilla 5.2 Database Table Inventory` --references--> `Attachment`  [INFERRED]
  docs/parity/bugzilla-5.2-schema.md → apps/web/src/app/bugs/[id]/page.tsx
- `Corrections made during orchestrator verification` --references--> `BugStatus`  [INFERRED]
  docs/plans/pv3-019-execution.md → packages/shared/src/workflow/index.ts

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

## Communities (181 total, 28 thin omitted)

### Community 0 - "permissions/index.ts"
Cohesion: 0.18
Nodes (14): canConfirmBug(), canEditBug(), canEnterBug(), canSeeComment(), ControlFlag, Controls, GroupIds, hasFlag() (+6 more)

### Community 1 - "createUser"
Cohesion: 0.05
Nodes (70): createAttachment(), setSystemParameter(), addToGroup(), createGroupRow(), createUser(), setControl(), authed(), decoyFixture() (+62 more)

### Community 2 - "rest.ts"
Cohesion: 0.06
Nodes (68): recordActivity(), getAttachment(), listAttachments(), markObsolete(), setObsolete(), unmarkObsolete(), addCc(), listCc() (+60 more)

### Community 3 - "ForbiddenError"
Cohesion: 0.07
Nodes (54): ForbiddenError, BugListQuery, clauseToCondition(), compileBugWhere(), listBugs(), ListBugsOptions, orderByInput(), loadDefinitions() (+46 more)

### Community 4 - "ref_vitest"
Cohesion: 0.07
Nodes (35): buildApp(), firstHeader(), loggerConfig(), normalize(), resolveClientIp(), errorEnvelope(), registerErrorEnvelope(), createSessionFor() (+27 more)

### Community 5 - "attachmentTools.ts"
Cohesion: 0.29
Nodes (12): CodedHttpError, resolveUser(), getSystemParameterValuesFresh(), attachmentMeta(), attachmentToolsRoutes(), authorizeContentViewer(), baseConfig(), decodeUtf8() (+4 more)

### Community 6 - "requireAuth"
Cohesion: 0.10
Nodes (23): headerName(), headerValue(), resolveEnvUser(), USER_SELECT, fastify, FastifyRequest, requireAuth(), AUTH_PROVIDER_ENV (+15 more)

### Community 7 - "firstParam"
Cohesion: 0.12
Nodes (49): ActivatePage(), Classification, ClassificationsPage(), CustomFieldsPage(), Named, FlagTypesPage(), Keyword, KeywordsPage() (+41 more)

### Community 8 - "actions.ts"
Cohesion: 0.08
Nodes (52): CommentData, ProfilePage(), addCcAction(), addCommentAction(), addDependencyAction(), adminCrud(), adoptSessionCookie(), controlField() (+44 more)

### Community 9 - "src/db.ts"
Cohesion: 0.03
Nodes (63): getAuthProvider(), adapter, CORE_GROUPS, ensureCoreGroups(), primary, prisma, runSeed(), SEED_PASSWORD (+55 more)

### Community 10 - "ConflictError"
Cohesion: 0.08
Nodes (54): ConflictError, NotFoundError, createClassification(), deleteClassification(), listClassifications(), updateClassification(), assertComponent(), assertProduct() (+46 more)

### Community 11 - "ValidationError"
Cohesion: 0.07
Nodes (42): ValidationError, addCustomFieldOption(), afterValue(), assertField(), assertProductsExist(), assertVisibilityControl(), beforeValue(), createCustomField() (+34 more)

### Community 12 - "e2e/helpers.ts"
Cohesion: 0.23
Nodes (6): ADMIN, API, loginAs(), PASSWORD, USER, @playwright/test

### Community 13 - "writers/customFields.ts"
Cohesion: 0.09
Nodes (26): CustomFieldType, inferType(), isBoolean(), isDate(), mapFieldType(), MappedFieldType, MergedOption, mergeOptions() (+18 more)

### Community 14 - "xml.ts"
Cohesion: 0.09
Nodes (35): ATTACHMENT_CONTAINERS, ATTACHMENT_SCALARS, AttachmentRow, BUG_CONTAINERS, BUG_SCALARS, BugRow, buildTree(), CcRow (+27 more)

### Community 15 - "run.ts"
Cohesion: 0.05
Nodes (39): CliDeps, defaultSource(), errorText(), issueLines(), Out, printReport(), runCli(), Source (+31 more)

### Community 16 - "migration22-custom-fields.test-int.ts"
Cohesion: 0.47
Nodes (5): dirs(), migrateAll(), migrateThrough(), MIGRATIONS_DIR, SCRATCH_DB

### Community 17 - "bugs/[id]/page.tsx"
Cohesion: 0.08
Nodes (38): CustomFieldInputs(), Comment(), EDITABLE_RESOLUTIONS, EditBug, EditForm(), EditProductOption, Activity, Attachment (+30 more)

### Community 18 - "bugRepository.ts"
Cohesion: 0.04
Nodes (99): InvalidReferenceError, MidairCollisionError, WorkflowError, runBugAfterUpdateHooks(), runMailBeforeSendHooks(), HttpError, showsDebug(), BugChange (+91 more)

### Community 19 - "ReportBuilder"
Cohesion: 0.06
Nodes (23): EntityCounts, ImportReport, ImportWarning, ReportBuilder, harness(), loadParamsTransform(), loadParamsWriter(), loadValuesTransform() (+15 more)

### Community 20 - "authRepository.ts"
Cohesion: 0.13
Nodes (36): applyRegistrationPolicy(), Complexity, COMPLEXITY_RULES, configuredComplexity(), loginPasswordNeedsChange(), parseRegexpParam(), sessionCookieSettings(), activateUser() (+28 more)

### Community 21 - "server.ts"
Cohesion: 0.20
Nodes (5): StartOptions, Running, flushMailQueue, Running, startRetentionScheduler

### Community 22 - "repairs.ts"
Cohesion: 0.16
Nodes (19): ascending(), bugIdsWhere(), runSanityChecks(), SanityProblem, BUG_CHILD_TABLES, BugChildTable, BugIdColumn, deleteOrphanedRows() (+11 more)

### Community 23 - "bugs.ts"
Cohesion: 0.08
Nodes (29): ACTIVITY_FIELD_NAMES, ActivityLookups, ActivityRow, EMAIL_FIELDS, mapActivity(), BugRow, attachIdFromExtraData(), CommentRow (+21 more)

### Community 24 - "compat.ts"
Cohesion: 0.05
Nodes (70): getDatabaseUrl(), registerInfraEffects(), CacheConfig, cacheGet(), cacheKey(), cacheSet(), exchange(), pickServer() (+62 more)

### Community 25 - "createApiKeyFor"
Cohesion: 0.04
Nodes (30): FIXTURES_DIR, SeedContext, SEEDS, seedUser(), createApiKeyFor(), Taxonomy, authHeaders(), actor() (+22 more)

### Community 26 - "importWriters.ts"
Cohesion: 0.07
Nodes (35): isCfName(), MysqlSourceReader, q(), SchemaInfo, bugBatch(), Ctx, fetchFixtureBlob(), FIXTURE_BLOBS (+27 more)

### Community 27 - "ValidationError"
Cohesion: 0.15
Nodes (15): AuthProvider, fastify, FastifyInstance, ldapEnvConfig(), parseRoleMap(), LDAP_PARAMS, ldapOverrides(), RADIUS_PARAMS (+7 more)

### Community 28 - "run.ts"
Cohesion: 0.06
Nodes (57): PreflightError, DRY_RUN_TABLES, ImportStageError, runImport(), mapCommentTags(), FlagRow, FlagTargetRow, FlagTypeRow (+49 more)

### Community 29 - "workflow.ts"
Cohesion: 0.08
Nodes (21): BugLookups, mapBug(), mapBugTime(), MappedSeeAlso, SeeAlsoRow, KNOWN_RESOLUTIONS, KNOWN_STATUSES, mapResolution() (+13 more)

### Community 30 - "importRun.ts"
Cohesion: 0.07
Nodes (34): failingSource(), fakeSource(), FakeSourceOptions, fullColumns(), Row, SchemaColumn, fixtureSql(), FROZEN (+26 more)

### Community 31 - "voteSearch.test-int.ts"
Cohesion: 0.36
Nodes (5): authed(), marker(), setup(), setVotes(), votesSum()

### Community 32 - "web/package.json"
Cohesion: 0.10
Nodes (25): dependencies, next@^16.4.6, react@^19.3.1, react-dom@^19.3.1, @typezilla/shared@workspace:*, devDependencies, mysql2@^3.24.6, @playwright/test@^1.64.1 (+17 more)

### Community 33 - "mysql"
Cohesion: 0.05
Nodes (37): context, dockerfile, mailpit, mysql, DATABASE_URL, HOST, MYSQL_DATABASE, MYSQL_PASSWORD (+29 more)

### Community 34 - "resolveRecipients"
Cohesion: 0.16
Nodes (7): BugForRecipients, resolveRecipients(), sendMail, state, bug, base, base

### Community 35 - "flagRepository.ts"
Cohesion: 0.20
Nodes (12): currentActor(), ActivityChange, activityEntry(), activityValue(), addTarget(), assertApplies(), ccAddresses(), clearFlag() (+4 more)

### Community 36 - "ref_node_fs"
Cohesion: 0.08
Nodes (15): FeatureRouteModule, featureRoutes(), loadFeatureRouteModules(), fixtureDir, root, page(), src(), here (+7 more)

### Community 37 - "attachmentTools.ts"
Cohesion: 0.09
Nodes (24): byteLength(), diffPostImages(), displayPath(), escapeHtml(), fileKey(), FileState, hunkHeader(), InterdiffOptions (+16 more)

### Community 38 - "dependencies"
Cohesion: 0.13
Nodes (15): dependencies, bcrypt@^6.0.0, fastify@^5.12.7, @fastify/rate-limit@^11.2.1, @fastify/swagger@^9.9.2, openapi-types@^12.1.3, prisma@^7.10.1, tsx@^4.23.15 (+7 more)

### Community 39 - "mfaRepository.ts"
Cohesion: 0.12
Nodes (35): base32Decode(), base32Encode(), generateTotpSecret(), otpauthUrl(), totpAt(), RFC-6238, verifyTotp(), verifyTotpStep() (+27 more)

### Community 40 - "replay.contract.test-int.ts"
Cohesion: 0.17
Nodes (14): ContractCase, ContractFixture, loadFixtures(), normalizeVolatile(), typezillaPath(), VOLATILE, VOLATILE_KEYS, ADMIN (+6 more)

### Community 41 - "errors.ts"
Cohesion: 0.40
Nodes (5): WatchError, addWatch(), getWatchers(), getWatching(), removeWatch()

### Community 42 - "ldap.ts"
Cohesion: 0.06
Nodes (50): bind(), boundConnections, cacheKey(), Connection, encodeLength(), enumerated(), integer(), ldapMessage() (+42 more)

### Community 43 - "bugTokens.ts"
Cohesion: 0.16
Nodes (22): assertTokenSecretConfigured(), canonicalIds(), decode(), encode(), expiresAt(), issueMassToken(), issueUpdateToken(), resolveTokenSecret() (+14 more)

### Community 44 - "customFieldsParity.test-int.ts"
Cohesion: 0.38
Nodes (4): adminPost(), authed(), LARGE, mkController()

### Community 45 - "importGuard.test.ts"
Cohesion: 0.33
Nodes (5): findForbiddenImports(), IMPORT_DIR, specifiers(), tsFiles(), WORKFLOW_VALIDATORS

### Community 46 - "mailQueueRetention.ts"
Cohesion: 0.13
Nodes (17): cutoffFor(), parseRetentionDays(), pruneMailQueue(), pruneWhineNagState(), retentionEnabled(), runRetention(), startRetentionScheduler(), MAIL (+9 more)

### Community 47 - "requireAdmin"
Cohesion: 0.17
Nodes (19): addMember(), assertNoInheritanceCycle(), createGroup(), grantMembership(), removeMember(), requireBless(), setGroupMfaRequirement(), setGroupVisibility() (+11 more)

### Community 48 - "m1Attachments.test.ts"
Cohesion: 0.23
Nodes (7): AttachmentRow, mapAttachment(), AttachmentInput, writeAttachment(), lookups, lookups, row

### Community 49 - "bugmail.ts"
Cohesion: 0.10
Nodes (17): bugAfterUpdate, BugAfterUpdateContext, bugBeforeUpdate, BugBeforeUpdateContext, HookHandler, hooks, HookUnregister, HookVetoError (+9 more)

### Community 50 - "usersAdmin.ts"
Cohesion: 0.23
Nodes (14): getSetting(), getSettingValue(), listSettings(), SELECT, setSettingDefault(), searchUsers(), adminDeleteWhine(), adminUpdateWhine() (+6 more)

### Community 51 - "SeeAlso.tsx"
Cohesion: 0.43
Nodes (4): safeHref(), SeeAlso(), trackerOf(), addSeeAlsoAction()

### Community 52 - "ref_node_url"
Cohesion: 0.15
Nodes (10): readme, FIXTURE_README, README, compose(), install(), read(), readme(), around() (+2 more)

### Community 53 - "radius.ts"
Cohesion: 0.14
Nodes (21): INVALID_CREDENTIALS, isLocalAccount(), signInDirectoryAccount(), authenticateRadius(), loginInput, RadiusConfig, attribute(), hidePassword() (+13 more)

### Community 54 - "bz52.web"
Cohesion: 0.09
Nodes (22): context, dockerfile, build, environment, image, tmpfs, volumes, build (+14 more)

### Community 55 - "Typezilla Rebuild Plan"
Cohesion: 0.09
Nodes (18): Permission Engine Design, Typezilla Rebuild Plan, Monorepo Layout, Test Strategy, Bug Workflow State Machine, M2 Identity and Sessions Brief, Permission Property Invariants, M3 Permission Engine Brief (+10 more)

### Community 56 - "t.ts"
Cohesion: 0.11
Nodes (16): BugDescriptionInput, formatBugDescription(), GUIDED_PLACEHOLDER_KEYS, GUIDED_SECTIONS, meaningful(), Catalog, catalog, en (+8 more)

### Community 57 - "dependencyRepository.ts"
Cohesion: 0.11
Nodes (28): applyCreateDependencies(), buildDirectionTree(), deepestLevel(), DependencyTree, DependencyTreeNode, DependencyTreeOptions, expandNode(), getDependencies() (+20 more)

### Community 58 - "transform/groups.ts"
Cohesion: 0.10
Nodes (22): CONTROL_VALUES, flattenGroups(), GroupGroupRow, GroupRow, mapControlValue(), mapGroup(), mapGroupName(), UserGroupRow (+14 more)

### Community 59 - "systemParameterRepository.ts"
Cohesion: 0.10
Nodes (28): writeParameters(), cachedValues, canonicalDefault(), getCachedStoredValues(), invalidateParameterCache(), listSystemParameters(), esc(), isSecret() (+20 more)

### Community 60 - "mfaPersistence.test-int.ts"
Cohesion: 0.05
Nodes (48): TestUser, base32Decode(), codeFor(), enrollAndActivate(), passwordLoginForMfa(), post(), STEP, T0 (+40 more)

### Community 61 - "whineRoutes.test-int.ts"
Cohesion: 0.40
Nodes (4): authed(), chart, makeWhine(), post()

### Community 62 - "services.test-int.ts"
Cohesion: 0.12
Nodes (5): resolveWorkerId(), ENV_VARS, PARAMS, radiusAccept(), startRadiusServer()

### Community 63 - "seeAlso/index.ts"
Cohesion: 0.22
Nodes (12): classifyTracker(), invalid(), isSeeAlsoUrl(), NormalizedSeeAlsoUrl, normalizeSeeAlsoUrl(), positiveInt(), seeAlsoMutationBodySchema, seeAlsoReplacementSchema (+4 more)

### Community 64 - "ref_mysql2"
Cohesion: 0.11
Nodes (21): FIXTURE_DIR, fixtureDbName(), loadBugzillaFixture(), startMysqlOnceForWorker(), BRIEF_TABLES, Fixture, load(), schemaExists() (+13 more)

### Community 65 - "compileChart"
Cohesion: 0.15
Nodes (12): booleanChartSchema, CHART_FIELDS, compileChart(), OPERATORS, one(), single(), one(), single() (+4 more)

### Community 66 - "Bugzilla 5.2 Parameter Inventory (Reference Only)"
Cohesion: 0.11
Nodes (19): Bugzilla 5.2 Parameter Inventory (Reference Only), Counts, Panel: Admin (`Bugzilla/Config/Admin.pm`, sortkey 200) — 4 parameters, Panel: Advanced (`Bugzilla/Config/Advanced.pm`, sortkey 1700) — 4 parameters, Panel: Attachment (`Bugzilla/Config/Attachment.pm`, sortkey 400) — 5 parameters, Panel: Auth (`Bugzilla/Config/Auth.pm`, sortkey 300) — 14 parameters, Panel: BugChange (`Bugzilla/Config/BugChange.pm`, sortkey 500) — 7 parameters, Panel: BugFields (`Bugzilla/Config/BugFields.pm`, sortkey 600) — 10 parameters (+11 more)

### Community 67 - "timeTracking.spec.ts"
Cohesion: 0.40
Nodes (3): bugIds, db(), seedTimes()

### Community 68 - "mfaPolicy.test-int.ts"
Cohesion: 0.23
Nodes (11): base32Decode(), codeFor(), createAdmin(), enrollAndActivate(), post(), put(), requireMfa(), STEP (+3 more)

### Community 69 - "createTaxonomy"
Cohesion: 0.04
Nodes (60): createComponent(), createProduct(), createTaxonomy(), insertBug(), makeBugs(), setup(), authorOwnsAttachment(), editorAuthoredAttachmentOnOthersBug() (+52 more)

### Community 70 - "bugs/page.tsx"
Cohesion: 0.47
Nodes (5): BugRow, MassChangeTable(), BUG_SORTS, BugListPage(), toInt()

### Community 71 - "package.json"
Cohesion: 0.12
Nodes (17): devDependencies, typescript@^5.9.3, vitest@^5.0.5, typescript, vitest, name, packageManager, private (+9 more)

### Community 72 - "shared/package.json"
Cohesion: 0.19
Nodes (13): dependencies, zod@^4.6.7, devDependencies, fast-check@^4.10.2, @types/node@^26.6.6, typescript@^5.9.3, @types/node, typescript (+5 more)

### Community 73 - "attachmentRepository.ts"
Cohesion: 0.26
Nodes (13): assertAttachmentSize(), assertAttachmentVisible(), authorizeAttachmentEdit(), deleteAttachment(), FIELD_NAMES, isAdminMember(), updateAttachment(), UpdateAttachmentPatch (+5 more)

### Community 74 - "attachmentTools.ts"
Cohesion: 0.22
Nodes (13): AttachmentBaseConfig, AttachmentBaseRequest, buildAppBaseRedirect(), buildAttachmentBaseRedirect(), DEFAULT_PORTS, isAttachmentBaseHost(), sameHost(), splitHost() (+5 more)

### Community 75 - "steps"
Cohesion: 0.09
Nodes (28): runs-on, steps, jobs, e2e, security, test, name, on (+20 more)

### Community 76 - "schemas/customFields.ts"
Cohesion: 0.10
Nodes (19): CUSTOM_FIELD_TYPES, CustomFieldInput, customFieldNameSchema, CustomFieldOptionInput, customFieldOptionInputSchema, CustomFieldType, customFieldTypeSchema, FieldDef (+11 more)

### Community 77 - "bugGroupsDerivedRead.test-int.ts"
Cohesion: 0.60
Nodes (3): assignBugToGroup(), createBugGroupRow(), restrictedPairFixture()

### Community 78 - "api.ts"
Cohesion: 0.15
Nodes (15): GET(), GET(), ImpersonationBanner(), metadata, RootLayout(), POST(), POST(), GET() (+7 more)

### Community 79 - "quicksearch.ts"
Cohesion: 0.21
Nodes (8): ChartField, COLUMNS, DEFAULT_COLUMNS, SORTABLE_COLUMNS, FIELDS, isField(), parseQuickSearch(), SearchClause

### Community 80 - "bugExportRepository.ts"
Cohesion: 0.18
Nodes (14): ActivityRow, AttachmentRow, CommentRow, findBug(), exportParams, xmlExportRoutes(), el(), escapeXml() (+6 more)

### Community 81 - "Typezilla Status"
Cohesion: 0.17
Nodes (11): M1 Parity Fields and Audit Completeness, M2 Bugzilla 5 Importer, M4 Reports and Whining, M5 Voting, Post-v1 Implementation Plan, M4 Outcome Notes, M4 Reports and Whining Brief, M5 Review Follow-ups (+3 more)

### Community 82 - "migration26-impersonation.test-int.ts"
Cohesion: 0.50
Nodes (4): dirs(), migrateAll(), MIGRATIONS_DIR, SCRATCH_DB

### Community 83 - "Typezilla Parallel Plan — Full Bugzilla 5.2 Parity (pv3)"
Cohesion: 0.07
Nodes (26): M3 — Bug features, M4 — Search, lists and reports, M5 — Mail, M7 — Importer and XML completeness, Risks and mitigations, Rules for every subagent prompt, Scope and acceptance criteria, Typezilla Parallel Plan — Full Bugzilla 5.2 Parity (pv3) (+18 more)

### Community 84 - "authRepository.ts"
Cohesion: 0.17
Nodes (13): activateSchema, createApiKeySchema, emailChangeSchema, forgotPasswordSchema, LoginInput, loginSchema, passwordPolicy(), RegisterInput (+5 more)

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
Cohesion: 0.08
Nodes (29): assertNoStrandedBugs(), getWorkflowDefinition(), pairKey(), saveWorkflowDefinition(), WorkflowDb, Delegation outcomes, M0 — Specification and harnesses, Wave 1 (parallel) (+21 more)

### Community 89 - "transport.ts"
Cohesion: 0.16
Nodes (20): claimable(), createEnvTransport(), deliver(), flushMailQueue(), getTransport(), isOn(), MailTransport, readParam() (+12 more)

### Community 90 - "M6 Search and Bug Lists Brief"
Cohesion: 0.15
Nodes (9): Whine Scheduler, Boolean Chart Query Builder, CSV Export Function, Quicksearch Parser, Saved Searches, M6 Search and Bug Lists Brief, CSV Export, Grouped-Count Reports (+1 more)

### Community 91 - "flagTypeAdmin.test-int.ts"
Cohesion: 0.18
Nodes (14): addFlagExclusion(), addFlagInclusion(), removeFlagExclusion(), removeFlagInclusion(), removeTarget(), updateFlagType(), flagTypeFeatureRoutes(), idParams (+6 more)

### Community 92 - "next"
Cohesion: 0.11
Nodes (11): config, BugTreePage(), DependencyTree, TreeBranch(), TreeNode, TreeControls(), GET(), fetchMock (+3 more)

### Community 93 - "siteParams.ts"
Cohesion: 0.16
Nodes (16): DISPLAY_PARAMS, escapeHtml(), fastify, FastifyRequest, isAdmin(), maskEmails(), pathOf(), PUBLIC_PREFIXES (+8 more)

### Community 94 - "services.test-int.ts"
Cohesion: 0.11
Nodes (23): mysql-memory-server@^1.17.0, bootStandalone(), bootWorkerDb(), defaultDeps, MySQLDB, schemaNameForWorker(), schemaNameFromUrl(), scratchDbName() (+15 more)

### Community 95 - "Bugzilla 5.2 WebService Method Inventory (M0 task 1c)"
Cohesion: 0.15
Nodes (13): Bugzilla 5.2 WebService Method Inventory (M0 task 1c), Bugzilla::WebService::Bug, Bugzilla::WebService::BugUserLastVisit, Bugzilla::WebService::Bugzilla, Bugzilla::WebService::Classification, Bugzilla::WebService::Component, Bugzilla::WebService::FlagType, Bugzilla::WebService::Group (+5 more)

### Community 97 - "M9 Implementation Brief — Web UI"
Cohesion: 0.22
Nodes (8): Conventions, Environment variables for apps/web, M9 Implementation Brief — Web UI, New packages in apps/web, Next.js app setup in `apps/web/`, Playwright e2e tests (`apps/web/e2e/`), Playwright setup notes, Scope

### Community 99 - "M2 Importer Implementation Brief"
Cohesion: 0.18
Nodes (9): Bugzilla 5 Test Fixture, Golden Import Snapshot, ImportMap Id Mapping, Import Report, M2 Importer Implementation Brief, M2 Outcome Notes, Import Preflight Checks, Source Charset Modes (+1 more)

### Community 100 - "impersonation.test.ts"
Cohesion: 0.25
Nodes (6): ADMIN, adminSession, db, impersonationSession, inject(), TARGET

### Community 102 - "recoveryAfterFailures.test-int.ts"
Cohesion: 0.26
Nodes (10): base32Decode(), codeFor(), enrollAndActivate(), fourWrongTotp(), passwordLoginForMfa(), post(), STEP, T0 (+2 more)

### Community 103 - "exports"
Cohesion: 0.17
Nodes (12): exports, ./i18n, ./import/xml, ./params, ./patch, ./permissions, ./permissions/bugVisibility, ./search (+4 more)

### Community 104 - "savedSearch.ts"
Cohesion: 0.21
Nodes (7): Condition, convertSavedSearch(), FIELDS, IGNORED, NamedQueryRow, SavedSearchesInput, lookups

### Community 105 - "openapi.test-int.ts"
Cohesion: 0.33
Nodes (4): @apidevtools/swagger-parser@^13.1.0, collectEnumValues(), EXPECTED, @apidevtools/swagger-parser

### Community 106 - "csv.properties.test.ts"
Cohesion: 0.23
Nodes (6): bugsToCSV(), cell(), RFC-4180, cell, RFC-4180, RFC-4180

### Community 107 - "The plan"
Cohesion: 0.20
Nodes (9): Context for the executing session, Execution notes for the orchestrating session, The plan, Typezilla Parallel Plan — Full Bugzilla Parity (pv2), Wave 2 (depends on 1 — green for wave-1 behaviors; builders need their red tests to exist), Wave 3 (depends on 2), Wave 4 (depends on 3), Wave 5 (depends on 4 and on the task-8 recon report) (+1 more)

### Community 108 - "schemas/bug.ts"
Cohesion: 0.12
Nodes (8): alias, CreateBugInput, createBugSchema, isoDate, timeInputSchema, validPayload, base, validBug

### Community 109 - "reports/page.tsx"
Cohesion: 0.27
Nodes (7): GROUP_BY_FIELDS, Report, ReportGroup, SavedSearch, TimeReport, TimeReportGroup, barWidth()

### Community 110 - "compilerOptions"
Cohesion: 0.18
Nodes (10): compilerOptions, allowJs, incremental, jsx, moduleResolution, plugins, exclude, extends (+2 more)

### Community 111 - "markdown.ts"
Cohesion: 0.13
Nodes (11): CommentBody(), codeToken(), escapeHtml(), isBlockStart(), renderBlocks(), renderCommentMarkdown(), renderInline(), renderLinks() (+3 more)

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
Cohesion: 0.18
Nodes (10): 2026-11-20 — M0 Wave 1, Corrections made during orchestrator verification, M1 execution and first gate, M2 implementation and working gate, M3 task 53 + 52 — schema slice and importer M3 (2026-11-22), Next work, Next work, pv3 execution log (+2 more)

### Community 117 - "nav/registry.ts"
Cohesion: 0.36
Nodes (6): navItems, loadNavItems(), NavItemModule, navItemsFor(), NavAudience, NavItem

### Community 118 - "M1–M8 task index (from `docs/plans/pv3-019-parallel-plan.md`)"
Cohesion: 0.20
Nodes (10): M0 — Specification and harnesses (tasks 1–7), M1–M8 task index (from `docs/plans/pv3-019-parallel-plan.md`), M1 — Security and data model (tasks 8–21), M2 — Admin configuration (tasks 22–44), M3 — Bug features (tasks 45–63), M4 — Search, lists and reports (tasks 64–82), M5 — Mail (tasks 83–94), M6 — API contracts (tasks 95–107) (+2 more)

### Community 119 - "devDependencies"
Cohesion: 0.21
Nodes (12): devDependencies, @types/bcrypt@^6.0.0, @types/nodemailer@^8.0.2, typescript@^5.9.3, vitest@^5.0.5, typescript, vitest, name (+4 more)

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

### Community 127 - "fidelity.test-int.ts"
Cohesion: 0.29
Nodes (4): SQL_PATH, statusMappings, targetRows(), targetTables()

### Community 128 - "seeAlsoUpdate.test-int.ts"
Cohesion: 0.24
Nodes (4): authHeaders(), editorFixture(), getBug(), putBug()

### Community 129 - "adminUsers.test.ts"
Cohesion: 0.25
Nodes (6): ADMIN, adminSession, db, inject(), plebSession, USER

### Community 130 - "@fastify/cookie"
Cohesion: 0.33
Nodes (4): @fastify/cookie@^11.1.3, mysql2@^3.24.6, mysql2, @fastify/cookie

### Community 131 - "FlagType"
Cohesion: 0.32
Nodes (8): FlagType, Component, Named, Bug, Fragment summary, Owning-task mapping (plan `docs/plans/pv3-019-parallel-plan.md`), Summary, Transport surface notes

### Community 135 - "migration20-parity-fields.test-int.ts"
Cohesion: 0.40
Nodes (4): migrationDirs(), MIGRATIONS_DIR, SCRATCH_DB, seedAtMigration19()

### Community 137 - "Typezilla Status"
Cohesion: 0.29
Nodes (4): Ops 015 Harness and Hygiene, Phase 5 Cost Results, Parallel Integration Suite, Per-worker Database Schemas

### Community 138 - "Custom Field EAV Storage"
Cohesion: 0.29
Nodes (5): M3 Custom Fields, Runtime Zod Schema Builder, Custom Field EAV Storage, M3 Custom Fields Implementation Brief, M3 Outcome Notes

### Community 139 - "Typezilla Parallel Plan — Full Bugzilla 5.2 Parity (pv3)"
Cohesion: 0.29
Nodes (7): M2 — Admin configuration, Wave 10 (depends on 33–39), Wave 11 (depends on 40, 41), Wave 12 (depends on 42, 43), Wave 7 (depends on 21; uses task 6), Wave 8 (depends on 22–29), Wave 9 (depends on 30–32)

### Community 141 - "Typezilla Parallel Plan — Full Bugzilla 5.2 Parity (pv3)"
Cohesion: 0.29
Nodes (7): M6 — API contracts, Wave 28 (depends on 94; extends task 2), Wave 29 (depends on 95–99), Wave 30 (depends on 100), Wave 31 (depends on 102, 103), Wave 32 (depends on 104, 105), Wave 33 (depends on 101, 106)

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

### Community 146 - "migration29-user-locale.test-int.ts"
Cohesion: 0.40
Nodes (5): dirs(), migrateAll(), MIGRATIONS_DIR, SCHEMA_FILE, SCRATCH_DB

### Community 147 - "API contract harness (Bugzilla 5.2 parity)"
Cohesion: 0.33
Nodes (5): API contract harness (Bugzilla 5.2 parity), Fixtures, Layout, Recording fixtures from the live 5.2 reference, Running the replay (offline, deterministic)

### Community 148 - "pv2-018 Task 8 — Extension / REST compatibility recon"
Cohesion: 0.12
Nodes (15): toStatus(), 1.2 `/rest/*` in `apps/server/src/routes/products.ts`, 1.3 Non-`/rest` in `apps/server/src/routes/auth.ts`, 1. Current HTTP surface (authoritative line numbers), 2.1 Error envelope — incompatible code space, 2.2 List envelope — `{data,total,limit,offset}` vs `{bugs:[...]}`, 2.3 Field naming — camelCase vs Bugzilla snake_case, 2.5 Login — `/rest/login` does not exist (+7 more)

### Community 149 - "migration31-auth-provider.test-int.ts"
Cohesion: 0.40
Nodes (5): dirs(), migrateAll(), MIGRATIONS_DIR, SCHEMA_FILE, SCRATCH_DB

### Community 152 - "schemas/flag.ts"
Cohesion: 0.43
Nodes (5): CreateFlagTypeInput, createFlagTypeSchema, FlagStatus, flagStatusSchema, setFlagSchema

### Community 153 - "src/index.ts"
Cohesion: 0.08
Nodes (21): VERSION, createAttachmentSchema, EditCommentInput, ListCommentsQuery, listCommentsQuerySchema, notificationEventSchema, MAX_PAGE_SIZE, Pagination (+13 more)

### Community 154 - "scripts"
Cohesion: 0.40
Nodes (5): scripts, dev, import, seed, test:integration

### Community 155 - "Importer fidelity harness (M0 task 3)"
Cohesion: 0.40
Nodes (4): Current state: MINIMAL DEV FIXTURE (intentionally red), Importer fidelity harness (M0 task 3), Regenerating the reference dump, Running

### Community 156 - "i18n.ts"
Cohesion: 0.13
Nodes (12): cadenceLabel(), DAY_KEYS, SavedSearch, Whine, createWhineAction(), deleteWhineAction(), fromAcceptLanguage(), resolveLocale() (+4 more)

### Community 157 - "Bugzilla 5.2 Parity Matrix — Index"
Cohesion: 0.40
Nodes (5): Assessment progress, Bugzilla 5.2 Parity Matrix — Index, Owning milestone/task explanation, Scope definitions, Status of this index

### Community 158 - "bugVisibility.test.ts"
Cohesion: 0.08
Nodes (22): M1 — Security and data model, M8 — Final checks, Wave 2 (depends on 3, 5, 7), Wave 37 (depends on 112), Wave 38 (depends on 113–116), Wave 3 (depends on 8–13), Wave 4 (depends on 14, 15), Wave 5 (depends on 17) (+14 more)

### Community 160 - "scheduler.ts"
Cohesion: 0.14
Nodes (23): Session, getPreferencesForUsers(), buildWhineMail(), BuildWhineMailInput, MAIL_ROW_CAP, WhineRow, claimTick(), MAIL_COLUMNS (+15 more)

### Community 161 - "server/tsconfig.json"
Cohesion: 0.50
Nodes (3): extends, include, ../../tsconfig.base.json

### Community 164 - "M7 Notifications Brief"
Cohesion: 0.50
Nodes (3): Bugmail Composer, Email Preferences, M7 Notifications Brief

### Community 166 - "shared/tsconfig.json"
Cohesion: 0.50
Nodes (3): extends, include, ../../tsconfig.base.json

### Community 178 - "enabled.test.ts"
Cohesion: 0.50
Nodes (3): ENV_KEYS, load(), saved

### Community 179 - "booleanChart.properties.test.ts"
Cohesion: 0.40
Nodes (4): chart, condition, field, operator

## Knowledge Gaps
- **52 isolated node(s):** `RFC-6238`, `RFC-4180`, `RFC-4180`, `RFC-4180`, `../../tsconfig.base.json` (+47 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 1370 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **28 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `prisma` connect `src/db.ts` to `seeAlsoUpdate.test-int.ts`, `createUser`, `rest.ts`, `ForbiddenError`, `ref_vitest`, `requireAuth`, `migration20-parity-fields.test-int.ts`, `ConflictError`, `ValidationError`, `run.ts`, `bugRepository.ts`, `authRepository.ts`, `repairs.ts`, `compat.ts`, `createApiKeyFor`, `importWriters.ts`, `run.ts`, `importRun.ts`, `voteSearch.test-int.ts`, `scheduler.ts`, `flagRepository.ts`, `mfaRepository.ts`, `errors.ts`, `ldap.ts`, `customFieldsParity.test-int.ts`, `mailQueueRetention.ts`, `requireAdmin`, `bugmail.ts`, `usersAdmin.ts`, `radius.ts`, `dependencyRepository.ts`, `systemParameterRepository.ts`, `mfaPersistence.test-int.ts`, `whineRoutes.test-int.ts`, `services.test-int.ts`, `mfaPolicy.test-int.ts`, `createTaxonomy`, `attachmentRepository.ts`, `bugGroupsDerivedRead.test-int.ts`, `bugExportRepository.ts`, `seeAlsoRepository.ts`, `workflowRepository.ts`, `transport.ts`, `flagTypeAdmin.test-int.ts`, `siteParams.ts`, `recoveryAfterFailures.test-int.ts`, `depTree.test-int.ts`, `fidelity.test-int.ts`?**
  _High betweenness centrality (0.073) - this node is a cross-community bridge._
- **Are the 11 inferred relationships involving `insertBug()` (e.g. with `makeBug()` and `makeBug()`) actually correct?**
  _`insertBug()` has 11 INFERRED edges - model-reasoned connections that need verification._
- **What connects `RFC-6238`, `RFC-4180`, `RFC-4180` to the rest of the system?**
  _52 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `createUser` be split into smaller, more focused modules?**
  _Cohesion score 0.04606692742285962 - nodes in this community are weakly interconnected._
- **Why does `canSeeBug()` connect `bugVisibility.test.ts` to `permissions/index.ts`, `bugRepository.ts`, `run.ts`, `M1–M8 task index (from `docs/plans/pv3-019-parallel-plan.md`)`?**
  _High betweenness centrality (0.023) - this node is a cross-community bridge._
- **Should `rest.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.05860805860805861 - nodes in this community are weakly interconnected._
- **Why does `NotFoundError` connect `ConflictError` to `createUser`, `rest.ts`, `ForbiddenError`, `attachmentTools.ts`, `src/db.ts`, `ValidationError`, `bugRepository.ts`, `authRepository.ts`, `compat.ts`, `flagRepository.ts`, `mfaRepository.ts`, `errors.ts`, `requireAdmin`, `usersAdmin.ts`, `dependencyRepository.ts`, `systemParameterRepository.ts`, `createTaxonomy`, `attachmentRepository.ts`, `bugExportRepository.ts`, `seeAlsoRepository.ts`, `flagTypeAdmin.test-int.ts`, `siteParams.ts`?**
  _High betweenness centrality (0.021) - this node is a cross-community bridge._