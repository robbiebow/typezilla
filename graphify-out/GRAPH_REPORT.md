# Graph Report - typezilla  (2026-11-24)

## Corpus Check
- 679 files · ~440,416 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 12 file(s) not represented in the graph (top: (none) 6, .example 2, .toml 1)

## Summary
- 3797 nodes · 11305 edges · 160 communities (147 shown, 13 thin omitted)
- Extraction: 97% EXTRACTED · 3% INFERRED · 0% AMBIGUOUS · INFERRED: 286 edges (avg confidence: 0.9)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `2eeeac32`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- createUser
- attachmentTools.ts
- cli.ts
- Typezilla Rebuild Plan
- compat.ts
- ConflictError
- src/db.ts
- zod
- ldapClient.ts
- firstParam
- mysql
- rest.ts
- createTaxonomy
- ReportBuilder
- bugs.ts
- actions.ts
- NotFoundError
- ldap.ts
- transport.ts
- mfaRepository.ts
- writers/taxonomy.ts
- dataDriven.ts
- timeTrackingRepository.ts
- services.test-int.ts
- updateBug
- replay.contract.test-int.ts
- attachmentRepository.ts
- writers/customFields.ts
- systemParameterRepository.ts
- xml.ts
- booleanChart.ts
- params/registry.ts
- workflow.ts
- ForbiddenError
- bugmail.ts
- workflow.ts
- e2e/helpers.ts
- steps
- devDependencies
- ValidationError
- seeAlsoRepository.ts
- src/index.ts
- package.json
- seeAlso/index.ts
- radius.ts
- authRepository.ts
- dependencies
- bugs/[id]/page.tsx
- ldapClient.test.ts
- t.ts
- ref_node_fs
- M6 Search and Bug Lists Brief
- Bugzilla 5.2 WebService Method Inventory (M0 task 1c)
- restRoutes
- M2 Importer Implementation Brief
- foldEmail
- reports/page.tsx
- ref_vitest
- siteParams.ts
- importRun.ts
- startMysqlOnceForWorker
- compilerOptions
- Typezilla Status
- Bugzilla 5.2 Parameter Inventory (Reference Only)
- web/package.json
- compilerOptions
- mfaLockEnforcement.test-int.ts
- helpers/db.ts
- Typezilla
- bz52.web
- mfaPersistence.test-int.ts
- cadence.ts
- schemas/customFields.ts
- usersAdmin.ts
- Custom Field EAV Storage
- install.sh
- attachmentTools.ts
- allowBuilds
- shared/package.json
- attachmentBase.ts
- exports
- Typezilla Status
- BugVote Model
- M1–M8 task index (from `docs/plans/pv3-019-parallel-plan.md`)
- search/report.ts
- csv.properties.test.ts
- AGENTS.md
- depTree.test-int.ts
- M0-M1 Implementation Plan
- next
- server/tsconfig.json
- compileChart
- shared/tsconfig.json
- authSecurityHardening.test-int.ts
- FlagType
- pv2-018 Task 8 — Extension / REST compatibility recon
- nav/registry.ts
- MysqlSourceReader
- Breaking Next.js Changes Warning
- Agent Model Pins
- Test Gate Commands
- run/page.tsx
- schemas/bug.ts
- migration29-user-locale.test-int.ts
- product.ts
- M7 Notifications Brief
- m1Attachments.test.ts
- adminUsers.test.ts
- migration31-auth-provider.test-int.ts
- mfaPolicy.test-int.ts
- bugRepository.ts
- ValidationError
- server.ts
- createUser
- importPrivateActivity.test-int.ts
- importWriters.ts
- bugExportRepository.ts
- mfa.test-int.ts
- API contract harness (Bugzilla 5.2 parity)
- api.ts
- schemas/flag.ts
- flagTypeAdmin.test-int.ts
- openapi.test-int.ts
- bugs/page.tsx
- releaseCheck.ts
- buildCustomFieldsSchema.test.ts
- flagRepository.ts
- markdown.ts
- bugTemplates.ts
- Bugzilla 5.2 Parity Matrix — Index
- fidelity.test-int.ts
- run.ts
- pagination.ts
- getDatabaseUrl
- fieldValues.ts
- feature.ts
- votes.test.ts
- Importer fidelity harness (M0 task 3)
- voteSearch.test-int.ts
- bugGroupsDerivedRead.test-int.ts
- bugzilla-5.2-matrix.md
- noDefaultExport.ts
- noItems.ts
- whineSchema.test-int.ts
- web/src/i18n/index.ts
- catalogReferences.test.ts
- runtimeContracts.test.ts
- shadowDb.ts
- actorContext.ts
- scheduler.ts
- whines.ts
- Typezilla Parallel Plan — Full Bugzilla 5.2 Parity (pv3)
- impersonation.test.ts
- ref_node_url
- scripts
- permissions/index.ts
- massChange.ts
- columns.test.ts

## God Nodes (most connected - your core abstractions)
1. `prisma` - 191 edges
2. `createUser()` - 190 edges
3. `createTaxonomy()` - 169 edges
4. `insertBug()` - 149 edges
5. `createGroupRow()` - 124 edges
6. `NotFoundError` - 123 edges
7. `ValidationError` - 119 edges
8. `buildApp()` - 117 edges
9. `addToGroup()` - 105 edges
10. `restRoutes()` - 94 edges

## Surprising Connections (you probably didn't know these)
- `3.1 Deltas that are *bugs waiting to happen* (not just shape)` --references--> `updateBug()`  [INFERRED]
  docs/plans/pv2-018-extension-compat-recon.md → apps/server/src/repositories/bugRepository.ts
- `Recon already done (paste into task prompts where noted)` --references--> `Session`  [INFERRED]
  docs/plans/pv2-018-parallel-plan.md → apps/server/src/auth/paramAuth.ts
- `Remaining review follow-ups` --references--> `BugChildTable`  [INFERRED]
  docs/plans/pv3-019-execution.md → apps/server/src/sanity/queries.ts
- `Remaining review follow-ups` --references--> `BugIdColumn`  [INFERRED]
  docs/plans/pv3-019-execution.md → apps/server/src/sanity/queries.ts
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

## Communities (160 total, 13 thin omitted)

### Community 0 - "createUser"
Cohesion: 0.04
Nodes (40): FIXTURES_DIR, SeedContext, SEEDS, seedUser(), createApiKeyFor(), createUser(), authed(), authHeaders() (+32 more)

### Community 1 - "attachmentTools.ts"
Cohesion: 0.09
Nodes (25): byteLength(), diffPostImages(), displayPath(), escapeHtml(), fileKey(), FileState, hunkHeader(), InterdiffOptions (+17 more)

### Community 2 - "cli.ts"
Cohesion: 0.06
Nodes (35): CliDeps, defaultSource(), errorText(), issueLines(), Out, printReport(), runCli(), Source (+27 more)

### Community 3 - "Typezilla Rebuild Plan"
Cohesion: 0.09
Nodes (18): Permission Engine Design, Typezilla Rebuild Plan, Monorepo Layout, Test Strategy, Bug Workflow State Machine, M2 Identity and Sessions Brief, Permission Property Invariants, M3 Permission Engine Brief (+10 more)

### Community 4 - "compat.ts"
Cohesion: 0.12
Nodes (42): logout(), listCc(), withKeywords(), body(), bugNames(), COMPAT_COLUMNS, compatRoutes(), parseIdOrAlias() (+34 more)

### Community 5 - "ConflictError"
Cohesion: 0.07
Nodes (64): ConflictError, NotFoundError, mapAliasConflict(), createClassification(), deleteClassification(), listClassifications(), updateClassification(), assertComponent() (+56 more)

### Community 6 - "src/db.ts"
Cohesion: 0.08
Nodes (21): adapter, CORE_GROUPS, ensureCoreGroups(), primary, prisma, runSeed(), updateBug(), addComment() (+13 more)

### Community 7 - "zod"
Cohesion: 0.07
Nodes (47): headerName(), headerValue(), resolveEnvUser(), USER_SELECT, runWithActor(), fastify, FastifyRequest, requireAuth() (+39 more)

### Community 8 - "ldapClient.ts"
Cohesion: 0.15
Nodes (19): bind(), boundConnections, cacheKey(), Connection, encodeLength(), enumerated(), integer(), ldapMessage() (+11 more)

### Community 9 - "firstParam"
Cohesion: 0.13
Nodes (37): ActivatePage(), Classification, ClassificationsPage(), CustomFieldsPage(), Named, FlagTypesPage(), Keyword, KeywordsPage() (+29 more)

### Community 10 - "mysql"
Cohesion: 0.05
Nodes (37): context, dockerfile, mailpit, mysql, DATABASE_URL, HOST, MYSQL_DATABASE, MYSQL_PASSWORD (+29 more)

### Community 11 - "rest.ts"
Cohesion: 0.04
Nodes (41): listFieldValues(), listKeywords(), listWhines(), AttachmentUpload, readAttachmentUpload(), addCommentBody, createWhineBody, csvExportQuery (+33 more)

### Community 12 - "createTaxonomy"
Cohesion: 0.05
Nodes (47): createComponent(), createProduct(), createTaxonomy(), insertBug(), authorOwnsAttachment(), editorAuthoredAttachmentOnOthersBug(), insertAttachment(), spies (+39 more)

### Community 13 - "ReportBuilder"
Cohesion: 0.06
Nodes (23): EntityCounts, ImportReport, ImportWarning, ReportBuilder, loadParamsWriter(), loadValuesTransform(), loadValuesWriter(), statusRows (+15 more)

### Community 14 - "bugs.ts"
Cohesion: 0.08
Nodes (28): ACTIVITY_FIELD_NAMES, ActivityLookups, ActivityRow, EMAIL_FIELDS, mapActivity(), BugRow, attachIdFromExtraData(), CommentRow (+20 more)

### Community 15 - "actions.ts"
Cohesion: 0.13
Nodes (53): addCcAction(), addCommentAction(), addDependencyAction(), adminCrud(), adoptSessionCookie(), controlField(), createBugAction(), createClassificationAction() (+45 more)

### Community 16 - "NotFoundError"
Cohesion: 0.09
Nodes (33): WorkflowError, addDependency(), applyCreateDependencies(), buildDirectionTree(), deepestLevel(), DependencyTree, DependencyTreeNode, DependencyTreeOptions (+25 more)

### Community 17 - "ldap.ts"
Cohesion: 0.12
Nodes (19): filterAttributes(), LdapFilter, matchesFilter(), parseLdapFilter(), parseOne(), unescapeValue(), values(), attribute() (+11 more)

### Community 18 - "transport.ts"
Cohesion: 0.07
Nodes (41): claimable(), createEnvTransport(), deliver(), flushMailQueue(), getTransport(), isOn(), readParam(), send() (+33 more)

### Community 19 - "mfaRepository.ts"
Cohesion: 0.12
Nodes (36): base32Decode(), base32Encode(), generateTotpSecret(), otpauthUrl(), totpAt(), RFC-6238, verifyTotp(), verifyTotpStep() (+28 more)

### Community 20 - "writers/taxonomy.ts"
Cohesion: 0.12
Nodes (18): mapControlValue(), diffVisibility(), GroupControlRow, mapGroupControl(), ClassificationRow, mapClassification(), Named, TaxonomyInput (+10 more)

### Community 21 - "dataDriven.ts"
Cohesion: 0.09
Nodes (27): assertNoStrandedBugs(), findTransition(), getWorkflowDefinition(), pairKey(), saveWorkflowDefinition(), WorkflowDb, Delegation outcomes, DEFAULT_WORKFLOW (+19 more)

### Community 22 - "timeTrackingRepository.ts"
Cohesion: 0.08
Nodes (41): BugListQuery, clauseToCondition(), compileBugWhere(), keywordNames(), listBugs(), ListBugsOptions, orderByInput(), CustomFieldView (+33 more)

### Community 23 - "services.test-int.ts"
Cohesion: 0.12
Nodes (5): resolveWorkerId(), ENV_VARS, PARAMS, radiusAccept(), startRadiusServer()

### Community 24 - "updateBug"
Cohesion: 0.13
Nodes (16): castVote(), CastVoteResult, getVoteState(), mapTxError(), removeVote(), VoteState, expectTotalsInSync(), reloadBug() (+8 more)

### Community 25 - "replay.contract.test-int.ts"
Cohesion: 0.17
Nodes (14): ContractCase, ContractFixture, loadFixtures(), normalizeVolatile(), typezillaPath(), VOLATILE, VOLATILE_KEYS, ADMIN (+6 more)

### Community 26 - "attachmentRepository.ts"
Cohesion: 0.09
Nodes (27): assertAttachmentSize(), createAttachment(), FIELD_NAMES, markObsolete(), setObsolete(), updateAttachment(), UpdateAttachmentPatch, makeBugs() (+19 more)

### Community 27 - "writers/customFields.ts"
Cohesion: 0.09
Nodes (23): existing(), ids(), runPreflight(), SourceReader, CustomFieldType, inferType(), isBoolean(), isDate() (+15 more)

### Community 28 - "systemParameterRepository.ts"
Cohesion: 0.05
Nodes (46): clearSentMails(), getSentMails(), MailTransport, sentMails, cachedValues, setSystemParameter(), changeEmail(), post() (+38 more)

### Community 29 - "xml.ts"
Cohesion: 0.09
Nodes (35): ATTACHMENT_CONTAINERS, ATTACHMENT_SCALARS, AttachmentRow, BUG_CONTAINERS, BUG_SCALARS, BugRow, buildTree(), CcRow (+27 more)

### Community 30 - "booleanChart.ts"
Cohesion: 0.18
Nodes (14): BooleanChartGroup, BugWhere, compileCondition(), compileCustomCondition(), conditionSchema, customEqualsLeaf(), customRangeLeaf(), Operator (+6 more)

### Community 31 - "params/registry.ts"
Cohesion: 0.12
Nodes (16): planParameters(), writeParameters(), invalidateParameterCache(), loadParamsTransform(), PARAM_NAMES, PARAM_PANELS, PARAM_REGISTRY, PARAMS (+8 more)

### Community 32 - "workflow.ts"
Cohesion: 0.07
Nodes (21): BugLookups, mapBug(), mapBugTime(), KNOWN_RESOLUTIONS, KNOWN_STATUSES, mapResolution(), mapStatus(), STATUS_MAP (+13 more)

### Community 33 - "ForbiddenError"
Cohesion: 0.15
Nodes (20): applyRegistrationPolicy(), Complexity, COMPLEXITY_RULES, configuredComplexity(), parseRegexpParam(), ldapOverrides(), ForbiddenError, assertAttachmentVisible() (+12 more)

### Community 34 - "bugmail.ts"
Cohesion: 0.03
Nodes (45): WatchError, bugAfterUpdate, BugAfterUpdateContext, bugBeforeUpdate, BugBeforeUpdateContext, HookHandler, hooks, HookUnregister (+37 more)

### Community 35 - "workflow.ts"
Cohesion: 0.19
Nodes (13): CONTROL_VALUES, flattenGroups(), GroupGroupRow, GroupRow, mapGroup(), mapGroupName(), UserGroupRow, mapUser() (+5 more)

### Community 36 - "e2e/helpers.ts"
Cohesion: 0.11
Nodes (10): ADMIN, API, loginAs(), PASSWORD, USER, bugIds, bugIds, db() (+2 more)

### Community 37 - "steps"
Cohesion: 0.15
Nodes (16): runs-on, steps, jobs, e2e, test, name, on, pull_request (+8 more)

### Community 38 - "devDependencies"
Cohesion: 0.17
Nodes (12): devDependencies, @apidevtools/swagger-parser@^13.1.0, mysql-memory-server@^1.17.0, @types/bcrypt@^6.0.0, @types/nodemailer@^8.0.2, typescript@^5.9.3, vitest@^5.0.5, typescript (+4 more)

### Community 39 - "ValidationError"
Cohesion: 0.08
Nodes (42): ValidationError, addCustomFieldOption(), afterValue(), assertField(), assertProductsExist(), assertVisibilityControl(), beforeValue(), createCustomField() (+34 more)

### Community 40 - "seeAlsoRepository.ts"
Cohesion: 0.10
Nodes (45): currentActor(), ActivityChange, activityEntry(), activityValue(), recordActivity(), applyCreateParams(), createBug(), paramFlag() (+37 more)

### Community 41 - "src/index.ts"
Cohesion: 0.08
Nodes (16): VERSION, createAttachmentSchema, EditCommentInput, editCommentSchema, ListCommentsQuery, listCommentsQuerySchema, addMemberSchema, createGroupSchema (+8 more)

### Community 42 - "package.json"
Cohesion: 0.12
Nodes (17): devDependencies, typescript@^5.9.3, vitest@^5.0.5, typescript, vitest, name, packageManager, private (+9 more)

### Community 43 - "seeAlso/index.ts"
Cohesion: 0.26
Nodes (12): classifyTracker(), invalid(), isSeeAlsoUrl(), NormalizedSeeAlsoUrl, normalizeSeeAlsoUrl(), positiveInt(), seeAlsoMutationBodySchema, seeAlsoReplacementSchema (+4 more)

### Community 44 - "radius.ts"
Cohesion: 0.15
Nodes (18): INVALID_CREDENTIALS, isLocalAccount(), signInDirectoryAccount(), authenticateRadius(), loginInput, RadiusConfig, attribute(), hidePassword() (+10 more)

### Community 45 - "authRepository.ts"
Cohesion: 0.09
Nodes (47): loginPasswordNeedsChange(), sessionCookieSettings(), activateUser(), AUTH_PROVIDER_LOCAL, bcryptRounds(), confirmEmailChange(), createApiKey(), forgotPassword() (+39 more)

### Community 46 - "dependencies"
Cohesion: 0.08
Nodes (32): dependencies, bcrypt@^6.0.0, fastify@^5.12.7, @fastify/cookie@^11.1.3, @fastify/multipart@^10.1.5, @fastify/rate-limit@^11.2.1, @fastify/swagger@^9.9.2, @fastify/swagger-ui@^6.1.2 (+24 more)

### Community 47 - "bugs/[id]/page.tsx"
Cohesion: 0.07
Nodes (35): CustomFieldInputs(), Comment(), CommentBody(), CommentData, EDITABLE_RESOLUTIONS, EditBug, EditForm(), EditProductOption (+27 more)

### Community 48 - "ldapClient.test.ts"
Cohesion: 0.33
Nodes (12): encodeLength(), enumerated(), ldapMessage(), ldapResult(), octetString(), parseChildren(), parseTlv(), SearchEvent (+4 more)

### Community 49 - "t.ts"
Cohesion: 0.14
Nodes (12): Catalog, catalog, en, localeSchema, SUPPORTED_LOCALES, UserLocale, mailCatalog, mailEn (+4 more)

### Community 50 - "ref_node_fs"
Cohesion: 0.08
Nodes (17): FeatureRouteModule, featureRoutes(), loadFeatureRouteModules(), fixtureDir, findForbiddenImports(), IMPORT_DIR, specifiers(), tsFiles() (+9 more)

### Community 51 - "M6 Search and Bug Lists Brief"
Cohesion: 0.15
Nodes (9): Whine Scheduler, Boolean Chart Query Builder, CSV Export Function, Quicksearch Parser, Saved Searches, M6 Search and Bug Lists Brief, CSV Export, Grouped-Count Reports (+1 more)

### Community 52 - "Bugzilla 5.2 WebService Method Inventory (M0 task 1c)"
Cohesion: 0.15
Nodes (13): Bugzilla 5.2 WebService Method Inventory (M0 task 1c), Bugzilla::WebService::Bug, Bugzilla::WebService::BugUserLastVisit, Bugzilla::WebService::Bugzilla, Bugzilla::WebService::Classification, Bugzilla::WebService::Component, Bugzilla::WebService::FlagType, Bugzilla::WebService::Group (+5 more)

### Community 53 - "restRoutes"
Cohesion: 0.11
Nodes (26): addCc(), removeCc(), bugVersionIn(), getBugVersion(), midairCollision(), withCustomFields(), withMyVote(), editComment() (+18 more)

### Community 54 - "M2 Importer Implementation Brief"
Cohesion: 0.18
Nodes (9): Bugzilla 5 Test Fixture, Golden Import Snapshot, ImportMap Id Mapping, Import Report, M2 Importer Implementation Brief, M2 Outcome Notes, Import Preflight Checks, Source Charset Modes (+1 more)

### Community 55 - "foldEmail"
Cohesion: 0.12
Nodes (24): foldEmail(), FlagRow, FlagTargetRow, FlagTypeRow, mapFlag(), mapFlagType(), Condition, convertSavedSearch() (+16 more)

### Community 56 - "reports/page.tsx"
Cohesion: 0.25
Nodes (8): GROUP_BY_FIELDS, Report, ReportGroup, ReportsPage(), SavedSearch, TimeReport, TimeReportGroup, barWidth()

### Community 57 - "ref_vitest"
Cohesion: 0.09
Nodes (28): buildApp(), firstHeader(), loggerConfig(), normalize(), resolveClientIp(), createSessionFor(), loginAs(), attachmentFixture() (+20 more)

### Community 58 - "siteParams.ts"
Cohesion: 0.21
Nodes (12): DISPLAY_PARAMS, escapeHtml(), fastify, FastifyRequest, isAdmin(), maskEmails(), pathOf(), PUBLIC_PREFIXES (+4 more)

### Community 59 - "importRun.ts"
Cohesion: 0.09
Nodes (28): failingSource(), fakeSource(), FakeSourceOptions, fullColumns(), Row, SchemaColumn, FROZEN, importOptions() (+20 more)

### Community 60 - "startMysqlOnceForWorker"
Cohesion: 0.06
Nodes (37): FIXTURE_DIR, fixtureDbName(), loadBugzillaFixture(), scratchDbName(), startMysqlOnceForWorker(), BRIEF_TABLES, Fixture, load() (+29 more)

### Community 61 - "compilerOptions"
Cohesion: 0.18
Nodes (10): compilerOptions, allowJs, incremental, jsx, moduleResolution, plugins, exclude, extends (+2 more)

### Community 62 - "Typezilla Status"
Cohesion: 0.29
Nodes (4): Ops 015 Harness and Hygiene, Phase 5 Cost Results, Parallel Integration Suite, Per-worker Database Schemas

### Community 63 - "Bugzilla 5.2 Parameter Inventory (Reference Only)"
Cohesion: 0.11
Nodes (19): Bugzilla 5.2 Parameter Inventory (Reference Only), Counts, Panel: Admin (`Bugzilla/Config/Admin.pm`, sortkey 200) — 4 parameters, Panel: Advanced (`Bugzilla/Config/Advanced.pm`, sortkey 1700) — 4 parameters, Panel: Attachment (`Bugzilla/Config/Attachment.pm`, sortkey 400) — 5 parameters, Panel: Auth (`Bugzilla/Config/Auth.pm`, sortkey 300) — 14 parameters, Panel: BugChange (`Bugzilla/Config/BugChange.pm`, sortkey 500) — 7 parameters, Panel: BugFields (`Bugzilla/Config/BugFields.pm`, sortkey 600) — 10 parameters (+11 more)

### Community 64 - "web/package.json"
Cohesion: 0.10
Nodes (25): dependencies, next@^16.4.6, react@^19.3.1, react-dom@^19.3.1, @typezilla/shared@workspace:*, devDependencies, mysql2@^3.24.6, @playwright/test@^1.64.1 (+17 more)

### Community 65 - "compilerOptions"
Cohesion: 0.20
Nodes (9): compilerOptions, esModuleInterop, forceConsistentCasingInFileNames, module, moduleResolution, noEmit, skipLibCheck, strict (+1 more)

### Community 66 - "mfaLockEnforcement.test-int.ts"
Cohesion: 0.12
Nodes (19): base32Decode(), codeFor(), enrollAndActivate(), lockOutViaWrongTotp(), passwordLoginForMfa(), post(), STEP, T0 (+11 more)

### Community 67 - "helpers/db.ts"
Cohesion: 0.15
Nodes (17): bootStandalone(), bootWorkerDb(), defaultDeps, MySQLDB, schemaNameForWorker(), schemaNameFromUrl(), SqlConnection, truncateAll() (+9 more)

### Community 68 - "Typezilla"
Cohesion: 0.22
Nodes (3): Bugzilla 5 Importer, Custom Fields, Typezilla

### Community 69 - "bz52.web"
Cohesion: 0.09
Nodes (22): context, dockerfile, build, environment, image, tmpfs, volumes, build (+14 more)

### Community 70 - "mfaPersistence.test-int.ts"
Cohesion: 0.08
Nodes (24): TestUser, base32Decode(), codeFor(), enrollAndActivate(), passwordLoginForMfa(), post(), STEP, T0 (+16 more)

### Community 71 - "cadence.ts"
Cohesion: 0.27
Nodes (7): isDue(), isoDayOfWeek(), nextDueAfter(), slotOn(), WhineScheduleSpec, daily, load()

### Community 72 - "schemas/customFields.ts"
Cohesion: 0.13
Nodes (15): CUSTOM_FIELD_TYPES, CustomFieldInput, customFieldInputSchema, customFieldNameSchema, CustomFieldOptionInput, customFieldOptionInputSchema, CustomFieldType, customFieldTypeSchema (+7 more)

### Community 73 - "usersAdmin.ts"
Cohesion: 0.15
Nodes (21): getSetting(), getSettingValue(), listSettings(), SELECT, setSettingDefault(), present(), searchUsers(), SELECT (+13 more)

### Community 74 - "Custom Field EAV Storage"
Cohesion: 0.29
Nodes (5): M3 Custom Fields, Runtime Zod Schema Builder, Custom Field EAV Storage, M3 Custom Fields Implementation Brief, M3 Outcome Notes

### Community 75 - "install.sh"
Cohesion: 0.52
Nodes (6): die(), info(), prompt(), install.sh script, success(), warn()

### Community 76 - "attachmentTools.ts"
Cohesion: 0.24
Nodes (15): CodedHttpError, getAttachment(), listAttachments(), isInsider(), getSystemParameterValuesFresh(), assertAttachmentVisible(), attachmentMeta(), attachmentToolsRoutes() (+7 more)

### Community 77 - "allowBuilds"
Cohesion: 0.29
Nodes (6): allowBuilds, bcrypt, esbuild, prisma, @prisma/engines, packages

### Community 78 - "shared/package.json"
Cohesion: 0.13
Nodes (16): dependencies, zod@^4.6.7, devDependencies, fast-check@^4.10.2, @types/node@^26.6.6, typescript@^5.9.3, name, private (+8 more)

### Community 79 - "attachmentBase.ts"
Cohesion: 0.22
Nodes (13): AttachmentBaseConfig, AttachmentBaseRequest, buildAppBaseRedirect(), buildAttachmentBaseRedirect(), DEFAULT_PORTS, isAttachmentBaseHost(), sameHost(), splitHost() (+5 more)

### Community 80 - "exports"
Cohesion: 0.17
Nodes (12): exports, ./i18n, ./import/xml, ./params, ./patch, ./permissions, ./permissions/bugVisibility, ./search (+4 more)

### Community 81 - "Typezilla Status"
Cohesion: 0.17
Nodes (11): M1 Parity Fields and Audit Completeness, M2 Bugzilla 5 Importer, M4 Reports and Whining, M5 Voting, Post-v1 Implementation Plan, M4 Outcome Notes, M4 Reports and Whining Brief, M5 Review Follow-ups (+3 more)

### Community 83 - "M1–M8 task index (from `docs/plans/pv3-019-parallel-plan.md`)"
Cohesion: 0.20
Nodes (10): M0 — Specification and harnesses (tasks 1–7), M1–M8 task index (from `docs/plans/pv3-019-parallel-plan.md`), M1 — Security and data model (tasks 8–21), M2 — Admin configuration (tasks 22–44), M3 — Bug features (tasks 45–63), M4 — Search, lists and reports (tasks 64–82), M5 — Mail (tasks 83–94), M6 — API contracts (tasks 95–107) (+2 more)

### Community 84 - "search/report.ts"
Cohesion: 0.16
Nodes (10): FieldDef, ChartField, FIELDS, isField(), parseQuickSearch(), SearchClause, GROUP_BY_FIELDS, GROUPABLE_CUSTOM_TYPES (+2 more)

### Community 85 - "csv.properties.test.ts"
Cohesion: 0.23
Nodes (6): bugsToCSV(), cell(), RFC-4180, cell, RFC-4180, RFC-4180

### Community 87 - "depTree.test-int.ts"
Cohesion: 0.36
Nodes (7): configureDot(), link(), makeBugs(), makeFakeDot(), restrictedDependencyFixture(), threeLevelChain(), twoDeepChain()

### Community 88 - "M0-M1 Implementation Plan"
Cohesion: 0.29
Nodes (5): M0-M1 Implementation Brief, mysql-memory-server Integration Testing, BugActivity Audit Rows, M0-M1 Implementation Plan, truncateAll Per-test Reset

### Community 89 - "next"
Cohesion: 0.07
Nodes (18): config, BugTreePage(), DependencyTree, TreeBranch(), TreeNode, TreeControls(), GET(), EditBugSnapshot (+10 more)

### Community 90 - "server/tsconfig.json"
Cohesion: 0.50
Nodes (3): extends, include, ../../tsconfig.base.json

### Community 91 - "compileChart"
Cohesion: 0.15
Nodes (12): booleanChartSchema, CHART_FIELDS, compileChart(), OPERATORS, one(), single(), one(), single() (+4 more)

### Community 92 - "shared/tsconfig.json"
Cohesion: 0.50
Nodes (3): extends, include, ../../tsconfig.base.json

### Community 93 - "authSecurityHardening.test-int.ts"
Cohesion: 0.24
Nodes (9): base32Decode(), codeFor(), enrollAndActivate(), passwordLoginForMfa(), post(), STEP, T0, totpAt() (+1 more)

### Community 94 - "FlagType"
Cohesion: 0.32
Nodes (8): FlagType, Component, Named, Bug, Fragment summary, Owning-task mapping (plan `docs/plans/pv3-019-parallel-plan.md`), Summary, Transport surface notes

### Community 95 - "pv2-018 Task 8 — Extension / REST compatibility recon"
Cohesion: 0.10
Nodes (20): MidairCollisionError, errorEnvelope(), HttpError, registerErrorEnvelope(), showsDebug(), toStatus(), getSystemParameter(), 1.2 `/rest/*` in `apps/server/src/routes/products.ts` (+12 more)

### Community 96 - "nav/registry.ts"
Cohesion: 0.36
Nodes (6): navItems, loadNavItems(), NavItemModule, navItemsFor(), NavAudience, NavItem

### Community 97 - "MysqlSourceReader"
Cohesion: 0.25
Nodes (4): isCfName(), MysqlSourceReader, q(), SchemaInfo

### Community 102 - "run/page.tsx"
Cohesion: 0.18
Nodes (11): AttachmentPage(), SiblingPatch, ToolAttachment, ToolsResponse, BugRow, RunSavedSearchPage(), BugRow, SearchPage() (+3 more)

### Community 103 - "schemas/bug.ts"
Cohesion: 0.12
Nodes (8): alias, CreateBugInput, createBugSchema, isoDate, timeInputSchema, validPayload, base, validBug

### Community 104 - "migration29-user-locale.test-int.ts"
Cohesion: 0.40
Nodes (5): dirs(), migrateAll(), MIGRATIONS_DIR, SCHEMA_FILE, SCRATCH_DB

### Community 105 - "product.ts"
Cohesion: 0.31
Nodes (6): createProductSchema, groupControlSchema, productGroupControlSchema, votePolicySchema, BugVoteCount, castVoteSchema

### Community 106 - "M7 Notifications Brief"
Cohesion: 0.50
Nodes (3): Bugmail Composer, Email Preferences, M7 Notifications Brief

### Community 107 - "m1Attachments.test.ts"
Cohesion: 0.21
Nodes (8): AttachmentRow, mapAttachment(), AttachmentInput, writeAttachment(), harness(), lookups, lookups, row

### Community 108 - "adminUsers.test.ts"
Cohesion: 0.25
Nodes (6): ADMIN, adminSession, db, inject(), plebSession, USER

### Community 109 - "migration31-auth-provider.test-int.ts"
Cohesion: 0.40
Nodes (5): dirs(), migrateAll(), MIGRATIONS_DIR, SCHEMA_FILE, SCRATCH_DB

### Community 110 - "mfaPolicy.test-int.ts"
Cohesion: 0.23
Nodes (11): base32Decode(), codeFor(), createAdmin(), enrollAndActivate(), post(), put(), requireMfa(), STEP (+3 more)

### Community 111 - "bugRepository.ts"
Cohesion: 0.05
Nodes (43): InvalidReferenceError, runBugAfterUpdateHooks(), applyBugUpdate(), assertChangeParams(), assertGroupChangeAllowed(), assertMilestoneInProduct(), assertMoveAllowed(), assertOk() (+35 more)

### Community 112 - "ValidationError"
Cohesion: 0.09
Nodes (25): AuthProvider, fastify, FastifyInstance, getAuthProvider(), ldapEnvConfig(), parseRoleMap(), LDAP_PARAMS, RADIUS_PARAMS (+17 more)

### Community 113 - "server.ts"
Cohesion: 0.09
Nodes (17): SEED_PASSWORD, StartOptions, startServer(), startMysqlOnce(), Running, flushMailQueue, Running, API_PORT (+9 more)

### Community 114 - "createUser"
Cohesion: 0.05
Nodes (44): listActivity(), addToGroup(), createGroupRow(), setControl(), Taxonomy, setup(), resolvedDuplicate(), seed() (+36 more)

### Community 115 - "importPrivateActivity.test-int.ts"
Cohesion: 0.20
Nodes (6): fixtureSql(), runFixtureImport(), readSource(), Fixture, importedFixture(), fullImport()

### Community 116 - "importWriters.ts"
Cohesion: 0.13
Nodes (28): bugBatch(), Ctx, fetchFixtureBlob(), FIXTURE_BLOBS, importAttachments(), importBugs(), importTaxonomy(), importThroughBugs() (+20 more)

### Community 117 - "bugExportRepository.ts"
Cohesion: 0.18
Nodes (16): ActivityRow, AttachmentRow, CommentRow, findBug(), isInsider(), loadBugExport(), getVisibleProductIds(), isTimeActivityField() (+8 more)

### Community 118 - "mfa.test-int.ts"
Cohesion: 0.27
Nodes (9): base32Decode(), codeFor(), enrollAndActivate(), passwordLoginForMfa(), post(), STEP, T0, totpAt() (+1 more)

### Community 119 - "API contract harness (Bugzilla 5.2 parity)"
Cohesion: 0.33
Nodes (5): API contract harness (Bugzilla 5.2 parity), Fixtures, Layout, Recording fixtures from the live 5.2 reference, Running the replay (offline, deterministic)

### Community 120 - "api.ts"
Cohesion: 0.16
Nodes (15): GET(), GET(), ImpersonationBanner(), metadata, RootLayout(), ProfilePage(), POST(), POST() (+7 more)

### Community 121 - "schemas/flag.ts"
Cohesion: 0.43
Nodes (5): CreateFlagTypeInput, createFlagTypeSchema, FlagStatus, flagStatusSchema, setFlagSchema

### Community 122 - "flagTypeAdmin.test-int.ts"
Cohesion: 0.28
Nodes (5): createVersion(), anyVersion(), authed(), makeGroupedType(), makeType()

### Community 123 - "openapi.test-int.ts"
Cohesion: 0.40
Nodes (3): collectEnumValues(), EXPECTED, @apidevtools/swagger-parser

### Community 124 - "bugs/page.tsx"
Cohesion: 0.33
Nodes (7): BugRow, MassChangeTable(), PRIORITIES, BUG_SORTS, BugListPage(), toInt(), react

### Community 125 - "releaseCheck.ts"
Cohesion: 0.29
Nodes (9): CacheConfig, cacheGet(), cacheKey(), cacheSet(), exchange(), pickServer(), fetchText(), lastAttempt (+1 more)

### Community 126 - "buildCustomFieldsSchema.test.ts"
Cohesion: 0.20
Nodes (10): buildCustomFieldsSchema(), isClear(), all, create(), due, flag, tags, team (+2 more)

### Community 127 - "flagRepository.ts"
Cohesion: 0.27
Nodes (13): addFlagExclusion(), addFlagInclusion(), addTarget(), FlagTypePatch, removeFlagExclusion(), removeFlagInclusion(), removeTarget(), TargetList (+5 more)

### Community 128 - "markdown.ts"
Cohesion: 0.20
Nodes (10): codeToken(), escapeHtml(), isBlockStart(), renderBlocks(), renderCommentMarkdown(), renderInline(), renderLinks(), stripDangerousMarkup() (+2 more)

### Community 129 - "bugTemplates.ts"
Cohesion: 0.38
Nodes (5): BugDescriptionInput, formatBugDescription(), GUIDED_PLACEHOLDER_KEYS, GUIDED_SECTIONS, meaningful()

### Community 130 - "Bugzilla 5.2 Parity Matrix — Index"
Cohesion: 0.40
Nodes (5): Assessment progress, Bugzilla 5.2 Parity Matrix — Index, Owning milestone/task explanation, Scope definitions, Status of this index

### Community 131 - "fidelity.test-int.ts"
Cohesion: 0.29
Nodes (4): SQL_PATH, statusMappings, targetRows(), targetTables()

### Community 132 - "run.ts"
Cohesion: 0.09
Nodes (34): PreflightError, DRY_RUN_TABLES, ImportStageError, runImport(), mapFlagTarget(), mapGroupInheritance(), MappedSeeAlso, mapSeeAlso() (+26 more)

### Community 133 - "pagination.ts"
Cohesion: 0.40
Nodes (4): MAX_PAGE_SIZE, paginated(), Pagination, paginationSchema

### Community 134 - "getDatabaseUrl"
Cohesion: 0.50
Nodes (3): prisma@^7.10.1, getDatabaseUrl(), prisma

### Community 135 - "fieldValues.ts"
Cohesion: 0.38
Nodes (5): EDITABLE_FIELD_NAMES, EditableFieldName, editableFieldNameSchema, FieldValueInput, fieldValueInputSchema

### Community 137 - "votes.test.ts"
Cohesion: 0.39
Nodes (4): canCast(), exceedsBudget(), remainingBudget(), shouldAutoConfirm()

### Community 138 - "Importer fidelity harness (M0 task 3)"
Cohesion: 0.40
Nodes (4): Current state: MINIMAL DEV FIXTURE (intentionally red), Importer fidelity harness (M0 task 3), Regenerating the reference dump, Running

### Community 139 - "voteSearch.test-int.ts"
Cohesion: 0.36
Nodes (5): authed(), marker(), setup(), setVotes(), votesSum()

### Community 140 - "bugGroupsDerivedRead.test-int.ts"
Cohesion: 0.05
Nodes (29): createSavedSearch(), createWhine(), assignBugToGroup(), createBugGroupRow(), restrictedPairFixture(), seedDueWhineOn(), authed(), cleanupProductIds (+21 more)

### Community 141 - "bugzilla-5.2-matrix.md"
Cohesion: 0.22
Nodes (4): Bugzilla 5.2 Reference Inventory — CGI Scripts, email_in.pl, and User Settings, Root CGI scripts and email_in.pl, Row counts, User setting definitions

### Community 144 - "whineSchema.test-int.ts"
Cohesion: 0.50
Nodes (4): dirs(), migrateAll(), MIGRATIONS_DIR, SCRATCH_DB

### Community 145 - "web/src/i18n/index.ts"
Cohesion: 0.70
Nodes (3): FeatureCatalog, loadFeatureCatalogs(), mergeFeatureCatalogs()

### Community 146 - "catalogReferences.test.ts"
Cohesion: 0.50
Nodes (4): here, referencedKeys(), SRC_ROOTS, tsFiles()

### Community 148 - "shadowDb.ts"
Cohesion: 0.17
Nodes (14): registerInfraEffects(), INFRA_PARAMS, InfraParams, loadInfraParams(), perRequest, readInfraParams(), clients, closeShadowClients() (+6 more)

### Community 153 - "scheduler.ts"
Cohesion: 0.06
Nodes (33): ImportMap, InMemoryImportMap, getPreferencesForUsers(), buildWhineMail(), BuildWhineMailInput, MAIL_ROW_CAP, WhineRow, claimTick() (+25 more)

### Community 156 - "Typezilla Parallel Plan — Full Bugzilla 5.2 Parity (pv3)"
Cohesion: 0.04
Nodes (45): M0 — Specification and harnesses, M2 — Admin configuration, M3 — Bug features, M4 — Search, lists and reports, M5 — Mail, M6 — API contracts, M7 — Importer and XML completeness, M8 — Final checks (+37 more)

### Community 157 - "impersonation.test.ts"
Cohesion: 0.25
Nodes (6): ADMIN, adminSession, db, impersonationSession, inject(), TARGET

### Community 158 - "ref_node_url"
Cohesion: 0.13
Nodes (12): dirs(), migrateAll(), MIGRATIONS_DIR, SCHEMA_FILE, SCRATCH_DB, readme, FIXTURE_README, README (+4 more)

### Community 159 - "scripts"
Cohesion: 0.40
Nodes (5): scripts, dev, import, seed, test:integration

### Community 168 - "permissions/index.ts"
Cohesion: 0.07
Nodes (33): M1 — Security and data model, Wave 2 (depends on 3, 5, 7), Wave 3 (depends on 8–13), Wave 4 (depends on 14, 15), Wave 5 (depends on 17), Wave 6 (depends on 16–20), BugVisibilityContext, canSeeBug() (+25 more)

### Community 170 - "massChange.ts"
Cohesion: 0.20
Nodes (18): assertTokenSecretConfigured(), canonicalIds(), decode(), encode(), expiresAt(), issueMassToken(), issueUpdateToken(), resolveTokenSecret() (+10 more)

### Community 174 - "columns.test.ts"
Cohesion: 0.60
Nodes (3): COLUMNS, DEFAULT_COLUMNS, SORTABLE_COLUMNS

## Knowledge Gaps
- **52 isolated node(s):** `RFC-6238`, `RFC-6238`, `RFC-4514`, `RFC-4515`, `RFC-6238` (+47 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 1356 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **13 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `prisma` connect `src/db.ts` to `createUser`, `cli.ts`, `fidelity.test-int.ts`, `run.ts`, `ConflictError`, `compat.ts`, `zod`, `ldapClient.ts`, `rest.ts`, `createTaxonomy`, `bugGroupsDerivedRead.test-int.ts`, `voteSearch.test-int.ts`, `NotFoundError`, `ldap.ts`, `transport.ts`, `mfaRepository.ts`, `shadowDb.ts`, `dataDriven.ts`, `timeTrackingRepository.ts`, `importWritersUsers.test-int.ts`, `updateBug`, `scheduler.ts`, `attachmentRepository.ts`, `services.test-int.ts`, `systemParameterRepository.ts`, `ForbiddenError`, `bugmail.ts`, `ValidationError`, `seeAlsoRepository.ts`, `radius.ts`, `authRepository.ts`, `restRoutes`, `ref_vitest`, `siteParams.ts`, `importRun.ts`, `startMysqlOnceForWorker`, `mfaLockEnforcement.test-int.ts`, `mfaPersistence.test-int.ts`, `usersAdmin.ts`, `depTree.test-int.ts`, `authSecurityHardening.test-int.ts`, `mfaPolicy.test-int.ts`, `bugRepository.ts`, `ValidationError`, `server.ts`, `createUser`, `importPrivateActivity.test-int.ts`, `importWriters.ts`, `bugExportRepository.ts`, `mfa.test-int.ts`, `flagTypeAdmin.test-int.ts`, `flagRepository.ts`?**
  _High betweenness centrality (0.069) - this node is a cross-community bridge._
- **Are the 11 inferred relationships involving `insertBug()` (e.g. with `makeBug()` and `makeBug()`) actually correct?**
  _`insertBug()` has 11 INFERRED edges - model-reasoned connections that need verification._
- **What connects `RFC-6238`, `RFC-6238`, `RFC-4514` to the rest of the system?**
  _52 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `createUser` be split into smaller, more focused modules?**
  _Cohesion score 0.039873417721518985 - nodes in this community are weakly interconnected._
- **Why does `canSeeBug()` connect `permissions/index.ts` to `run.ts`, `seeAlsoRepository.ts`, `bugRepository.ts`, `M1–M8 task index (from `docs/plans/pv3-019-parallel-plan.md`)`, `Typezilla Parallel Plan — Full Bugzilla 5.2 Parity (pv3)`?**
  _High betweenness centrality (0.032) - this node is a cross-community bridge._
- **Should `attachmentTools.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.08502024291497975 - nodes in this community are weakly interconnected._
- **Why does `next` connect `next` to `web/package.json`, `run/page.tsx`, `firstParam`, `bugs/[id]/page.tsx`, `actions.ts`, `api.ts`, `bugs/page.tsx`?**
  _High betweenness centrality (0.028) - this node is a cross-community bridge._