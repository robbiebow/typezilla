# Graph Report - typezilla  (2026-11-23)

## Corpus Check
- 654 files · ~416,513 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 12 file(s) not represented in the graph (top: (none) 6, .example 2, .toml 1)

## Summary
- 3630 nodes · 10780 edges · 168 communities (153 shown, 15 thin omitted)
- Extraction: 97% EXTRACTED · 3% INFERRED · 0% AMBIGUOUS · INFERRED: 282 edges (avg confidence: 0.9)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `4711ac3f`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- createUser
- attachmentTools.ts
- cli.ts
- Typezilla Rebuild Plan
- compat.ts
- prismaCode
- ref_vitest
- systemParameterRepository.ts
- ldapClient.ts
- firstParam
- mysql
- rest.ts
- createTaxonomy
- ReportBuilder
- bugs.ts
- actions.ts
- bugGroupsDerivedRead.test-int.ts
- productRoutes
- transport.ts
- mfaRepository.ts
- bugmailVisibility.test.ts
- workflowRepository.ts
- dependencyRepository.ts
- attachmentTools.ts
- bugRepository.ts
- markdown.test.ts
- importRun.ts
- writers/customFields.ts
- ValidationError
- xml.ts
- booleanChartCustomFields.test.ts
- permissions/index.ts
- workflow.ts
- transport.ts
- extensions/registry.ts
- transform/groups.ts
- e2e/helpers.ts
- steps
- devDependencies
- ValidationError
- mail.ts
- src/index.ts
- package.json
- web/package.json
- errors.ts
- authRepository.ts
- dependencies
- bugs/[id]/page.tsx
- cadence.ts
- t.ts
- recorder.ts
- M6 Search and Bug Lists Brief
- Bugzilla 5.2 WebService Method Inventory (M0 task 1c)
- InMemoryImportMap
- M2 Importer Implementation Brief
- foldEmail
- reports/page.tsx
- ref_vitest
- server.ts
- requireAuth
- importPreflight.test-int.ts
- compilerOptions
- Typezilla Status
- Bugzilla 5.2 Parameter Inventory (Reference Only)
- UnauthorizedError
- compilerOptions
- Recon already done (paste into task prompts where noted)
- api.ts
- Typezilla
- bz52.web
- mfaPersistence.test-int.ts
- seeAlso/index.ts
- schemas/customFields.ts
- ConflictError
- Custom Field EAV Storage
- install.sh
- services.test-int.ts
- allowBuilds
- csv.properties.test.ts
- NotFoundError
- seeAlsoUpdate.test-int.ts
- Typezilla Status
- BugVote Model
- M1–M8 task index (from `docs/plans/pv3-019-parallel-plan.md`)
- search/report.ts
- exports
- AGENTS.md
- permissionRepository.ts
- M0-M1 Implementation Plan
- scripts
- server/tsconfig.json
- requireAdmin
- shared/tsconfig.json
- booleanChart.ts
- FlagType
- errorEnvelope.ts
- nav/registry.ts
- ref_mysql2
- Breaking Next.js Changes Warning
- Agent Model Pins
- Test Gate Commands
- errors.ts
- shared/package.json
- commentRepository.ts
- schemas/bug.ts
- M7 Notifications Brief
- m1Attachments.test.ts
- infra/params.ts
- openapi.test-int.ts
- mfaPolicy.test-int.ts
- groups/page.tsx
- auth/index.ts
- seed.ts
- depTree.test-int.ts
- 2026-11-20 — M0 Wave 1
- importWriters.ts
- bugExportRepository.ts
- ref_node_fs
- API contract harness (Bugzilla 5.2 parity)
- schemas/auth.ts
- LdapAuthProvider
- Connection
- helpers/db.ts
- siteParams.ts
- releaseCheck.ts
- whineRepository.ts
- authSecurityHardening.test-int.ts
- auth/index.ts
- writers/taxonomy.ts
- Bugzilla 5.2 Parity Matrix — Index
- flagTypeAdmin.test-int.ts
- run.ts
- recoveryAfterFailures.test-int.ts
- bugVisibility.test.ts
- adminUsers.test.ts
- feature.ts
- ldapClient.test.ts
- Importer fidelity harness (M0 task 3)
- cli.test.ts
- fidelity.test-int.ts
- bugzilla-5.2-matrix.md
- noDefaultExport.ts
- noItems.ts
- componentRepository.ts
- whines.ts
- importGuard.test.ts
- bugGroupVisibilityHardening.test-int.ts
- shadowDb.ts
- timeTracking.test-int.ts
- fieldValues.ts
- booleanChart.properties.test.ts
- quicksearch.ts
- scheduler.ts
- privateOnlyBugmail.test.ts
- M3 — Bug features
- Typezilla Parallel Plan — Full Bugzilla 5.2 Parity (pv3)
- compose.test.ts
- schemas/flag.ts
- readSource
- migration20-parity-fields.test-int.ts
- migration29-user-locale.test-int.ts
- migration30-whine-claim.test-int.ts
- migration31-auth-provider.test-int.ts
- pagination.ts
- migration27-user-role-stop.test-int.ts
- whineSchema.test-int.ts
- resolveLocale.test.ts

## God Nodes (most connected - your core abstractions)
1. `prisma` - 185 edges
2. `createUser()` - 178 edges
3. `createTaxonomy()` - 158 edges
4. `insertBug()` - 137 edges
5. `NotFoundError` - 122 edges
6. `ValidationError` - 114 edges
7. `buildApp()` - 112 edges
8. `createGroupRow()` - 111 edges
9. `addToGroup()` - 94 edges
10. `restRoutes()` - 82 edges

## Surprising Connections (you probably didn't know these)
- `Recon already done (paste into task prompts where noted)` --references--> `Session`  [INFERRED]
  docs/plans/pv2-018-parallel-plan.md → apps/server/src/auth/paramAuth.ts
- `Remaining review follow-ups` --references--> `BugChildTable`  [INFERRED]
  docs/plans/pv3-019-execution.md → apps/server/src/sanity/queries.ts
- `Remaining review follow-ups` --references--> `BugIdColumn`  [INFERRED]
  docs/plans/pv3-019-execution.md → apps/server/src/sanity/queries.ts
- `Corrections made during orchestrator verification` --references--> `BugStatus`  [INFERRED]
  docs/plans/pv3-019-execution.md → packages/shared/src/workflow/index.ts
- `7. Open questions for the orchestrator / Task 23` --references--> `sendBugMail()`  [INFERRED]
  docs/plans/pv2-018-extension-compat-recon.md → apps/server/src/notifications/bugmail.ts

## Import Cycles
- 2-file cycle: `apps/server/src/repositories/bugRepository.ts -> apps/server/src/repositories/timeTrackingRepository.ts -> apps/server/src/repositories/bugRepository.ts`
- 2-file cycle: `packages/shared/src/permissions/bugVisibility.ts -> packages/shared/src/permissions/index.ts -> packages/shared/src/permissions/bugVisibility.ts`
- 3-file cycle: `apps/server/src/repositories/bugRepository.ts -> apps/server/src/repositories/timeTrackingRepository.ts -> apps/server/src/repositories/reportRepository.ts -> apps/server/src/repositories/bugRepository.ts`
- 3-file cycle: `apps/server/src/repositories/bugRepository.ts -> apps/server/src/repositories/timeTrackingRepository.ts -> apps/server/src/repositories/savedSearchRepository.ts -> apps/server/src/repositories/bugRepository.ts`
- 4-file cycle: `apps/server/src/repositories/bugRepository.ts -> apps/server/src/repositories/timeTrackingRepository.ts -> apps/server/src/repositories/reportRepository.ts -> apps/server/src/repositories/savedSearchRepository.ts -> apps/server/src/repositories/bugRepository.ts`

## Hyperedges (group relationships)
- **Post-v1 milestone sequence M1-M5** — docs_plans_pv1_011_post_v1_brief_m1_parity_fields, docs_plans_pv1_011_post_v1_brief_m2_importer, docs_plans_pv1_011_post_v1_brief_m3_custom_fields, docs_plans_pv1_011_post_v1_brief_m4_reports_whining, docs_plans_pv1_011_post_v1_brief_m5_voting [EXTRACTED 1.00]
- **v1 rebuild milestone briefs implementing the rebuild plan** — docs_plans_v1_001_typezilla_rebuild_rebuild_plan, docs_plans_v1_002_m0_m1_brief_m0_m1_brief, docs_plans_v1_003_m2_brief_identity_sessions, docs_plans_v1_004_m3_brief_permission_engine_brief, docs_plans_v1_005_m4_brief_bug_lifecycle_brief, docs_plans_v1_006_m5_brief_attachments_flags_brief, docs_plans_v1_007_m6_brief_search_brief, docs_plans_v1_008_m7_brief_notifications_brief, docs_plans_v1_009_m8_brief_rest_hardening_brief [EXTRACTED 1.00]
- **Whining feature stack: scheduler, at-most-once sends, user-facing docs** — readme_whining, docs_plans_pv1_014_m4_brief_whine_scheduler, docs_plans_pv1_014_m4_brief_at_most_once_sends [INFERRED 0.85]

## Communities (168 total, 15 thin omitted)

### Community 0 - "createUser"
Cohesion: 0.05
Nodes (29): FIXTURES_DIR, SeedContext, SEEDS, seedUser(), createApiKeyFor(), createUser(), authed(), authHeaders() (+21 more)

### Community 1 - "attachmentTools.ts"
Cohesion: 0.09
Nodes (25): byteLength(), diffPostImages(), displayPath(), escapeHtml(), fileKey(), FileState, hunkHeader(), InterdiffOptions (+17 more)

### Community 2 - "cli.ts"
Cohesion: 0.05
Nodes (41): CliDeps, defaultSource(), errorText(), issueLines(), Out, printReport(), runCli(), Source (+33 more)

### Community 3 - "Typezilla Rebuild Plan"
Cohesion: 0.09
Nodes (18): Permission Engine Design, Typezilla Rebuild Plan, Monorepo Layout, Test Strategy, Bug Workflow State Machine, M2 Identity and Sessions Brief, Permission Property Invariants, M3 Permission Engine Brief (+10 more)

### Community 4 - "compat.ts"
Cohesion: 0.10
Nodes (45): logout(), withCustomFields(), withKeywords(), withMyVote(), AttachmentUpload, readAttachmentUpload(), body(), bugNames() (+37 more)

### Community 5 - "prismaCode"
Cohesion: 0.16
Nodes (24): createClassification(), deleteClassification(), listClassifications(), updateClassification(), assertProduct(), createMilestone(), deleteMilestone(), MilestoneInput (+16 more)

### Community 6 - "ref_vitest"
Cohesion: 0.05
Nodes (40): adapter, primary, prisma, clearSentMails(), getSentMails(), changeEmail(), post(), T0 (+32 more)

### Community 7 - "systemParameterRepository.ts"
Cohesion: 0.12
Nodes (25): cachedValues, canonicalDefault(), getSystemParameterValue(), listSystemParameters(), esc(), isSecret(), MASKED_SECRET, nameParams (+17 more)

### Community 8 - "ldapClient.ts"
Cohesion: 0.21
Nodes (17): bind(), boundConnections, cacheKey(), encodeLength(), enumerated(), integer(), ldapMessage(), octetString() (+9 more)

### Community 9 - "firstParam"
Cohesion: 0.13
Nodes (38): ActivatePage(), Classification, ClassificationsPage(), CustomFieldsPage(), Named, FlagTypesPage(), Keyword, KeywordsPage() (+30 more)

### Community 10 - "mysql"
Cohesion: 0.05
Nodes (37): context, dockerfile, mailpit, mysql, DATABASE_URL, HOST, MYSQL_DATABASE, MYSQL_PASSWORD (+29 more)

### Community 11 - "rest.ts"
Cohesion: 0.04
Nodes (35): listKeywords(), addCommentBody, createWhineBody, csvExportQuery, id, idOrAliasParams, idParams, listBugsQuery (+27 more)

### Community 12 - "createTaxonomy"
Cohesion: 0.05
Nodes (88): createAttachment(), addToGroup(), createComponent(), createGroupRow(), createProduct(), createTaxonomy(), insertBug(), setControl() (+80 more)

### Community 13 - "ReportBuilder"
Cohesion: 0.05
Nodes (25): EntityCounts, ImportReport, ImportWarning, ReportBuilder, harness(), loadParamsTransform(), loadParamsWriter(), loadValuesWriter() (+17 more)

### Community 14 - "bugs.ts"
Cohesion: 0.08
Nodes (28): ACTIVITY_FIELD_NAMES, ActivityLookups, ActivityRow, EMAIL_FIELDS, mapActivity(), BugRow, attachIdFromExtraData(), CommentRow (+20 more)

### Community 15 - "actions.ts"
Cohesion: 0.16
Nodes (53): addCcAction(), addCommentAction(), addDependencyAction(), adminCrud(), adoptSessionCookie(), controlField(), createBugAction(), createClassificationAction() (+45 more)

### Community 16 - "bugGroupsDerivedRead.test-int.ts"
Cohesion: 0.06
Nodes (22): createSavedSearch(), assignBugToGroup(), createBugGroupRow(), restrictedPairFixture(), seedDueWhineOn(), authed(), cleanupProductIds, authed() (+14 more)

### Community 17 - "productRoutes"
Cohesion: 0.22
Nodes (8): productRoutes(), 1. Auth (Bugzilla credential forms), 2. login / logout / valid_login, 3. Bug routes and response shapes, 4. cc / votes adapters, product / user / field, 5. Intentional deviations (documented, not chased), 6. Test/verification record, pv2-018 Task 23 — Bugzilla REST v1 compatibility layer

### Community 18 - "transport.ts"
Cohesion: 0.14
Nodes (21): ascending(), bugIdsWhere(), runSanityChecks(), SanityProblem, BUG_CHILD_TABLES, BugChildTable, BugIdColumn, deleteOrphanedRows() (+13 more)

### Community 19 - "mfaRepository.ts"
Cohesion: 0.12
Nodes (38): base32Decode(), base32Encode(), generateTotpSecret(), otpauthUrl(), totpAt(), RFC-6238, verifyTotp(), verifyTotpStep() (+30 more)

### Community 21 - "workflowRepository.ts"
Cohesion: 0.09
Nodes (29): invalidateParameterCache(), assertNoStrandedBugs(), getWorkflowDefinition(), pairKey(), saveWorkflowDefinition(), WorkflowDb, Delegation outcomes, M0 — Specification and harnesses (+21 more)

### Community 22 - "dependencyRepository.ts"
Cohesion: 0.18
Nodes (15): deepestLevel(), DependencyTree, DependencyTreeNode, getDependencyTree(), MAX_TREE_BUGS, parseTreeControls(), buildDependencyGraphDot(), dependencyGraphRoutes() (+7 more)

### Community 23 - "attachmentTools.ts"
Cohesion: 0.11
Nodes (30): CodedHttpError, resolveUser(), getSystemParameterValuesFresh(), AttachmentBaseConfig, AttachmentBaseRequest, buildAppBaseRedirect(), buildAttachmentBaseRedirect(), DEFAULT_PORTS (+22 more)

### Community 24 - "bugRepository.ts"
Cohesion: 0.07
Nodes (44): InvalidReferenceError, WorkflowError, runBugAfterUpdateHooks(), assertChangeParams(), assertGroupChangeAllowed(), assertMilestoneInProduct(), assertOk(), assertReferencesExist() (+36 more)

### Community 25 - "markdown.test.ts"
Cohesion: 0.16
Nodes (14): Comment(), CommentBody(), CommentData, codeToken(), escapeHtml(), isBlockStart(), renderBlocks(), renderCommentMarkdown() (+6 more)

### Community 26 - "importRun.ts"
Cohesion: 0.11
Nodes (16): FIXTURE_DIR, fixtureDbName(), loadBugzillaFixture(), fixtureSql(), FROZEN, runFixtureImport(), snapshotTarget(), tableCounts() (+8 more)

### Community 27 - "writers/customFields.ts"
Cohesion: 0.09
Nodes (24): existing(), ids(), runPreflight(), SourceReader, CustomFieldType, inferType(), isBoolean(), isDate() (+16 more)

### Community 28 - "ValidationError"
Cohesion: 0.09
Nodes (36): BugListQuery, clauseToCondition(), compileBugWhere(), listBugs(), ListBugsOptions, orderByInput(), CustomFieldView, getViewer() (+28 more)

### Community 29 - "xml.ts"
Cohesion: 0.09
Nodes (35): ATTACHMENT_CONTAINERS, ATTACHMENT_SCALARS, AttachmentRow, BUG_CONTAINERS, BUG_SCALARS, BugRow, buildTree(), CcRow (+27 more)

### Community 30 - "booleanChartCustomFields.test.ts"
Cohesion: 0.15
Nodes (12): booleanChartSchema, CHART_FIELDS, compileChart(), OPERATORS, one(), single(), one(), single() (+4 more)

### Community 31 - "permissions/index.ts"
Cohesion: 0.09
Nodes (28): M1 — Security and data model, Wave 2 (depends on 3, 5, 7), Wave 3 (depends on 8–13), Wave 4 (depends on 14, 15), Wave 5 (depends on 17), Wave 6 (depends on 16–20), BugVisibilityContext, canSeeBug() (+20 more)

### Community 32 - "workflow.ts"
Cohesion: 0.05
Nodes (29): BugLookups, mapBug(), mapBugTime(), Condition, convertSavedSearch(), FIELDS, IGNORED, MappedSeeAlso (+21 more)

### Community 33 - "transport.ts"
Cohesion: 0.22
Nodes (15): claimable(), createEnvTransport(), deliver(), flushMailQueue(), getTransport(), isOn(), MailTransport, readParam() (+7 more)

### Community 34 - "extensions/registry.ts"
Cohesion: 0.10
Nodes (17): bugAfterUpdate, BugAfterUpdateContext, bugBeforeUpdate, BugBeforeUpdateContext, HookHandler, hooks, HookUnregister, HookVetoError (+9 more)

### Community 35 - "transform/groups.ts"
Cohesion: 0.19
Nodes (13): CONTROL_VALUES, flattenGroups(), GroupGroupRow, GroupRow, mapGroup(), mapGroupName(), UserGroupRow, mapUser() (+5 more)

### Community 36 - "e2e/helpers.ts"
Cohesion: 0.14
Nodes (9): ADMIN, API, loginAs(), PASSWORD, USER, bugIds, db(), seedTimes() (+1 more)

### Community 37 - "steps"
Cohesion: 0.15
Nodes (16): runs-on, steps, jobs, e2e, test, name, on, pull_request (+8 more)

### Community 38 - "devDependencies"
Cohesion: 0.22
Nodes (9): devDependencies, @types/bcrypt@^6.0.0, @types/nodemailer@^8.0.2, typescript@^5.9.3, vitest@^5.0.5, typescript, vitest, @types/bcrypt (+1 more)

### Community 39 - "ValidationError"
Cohesion: 0.09
Nodes (42): ValidationError, assertAttachmentSize(), addCustomFieldOption(), afterValue(), assertField(), assertProductsExist(), assertVisibilityControl(), beforeValue() (+34 more)

### Community 40 - "mail.ts"
Cohesion: 0.25
Nodes (5): BuildWhineMailInput, MAIL_ROW_CAP, WhineRow, base, load()

### Community 41 - "src/index.ts"
Cohesion: 0.08
Nodes (21): VERSION, createAttachmentSchema, EditCommentInput, editCommentSchema, ListCommentsQuery, listCommentsQuerySchema, addMemberSchema, createGroupSchema (+13 more)

### Community 42 - "package.json"
Cohesion: 0.12
Nodes (17): devDependencies, typescript@^5.9.3, vitest@^5.0.5, typescript, vitest, name, packageManager, private (+9 more)

### Community 43 - "web/package.json"
Cohesion: 0.10
Nodes (25): dependencies, next@^16.4.6, react@^19.3.1, react-dom@^19.3.1, @typezilla/shared@workspace:*, devDependencies, mysql2@^3.24.6, @playwright/test@^1.64.1 (+17 more)

### Community 44 - "errors.ts"
Cohesion: 0.14
Nodes (16): WatchError, runMailBeforeSendHooks(), BugChange, getPreferences(), setPreference(), Viewer, addWatch(), getWatchers() (+8 more)

### Community 45 - "authRepository.ts"
Cohesion: 0.11
Nodes (41): applyRegistrationPolicy(), Complexity, COMPLEXITY_RULES, configuredComplexity(), loginPasswordNeedsChange(), parseRegexpParam(), sessionCookieSettings(), activateUser() (+33 more)

### Community 46 - "dependencies"
Cohesion: 0.08
Nodes (35): dependencies, bcrypt@^6.0.0, fastify@^5.12.7, @fastify/cookie@^11.1.3, @fastify/multipart@^10.1.5, @fastify/rate-limit@^11.2.1, @fastify/swagger@^9.9.2, @fastify/swagger-ui@^6.1.2 (+27 more)

### Community 47 - "bugs/[id]/page.tsx"
Cohesion: 0.12
Nodes (25): CustomFieldInputs(), Activity, BugPage(), CommentRow, Flag, ProductWithMilestones, BugTimes, isTimeMember() (+17 more)

### Community 48 - "cadence.ts"
Cohesion: 0.27
Nodes (7): isDue(), isoDayOfWeek(), nextDueAfter(), slotOn(), WhineScheduleSpec, daily, load()

### Community 49 - "t.ts"
Cohesion: 0.14
Nodes (12): Catalog, catalog, en, localeSchema, SUPPORTED_LOCALES, UserLocale, mailCatalog, mailEn (+4 more)

### Community 50 - "recorder.ts"
Cohesion: 0.17
Nodes (14): ContractCase, ContractFixture, loadFixtures(), normalizeVolatile(), typezillaPath(), VOLATILE, VOLATILE_KEYS, ADMIN (+6 more)

### Community 51 - "M6 Search and Bug Lists Brief"
Cohesion: 0.15
Nodes (9): Whine Scheduler, Boolean Chart Query Builder, CSV Export Function, Quicksearch Parser, Saved Searches, M6 Search and Bug Lists Brief, CSV Export, Grouped-Count Reports (+1 more)

### Community 52 - "Bugzilla 5.2 WebService Method Inventory (M0 task 1c)"
Cohesion: 0.15
Nodes (13): Bugzilla 5.2 WebService Method Inventory (M0 task 1c), Bugzilla::WebService::Bug, Bugzilla::WebService::BugUserLastVisit, Bugzilla::WebService::Bugzilla, Bugzilla::WebService::Classification, Bugzilla::WebService::Component, Bugzilla::WebService::FlagType, Bugzilla::WebService::Group (+5 more)

### Community 54 - "M2 Importer Implementation Brief"
Cohesion: 0.18
Nodes (9): Bugzilla 5 Test Fixture, Golden Import Snapshot, ImportMap Id Mapping, Import Report, M2 Importer Implementation Brief, M2 Outcome Notes, Import Preflight Checks, Source Charset Modes (+1 more)

### Community 55 - "foldEmail"
Cohesion: 0.22
Nodes (12): FlagRow, FlagTargetRow, FlagTypeRow, mapFlag(), mapFlagType(), FlagsInput, FlagTargetsInput, writeFlags() (+4 more)

### Community 56 - "reports/page.tsx"
Cohesion: 0.25
Nodes (8): GROUP_BY_FIELDS, Report, ReportGroup, ReportsPage(), SavedSearch, TimeReport, TimeReportGroup, barWidth()

### Community 57 - "ref_vitest"
Cohesion: 0.07
Nodes (37): buildApp(), firstHeader(), loggerConfig(), normalize(), resolveClientIp(), createSessionFor(), loginAs(), attachmentFixture() (+29 more)

### Community 58 - "server.ts"
Cohesion: 0.21
Nodes (6): StartOptions, startServer(), Running, flushMailQueue, Running, M2 follow-up — MTA queue and stale-assignee persistence (2026-11-22)

### Community 59 - "requireAuth"
Cohesion: 0.08
Nodes (33): headerName(), headerValue(), resolveEnvUser(), USER_SELECT, ActorContext, runWithActor(), storage, fastify (+25 more)

### Community 60 - "importPreflight.test-int.ts"
Cohesion: 0.16
Nodes (15): failingSource(), fakeSource(), FakeSourceOptions, fullColumns(), Row, SchemaColumn, importOptions(), loadPreflight() (+7 more)

### Community 61 - "compilerOptions"
Cohesion: 0.18
Nodes (10): compilerOptions, allowJs, incremental, jsx, moduleResolution, plugins, exclude, extends (+2 more)

### Community 62 - "Typezilla Status"
Cohesion: 0.29
Nodes (4): Ops 015 Harness and Hygiene, Phase 5 Cost Results, Parallel Integration Suite, Per-worker Database Schemas

### Community 63 - "Bugzilla 5.2 Parameter Inventory (Reference Only)"
Cohesion: 0.11
Nodes (19): Bugzilla 5.2 Parameter Inventory (Reference Only), Counts, Panel: Admin (`Bugzilla/Config/Admin.pm`, sortkey 200) — 4 parameters, Panel: Advanced (`Bugzilla/Config/Advanced.pm`, sortkey 1700) — 4 parameters, Panel: Attachment (`Bugzilla/Config/Attachment.pm`, sortkey 400) — 5 parameters, Panel: Auth (`Bugzilla/Config/Auth.pm`, sortkey 300) — 14 parameters, Panel: BugChange (`Bugzilla/Config/BugChange.pm`, sortkey 500) — 7 parameters, Panel: BugFields (`Bugzilla/Config/BugFields.pm`, sortkey 600) — 10 parameters (+11 more)

### Community 64 - "UnauthorizedError"
Cohesion: 0.10
Nodes (25): INVALID_CREDENTIALS, isLocalAccount(), signInDirectoryAccount(), AuthProvider, LDAP_PARAMS, ldapOverrides(), RADIUS_PARAMS, Session (+17 more)

### Community 65 - "compilerOptions"
Cohesion: 0.20
Nodes (9): compilerOptions, esModuleInterop, forceConsistentCasingInFileNames, module, moduleResolution, noEmit, skipLibCheck, strict (+1 more)

### Community 66 - "Recon already done (paste into task prompts where noted)"
Cohesion: 0.14
Nodes (9): BugForRecipients, resolveRecipients(), sendMail, state, bug, base, base, Wave 1 (parallel — all red tests + recon; no two tasks touch the same file) (+1 more)

### Community 67 - "api.ts"
Cohesion: 0.08
Nodes (25): config, GET(), GET(), BugTreePage(), DependencyTree, TreeBranch(), TreeNode, TreeControls() (+17 more)

### Community 68 - "Typezilla"
Cohesion: 0.22
Nodes (3): Bugzilla 5 Importer, Custom Fields, Typezilla

### Community 69 - "bz52.web"
Cohesion: 0.09
Nodes (22): context, dockerfile, build, environment, image, tmpfs, volumes, build (+14 more)

### Community 70 - "mfaPersistence.test-int.ts"
Cohesion: 0.06
Nodes (39): TestUser, base32Decode(), codeFor(), enrollAndActivate(), passwordLoginForMfa(), post(), STEP, T0 (+31 more)

### Community 71 - "seeAlso/index.ts"
Cohesion: 0.22
Nodes (12): classifyTracker(), invalid(), isSeeAlsoUrl(), NormalizedSeeAlsoUrl, normalizeSeeAlsoUrl(), positiveInt(), seeAlsoMutationBodySchema, seeAlsoReplacementSchema (+4 more)

### Community 72 - "schemas/customFields.ts"
Cohesion: 0.08
Nodes (25): buildCustomFieldsSchema(), CUSTOM_FIELD_TYPES, CustomFieldInput, customFieldInputSchema, customFieldNameSchema, CustomFieldOptionInput, customFieldOptionInputSchema, CustomFieldType (+17 more)

### Community 73 - "ConflictError"
Cohesion: 0.19
Nodes (13): ConflictError, assertVisibilityValue(), BUG_COLUMN, createFieldValue(), deleteFieldValue(), findOrThrow(), listFieldValues(), updateFieldValue() (+5 more)

### Community 74 - "Custom Field EAV Storage"
Cohesion: 0.29
Nodes (5): M3 Custom Fields, Runtime Zod Schema Builder, Custom Field EAV Storage, M3 Custom Fields Implementation Brief, M3 Outcome Notes

### Community 75 - "install.sh"
Cohesion: 0.52
Nodes (6): die(), info(), prompt(), install.sh script, success(), warn()

### Community 76 - "services.test-int.ts"
Cohesion: 0.12
Nodes (4): ENV_VARS, PARAMS, radiusAccept(), startRadiusServer()

### Community 77 - "allowBuilds"
Cohesion: 0.29
Nodes (6): allowBuilds, bcrypt, esbuild, prisma, @prisma/engines, packages

### Community 78 - "csv.properties.test.ts"
Cohesion: 0.23
Nodes (6): bugsToCSV(), cell(), RFC-4180, cell, RFC-4180, RFC-4180

### Community 79 - "NotFoundError"
Cohesion: 0.06
Nodes (72): ForbiddenError, NotFoundError, currentActor(), sendBugMail(), ActivityChange, activityEntry(), activityValue(), recordActivity() (+64 more)

### Community 80 - "seeAlsoUpdate.test-int.ts"
Cohesion: 0.28
Nodes (3): authHeaders(), getBug(), putBug()

### Community 81 - "Typezilla Status"
Cohesion: 0.17
Nodes (11): M1 Parity Fields and Audit Completeness, M2 Bugzilla 5 Importer, M4 Reports and Whining, M5 Voting, Post-v1 Implementation Plan, M4 Outcome Notes, M4 Reports and Whining Brief, M5 Review Follow-ups (+3 more)

### Community 83 - "M1–M8 task index (from `docs/plans/pv3-019-parallel-plan.md`)"
Cohesion: 0.20
Nodes (10): M0 — Specification and harnesses (tasks 1–7), M1–M8 task index (from `docs/plans/pv3-019-parallel-plan.md`), M1 — Security and data model (tasks 8–21), M2 — Admin configuration (tasks 22–44), M3 — Bug features (tasks 45–63), M4 — Search, lists and reports (tasks 64–82), M5 — Mail (tasks 83–94), M6 — API contracts (tasks 95–107) (+2 more)

### Community 84 - "search/report.ts"
Cohesion: 0.32
Nodes (5): FieldDef, GROUP_BY_FIELDS, GROUPABLE_CUSTOM_TYPES, ReportGroup, defs

### Community 85 - "exports"
Cohesion: 0.17
Nodes (12): exports, ./i18n, ./import/xml, ./params, ./patch, ./permissions, ./permissions/bugVisibility, ./search (+4 more)

### Community 87 - "permissionRepository.ts"
Cohesion: 0.10
Nodes (46): errorEnvelope(), HttpError, registerErrorEnvelope(), showsDebug(), toStatus(), applyCreateParams(), paramFlag(), paramInt() (+38 more)

### Community 88 - "M0-M1 Implementation Plan"
Cohesion: 0.29
Nodes (5): M0-M1 Implementation Brief, mysql-memory-server Integration Testing, BugActivity Audit Rows, M0-M1 Implementation Plan, truncateAll Per-test Reset

### Community 89 - "scripts"
Cohesion: 0.40
Nodes (5): scripts, dev, import, seed, test:integration

### Community 90 - "server/tsconfig.json"
Cohesion: 0.50
Nodes (3): extends, include, ../../tsconfig.base.json

### Community 91 - "requireAdmin"
Cohesion: 0.22
Nodes (16): addMember(), assertNoInheritanceCycle(), createGroup(), grantMembership(), removeMember(), requireBless(), setGroupMfaRequirement(), setGroupVisibility() (+8 more)

### Community 92 - "shared/tsconfig.json"
Cohesion: 0.50
Nodes (3): extends, include, ../../tsconfig.base.json

### Community 93 - "booleanChart.ts"
Cohesion: 0.18
Nodes (14): BooleanChartGroup, BugWhere, compileCondition(), compileCustomCondition(), conditionSchema, customEqualsLeaf(), customRangeLeaf(), Operator (+6 more)

### Community 94 - "FlagType"
Cohesion: 0.32
Nodes (8): FlagType, Component, Named, Bug, Fragment summary, Owning-task mapping (plan `docs/plans/pv3-019-parallel-plan.md`), Summary, Transport surface notes

### Community 95 - "errorEnvelope.ts"
Cohesion: 0.15
Nodes (12): 1.2 `/rest/*` in `apps/server/src/routes/products.ts`, 1.3 Non-`/rest` in `apps/server/src/routes/auth.ts`, 1. Current HTTP surface (authoritative line numbers), 4. Extension-hook seams (the shortlist for Task 18), 6. Recommendations (cheap aliases vs intentional deviations), 7. Open questions for the orchestrator / Task 23, 8. Task 23 outcome (implemented), Explicitly out of scope (per the parallel plan) (+4 more)

### Community 96 - "nav/registry.ts"
Cohesion: 0.36
Nodes (6): navItems, loadNavItems(), NavItemModule, navItemsFor(), NavAudience, NavItem

### Community 97 - "ref_mysql2"
Cohesion: 0.09
Nodes (23): startMysqlOnceForWorker(), BRIEF_TABLES, Fixture, load(), schemaExists(), dirs(), migrateAll(), MIGRATIONS_DIR (+15 more)

### Community 102 - "errors.ts"
Cohesion: 0.19
Nodes (18): getSetting(), getSettingValue(), listSettings(), SELECT, setSettingDefault(), deleteUser(), present(), searchUsers() (+10 more)

### Community 103 - "shared/package.json"
Cohesion: 0.19
Nodes (13): dependencies, zod@^4.6.7, devDependencies, fast-check@^4.10.2, @types/node@^26.6.6, typescript@^5.9.3, @types/node, typescript (+5 more)

### Community 104 - "commentRepository.ts"
Cohesion: 0.15
Nodes (15): CORE_GROUPS, ensureCoreGroups(), runSeed(), listActivity(), editComment(), listComments(), shapeWorkTime(), inGroupParam() (+7 more)

### Community 105 - "schemas/bug.ts"
Cohesion: 0.12
Nodes (8): alias, CreateBugInput, createBugSchema, isoDate, timeInputSchema, validPayload, base, validBug

### Community 106 - "M7 Notifications Brief"
Cohesion: 0.50
Nodes (3): Bugmail Composer, Email Preferences, M7 Notifications Brief

### Community 107 - "m1Attachments.test.ts"
Cohesion: 0.23
Nodes (7): AttachmentRow, mapAttachment(), AttachmentInput, writeAttachment(), lookups, lookups, row

### Community 108 - "infra/params.ts"
Cohesion: 0.40
Nodes (5): INFRA_PARAMS, InfraParams, loadInfraParams(), perRequest, readInfraParams()

### Community 109 - "openapi.test-int.ts"
Cohesion: 0.33
Nodes (4): @apidevtools/swagger-parser@^13.1.0, collectEnumValues(), EXPECTED, @apidevtools/swagger-parser

### Community 110 - "mfaPolicy.test-int.ts"
Cohesion: 0.23
Nodes (11): base32Decode(), codeFor(), createAdmin(), enrollAndActivate(), post(), put(), requireMfa(), STEP (+3 more)

### Community 111 - "groups/page.tsx"
Cohesion: 0.18
Nodes (11): AttachmentPage(), SiblingPatch, ToolAttachment, ToolsResponse, BugRow, RunSavedSearchPage(), BugRow, SearchPage() (+3 more)

### Community 112 - "auth/index.ts"
Cohesion: 0.13
Nodes (13): fastify, FastifyInstance, getAuthProvider(), ldapEnvConfig(), parseRoleMap(), ldapConfigSchema, localAuthProvider, ENV_VARS (+5 more)

### Community 113 - "seed.ts"
Cohesion: 0.14
Nodes (12): SEED_PASSWORD, startMysqlOnce(), API_PORT, globalSetup(), Conventions, Environment variables for apps/web, M9 Implementation Brief — Web UI, New packages in apps/web (+4 more)

### Community 114 - "depTree.test-int.ts"
Cohesion: 0.09
Nodes (24): setSystemParameter(), adminGroup(), editbugsGroup(), file(), makeAuthorAndBug(), makeBug(), setup(), configureBase() (+16 more)

### Community 115 - "2026-11-20 — M0 Wave 1"
Cohesion: 0.18
Nodes (10): 2026-11-20 — M0 Wave 1, Corrections made during orchestrator verification, M1 execution and first gate, M2 implementation and working gate, M3 task 53 + 52 — schema slice and importer M3 (2026-11-22), Next work, Next work, pv3 execution log (+2 more)

### Community 116 - "importWriters.ts"
Cohesion: 0.13
Nodes (28): bugBatch(), Ctx, fetchFixtureBlob(), FIXTURE_BLOBS, importAttachments(), importBugs(), importTaxonomy(), importThroughBugs() (+20 more)

### Community 117 - "bugExportRepository.ts"
Cohesion: 0.18
Nodes (16): ActivityRow, AttachmentRow, CommentRow, findBug(), isInsider(), loadBugExport(), exportParams, xmlExportRoutes() (+8 more)

### Community 118 - "ref_node_fs"
Cohesion: 0.06
Nodes (22): FeatureRouteModule, featureRoutes(), loadFeatureRouteModules(), fixtureDir, readme, FIXTURE_README, README, around() (+14 more)

### Community 119 - "API contract harness (Bugzilla 5.2 parity)"
Cohesion: 0.33
Nodes (5): API contract harness (Bugzilla 5.2 parity), Fixtures, Layout, Recording fixtures from the live 5.2 reference, Running the replay (offline, deterministic)

### Community 120 - "schemas/auth.ts"
Cohesion: 0.17
Nodes (13): activateSchema, createApiKeySchema, emailChangeSchema, forgotPasswordSchema, LoginInput, loginSchema, passwordPolicy(), RegisterInput (+5 more)

### Community 121 - "LdapAuthProvider"
Cohesion: 0.15
Nodes (9): LdapAuthProvider, Context for the executing session, Execution notes for the orchestrating session, The plan, Typezilla Parallel Plan — Full Bugzilla Parity (pv2), Wave 3 (depends on 2), Wave 4 (depends on 3), Wave 5 (depends on 4 and on the task-8 recon report) (+1 more)

### Community 122 - "Connection"
Cohesion: 0.35
Nodes (3): Connection, parseChildren(), parseTlv()

### Community 123 - "helpers/db.ts"
Cohesion: 0.13
Nodes (21): mysql-memory-server@^1.17.0, bootStandalone(), bootWorkerDb(), defaultDeps, MySQLDB, resolveWorkerId(), schemaNameForWorker(), schemaNameFromUrl() (+13 more)

### Community 124 - "siteParams.ts"
Cohesion: 0.21
Nodes (12): DISPLAY_PARAMS, escapeHtml(), fastify, FastifyRequest, isAdmin(), maskEmails(), pathOf(), PUBLIC_PREFIXES (+4 more)

### Community 125 - "releaseCheck.ts"
Cohesion: 0.29
Nodes (9): CacheConfig, cacheGet(), cacheKey(), cacheSet(), exchange(), pickServer(), fetchText(), lastAttempt (+1 more)

### Community 126 - "whineRepository.ts"
Cohesion: 0.29
Nodes (9): assertKnownRecipients(), createWhine(), CreateWhineInput, dedupeRecipients(), deleteWhine(), isAdmin(), listWhines(), chart (+1 more)

### Community 127 - "authSecurityHardening.test-int.ts"
Cohesion: 0.24
Nodes (9): base32Decode(), codeFor(), enrollAndActivate(), passwordLoginForMfa(), post(), STEP, T0, totpAt() (+1 more)

### Community 128 - "auth/index.ts"
Cohesion: 0.16
Nodes (14): filterAttributes(), LdapFilter, matchesFilter(), parseLdapFilter(), parseOne(), unescapeValue(), values(), attribute() (+6 more)

### Community 129 - "writers/taxonomy.ts"
Cohesion: 0.12
Nodes (17): mapControlValue(), diffVisibility(), GroupControlRow, mapGroupControl(), ClassificationRow, mapClassification(), Named, TaxonomyInput (+9 more)

### Community 130 - "Bugzilla 5.2 Parity Matrix — Index"
Cohesion: 0.40
Nodes (5): Assessment progress, Bugzilla 5.2 Parity Matrix — Index, Owning milestone/task explanation, Scope definitions, Status of this index

### Community 131 - "flagTypeAdmin.test-int.ts"
Cohesion: 0.17
Nodes (15): addFlagExclusion(), addFlagInclusion(), addTarget(), removeFlagExclusion(), removeFlagInclusion(), removeTarget(), updateFlagType(), flagTypeFeatureRoutes() (+7 more)

### Community 132 - "run.ts"
Cohesion: 0.08
Nodes (42): PreflightError, DRY_RUN_TABLES, ImportStageError, runImport(), mapCommentTags(), mapFlagTarget(), mapGroupInheritance(), planParameters() (+34 more)

### Community 133 - "recoveryAfterFailures.test-int.ts"
Cohesion: 0.26
Nodes (10): base32Decode(), codeFor(), enrollAndActivate(), fourWrongTotp(), passwordLoginForMfa(), post(), STEP, T0 (+2 more)

### Community 134 - "bugVisibility.test.ts"
Cohesion: 0.22
Nodes (6): VisibilityControl, BugVisibilityContext, CONTROL_VALUES, distinctIds(), groupsAndOutsideUser(), userIdOutsideGroups()

### Community 135 - "adminUsers.test.ts"
Cohesion: 0.25
Nodes (6): ADMIN, adminSession, db, inject(), plebSession, USER

### Community 137 - "ldapClient.test.ts"
Cohesion: 0.33
Nodes (12): encodeLength(), enumerated(), ldapMessage(), ldapResult(), octetString(), parseChildren(), parseTlv(), SearchEvent (+4 more)

### Community 138 - "Importer fidelity harness (M0 task 3)"
Cohesion: 0.40
Nodes (4): Current state: MINIMAL DEV FIXTURE (intentionally red), Importer fidelity harness (M0 task 3), Regenerating the reference dump, Running

### Community 139 - "cli.test.ts"
Cohesion: 0.27
Nodes (7): loadCli(), ARGV, BLOCKER, exec(), execXml(), harness(), REPORT

### Community 140 - "fidelity.test-int.ts"
Cohesion: 0.29
Nodes (4): SQL_PATH, statusMappings, targetRows(), targetTables()

### Community 141 - "bugzilla-5.2-matrix.md"
Cohesion: 0.22
Nodes (4): Bugzilla 5.2 Reference Inventory — CGI Scripts, email_in.pl, and User Settings, Root CGI scripts and email_in.pl, Row counts, User setting definitions

### Community 144 - "componentRepository.ts"
Cohesion: 0.39
Nodes (8): assertComponent(), assertProduct(), componentInclude, ComponentInput, createComponent(), deleteComponent(), serializeComponent(), updateComponent()

### Community 146 - "importGuard.test.ts"
Cohesion: 0.33
Nodes (5): findForbiddenImports(), IMPORT_DIR, specifiers(), tsFiles(), WORKFLOW_VALIDATORS

### Community 147 - "bugGroupVisibilityHardening.test-int.ts"
Cohesion: 0.33
Nodes (3): login(), restrictedFixture(), setBugAccessFlags()

### Community 148 - "shadowDb.ts"
Cohesion: 0.22
Nodes (10): getDatabaseUrl(), registerInfraEffects(), clients, closeShadowClients(), runWithShadow(), SHADOW_MODELS, shadowClientFor(), ShadowConfig (+2 more)

### Community 149 - "timeTracking.test-int.ts"
Cohesion: 0.14
Nodes (5): Taxonomy, Actor, actor(), NULL_TIMES, TIME_FIELDS

### Community 150 - "fieldValues.ts"
Cohesion: 0.38
Nodes (5): EDITABLE_FIELD_NAMES, EditableFieldName, editableFieldNameSchema, FieldValueInput, fieldValueInputSchema

### Community 151 - "booleanChart.properties.test.ts"
Cohesion: 0.40
Nodes (4): chart, condition, field, operator

### Community 152 - "quicksearch.ts"
Cohesion: 0.21
Nodes (8): ChartField, COLUMNS, DEFAULT_COLUMNS, SORTABLE_COLUMNS, FIELDS, isField(), parseQuickSearch(), SearchClause

### Community 153 - "scheduler.ts"
Cohesion: 0.14
Nodes (23): getPreferencesForUsers(), buildWhineMail(), claimTick(), MAIL_COLUMNS, nagStaleAssignees(), periodSlot(), releaseTick(), runDueWhines() (+15 more)

### Community 155 - "M3 — Bug features"
Cohesion: 0.29
Nodes (7): M3 — Bug features, Wave 13 (depends on 44), Wave 14 (depends on 45–52), Wave 15 (depends on 53), Wave 16 (depends on 56–59), Wave 17 (depends on 60), Wave 18 (depends on 54–62)

### Community 156 - "Typezilla Parallel Plan — Full Bugzilla 5.2 Parity (pv3)"
Cohesion: 0.05
Nodes (36): M2 — Admin configuration, M4 — Search, lists and reports, M5 — Mail, M6 — API contracts, M7 — Importer and XML completeness, M8 — Final checks, Risks and mitigations, Rules for every subagent prompt (+28 more)

### Community 157 - "compose.test.ts"
Cohesion: 0.53
Nodes (4): compose(), install(), read(), readme()

### Community 158 - "schemas/flag.ts"
Cohesion: 0.43
Nodes (5): CreateFlagTypeInput, createFlagTypeSchema, FlagStatus, flagStatusSchema, setFlagSchema

### Community 160 - "migration20-parity-fields.test-int.ts"
Cohesion: 0.40
Nodes (4): migrationDirs(), MIGRATIONS_DIR, SCRATCH_DB, seedAtMigration19()

### Community 161 - "migration29-user-locale.test-int.ts"
Cohesion: 0.40
Nodes (5): dirs(), migrateAll(), MIGRATIONS_DIR, SCHEMA_FILE, SCRATCH_DB

### Community 162 - "migration30-whine-claim.test-int.ts"
Cohesion: 0.40
Nodes (5): dirs(), migrateAll(), MIGRATIONS_DIR, SCHEMA_FILE, SCRATCH_DB

### Community 163 - "migration31-auth-provider.test-int.ts"
Cohesion: 0.40
Nodes (5): dirs(), migrateAll(), MIGRATIONS_DIR, SCHEMA_FILE, SCRATCH_DB

### Community 164 - "pagination.ts"
Cohesion: 0.40
Nodes (4): MAX_PAGE_SIZE, paginated(), Pagination, paginationSchema

### Community 165 - "migration27-user-role-stop.test-int.ts"
Cohesion: 0.50
Nodes (4): dirs(), migrateAll(), MIGRATIONS_DIR, SCRATCH_DB

### Community 166 - "whineSchema.test-int.ts"
Cohesion: 0.50
Nodes (4): dirs(), migrateAll(), MIGRATIONS_DIR, SCRATCH_DB

## Knowledge Gaps
- **52 isolated node(s):** `RFC-6238`, `RFC-6238`, `RFC-4514`, `RFC-4515`, `RFC-6238` (+47 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 1281 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **15 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `prisma` connect `ref_vitest` to `createUser`, `cli.ts`, `flagTypeAdmin.test-int.ts`, `run.ts`, `prismaCode`, `compat.ts`, `systemParameterRepository.ts`, `recoveryAfterFailures.test-int.ts`, `ldapClient.ts`, `rest.ts`, `fidelity.test-int.ts`, `createTaxonomy`, `componentRepository.ts`, `bugGroupsDerivedRead.test-int.ts`, `transport.ts`, `mfaRepository.ts`, `bugGroupVisibilityHardening.test-int.ts`, `workflowRepository.ts`, `timeTracking.test-int.ts`, `bugRepository.ts`, `scheduler.ts`, `importRun.ts`, `ValidationError`, `readSource`, `migration20-parity-fields.test-int.ts`, `transport.ts`, `extensions/registry.ts`, `ValidationError`, `errors.ts`, `authRepository.ts`, `ref_vitest`, `requireAuth`, `importPreflight.test-int.ts`, `UnauthorizedError`, `mfaPersistence.test-int.ts`, `ConflictError`, `services.test-int.ts`, `NotFoundError`, `seeAlsoUpdate.test-int.ts`, `permissionRepository.ts`, `requireAdmin`, `errors.ts`, `commentRepository.ts`, `infra/params.ts`, `mfaPolicy.test-int.ts`, `auth/index.ts`, `seed.ts`, `depTree.test-int.ts`, `importWriters.ts`, `bugExportRepository.ts`, `siteParams.ts`, `whineRepository.ts`, `authSecurityHardening.test-int.ts`?**
  _High betweenness centrality (0.068) - this node is a cross-community bridge._
- **Are the 11 inferred relationships involving `insertBug()` (e.g. with `makeBug()` and `makeBug()`) actually correct?**
  _`insertBug()` has 11 INFERRED edges - model-reasoned connections that need verification._
- **What connects `RFC-6238`, `RFC-6238`, `RFC-4514` to the rest of the system?**
  _52 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `createUser` be split into smaller, more focused modules?**
  _Cohesion score 0.045662100456621 - nodes in this community are weakly interconnected._
- **Why does `canSeeBug()` connect `permissions/index.ts` to `run.ts`, `bugVisibility.test.ts`, `M1–M8 task index (from `docs/plans/pv3-019-parallel-plan.md`)`, `permissionRepository.ts`, `Typezilla Parallel Plan — Full Bugzilla 5.2 Parity (pv3)`?**
  _High betweenness centrality (0.037) - this node is a cross-community bridge._
- **Should `attachmentTools.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.08502024291497975 - nodes in this community are weakly interconnected._
- **Why does `ValidationError` connect `ValidationError` to `auth/index.ts`, `createUser`, `flagTypeAdmin.test-int.ts`, `compat.ts`, `systemParameterRepository.ts`, `rest.ts`, `createTaxonomy`, `bugGroupsDerivedRead.test-int.ts`, `productRoutes`, `transport.ts`, `mfaRepository.ts`, `workflowRepository.ts`, `dependencyRepository.ts`, `bugRepository.ts`, `ValidationError`, `errors.ts`, `authRepository.ts`, `requireAuth`, `ConflictError`, `NotFoundError`, `permissionRepository.ts`, `requireAdmin`, `errors.ts`, `commentRepository.ts`, `auth/index.ts`, `depTree.test-int.ts`, `LdapAuthProvider`, `whineRepository.ts`?**
  _High betweenness centrality (0.028) - this node is a cross-community bridge._