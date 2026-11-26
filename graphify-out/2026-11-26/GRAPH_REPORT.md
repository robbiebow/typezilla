# Graph Report - typezilla  (2026-11-26)

## Corpus Check
- 722 files · ~464,392 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 12 file(s) not represented in the graph (top: (none) 6, .example 2, .toml 1)

## Summary
- 4029 nodes · 12010 edges · 191 communities (173 shown, 18 thin omitted)
- Extraction: 97% EXTRACTED · 3% INFERRED · 0% AMBIGUOUS · INFERRED: 302 edges (avg confidence: 0.9)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `b10eac0a`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- permissions/index.ts
- flagTypeAdmin.test-int.ts
- rest.ts
- timeTrackingRepository.ts
- ref_vitest
- buglistFormats.ts
- recordActivity
- firstParam
- actions.ts
- commentRepository.ts
- adminCrud.ts
- ValidationError
- e2e/helpers.ts
- shadowDb.ts
- xml.ts
- writers/customFields.ts
- helpers/db.ts
- bugs/[id]/page.tsx
- bugRepository.ts
- ReportBuilder
- requireAuth
- ldap.ts
- 2026-11-20 — M0 Wave 1
- bugs.ts
- compat.ts
- createApiKeyFor
- importWriters.ts
- writers/customFields.ts
- run.ts
- workflow.ts
- importRun.ts
- workflow/index.ts
- ldap.ts
- mysql
- resolveRecipients
- errors.ts
- importPreflight.test-int.ts
- attachmentTools.ts
- server/package.json
- mfaRepository.ts
- mysqlReader.ts
- MysqlSourceReader
- ldapClient.ts
- massChange.ts
- attachmentTools.ts
- context.ts
- authRepository.ts
- mfa.test.ts
- writers/taxonomy.ts
- bugmail.ts
- flagRepository.ts
- lookupMap
- ref_node_fs
- radiusClient.ts
- bz52.web
- Typezilla Rebuild Plan
- src/index.ts
- dependencyGraph.ts
- transform/groups.ts
- systemParameterRepository.ts
- mfaPersistence.test-int.ts
- NotFoundError
- services.test-int.ts
- seeAlso/index.ts
- recorder.ts
- booleanChart.ts
- Bugzilla 5.2 Parameter Inventory (Reference Only)
- bugParityUpdate.test-int.ts
- mfaPolicy.test-int.ts
- createUser
- flagRepository.ts
- package.json
- shared/package.json
- requireAdmin
- serializers/xmlExport.ts
- steps
- schemas/customFields.ts
- ldapClient.test.ts
- api.ts
- permissions/index.ts
- bugmailTimeRedaction.test.ts
- Typezilla Status
- mailQueueRetention.ts
- Typezilla Parallel Plan — Full Bugzilla 5.2 Parity (pv3)
- seeAlsoUpdate.test-int.ts
- compileChart
- seeAlsoRepository.ts
- releaseCheck.ts
- workflowRepository.ts
- flagTypes.ts
- M6 Search and Bug Lists Brief
- mfaLockEnforcement.test-int.ts
- next
- pv2-018 Task 23 — Bugzilla REST v1 compatibility layer
- ref_mysql2
- Bugzilla 5.2 WebService Method Inventory (M0 task 1c)
- pv3 M4 — search, lists, reports, charts, requests, user pages
- 2026-11-20 — M0 Wave 1
- scheduler.ts
- M2 Importer Implementation Brief
- buglistPreferencesRepository.ts
- schemas/bug.ts
- usersAdmin.ts
- createTaxonomy
- transform/activity.ts
- schemas/auth.ts
- Connection
- bugsToCSV
- product.ts
- reports/page.tsx
- compilerOptions
- markdown.ts
- cadence.ts
- setSystemParameter
- buildCustomFieldsSchema.test.ts
- The plan
- properties.test.ts
- nav/registry.ts
- M1–M8 task index (from `docs/plans/pv3-019-parallel-plan.md`)
- componentRepository.ts
- search/columns.ts
- compilerOptions
- bugs/page.tsx
- bugzilla-5.2-matrix.md
- buildCustomFieldsSchema.test.ts
- Typezilla
- mail.ts
- fidelity.test-int.ts
- schemas/flag.ts
- adminUsers.test.ts
- bugGroupsDerivedRead.test-int.ts
- FlagType
- standardReportRepository.ts
- ProductGroupControlRecord
- catalogReferences.test.ts
- server.ts
- voteSearch.test-int.ts
- Typezilla Status
- Custom Field EAV Storage
- impersonation.test.ts
- voteRepository.ts
- accountRecovery.test-int.ts
- M0-M1 Implementation Plan
- install.sh
- search/report.ts
- allowBuilds
- customFieldsParity.test-int.ts
- API contract harness (Bugzilla 5.2 parity)
- errorEnvelope.ts
- M2 — Admin configuration
- bugmailVisibility.test.ts
- privateOnlyBugmail.test.ts
- M3 — Bug features
- M6 — API contracts
- scripts
- Importer fidelity harness (M0 task 3)
- whines.ts
- Bugzilla 5.2 Parity Matrix — Index
- bugVisibility.test.ts
- openapi.test-int.ts
- scheduler.ts
- server/tsconfig.json
- BugVote Model
- fieldValues.ts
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
- booleanChartCustomFields.test.ts
- envAuth.ts
- enabled.test.ts
- infra/params.ts
- migration20-parity-fields.test-int.ts
- migration22-custom-fields.test-int.ts
- bugmail.test.ts
- compose.test.ts
- M5 — Mail
- schemas/comment.ts
- pagination.ts
- M4 — Search, lists and reports
- NOTIFICATION_EVENTS
- booleanChart.properties.test.ts

## God Nodes (most connected - your core abstractions)
1. `prisma` - 206 edges
2. `createUser()` - 201 edges
3. `createTaxonomy()` - 179 edges
4. `insertBug()` - 159 edges
5. `createGroupRow()` - 132 edges
6. `ValidationError` - 127 edges
7. `NotFoundError` - 125 edges
8. `buildApp()` - 125 edges
9. `addToGroup()` - 111 edges
10. `restRoutes()` - 97 edges

## Surprising Connections (you probably didn't know these)
- `M3 task 53 + 52 — schema slice and importer M3 (2026-11-22)` --references--> `toApiBug()`  [INFERRED]
  docs/plans/pv3-019-execution.md → apps/server/src/repositories/bugRepository.ts
- `Wave 3 — bug list feeds (2026-11-25)` --references--> `listBugs()`  [INFERRED]
  docs/plans/pv3-020-m4.md → apps/server/src/repositories/bugRepository.ts
- `Recon already done (paste into task prompts where noted)` --references--> `Session`  [INFERRED]
  docs/plans/pv2-018-parallel-plan.md → apps/server/src/auth/paramAuth.ts
- `Wave 4 (depends on 3)` --references--> `LdapAuthProvider`  [INFERRED]
  docs/plans/pv2-018-parallel-plan.md → apps/server/src/auth/providers/ldap.ts
- `Remaining review follow-ups` --references--> `BugChildTable`  [INFERRED]
  docs/plans/pv3-019-execution.md → apps/server/src/sanity/queries.ts

## Import Cycles
- 2-file cycle: `apps/server/src/repositories/bugRepository.ts -> apps/server/src/repositories/timeTrackingRepository.ts -> apps/server/src/repositories/bugRepository.ts`
- 2-file cycle: `packages/shared/src/permissions/bugVisibility.ts -> packages/shared/src/permissions/index.ts -> packages/shared/src/permissions/bugVisibility.ts`
- 3-file cycle: `apps/server/src/notifications/bugmail.ts -> apps/server/src/repositories/timeTrackingRepository.ts -> apps/server/src/repositories/bugRepository.ts -> apps/server/src/notifications/bugmail.ts`
- 3-file cycle: `apps/server/src/repositories/bugRepository.ts -> apps/server/src/repositories/timeTrackingRepository.ts -> apps/server/src/repositories/savedSearchRepository.ts -> apps/server/src/repositories/bugRepository.ts`
- 3-file cycle: `apps/server/src/repositories/bugRepository.ts -> apps/server/src/repositories/timeTrackingRepository.ts -> apps/server/src/repositories/reportRepository.ts -> apps/server/src/repositories/bugRepository.ts`
- 4-file cycle: `apps/server/src/notifications/bugmail.ts -> apps/server/src/repositories/timeTrackingRepository.ts -> apps/server/src/repositories/savedSearchRepository.ts -> apps/server/src/repositories/bugRepository.ts -> apps/server/src/notifications/bugmail.ts`
- 4-file cycle: `apps/server/src/notifications/bugmail.ts -> apps/server/src/repositories/timeTrackingRepository.ts -> apps/server/src/repositories/reportRepository.ts -> apps/server/src/repositories/bugRepository.ts -> apps/server/src/notifications/bugmail.ts`
- 4-file cycle: `apps/server/src/repositories/bugRepository.ts -> apps/server/src/repositories/timeTrackingRepository.ts -> apps/server/src/repositories/reportRepository.ts -> apps/server/src/repositories/savedSearchRepository.ts -> apps/server/src/repositories/bugRepository.ts`
- 5-file cycle: `apps/server/src/notifications/bugmail.ts -> apps/server/src/repositories/timeTrackingRepository.ts -> apps/server/src/repositories/reportRepository.ts -> apps/server/src/repositories/savedSearchRepository.ts -> apps/server/src/repositories/bugRepository.ts -> apps/server/src/notifications/bugmail.ts`

## Hyperedges (group relationships)
- **Post-v1 milestone sequence M1-M5** — docs_plans_pv1_011_post_v1_brief_m1_parity_fields, docs_plans_pv1_011_post_v1_brief_m2_importer, docs_plans_pv1_011_post_v1_brief_m3_custom_fields, docs_plans_pv1_011_post_v1_brief_m4_reports_whining, docs_plans_pv1_011_post_v1_brief_m5_voting [EXTRACTED 1.00]
- **v1 rebuild milestone briefs implementing the rebuild plan** — docs_plans_v1_001_typezilla_rebuild_rebuild_plan, docs_plans_v1_002_m0_m1_brief_m0_m1_brief, docs_plans_v1_003_m2_brief_identity_sessions, docs_plans_v1_004_m3_brief_permission_engine_brief, docs_plans_v1_005_m4_brief_bug_lifecycle_brief, docs_plans_v1_006_m5_brief_attachments_flags_brief, docs_plans_v1_007_m6_brief_search_brief, docs_plans_v1_008_m7_brief_notifications_brief, docs_plans_v1_009_m8_brief_rest_hardening_brief [EXTRACTED 1.00]
- **Whining feature stack: scheduler, at-most-once sends, user-facing docs** — readme_whining, docs_plans_pv1_014_m4_brief_whine_scheduler, docs_plans_pv1_014_m4_brief_at_most_once_sends [INFERRED 0.85]

## Communities (191 total, 18 thin omitted)

### Community 0 - "permissions/index.ts"
Cohesion: 0.18
Nodes (12): M1 — Security and data model, M8 — Final checks, Wave 2 (depends on 3, 5, 7), Wave 37 (depends on 112), Wave 38 (depends on 113–116), Wave 3 (depends on 8–13), Wave 4 (depends on 14, 15), Wave 5 (depends on 17) (+4 more)

### Community 1 - "flagTypeAdmin.test-int.ts"
Cohesion: 0.19
Nodes (8): createVersion(), anyVersion(), authed(), makeGroupedType(), makeType(), editorFixture(), mass(), token()

### Community 2 - "rest.ts"
Cohesion: 0.05
Nodes (42): assertVisibilityValue(), BUG_COLUMN, createFieldValue(), deleteFieldValue(), findOrThrow(), listFieldValues(), updateFieldValue(), addCommentBody (+34 more)

### Community 3 - "timeTrackingRepository.ts"
Cohesion: 0.12
Nodes (28): clauseToCondition(), compileBugWhere(), CustomFieldView, buildReportSelect(), customGroupValue(), CustomValueRow, Report, REPORT_ROW_CAP (+20 more)

### Community 4 - "ref_vitest"
Cohesion: 0.06
Nodes (34): buildApp(), firstHeader(), loggerConfig(), normalize(), resolveClientIp(), createSessionFor(), loginAs(), attachmentFixture() (+26 more)

### Community 5 - "buglistFormats.ts"
Cohesion: 0.08
Nodes (33): baseUrlFor(), buglistFormatRoutes(), contentType(), Format, formatQuery, FORMATS, parseChart(), REQUIRED_COLUMNS (+25 more)

### Community 6 - "recordActivity"
Cohesion: 0.12
Nodes (20): @typezilla/shared@workspace:*, devDependencies, mysql2@^3.24.6, @playwright/test@^1.64.1, @types/node@^26.6.5, @types/react@^19.3.0, @types/react-dom@^19.3.0, typescript@^5.9.3 (+12 more)

### Community 7 - "firstParam"
Cohesion: 0.09
Nodes (50): ActivatePage(), Classification, ClassificationsPage(), CustomFieldsPage(), Named, FlagTypesPage(), Keyword, KeywordsPage() (+42 more)

### Community 8 - "actions.ts"
Cohesion: 0.10
Nodes (60): ProfilePage(), addCcAction(), addCommentAction(), addDependencyAction(), addSeeAlsoAction(), adminCrud(), adoptSessionCookie(), controlField() (+52 more)

### Community 9 - "commentRepository.ts"
Cohesion: 0.05
Nodes (58): adapter, CORE_GROUPS, ensureCoreGroups(), primary, prisma, runSeed(), claimable(), clearSentMails() (+50 more)

### Community 10 - "adminCrud.ts"
Cohesion: 0.13
Nodes (32): createClassification(), deleteClassification(), listClassifications(), updateClassification(), assertComponent(), assertProduct(), componentInclude, ComponentInput (+24 more)

### Community 11 - "ValidationError"
Cohesion: 0.06
Nodes (52): ConflictError, ValidationError, assertAttachmentSize(), addCustomFieldOption(), afterValue(), assertField(), assertProductsExist(), assertVisibilityControl() (+44 more)

### Community 12 - "e2e/helpers.ts"
Cohesion: 0.10
Nodes (11): ADMIN, API, loginAs(), PASSWORD, USER, bugIds, createdBugs, bugIds (+3 more)

### Community 13 - "shadowDb.ts"
Cohesion: 0.20
Nodes (10): getDatabaseUrl(), registerInfraEffects(), clients, closeShadowClients(), runWithShadow(), SHADOW_MODELS, shadowClientFor(), ShadowConfig (+2 more)

### Community 14 - "xml.ts"
Cohesion: 0.09
Nodes (35): ATTACHMENT_CONTAINERS, ATTACHMENT_SCALARS, AttachmentRow, BUG_CONTAINERS, BUG_SCALARS, BugRow, buildTree(), CcRow (+27 more)

### Community 15 - "writers/customFields.ts"
Cohesion: 0.05
Nodes (39): CliDeps, defaultSource(), errorText(), issueLines(), Out, printReport(), runCli(), Source (+31 more)

### Community 16 - "helpers/db.ts"
Cohesion: 0.09
Nodes (28): mysql-memory-server@^1.17.0, bootStandalone(), bootWorkerDb(), defaultDeps, MySQLDB, schemaNameForWorker(), schemaNameFromUrl(), scratchDbName() (+20 more)

### Community 17 - "bugs/[id]/page.tsx"
Cohesion: 0.06
Nodes (43): CustomFieldInputs(), Comment(), CommentBody(), CommentData, EDITABLE_RESOLUTIONS, EditBug, EditForm(), EditProductOption (+35 more)

### Community 18 - "bugRepository.ts"
Cohesion: 0.04
Nodes (100): InvalidReferenceError, MidairCollisionError, WorkflowError, runBugAfterUpdateHooks(), runMailBeforeSendHooks(), errorEnvelope(), HttpError, registerErrorEnvelope() (+92 more)

### Community 19 - "ReportBuilder"
Cohesion: 0.06
Nodes (24): EntityCounts, ImportReport, ImportWarning, ReportBuilder, loadParamsWriter(), loadValuesTransform(), loadValuesWriter(), statusRows (+16 more)

### Community 20 - "requireAuth"
Cohesion: 0.08
Nodes (38): fastify, FastifyRequest, requireAuth(), canonicalDefault(), getSystemParameterValue(), listSystemParameters(), listUsersForPicker(), HIDDEN (+30 more)

### Community 21 - "ldap.ts"
Cohesion: 0.11
Nodes (18): AuthProvider, fastify, FastifyInstance, getAuthProvider(), ldapEnvConfig(), parseRoleMap(), LDAP_PARAMS, RADIUS_PARAMS (+10 more)

### Community 22 - "2026-11-20 — M0 Wave 1"
Cohesion: 0.14
Nodes (21): ascending(), bugIdsWhere(), runSanityChecks(), SanityProblem, BUG_CHILD_TABLES, BugChildTable, BugIdColumn, deleteOrphanedRows() (+13 more)

### Community 23 - "bugs.ts"
Cohesion: 0.11
Nodes (22): ActivityRow, BugRow, attachIdFromExtraData(), CommentRow, CommentTagRow, mapComment(), mapCommentWorkTime(), foldEmail() (+14 more)

### Community 24 - "compat.ts"
Cohesion: 0.07
Nodes (65): currentRequestId(), FIELD_NAMES, getAttachment(), listAttachments(), markObsolete(), setObsolete(), unmarkObsolete(), UpdateAttachmentPatch (+57 more)

### Community 25 - "createApiKeyFor"
Cohesion: 0.04
Nodes (29): FIXTURES_DIR, SeedContext, SEEDS, seedUser(), createApiKeyFor(), authed(), defaultPreferences, apiHeaders() (+21 more)

### Community 26 - "importWriters.ts"
Cohesion: 0.13
Nodes (28): bugBatch(), Ctx, fetchFixtureBlob(), FIXTURE_BLOBS, importAttachments(), importBugs(), importTaxonomy(), importThroughBugs() (+20 more)

### Community 27 - "writers/customFields.ts"
Cohesion: 0.09
Nodes (26): CustomFieldType, inferType(), isBoolean(), isDate(), mapFieldType(), MappedFieldType, MergedOption, mergeOptions() (+18 more)

### Community 28 - "run.ts"
Cohesion: 0.12
Nodes (27): PreflightError, DRY_RUN_TABLES, ImportStageError, runImport(), mapCommentTags(), mapFlagTarget(), mapGroupInheritance(), planParameters() (+19 more)

### Community 29 - "workflow.ts"
Cohesion: 0.09
Nodes (16): BugLookups, mapBug(), mapBugTime(), MappedSeeAlso, SeeAlsoRow, Ctx, KNOWN_RESOLUTIONS, KNOWN_STATUSES (+8 more)

### Community 30 - "importRun.ts"
Cohesion: 0.14
Nodes (6): fixtureSql(), runFixtureImport(), Fixture, Fixture, Fixture, importedFixture()

### Community 31 - "workflow/index.ts"
Cohesion: 0.10
Nodes (19): Corrections made during orchestrator verification, Delegation outcomes, M0 — Specification and harnesses, Wave 1 (parallel), BugStatus, isReopen(), REOPEN_TARGETS, Resolution (+11 more)

### Community 32 - "ldap.ts"
Cohesion: 0.16
Nodes (14): filterAttributes(), LdapFilter, matchesFilter(), parseLdapFilter(), parseOne(), unescapeValue(), values(), attribute() (+6 more)

### Community 33 - "mysql"
Cohesion: 0.05
Nodes (37): context, dockerfile, mailpit, mysql, DATABASE_URL, HOST, MYSQL_DATABASE, MYSQL_PASSWORD (+29 more)

### Community 34 - "resolveRecipients"
Cohesion: 0.24
Nodes (7): BugForRecipients, resolveRecipients(), bug, base, base, Wave 1 (parallel — all red tests + recon; no two tasks touch the same file), Wave 2 (depends on 1 — green for wave-1 behaviors; builders need their red tests to exist)

### Community 35 - "errors.ts"
Cohesion: 0.15
Nodes (14): WatchError, listAllBugs(), addWatch(), getWatchers(), getWatching(), removeWatch(), buglistLongFormatRoutes(), longFormatQuery (+6 more)

### Community 36 - "importPreflight.test-int.ts"
Cohesion: 0.09
Nodes (29): failingSource(), fakeSource(), FakeSourceOptions, fullColumns(), Row, SchemaColumn, FROZEN, importOptions() (+21 more)

### Community 37 - "attachmentTools.ts"
Cohesion: 0.09
Nodes (25): byteLength(), diffPostImages(), displayPath(), escapeHtml(), fileKey(), FileState, hunkHeader(), InterdiffOptions (+17 more)

### Community 38 - "server/package.json"
Cohesion: 0.08
Nodes (33): dependencies, bcrypt@^6.0.0, fastify@^5.12.7, @fastify/cookie@^11.1.3, @fastify/multipart@^10.1.5, @fastify/rate-limit@^11.2.1, @fastify/swagger@^9.9.2, @fastify/swagger-ui@^6.1.2 (+25 more)

### Community 39 - "mfaRepository.ts"
Cohesion: 0.19
Nodes (25): otpauthUrl(), UnauthorizedError, activateMfa(), activelyLocked(), challengeUser(), createMfaChallenge(), createSession(), generateRecoveryCodes() (+17 more)

### Community 40 - "mysqlReader.ts"
Cohesion: 0.26
Nodes (14): CodedHttpError, resolveUser(), getSystemParameterValuesFresh(), buildAppBaseRedirect(), isAttachmentBaseHost(), attachmentMeta(), attachmentToolsRoutes(), authorizeContentViewer() (+6 more)

### Community 41 - "MysqlSourceReader"
Cohesion: 0.21
Nodes (5): isCfName(), MysqlSourceReader, q(), SchemaInfo, readSource()

### Community 42 - "ldapClient.ts"
Cohesion: 0.15
Nodes (23): bind(), boundConnections, cacheKey(), encodeLength(), enumerated(), integer(), ldapMessage(), octetString() (+15 more)

### Community 43 - "massChange.ts"
Cohesion: 0.16
Nodes (22): assertTokenSecretConfigured(), canonicalIds(), decode(), encode(), expiresAt(), issueMassToken(), issueUpdateToken(), resolveTokenSecret() (+14 more)

### Community 44 - "attachmentTools.ts"
Cohesion: 0.22
Nodes (11): AttachmentBaseConfig, AttachmentBaseRequest, buildAttachmentBaseRedirect(), DEFAULT_PORTS, sameHost(), splitHost(), stripTrailingSlash(), validAttachmentBase() (+3 more)

### Community 45 - "context.ts"
Cohesion: 0.10
Nodes (24): AttachmentRow, mapAttachment(), Condition, convertSavedSearch(), FIELDS, IGNORED, NamedQueryRow, AttachmentInput (+16 more)

### Community 46 - "authRepository.ts"
Cohesion: 0.11
Nodes (44): applyRegistrationPolicy(), Complexity, COMPLEXITY_RULES, configuredComplexity(), loginPasswordNeedsChange(), parseRegexpParam(), sessionCookieSettings(), ldapOverrides() (+36 more)

### Community 47 - "mfa.test.ts"
Cohesion: 0.22
Nodes (12): base32Decode(), base32Encode(), generateTotpSecret(), totpAt(), RFC-6238, verifyTotp(), verifyTotpStep(), base32Decode() (+4 more)

### Community 48 - "writers/taxonomy.ts"
Cohesion: 0.20
Nodes (11): mapControlValue(), diffVisibility(), GroupControlRow, mapGroupControl(), ClassificationRow, mapClassification(), Named, TaxonomyInput (+3 more)

### Community 49 - "bugmail.ts"
Cohesion: 0.10
Nodes (17): bugAfterUpdate, BugAfterUpdateContext, bugBeforeUpdate, BugBeforeUpdateContext, HookHandler, hooks, HookUnregister, HookVetoError (+9 more)

### Community 50 - "flagRepository.ts"
Cohesion: 0.13
Nodes (16): ActorContext, currentActor(), runWithActor(), storage, ActivityChange, activityEntry(), activityValue(), assertApplies() (+8 more)

### Community 51 - "lookupMap"
Cohesion: 0.22
Nodes (12): FlagRow, FlagTargetRow, FlagTypeRow, mapFlag(), mapFlagType(), FlagsInput, FlagTargetsInput, writeFlags() (+4 more)

### Community 52 - "ref_node_fs"
Cohesion: 0.05
Nodes (27): FeatureRouteModule, featureRoutes(), loadFeatureRouteModules(), dirs(), migrateAll(), MIGRATIONS_DIR, SCHEMA_FILE, SCRATCH_DB (+19 more)

### Community 53 - "radiusClient.ts"
Cohesion: 0.16
Nodes (15): INVALID_CREDENTIALS, isLocalAccount(), signInDirectoryAccount(), authenticateRadius(), loginInput, RadiusConfig, attribute(), hidePassword() (+7 more)

### Community 54 - "bz52.web"
Cohesion: 0.09
Nodes (22): context, dockerfile, build, environment, image, tmpfs, volumes, build (+14 more)

### Community 55 - "Typezilla Rebuild Plan"
Cohesion: 0.09
Nodes (18): Permission Engine Design, Typezilla Rebuild Plan, Monorepo Layout, Test Strategy, Bug Workflow State Machine, M2 Identity and Sessions Brief, Permission Property Invariants, M3 Permission Engine Brief (+10 more)

### Community 56 - "src/index.ts"
Cohesion: 0.13
Nodes (15): fromAcceptLanguage(), resolveLocale(), Catalog, catalog, en, Locale, localeSchema, SUPPORTED_LOCALES (+7 more)

### Community 57 - "dependencyGraph.ts"
Cohesion: 0.10
Nodes (31): addDependency(), buildDirectionTree(), deepestLevel(), DependencyTree, DependencyTreeNode, DependencyTreeOptions, expandNode(), getDependencies() (+23 more)

### Community 58 - "transform/groups.ts"
Cohesion: 0.19
Nodes (13): CONTROL_VALUES, flattenGroups(), GroupGroupRow, GroupRow, mapGroup(), mapGroupName(), UserGroupRow, mapUser() (+5 more)

### Community 59 - "systemParameterRepository.ts"
Cohesion: 0.13
Nodes (15): writeParameters(), invalidateParameterCache(), loadParamsTransform(), PARAM_NAMES, PARAM_PANELS, PARAM_REGISTRY, PARAMS, ParamSpec (+7 more)

### Community 60 - "mfaPersistence.test-int.ts"
Cohesion: 0.05
Nodes (48): TestUser, base32Decode(), codeFor(), enrollAndActivate(), passwordLoginForMfa(), post(), STEP, T0 (+40 more)

### Community 61 - "NotFoundError"
Cohesion: 0.12
Nodes (34): ForbiddenError, NotFoundError, assertAttachmentVisible(), authorizeAttachmentEdit(), deleteAttachment(), isAdminMember(), updateAttachment(), listBugs() (+26 more)

### Community 62 - "services.test-int.ts"
Cohesion: 0.11
Nodes (5): resolveWorkerId(), ENV_VARS, PARAMS, radiusAccept(), startRadiusServer()

### Community 63 - "seeAlso/index.ts"
Cohesion: 0.22
Nodes (12): classifyTracker(), invalid(), isSeeAlsoUrl(), NormalizedSeeAlsoUrl, normalizeSeeAlsoUrl(), positiveInt(), seeAlsoMutationBodySchema, seeAlsoReplacementSchema (+4 more)

### Community 64 - "recorder.ts"
Cohesion: 0.17
Nodes (14): ContractCase, ContractFixture, loadFixtures(), normalizeVolatile(), typezillaPath(), VOLATILE, VOLATILE_KEYS, ADMIN (+6 more)

### Community 65 - "booleanChart.ts"
Cohesion: 0.18
Nodes (14): BooleanChartGroup, BugWhere, compileCondition(), compileCustomCondition(), conditionSchema, customEqualsLeaf(), customRangeLeaf(), Operator (+6 more)

### Community 66 - "Bugzilla 5.2 Parameter Inventory (Reference Only)"
Cohesion: 0.11
Nodes (19): Bugzilla 5.2 Parameter Inventory (Reference Only), Counts, Panel: Admin (`Bugzilla/Config/Admin.pm`, sortkey 200) — 4 parameters, Panel: Advanced (`Bugzilla/Config/Advanced.pm`, sortkey 1700) — 4 parameters, Panel: Attachment (`Bugzilla/Config/Attachment.pm`, sortkey 400) — 5 parameters, Panel: Auth (`Bugzilla/Config/Auth.pm`, sortkey 300) — 14 parameters, Panel: BugChange (`Bugzilla/Config/BugChange.pm`, sortkey 500) — 7 parameters, Panel: BugFields (`Bugzilla/Config/BugFields.pm`, sortkey 600) — 10 parameters (+11 more)

### Community 67 - "bugParityUpdate.test-int.ts"
Cohesion: 0.21
Nodes (12): GROUP_KEYS, groupKey(), isRequestGroup(), isRequestStatus(), listRequests(), RequestGroup, RequestQueue, RequestQueueQuery (+4 more)

### Community 68 - "mfaPolicy.test-int.ts"
Cohesion: 0.23
Nodes (11): base32Decode(), codeFor(), createAdmin(), enrollAndActivate(), post(), put(), requireMfa(), STEP (+3 more)

### Community 69 - "createUser"
Cohesion: 0.04
Nodes (76): createAttachment(), setSystemParameter(), addToGroup(), createGroupRow(), createUser(), setControl(), Taxonomy, authed() (+68 more)

### Community 70 - "flagRepository.ts"
Cohesion: 0.22
Nodes (9): AttachmentPage(), SiblingPatch, ToolAttachment, ToolsResponse, BugRow, RunSavedSearchPage(), numericIdOrNotFound(), CsvExportQuery (+1 more)

### Community 71 - "package.json"
Cohesion: 0.12
Nodes (17): devDependencies, typescript@^5.9.3, vitest@^5.0.5, typescript, vitest, name, packageManager, private (+9 more)

### Community 72 - "shared/package.json"
Cohesion: 0.19
Nodes (13): dependencies, zod@^4.6.7, devDependencies, fast-check@^4.10.2, @types/node@^26.6.6, typescript@^5.9.3, @types/node, typescript (+5 more)

### Community 73 - "requireAdmin"
Cohesion: 0.16
Nodes (21): addMember(), assertNoInheritanceCycle(), createGroup(), grantMembership(), removeMember(), requireBless(), setGroupMfaRequirement(), setGroupVisibility() (+13 more)

### Community 74 - "serializers/xmlExport.ts"
Cohesion: 0.24
Nodes (9): xmlExportRoutes(), el(), escapeXml(), serializeBugExport(), XmlExportActivity, XmlExportAttachment, XmlExportBug, XmlExportComment (+1 more)

### Community 75 - "steps"
Cohesion: 0.09
Nodes (28): runs-on, steps, jobs, e2e, security, test, name, on (+20 more)

### Community 76 - "schemas/customFields.ts"
Cohesion: 0.13
Nodes (15): CUSTOM_FIELD_TYPES, CustomFieldInput, customFieldInputSchema, customFieldNameSchema, CustomFieldOptionInput, customFieldOptionInputSchema, CustomFieldType, customFieldTypeSchema (+7 more)

### Community 77 - "ldapClient.test.ts"
Cohesion: 0.33
Nodes (12): encodeLength(), enumerated(), ldapMessage(), ldapResult(), octetString(), parseChildren(), parseTlv(), SearchEvent (+4 more)

### Community 78 - "api.ts"
Cohesion: 0.15
Nodes (15): GET(), GET(), FORMATS, GET(), ImpersonationBanner(), metadata, RootLayout(), POST() (+7 more)

### Community 79 - "permissions/index.ts"
Cohesion: 0.17
Nodes (11): canConfirmBug(), canEnterBug(), ControlFlag, Controls, GroupIds, hasFlag(), Flag, control (+3 more)

### Community 81 - "Typezilla Status"
Cohesion: 0.17
Nodes (11): M1 Parity Fields and Audit Completeness, M2 Bugzilla 5 Importer, M4 Reports and Whining, M5 Voting, Post-v1 Implementation Plan, M4 Outcome Notes, M4 Reports and Whining Brief, M5 Review Follow-ups (+3 more)

### Community 82 - "mailQueueRetention.ts"
Cohesion: 0.13
Nodes (17): cutoffFor(), parseRetentionDays(), pruneMailQueue(), pruneWhineNagState(), retentionEnabled(), runRetention(), startRetentionScheduler(), MAIL (+9 more)

### Community 83 - "Typezilla Parallel Plan — Full Bugzilla 5.2 Parity (pv3)"
Cohesion: 0.12
Nodes (15): M2 — Admin configuration, M7 — Importer and XML completeness, Risks and mitigations, Rules for every subagent prompt, Scope and acceptance criteria, Typezilla Parallel Plan — Full Bugzilla 5.2 Parity (pv3), Wave 10 (depends on 33–39), Wave 11 (depends on 40, 41) (+7 more)

### Community 84 - "seeAlsoUpdate.test-int.ts"
Cohesion: 0.24
Nodes (4): authHeaders(), editorFixture(), getBug(), putBug()

### Community 85 - "compileChart"
Cohesion: 0.23
Nodes (8): booleanChartSchema, CHART_FIELDS, compileChart(), one(), single(), one(), single(), TIME_FIELDS

### Community 86 - "seeAlsoRepository.ts"
Cohesion: 0.16
Nodes (30): recordActivity(), paramFlag(), paramInt(), applySearchDefaults(), DEFAULT_QUERY_FIELDS, parseDefaultQuery(), addSeeAlsoUrl(), applyCreateSeeAlso() (+22 more)

### Community 87 - "releaseCheck.ts"
Cohesion: 0.29
Nodes (9): CacheConfig, cacheGet(), cacheKey(), cacheSet(), exchange(), pickServer(), fetchText(), lastAttempt (+1 more)

### Community 88 - "workflowRepository.ts"
Cohesion: 0.16
Nodes (16): assertNoStrandedBugs(), getWorkflowDefinition(), pairKey(), saveWorkflowDefinition(), WorkflowDb, DEFAULT_WORKFLOW, ParsedWorkflowDefinition, statusDefSchema (+8 more)

### Community 89 - "flagTypes.ts"
Cohesion: 0.27
Nodes (11): addFlagExclusion(), addFlagInclusion(), addTarget(), removeFlagExclusion(), removeFlagInclusion(), removeTarget(), updateFlagType(), flagTypeFeatureRoutes() (+3 more)

### Community 90 - "M6 Search and Bug Lists Brief"
Cohesion: 0.15
Nodes (9): Whine Scheduler, Boolean Chart Query Builder, CSV Export Function, Quicksearch Parser, Saved Searches, M6 Search and Bug Lists Brief, CSV Export, Grouped-Count Reports (+1 more)

### Community 91 - "mfaLockEnforcement.test-int.ts"
Cohesion: 0.26
Nodes (10): base32Decode(), codeFor(), enrollAndActivate(), lockOutViaWrongTotp(), passwordLoginForMfa(), post(), STEP, T0 (+2 more)

### Community 92 - "next"
Cohesion: 0.07
Nodes (19): config, dependencies, next@^16.4.6, react@^19.3.1, react-dom@^19.3.1, BugTreePage(), DependencyTree, TreeBranch() (+11 more)

### Community 93 - "pv2-018 Task 23 — Bugzilla REST v1 compatibility layer"
Cohesion: 0.21
Nodes (12): DISPLAY_PARAMS, escapeHtml(), fastify, FastifyRequest, isAdmin(), maskEmails(), pathOf(), PUBLIC_PREFIXES (+4 more)

### Community 94 - "ref_mysql2"
Cohesion: 0.08
Nodes (28): FIXTURE_DIR, fixtureDbName(), loadBugzillaFixture(), startMysqlOnceForWorker(), BRIEF_TABLES, Fixture, load(), schemaExists() (+20 more)

### Community 95 - "Bugzilla 5.2 WebService Method Inventory (M0 task 1c)"
Cohesion: 0.15
Nodes (13): Bugzilla 5.2 WebService Method Inventory (M0 task 1c), Bugzilla::WebService::Bug, Bugzilla::WebService::BugUserLastVisit, Bugzilla::WebService::Bugzilla, Bugzilla::WebService::Classification, Bugzilla::WebService::Component, Bugzilla::WebService::FlagType, Bugzilla::WebService::Group (+5 more)

### Community 96 - "pv3 M4 — search, lists, reports, charts, requests, user pages"
Cohesion: 0.22
Nodes (8): Checklist, Progress log, pv3 M4 — search, lists, reports, charts, requests, user pages, Scope and reference, Slice order, Wave 1 — request queue (2026-11-25), Wave 2 — most-frequently-reported (2026-11-25), Wave 3 — bug list feeds (2026-11-25)

### Community 97 - "2026-11-20 — M0 Wave 1"
Cohesion: 0.17
Nodes (11): 2026-11-20 — M0 Wave 1, M1 execution and first gate, M2 implementation and working gate, M3 hardening wave and milestone gate (2026-11-25), M3 task 53 + 52 — schema slice and importer M3 (2026-11-22), Next work, Next work, pv3 execution log (+3 more)

### Community 99 - "M2 Importer Implementation Brief"
Cohesion: 0.18
Nodes (9): Bugzilla 5 Test Fixture, Golden Import Snapshot, ImportMap Id Mapping, Import Report, M2 Importer Implementation Brief, M2 Outcome Notes, Import Preflight Checks, Source Charset Modes (+1 more)

### Community 100 - "buglistPreferencesRepository.ts"
Cohesion: 0.23
Nodes (11): BuglistPreferences, BuglistPreferencesPatch, BuglistSortKey, decodeColumns(), decodeSort(), getBuglistPreferences(), updateBuglistPreferences(), buglistPreferencesRoutes() (+3 more)

### Community 101 - "schemas/bug.ts"
Cohesion: 0.12
Nodes (8): alias, CreateBugInput, createBugSchema, isoDate, timeInputSchema, validPayload, base, validBug

### Community 102 - "usersAdmin.ts"
Cohesion: 0.16
Nodes (20): deleteBug(), getSetting(), getSettingValue(), listSettings(), SELECT, setSettingDefault(), deleteUser(), present() (+12 more)

### Community 103 - "createTaxonomy"
Cohesion: 0.04
Nodes (54): createComponent(), createProduct(), createTaxonomy(), insertBug(), makeBugs(), setup(), authorOwnsAttachment(), editorAuthoredAttachmentOnOthersBug() (+46 more)

### Community 104 - "transform/activity.ts"
Cohesion: 0.11
Nodes (12): ACTIVITY_FIELD_NAMES, ActivityLookups, EMAIL_FIELDS, mapActivity(), fields, lookups, row, users (+4 more)

### Community 105 - "schemas/auth.ts"
Cohesion: 0.17
Nodes (13): activateSchema, createApiKeySchema, emailChangeSchema, forgotPasswordSchema, LoginInput, loginSchema, passwordPolicy(), RegisterInput (+5 more)

### Community 107 - "bugsToCSV"
Cohesion: 0.17
Nodes (12): exports, ./i18n, ./import/xml, ./params, ./patch, ./permissions, ./permissions/bugVisibility, ./search (+4 more)

### Community 108 - "product.ts"
Cohesion: 0.12
Nodes (14): VERSION, createAttachmentSchema, createProductSchema, GROUP_CONTROLS, groupControlSchema, productGroupControlSchema, votePolicySchema, BugVoteCount (+6 more)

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

### Community 113 - "setSystemParameter"
Cohesion: 0.36
Nodes (7): configureDot(), link(), makeBugs(), makeFakeDot(), restrictedDependencyFixture(), threeLevelChain(), twoDeepChain()

### Community 114 - "buildCustomFieldsSchema.test.ts"
Cohesion: 0.23
Nodes (6): bugsToCSV(), cell(), RFC-4180, cell, RFC-4180, RFC-4180

### Community 115 - "The plan"
Cohesion: 0.22
Nodes (8): Context for the executing session, Execution notes for the orchestrating session, The plan, Typezilla Parallel Plan — Full Bugzilla Parity (pv2), Wave 3 (depends on 2), Wave 4 (depends on 3), Wave 5 (depends on 4 and on the task-8 recon report), Wave 6 (depends on all)

### Community 116 - "properties.test.ts"
Cohesion: 0.29
Nodes (6): 1. Auth (Bugzilla credential forms), 2. login / logout / valid_login, 3. Bug routes and response shapes, 4. cc / votes adapters, product / user / field, 5. Intentional deviations (documented, not chased), pv2-018 Task 23 — Bugzilla REST v1 compatibility layer

### Community 117 - "nav/registry.ts"
Cohesion: 0.36
Nodes (6): navItems, loadNavItems(), NavItemModule, navItemsFor(), NavAudience, NavItem

### Community 118 - "M1–M8 task index (from `docs/plans/pv3-019-parallel-plan.md`)"
Cohesion: 0.20
Nodes (10): M0 — Specification and harnesses (tasks 1–7), M1–M8 task index (from `docs/plans/pv3-019-parallel-plan.md`), M1 — Security and data model (tasks 8–21), M2 — Admin configuration (tasks 22–44), M3 — Bug features (tasks 45–63), M4 — Search, lists and reports (tasks 64–82), M5 — Mail (tasks 83–94), M6 — API contracts (tasks 95–107) (+2 more)

### Community 119 - "componentRepository.ts"
Cohesion: 0.22
Nodes (9): devDependencies, @types/bcrypt@^6.0.0, @types/nodemailer@^8.0.2, typescript@^5.9.3, vitest@^5.0.5, typescript, vitest, @types/bcrypt (+1 more)

### Community 120 - "search/columns.ts"
Cohesion: 0.32
Nodes (5): COLUMNS, DEFAULT_COLUMNS, SORTABLE_COLUMNS, sortColumnsQuerySchema, sortDirectionsQuerySchema

### Community 121 - "compilerOptions"
Cohesion: 0.20
Nodes (9): compilerOptions, esModuleInterop, forceConsistentCasingInFileNames, module, moduleResolution, noEmit, skipLibCheck, strict (+1 more)

### Community 122 - "bugs/page.tsx"
Cohesion: 0.16
Nodes (13): BugRow, MassChangeTable(), PRIORITIES, BugListPage(), BuglistPreferences, columnsParam(), resolveColumns(), resolveSort() (+5 more)

### Community 123 - "bugzilla-5.2-matrix.md"
Cohesion: 0.22
Nodes (4): Bugzilla 5.2 Reference Inventory — CGI Scripts, email_in.pl, and User Settings, Root CGI scripts and email_in.pl, Row counts, User setting definitions

### Community 124 - "buildCustomFieldsSchema.test.ts"
Cohesion: 0.20
Nodes (10): buildCustomFieldsSchema(), isClear(), all, create(), due, flag, tags, team (+2 more)

### Community 125 - "Typezilla"
Cohesion: 0.22
Nodes (3): Bugzilla 5 Importer, Custom Fields, Typezilla

### Community 126 - "mail.ts"
Cohesion: 0.25
Nodes (5): BuildWhineMailInput, MAIL_ROW_CAP, WhineRow, base, load()

### Community 127 - "fidelity.test-int.ts"
Cohesion: 0.29
Nodes (4): SQL_PATH, statusMappings, targetRows(), targetTables()

### Community 128 - "schemas/flag.ts"
Cohesion: 0.43
Nodes (5): CreateFlagTypeInput, createFlagTypeSchema, FlagStatus, flagStatusSchema, setFlagSchema

### Community 129 - "adminUsers.test.ts"
Cohesion: 0.25
Nodes (6): ADMIN, adminSession, db, inject(), plebSession, USER

### Community 130 - "bugGroupsDerivedRead.test-int.ts"
Cohesion: 0.06
Nodes (22): createSavedSearch(), assignBugToGroup(), createBugGroupRow(), restrictedPairFixture(), seedDueWhineOn(), authed(), cleanupProductIds, authed() (+14 more)

### Community 131 - "FlagType"
Cohesion: 0.32
Nodes (8): FlagType, Component, Named, Bug, Fragment summary, Owning-task mapping (plan `docs/plans/pv3-019-parallel-plan.md`), Summary, Transport surface notes

### Community 132 - "standardReportRepository.ts"
Cohesion: 0.19
Nodes (12): DuplicateReport, duplicateReport(), DuplicateReportQuery, DuplicateRow, DuplicateSort, EXCEPT_RESOLUTIONS, FULLY_EXCLUDED_STATUSES, PARTLY_EXCLUDED_STATUSES (+4 more)

### Community 133 - "ProductGroupControlRecord"
Cohesion: 0.28
Nodes (5): ProductGroupControlRecord, BugVisibilityContext, Ctx, ctx(), reporterAndCc()

### Community 134 - "catalogReferences.test.ts"
Cohesion: 0.27
Nodes (7): FeatureCatalog, loadFeatureCatalogs(), mergeFeatureCatalogs(), here, referencedKeys(), SRC_ROOTS, tsFiles()

### Community 135 - "server.ts"
Cohesion: 0.09
Nodes (18): SEED_PASSWORD, StartOptions, startServer(), startMysqlOnce(), Running, flushMailQueue, Running, startRetentionScheduler (+10 more)

### Community 136 - "voteSearch.test-int.ts"
Cohesion: 0.36
Nodes (5): authed(), marker(), setup(), setVotes(), votesSum()

### Community 137 - "Typezilla Status"
Cohesion: 0.29
Nodes (4): Ops 015 Harness and Hygiene, Phase 5 Cost Results, Parallel Integration Suite, Per-worker Database Schemas

### Community 138 - "Custom Field EAV Storage"
Cohesion: 0.29
Nodes (5): M3 Custom Fields, Runtime Zod Schema Builder, Custom Field EAV Storage, M3 Custom Fields Implementation Brief, M3 Outcome Notes

### Community 139 - "impersonation.test.ts"
Cohesion: 0.25
Nodes (6): ADMIN, adminSession, db, impersonationSession, inject(), TARGET

### Community 140 - "voteRepository.ts"
Cohesion: 0.18
Nodes (13): castVote(), CastVoteResult, mapTxError(), removeVote(), VoteState, expectTotalsInSync(), reloadBug(), votesSum() (+5 more)

### Community 141 - "accountRecovery.test-int.ts"
Cohesion: 0.36
Nodes (7): changeEmail(), failLogins(), login(), loginAsAdmin(), mailTo(), post(), T0

### Community 142 - "M0-M1 Implementation Plan"
Cohesion: 0.29
Nodes (5): M0-M1 Implementation Brief, mysql-memory-server Integration Testing, BugActivity Audit Rows, M0-M1 Implementation Plan, truncateAll Per-test Reset

### Community 143 - "install.sh"
Cohesion: 0.52
Nodes (6): die(), info(), prompt(), install.sh script, success(), warn()

### Community 144 - "search/report.ts"
Cohesion: 0.32
Nodes (5): FieldDef, GROUP_BY_FIELDS, GROUPABLE_CUSTOM_TYPES, ReportGroup, defs

### Community 145 - "allowBuilds"
Cohesion: 0.29
Nodes (6): allowBuilds, bcrypt, esbuild, prisma, @prisma/engines, packages

### Community 146 - "customFieldsParity.test-int.ts"
Cohesion: 0.38
Nodes (4): adminPost(), authed(), LARGE, mkController()

### Community 147 - "API contract harness (Bugzilla 5.2 parity)"
Cohesion: 0.33
Nodes (5): API contract harness (Bugzilla 5.2 parity), Fixtures, Layout, Recording fixtures from the live 5.2 reference, Running the replay (offline, deterministic)

### Community 148 - "errorEnvelope.ts"
Cohesion: 0.40
Nodes (5): 2.2 List envelope — `{data,total,limit,offset}` vs `{bugs:[...]}`, 2.3 Field naming — camelCase vs Bugzilla snake_case, 2.4 Auth — `ApiKey` header vs Bugzilla token/key params, 2.5 Login — `/rest/login` does not exist, 2. Cross-cutting shape deltas (the expensive ones)

### Community 149 - "M2 — Admin configuration"
Cohesion: 0.40
Nodes (5): dirs(), migrateAll(), MIGRATIONS_DIR, SCHEMA_FILE, SCRATCH_DB

### Community 152 - "M3 — Bug features"
Cohesion: 0.29
Nodes (7): M3 — Bug features, Wave 13 (depends on 44), Wave 14 (depends on 45–52), Wave 15 (depends on 53), Wave 16 (depends on 56–59), Wave 17 (depends on 60), Wave 18 (depends on 54–62)

### Community 153 - "M6 — API contracts"
Cohesion: 0.29
Nodes (7): M6 — API contracts, Wave 28 (depends on 94; extends task 2), Wave 29 (depends on 95–99), Wave 30 (depends on 100), Wave 31 (depends on 102, 103), Wave 32 (depends on 104, 105), Wave 33 (depends on 101, 106)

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
Cohesion: 0.24
Nodes (5): VisibilityControl, CONTROL_VALUES, distinctIds(), groupsAndOutsideUser(), userIdOutsideGroups()

### Community 159 - "openapi.test-int.ts"
Cohesion: 0.33
Nodes (4): @apidevtools/swagger-parser@^13.1.0, collectEnumValues(), EXPECTED, @apidevtools/swagger-parser

### Community 160 - "scheduler.ts"
Cohesion: 0.17
Nodes (20): getPreferencesForUsers(), buildWhineMail(), claimTick(), MAIL_COLUMNS, nagStaleAssignees(), periodSlot(), releaseTick(), runDueWhines() (+12 more)

### Community 161 - "server/tsconfig.json"
Cohesion: 0.50
Nodes (3): extends, include, ../../tsconfig.base.json

### Community 163 - "fieldValues.ts"
Cohesion: 0.38
Nodes (5): EDITABLE_FIELD_NAMES, EditableFieldName, editableFieldNameSchema, FieldValueInput, fieldValueInputSchema

### Community 164 - "M7 Notifications Brief"
Cohesion: 0.50
Nodes (3): Bugmail Composer, Email Preferences, M7 Notifications Brief

### Community 165 - "quicksearch.ts"
Cohesion: 0.38
Nodes (5): ChartField, FIELDS, isField(), parseQuickSearch(), SearchClause

### Community 166 - "shared/tsconfig.json"
Cohesion: 0.50
Nodes (3): extends, include, ../../tsconfig.base.json

### Community 176 - "booleanChartCustomFields.test.ts"
Cohesion: 0.33
Nodes (4): OPERATORS, cf(), customFields, one()

### Community 177 - "envAuth.ts"
Cohesion: 0.47
Nodes (5): headerName(), headerValue(), resolveEnvUser(), USER_SELECT, AUTH_PROVIDER_ENV

### Community 178 - "enabled.test.ts"
Cohesion: 0.50
Nodes (3): ENV_KEYS, load(), saved

### Community 179 - "infra/params.ts"
Cohesion: 0.40
Nodes (5): INFRA_PARAMS, InfraParams, loadInfraParams(), perRequest, readInfraParams()

### Community 180 - "migration20-parity-fields.test-int.ts"
Cohesion: 0.40
Nodes (4): migrationDirs(), MIGRATIONS_DIR, SCRATCH_DB, seedAtMigration19()

### Community 181 - "migration22-custom-fields.test-int.ts"
Cohesion: 0.47
Nodes (5): dirs(), migrateAll(), migrateThrough(), MIGRATIONS_DIR, SCRATCH_DB

### Community 183 - "compose.test.ts"
Cohesion: 0.53
Nodes (4): compose(), install(), read(), readme()

### Community 184 - "M5 — Mail"
Cohesion: 0.33
Nodes (6): M5 — Mail, Wave 23 (depends on 82), Wave 24 (depends on 83–87), Wave 25 (depends on 88), Wave 26 (depends on 89), Wave 27 (depends on 90–93)

### Community 185 - "schemas/comment.ts"
Cohesion: 0.33
Nodes (4): EditCommentInput, editCommentSchema, ListCommentsQuery, listCommentsQuerySchema

### Community 186 - "pagination.ts"
Cohesion: 0.40
Nodes (4): MAX_PAGE_SIZE, paginated(), Pagination, paginationSchema

### Community 187 - "M4 — Search, lists and reports"
Cohesion: 0.40
Nodes (5): M4 — Search, lists and reports, Wave 19 (depends on 63), Wave 20 (depends on 64–71), Wave 21 (depends on 72–75), Wave 22 (depends on 76–81)

### Community 188 - "NOTIFICATION_EVENTS"
Cohesion: 0.50
Nodes (3): NOTIFICATION_EVENTS, NotificationEvent, notificationEventSchema

### Community 189 - "booleanChart.properties.test.ts"
Cohesion: 0.40
Nodes (4): chart, condition, field, operator

## Knowledge Gaps
- **54 isolated node(s):** `../../tsconfig.base.json`, `RFC-4180`, `RFC-4180`, `RFC-4180`, `../../tsconfig.base.json` (+49 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 1451 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **18 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `prisma` connect `commentRepository.ts` to `flagTypeAdmin.test-int.ts`, `rest.ts`, `timeTrackingRepository.ts`, `standardReportRepository.ts`, `buglistFormats.ts`, `ref_vitest`, `server.ts`, `bugGroupsDerivedRead.test-int.ts`, `voteSearch.test-int.ts`, `adminCrud.ts`, `ValidationError`, `voteRepository.ts`, `accountRecovery.test-int.ts`, `writers/customFields.ts`, `bugRepository.ts`, `customFieldsParity.test-int.ts`, `requireAuth`, `ldap.ts`, `2026-11-20 — M0 Wave 1`, `compat.ts`, `createApiKeyFor`, `importWriters.ts`, `run.ts`, `importRun.ts`, `scheduler.ts`, `errors.ts`, `importPreflight.test-int.ts`, `mfaRepository.ts`, `ldapClient.ts`, `context.ts`, `authRepository.ts`, `envAuth.ts`, `flagRepository.ts`, `infra/params.ts`, `migration20-parity-fields.test-int.ts`, `radiusClient.ts`, `bugmail.ts`, `dependencyGraph.ts`, `mfaPersistence.test-int.ts`, `NotFoundError`, `importWritersUsers.test-int.ts`, `services.test-int.ts`, `bugParityUpdate.test-int.ts`, `mfaPolicy.test-int.ts`, `createUser`, `requireAdmin`, `mailQueueRetention.ts`, `seeAlsoUpdate.test-int.ts`, `seeAlsoRepository.ts`, `workflowRepository.ts`, `mfaLockEnforcement.test-int.ts`, `pv2-018 Task 23 — Bugzilla REST v1 compatibility layer`, `buglistPreferencesRepository.ts`, `usersAdmin.ts`, `createTaxonomy`, `setSystemParameter`, `fidelity.test-int.ts`?**
  _High betweenness centrality (0.083) - this node is a cross-community bridge._
- **Are the 11 inferred relationships involving `insertBug()` (e.g. with `makeBug()` and `makeBug()`) actually correct?**
  _`insertBug()` has 11 INFERRED edges - model-reasoned connections that need verification._
- **What connects `../../tsconfig.base.json`, `RFC-4180`, `RFC-4180` to the rest of the system?**
  _54 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `rest.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.04792518994739918 - nodes in this community are weakly interconnected._
- **Why does `canSeeBug()` connect `permissions/index.ts` to `ProductGroupControlRecord`, `permissions/index.ts`, `bugRepository.ts`, `M1–M8 task index (from `docs/plans/pv3-019-parallel-plan.md`)`, `run.ts`, `bugVisibility.test.ts`?**
  _High betweenness centrality (0.048) - this node is a cross-community bridge._
- **Should `timeTrackingRepository.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.11724137931034483 - nodes in this community are weakly interconnected._
- **Why does `Bugzilla 5.2 Database Table Inventory` connect `run.ts` to `permissions/index.ts`, `writers/taxonomy.ts`, `lookupMap`, `bugs.ts`, `bugzilla-5.2-matrix.md`?**
  _High betweenness centrality (0.030) - this node is a cross-community bridge._