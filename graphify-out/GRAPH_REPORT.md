# Graph Report - typezilla  (2026-11-23)

## Corpus Check
- 618 files · ~402,956 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 12 file(s) not represented in the graph (top: (none) 6, .example 2, .toml 1)

## Summary
- 3530 nodes · 10338 edges · 173 communities (159 shown, 14 thin omitted)
- Extraction: 97% EXTRACTED · 3% INFERRED · 0% AMBIGUOUS · INFERRED: 280 edges (avg confidence: 0.9)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `7f3957dd`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- createUser
- requireAdmin
- cli.ts
- Typezilla Rebuild Plan
- compat.ts
- NotFoundError
- getSentMails
- params/registry.ts
- ldapClient.ts
- firstParam
- mysql
- rest.ts
- ref_vitest
- ReportBuilder
- bugs.ts
- actions.ts
- savedSearchRepository.ts
- restRoutes
- transport.ts
- mfaRepository.ts
- ldap.ts
- workflowRepository.ts
- dependencyRepository.ts
- product.ts
- bugRepository.ts
- web/package.json
- importRun.ts
- writers/customFields.ts
- ForbiddenError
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
- m1Attachments.test.ts
- commentRepository.ts
- authRepository.ts
- dependencies
- t.ts
- cadence.ts
- voteSearch.test-int.ts
- ConflictError
- M6 Search and Bug Lists Brief
- Bugzilla 5.2 WebService Method Inventory (M0 task 1c)
- InMemoryImportMap
- M2 Importer Implementation Brief
- writers/taxonomy.ts
- reports/page.tsx
- importPreflight.test-int.ts
- server.ts
- schemas/auth.ts
- bugExportRepository.ts
- compilerOptions
- Typezilla Status
- Bugzilla 5.2 Parameter Inventory (Reference Only)
- NotFoundError
- compilerOptions
- Recon already done (paste into task prompts where noted)
- api.ts
- Typezilla
- bz52.web
- authSecurityHardening.test-int.ts
- zod
- schemas/customFields.ts
- mfaLockEnforcement.test-int.ts
- Custom Field EAV Storage
- install.sh
- services.test-int.ts
- allowBuilds
- csv.properties.test.ts
- permissionRepository.ts
- seeAlsoUpdate.test-int.ts
- Typezilla Status
- BugVote Model
- M1–M8 task index (from `docs/plans/pv3-019-parallel-plan.md`)
- search/report.ts
- exports
- AGENTS.md
- seeAlsoRepository.ts
- M0-M1 Implementation Plan
- scripts
- server/tsconfig.json
- bugs/[id]/page.tsx
- shared/tsconfig.json
- booleanChart.ts
- FlagType
- errorEnvelope.ts
- nav/registry.ts
- ref_mysql2
- Breaking Next.js Changes Warning
- Agent Model Pins
- Test Gate Commands
- seeAlso/index.ts
- shared/package.json
- cli.test.ts
- schemas/bug.ts
- M7 Notifications Brief
- buildCustomFieldsSchema.test.ts
- coreAuth.test-int.ts
- tree/page.tsx
- loginAs
- ldapClient.test.ts
- properties.test.ts
- directoryAccount.ts
- depTree.test-int.ts
- 2026-11-20 — M0 Wave 1
- importWriters.ts
- ref_node_url
- ref_node_fs
- API contract harness (Bugzilla 5.2 parity)
- fieldValues.ts
- 2026-11-20 — M0 Wave 1
- bugVisibility.test.ts
- helpers/db.ts
- importWritersAttachments.test-int.ts
- releaseCheck.ts
- migration26-impersonation.test-int.ts
- siteParams.ts
- paramAuth.ts
- pv2-018 Task 23 — Bugzilla REST v1 compatibility layer
- Bugzilla 5.2 Parity Matrix — Index
- flagTypeAdmin.test-int.ts
- run.ts
- bugs/page.tsx
- app.ts
- impersonation.test.ts
- feature.ts
- whines/page.tsx
- Importer fidelity harness (M0 task 3)
- catalogReferences.test.ts
- fidelity.test-int.ts
- bugzilla-5.2-matrix.md
- noDefaultExport.ts
- noItems.ts
- flagRepository.ts
- whines.ts
- ProductGroupControlRecord
- migration20-parity-fields.test-int.ts
- shadowDb.ts
- createUser
- migration31-auth-provider.test-int.ts
- booleanChart.properties.test.ts
- quicksearch.ts
- scheduler.ts
- bugGroupVisibilityHardening.test-int.ts
- importGuard.test.ts
- Typezilla Parallel Plan — Full Bugzilla 5.2 Parity (pv3)
- M2 — Admin configuration
- web/src/i18n/index.ts
- runtimeContracts.test.ts
- M3 — Bug features
- actorContext.ts
- schemas/flag.ts
- openapi.test-int.ts
- envAuth.ts
- customFieldRoutes.test-int.ts
- migration29-user-locale.test-int.ts
- M5 — Mail
- search/timeTracking.test.ts
- votes.test.ts
- getDatabaseUrl
- M4 — Search, lists and reports
- enabled.test.ts

## God Nodes (most connected - your core abstractions)
1. `prisma` - 181 edges
2. `createUser()` - 164 edges
3. `createTaxonomy()` - 152 edges
4. `insertBug()` - 131 edges
5. `NotFoundError` - 120 edges
6. `ValidationError` - 114 edges
7. `createGroupRow()` - 106 edges
8. `buildApp()` - 101 edges
9. `addToGroup()` - 90 edges
10. `restRoutes()` - 81 edges

## Surprising Connections (you probably didn't know these)
- `Remaining review follow-ups` --references--> `BugChildTable`  [INFERRED]
  docs/plans/pv3-019-execution.md → apps/server/src/sanity/queries.ts
- `Remaining review follow-ups` --references--> `BugIdColumn`  [INFERRED]
  docs/plans/pv3-019-execution.md → apps/server/src/sanity/queries.ts
- `Recon already done (paste into task prompts where noted)` --references--> `Session`  [INFERRED]
  docs/plans/pv2-018-parallel-plan.md → apps/server/src/auth/paramAuth.ts
- `Playwright e2e tests (`apps/web/e2e/`)` --references--> `runSeed()`  [INFERRED]
  docs/plans/v1-010-m9-brief.md → apps/server/src/db/seed.ts
- `Wave 1 (parallel)` --references--> `validateTransition()`  [INFERRED]
  docs/plans/pv3-019-parallel-plan.md → packages/shared/src/workflow/index.ts

## Import Cycles
- 2-file cycle: `apps/server/src/repositories/bugRepository.ts -> apps/server/src/repositories/timeTrackingRepository.ts -> apps/server/src/repositories/bugRepository.ts`
- 2-file cycle: `packages/shared/src/permissions/bugVisibility.ts -> packages/shared/src/permissions/index.ts -> packages/shared/src/permissions/bugVisibility.ts`
- 3-file cycle: `apps/server/src/repositories/bugRepository.ts -> apps/server/src/repositories/timeTrackingRepository.ts -> apps/server/src/repositories/savedSearchRepository.ts -> apps/server/src/repositories/bugRepository.ts`
- 3-file cycle: `apps/server/src/repositories/bugRepository.ts -> apps/server/src/repositories/timeTrackingRepository.ts -> apps/server/src/repositories/reportRepository.ts -> apps/server/src/repositories/bugRepository.ts`
- 4-file cycle: `apps/server/src/repositories/bugRepository.ts -> apps/server/src/repositories/timeTrackingRepository.ts -> apps/server/src/repositories/reportRepository.ts -> apps/server/src/repositories/savedSearchRepository.ts -> apps/server/src/repositories/bugRepository.ts`

## Hyperedges (group relationships)
- **Post-v1 milestone sequence M1-M5** — docs_plans_pv1_011_post_v1_brief_m1_parity_fields, docs_plans_pv1_011_post_v1_brief_m2_importer, docs_plans_pv1_011_post_v1_brief_m3_custom_fields, docs_plans_pv1_011_post_v1_brief_m4_reports_whining, docs_plans_pv1_011_post_v1_brief_m5_voting [EXTRACTED 1.00]
- **v1 rebuild milestone briefs implementing the rebuild plan** — docs_plans_v1_001_typezilla_rebuild_rebuild_plan, docs_plans_v1_002_m0_m1_brief_m0_m1_brief, docs_plans_v1_003_m2_brief_identity_sessions, docs_plans_v1_004_m3_brief_permission_engine_brief, docs_plans_v1_005_m4_brief_bug_lifecycle_brief, docs_plans_v1_006_m5_brief_attachments_flags_brief, docs_plans_v1_007_m6_brief_search_brief, docs_plans_v1_008_m7_brief_notifications_brief, docs_plans_v1_009_m8_brief_rest_hardening_brief [EXTRACTED 1.00]
- **Whining feature stack: scheduler, at-most-once sends, user-facing docs** — readme_whining, docs_plans_pv1_014_m4_brief_whine_scheduler, docs_plans_pv1_014_m4_brief_at_most_once_sends [INFERRED 0.85]

## Communities (173 total, 14 thin omitted)

### Community 0 - "createUser"
Cohesion: 0.05
Nodes (29): FIXTURES_DIR, SeedContext, SEEDS, seedUser(), createApiKeyFor(), createUser(), authed(), authHeaders() (+21 more)

### Community 1 - "requireAdmin"
Cohesion: 0.16
Nodes (19): addMember(), assertNoInheritanceCycle(), createGroup(), grantMembership(), removeMember(), requireBless(), setBugGroups(), setGroupMfaRequirement() (+11 more)

### Community 2 - "cli.ts"
Cohesion: 0.05
Nodes (45): CliDeps, defaultSource(), errorText(), issueLines(), Out, printReport(), runCli(), Source (+37 more)

### Community 3 - "Typezilla Rebuild Plan"
Cohesion: 0.09
Nodes (18): Permission Engine Design, Typezilla Rebuild Plan, Monorepo Layout, Test Strategy, Bug Workflow State Machine, M2 Identity and Sessions Brief, Permission Property Invariants, M3 Permission Engine Brief (+10 more)

### Community 4 - "compat.ts"
Cohesion: 0.11
Nodes (44): getAttachment(), withKeywords(), withMyVote(), getVoteState(), parseId(), body(), bugNames(), COMPAT_COLUMNS (+36 more)

### Community 5 - "NotFoundError"
Cohesion: 0.13
Nodes (32): NotFoundError, createClassification(), deleteClassification(), listClassifications(), updateClassification(), assertComponent(), assertProduct(), componentInclude (+24 more)

### Community 6 - "getSentMails"
Cohesion: 0.09
Nodes (18): getSentMails(), changeEmail(), post(), T0, changeEmail(), failLogins(), login(), loginAsAdmin() (+10 more)

### Community 7 - "params/registry.ts"
Cohesion: 0.14
Nodes (12): loadParamsTransform(), PARAM_NAMES, PARAM_PANELS, PARAM_REGISTRY, PARAMS, ParamSpec, ParamType, SELECT_CHOICES (+4 more)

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
Cohesion: 0.05
Nodes (36): listFieldValues(), addCommentBody, createWhineBody, csvExportQuery, id, idOrAliasParams, idParams, listBugsQuery (+28 more)

### Community 12 - "ref_vitest"
Cohesion: 0.06
Nodes (27): adapter, CORE_GROUPS, ensureCoreGroups(), primary, prisma, runSeed(), createComponent(), createProduct() (+19 more)

### Community 13 - "ReportBuilder"
Cohesion: 0.07
Nodes (18): EntityCounts, ImportReport, ImportWarning, ReportBuilder, harness(), loadParamsWriter(), loadValuesTransform(), loadValuesWriter() (+10 more)

### Community 14 - "bugs.ts"
Cohesion: 0.08
Nodes (28): ACTIVITY_FIELD_NAMES, ActivityLookups, ActivityRow, EMAIL_FIELDS, mapActivity(), BugRow, attachIdFromExtraData(), CommentRow (+20 more)

### Community 15 - "actions.ts"
Cohesion: 0.13
Nodes (52): addCcAction(), addCommentAction(), addDependencyAction(), adminCrud(), adoptSessionCookie(), controlField(), createBugAction(), createClassificationAction() (+44 more)

### Community 16 - "savedSearchRepository.ts"
Cohesion: 0.06
Nodes (34): clearSentMails(), createSavedSearch(), createWhine(), assignBugToGroup(), createBugGroupRow(), restrictedPairFixture(), seedDueWhineOn(), authed() (+26 more)

### Community 17 - "restRoutes"
Cohesion: 0.09
Nodes (38): WatchError, recordActivity(), assertAttachmentSize(), createAttachment(), addCc(), listCc(), removeCc(), updateBug() (+30 more)

### Community 18 - "transport.ts"
Cohesion: 0.14
Nodes (21): ascending(), bugIdsWhere(), runSanityChecks(), SanityProblem, BUG_CHILD_TABLES, BugChildTable, BugIdColumn, deleteOrphanedRows() (+13 more)

### Community 19 - "mfaRepository.ts"
Cohesion: 0.11
Nodes (38): base32Decode(), base32Encode(), generateTotpSecret(), otpauthUrl(), totpAt(), RFC-6238, verifyTotp(), verifyTotpStep() (+30 more)

### Community 20 - "ldap.ts"
Cohesion: 0.12
Nodes (19): filterAttributes(), LdapFilter, matchesFilter(), parseLdapFilter(), parseOne(), unescapeValue(), values(), attribute() (+11 more)

### Community 21 - "workflowRepository.ts"
Cohesion: 0.15
Nodes (17): assertNoStrandedBugs(), findTransition(), getWorkflowDefinition(), pairKey(), saveWorkflowDefinition(), WorkflowDb, DEFAULT_WORKFLOW, ParsedWorkflowDefinition (+9 more)

### Community 22 - "dependencyRepository.ts"
Cohesion: 0.10
Nodes (29): WorkflowError, addDependency(), buildDirectionTree(), deepestLevel(), DependencyTree, DependencyTreeNode, DependencyTreeOptions, expandNode() (+21 more)

### Community 23 - "product.ts"
Cohesion: 0.25
Nodes (8): createProductSchema, GROUP_CONTROLS, groupControlSchema, productGroupControlSchema, votePolicySchema, BugVoteCount, castVoteSchema, INT32_MAX

### Community 24 - "bugRepository.ts"
Cohesion: 0.06
Nodes (26): InvalidReferenceError, applyCreateParams(), assertMilestoneInProduct(), assertOk(), assertReferencesExist(), BugListQuery, BugPatch, BugReferences (+18 more)

### Community 25 - "web/package.json"
Cohesion: 0.10
Nodes (25): dependencies, next@^16.4.6, react@^19.3.1, react-dom@^19.3.1, @typezilla/shared@workspace:*, devDependencies, mysql2@^3.24.6, @playwright/test@^1.64.1 (+17 more)

### Community 26 - "importRun.ts"
Cohesion: 0.11
Nodes (14): failingSource(), fixtureSql(), FROZEN, runFixtureImport(), snapshotTarget(), tableCounts(), tableNames(), Fixture (+6 more)

### Community 27 - "writers/customFields.ts"
Cohesion: 0.08
Nodes (27): CustomFieldType, inferType(), isBoolean(), isDate(), mapFieldType(), MappedFieldType, MergedOption, mergeOptions() (+19 more)

### Community 28 - "ForbiddenError"
Cohesion: 0.09
Nodes (40): ForbiddenError, assertGroupChangeAllowed(), compileBugWhere(), listBugs(), editComment(), shapeWorkTime(), CustomFieldView, loadDefinitions() (+32 more)

### Community 29 - "xml.ts"
Cohesion: 0.09
Nodes (35): ATTACHMENT_CONTAINERS, ATTACHMENT_SCALARS, AttachmentRow, BUG_CONTAINERS, BUG_SCALARS, BugRow, buildTree(), CcRow (+27 more)

### Community 30 - "booleanChartCustomFields.test.ts"
Cohesion: 0.19
Nodes (10): booleanChartSchema, compileChart(), OPERATORS, one(), single(), one(), single(), cf() (+2 more)

### Community 31 - "permissions/index.ts"
Cohesion: 0.16
Nodes (15): M1 — Security and data model, Wave 2 (depends on 3, 5, 7), Wave 3 (depends on 8–13), Wave 4 (depends on 14, 15), Wave 5 (depends on 17), Wave 6 (depends on 16–20), BugVisibilityContext, canSeeBug() (+7 more)

### Community 32 - "workflow.ts"
Cohesion: 0.06
Nodes (27): BugLookups, mapBug(), mapBugTime(), Condition, convertSavedSearch(), FIELDS, IGNORED, NamedQueryRow (+19 more)

### Community 33 - "transport.ts"
Cohesion: 0.20
Nodes (17): claimable(), createEnvTransport(), deliver(), flushMailQueue(), getTransport(), isOn(), MailTransport, readParam() (+9 more)

### Community 34 - "extensions/registry.ts"
Cohesion: 0.09
Nodes (18): bugAfterUpdate, BugAfterUpdateContext, bugBeforeUpdate, BugBeforeUpdateContext, HookHandler, hooks, HookUnregister, HookVetoError (+10 more)

### Community 35 - "transform/groups.ts"
Cohesion: 0.19
Nodes (13): CONTROL_VALUES, flattenGroups(), GroupGroupRow, GroupRow, mapGroup(), mapGroupName(), UserGroupRow, mapUser() (+5 more)

### Community 36 - "e2e/helpers.ts"
Cohesion: 0.17
Nodes (9): ADMIN, API, loginAs(), PASSWORD, USER, bugIds, db(), seedTimes() (+1 more)

### Community 37 - "steps"
Cohesion: 0.15
Nodes (16): runs-on, steps, jobs, e2e, test, name, on, pull_request (+8 more)

### Community 38 - "devDependencies"
Cohesion: 0.22
Nodes (9): devDependencies, @types/bcrypt@^6.0.0, @types/nodemailer@^8.0.2, typescript@^5.9.3, vitest@^5.0.5, typescript, vitest, @types/bcrypt (+1 more)

### Community 39 - "ValidationError"
Cohesion: 0.07
Nodes (49): ValidationError, listActivity(), addCustomFieldOption(), afterValue(), assertField(), assertProductsExist(), assertVisibilityControl(), beforeValue() (+41 more)

### Community 40 - "mail.ts"
Cohesion: 0.25
Nodes (5): BuildWhineMailInput, MAIL_ROW_CAP, WhineRow, base, load()

### Community 41 - "src/index.ts"
Cohesion: 0.08
Nodes (15): VERSION, createAttachmentSchema, EditCommentInput, editCommentSchema, ListCommentsQuery, listCommentsQuerySchema, NOTIFICATION_EVENTS, NotificationEvent (+7 more)

### Community 42 - "package.json"
Cohesion: 0.12
Nodes (17): devDependencies, typescript@^5.9.3, vitest@^5.0.5, typescript, vitest, name, packageManager, private (+9 more)

### Community 43 - "m1Attachments.test.ts"
Cohesion: 0.23
Nodes (7): AttachmentRow, mapAttachment(), AttachmentInput, writeAttachment(), lookups, lookups, row

### Community 44 - "commentRepository.ts"
Cohesion: 0.15
Nodes (15): assertChangeParams(), listComments(), paramFlag(), paramInt(), applySearchDefaults(), DEFAULT_QUERY_FIELDS, parseDefaultQuery(), getSystemParameterValue() (+7 more)

### Community 45 - "authRepository.ts"
Cohesion: 0.10
Nodes (48): applyRegistrationPolicy(), Complexity, COMPLEXITY_RULES, configuredComplexity(), loginPasswordNeedsChange(), parseRegexpParam(), sessionCookieSettings(), ldapOverrides() (+40 more)

### Community 46 - "dependencies"
Cohesion: 0.08
Nodes (32): dependencies, bcrypt@^6.0.0, fastify@^5.12.7, @fastify/cookie@^11.1.3, @fastify/multipart@^10.1.5, @fastify/rate-limit@^11.2.1, @fastify/swagger@^9.9.2, @fastify/swagger-ui@^6.1.2 (+24 more)

### Community 47 - "t.ts"
Cohesion: 0.19
Nodes (11): Catalog, catalog, en, localeSchema, UserLocale, mailCatalog, mailEn, mailNo (+3 more)

### Community 48 - "cadence.ts"
Cohesion: 0.27
Nodes (7): isDue(), isoDayOfWeek(), nextDueAfter(), slotOn(), WhineScheduleSpec, daily, load()

### Community 49 - "voteSearch.test-int.ts"
Cohesion: 0.36
Nodes (5): authed(), marker(), setup(), setVotes(), votesSum()

### Community 50 - "ConflictError"
Cohesion: 0.14
Nodes (20): ConflictError, mapAliasConflict(), assertVisibilityValue(), BUG_COLUMN, createFieldValue(), deleteFieldValue(), findOrThrow(), updateFieldValue() (+12 more)

### Community 51 - "M6 Search and Bug Lists Brief"
Cohesion: 0.15
Nodes (9): Whine Scheduler, Boolean Chart Query Builder, CSV Export Function, Quicksearch Parser, Saved Searches, M6 Search and Bug Lists Brief, CSV Export, Grouped-Count Reports (+1 more)

### Community 52 - "Bugzilla 5.2 WebService Method Inventory (M0 task 1c)"
Cohesion: 0.15
Nodes (13): Bugzilla 5.2 WebService Method Inventory (M0 task 1c), Bugzilla::WebService::Bug, Bugzilla::WebService::BugUserLastVisit, Bugzilla::WebService::Bugzilla, Bugzilla::WebService::Classification, Bugzilla::WebService::Component, Bugzilla::WebService::FlagType, Bugzilla::WebService::Group (+5 more)

### Community 54 - "M2 Importer Implementation Brief"
Cohesion: 0.18
Nodes (9): Bugzilla 5 Test Fixture, Golden Import Snapshot, ImportMap Id Mapping, Import Report, M2 Importer Implementation Brief, M2 Outcome Notes, Import Preflight Checks, Source Charset Modes (+1 more)

### Community 55 - "writers/taxonomy.ts"
Cohesion: 0.12
Nodes (17): mapControlValue(), diffVisibility(), GroupControlRow, mapGroupControl(), ClassificationRow, mapClassification(), Named, TaxonomyInput (+9 more)

### Community 56 - "reports/page.tsx"
Cohesion: 0.25
Nodes (8): GROUP_BY_FIELDS, Report, ReportGroup, ReportsPage(), SavedSearch, TimeReport, TimeReportGroup, barWidth()

### Community 57 - "importPreflight.test-int.ts"
Cohesion: 0.18
Nodes (14): fakeSource(), FakeSourceOptions, fullColumns(), Row, SchemaColumn, importOptions(), loadPreflight(), loadRun() (+6 more)

### Community 58 - "server.ts"
Cohesion: 0.09
Nodes (16): SEED_PASSWORD, StartOptions, startMysqlOnce(), Running, flushMailQueue, Running, API_PORT, globalSetup() (+8 more)

### Community 59 - "schemas/auth.ts"
Cohesion: 0.17
Nodes (13): activateSchema, createApiKeySchema, emailChangeSchema, forgotPasswordSchema, LoginInput, loginSchema, passwordPolicy(), RegisterInput (+5 more)

### Community 60 - "bugExportRepository.ts"
Cohesion: 0.17
Nodes (16): ActivityRow, AttachmentRow, CommentRow, findBug(), isInsider(), loadBugExport(), getInsiderGroupId(), getVisibleProductIds() (+8 more)

### Community 61 - "compilerOptions"
Cohesion: 0.18
Nodes (10): compilerOptions, allowJs, incremental, jsx, moduleResolution, plugins, exclude, extends (+2 more)

### Community 62 - "Typezilla Status"
Cohesion: 0.29
Nodes (4): Ops 015 Harness and Hygiene, Phase 5 Cost Results, Parallel Integration Suite, Per-worker Database Schemas

### Community 63 - "Bugzilla 5.2 Parameter Inventory (Reference Only)"
Cohesion: 0.11
Nodes (19): Bugzilla 5.2 Parameter Inventory (Reference Only), Counts, Panel: Admin (`Bugzilla/Config/Admin.pm`, sortkey 200) — 4 parameters, Panel: Advanced (`Bugzilla/Config/Advanced.pm`, sortkey 1700) — 4 parameters, Panel: Attachment (`Bugzilla/Config/Attachment.pm`, sortkey 400) — 5 parameters, Panel: Auth (`Bugzilla/Config/Auth.pm`, sortkey 300) — 14 parameters, Panel: BugChange (`Bugzilla/Config/BugChange.pm`, sortkey 500) — 7 parameters, Panel: BugFields (`Bugzilla/Config/BugFields.pm`, sortkey 600) — 10 parameters (+11 more)

### Community 64 - "NotFoundError"
Cohesion: 0.13
Nodes (23): deleteBug(), getSetting(), getSettingValue(), listSettings(), SELECT, setSettingDefault(), deleteUser(), present() (+15 more)

### Community 65 - "compilerOptions"
Cohesion: 0.20
Nodes (9): compilerOptions, esModuleInterop, forceConsistentCasingInFileNames, module, moduleResolution, noEmit, skipLibCheck, strict (+1 more)

### Community 66 - "Recon already done (paste into task prompts where noted)"
Cohesion: 0.14
Nodes (9): BugForRecipients, resolveRecipients(), sendMail, state, bug, base, base, Wave 1 (parallel — all red tests + recon; no two tasks touch the same file) (+1 more)

### Community 67 - "api.ts"
Cohesion: 0.11
Nodes (17): config, GET(), GET(), ImpersonationBanner(), metadata, RootLayout(), ProfilePage(), GET() (+9 more)

### Community 68 - "Typezilla"
Cohesion: 0.22
Nodes (3): Bugzilla 5 Importer, Custom Fields, Typezilla

### Community 69 - "bz52.web"
Cohesion: 0.09
Nodes (22): context, dockerfile, build, environment, image, tmpfs, volumes, build (+14 more)

### Community 70 - "authSecurityHardening.test-int.ts"
Cohesion: 0.24
Nodes (9): base32Decode(), codeFor(), enrollAndActivate(), passwordLoginForMfa(), post(), STEP, T0, totpAt() (+1 more)

### Community 71 - "zod"
Cohesion: 0.07
Nodes (50): runWithActor(), fastify, FastifyRequest, requireAuth(), resolveUser(), addFlagExclusion(), addFlagInclusion(), addTarget() (+42 more)

### Community 72 - "schemas/customFields.ts"
Cohesion: 0.18
Nodes (11): CUSTOM_FIELD_TYPES, CustomFieldInput, CustomFieldOptionInput, customFieldOptionInputSchema, CustomFieldType, customFieldTypeSchema, fieldValueSchema(), httpUrl (+3 more)

### Community 73 - "mfaLockEnforcement.test-int.ts"
Cohesion: 0.26
Nodes (10): base32Decode(), codeFor(), enrollAndActivate(), lockOutViaWrongTotp(), passwordLoginForMfa(), post(), STEP, T0 (+2 more)

### Community 74 - "Custom Field EAV Storage"
Cohesion: 0.29
Nodes (5): M3 Custom Fields, Runtime Zod Schema Builder, Custom Field EAV Storage, M3 Custom Fields Implementation Brief, M3 Outcome Notes

### Community 75 - "install.sh"
Cohesion: 0.52
Nodes (6): die(), info(), prompt(), install.sh script, success(), warn()

### Community 76 - "services.test-int.ts"
Cohesion: 0.12
Nodes (5): resolveWorkerId(), ENV_VARS, PARAMS, radiusAccept(), startRadiusServer()

### Community 77 - "allowBuilds"
Cohesion: 0.29
Nodes (6): allowBuilds, bcrypt, esbuild, prisma, @prisma/engines, packages

### Community 78 - "csv.properties.test.ts"
Cohesion: 0.23
Nodes (6): bugsToCSV(), cell(), RFC-4180, cell, RFC-4180, RFC-4180

### Community 79 - "permissionRepository.ts"
Cohesion: 0.08
Nodes (33): runMailBeforeSendHooks(), BugChange, sendBugMail(), assertAttachmentVisible(), authorizeAttachmentEdit(), deleteAttachment(), FIELD_NAMES, isAdminMember() (+25 more)

### Community 80 - "seeAlsoUpdate.test-int.ts"
Cohesion: 0.24
Nodes (4): authHeaders(), editorFixture(), getBug(), putBug()

### Community 81 - "Typezilla Status"
Cohesion: 0.17
Nodes (11): M1 Parity Fields and Audit Completeness, M2 Bugzilla 5 Importer, M4 Reports and Whining, M5 Voting, Post-v1 Implementation Plan, M4 Outcome Notes, M4 Reports and Whining Brief, M5 Review Follow-ups (+3 more)

### Community 83 - "M1–M8 task index (from `docs/plans/pv3-019-parallel-plan.md`)"
Cohesion: 0.20
Nodes (10): M0 — Specification and harnesses (tasks 1–7), M1–M8 task index (from `docs/plans/pv3-019-parallel-plan.md`), M1 — Security and data model (tasks 8–21), M2 — Admin configuration (tasks 22–44), M3 — Bug features (tasks 45–63), M4 — Search, lists and reports (tasks 64–82), M5 — Mail (tasks 83–94), M6 — API contracts (tasks 95–107) (+2 more)

### Community 84 - "search/report.ts"
Cohesion: 0.29
Nodes (7): FieldDef, GROUP_BY_FIELDS, GROUPABLE_CUSTOM_TYPES, groupRows(), ReportGroup, validateGroupBy(), defs

### Community 85 - "exports"
Cohesion: 0.18
Nodes (11): exports, ./i18n, ./import/xml, ./params, ./permissions, ./permissions/bugVisibility, ./search, ./seeAlso (+3 more)

### Community 87 - "seeAlsoRepository.ts"
Cohesion: 0.30
Nodes (19): addSeeAlsoUrl(), applyCreateSeeAlso(), assertCanEditAll(), BugLock, canEditLocalBug(), isAppError(), listInTx(), listSeeAlso() (+11 more)

### Community 88 - "M0-M1 Implementation Plan"
Cohesion: 0.29
Nodes (5): M0-M1 Implementation Brief, mysql-memory-server Integration Testing, BugActivity Audit Rows, M0-M1 Implementation Plan, truncateAll Per-test Reset

### Community 89 - "scripts"
Cohesion: 0.40
Nodes (5): scripts, dev, import, seed, test:integration

### Community 90 - "server/tsconfig.json"
Cohesion: 0.50
Nodes (3): extends, include, ../../tsconfig.base.json

### Community 91 - "bugs/[id]/page.tsx"
Cohesion: 0.10
Nodes (28): CustomFieldInputs(), Activity, BugPage(), Comment, Flag, ProductWithMilestones, BugTimes, isTimeMember() (+20 more)

### Community 92 - "shared/tsconfig.json"
Cohesion: 0.50
Nodes (3): extends, include, ../../tsconfig.base.json

### Community 93 - "booleanChart.ts"
Cohesion: 0.17
Nodes (15): BooleanChartGroup, BugWhere, CHART_FIELDS, compileCondition(), compileCustomCondition(), conditionSchema, customEqualsLeaf(), customRangeLeaf() (+7 more)

### Community 94 - "FlagType"
Cohesion: 0.32
Nodes (8): FlagType, Component, Named, Bug, Fragment summary, Owning-task mapping (plan `docs/plans/pv3-019-parallel-plan.md`), Summary, Transport surface notes

### Community 95 - "errorEnvelope.ts"
Cohesion: 0.09
Nodes (24): errorEnvelope(), HttpError, registerErrorEnvelope(), showsDebug(), toStatus(), inGroupParam(), 1.2 `/rest/*` in `apps/server/src/routes/products.ts`, 1.3 Non-`/rest` in `apps/server/src/routes/auth.ts` (+16 more)

### Community 96 - "nav/registry.ts"
Cohesion: 0.36
Nodes (6): navItems, loadNavItems(), NavItemModule, navItemsFor(), NavAudience, NavItem

### Community 97 - "ref_mysql2"
Cohesion: 0.08
Nodes (32): FIXTURE_DIR, fixtureDbName(), loadBugzillaFixture(), scratchDbName(), startMysqlOnceForWorker(), BRIEF_TABLES, Fixture, load() (+24 more)

### Community 102 - "seeAlso/index.ts"
Cohesion: 0.22
Nodes (12): classifyTracker(), invalid(), isSeeAlsoUrl(), NormalizedSeeAlsoUrl, normalizeSeeAlsoUrl(), positiveInt(), seeAlsoMutationBodySchema, seeAlsoReplacementSchema (+4 more)

### Community 103 - "shared/package.json"
Cohesion: 0.19
Nodes (12): dependencies, zod@^4.6.7, devDependencies, fast-check@^4.10.2, @types/node@^26.6.6, typescript@^5.9.3, name, private (+4 more)

### Community 104 - "cli.test.ts"
Cohesion: 0.27
Nodes (7): loadCli(), ARGV, BLOCKER, exec(), execXml(), harness(), REPORT

### Community 105 - "schemas/bug.ts"
Cohesion: 0.15
Nodes (7): alias, CreateBugInput, createBugSchema, isoDate, timeInputSchema, validPayload, base

### Community 106 - "M7 Notifications Brief"
Cohesion: 0.50
Nodes (3): Bugmail Composer, Email Preferences, M7 Notifications Brief

### Community 107 - "buildCustomFieldsSchema.test.ts"
Cohesion: 0.20
Nodes (10): buildCustomFieldsSchema(), isClear(), all, create(), due, flag, tags, team (+2 more)

### Community 108 - "coreAuth.test-int.ts"
Cohesion: 0.21
Nodes (9): file(), makeBug(), setup(), makeAdmin(), makeBug(), multipart(), PARAMS, upload() (+1 more)

### Community 109 - "tree/page.tsx"
Cohesion: 0.31
Nodes (5): BugTreePage(), DependencyTree, TreeBranch(), TreeNode, TreeControls()

### Community 110 - "loginAs"
Cohesion: 0.04
Nodes (55): loginAs(), TestUser, authorOwnsAttachment(), editorAuthoredAttachmentOnOthersBug(), insertAttachment(), spies, base32Decode(), codeFor() (+47 more)

### Community 111 - "ldapClient.test.ts"
Cohesion: 0.33
Nodes (12): encodeLength(), enumerated(), ldapMessage(), ldapResult(), octetString(), parseChildren(), parseTlv(), SearchEvent (+4 more)

### Community 112 - "properties.test.ts"
Cohesion: 0.22
Nodes (8): canConfirmBug(), canEnterBug(), hasFlag(), Flag, control, controls, flagFns, groupIds

### Community 113 - "directoryAccount.ts"
Cohesion: 0.16
Nodes (15): INVALID_CREDENTIALS, isLocalAccount(), signInDirectoryAccount(), authenticateRadius(), loginInput, RadiusConfig, attribute(), hidePassword() (+7 more)

### Community 114 - "depTree.test-int.ts"
Cohesion: 0.09
Nodes (22): setSystemParameter(), adminGroup(), editbugsGroup(), file(), makeAuthorAndBug(), makeBug(), setup(), configureDot() (+14 more)

### Community 115 - "2026-11-20 — M0 Wave 1"
Cohesion: 0.20
Nodes (9): 2026-11-20 — M0 Wave 1, M1 execution and first gate, M2 implementation and working gate, M3 task 53 + 52 — schema slice and importer M3 (2026-11-22), Next work, Next work, pv3 execution log, Reference environment (+1 more)

### Community 116 - "importWriters.ts"
Cohesion: 0.13
Nodes (24): bugBatch(), Ctx, importAttachments(), importBugs(), importTaxonomy(), importThroughBugs(), importUsers(), newCtx() (+16 more)

### Community 117 - "ref_node_url"
Cohesion: 0.13
Nodes (11): readme, FIXTURE_README, README, compose(), install(), read(), readme(), around() (+3 more)

### Community 118 - "ref_node_fs"
Cohesion: 0.09
Nodes (20): FeatureRouteModule, featureRoutes(), loadFeatureRouteModules(), ContractCase, ContractFixture, loadFixtures(), normalizeVolatile(), typezillaPath() (+12 more)

### Community 119 - "API contract harness (Bugzilla 5.2 parity)"
Cohesion: 0.33
Nodes (5): API contract harness (Bugzilla 5.2 parity), Fixtures, Layout, Recording fixtures from the live 5.2 reference, Running the replay (offline, deterministic)

### Community 120 - "fieldValues.ts"
Cohesion: 0.38
Nodes (5): EDITABLE_FIELD_NAMES, EditableFieldName, editableFieldNameSchema, FieldValueInput, fieldValueInputSchema

### Community 121 - "2026-11-20 — M0 Wave 1"
Cohesion: 0.11
Nodes (17): Corrections made during orchestrator verification, Delegation outcomes, BugStatus, isReopen(), REOPEN_TARGETS, Resolution, RESOLVED_STATUSES, TRANSITIONS (+9 more)

### Community 122 - "bugVisibility.test.ts"
Cohesion: 0.24
Nodes (5): VisibilityControl, CONTROL_VALUES, distinctIds(), groupsAndOutsideUser(), userIdOutsideGroups()

### Community 123 - "helpers/db.ts"
Cohesion: 0.13
Nodes (19): mysql-memory-server@^1.17.0, bootStandalone(), bootWorkerDb(), defaultDeps, MySQLDB, schemaNameForWorker(), schemaNameFromUrl(), SqlConnection (+11 more)

### Community 124 - "importWritersAttachments.test-int.ts"
Cohesion: 0.28
Nodes (5): fetchFixtureBlob(), FIXTURE_BLOBS, readSource(), row(), write()

### Community 125 - "releaseCheck.ts"
Cohesion: 0.29
Nodes (9): CacheConfig, cacheGet(), cacheKey(), cacheSet(), exchange(), pickServer(), fetchText(), lastAttempt (+1 more)

### Community 126 - "migration26-impersonation.test-int.ts"
Cohesion: 0.50
Nodes (4): dirs(), migrateAll(), MIGRATIONS_DIR, SCRATCH_DB

### Community 127 - "siteParams.ts"
Cohesion: 0.21
Nodes (12): DISPLAY_PARAMS, escapeHtml(), fastify, FastifyRequest, isAdmin(), maskEmails(), pathOf(), PUBLIC_PREFIXES (+4 more)

### Community 128 - "paramAuth.ts"
Cohesion: 0.09
Nodes (24): AuthProvider, fastify, FastifyInstance, getAuthProvider(), ldapEnvConfig(), parseRoleMap(), LDAP_PARAMS, RADIUS_PARAMS (+16 more)

### Community 129 - "pv2-018 Task 23 — Bugzilla REST v1 compatibility layer"
Cohesion: 0.22
Nodes (8): productRoutes(), 1. Auth (Bugzilla credential forms), 2. login / logout / valid_login, 3. Bug routes and response shapes, 4. cc / votes adapters, product / user / field, 5. Intentional deviations (documented, not chased), 6. Test/verification record, pv2-018 Task 23 — Bugzilla REST v1 compatibility layer

### Community 130 - "Bugzilla 5.2 Parity Matrix — Index"
Cohesion: 0.40
Nodes (5): Assessment progress, Bugzilla 5.2 Parity Matrix — Index, Owning milestone/task explanation, Scope definitions, Status of this index

### Community 131 - "flagTypeAdmin.test-int.ts"
Cohesion: 0.28
Nodes (5): createVersion(), anyVersion(), authed(), makeGroupedType(), makeType()

### Community 132 - "run.ts"
Cohesion: 0.07
Nodes (53): PreflightError, DRY_RUN_TABLES, ImportStageError, runImport(), mapCommentTags(), FlagRow, FlagTargetRow, FlagTypeRow (+45 more)

### Community 133 - "bugs/page.tsx"
Cohesion: 0.50
Nodes (4): BUG_SORTS, BugListPage(), BugRow, toInt()

### Community 134 - "app.ts"
Cohesion: 0.09
Nodes (22): buildApp(), firstHeader(), loggerConfig(), normalize(), resolveClientIp(), assignBugToGroup(), createBugGroupRow(), restrictedFixture() (+14 more)

### Community 135 - "impersonation.test.ts"
Cohesion: 0.25
Nodes (6): ADMIN, adminSession, db, impersonationSession, inject(), TARGET

### Community 137 - "whines/page.tsx"
Cohesion: 0.33
Nodes (6): cadenceLabel(), DAY_KEYS, SavedSearch, Whine, WhinesPage(), Translate

### Community 138 - "Importer fidelity harness (M0 task 3)"
Cohesion: 0.40
Nodes (4): Current state: MINIMAL DEV FIXTURE (intentionally red), Importer fidelity harness (M0 task 3), Regenerating the reference dump, Running

### Community 139 - "catalogReferences.test.ts"
Cohesion: 0.50
Nodes (4): here, referencedKeys(), SRC_ROOTS, tsFiles()

### Community 140 - "fidelity.test-int.ts"
Cohesion: 0.29
Nodes (4): SQL_PATH, statusMappings, targetRows(), targetTables()

### Community 141 - "bugzilla-5.2-matrix.md"
Cohesion: 0.22
Nodes (4): Bugzilla 5.2 Reference Inventory — CGI Scripts, email_in.pl, and User Settings, Root CGI scripts and email_in.pl, Row counts, User setting definitions

### Community 144 - "flagRepository.ts"
Cohesion: 0.17
Nodes (14): currentActor(), ActivityChange, activityEntry(), activityValue(), assertApplies(), ccAddresses(), clearFlag(), createFlagType() (+6 more)

### Community 146 - "ProductGroupControlRecord"
Cohesion: 0.28
Nodes (5): ProductGroupControlRecord, BugVisibilityContext, Ctx, ctx(), reporterAndCc()

### Community 147 - "migration20-parity-fields.test-int.ts"
Cohesion: 0.40
Nodes (4): migrationDirs(), MIGRATIONS_DIR, SCRATCH_DB, seedAtMigration19()

### Community 148 - "shadowDb.ts"
Cohesion: 0.17
Nodes (14): registerInfraEffects(), INFRA_PARAMS, InfraParams, loadInfraParams(), perRequest, readInfraParams(), clients, closeShadowClients() (+6 more)

### Community 149 - "createUser"
Cohesion: 0.05
Nodes (70): addToGroup(), createGroupRow(), createTaxonomy(), insertBug(), setControl(), Taxonomy, decoyFixture(), file() (+62 more)

### Community 150 - "migration31-auth-provider.test-int.ts"
Cohesion: 0.40
Nodes (5): dirs(), migrateAll(), MIGRATIONS_DIR, SCHEMA_FILE, SCRATCH_DB

### Community 151 - "booleanChart.properties.test.ts"
Cohesion: 0.40
Nodes (4): chart, condition, field, operator

### Community 152 - "quicksearch.ts"
Cohesion: 0.20
Nodes (8): ChartField, COLUMNS, DEFAULT_COLUMNS, SORTABLE_COLUMNS, FIELDS, isField(), parseQuickSearch(), SearchClause

### Community 153 - "scheduler.ts"
Cohesion: 0.14
Nodes (23): getPreferencesForUsers(), buildWhineMail(), claimTick(), MAIL_COLUMNS, nagStaleAssignees(), periodSlot(), releaseTick(), runDueWhines() (+15 more)

### Community 154 - "bugGroupVisibilityHardening.test-int.ts"
Cohesion: 0.33
Nodes (3): login(), restrictedFixture(), setBugAccessFlags()

### Community 155 - "importGuard.test.ts"
Cohesion: 0.33
Nodes (5): findForbiddenImports(), IMPORT_DIR, specifiers(), tsFiles(), WORKFLOW_VALIDATORS

### Community 156 - "Typezilla Parallel Plan — Full Bugzilla 5.2 Parity (pv3)"
Cohesion: 0.10
Nodes (20): M0 — Specification and harnesses, M6 — API contracts, M7 — Importer and XML completeness, M8 — Final checks, Risks and mitigations, Rules for every subagent prompt, Scope and acceptance criteria, Typezilla Parallel Plan — Full Bugzilla 5.2 Parity (pv3) (+12 more)

### Community 157 - "M2 — Admin configuration"
Cohesion: 0.29
Nodes (7): M2 — Admin configuration, Wave 10 (depends on 33–39), Wave 11 (depends on 40, 41), Wave 12 (depends on 42, 43), Wave 7 (depends on 21; uses task 6), Wave 8 (depends on 22–29), Wave 9 (depends on 30–32)

### Community 158 - "web/src/i18n/index.ts"
Cohesion: 0.70
Nodes (3): FeatureCatalog, loadFeatureCatalogs(), mergeFeatureCatalogs()

### Community 160 - "M3 — Bug features"
Cohesion: 0.29
Nodes (7): M3 — Bug features, Wave 13 (depends on 44), Wave 14 (depends on 45–52), Wave 15 (depends on 53), Wave 16 (depends on 56–59), Wave 17 (depends on 60), Wave 18 (depends on 54–62)

### Community 162 - "schemas/flag.ts"
Cohesion: 0.43
Nodes (5): CreateFlagTypeInput, createFlagTypeSchema, FlagStatus, flagStatusSchema, setFlagSchema

### Community 163 - "openapi.test-int.ts"
Cohesion: 0.33
Nodes (4): @apidevtools/swagger-parser@^13.1.0, collectEnumValues(), EXPECTED, @apidevtools/swagger-parser

### Community 164 - "envAuth.ts"
Cohesion: 0.47
Nodes (5): headerName(), headerValue(), resolveEnvUser(), USER_SELECT, AUTH_PROVIDER_ENV

### Community 165 - "customFieldRoutes.test-int.ts"
Cohesion: 0.40
Nodes (4): authed(), mk(), mkSelect(), useValue()

### Community 166 - "migration29-user-locale.test-int.ts"
Cohesion: 0.40
Nodes (5): dirs(), migrateAll(), MIGRATIONS_DIR, SCHEMA_FILE, SCRATCH_DB

### Community 167 - "M5 — Mail"
Cohesion: 0.33
Nodes (6): M5 — Mail, Wave 23 (depends on 82), Wave 24 (depends on 83–87), Wave 25 (depends on 88), Wave 26 (depends on 89), Wave 27 (depends on 90–93)

### Community 169 - "votes.test.ts"
Cohesion: 0.60
Nodes (4): canCast(), exceedsBudget(), remainingBudget(), shouldAutoConfirm()

### Community 170 - "getDatabaseUrl"
Cohesion: 0.50
Nodes (3): prisma@^7.10.1, getDatabaseUrl(), prisma

### Community 171 - "M4 — Search, lists and reports"
Cohesion: 0.40
Nodes (5): M4 — Search, lists and reports, Wave 19 (depends on 63), Wave 20 (depends on 64–71), Wave 21 (depends on 72–75), Wave 22 (depends on 76–81)

### Community 172 - "enabled.test.ts"
Cohesion: 0.50
Nodes (3): ENV_KEYS, load(), saved

## Knowledge Gaps
- **52 isolated node(s):** `RFC-6238`, `RFC-6238`, `RFC-2865`, `RFC-4514`, `RFC-6238` (+47 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 1268 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **14 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `prisma` connect `ref_vitest` to `createUser`, `requireAdmin`, `cli.ts`, `flagTypeAdmin.test-int.ts`, `run.ts`, `NotFoundError`, `compat.ts`, `getSentMails`, `app.ts`, `paramAuth.ts`, `ldapClient.ts`, `rest.ts`, `fidelity.test-int.ts`, `flagRepository.ts`, `restRoutes`, `savedSearchRepository.ts`, `mfaRepository.ts`, `shadowDb.ts`, `workflowRepository.ts`, `dependencyRepository.ts`, `transport.ts`, `bugRepository.ts`, `scheduler.ts`, `importRun.ts`, `createUser`, `ForbiddenError`, `bugGroupVisibilityHardening.test-int.ts`, `transport.ts`, `extensions/registry.ts`, `envAuth.ts`, `customFieldRoutes.test-int.ts`, `ValidationError`, `commentRepository.ts`, `authRepository.ts`, `voteSearch.test-int.ts`, `ConflictError`, `importPreflight.test-int.ts`, `server.ts`, `bugExportRepository.ts`, `NotFoundError`, `authSecurityHardening.test-int.ts`, `zod`, `mfaLockEnforcement.test-int.ts`, `services.test-int.ts`, `permissionRepository.ts`, `seeAlsoUpdate.test-int.ts`, `seeAlsoRepository.ts`, `migration20-parity-fields.test-int.ts`, `ldap.ts`, `coreAuth.test-int.ts`, `loginAs`, `directoryAccount.ts`, `depTree.test-int.ts`, `importWriters.ts`, `importWritersAttachments.test-int.ts`, `siteParams.ts`?**
  _High betweenness centrality (0.074) - this node is a cross-community bridge._
- **Are the 10 inferred relationships involving `insertBug()` (e.g. with `makeBug()` and `makeBug()`) actually correct?**
  _`insertBug()` has 10 INFERRED edges - model-reasoned connections that need verification._
- **What connects `RFC-6238`, `RFC-6238`, `RFC-2865` to the rest of the system?**
  _52 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `createUser` be split into smaller, more focused modules?**
  _Cohesion score 0.051923076923076926 - nodes in this community are weakly interconnected._
- **Why does `canSeeBug()` connect `permissions/index.ts` to `run.ts`, `permissionRepository.ts`, `ProductGroupControlRecord`, `M1–M8 task index (from `docs/plans/pv3-019-parallel-plan.md`)`, `bugVisibility.test.ts`, `Typezilla Parallel Plan — Full Bugzilla 5.2 Parity (pv3)`?**
  _High betweenness centrality (0.022) - this node is a cross-community bridge._
- **Should `cli.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.045454545454545456 - nodes in this community are weakly interconnected._
- **Why does `zod` connect `zod` to `requireAdmin`, `NotFoundError`, `rest.ts`, `mfaRepository.ts`, `ldap.ts`, `workflowRepository.ts`, `dependencyRepository.ts`, `product.ts`, `xml.ts`, `schemas/flag.ts`, `envAuth.ts`, `ValidationError`, `src/index.ts`, `authRepository.ts`, `t.ts`, `ConflictError`, `schemas/auth.ts`, `NotFoundError`, `schemas/customFields.ts`, `booleanChart.ts`, `seeAlso/index.ts`, `shared/package.json`, `schemas/bug.ts`, `directoryAccount.ts`, `fieldValues.ts`?**
  _High betweenness centrality (0.021) - this node is a cross-community bridge._