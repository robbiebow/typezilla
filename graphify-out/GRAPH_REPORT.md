# Graph Report - typezilla  (2026-11-23)

## Corpus Check
- 659 files · ~422,250 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 12 file(s) not represented in the graph (top: (none) 6, .example 2, .toml 1)

## Summary
- 3683 nodes · 10880 edges · 168 communities (154 shown, 14 thin omitted)
- Extraction: 97% EXTRACTED · 3% INFERRED · 0% AMBIGUOUS · INFERRED: 284 edges (avg confidence: 0.9)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `b9e97ee5`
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
- systemParameterRepository.ts
- ldapClient.ts
- firstParam
- mysql
- rest.ts
- createTaxonomy
- ReportBuilder
- bugs.ts
- actions.ts
- seeAlsoUpdate.test-int.ts
- writers/taxonomy.ts
- transport.ts
- mfaRepository.ts
- restRoutes
- workflowRepository.ts
- seeAlsoRepository.ts
- groupRepository.ts
- bugRepository.ts
- markdown.test.ts
- importRun.ts
- writers/customFields.ts
- errors.ts
- xml.ts
- booleanChartCustomFields.test.ts
- permissions/index.ts
- workflow.ts
- Typezilla Parallel Plan — Full Bugzilla Parity (pv2)
- extensions/registry.ts
- transform/groups.ts
- e2e/helpers.ts
- steps
- devDependencies
- ValidationError
- mail.ts
- layout.tsx
- package.json
- migration20-parity-fields.test-int.ts
- ValidationError
- authRepository.ts
- dependencies
- bugs/[id]/page.tsx
- zod
- src/index.ts
- recorder.ts
- M6 Search and Bug Lists Brief
- Bugzilla 5.2 WebService Method Inventory (M0 task 1c)
- InMemoryImportMap
- M2 Importer Implementation Brief
- flags.ts
- reports/page.tsx
- ref_vitest
- web/package.json
- requireAuth
- MysqlSourceReader
- compilerOptions
- Typezilla Status
- Bugzilla 5.2 Parameter Inventory (Reference Only)
- directoryAccount.ts
- compilerOptions
- resolveRecipients
- api.ts
- Typezilla
- bz52.web
- mfaPersistence.test-int.ts
- seeAlso/index.ts
- schemas/customFields.ts
- usersAdmin.ts
- Custom Field EAV Storage
- install.sh
- services.test-int.ts
- allowBuilds
- shared/package.json
- permissionRepository.ts
- exports
- Typezilla Status
- BugVote Model
- M1–M8 task index (from `docs/plans/pv3-019-parallel-plan.md`)
- search/report.ts
- csv.properties.test.ts
- AGENTS.md
- xmlReader.ts
- M0-M1 Implementation Plan
- scripts
- server/tsconfig.json
- M4 — Search, lists and reports
- shared/tsconfig.json
- booleanChart.ts
- FlagType
- pv2-018 Task 8 — Extension / REST compatibility recon
- nav/registry.ts
- migration29-user-locale.test-int.ts
- Breaking Next.js Changes Warning
- Agent Model Pins
- Test Gate Commands
- enabled.test.ts
- savedSearch.ts
- importPrerequisites.test-int.ts
- schemas/bug.ts
- M7 Notifications Brief
- m1Attachments.test.ts
- adminUsers.test.ts
- authSecurityHardening.test-int.ts
- mfaPolicy.test-int.ts
- mfaLockEnforcement.test-int.ts
- paramAuth.ts
- server.ts
- createUser
- ProductGroupControlRecord
- importWriters.ts
- bugExportRepository.ts
- recoveryCounter.test-int.ts
- API contract harness (Bugzilla 5.2 parity)
- sessionHeaders
- permissions/index.ts
- middleware/auth.ts
- helpers/db.ts
- siteParams.ts
- releaseCheck.ts
- buildCustomFieldsSchema.test.ts
- flagTypes.ts
- auth/index.ts
- cli.test.ts
- Bugzilla 5.2 Parity Matrix — Index
- flagTypeAdmin.test-int.ts
- run.ts
- 2026-11-20 — M0 Wave 1
- bugVisibility.test.ts
- radiusClient.ts
- feature.ts
- ldapClient.test.ts
- Importer fidelity harness (M0 task 3)
- M9 Implementation Brief — Web UI
- fidelity.test-int.ts
- bugzilla-5.2-matrix.md
- noDefaultExport.ts
- noItems.ts
- voteSearch.test-int.ts
- whines.ts
- bugGroupVisibilityHardening.test-int.ts
- bugmailVisibility.test.ts
- shadowDb.ts
- importGuard.test.ts
- privateOnlyBugmail.test.ts
- pv2-018 Task 23 — Bugzilla REST v1 compatibility layer
- fieldValues.ts
- scheduler.ts
- openapi.test-int.ts
- M3 — Bug features
- Typezilla Parallel Plan — Full Bugzilla 5.2 Parity (pv3)
- impersonation.test.ts
- schemas/flag.ts
- infra/params.ts
- migration31-auth-provider.test-int.ts
- 2. Cross-cutting shape deltas (the expensive ones)
- M2 — Admin configuration
- M5 — Mail
- columns.test.ts
- charset.ts
- M1 — Security and data model
- ref_node_fs

## God Nodes (most connected - your core abstractions)
1. `prisma` - 186 edges
2. `createUser()` - 182 edges
3. `createTaxonomy()` - 161 edges
4. `insertBug()` - 141 edges
5. `NotFoundError` - 122 edges
6. `ValidationError` - 116 edges
7. `createGroupRow()` - 114 edges
8. `buildApp()` - 113 edges
9. `addToGroup()` - 97 edges
10. `restRoutes()` - 82 edges

## Surprising Connections (you probably didn't know these)
- `M3 task 53 + 52 — schema slice and importer M3 (2026-11-22)` --references--> `toApiBug()`  [INFERRED]
  docs/plans/pv3-019-execution.md → apps/server/src/repositories/bugRepository.ts
- `3.1 Deltas that are *bugs waiting to happen* (not just shape)` --references--> `updateBug()`  [INFERRED]
  docs/plans/pv2-018-extension-compat-recon.md → apps/server/src/repositories/bugRepository.ts
- `Remaining review follow-ups` --references--> `BugChildTable`  [INFERRED]
  docs/plans/pv3-019-execution.md → apps/server/src/sanity/queries.ts
- `Remaining review follow-ups` --references--> `BugIdColumn`  [INFERRED]
  docs/plans/pv3-019-execution.md → apps/server/src/sanity/queries.ts
- `Playwright e2e tests (`apps/web/e2e/`)` --references--> `runSeed()`  [INFERRED]
  docs/plans/v1-010-m9-brief.md → apps/server/src/db/seed.ts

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

## Communities (168 total, 14 thin omitted)

### Community 0 - "createUser"
Cohesion: 0.03
Nodes (47): createSavedSearch(), FIXTURES_DIR, SeedContext, SEEDS, seedUser(), createApiKeyFor(), createUser(), authed() (+39 more)

### Community 1 - "attachmentTools.ts"
Cohesion: 0.06
Nodes (49): CodedHttpError, getSystemParameterValuesFresh(), AttachmentBaseConfig, AttachmentBaseRequest, buildAppBaseRedirect(), buildAttachmentBaseRedirect(), DEFAULT_PORTS, isAttachmentBaseHost() (+41 more)

### Community 2 - "cli.ts"
Cohesion: 0.10
Nodes (25): CliDeps, errorText(), issueLines(), Out, printReport(), runCli(), Source, ImportOptions (+17 more)

### Community 3 - "Typezilla Rebuild Plan"
Cohesion: 0.09
Nodes (18): Permission Engine Design, Typezilla Rebuild Plan, Monorepo Layout, Test Strategy, Bug Workflow State Machine, M2 Identity and Sessions Brief, Permission Property Invariants, M3 Permission Engine Brief (+10 more)

### Community 4 - "compat.ts"
Cohesion: 0.08
Nodes (52): getAttachment(), listAttachments(), logout(), addCc(), listCc(), removeCc(), withKeywords(), withMyVote() (+44 more)

### Community 5 - "ConflictError"
Cohesion: 0.08
Nodes (54): ConflictError, NotFoundError, mapAliasConflict(), createClassification(), deleteClassification(), listClassifications(), updateClassification(), assertComponent() (+46 more)

### Community 6 - "src/db.ts"
Cohesion: 0.05
Nodes (44): adapter, primary, prisma, clearSentMails(), getSentMails(), MailTransport, sentMails, setPreference() (+36 more)

### Community 7 - "systemParameterRepository.ts"
Cohesion: 0.11
Nodes (25): cachedValues, canonicalDefault(), getCachedStoredValues(), listSystemParameters(), esc(), isSecret(), MASKED_SECRET, nameParams (+17 more)

### Community 8 - "ldapClient.ts"
Cohesion: 0.12
Nodes (24): bind(), boundConnections, cacheKey(), Connection, encodeLength(), enumerated(), integer(), ldapMessage() (+16 more)

### Community 9 - "firstParam"
Cohesion: 0.13
Nodes (39): ActivatePage(), Classification, ClassificationsPage(), CustomFieldsPage(), Named, FlagTypesPage(), Keyword, KeywordsPage() (+31 more)

### Community 10 - "mysql"
Cohesion: 0.05
Nodes (37): context, dockerfile, mailpit, mysql, DATABASE_URL, HOST, MYSQL_DATABASE, MYSQL_PASSWORD (+29 more)

### Community 11 - "rest.ts"
Cohesion: 0.05
Nodes (38): getPreferences(), listFieldValues(), addCommentBody, createWhineBody, csvExportQuery, id, idOrAliasParams, idParams (+30 more)

### Community 12 - "createTaxonomy"
Cohesion: 0.04
Nodes (53): createComponent(), createProduct(), createTaxonomy(), insertBug(), makeBugs(), setup(), authorOwnsAttachment(), editorAuthoredAttachmentOnOthersBug() (+45 more)

### Community 13 - "ReportBuilder"
Cohesion: 0.05
Nodes (24): EntityCounts, ImportReport, ImportWarning, ReportBuilder, harness(), loadParamsTransform(), loadParamsWriter(), loadValuesWriter() (+16 more)

### Community 14 - "bugs.ts"
Cohesion: 0.08
Nodes (28): ACTIVITY_FIELD_NAMES, ActivityLookups, ActivityRow, EMAIL_FIELDS, mapActivity(), BugRow, attachIdFromExtraData(), CommentRow (+20 more)

### Community 15 - "actions.ts"
Cohesion: 0.11
Nodes (57): addCcAction(), addCommentAction(), addDependencyAction(), adminCrud(), adoptSessionCookie(), controlField(), createBugAction(), createClassificationAction() (+49 more)

### Community 16 - "seeAlsoUpdate.test-int.ts"
Cohesion: 0.09
Nodes (21): TestUser, changeEmail(), failLogins(), login(), loginAsAdmin(), mailTo(), post(), T0 (+13 more)

### Community 17 - "writers/taxonomy.ts"
Cohesion: 0.12
Nodes (18): mapControlValue(), diffVisibility(), GroupControlRow, mapGroupControl(), ClassificationRow, mapClassification(), Named, TaxonomyInput (+10 more)

### Community 18 - "transport.ts"
Cohesion: 0.10
Nodes (31): claimable(), createEnvTransport(), deliver(), flushMailQueue(), getTransport(), isOn(), readParam(), send() (+23 more)

### Community 19 - "mfaRepository.ts"
Cohesion: 0.12
Nodes (35): base32Decode(), base32Encode(), generateTotpSecret(), otpauthUrl(), totpAt(), RFC-6238, verifyTotp(), verifyTotpStep() (+27 more)

### Community 20 - "restRoutes"
Cohesion: 0.08
Nodes (56): ForbiddenError, compileBugWhere(), listBugs(), withCustomFields(), addComment(), editComment(), shapeWorkTime(), CustomFieldView (+48 more)

### Community 21 - "workflowRepository.ts"
Cohesion: 0.07
Nodes (36): invalidateParameterCache(), assertNoStrandedBugs(), getWorkflowDefinition(), pairKey(), saveWorkflowDefinition(), WorkflowDb, Corrections made during orchestrator verification, Delegation outcomes (+28 more)

### Community 22 - "seeAlsoRepository.ts"
Cohesion: 0.18
Nodes (25): currentActor(), ActivityChange, activityEntry(), activityValue(), recordActivity(), addSeeAlsoUrl(), applyCreateSeeAlso(), assertCanEditAll() (+17 more)

### Community 23 - "groupRepository.ts"
Cohesion: 0.17
Nodes (18): addMember(), assertNoInheritanceCycle(), createGroup(), grantMembership(), removeMember(), requireBless(), setGroupMfaRequirement(), setGroupVisibility() (+10 more)

### Community 24 - "bugRepository.ts"
Cohesion: 0.04
Nodes (60): InvalidReferenceError, WorkflowError, runBugAfterUpdateHooks(), errorEnvelope(), HttpError, registerErrorEnvelope(), showsDebug(), toStatus() (+52 more)

### Community 25 - "markdown.test.ts"
Cohesion: 0.12
Nodes (19): dependencies, next@^16.4.6, react@^19.3.1, react-dom@^19.3.1, Comment(), CommentBody(), CommentData, codeToken() (+11 more)

### Community 26 - "importRun.ts"
Cohesion: 0.07
Nodes (30): FIXTURE_DIR, fixtureDbName(), loadBugzillaFixture(), failingSource(), fakeSource(), FakeSourceOptions, fullColumns(), Row (+22 more)

### Community 27 - "writers/customFields.ts"
Cohesion: 0.08
Nodes (27): existing(), ids(), runPreflight(), SourceReader, CustomFieldType, inferType(), isBoolean(), isDate() (+19 more)

### Community 28 - "errors.ts"
Cohesion: 0.18
Nodes (11): WatchError, addWatch(), getWatchers(), getWatching(), removeWatch(), expectTotalsInSync(), reloadBug(), votesSum() (+3 more)

### Community 29 - "xml.ts"
Cohesion: 0.09
Nodes (35): ATTACHMENT_CONTAINERS, ATTACHMENT_SCALARS, AttachmentRow, BUG_CONTAINERS, BUG_SCALARS, BugRow, buildTree(), CcRow (+27 more)

### Community 30 - "booleanChartCustomFields.test.ts"
Cohesion: 0.15
Nodes (12): booleanChartSchema, CHART_FIELDS, compileChart(), OPERATORS, one(), single(), one(), single() (+4 more)

### Community 31 - "permissions/index.ts"
Cohesion: 0.23
Nodes (9): canConfirmBug(), canEditBug(), canEnterBug(), hasFlag(), Flag, control, controls, flagFns (+1 more)

### Community 32 - "workflow.ts"
Cohesion: 0.07
Nodes (21): BugLookups, mapBug(), mapBugTime(), MappedSeeAlso, SeeAlsoRow, Ctx, KNOWN_RESOLUTIONS, KNOWN_STATUSES (+13 more)

### Community 33 - "Typezilla Parallel Plan — Full Bugzilla Parity (pv2)"
Cohesion: 0.50
Nodes (3): Context for the executing session, Execution notes for the orchestrating session, Typezilla Parallel Plan — Full Bugzilla Parity (pv2)

### Community 34 - "extensions/registry.ts"
Cohesion: 0.10
Nodes (17): bugAfterUpdate, BugAfterUpdateContext, bugBeforeUpdate, BugBeforeUpdateContext, HookHandler, hooks, HookUnregister, HookVetoError (+9 more)

### Community 35 - "transform/groups.ts"
Cohesion: 0.19
Nodes (13): CONTROL_VALUES, flattenGroups(), GroupGroupRow, GroupRow, mapGroup(), mapGroupName(), UserGroupRow, mapUser() (+5 more)

### Community 36 - "e2e/helpers.ts"
Cohesion: 0.13
Nodes (9): ADMIN, API, loginAs(), PASSWORD, USER, bugIds, db(), seedTimes() (+1 more)

### Community 37 - "steps"
Cohesion: 0.15
Nodes (16): runs-on, steps, jobs, e2e, test, name, on, pull_request (+8 more)

### Community 38 - "devDependencies"
Cohesion: 0.22
Nodes (9): devDependencies, @types/bcrypt@^6.0.0, @types/nodemailer@^8.0.2, typescript@^5.9.3, vitest@^5.0.5, typescript, vitest, @types/bcrypt (+1 more)

### Community 39 - "ValidationError"
Cohesion: 0.09
Nodes (40): ValidationError, addCustomFieldOption(), afterValue(), assertField(), assertProductsExist(), assertVisibilityControl(), beforeValue(), createCustomField() (+32 more)

### Community 40 - "mail.ts"
Cohesion: 0.25
Nodes (5): BuildWhineMailInput, MAIL_ROW_CAP, WhineRow, base, load()

### Community 41 - "layout.tsx"
Cohesion: 0.27
Nodes (7): ImpersonationBanner(), metadata, RootLayout(), ProfilePage(), logoutAction(), CurrentUser, currentUser

### Community 42 - "package.json"
Cohesion: 0.12
Nodes (17): devDependencies, typescript@^5.9.3, vitest@^5.0.5, typescript, vitest, name, packageManager, private (+9 more)

### Community 43 - "migration20-parity-fields.test-int.ts"
Cohesion: 0.40
Nodes (4): migrationDirs(), MIGRATIONS_DIR, SCRATCH_DB, seedAtMigration19()

### Community 44 - "ValidationError"
Cohesion: 0.11
Nodes (29): resolveUser(), addDependency(), buildDirectionTree(), deepestLevel(), DependencyTree, DependencyTreeNode, DependencyTreeOptions, expandNode() (+21 more)

### Community 45 - "authRepository.ts"
Cohesion: 0.11
Nodes (40): sessionCookieSettings(), activateUser(), AUTH_PROVIDER_LOCAL, bcryptRounds(), confirmEmailChange(), createApiKey(), forgotPassword(), getDummyHash() (+32 more)

### Community 46 - "dependencies"
Cohesion: 0.08
Nodes (33): dependencies, bcrypt@^6.0.0, fastify@^5.12.7, @fastify/cookie@^11.1.3, @fastify/multipart@^10.1.5, @fastify/rate-limit@^11.2.1, @fastify/swagger@^9.9.2, @fastify/swagger-ui@^6.1.2 (+25 more)

### Community 47 - "bugs/[id]/page.tsx"
Cohesion: 0.09
Nodes (31): CustomFieldInputs(), EDITABLE_RESOLUTIONS, EditBug, EditForm(), EditProductOption, Activity, BugPage(), CommentRow (+23 more)

### Community 48 - "zod"
Cohesion: 0.12
Nodes (16): attachmentMetaSchema, idParams, updatePatchSchema, id, parseChart(), timeReportQuery, timeTrackingRoutes(), createProductSchema (+8 more)

### Community 49 - "src/index.ts"
Cohesion: 0.07
Nodes (25): fromAcceptLanguage(), resolveLocale(), Catalog, catalog, en, Locale, localeSchema, SUPPORTED_LOCALES (+17 more)

### Community 50 - "recorder.ts"
Cohesion: 0.10
Nodes (16): ContractCase, ContractFixture, loadFixtures(), normalizeVolatile(), typezillaPath(), VOLATILE, VOLATILE_KEYS, ADMIN (+8 more)

### Community 51 - "M6 Search and Bug Lists Brief"
Cohesion: 0.15
Nodes (9): Whine Scheduler, Boolean Chart Query Builder, CSV Export Function, Quicksearch Parser, Saved Searches, M6 Search and Bug Lists Brief, CSV Export, Grouped-Count Reports (+1 more)

### Community 52 - "Bugzilla 5.2 WebService Method Inventory (M0 task 1c)"
Cohesion: 0.15
Nodes (13): Bugzilla 5.2 WebService Method Inventory (M0 task 1c), Bugzilla::WebService::Bug, Bugzilla::WebService::BugUserLastVisit, Bugzilla::WebService::Bugzilla, Bugzilla::WebService::Classification, Bugzilla::WebService::Component, Bugzilla::WebService::FlagType, Bugzilla::WebService::Group (+5 more)

### Community 54 - "M2 Importer Implementation Brief"
Cohesion: 0.18
Nodes (9): Bugzilla 5 Test Fixture, Golden Import Snapshot, ImportMap Id Mapping, Import Report, M2 Importer Implementation Brief, M2 Outcome Notes, Import Preflight Checks, Source Charset Modes (+1 more)

### Community 55 - "flags.ts"
Cohesion: 0.19
Nodes (16): FlagRow, FlagTargetRow, FlagTypeRow, mapFlag(), mapFlagType(), lookupMap(), recordMap(), FlagsInput (+8 more)

### Community 56 - "reports/page.tsx"
Cohesion: 0.25
Nodes (8): GROUP_BY_FIELDS, Report, ReportGroup, ReportsPage(), SavedSearch, TimeReport, TimeReportGroup, barWidth()

### Community 57 - "ref_vitest"
Cohesion: 0.07
Nodes (34): buildApp(), firstHeader(), loggerConfig(), normalize(), resolveClientIp(), createSessionFor(), loginAs(), post() (+26 more)

### Community 58 - "web/package.json"
Cohesion: 0.12
Nodes (20): @typezilla/shared@workspace:*, devDependencies, mysql2@^3.24.6, @playwright/test@^1.64.1, @types/node@^26.6.5, @types/react@^19.3.0, @types/react-dom@^19.3.0, typescript@^5.9.3 (+12 more)

### Community 59 - "requireAuth"
Cohesion: 0.13
Nodes (20): requireAuth(), deleteBug(), deleteUser(), listUsersForPicker(), HIDDEN, requireAdmin(), coreParamRoutes(), myBugsRoutes() (+12 more)

### Community 60 - "MysqlSourceReader"
Cohesion: 0.25
Nodes (4): isCfName(), MysqlSourceReader, q(), SchemaInfo

### Community 61 - "compilerOptions"
Cohesion: 0.18
Nodes (10): compilerOptions, allowJs, incremental, jsx, moduleResolution, plugins, exclude, extends (+2 more)

### Community 62 - "Typezilla Status"
Cohesion: 0.29
Nodes (4): Ops 015 Harness and Hygiene, Phase 5 Cost Results, Parallel Integration Suite, Per-worker Database Schemas

### Community 63 - "Bugzilla 5.2 Parameter Inventory (Reference Only)"
Cohesion: 0.11
Nodes (19): Bugzilla 5.2 Parameter Inventory (Reference Only), Counts, Panel: Admin (`Bugzilla/Config/Admin.pm`, sortkey 200) — 4 parameters, Panel: Advanced (`Bugzilla/Config/Advanced.pm`, sortkey 1700) — 4 parameters, Panel: Attachment (`Bugzilla/Config/Attachment.pm`, sortkey 400) — 5 parameters, Panel: Auth (`Bugzilla/Config/Auth.pm`, sortkey 300) — 14 parameters, Panel: BugChange (`Bugzilla/Config/BugChange.pm`, sortkey 500) — 7 parameters, Panel: BugFields (`Bugzilla/Config/BugFields.pm`, sortkey 600) — 10 parameters (+11 more)

### Community 64 - "directoryAccount.ts"
Cohesion: 0.18
Nodes (16): INVALID_CREDENTIALS, isLocalAccount(), signInDirectoryAccount(), LDAP_PARAMS, RADIUS_PARAMS, authenticateRadius(), loginInput, RadiusConfig (+8 more)

### Community 65 - "compilerOptions"
Cohesion: 0.20
Nodes (9): compilerOptions, esModuleInterop, forceConsistentCasingInFileNames, module, moduleResolution, noEmit, skipLibCheck, strict (+1 more)

### Community 66 - "resolveRecipients"
Cohesion: 0.15
Nodes (8): BugForRecipients, resolveRecipients(), sendMail, state, bug, base, base, Wave 2 (depends on 1 — green for wave-1 behaviors; builders need their red tests to exist)

### Community 67 - "api.ts"
Cohesion: 0.10
Nodes (19): config, AttachmentPage(), SiblingPatch, ToolAttachment, ToolsResponse, BugTreePage(), DependencyTree, TreeBranch() (+11 more)

### Community 68 - "Typezilla"
Cohesion: 0.22
Nodes (3): Bugzilla 5 Importer, Custom Fields, Typezilla

### Community 69 - "bz52.web"
Cohesion: 0.09
Nodes (22): context, dockerfile, build, environment, image, tmpfs, volumes, build (+14 more)

### Community 70 - "mfaPersistence.test-int.ts"
Cohesion: 0.11
Nodes (20): base32Decode(), challengeRow(), codeFor(), enrollAndActivate(), passwordLoginForMfa(), post(), STEP, T0 (+12 more)

### Community 71 - "seeAlso/index.ts"
Cohesion: 0.10
Nodes (23): classifyTracker(), invalid(), isSeeAlsoUrl(), NormalizedSeeAlsoUrl, normalizeSeeAlsoUrl(), positiveInt(), seeAlsoMutationBodySchema, seeAlsoReplacementSchema (+15 more)

### Community 72 - "schemas/customFields.ts"
Cohesion: 0.13
Nodes (15): CUSTOM_FIELD_TYPES, CustomFieldInput, customFieldInputSchema, customFieldNameSchema, CustomFieldOptionInput, customFieldOptionInputSchema, CustomFieldType, customFieldTypeSchema (+7 more)

### Community 73 - "usersAdmin.ts"
Cohesion: 0.23
Nodes (14): getSetting(), getSettingValue(), listSettings(), SELECT, setSettingDefault(), searchUsers(), adminDeleteWhine(), adminUpdateWhine() (+6 more)

### Community 74 - "Custom Field EAV Storage"
Cohesion: 0.29
Nodes (5): M3 Custom Fields, Runtime Zod Schema Builder, Custom Field EAV Storage, M3 Custom Fields Implementation Brief, M3 Outcome Notes

### Community 75 - "install.sh"
Cohesion: 0.52
Nodes (6): die(), info(), prompt(), install.sh script, success(), warn()

### Community 76 - "services.test-int.ts"
Cohesion: 0.07
Nodes (17): FeatureRouteModule, featureRoutes(), loadFeatureRouteModules(), configureDot(), link(), makeBugs(), makeFakeDot(), restrictedDependencyFixture() (+9 more)

### Community 77 - "allowBuilds"
Cohesion: 0.29
Nodes (6): allowBuilds, bcrypt, esbuild, prisma, @prisma/engines, packages

### Community 78 - "shared/package.json"
Cohesion: 0.13
Nodes (16): dependencies, zod@^4.6.7, devDependencies, fast-check@^4.10.2, @types/node@^26.6.6, typescript@^5.9.3, name, private (+8 more)

### Community 79 - "permissionRepository.ts"
Cohesion: 0.07
Nodes (50): runMailBeforeSendHooks(), BugChange, sendBugMail(), assertAttachmentSize(), assertAttachmentVisible(), authorizeAttachmentEdit(), deleteAttachment(), FIELD_NAMES (+42 more)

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

### Community 87 - "xmlReader.ts"
Cohesion: 0.19
Nodes (6): defaultSource(), SourceRow, XmlSourceReader, DEFAULT_KEYWORD_IDS, DependencyRow, ParsedBug

### Community 88 - "M0-M1 Implementation Plan"
Cohesion: 0.29
Nodes (5): M0-M1 Implementation Brief, mysql-memory-server Integration Testing, BugActivity Audit Rows, M0-M1 Implementation Plan, truncateAll Per-test Reset

### Community 89 - "scripts"
Cohesion: 0.40
Nodes (5): scripts, dev, import, seed, test:integration

### Community 90 - "server/tsconfig.json"
Cohesion: 0.50
Nodes (3): extends, include, ../../tsconfig.base.json

### Community 91 - "M4 — Search, lists and reports"
Cohesion: 0.40
Nodes (5): M4 — Search, lists and reports, Wave 19 (depends on 63), Wave 20 (depends on 64–71), Wave 21 (depends on 72–75), Wave 22 (depends on 76–81)

### Community 92 - "shared/tsconfig.json"
Cohesion: 0.50
Nodes (3): extends, include, ../../tsconfig.base.json

### Community 93 - "booleanChart.ts"
Cohesion: 0.18
Nodes (14): BooleanChartGroup, BugWhere, compileCondition(), compileCustomCondition(), conditionSchema, customEqualsLeaf(), customRangeLeaf(), Operator (+6 more)

### Community 94 - "FlagType"
Cohesion: 0.32
Nodes (8): FlagType, Component, Named, Bug, Fragment summary, Owning-task mapping (plan `docs/plans/pv3-019-parallel-plan.md`), Summary, Transport surface notes

### Community 95 - "pv2-018 Task 8 — Extension / REST compatibility recon"
Cohesion: 0.20
Nodes (9): 1.2 `/rest/*` in `apps/server/src/routes/products.ts`, 1.3 Non-`/rest` in `apps/server/src/routes/auth.ts`, 1. Current HTTP surface (authoritative line numbers), 6. Recommendations (cheap aliases vs intentional deviations), 7. Open questions for the orchestrator / Task 23, 8. Task 23 outcome (implemented), Explicitly out of scope (per the parallel plan), Keep as intentional deviations (document, don't implement) (+1 more)

### Community 96 - "nav/registry.ts"
Cohesion: 0.36
Nodes (6): navItems, loadNavItems(), NavItemModule, navItemsFor(), NavAudience, NavItem

### Community 97 - "migration29-user-locale.test-int.ts"
Cohesion: 0.40
Nodes (5): dirs(), migrateAll(), MIGRATIONS_DIR, SCHEMA_FILE, SCRATCH_DB

### Community 102 - "enabled.test.ts"
Cohesion: 0.50
Nodes (3): ENV_KEYS, load(), saved

### Community 103 - "savedSearch.ts"
Cohesion: 0.21
Nodes (7): Condition, convertSavedSearch(), FIELDS, IGNORED, NamedQueryRow, SavedSearchesInput, lookups

### Community 104 - "importPrerequisites.test-int.ts"
Cohesion: 0.20
Nodes (8): CORE_GROUPS, ensureCoreGroups(), runSeed(), SEED_PASSWORD, startMysqlOnce(), CORE, API_PORT, globalSetup()

### Community 105 - "schemas/bug.ts"
Cohesion: 0.12
Nodes (8): alias, CreateBugInput, createBugSchema, isoDate, timeInputSchema, validPayload, base, validBug

### Community 106 - "M7 Notifications Brief"
Cohesion: 0.50
Nodes (3): Bugmail Composer, Email Preferences, M7 Notifications Brief

### Community 107 - "m1Attachments.test.ts"
Cohesion: 0.23
Nodes (7): AttachmentRow, mapAttachment(), AttachmentInput, writeAttachment(), lookups, lookups, row

### Community 108 - "adminUsers.test.ts"
Cohesion: 0.25
Nodes (6): ADMIN, adminSession, db, inject(), plebSession, USER

### Community 109 - "authSecurityHardening.test-int.ts"
Cohesion: 0.24
Nodes (9): base32Decode(), codeFor(), enrollAndActivate(), passwordLoginForMfa(), post(), STEP, T0, totpAt() (+1 more)

### Community 110 - "mfaPolicy.test-int.ts"
Cohesion: 0.23
Nodes (11): base32Decode(), codeFor(), createAdmin(), enrollAndActivate(), post(), put(), requireMfa(), STEP (+3 more)

### Community 111 - "mfaLockEnforcement.test-int.ts"
Cohesion: 0.26
Nodes (10): base32Decode(), codeFor(), enrollAndActivate(), lockOutViaWrongTotp(), passwordLoginForMfa(), post(), STEP, T0 (+2 more)

### Community 112 - "paramAuth.ts"
Cohesion: 0.11
Nodes (18): AuthProvider, fastify, FastifyInstance, getAuthProvider(), ldapEnvConfig(), parseRoleMap(), withVerifyClasses(), LdapAuthProvider (+10 more)

### Community 113 - "server.ts"
Cohesion: 0.24
Nodes (5): StartOptions, startServer(), Running, flushMailQueue, Running

### Community 114 - "createUser"
Cohesion: 0.04
Nodes (66): createAttachment(), setSystemParameter(), addToGroup(), createGroupRow(), setControl(), Taxonomy, decoyFixture(), file() (+58 more)

### Community 115 - "ProductGroupControlRecord"
Cohesion: 0.28
Nodes (5): ProductGroupControlRecord, BugVisibilityContext, Ctx, ctx(), reporterAndCc()

### Community 116 - "importWriters.ts"
Cohesion: 0.12
Nodes (29): bugBatch(), Ctx, fetchFixtureBlob(), FIXTURE_BLOBS, importAttachments(), importBugs(), importTaxonomy(), importThroughBugs() (+21 more)

### Community 117 - "bugExportRepository.ts"
Cohesion: 0.18
Nodes (16): ActivityRow, AttachmentRow, CommentRow, findBug(), isInsider(), loadBugExport(), exportParams, xmlExportRoutes() (+8 more)

### Community 118 - "recoveryCounter.test-int.ts"
Cohesion: 0.24
Nodes (9): base32Decode(), codeFor(), enrollAndActivate(), passwordLoginForMfa(), post(), STEP, T0, totpAt() (+1 more)

### Community 119 - "API contract harness (Bugzilla 5.2 parity)"
Cohesion: 0.33
Nodes (5): API contract harness (Bugzilla 5.2 parity), Fixtures, Layout, Recording fixtures from the live 5.2 reference, Running the replay (offline, deterministic)

### Community 120 - "sessionHeaders"
Cohesion: 0.24
Nodes (6): GET(), GET(), GET(), API_URL, sessionHeaders(), fetchMock

### Community 121 - "permissions/index.ts"
Cohesion: 0.27
Nodes (9): BugVisibilityContext, canSeeBug(), isMemberOf(), canSeeComment(), canSeeProduct(), ControlFlag, Controls, GroupIds (+1 more)

### Community 122 - "middleware/auth.ts"
Cohesion: 0.19
Nodes (10): headerName(), headerValue(), resolveEnvUser(), USER_SELECT, ActorContext, runWithActor(), storage, fastify (+2 more)

### Community 123 - "helpers/db.ts"
Cohesion: 0.05
Nodes (52): mysql-memory-server@^1.17.0, bootStandalone(), bootWorkerDb(), defaultDeps, MySQLDB, resolveWorkerId(), schemaNameForWorker(), schemaNameFromUrl() (+44 more)

### Community 124 - "siteParams.ts"
Cohesion: 0.14
Nodes (22): applyRegistrationPolicy(), Complexity, COMPLEXITY_RULES, configuredComplexity(), loginPasswordNeedsChange(), parseRegexpParam(), ldapOverrides(), DISPLAY_PARAMS (+14 more)

### Community 125 - "releaseCheck.ts"
Cohesion: 0.29
Nodes (9): CacheConfig, cacheGet(), cacheKey(), cacheSet(), exchange(), pickServer(), fetchText(), lastAttempt (+1 more)

### Community 126 - "buildCustomFieldsSchema.test.ts"
Cohesion: 0.20
Nodes (10): buildCustomFieldsSchema(), isClear(), all, create(), due, flag, tags, team (+2 more)

### Community 127 - "flagTypes.ts"
Cohesion: 0.31
Nodes (9): addFlagExclusion(), addFlagInclusion(), removeFlagExclusion(), removeFlagInclusion(), removeTarget(), flagTypeFeatureRoutes(), idParams, patchBody (+1 more)

### Community 128 - "auth/index.ts"
Cohesion: 0.15
Nodes (15): filterAttributes(), LdapFilter, matchesFilter(), parseLdapFilter(), parseOne(), unescapeValue(), values(), attribute() (+7 more)

### Community 129 - "cli.test.ts"
Cohesion: 0.27
Nodes (7): loadCli(), ARGV, BLOCKER, exec(), execXml(), harness(), REPORT

### Community 130 - "Bugzilla 5.2 Parity Matrix — Index"
Cohesion: 0.40
Nodes (5): Assessment progress, Bugzilla 5.2 Parity Matrix — Index, Owning milestone/task explanation, Scope definitions, Status of this index

### Community 131 - "flagTypeAdmin.test-int.ts"
Cohesion: 0.28
Nodes (5): createVersion(), anyVersion(), authed(), makeGroupedType(), makeType()

### Community 132 - "run.ts"
Cohesion: 0.09
Nodes (36): PreflightError, DRY_RUN_TABLES, ImportStageError, runImport(), mapCommentTags(), mapFlagTarget(), mapGroupInheritance(), planParameters() (+28 more)

### Community 133 - "2026-11-20 — M0 Wave 1"
Cohesion: 0.20
Nodes (9): 2026-11-20 — M0 Wave 1, M1 execution and first gate, M2 implementation and working gate, M3 task 53 + 52 — schema slice and importer M3 (2026-11-22), Next work, Next work, pv3 execution log, Reference environment (+1 more)

### Community 134 - "bugVisibility.test.ts"
Cohesion: 0.24
Nodes (5): VisibilityControl, CONTROL_VALUES, distinctIds(), groupsAndOutsideUser(), userIdOutsideGroups()

### Community 135 - "radiusClient.ts"
Cohesion: 0.36
Nodes (7): attribute(), hidePassword(), md5(), parseServer(), radiusAuthenticate(), RadiusOptions, RFC-2865

### Community 137 - "ldapClient.test.ts"
Cohesion: 0.33
Nodes (12): encodeLength(), enumerated(), ldapMessage(), ldapResult(), octetString(), parseChildren(), parseTlv(), SearchEvent (+4 more)

### Community 138 - "Importer fidelity harness (M0 task 3)"
Cohesion: 0.40
Nodes (4): Current state: MINIMAL DEV FIXTURE (intentionally red), Importer fidelity harness (M0 task 3), Regenerating the reference dump, Running

### Community 139 - "M9 Implementation Brief — Web UI"
Cohesion: 0.22
Nodes (8): Conventions, Environment variables for apps/web, M9 Implementation Brief — Web UI, New packages in apps/web, Next.js app setup in `apps/web/`, Playwright e2e tests (`apps/web/e2e/`), Playwright setup notes, Scope

### Community 140 - "fidelity.test-int.ts"
Cohesion: 0.29
Nodes (4): SQL_PATH, statusMappings, targetRows(), targetTables()

### Community 141 - "bugzilla-5.2-matrix.md"
Cohesion: 0.22
Nodes (4): Bugzilla 5.2 Reference Inventory — CGI Scripts, email_in.pl, and User Settings, Root CGI scripts and email_in.pl, Row counts, User setting definitions

### Community 144 - "voteSearch.test-int.ts"
Cohesion: 0.36
Nodes (5): authed(), marker(), setup(), setVotes(), votesSum()

### Community 146 - "bugGroupVisibilityHardening.test-int.ts"
Cohesion: 0.33
Nodes (3): login(), restrictedFixture(), setBugAccessFlags()

### Community 148 - "shadowDb.ts"
Cohesion: 0.22
Nodes (10): getDatabaseUrl(), registerInfraEffects(), clients, closeShadowClients(), runWithShadow(), SHADOW_MODELS, shadowClientFor(), ShadowConfig (+2 more)

### Community 149 - "importGuard.test.ts"
Cohesion: 0.33
Nodes (5): findForbiddenImports(), IMPORT_DIR, specifiers(), tsFiles(), WORKFLOW_VALIDATORS

### Community 151 - "pv2-018 Task 23 — Bugzilla REST v1 compatibility layer"
Cohesion: 0.29
Nodes (6): 1. Auth (Bugzilla credential forms), 2. login / logout / valid_login, 3. Bug routes and response shapes, 4. cc / votes adapters, product / user / field, 5. Intentional deviations (documented, not chased), pv2-018 Task 23 — Bugzilla REST v1 compatibility layer

### Community 152 - "fieldValues.ts"
Cohesion: 0.38
Nodes (5): EDITABLE_FIELD_NAMES, EditableFieldName, editableFieldNameSchema, FieldValueInput, fieldValueInputSchema

### Community 153 - "scheduler.ts"
Cohesion: 0.15
Nodes (22): Session, getPreferencesForUsers(), buildWhineMail(), claimTick(), MAIL_COLUMNS, nagStaleAssignees(), periodSlot(), releaseTick() (+14 more)

### Community 154 - "openapi.test-int.ts"
Cohesion: 0.33
Nodes (4): @apidevtools/swagger-parser@^13.1.0, collectEnumValues(), EXPECTED, @apidevtools/swagger-parser

### Community 155 - "M3 — Bug features"
Cohesion: 0.29
Nodes (7): M3 — Bug features, Wave 13 (depends on 44), Wave 14 (depends on 45–52), Wave 15 (depends on 53), Wave 16 (depends on 56–59), Wave 17 (depends on 60), Wave 18 (depends on 54–62)

### Community 156 - "Typezilla Parallel Plan — Full Bugzilla 5.2 Parity (pv3)"
Cohesion: 0.11
Nodes (18): M6 — API contracts, M7 — Importer and XML completeness, M8 — Final checks, Risks and mitigations, Rules for every subagent prompt, Scope and acceptance criteria, Typezilla Parallel Plan — Full Bugzilla 5.2 Parity (pv3), Wave 28 (depends on 94; extends task 2) (+10 more)

### Community 157 - "impersonation.test.ts"
Cohesion: 0.25
Nodes (6): ADMIN, adminSession, db, impersonationSession, inject(), TARGET

### Community 158 - "schemas/flag.ts"
Cohesion: 0.43
Nodes (5): CreateFlagTypeInput, createFlagTypeSchema, FlagStatus, flagStatusSchema, setFlagSchema

### Community 159 - "infra/params.ts"
Cohesion: 0.40
Nodes (5): INFRA_PARAMS, InfraParams, loadInfraParams(), perRequest, readInfraParams()

### Community 160 - "migration31-auth-provider.test-int.ts"
Cohesion: 0.40
Nodes (5): dirs(), migrateAll(), MIGRATIONS_DIR, SCHEMA_FILE, SCRATCH_DB

### Community 161 - "2. Cross-cutting shape deltas (the expensive ones)"
Cohesion: 0.33
Nodes (6): 2.1 Error envelope — incompatible code space, 2.2 List envelope — `{data,total,limit,offset}` vs `{bugs:[...]}`, 2.3 Field naming — camelCase vs Bugzilla snake_case, 2.4 Auth — `ApiKey` header vs Bugzilla token/key params, 2.5 Login — `/rest/login` does not exist, 2. Cross-cutting shape deltas (the expensive ones)

### Community 162 - "M2 — Admin configuration"
Cohesion: 0.29
Nodes (7): M2 — Admin configuration, Wave 10 (depends on 33–39), Wave 11 (depends on 40, 41), Wave 12 (depends on 42, 43), Wave 7 (depends on 21; uses task 6), Wave 8 (depends on 22–29), Wave 9 (depends on 30–32)

### Community 163 - "M5 — Mail"
Cohesion: 0.33
Nodes (6): M5 — Mail, Wave 23 (depends on 82), Wave 24 (depends on 83–87), Wave 25 (depends on 88), Wave 26 (depends on 89), Wave 27 (depends on 90–93)

### Community 164 - "columns.test.ts"
Cohesion: 0.60
Nodes (3): COLUMNS, DEFAULT_COLUMNS, SORTABLE_COLUMNS

### Community 168 - "M1 — Security and data model"
Cohesion: 0.33
Nodes (6): M1 — Security and data model, Wave 2 (depends on 3, 5, 7), Wave 3 (depends on 8–13), Wave 4 (depends on 14, 15), Wave 5 (depends on 17), Wave 6 (depends on 16–20)

### Community 171 - "ref_node_fs"
Cohesion: 0.07
Nodes (24): dirs(), migrateAll(), MIGRATIONS_DIR, SCRATCH_DB, readme, FIXTURE_README, README, compose() (+16 more)

## Knowledge Gaps
- **52 isolated node(s):** `RFC-6238`, `RFC-4514`, `RFC-4515`, `RFC-6238`, `RFC-6238` (+47 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 1313 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **14 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `prisma` connect `src/db.ts` to `createUser`, `cli.ts`, `flagTypeAdmin.test-int.ts`, `run.ts`, `compat.ts`, `ConflictError`, `systemParameterRepository.ts`, `ldapClient.ts`, `rest.ts`, `fidelity.test-int.ts`, `createTaxonomy`, `seeAlsoUpdate.test-int.ts`, `voteSearch.test-int.ts`, `transport.ts`, `mfaRepository.ts`, `restRoutes`, `workflowRepository.ts`, `seeAlsoRepository.ts`, `groupRepository.ts`, `bugRepository.ts`, `scheduler.ts`, `importRun.ts`, `bugGroupVisibilityHardening.test-int.ts`, `errors.ts`, `infra/params.ts`, `extensions/registry.ts`, `ValidationError`, `migration20-parity-fields.test-int.ts`, `ValidationError`, `authRepository.ts`, `ref_vitest`, `requireAuth`, `directoryAccount.ts`, `mfaPersistence.test-int.ts`, `usersAdmin.ts`, `services.test-int.ts`, `permissionRepository.ts`, `importPrerequisites.test-int.ts`, `authSecurityHardening.test-int.ts`, `mfaPolicy.test-int.ts`, `mfaLockEnforcement.test-int.ts`, `createUser`, `importWriters.ts`, `bugExportRepository.ts`, `recoveryCounter.test-int.ts`, `middleware/auth.ts`, `siteParams.ts`?**
  _High betweenness centrality (0.080) - this node is a cross-community bridge._
- **Are the 11 inferred relationships involving `insertBug()` (e.g. with `makeBug()` and `makeBug()`) actually correct?**
  _`insertBug()` has 11 INFERRED edges - model-reasoned connections that need verification._
- **What connects `RFC-6238`, `RFC-4514`, `RFC-4515` to the rest of the system?**
  _52 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `createUser` be split into smaller, more focused modules?**
  _Cohesion score 0.03326732673267327 - nodes in this community are weakly interconnected._
- **Why does `canSeeBug()` connect `permissions/index.ts` to `run.ts`, `bugVisibility.test.ts`, `M1 — Security and data model`, `permissionRepository.ts`, `M1–M8 task index (from `docs/plans/pv3-019-parallel-plan.md`)`, `ProductGroupControlRecord`, `Typezilla Parallel Plan — Full Bugzilla 5.2 Parity (pv3)`?**
  _High betweenness centrality (0.047) - this node is a cross-community bridge._
- **Should `attachmentTools.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.056189640035118525 - nodes in this community are weakly interconnected._
- **Why does `Typezilla Parallel Plan — Full Bugzilla 5.2 Parity (pv3)` connect `Typezilla Parallel Plan — Full Bugzilla 5.2 Parity (pv3)` to `M2 — Admin configuration`, `M5 — Mail`, `M1 — Security and data model`, `M3 — Bug features`, `workflowRepository.ts`, `M4 — Search, lists and reports`?**
  _High betweenness centrality (0.038) - this node is a cross-community bridge._