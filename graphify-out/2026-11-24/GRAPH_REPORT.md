# Graph Report - typezilla  (2026-11-24)

## Corpus Check
- 684 files · ~443,958 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 12 file(s) not represented in the graph (top: (none) 6, .example 2, .toml 1)

## Summary
- 3763 nodes · 11405 edges · 168 communities (153 shown, 15 thin omitted)
- Extraction: 97% EXTRACTED · 3% INFERRED · 0% AMBIGUOUS · INFERRED: 289 edges (avg confidence: 0.9)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `58fdbb62`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- src/index.ts
- createUser
- rest.ts
- createApiKeyFor
- ref_vitest
- sanityCheck.test-int.ts
- errors.ts
- firstParam
- actions.ts
- src/db.ts
- ConflictError
- ValidationError
- e2e/helpers.ts
- writers/customFields.ts
- xml.ts
- updateBug
- startMysqlOnceForWorker
- api.ts
- bugRepository.ts
- ReportBuilder
- authRepository.ts
- flushMailQueue
- transport.ts
- bugs.ts
- compat.ts
- customFieldWrite.test-int.ts
- importWriters.ts
- ValidationError
- run.ts
- workflow.ts
- importRun.ts
- ForbiddenError
- mfaPersistence.test-int.ts
- mysql
- Typezilla Parallel Plan — Full Bugzilla Parity (pv2)
- next
- ref_node_fs
- attachmentTools.ts
- dependencies
- mfaRepository.ts
- SeeAlso.tsx
- workflow/index.ts
- ldapClient.ts
- bugTokens.ts
- migration29-user-locale.test-int.ts
- context.ts
- Locale
- ldapClient.test.ts
- 2026-11-20 — M0 Wave 1
- bugmail.ts
- params/registry.ts
- product.ts
- accountRecovery.test-int.ts
- radius.ts
- bz52.web
- Typezilla Rebuild Plan
- bugs/page.tsx
- dependencyRepository.ts
- workflow.ts
- migration22-custom-fields.test-int.ts
- tree/page.tsx
- foldEmail
- savedSearch.test.ts
- replay.contract.test-int.ts
- web/src/i18n/index.ts
- compileChart
- Bugzilla 5.2 Parameter Inventory (Reference Only)
- shadowDb.ts
- mfaPolicy.test-int.ts
- src/db.ts
- params/registry.test.ts
- package.json
- shared/package.json
- flagRepository.ts
- attachmentTools.ts
- steps
- schemas/customFields.ts
- resolveRecipients
- api.ts
- quicksearch.ts
- bugExportRepository.ts
- Typezilla Status
- pv2-018 Task 8 — Extension / REST compatibility recon
- Typezilla Parallel Plan — Full Bugzilla 5.2 Parity (pv3)
- authRepository.ts
- booleanChart.ts
- seeAlso/index.ts
- workflowRepository.ts
- MysqlSourceReader
- M6 Search and Bug Lists Brief
- ldap.ts
- releaseCheck.ts
- siteParams.ts
- services.test-int.ts
- Bugzilla 5.2 WebService Method Inventory (M0 task 1c)
- pv2-018 Task 23 — Bugzilla REST v1 compatibility layer
- scheduler.ts
- M2 Importer Implementation Brief
- mfaLockEnforcement.test-int.ts
- exports
- xmlReader.ts
- csv.properties.test.ts
- devDependencies
- schemas/flag.ts
- reports/page.tsx
- compilerOptions
- markdown.test.ts
- depTree.test-int.ts
- seeAlsoUpdate.test-int.ts
- migration20-parity-fields.test-int.ts
- bugmail.test.ts
- nav/registry.ts
- M1–M8 task index (from `docs/plans/pv3-019-parallel-plan.md`)
- cadence.ts
- compilerOptions
- buildCustomFieldsSchema.test.ts
- bugzilla-5.2-matrix.md
- permissions/index.ts
- Typezilla
- scheduler.ts
- fidelity.test-int.ts
- booleanChart.properties.test.ts
- adminUsers.test.ts
- FlagType
- locale.test.ts
- votes.test.ts
- bugmail.ts
- bugmail.ts
- bugmail.ts
- Typezilla Status
- Custom Field EAV Storage
- Typezilla Parallel Plan — Full Bugzilla 5.2 Parity (pv3)
- Typezilla Parallel Plan — Full Bugzilla 5.2 Parity (pv3)
- Typezilla Parallel Plan — Full Bugzilla 5.2 Parity (pv3)
- M0-M1 Implementation Plan
- install.sh
- fieldValues.ts
- allowBuilds
- checker.ts
- API contract harness (Bugzilla 5.2 parity)
- ref_node_url
- migration31-auth-provider.test-int.ts
- timeTracking.test-int.ts
- M1 — Security and data model
- Typezilla Parallel Plan — Full Bugzilla 5.2 Parity (pv3)
- scripts
- Importer fidelity harness (M0 task 3)
- whines.ts
- Bugzilla 5.2 Parity Matrix — Index
- scheduler.ts
- server/tsconfig.json
- BugVote Model
- voteSearch.test-int.ts
- M7 Notifications Brief
- shared/tsconfig.json
- feature.ts
- AGENTS.md
- noDefaultExport.ts
- Breaking Next.js Changes Warning
- noItems.ts
- Agent Model Pins
- Test Gate Commands
- customFieldsParity.test-int.ts
- bugTemplates.ts
- infra/params.ts
- M4 — Search, lists and reports
- enabled.test.ts

## God Nodes (most connected - your core abstractions)
1. `prisma` - 192 edges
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
- `Recon already done (paste into task prompts where noted)` --references--> `Session`  [INFERRED]
  docs/plans/pv2-018-parallel-plan.md → apps/server/src/auth/paramAuth.ts
- `Corrections made during orchestrator verification` --references--> `BugStatus`  [INFERRED]
  docs/plans/pv3-019-execution.md → packages/shared/src/workflow/index.ts
- `M1 — Security and data model (tasks 8–21)` --references--> `canSeeBug()`  [INFERRED]
  docs/parity/bugzilla-5.2-matrix.md → packages/shared/src/permissions/bugVisibility.ts

## Import Cycles
- 2-file cycle: `apps/server/src/repositories/bugRepository.ts -> apps/server/src/repositories/timeTrackingRepository.ts -> apps/server/src/repositories/bugRepository.ts`
- 2-file cycle: `packages/shared/src/permissions/bugVisibility.ts -> packages/shared/src/permissions/index.ts -> packages/shared/src/permissions/bugVisibility.ts`
- 3-file cycle: `apps/server/src/repositories/bugRepository.ts -> apps/server/src/repositories/timeTrackingRepository.ts -> apps/server/src/repositories/savedSearchRepository.ts -> apps/server/src/repositories/bugRepository.ts`
- 3-file cycle: `apps/server/src/notifications/bugmail.ts -> apps/server/src/repositories/timeTrackingRepository.ts -> apps/server/src/repositories/bugRepository.ts -> apps/server/src/notifications/bugmail.ts`
- 3-file cycle: `apps/server/src/repositories/bugRepository.ts -> apps/server/src/repositories/timeTrackingRepository.ts -> apps/server/src/repositories/reportRepository.ts -> apps/server/src/repositories/bugRepository.ts`
- 4-file cycle: `apps/server/src/notifications/bugmail.ts -> apps/server/src/repositories/timeTrackingRepository.ts -> apps/server/src/repositories/savedSearchRepository.ts -> apps/server/src/repositories/bugRepository.ts -> apps/server/src/notifications/bugmail.ts`
- 4-file cycle: `apps/server/src/repositories/bugRepository.ts -> apps/server/src/repositories/timeTrackingRepository.ts -> apps/server/src/repositories/reportRepository.ts -> apps/server/src/repositories/savedSearchRepository.ts -> apps/server/src/repositories/bugRepository.ts`
- 4-file cycle: `apps/server/src/notifications/bugmail.ts -> apps/server/src/repositories/timeTrackingRepository.ts -> apps/server/src/repositories/reportRepository.ts -> apps/server/src/repositories/bugRepository.ts -> apps/server/src/notifications/bugmail.ts`
- 5-file cycle: `apps/server/src/notifications/bugmail.ts -> apps/server/src/repositories/timeTrackingRepository.ts -> apps/server/src/repositories/reportRepository.ts -> apps/server/src/repositories/savedSearchRepository.ts -> apps/server/src/repositories/bugRepository.ts -> apps/server/src/notifications/bugmail.ts`

## Hyperedges (group relationships)
- **Post-v1 milestone sequence M1-M5** — docs_plans_pv1_011_post_v1_brief_m1_parity_fields, docs_plans_pv1_011_post_v1_brief_m2_importer, docs_plans_pv1_011_post_v1_brief_m3_custom_fields, docs_plans_pv1_011_post_v1_brief_m4_reports_whining, docs_plans_pv1_011_post_v1_brief_m5_voting [EXTRACTED 1.00]
- **v1 rebuild milestone briefs implementing the rebuild plan** — docs_plans_v1_001_typezilla_rebuild_rebuild_plan, docs_plans_v1_002_m0_m1_brief_m0_m1_brief, docs_plans_v1_003_m2_brief_identity_sessions, docs_plans_v1_004_m3_brief_permission_engine_brief, docs_plans_v1_005_m4_brief_bug_lifecycle_brief, docs_plans_v1_006_m5_brief_attachments_flags_brief, docs_plans_v1_007_m6_brief_search_brief, docs_plans_v1_008_m7_brief_notifications_brief, docs_plans_v1_009_m8_brief_rest_hardening_brief [EXTRACTED 1.00]
- **Whining feature stack: scheduler, at-most-once sends, user-facing docs** — readme_whining, docs_plans_pv1_014_m4_brief_whine_scheduler, docs_plans_pv1_014_m4_brief_at_most_once_sends [INFERRED 0.85]

## Communities (168 total, 15 thin omitted)

### Community 0 - "src/index.ts"
Cohesion: 0.07
Nodes (14): VERSION, createAttachmentSchema, EditCommentInput, ListCommentsQuery, listCommentsQuerySchema, addMemberSchema, createGroupSchema, notificationEventSchema (+6 more)

### Community 1 - "createUser"
Cohesion: 0.04
Nodes (106): createAttachment(), addToGroup(), createGroupRow(), createTaxonomy(), createUser(), insertBug(), setControl(), Taxonomy (+98 more)

### Community 2 - "rest.ts"
Cohesion: 0.05
Nodes (72): WatchError, listBugs(), getPreferences(), listFieldValues(), listKeywords(), createSavedSearch(), deleteSavedSearch(), getSavedSearch() (+64 more)

### Community 3 - "createApiKeyFor"
Cohesion: 0.04
Nodes (28): FIXTURES_DIR, SeedContext, SEEDS, seedUser(), createApiKeyFor(), authHeaders(), Actor, actor() (+20 more)

### Community 4 - "ref_vitest"
Cohesion: 0.06
Nodes (38): buildApp(), firstHeader(), loggerConfig(), normalize(), resolveClientIp(), loginAs(), attachmentFixture(), hiddenAttachment() (+30 more)

### Community 5 - "sanityCheck.test-int.ts"
Cohesion: 0.33
Nodes (4): authed(), deleteBugIgnoringFks(), makeBug(), makeOrphanedBug()

### Community 6 - "errors.ts"
Cohesion: 0.06
Nodes (48): CodedHttpError, MidairCollisionError, runWithActor(), fastify, FastifyRequest, requireAuth(), resolveUser(), deleteBug() (+40 more)

### Community 7 - "firstParam"
Cohesion: 0.15
Nodes (33): Classification, ClassificationsPage(), CustomFieldsPage(), Named, FlagTypesPage(), Keyword, KeywordsPage(), ParamRow (+25 more)

### Community 8 - "actions.ts"
Cohesion: 0.12
Nodes (60): ProfilePage(), addCcAction(), addCommentAction(), addDependencyAction(), addSeeAlsoAction(), adminCrud(), adoptSessionCookie(), controlField() (+52 more)

### Community 9 - "src/db.ts"
Cohesion: 0.05
Nodes (44): clearSentMails(), getSentMails(), MailTransport, sentMails, cachedValues, setSystemParameter(), changeEmail(), post() (+36 more)

### Community 10 - "ConflictError"
Cohesion: 0.06
Nodes (85): ConflictError, NotFoundError, mapAliasConflict(), createClassification(), deleteClassification(), listClassifications(), updateClassification(), assertComponent() (+77 more)

### Community 11 - "ValidationError"
Cohesion: 0.06
Nodes (64): ValidationError, clauseToCondition(), compileBugWhere(), addCustomFieldOption(), afterValue(), assertField(), assertProductsExist(), assertVisibilityControl() (+56 more)

### Community 12 - "e2e/helpers.ts"
Cohesion: 0.06
Nodes (32): getActivationToken(), ADMIN, API, loginAs(), PASSWORD, USER, bugIds, createdBugs (+24 more)

### Community 13 - "writers/customFields.ts"
Cohesion: 0.08
Nodes (27): SourceRow, CustomFieldType, inferType(), isBoolean(), isDate(), mapFieldType(), MappedFieldType, MergedOption (+19 more)

### Community 14 - "xml.ts"
Cohesion: 0.09
Nodes (35): ATTACHMENT_CONTAINERS, ATTACHMENT_SCALARS, AttachmentRow, BUG_CONTAINERS, BUG_SCALARS, BugRow, buildTree(), CcRow (+27 more)

### Community 15 - "updateBug"
Cohesion: 0.13
Nodes (24): addCc(), listCc(), removeCc(), updateBug(), findMatches(), listUsersForPicker(), matchUsers(), resolveUserEmail() (+16 more)

### Community 16 - "startMysqlOnceForWorker"
Cohesion: 0.06
Nodes (48): mysql-memory-server@^1.17.0, FIXTURE_DIR, fixtureDbName(), loadBugzillaFixture(), bootStandalone(), bootWorkerDb(), defaultDeps, MySQLDB (+40 more)

### Community 17 - "api.ts"
Cohesion: 0.09
Nodes (34): CustomFieldInputs(), EDITABLE_RESOLUTIONS, EditBug, EditForm(), EditProductOption, Activity, BugPage(), CommentRow (+26 more)

### Community 18 - "bugRepository.ts"
Cohesion: 0.05
Nodes (94): InvalidReferenceError, WorkflowError, runBugAfterUpdateHooks(), recordActivity(), applyBugUpdate(), assertChangeParams(), assertGroupChangeAllowed(), assertMilestoneInProduct() (+86 more)

### Community 19 - "ReportBuilder"
Cohesion: 0.07
Nodes (18): EntityCounts, ImportReport, ImportWarning, ReportBuilder, stubContext(), loadParamsTransform(), loadValuesTransform(), loadValuesWriter() (+10 more)

### Community 20 - "authRepository.ts"
Cohesion: 0.09
Nodes (48): applyRegistrationPolicy(), Complexity, COMPLEXITY_RULES, configuredComplexity(), loginPasswordNeedsChange(), parseRegexpParam(), sessionCookieSettings(), headerName() (+40 more)

### Community 21 - "flushMailQueue"
Cohesion: 0.31
Nodes (10): claimable(), createEnvTransport(), deliver(), flushMailQueue(), isOn(), readParam(), send(), sendViaSmtp() (+2 more)

### Community 22 - "transport.ts"
Cohesion: 0.20
Nodes (13): BUG_CHILD_TABLES, BugChildTable, BugIdColumn, deleteOrphanedRows(), everconfirmedMismatchWhere(), findMissingGroupControls(), MissingControl, nonTerminalStatuses() (+5 more)

### Community 23 - "bugs.ts"
Cohesion: 0.08
Nodes (28): ACTIVITY_FIELD_NAMES, ActivityLookups, ActivityRow, EMAIL_FIELDS, mapActivity(), BugRow, attachIdFromExtraData(), CommentRow (+20 more)

### Community 24 - "compat.ts"
Cohesion: 0.12
Nodes (39): logout(), body(), bugNames(), COMPAT_COLUMNS, compatRoutes(), parseIdOrAlias(), Query, queryInt() (+31 more)

### Community 25 - "customFieldWrite.test-int.ts"
Cohesion: 0.07
Nodes (16): createCustomField(), invalidate(), authedHeaders(), seed(), mkFields(), authHeaders(), mkFields(), authHeaders() (+8 more)

### Community 26 - "importWriters.ts"
Cohesion: 0.11
Nodes (30): bugBatch(), Ctx, fetchFixtureBlob(), FIXTURE_BLOBS, importAttachments(), importBugs(), importTaxonomy(), importThroughBugs() (+22 more)

### Community 27 - "ValidationError"
Cohesion: 0.09
Nodes (26): AuthProvider, fastify, FastifyInstance, getAuthProvider(), ldapEnvConfig(), parseRoleMap(), LDAP_PARAMS, ldapOverrides() (+18 more)

### Community 28 - "run.ts"
Cohesion: 0.07
Nodes (43): CliDeps, errorText(), issueLines(), Out, printReport(), runCli(), Source, ImportOptions (+35 more)

### Community 29 - "workflow.ts"
Cohesion: 0.06
Nodes (27): BugLookups, mapBug(), mapBugTime(), Condition, FIELDS, IGNORED, MappedSeeAlso, mapSeeAlso() (+19 more)

### Community 30 - "importRun.ts"
Cohesion: 0.06
Nodes (34): failingSource(), fakeSource(), FakeSourceOptions, fullColumns(), Row, SchemaColumn, fixtureSql(), FROZEN (+26 more)

### Community 31 - "ForbiddenError"
Cohesion: 0.06
Nodes (64): ForbiddenError, runMailBeforeSendHooks(), errorEnvelope(), HttpError, registerErrorEnvelope(), showsDebug(), toStatus(), BugChange (+56 more)

### Community 32 - "mfaPersistence.test-int.ts"
Cohesion: 0.05
Nodes (48): TestUser, base32Decode(), codeFor(), enrollAndActivate(), passwordLoginForMfa(), post(), STEP, T0 (+40 more)

### Community 33 - "mysql"
Cohesion: 0.05
Nodes (37): context, dockerfile, mailpit, mysql, DATABASE_URL, HOST, MYSQL_DATABASE, MYSQL_PASSWORD (+29 more)

### Community 34 - "Typezilla Parallel Plan — Full Bugzilla Parity (pv2)"
Cohesion: 0.50
Nodes (3): Context for the executing session, Execution notes for the orchestrating session, Typezilla Parallel Plan — Full Bugzilla Parity (pv2)

### Community 35 - "next"
Cohesion: 0.08
Nodes (19): config, ControlSelect(), GroupControl, GroupControlsPage(), AttachmentPage(), SiblingPatch, ToolAttachment, ToolsResponse (+11 more)

### Community 36 - "ref_node_fs"
Cohesion: 0.05
Nodes (30): FeatureRouteModule, featureRoutes(), loadFeatureRouteModules(), fixtureDir, readme, FIXTURE_README, README, findForbiddenImports() (+22 more)

### Community 37 - "attachmentTools.ts"
Cohesion: 0.09
Nodes (25): byteLength(), diffPostImages(), displayPath(), escapeHtml(), fileKey(), FileState, hunkHeader(), InterdiffOptions (+17 more)

### Community 38 - "dependencies"
Cohesion: 0.08
Nodes (35): dependencies, bcrypt@^6.0.0, fastify@^5.12.7, @fastify/cookie@^11.1.3, @fastify/multipart@^10.1.5, @fastify/rate-limit@^11.2.1, @fastify/swagger@^9.9.2, @fastify/swagger-ui@^6.1.2 (+27 more)

### Community 39 - "mfaRepository.ts"
Cohesion: 0.12
Nodes (37): base32Decode(), base32Encode(), generateTotpSecret(), otpauthUrl(), totpAt(), RFC-6238, verifyTotp(), verifyTotpStep() (+29 more)

### Community 40 - "SeeAlso.tsx"
Cohesion: 0.18
Nodes (9): dependencies, next@^16.4.6, react@^19.3.1, react-dom@^19.3.1, safeHref(), SeeAlso(), trackerOf(), react (+1 more)

### Community 41 - "workflow/index.ts"
Cohesion: 0.18
Nodes (10): Delegation outcomes, REOPEN_TARGETS, RESOLVED_STATUSES, TRANSITIONS, validateTransition(), ValidationResult, ALL, EXPECTED (+2 more)

### Community 42 - "ldapClient.ts"
Cohesion: 0.15
Nodes (19): bind(), boundConnections, cacheKey(), Connection, encodeLength(), enumerated(), integer(), ldapMessage() (+11 more)

### Community 43 - "bugTokens.ts"
Cohesion: 0.06
Nodes (39): assertTokenSecretConfigured(), canonicalIds(), decode(), encode(), expiresAt(), issueMassToken(), issueUpdateToken(), resolveTokenSecret() (+31 more)

### Community 44 - "migration29-user-locale.test-int.ts"
Cohesion: 0.40
Nodes (5): dirs(), migrateAll(), MIGRATIONS_DIR, SCHEMA_FILE, SCRATCH_DB

### Community 45 - "context.ts"
Cohesion: 0.08
Nodes (35): AttachmentRow, mapAttachment(), mapControlValue(), diffVisibility(), GroupControlRow, mapGroupControl(), convertSavedSearch(), NamedQueryRow (+27 more)

### Community 46 - "Locale"
Cohesion: 0.14
Nodes (12): Catalog, catalog, en, localeSchema, SUPPORTED_LOCALES, UserLocale, mailCatalog, mailEn (+4 more)

### Community 47 - "ldapClient.test.ts"
Cohesion: 0.33
Nodes (12): encodeLength(), enumerated(), ldapMessage(), ldapResult(), octetString(), parseChildren(), parseTlv(), SearchEvent (+4 more)

### Community 48 - "2026-11-20 — M0 Wave 1"
Cohesion: 0.18
Nodes (10): 2026-11-20 — M0 Wave 1, Corrections made during orchestrator verification, M1 execution and first gate, M2 implementation and working gate, M3 task 53 + 52 — schema slice and importer M3 (2026-11-22), Next work, Next work, pv3 execution log (+2 more)

### Community 49 - "bugmail.ts"
Cohesion: 0.10
Nodes (17): bugAfterUpdate, BugAfterUpdateContext, bugBeforeUpdate, BugBeforeUpdateContext, HookHandler, hooks, HookUnregister, HookVetoError (+9 more)

### Community 50 - "params/registry.ts"
Cohesion: 0.15
Nodes (18): listSystemParameters(), esc(), isSecret(), MASKED_SECRET, nameParams, paramsFeatureRoutes(), putBody, readableValue() (+10 more)

### Community 51 - "product.ts"
Cohesion: 0.27
Nodes (7): createProductSchema, GROUP_CONTROLS, groupControlSchema, productGroupControlSchema, votePolicySchema, BugVoteCount, castVoteSchema

### Community 52 - "accountRecovery.test-int.ts"
Cohesion: 0.36
Nodes (7): changeEmail(), failLogins(), login(), loginAsAdmin(), mailTo(), post(), T0

### Community 53 - "radius.ts"
Cohesion: 0.16
Nodes (16): INVALID_CREDENTIALS, isLocalAccount(), signInDirectoryAccount(), authenticateRadius(), loginInput, RadiusConfig, attribute(), hidePassword() (+8 more)

### Community 54 - "bz52.web"
Cohesion: 0.09
Nodes (22): context, dockerfile, build, environment, image, tmpfs, volumes, build (+14 more)

### Community 55 - "Typezilla Rebuild Plan"
Cohesion: 0.09
Nodes (18): Permission Engine Design, Typezilla Rebuild Plan, Monorepo Layout, Test Strategy, Bug Workflow State Machine, M2 Identity and Sessions Brief, Permission Property Invariants, M3 Permission Engine Brief (+10 more)

### Community 56 - "bugs/page.tsx"
Cohesion: 0.39
Nodes (6): BugRow, MassChangeTable(), PRIORITIES, BUG_SORTS, BugListPage(), toInt()

### Community 57 - "dependencyRepository.ts"
Cohesion: 0.09
Nodes (24): ActorContext, currentActor(), storage, ActivityChange, activityEntry(), activityValue(), addDependency(), buildDirectionTree() (+16 more)

### Community 58 - "workflow.ts"
Cohesion: 0.19
Nodes (13): CONTROL_VALUES, flattenGroups(), GroupGroupRow, GroupRow, mapGroup(), mapGroupName(), UserGroupRow, mapUser() (+5 more)

### Community 59 - "migration22-custom-fields.test-int.ts"
Cohesion: 0.47
Nodes (5): dirs(), migrateAll(), migrateThrough(), MIGRATIONS_DIR, SCRATCH_DB

### Community 60 - "tree/page.tsx"
Cohesion: 0.50
Nodes (4): BugTreePage(), DependencyTree, TreeBranch(), TreeNode

### Community 61 - "foldEmail"
Cohesion: 0.12
Nodes (20): FlagRow, FlagTargetRow, FlagTypeRow, mapFlag(), mapFlagType(), FlagsInput, FlagTargetsInput, writeFlags() (+12 more)

### Community 62 - "savedSearch.test.ts"
Cohesion: 0.21
Nodes (5): load(), collectWarnings(), Warning, row, lookups

### Community 63 - "replay.contract.test-int.ts"
Cohesion: 0.17
Nodes (14): ContractCase, ContractFixture, loadFixtures(), normalizeVolatile(), typezillaPath(), VOLATILE, VOLATILE_KEYS, ADMIN (+6 more)

### Community 64 - "web/src/i18n/index.ts"
Cohesion: 0.70
Nodes (3): FeatureCatalog, loadFeatureCatalogs(), mergeFeatureCatalogs()

### Community 65 - "compileChart"
Cohesion: 0.15
Nodes (12): booleanChartSchema, CHART_FIELDS, compileChart(), OPERATORS, one(), single(), one(), single() (+4 more)

### Community 66 - "Bugzilla 5.2 Parameter Inventory (Reference Only)"
Cohesion: 0.11
Nodes (19): Bugzilla 5.2 Parameter Inventory (Reference Only), Counts, Panel: Admin (`Bugzilla/Config/Admin.pm`, sortkey 200) — 4 parameters, Panel: Advanced (`Bugzilla/Config/Advanced.pm`, sortkey 1700) — 4 parameters, Panel: Attachment (`Bugzilla/Config/Attachment.pm`, sortkey 400) — 5 parameters, Panel: Auth (`Bugzilla/Config/Auth.pm`, sortkey 300) — 14 parameters, Panel: BugChange (`Bugzilla/Config/BugChange.pm`, sortkey 500) — 7 parameters, Panel: BugFields (`Bugzilla/Config/BugFields.pm`, sortkey 600) — 10 parameters (+11 more)

### Community 67 - "shadowDb.ts"
Cohesion: 0.22
Nodes (10): getDatabaseUrl(), registerInfraEffects(), clients, closeShadowClients(), runWithShadow(), SHADOW_MODELS, shadowClientFor(), ShadowConfig (+2 more)

### Community 68 - "mfaPolicy.test-int.ts"
Cohesion: 0.23
Nodes (11): base32Decode(), codeFor(), createAdmin(), enrollAndActivate(), post(), put(), requireMfa(), STEP (+3 more)

### Community 69 - "src/db.ts"
Cohesion: 0.07
Nodes (24): adapter, primary, prisma, setPreference(), createComponent(), createProduct(), createSessionFor(), createVersion() (+16 more)

### Community 70 - "params/registry.test.ts"
Cohesion: 0.50
Nodes (3): EXPECTED, EXPECTED_PANELS, load()

### Community 71 - "package.json"
Cohesion: 0.12
Nodes (17): devDependencies, typescript@^5.9.3, vitest@^5.0.5, typescript, vitest, name, packageManager, private (+9 more)

### Community 72 - "shared/package.json"
Cohesion: 0.19
Nodes (13): dependencies, zod@^4.6.7, devDependencies, fast-check@^4.10.2, @types/node@^26.6.6, typescript@^5.9.3, @types/node, typescript (+5 more)

### Community 73 - "flagRepository.ts"
Cohesion: 0.17
Nodes (20): addFlagExclusion(), addFlagInclusion(), addTarget(), assertApplies(), ccAddresses(), clearFlag(), FlagTypePatch, isMemberOf() (+12 more)

### Community 74 - "attachmentTools.ts"
Cohesion: 0.14
Nodes (25): getAttachment(), listAttachments(), getSystemParameterValuesFresh(), AttachmentBaseConfig, AttachmentBaseRequest, buildAppBaseRedirect(), buildAttachmentBaseRedirect(), DEFAULT_PORTS (+17 more)

### Community 75 - "steps"
Cohesion: 0.15
Nodes (16): runs-on, steps, jobs, e2e, test, name, on, pull_request (+8 more)

### Community 76 - "schemas/customFields.ts"
Cohesion: 0.10
Nodes (19): CUSTOM_FIELD_TYPES, CustomFieldInput, customFieldNameSchema, CustomFieldOptionInput, customFieldOptionInputSchema, CustomFieldType, customFieldTypeSchema, FieldDef (+11 more)

### Community 77 - "resolveRecipients"
Cohesion: 0.31
Nodes (5): BugForRecipients, resolveRecipients(), bug, base, base

### Community 78 - "api.ts"
Cohesion: 0.13
Nodes (19): ActivatePage(), GET(), GET(), ImpersonationBanner(), metadata, RootLayout(), POST(), POST() (+11 more)

### Community 79 - "quicksearch.ts"
Cohesion: 0.21
Nodes (8): ChartField, COLUMNS, DEFAULT_COLUMNS, SORTABLE_COLUMNS, FIELDS, isField(), parseQuickSearch(), SearchClause

### Community 80 - "bugExportRepository.ts"
Cohesion: 0.19
Nodes (15): ActivityRow, AttachmentRow, CommentRow, findBug(), isInsider(), loadBugExport(), isTimeActivityField(), redactTimeActivity() (+7 more)

### Community 81 - "Typezilla Status"
Cohesion: 0.17
Nodes (11): M1 Parity Fields and Audit Completeness, M2 Bugzilla 5 Importer, M4 Reports and Whining, M5 Voting, Post-v1 Implementation Plan, M4 Outcome Notes, M4 Reports and Whining Brief, M5 Review Follow-ups (+3 more)

### Community 82 - "pv2-018 Task 8 — Extension / REST compatibility recon"
Cohesion: 0.13
Nodes (14): 1.2 `/rest/*` in `apps/server/src/routes/products.ts`, 1.3 Non-`/rest` in `apps/server/src/routes/auth.ts`, 1. Current HTTP surface (authoritative line numbers), 2.1 Error envelope — incompatible code space, 2.2 List envelope — `{data,total,limit,offset}` vs `{bugs:[...]}`, 2.3 Field naming — camelCase vs Bugzilla snake_case, 2.5 Login — `/rest/login` does not exist, 2. Cross-cutting shape deltas (the expensive ones) (+6 more)

### Community 83 - "Typezilla Parallel Plan — Full Bugzilla 5.2 Parity (pv3)"
Cohesion: 0.14
Nodes (13): M0 — Specification and harnesses, M7 — Importer and XML completeness, M8 — Final checks, Risks and mitigations, Rules for every subagent prompt, Scope and acceptance criteria, Typezilla Parallel Plan — Full Bugzilla 5.2 Parity (pv3), Wave 1 (parallel) (+5 more)

### Community 84 - "authRepository.ts"
Cohesion: 0.17
Nodes (13): activateSchema, createApiKeySchema, emailChangeSchema, forgotPasswordSchema, LoginInput, loginSchema, passwordPolicy(), RegisterInput (+5 more)

### Community 85 - "booleanChart.ts"
Cohesion: 0.18
Nodes (14): BooleanChartGroup, BugWhere, compileCondition(), compileCustomCondition(), conditionSchema, customEqualsLeaf(), customRangeLeaf(), Operator (+6 more)

### Community 86 - "seeAlso/index.ts"
Cohesion: 0.22
Nodes (12): classifyTracker(), invalid(), isSeeAlsoUrl(), NormalizedSeeAlsoUrl, normalizeSeeAlsoUrl(), positiveInt(), seeAlsoMutationBodySchema, seeAlsoReplacementSchema (+4 more)

### Community 88 - "workflowRepository.ts"
Cohesion: 0.16
Nodes (17): invalidateParameterCache(), assertNoStrandedBugs(), getWorkflowDefinition(), pairKey(), saveWorkflowDefinition(), WorkflowDb, DEFAULT_WORKFLOW, ParsedWorkflowDefinition (+9 more)

### Community 89 - "MysqlSourceReader"
Cohesion: 0.12
Nodes (14): SourceCharset, isCfName(), OPTIONAL_SOURCE_COLUMNS, OPTIONAL_SOURCE_TABLES, SELECT_ALTERNATES, SOURCE_COLUMNS, SOURCE_KEYS, MysqlSourceReader (+6 more)

### Community 90 - "M6 Search and Bug Lists Brief"
Cohesion: 0.15
Nodes (9): Whine Scheduler, Boolean Chart Query Builder, CSV Export Function, Quicksearch Parser, Saved Searches, M6 Search and Bug Lists Brief, CSV Export, Grouped-Count Reports (+1 more)

### Community 91 - "ldap.ts"
Cohesion: 0.11
Nodes (20): filterAttributes(), LdapFilter, matchesFilter(), parseLdapFilter(), parseOne(), unescapeValue(), values(), attribute() (+12 more)

### Community 92 - "releaseCheck.ts"
Cohesion: 0.29
Nodes (9): CacheConfig, cacheGet(), cacheKey(), cacheSet(), exchange(), pickServer(), fetchText(), lastAttempt (+1 more)

### Community 93 - "siteParams.ts"
Cohesion: 0.21
Nodes (12): DISPLAY_PARAMS, escapeHtml(), fastify, FastifyRequest, isAdmin(), maskEmails(), pathOf(), PUBLIC_PREFIXES (+4 more)

### Community 94 - "services.test-int.ts"
Cohesion: 0.12
Nodes (5): resolveWorkerId(), ENV_VARS, PARAMS, radiusAccept(), startRadiusServer()

### Community 95 - "Bugzilla 5.2 WebService Method Inventory (M0 task 1c)"
Cohesion: 0.15
Nodes (13): Bugzilla 5.2 WebService Method Inventory (M0 task 1c), Bugzilla::WebService::Bug, Bugzilla::WebService::BugUserLastVisit, Bugzilla::WebService::Bugzilla, Bugzilla::WebService::Classification, Bugzilla::WebService::Component, Bugzilla::WebService::FlagType, Bugzilla::WebService::Group (+5 more)

### Community 96 - "pv2-018 Task 23 — Bugzilla REST v1 compatibility layer"
Cohesion: 0.22
Nodes (8): fromBugzillaBugInput(), numericId(), 1. Auth (Bugzilla credential forms), 2. login / logout / valid_login, 3. Bug routes and response shapes, 4. cc / votes adapters, product / user / field, 5. Intentional deviations (documented, not chased), pv2-018 Task 23 — Bugzilla REST v1 compatibility layer

### Community 99 - "M2 Importer Implementation Brief"
Cohesion: 0.18
Nodes (9): Bugzilla 5 Test Fixture, Golden Import Snapshot, ImportMap Id Mapping, Import Report, M2 Importer Implementation Brief, M2 Outcome Notes, Import Preflight Checks, Source Charset Modes (+1 more)

### Community 100 - "mfaLockEnforcement.test-int.ts"
Cohesion: 0.26
Nodes (10): base32Decode(), codeFor(), enrollAndActivate(), lockOutViaWrongTotp(), passwordLoginForMfa(), post(), STEP, T0 (+2 more)

### Community 103 - "exports"
Cohesion: 0.17
Nodes (12): exports, ./i18n, ./import/xml, ./params, ./patch, ./permissions, ./permissions/bugVisibility, ./search (+4 more)

### Community 104 - "xmlReader.ts"
Cohesion: 0.19
Nodes (5): defaultSource(), XmlSourceReader, DEFAULT_KEYWORD_IDS, DependencyRow, ParsedBug

### Community 106 - "csv.properties.test.ts"
Cohesion: 0.23
Nodes (6): bugsToCSV(), cell(), RFC-4180, cell, RFC-4180, RFC-4180

### Community 107 - "devDependencies"
Cohesion: 0.18
Nodes (11): devDependencies, @apidevtools/swagger-parser@^13.1.0, @types/bcrypt@^6.0.0, @types/nodemailer@^8.0.2, typescript@^5.9.3, vitest@^5.0.5, typescript, vitest (+3 more)

### Community 108 - "schemas/flag.ts"
Cohesion: 0.43
Nodes (5): CreateFlagTypeInput, createFlagTypeSchema, FlagStatus, flagStatusSchema, setFlagSchema

### Community 109 - "reports/page.tsx"
Cohesion: 0.25
Nodes (8): GROUP_BY_FIELDS, Report, ReportGroup, ReportsPage(), SavedSearch, TimeReport, TimeReportGroup, barWidth()

### Community 110 - "compilerOptions"
Cohesion: 0.18
Nodes (10): compilerOptions, allowJs, incremental, jsx, moduleResolution, plugins, exclude, extends (+2 more)

### Community 111 - "markdown.test.ts"
Cohesion: 0.16
Nodes (15): Comment(), CommentBody(), CommentData, codeToken(), escapeHtml(), isBlockStart(), renderBlocks(), renderCommentMarkdown() (+7 more)

### Community 113 - "depTree.test-int.ts"
Cohesion: 0.36
Nodes (7): configureDot(), link(), makeBugs(), makeFakeDot(), restrictedDependencyFixture(), threeLevelChain(), twoDeepChain()

### Community 114 - "seeAlsoUpdate.test-int.ts"
Cohesion: 0.24
Nodes (4): authHeaders(), editorFixture(), getBug(), putBug()

### Community 115 - "migration20-parity-fields.test-int.ts"
Cohesion: 0.40
Nodes (4): migrationDirs(), MIGRATIONS_DIR, SCRATCH_DB, seedAtMigration19()

### Community 117 - "nav/registry.ts"
Cohesion: 0.36
Nodes (6): navItems, loadNavItems(), NavItemModule, navItemsFor(), NavAudience, NavItem

### Community 118 - "M1–M8 task index (from `docs/plans/pv3-019-parallel-plan.md`)"
Cohesion: 0.20
Nodes (10): M0 — Specification and harnesses (tasks 1–7), M1–M8 task index (from `docs/plans/pv3-019-parallel-plan.md`), M1 — Security and data model (tasks 8–21), M2 — Admin configuration (tasks 22–44), M3 — Bug features (tasks 45–63), M4 — Search, lists and reports (tasks 64–82), M5 — Mail (tasks 83–94), M6 — API contracts (tasks 95–107) (+2 more)

### Community 120 - "cadence.ts"
Cohesion: 0.27
Nodes (7): isDue(), isoDayOfWeek(), nextDueAfter(), slotOn(), WhineScheduleSpec, daily, load()

### Community 121 - "compilerOptions"
Cohesion: 0.20
Nodes (9): compilerOptions, esModuleInterop, forceConsistentCasingInFileNames, module, moduleResolution, noEmit, skipLibCheck, strict (+1 more)

### Community 122 - "buildCustomFieldsSchema.test.ts"
Cohesion: 0.20
Nodes (10): buildCustomFieldsSchema(), isClear(), all, create(), due, flag, tags, team (+2 more)

### Community 123 - "bugzilla-5.2-matrix.md"
Cohesion: 0.22
Nodes (4): Bugzilla 5.2 Reference Inventory — CGI Scripts, email_in.pl, and User Settings, Root CGI scripts and email_in.pl, Row counts, User setting definitions

### Community 124 - "permissions/index.ts"
Cohesion: 0.11
Nodes (11): ProductGroupControlRecord, VisibilityControl, BugVisibilityContext, CONTROL_VALUES, distinctIds(), groupsAndOutsideUser(), userIdOutsideGroups(), Ctx (+3 more)

### Community 125 - "Typezilla"
Cohesion: 0.22
Nodes (3): Bugzilla 5 Importer, Custom Fields, Typezilla

### Community 126 - "scheduler.ts"
Cohesion: 0.25
Nodes (5): BuildWhineMailInput, MAIL_ROW_CAP, WhineRow, base, load()

### Community 127 - "fidelity.test-int.ts"
Cohesion: 0.29
Nodes (4): SQL_PATH, statusMappings, targetRows(), targetTables()

### Community 128 - "booleanChart.properties.test.ts"
Cohesion: 0.40
Nodes (4): chart, condition, field, operator

### Community 129 - "adminUsers.test.ts"
Cohesion: 0.25
Nodes (6): ADMIN, adminSession, db, inject(), plebSession, USER

### Community 131 - "FlagType"
Cohesion: 0.32
Nodes (8): FlagType, Component, Named, Bug, Fragment summary, Owning-task mapping (plan `docs/plans/pv3-019-parallel-plan.md`), Summary, Transport surface notes

### Community 132 - "locale.test.ts"
Cohesion: 0.50
Nodes (3): NOW, sent, state

### Community 133 - "votes.test.ts"
Cohesion: 0.60
Nodes (4): canCast(), exceedsBudget(), remainingBudget(), shouldAutoConfirm()

### Community 137 - "Typezilla Status"
Cohesion: 0.29
Nodes (4): Ops 015 Harness and Hygiene, Phase 5 Cost Results, Parallel Integration Suite, Per-worker Database Schemas

### Community 138 - "Custom Field EAV Storage"
Cohesion: 0.29
Nodes (5): M3 Custom Fields, Runtime Zod Schema Builder, Custom Field EAV Storage, M3 Custom Fields Implementation Brief, M3 Outcome Notes

### Community 139 - "Typezilla Parallel Plan — Full Bugzilla 5.2 Parity (pv3)"
Cohesion: 0.29
Nodes (7): M2 — Admin configuration, Wave 10 (depends on 33–39), Wave 11 (depends on 40, 41), Wave 12 (depends on 42, 43), Wave 7 (depends on 21; uses task 6), Wave 8 (depends on 22–29), Wave 9 (depends on 30–32)

### Community 140 - "Typezilla Parallel Plan — Full Bugzilla 5.2 Parity (pv3)"
Cohesion: 0.29
Nodes (7): M3 — Bug features, Wave 13 (depends on 44), Wave 14 (depends on 45–52), Wave 15 (depends on 53), Wave 16 (depends on 56–59), Wave 17 (depends on 60), Wave 18 (depends on 54–62)

### Community 141 - "Typezilla Parallel Plan — Full Bugzilla 5.2 Parity (pv3)"
Cohesion: 0.29
Nodes (7): M6 — API contracts, Wave 28 (depends on 94; extends task 2), Wave 29 (depends on 95–99), Wave 30 (depends on 100), Wave 31 (depends on 102, 103), Wave 32 (depends on 104, 105), Wave 33 (depends on 101, 106)

### Community 142 - "M0-M1 Implementation Plan"
Cohesion: 0.29
Nodes (5): M0-M1 Implementation Brief, mysql-memory-server Integration Testing, BugActivity Audit Rows, M0-M1 Implementation Plan, truncateAll Per-test Reset

### Community 143 - "install.sh"
Cohesion: 0.52
Nodes (6): die(), info(), prompt(), install.sh script, success(), warn()

### Community 144 - "fieldValues.ts"
Cohesion: 0.38
Nodes (5): EDITABLE_FIELD_NAMES, EditableFieldName, editableFieldNameSchema, FieldValueInput, fieldValueInputSchema

### Community 145 - "allowBuilds"
Cohesion: 0.29
Nodes (6): allowBuilds, bcrypt, esbuild, prisma, @prisma/engines, packages

### Community 146 - "checker.ts"
Cohesion: 0.29
Nodes (9): getTransport(), ascending(), bugIdsWhere(), runSanityChecks(), SanityProblem, findOrphanedRows(), sendScheduledSanityCheckMail(), loadChecker() (+1 more)

### Community 147 - "API contract harness (Bugzilla 5.2 parity)"
Cohesion: 0.33
Nodes (5): API contract harness (Bugzilla 5.2 parity), Fixtures, Layout, Recording fixtures from the live 5.2 reference, Running the replay (offline, deterministic)

### Community 148 - "ref_node_url"
Cohesion: 0.40
Nodes (5): dirs(), migrateAll(), MIGRATIONS_DIR, SCHEMA_FILE, SCRATCH_DB

### Community 149 - "migration31-auth-provider.test-int.ts"
Cohesion: 0.40
Nodes (5): dirs(), migrateAll(), MIGRATIONS_DIR, SCHEMA_FILE, SCRATCH_DB

### Community 150 - "timeTracking.test-int.ts"
Cohesion: 0.22
Nodes (5): Actor, actor(), NULL_TIMES, setupAccess(), TIME_FIELDS

### Community 151 - "M1 — Security and data model"
Cohesion: 0.33
Nodes (6): M1 — Security and data model, Wave 2 (depends on 3, 5, 7), Wave 3 (depends on 8–13), Wave 4 (depends on 14, 15), Wave 5 (depends on 17), Wave 6 (depends on 16–20)

### Community 152 - "Typezilla Parallel Plan — Full Bugzilla 5.2 Parity (pv3)"
Cohesion: 0.33
Nodes (6): M5 — Mail, Wave 23 (depends on 82), Wave 24 (depends on 83–87), Wave 25 (depends on 88), Wave 26 (depends on 89), Wave 27 (depends on 90–93)

### Community 154 - "scripts"
Cohesion: 0.40
Nodes (5): scripts, dev, import, seed, test:integration

### Community 155 - "Importer fidelity harness (M0 task 3)"
Cohesion: 0.40
Nodes (4): Current state: MINIMAL DEV FIXTURE (intentionally red), Importer fidelity harness (M0 task 3), Regenerating the reference dump, Running

### Community 157 - "Bugzilla 5.2 Parity Matrix — Index"
Cohesion: 0.40
Nodes (5): Assessment progress, Bugzilla 5.2 Parity Matrix — Index, Owning milestone/task explanation, Scope definitions, Status of this index

### Community 160 - "scheduler.ts"
Cohesion: 0.25
Nodes (16): getPreferencesForUsers(), buildWhineMail(), claimTick(), MAIL_COLUMNS, nagStaleAssignees(), periodSlot(), releaseTick(), runDueWhines() (+8 more)

### Community 161 - "server/tsconfig.json"
Cohesion: 0.50
Nodes (3): extends, include, ../../tsconfig.base.json

### Community 163 - "voteSearch.test-int.ts"
Cohesion: 0.36
Nodes (5): authed(), marker(), setup(), setVotes(), votesSum()

### Community 164 - "M7 Notifications Brief"
Cohesion: 0.50
Nodes (3): Bugmail Composer, Email Preferences, M7 Notifications Brief

### Community 166 - "shared/tsconfig.json"
Cohesion: 0.50
Nodes (3): extends, include, ../../tsconfig.base.json

### Community 175 - "customFieldsParity.test-int.ts"
Cohesion: 0.38
Nodes (4): adminPost(), authed(), LARGE, mkController()

### Community 176 - "bugTemplates.ts"
Cohesion: 0.38
Nodes (5): BugDescriptionInput, formatBugDescription(), GUIDED_PLACEHOLDER_KEYS, GUIDED_SECTIONS, meaningful()

### Community 179 - "infra/params.ts"
Cohesion: 0.40
Nodes (5): INFRA_PARAMS, InfraParams, loadInfraParams(), perRequest, readInfraParams()

### Community 181 - "M4 — Search, lists and reports"
Cohesion: 0.40
Nodes (5): M4 — Search, lists and reports, Wave 19 (depends on 63), Wave 20 (depends on 64–71), Wave 21 (depends on 72–75), Wave 22 (depends on 76–81)

### Community 182 - "enabled.test.ts"
Cohesion: 0.50
Nodes (3): ENV_KEYS, load(), saved

## Knowledge Gaps
- **52 isolated node(s):** `RFC-6238`, `RFC-6238`, `RFC-4180`, `RFC-4180`, `RFC-4180` (+47 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 1314 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **15 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `prisma` connect `src/db.ts` to `createUser`, `rest.ts`, `createApiKeyFor`, `ref_vitest`, `sanityCheck.test-int.ts`, `errors.ts`, `src/db.ts`, `ConflictError`, `ValidationError`, `updateBug`, `bugRepository.ts`, `checker.ts`, `authRepository.ts`, `transport.ts`, `timeTracking.test-int.ts`, `compat.ts`, `customFieldWrite.test-int.ts`, `importWriters.ts`, `ValidationError`, `run.ts`, `importRun.ts`, `ForbiddenError`, `scheduler.ts`, `mfaPersistence.test-int.ts`, `voteSearch.test-int.ts`, `mfaRepository.ts`, `ldapClient.ts`, `bugTokens.ts`, `context.ts`, `customFieldsParity.test-int.ts`, `bugmail.ts`, `params/registry.ts`, `infra/params.ts`, `accountRecovery.test-int.ts`, `radius.ts`, `dependencyRepository.ts`, `mfaPolicy.test-int.ts`, `flagRepository.ts`, `bugExportRepository.ts`, `workflowRepository.ts`, `ldap.ts`, `siteParams.ts`, `services.test-int.ts`, `mfaLockEnforcement.test-int.ts`, `depTree.test-int.ts`, `seeAlsoUpdate.test-int.ts`, `migration20-parity-fields.test-int.ts`, `fidelity.test-int.ts`?**
  _High betweenness centrality (0.070) - this node is a cross-community bridge._
- **Are the 11 inferred relationships involving `insertBug()` (e.g. with `makeBug()` and `makeBug()`) actually correct?**
  _`insertBug()` has 11 INFERRED edges - model-reasoned connections that need verification._
- **What connects `RFC-6238`, `RFC-6238`, `RFC-4180` to the rest of the system?**
  _52 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `src/index.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.07007575757575757 - nodes in this community are weakly interconnected._
- **Why does `canSeeBug()` connect `bugRepository.ts` to `permissions/index.ts`, `Typezilla Parallel Plan — Full Bugzilla 5.2 Parity (pv3)`, `M1–M8 task index (from `docs/plans/pv3-019-parallel-plan.md`)`, `M1 — Security and data model`, `run.ts`, `ForbiddenError`?**
  _High betweenness centrality (0.045) - this node is a cross-community bridge._
- **Should `createUser` be split into smaller, more focused modules?**
  _Cohesion score 0.03770668100551149 - nodes in this community are weakly interconnected._
- **Why does `M1–M8 task index (from `docs/plans/pv3-019-parallel-plan.md`)` connect `M1–M8 task index (from `docs/plans/pv3-019-parallel-plan.md`)` to `Bugzilla 5.2 Parity Matrix — Index`?**
  _High betweenness centrality (0.028) - this node is a cross-community bridge._