# Graph Report - typezilla  (2026-11-23)

## Corpus Check
- 675 files · ~433,063 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 12 file(s) not represented in the graph (top: (none) 6, .example 2, .toml 1)

## Summary
- 3756 nodes · 11176 edges · 166 communities (151 shown, 15 thin omitted)
- Extraction: 97% EXTRACTED · 3% INFERRED · 0% AMBIGUOUS · INFERRED: 286 edges (avg confidence: 0.9)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `c578a134`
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
- errors.ts
- writers/taxonomy.ts
- transport.ts
- mfaRepository.ts
- savedSearchRepository.ts
- workflowRepository.ts
- seeAlso/index.ts
- pv2-018 Task 23 — Bugzilla REST v1 compatibility layer
- bugRepository.ts
- markdown.test.ts
- importRun.ts
- writers/customFields.ts
- transport.ts
- xml.ts
- booleanChart.ts
- savedSearch.ts
- workflow.ts
- params/registry.ts
- extensions/registry.ts
- transform/groups.ts
- e2e/helpers.ts
- steps
- server/package.json
- ValidationError
- mail.test.ts
- next
- package.json
- ValidationError
- markdown.test.ts
- authRepository.ts
- dependencies
- bugs/[id]/page.tsx
- product.ts
- src/index.ts
- recorder.ts
- M6 Search and Bug Lists Brief
- Bugzilla 5.2 WebService Method Inventory (M0 task 1c)
- InMemoryImportMap
- M2 Importer Implementation Brief
- flags.ts
- reports/page.tsx
- ref_vitest
- customFieldWrite.test-int.ts
- customFieldRepository.test-int.ts
- helpers/db.ts
- compilerOptions
- Typezilla Status
- Bugzilla 5.2 Parameter Inventory (Reference Only)
- attachmentTools.ts
- compilerOptions
- bugmail.ts
- Locale
- Typezilla
- bz52.web
- timeTracking.test-int.ts
- cadence.ts
- schemas/customFields.ts
- usersAdmin.ts
- Custom Field EAV Storage
- install.sh
- services.test-int.ts
- allowBuilds
- shared/package.json
- flagRepository.ts
- exports
- Typezilla Status
- BugVote Model
- M1–M8 task index (from `docs/plans/pv3-019-parallel-plan.md`)
- search/report.ts
- csv.properties.test.ts
- AGENTS.md
- depTree.test-int.ts
- M0-M1 Implementation Plan
- scripts
- server/tsconfig.json
- schemas/auth.ts
- shared/tsconfig.json
- run/page.tsx
- FlagType
- pv2-018 Task 8 — Extension / REST compatibility recon
- nav/registry.ts
- seeAlsoUpdate.test-int.ts
- Breaking Next.js Changes Warning
- Agent Model Pins
- Test Gate Commands
- enabled.test.ts
- M9 Implementation Brief — Web UI
- bugs/page.tsx
- src/index.ts
- M7 Notifications Brief
- m1Attachments.test.ts
- adminUsers.test.ts
- authSecurityHardening.test-int.ts
- mfaPolicy.test-int.ts
- bugParityUpdate.test-int.ts
- ldap.ts
- server.ts
- createUser
- ProductGroupControlRecord
- importWriters.ts
- bugExportRepository.ts
- mfaLockEnforcement.test-int.ts
- API contract harness (Bugzilla 5.2 parity)
- sessionHeaders
- schemas/flag.ts
- mfaPersistence.test-int.ts
- openapi.test-int.ts
- siteParams.ts
- releaseCheck.ts
- buildCustomFieldsSchema.test.ts
- restRoutes
- infra/params.ts
- bugTemplates.ts
- Bugzilla 5.2 Parity Matrix — Index
- ldapClient.test.ts
- run.ts
- 2026-11-20 — M0 Wave 1
- bugVisibility.test.ts
- UnauthorizedError
- feature.ts
- subpathExports.test.ts
- Importer fidelity harness (M0 task 3)
- flagTypeAdmin.test-int.ts
- voteSearch.test-int.ts
- bugzilla-5.2-matrix.md
- noDefaultExport.ts
- noItems.ts
- M6 — API contracts
- customFieldsParity.test-int.ts
- migration20-parity-fields.test-int.ts
- migration29-user-locale.test-int.ts
- shadowDb.ts
- M1 — Security and data model
- pagination.ts
- web/src/i18n/index.ts
- fieldValues.ts
- scheduler.ts
- whines.ts
- M3 — Bug features
- Typezilla Parallel Plan — Full Bugzilla 5.2 Parity (pv3)
- impersonation.test.ts
- resolution.test.ts
- customFieldSearchPerf.test-int.ts
- @prisma/adapter-mariadb
- M2 — Admin configuration
- M5 — Mail
- permissions/index.ts
- bugTokens.test.ts
- ref_node_fs

## God Nodes (most connected - your core abstractions)
1. `prisma` - 190 edges
2. `createUser()` - 188 edges
3. `createTaxonomy()` - 166 edges
4. `insertBug()` - 146 edges
5. `NotFoundError` - 123 edges
6. `ValidationError` - 119 edges
7. `createGroupRow()` - 119 edges
8. `buildApp()` - 116 edges
9. `addToGroup()` - 102 edges
10. `restRoutes()` - 96 edges

## Surprising Connections (you probably didn't know these)
- `7. Open questions for the orchestrator / Task 23` --references--> `sendBugMail()`  [INFERRED]
  docs/plans/pv2-018-extension-compat-recon.md → apps/server/src/notifications/bugmail.ts
- `3.1 Deltas that are *bugs waiting to happen* (not just shape)` --references--> `updateBug()`  [INFERRED]
  docs/plans/pv2-018-extension-compat-recon.md → apps/server/src/repositories/bugRepository.ts
- `Remaining review follow-ups` --references--> `BugChildTable`  [INFERRED]
  docs/plans/pv3-019-execution.md → apps/server/src/sanity/queries.ts
- `Remaining review follow-ups` --references--> `BugIdColumn`  [INFERRED]
  docs/plans/pv3-019-execution.md → apps/server/src/sanity/queries.ts
- `Corrections made during orchestrator verification` --references--> `BugStatus`  [INFERRED]
  docs/plans/pv3-019-execution.md → packages/shared/src/workflow/index.ts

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

## Communities (166 total, 15 thin omitted)

### Community 0 - "createUser"
Cohesion: 0.05
Nodes (32): FIXTURES_DIR, SeedContext, SEEDS, seedUser(), createApiKeyFor(), createUser(), authed(), authHeaders() (+24 more)

### Community 1 - "attachmentTools.ts"
Cohesion: 0.09
Nodes (25): byteLength(), diffPostImages(), displayPath(), escapeHtml(), fileKey(), FileState, hunkHeader(), InterdiffOptions (+17 more)

### Community 2 - "cli.ts"
Cohesion: 0.05
Nodes (43): CliDeps, defaultSource(), errorText(), issueLines(), Out, printReport(), runCli(), Source (+35 more)

### Community 3 - "Typezilla Rebuild Plan"
Cohesion: 0.09
Nodes (18): Permission Engine Design, Typezilla Rebuild Plan, Monorepo Layout, Test Strategy, Bug Workflow State Machine, M2 Identity and Sessions Brief, Permission Property Invariants, M3 Permission Engine Brief (+10 more)

### Community 4 - "compat.ts"
Cohesion: 0.11
Nodes (43): logout(), listCc(), AttachmentUpload, readAttachmentUpload(), body(), bugNames(), COMPAT_COLUMNS, compatRoutes() (+35 more)

### Community 5 - "ConflictError"
Cohesion: 0.07
Nodes (67): ConflictError, NotFoundError, mapAliasConflict(), createClassification(), deleteClassification(), listClassifications(), updateClassification(), assertComponent() (+59 more)

### Community 6 - "src/db.ts"
Cohesion: 0.05
Nodes (42): adapter, CORE_GROUPS, ensureCoreGroups(), primary, prisma, runSeed(), clearSentMails(), getSentMails() (+34 more)

### Community 7 - "systemParameterRepository.ts"
Cohesion: 0.05
Nodes (67): ActorContext, runWithActor(), storage, fastify, FastifyRequest, requireAuth(), resolveUser(), deleteBug() (+59 more)

### Community 8 - "ldapClient.ts"
Cohesion: 0.13
Nodes (20): bind(), boundConnections, cacheKey(), Connection, encodeLength(), enumerated(), integer(), ldapMessage() (+12 more)

### Community 9 - "firstParam"
Cohesion: 0.13
Nodes (38): ActivatePage(), Classification, ClassificationsPage(), CustomFieldsPage(), Named, FlagTypesPage(), Keyword, KeywordsPage() (+30 more)

### Community 10 - "mysql"
Cohesion: 0.05
Nodes (37): context, dockerfile, mailpit, mysql, DATABASE_URL, HOST, MYSQL_DATABASE, MYSQL_PASSWORD (+29 more)

### Community 11 - "rest.ts"
Cohesion: 0.04
Nodes (51): canonicalIds(), decode(), encode(), expiresAt(), issueMassToken(), issueUpdateToken(), sign(), TokenPayload (+43 more)

### Community 12 - "createTaxonomy"
Cohesion: 0.06
Nodes (44): createComponent(), createProduct(), createTaxonomy(), insertBug(), authorOwnsAttachment(), editorAuthoredAttachmentOnOthersBug(), insertAttachment(), spies (+36 more)

### Community 13 - "ReportBuilder"
Cohesion: 0.07
Nodes (17): EntityCounts, ImportReport, ImportWarning, ReportBuilder, stubContext(), loadParamsWriter(), loadValuesTransform(), loadValuesWriter() (+9 more)

### Community 14 - "bugs.ts"
Cohesion: 0.08
Nodes (28): ACTIVITY_FIELD_NAMES, ActivityLookups, ActivityRow, EMAIL_FIELDS, mapActivity(), BugRow, attachIdFromExtraData(), CommentRow (+20 more)

### Community 15 - "actions.ts"
Cohesion: 0.13
Nodes (54): addCcAction(), addCommentAction(), addDependencyAction(), adminCrud(), adoptSessionCookie(), controlField(), createBugAction(), createClassificationAction() (+46 more)

### Community 16 - "errors.ts"
Cohesion: 0.18
Nodes (12): MidairCollisionError, WatchError, errorEnvelope(), HttpError, registerErrorEnvelope(), showsDebug(), toStatus(), addWatch() (+4 more)

### Community 17 - "writers/taxonomy.ts"
Cohesion: 0.12
Nodes (17): mapControlValue(), diffVisibility(), GroupControlRow, mapGroupControl(), ClassificationRow, mapClassification(), Named, TaxonomyInput (+9 more)

### Community 18 - "transport.ts"
Cohesion: 0.14
Nodes (21): ascending(), bugIdsWhere(), runSanityChecks(), SanityProblem, BUG_CHILD_TABLES, BugChildTable, BugIdColumn, deleteOrphanedRows() (+13 more)

### Community 19 - "mfaRepository.ts"
Cohesion: 0.12
Nodes (35): base32Decode(), base32Encode(), generateTotpSecret(), otpauthUrl(), totpAt(), RFC-6238, verifyTotp(), verifyTotpStep() (+27 more)

### Community 20 - "savedSearchRepository.ts"
Cohesion: 0.06
Nodes (30): createSavedSearch(), listSavedSearches(), createWhine(), assignBugToGroup(), createBugGroupRow(), restrictedPairFixture(), seedDueWhineOn(), authed() (+22 more)

### Community 21 - "workflowRepository.ts"
Cohesion: 0.11
Nodes (23): assertNoStrandedBugs(), findTransition(), getWorkflowDefinition(), pairKey(), saveWorkflowDefinition(), WorkflowDb, DEFAULT_WORKFLOW, ParsedWorkflowDefinition (+15 more)

### Community 22 - "seeAlso/index.ts"
Cohesion: 0.26
Nodes (12): classifyTracker(), invalid(), isSeeAlsoUrl(), NormalizedSeeAlsoUrl, normalizeSeeAlsoUrl(), positiveInt(), seeAlsoMutationBodySchema, seeAlsoReplacementSchema (+4 more)

### Community 23 - "pv2-018 Task 23 — Bugzilla REST v1 compatibility layer"
Cohesion: 0.25
Nodes (7): 1. Auth (Bugzilla credential forms), 2. login / logout / valid_login, 3. Bug routes and response shapes, 4. cc / votes adapters, product / user / field, 5. Intentional deviations (documented, not chased), 6. Test/verification record, pv2-018 Task 23 — Bugzilla REST v1 compatibility layer

### Community 24 - "bugRepository.ts"
Cohesion: 0.04
Nodes (102): InvalidReferenceError, WorkflowError, runBugAfterUpdateHooks(), applyBugUpdate(), applyCreateParams(), assertChangeParams(), assertGroupChangeAllowed(), assertMilestoneInProduct() (+94 more)

### Community 25 - "markdown.test.ts"
Cohesion: 0.10
Nodes (25): dependencies, next@^16.4.6, react@^19.3.1, react-dom@^19.3.1, @typezilla/shared@workspace:*, devDependencies, mysql2@^3.24.6, @playwright/test@^1.64.1 (+17 more)

### Community 26 - "importRun.ts"
Cohesion: 0.06
Nodes (33): failingSource(), fakeSource(), FakeSourceOptions, fullColumns(), Row, SchemaColumn, fixtureSql(), FROZEN (+25 more)

### Community 27 - "writers/customFields.ts"
Cohesion: 0.09
Nodes (26): CustomFieldType, inferType(), isBoolean(), isDate(), mapFieldType(), MappedFieldType, MergedOption, mergeOptions() (+18 more)

### Community 28 - "transport.ts"
Cohesion: 0.17
Nodes (19): claimable(), createEnvTransport(), deliver(), flushMailQueue(), getTransport(), isOn(), MailTransport, readParam() (+11 more)

### Community 29 - "xml.ts"
Cohesion: 0.09
Nodes (37): ATTACHMENT_CONTAINERS, ATTACHMENT_SCALARS, AttachmentRow, BUG_CONTAINERS, BUG_SCALARS, BugRow, buildTree(), CcRow (+29 more)

### Community 30 - "booleanChart.ts"
Cohesion: 0.06
Nodes (36): BooleanChartGroup, booleanChartSchema, BugWhere, CHART_FIELDS, ChartField, compileChart(), compileCondition(), compileCustomCondition() (+28 more)

### Community 31 - "savedSearch.ts"
Cohesion: 0.11
Nodes (13): Condition, convertSavedSearch(), FIELDS, IGNORED, NamedQueryRow, SavedSearchesInput, expectedChart(), row (+5 more)

### Community 32 - "workflow.ts"
Cohesion: 0.09
Nodes (17): BugLookups, mapBug(), mapBugTime(), MappedSeeAlso, SeeAlsoRow, KNOWN_RESOLUTIONS, KNOWN_STATUSES, mapResolution() (+9 more)

### Community 33 - "params/registry.ts"
Cohesion: 0.13
Nodes (15): writeParameters(), invalidateParameterCache(), loadParamsTransform(), PARAM_NAMES, PARAM_PANELS, PARAM_REGISTRY, PARAMS, ParamSpec (+7 more)

### Community 34 - "extensions/registry.ts"
Cohesion: 0.10
Nodes (17): bugAfterUpdate, BugAfterUpdateContext, bugBeforeUpdate, BugBeforeUpdateContext, HookHandler, hooks, HookUnregister, HookVetoError (+9 more)

### Community 35 - "transform/groups.ts"
Cohesion: 0.19
Nodes (13): CONTROL_VALUES, flattenGroups(), GroupGroupRow, GroupRow, mapGroup(), mapGroupName(), UserGroupRow, mapUser() (+5 more)

### Community 36 - "e2e/helpers.ts"
Cohesion: 0.11
Nodes (10): ADMIN, API, loginAs(), PASSWORD, USER, bugIds, bugIds, db() (+2 more)

### Community 37 - "steps"
Cohesion: 0.15
Nodes (16): runs-on, steps, jobs, e2e, test, name, on, pull_request (+8 more)

### Community 38 - "server/package.json"
Cohesion: 0.13
Nodes (18): @fastify/multipart@^10.1.5, @fastify/swagger@^9.9.2, devDependencies, @apidevtools/swagger-parser@^13.1.0, @types/bcrypt@^6.0.0, @types/nodemailer@^8.0.2, typescript@^5.9.3, vitest@^5.0.5 (+10 more)

### Community 39 - "ValidationError"
Cohesion: 0.13
Nodes (18): afterValue(), beforeValue(), CustomFieldOptionPatch, customFieldOptionPatchSchema, CustomFieldOptionView, CustomFieldPatch, customFieldPatchSchema, CustomValueChange (+10 more)

### Community 41 - "next"
Cohesion: 0.10
Nodes (14): config, BugTreePage(), DependencyTree, TreeBranch(), TreeNode, TreeControls(), GET(), EditBugSnapshot (+6 more)

### Community 42 - "package.json"
Cohesion: 0.12
Nodes (17): devDependencies, typescript@^5.9.3, vitest@^5.0.5, typescript, vitest, name, packageManager, private (+9 more)

### Community 43 - "ValidationError"
Cohesion: 0.22
Nodes (23): ValidationError, assertTupleConsistent(), assertApplies(), addSeeAlsoUrl(), applyCreateSeeAlso(), assertCanEditAll(), BugLock, canEditLocalBug() (+15 more)

### Community 44 - "markdown.test.ts"
Cohesion: 0.16
Nodes (14): Comment(), CommentBody(), CommentData, codeToken(), escapeHtml(), isBlockStart(), renderBlocks(), renderCommentMarkdown() (+6 more)

### Community 45 - "authRepository.ts"
Cohesion: 0.12
Nodes (41): applyRegistrationPolicy(), Complexity, COMPLEXITY_RULES, configuredComplexity(), loginPasswordNeedsChange(), parseRegexpParam(), sessionCookieSettings(), ldapOverrides() (+33 more)

### Community 46 - "dependencies"
Cohesion: 0.09
Nodes (23): dependencies, bcrypt@^6.0.0, fastify@^5.12.7, @fastify/cookie@^11.1.3, @fastify/rate-limit@^11.2.1, @fastify/swagger-ui@^6.1.2, fastify-type-provider-zod@^7.0.0, mysql2@^3.24.6 (+15 more)

### Community 47 - "bugs/[id]/page.tsx"
Cohesion: 0.09
Nodes (30): CustomFieldInputs(), EDITABLE_RESOLUTIONS, EditBug, EditForm(), EditProductOption, Activity, BugPage(), CommentRow (+22 more)

### Community 48 - "product.ts"
Cohesion: 0.31
Nodes (6): createProductSchema, groupControlSchema, productGroupControlSchema, votePolicySchema, BugVoteCount, castVoteSchema

### Community 49 - "src/index.ts"
Cohesion: 0.18
Nodes (9): Catalog, catalog, en, mailCatalog, mailEn, mailNo, enStrings, stringsFor() (+1 more)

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

### Community 55 - "flags.ts"
Cohesion: 0.19
Nodes (16): FlagRow, FlagTargetRow, FlagTypeRow, mapFlag(), mapFlagType(), lookupMap(), recordMap(), FlagsInput (+8 more)

### Community 56 - "reports/page.tsx"
Cohesion: 0.25
Nodes (8): GROUP_BY_FIELDS, Report, ReportGroup, ReportsPage(), SavedSearch, TimeReport, TimeReportGroup, barWidth()

### Community 57 - "ref_vitest"
Cohesion: 0.08
Nodes (31): buildApp(), firstHeader(), loggerConfig(), normalize(), resolveClientIp(), loginAs(), attachmentFixture(), hiddenAttachment() (+23 more)

### Community 58 - "customFieldWrite.test-int.ts"
Cohesion: 0.22
Nodes (9): createCustomField(), mkFields(), mkFields(), cfActivity(), mkBool(), mkDate(), mkMulti(), mkSelect() (+1 more)

### Community 59 - "customFieldRepository.test-int.ts"
Cohesion: 0.22
Nodes (13): addCustomFieldOption(), assertField(), assertProductsExist(), assertVisibilityControl(), invalidate(), listApplicableCustomFields(), listCustomFields(), optionView() (+5 more)

### Community 60 - "helpers/db.ts"
Cohesion: 0.05
Nodes (49): SQL_PATH, statusMappings, targetRows(), targetTables(), FIXTURE_DIR, fixtureDbName(), loadBugzillaFixture(), scratchDbName() (+41 more)

### Community 61 - "compilerOptions"
Cohesion: 0.18
Nodes (10): compilerOptions, allowJs, incremental, jsx, moduleResolution, plugins, exclude, extends (+2 more)

### Community 62 - "Typezilla Status"
Cohesion: 0.29
Nodes (4): Ops 015 Harness and Hygiene, Phase 5 Cost Results, Parallel Integration Suite, Per-worker Database Schemas

### Community 63 - "Bugzilla 5.2 Parameter Inventory (Reference Only)"
Cohesion: 0.11
Nodes (19): Bugzilla 5.2 Parameter Inventory (Reference Only), Counts, Panel: Admin (`Bugzilla/Config/Admin.pm`, sortkey 200) — 4 parameters, Panel: Advanced (`Bugzilla/Config/Advanced.pm`, sortkey 1700) — 4 parameters, Panel: Attachment (`Bugzilla/Config/Attachment.pm`, sortkey 400) — 5 parameters, Panel: Auth (`Bugzilla/Config/Auth.pm`, sortkey 300) — 14 parameters, Panel: BugChange (`Bugzilla/Config/BugChange.pm`, sortkey 500) — 7 parameters, Panel: BugFields (`Bugzilla/Config/BugFields.pm`, sortkey 600) — 10 parameters (+11 more)

### Community 64 - "attachmentTools.ts"
Cohesion: 0.08
Nodes (47): CodedHttpError, assertAttachmentVisible(), authorizeAttachmentEdit(), deleteAttachment(), FIELD_NAMES, getAttachment(), isAdminMember(), listAttachments() (+39 more)

### Community 65 - "compilerOptions"
Cohesion: 0.20
Nodes (9): compilerOptions, esModuleInterop, forceConsistentCasingInFileNames, module, moduleResolution, noEmit, skipLibCheck, strict (+1 more)

### Community 66 - "bugmail.ts"
Cohesion: 0.08
Nodes (16): runMailBeforeSendHooks(), BugChange, sendBugMail(), BugForRecipients, resolveRecipients(), Viewer, getWatchers(), sendMail (+8 more)

### Community 67 - "Locale"
Cohesion: 0.24
Nodes (6): fromAcceptLanguage(), resolveLocale(), Locale, localeSchema, SUPPORTED_LOCALES, UserLocale

### Community 68 - "Typezilla"
Cohesion: 0.22
Nodes (3): Bugzilla 5 Importer, Custom Fields, Typezilla

### Community 69 - "bz52.web"
Cohesion: 0.09
Nodes (22): context, dockerfile, build, environment, image, tmpfs, volumes, build (+14 more)

### Community 70 - "timeTracking.test-int.ts"
Cohesion: 0.08
Nodes (25): TestUser, base32Decode(), codeFor(), enrollAndActivate(), passwordLoginForMfa(), post(), STEP, T0 (+17 more)

### Community 71 - "cadence.ts"
Cohesion: 0.27
Nodes (7): isDue(), isoDayOfWeek(), nextDueAfter(), slotOn(), WhineScheduleSpec, daily, load()

### Community 72 - "schemas/customFields.ts"
Cohesion: 0.13
Nodes (15): CUSTOM_FIELD_TYPES, CustomFieldInput, customFieldInputSchema, customFieldNameSchema, CustomFieldOptionInput, customFieldOptionInputSchema, CustomFieldType, customFieldTypeSchema (+7 more)

### Community 73 - "usersAdmin.ts"
Cohesion: 0.15
Nodes (20): getSetting(), getSettingValue(), listSettings(), SELECT, setSettingDefault(), searchUsers(), adminDeleteWhine(), adminUpdateWhine() (+12 more)

### Community 74 - "Custom Field EAV Storage"
Cohesion: 0.29
Nodes (5): M3 Custom Fields, Runtime Zod Schema Builder, Custom Field EAV Storage, M3 Custom Fields Implementation Brief, M3 Outcome Notes

### Community 75 - "install.sh"
Cohesion: 0.52
Nodes (6): die(), info(), prompt(), install.sh script, success(), warn()

### Community 76 - "services.test-int.ts"
Cohesion: 0.06
Nodes (28): mysql-memory-server@^1.17.0, SEED_PASSWORD, bootStandalone(), bootWorkerDb(), defaultDeps, MySQLDB, resolveWorkerId(), schemaNameForWorker() (+20 more)

### Community 77 - "allowBuilds"
Cohesion: 0.29
Nodes (6): allowBuilds, bcrypt, esbuild, prisma, @prisma/engines, packages

### Community 78 - "shared/package.json"
Cohesion: 0.19
Nodes (12): dependencies, zod@^4.6.7, devDependencies, fast-check@^4.10.2, @types/node@^26.6.6, typescript@^5.9.3, name, private (+4 more)

### Community 79 - "flagRepository.ts"
Cohesion: 0.24
Nodes (14): addFlagExclusion(), addFlagInclusion(), addTarget(), FlagTypePatch, isMemberOf(), removeFlagExclusion(), removeFlagInclusion(), removeTarget() (+6 more)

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
Cohesion: 0.32
Nodes (5): FieldDef, GROUP_BY_FIELDS, GROUPABLE_CUSTOM_TYPES, ReportGroup, defs

### Community 85 - "csv.properties.test.ts"
Cohesion: 0.23
Nodes (6): bugsToCSV(), cell(), RFC-4180, cell, RFC-4180, RFC-4180

### Community 87 - "depTree.test-int.ts"
Cohesion: 0.36
Nodes (7): configureDot(), link(), makeBugs(), makeFakeDot(), restrictedDependencyFixture(), threeLevelChain(), twoDeepChain()

### Community 88 - "M0-M1 Implementation Plan"
Cohesion: 0.29
Nodes (5): M0-M1 Implementation Brief, mysql-memory-server Integration Testing, BugActivity Audit Rows, M0-M1 Implementation Plan, truncateAll Per-test Reset

### Community 89 - "scripts"
Cohesion: 0.40
Nodes (5): scripts, dev, import, seed, test:integration

### Community 90 - "server/tsconfig.json"
Cohesion: 0.50
Nodes (3): extends, include, ../../tsconfig.base.json

### Community 91 - "schemas/auth.ts"
Cohesion: 0.17
Nodes (13): activateSchema, createApiKeySchema, emailChangeSchema, forgotPasswordSchema, LoginInput, loginSchema, passwordPolicy(), RegisterInput (+5 more)

### Community 92 - "shared/tsconfig.json"
Cohesion: 0.50
Nodes (3): extends, include, ../../tsconfig.base.json

### Community 93 - "run/page.tsx"
Cohesion: 0.18
Nodes (11): AttachmentPage(), SiblingPatch, ToolAttachment, ToolsResponse, BugRow, RunSavedSearchPage(), BugRow, SearchPage() (+3 more)

### Community 94 - "FlagType"
Cohesion: 0.32
Nodes (8): FlagType, Component, Named, Bug, Fragment summary, Owning-task mapping (plan `docs/plans/pv3-019-parallel-plan.md`), Summary, Transport surface notes

### Community 95 - "pv2-018 Task 8 — Extension / REST compatibility recon"
Cohesion: 0.11
Nodes (17): 1.2 `/rest/*` in `apps/server/src/routes/products.ts`, 1.3 Non-`/rest` in `apps/server/src/routes/auth.ts`, 1. Current HTTP surface (authoritative line numbers), 2.1 Error envelope — incompatible code space, 2.3 Field naming — camelCase vs Bugzilla snake_case, 2.5 Login — `/rest/login` does not exist, 2. Cross-cutting shape deltas (the expensive ones), 4. Extension-hook seams (the shortlist for Task 18) (+9 more)

### Community 96 - "nav/registry.ts"
Cohesion: 0.36
Nodes (6): navItems, loadNavItems(), NavItemModule, navItemsFor(), NavAudience, NavItem

### Community 97 - "seeAlsoUpdate.test-int.ts"
Cohesion: 0.24
Nodes (4): authHeaders(), editorFixture(), getBug(), putBug()

### Community 102 - "enabled.test.ts"
Cohesion: 0.50
Nodes (3): ENV_KEYS, load(), saved

### Community 103 - "M9 Implementation Brief — Web UI"
Cohesion: 0.22
Nodes (8): Conventions, Environment variables for apps/web, M9 Implementation Brief — Web UI, New packages in apps/web, Next.js app setup in `apps/web/`, Playwright e2e tests (`apps/web/e2e/`), Playwright setup notes, Scope

### Community 104 - "bugs/page.tsx"
Cohesion: 0.33
Nodes (7): BugRow, MassChangeTable(), PRIORITIES, BUG_SORTS, BugListPage(), toInt(), react

### Community 105 - "src/index.ts"
Cohesion: 0.08
Nodes (15): VERSION, alias, CreateBugInput, createBugSchema, isoDate, timeInputSchema, addMemberSchema, createGroupSchema (+7 more)

### Community 106 - "M7 Notifications Brief"
Cohesion: 0.50
Nodes (3): Bugmail Composer, Email Preferences, M7 Notifications Brief

### Community 107 - "m1Attachments.test.ts"
Cohesion: 0.21
Nodes (8): AttachmentRow, mapAttachment(), AttachmentInput, writeAttachment(), harness(), lookups, lookups, row

### Community 108 - "adminUsers.test.ts"
Cohesion: 0.25
Nodes (6): ADMIN, adminSession, db, inject(), plebSession, USER

### Community 109 - "authSecurityHardening.test-int.ts"
Cohesion: 0.24
Nodes (9): base32Decode(), codeFor(), enrollAndActivate(), passwordLoginForMfa(), post(), STEP, T0, totpAt() (+1 more)

### Community 110 - "mfaPolicy.test-int.ts"
Cohesion: 0.23
Nodes (11): base32Decode(), codeFor(), createAdmin(), enrollAndActivate(), post(), put(), requireMfa(), STEP (+3 more)

### Community 111 - "bugParityUpdate.test-int.ts"
Cohesion: 0.16
Nodes (6): listActivity(), setup(), setupOutsider(), authed(), keywordActivity(), makeBug()

### Community 112 - "ldap.ts"
Cohesion: 0.06
Nodes (43): AuthProvider, fastify, FastifyInstance, getAuthProvider(), ldapEnvConfig(), parseRoleMap(), filterAttributes(), LdapFilter (+35 more)

### Community 113 - "server.ts"
Cohesion: 0.24
Nodes (5): StartOptions, startServer(), Running, flushMailQueue, Running

### Community 114 - "createUser"
Cohesion: 0.05
Nodes (62): createAttachment(), setSystemParameter(), addToGroup(), createGroupRow(), setControl(), Taxonomy, decoyFixture(), file() (+54 more)

### Community 115 - "ProductGroupControlRecord"
Cohesion: 0.32
Nodes (4): ProductGroupControlRecord, Ctx, ctx(), reporterAndCc()

### Community 116 - "importWriters.ts"
Cohesion: 0.13
Nodes (28): bugBatch(), Ctx, fetchFixtureBlob(), FIXTURE_BLOBS, importAttachments(), importBugs(), importTaxonomy(), importThroughBugs() (+20 more)

### Community 117 - "bugExportRepository.ts"
Cohesion: 0.20
Nodes (13): ActivityRow, AttachmentRow, CommentRow, findBug(), isInsider(), loadBugExport(), el(), escapeXml() (+5 more)

### Community 118 - "mfaLockEnforcement.test-int.ts"
Cohesion: 0.12
Nodes (19): base32Decode(), codeFor(), enrollAndActivate(), lockOutViaWrongTotp(), passwordLoginForMfa(), post(), STEP, T0 (+11 more)

### Community 119 - "API contract harness (Bugzilla 5.2 parity)"
Cohesion: 0.33
Nodes (5): API contract harness (Bugzilla 5.2 parity), Fixtures, Layout, Recording fixtures from the live 5.2 reference, Running the replay (offline, deterministic)

### Community 120 - "sessionHeaders"
Cohesion: 0.13
Nodes (16): GET(), GET(), ImpersonationBanner(), metadata, RootLayout(), ProfilePage(), POST(), POST() (+8 more)

### Community 121 - "schemas/flag.ts"
Cohesion: 0.43
Nodes (5): CreateFlagTypeInput, createFlagTypeSchema, FlagStatus, flagStatusSchema, setFlagSchema

### Community 122 - "mfaPersistence.test-int.ts"
Cohesion: 0.14
Nodes (15): headerName(), headerValue(), resolveEnvUser(), USER_SELECT, AUTH_PROVIDER_ENV, base32Decode(), challengeRow(), codeFor() (+7 more)

### Community 124 - "siteParams.ts"
Cohesion: 0.21
Nodes (12): DISPLAY_PARAMS, escapeHtml(), fastify, FastifyRequest, isAdmin(), maskEmails(), pathOf(), PUBLIC_PREFIXES (+4 more)

### Community 125 - "releaseCheck.ts"
Cohesion: 0.29
Nodes (9): CacheConfig, cacheGet(), cacheKey(), cacheSet(), exchange(), pickServer(), fetchText(), lastAttempt (+1 more)

### Community 126 - "buildCustomFieldsSchema.test.ts"
Cohesion: 0.20
Nodes (10): buildCustomFieldsSchema(), isClear(), all, create(), due, flag, tags, team (+2 more)

### Community 127 - "restRoutes"
Cohesion: 0.08
Nodes (49): ForbiddenError, currentActor(), ActivityChange, activityEntry(), activityValue(), recordActivity(), markObsolete(), setObsolete() (+41 more)

### Community 128 - "infra/params.ts"
Cohesion: 0.40
Nodes (5): INFRA_PARAMS, InfraParams, loadInfraParams(), perRequest, readInfraParams()

### Community 129 - "bugTemplates.ts"
Cohesion: 0.38
Nodes (5): BugDescriptionInput, formatBugDescription(), GUIDED_PLACEHOLDER_KEYS, GUIDED_SECTIONS, meaningful()

### Community 130 - "Bugzilla 5.2 Parity Matrix — Index"
Cohesion: 0.40
Nodes (5): Assessment progress, Bugzilla 5.2 Parity Matrix — Index, Owning milestone/task explanation, Scope definitions, Status of this index

### Community 131 - "ldapClient.test.ts"
Cohesion: 0.33
Nodes (12): encodeLength(), enumerated(), ldapMessage(), ldapResult(), octetString(), parseChildren(), parseTlv(), SearchEvent (+4 more)

### Community 132 - "run.ts"
Cohesion: 0.10
Nodes (34): PreflightError, DRY_RUN_TABLES, ImportStageError, runImport(), mapCommentTags(), mapFlagTarget(), mapGroupInheritance(), planParameters() (+26 more)

### Community 133 - "2026-11-20 — M0 Wave 1"
Cohesion: 0.12
Nodes (15): 2026-11-20 — M0 Wave 1, Corrections made during orchestrator verification, Delegation outcomes, M1 execution and first gate, M2 implementation and working gate, Next work, Next work, pv3 execution log (+7 more)

### Community 134 - "bugVisibility.test.ts"
Cohesion: 0.22
Nodes (6): VisibilityControl, BugVisibilityContext, CONTROL_VALUES, distinctIds(), groupsAndOutsideUser(), userIdOutsideGroups()

### Community 135 - "UnauthorizedError"
Cohesion: 0.14
Nodes (21): INVALID_CREDENTIALS, isLocalAccount(), signInDirectoryAccount(), authenticateRadius(), loginInput, RadiusConfig, attribute(), hidePassword() (+13 more)

### Community 137 - "subpathExports.test.ts"
Cohesion: 0.23
Nodes (7): COLUMNS, DEFAULT_COLUMNS, SORTABLE_COLUMNS, canCast(), exceedsBudget(), remainingBudget(), shouldAutoConfirm()

### Community 138 - "Importer fidelity harness (M0 task 3)"
Cohesion: 0.40
Nodes (4): Current state: MINIMAL DEV FIXTURE (intentionally red), Importer fidelity harness (M0 task 3), Regenerating the reference dump, Running

### Community 139 - "flagTypeAdmin.test-int.ts"
Cohesion: 0.28
Nodes (5): createVersion(), anyVersion(), authed(), makeGroupedType(), makeType()

### Community 140 - "voteSearch.test-int.ts"
Cohesion: 0.36
Nodes (5): authed(), marker(), setup(), setVotes(), votesSum()

### Community 141 - "bugzilla-5.2-matrix.md"
Cohesion: 0.22
Nodes (4): Bugzilla 5.2 Reference Inventory — CGI Scripts, email_in.pl, and User Settings, Root CGI scripts and email_in.pl, Row counts, User setting definitions

### Community 144 - "M6 — API contracts"
Cohesion: 0.29
Nodes (7): M6 — API contracts, Wave 28 (depends on 94; extends task 2), Wave 29 (depends on 95–99), Wave 30 (depends on 100), Wave 31 (depends on 102, 103), Wave 32 (depends on 104, 105), Wave 33 (depends on 101, 106)

### Community 145 - "customFieldsParity.test-int.ts"
Cohesion: 0.38
Nodes (4): adminPost(), authed(), LARGE, mkController()

### Community 146 - "migration20-parity-fields.test-int.ts"
Cohesion: 0.40
Nodes (4): migrationDirs(), MIGRATIONS_DIR, SCRATCH_DB, seedAtMigration19()

### Community 147 - "migration29-user-locale.test-int.ts"
Cohesion: 0.40
Nodes (5): dirs(), migrateAll(), MIGRATIONS_DIR, SCHEMA_FILE, SCRATCH_DB

### Community 148 - "shadowDb.ts"
Cohesion: 0.18
Nodes (12): prisma@^7.10.1, getDatabaseUrl(), registerInfraEffects(), clients, closeShadowClients(), runWithShadow(), SHADOW_MODELS, shadowClientFor() (+4 more)

### Community 149 - "M1 — Security and data model"
Cohesion: 0.33
Nodes (6): M1 — Security and data model, Wave 2 (depends on 3, 5, 7), Wave 3 (depends on 8–13), Wave 4 (depends on 14, 15), Wave 5 (depends on 17), Wave 6 (depends on 16–20)

### Community 150 - "pagination.ts"
Cohesion: 0.40
Nodes (4): MAX_PAGE_SIZE, paginated(), Pagination, paginationSchema

### Community 151 - "web/src/i18n/index.ts"
Cohesion: 0.70
Nodes (3): FeatureCatalog, loadFeatureCatalogs(), mergeFeatureCatalogs()

### Community 152 - "fieldValues.ts"
Cohesion: 0.38
Nodes (5): EDITABLE_FIELD_NAMES, EditableFieldName, editableFieldNameSchema, FieldValueInput, fieldValueInputSchema

### Community 153 - "scheduler.ts"
Cohesion: 0.10
Nodes (29): Session, getPreferencesForUsers(), runSavedSearch(), buildWhineMail(), BuildWhineMailInput, MAIL_ROW_CAP, WhineRow, claimTick() (+21 more)

### Community 155 - "M3 — Bug features"
Cohesion: 0.29
Nodes (7): M3 — Bug features, Wave 13 (depends on 44), Wave 14 (depends on 45–52), Wave 15 (depends on 53), Wave 16 (depends on 56–59), Wave 17 (depends on 60), Wave 18 (depends on 54–62)

### Community 156 - "Typezilla Parallel Plan — Full Bugzilla 5.2 Parity (pv3)"
Cohesion: 0.11
Nodes (18): M0 — Specification and harnesses, M4 — Search, lists and reports, M7 — Importer and XML completeness, M8 — Final checks, Risks and mitigations, Rules for every subagent prompt, Scope and acceptance criteria, Typezilla Parallel Plan — Full Bugzilla 5.2 Parity (pv3) (+10 more)

### Community 157 - "impersonation.test.ts"
Cohesion: 0.25
Nodes (6): ADMIN, adminSession, db, impersonationSession, inject(), TARGET

### Community 158 - "resolution.test.ts"
Cohesion: 0.40
Nodes (3): validateResolution(), NEEDS, OPEN

### Community 162 - "M2 — Admin configuration"
Cohesion: 0.29
Nodes (7): M2 — Admin configuration, Wave 10 (depends on 33–39), Wave 11 (depends on 40, 41), Wave 12 (depends on 42, 43), Wave 7 (depends on 21; uses task 6), Wave 8 (depends on 22–29), Wave 9 (depends on 30–32)

### Community 163 - "M5 — Mail"
Cohesion: 0.33
Nodes (6): M5 — Mail, Wave 23 (depends on 82), Wave 24 (depends on 83–87), Wave 25 (depends on 88), Wave 26 (depends on 89), Wave 27 (depends on 90–93)

### Community 168 - "permissions/index.ts"
Cohesion: 0.14
Nodes (17): BugVisibilityContext, canSeeBug(), isMemberOf(), canConfirmBug(), canEnterBug(), canSeeComment(), canSeeProduct(), ControlFlag (+9 more)

### Community 170 - "bugTokens.test.ts"
Cohesion: 0.40
Nodes (3): LATER, NOW, version

### Community 171 - "ref_node_fs"
Cohesion: 0.05
Nodes (28): FeatureRouteModule, featureRoutes(), loadFeatureRouteModules(), fixtureDir, readme, FIXTURE_README, README, findForbiddenImports() (+20 more)

## Knowledge Gaps
- **52 isolated node(s):** `RFC-6238`, `RFC-6238`, `RFC-6238`, `RFC-2865`, `RFC-6238` (+47 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 1333 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **15 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `prisma` connect `src/db.ts` to `infra/params.ts`, `createUser`, `cli.ts`, `run.ts`, `ConflictError`, `compat.ts`, `UnauthorizedError`, `systemParameterRepository.ts`, `ldapClient.ts`, `rest.ts`, `createTaxonomy`, `flagTypeAdmin.test-int.ts`, `voteSearch.test-int.ts`, `errors.ts`, `customFieldsParity.test-int.ts`, `transport.ts`, `mfaRepository.ts`, `savedSearchRepository.ts`, `workflowRepository.ts`, `migration20-parity-fields.test-int.ts`, `bugRepository.ts`, `scheduler.ts`, `importRun.ts`, `transport.ts`, `customFieldSearchPerf.test-int.ts`, `extensions/registry.ts`, `ValidationError`, `ValidationError`, `authRepository.ts`, `ref_vitest`, `customFieldWrite.test-int.ts`, `customFieldRepository.test-int.ts`, `helpers/db.ts`, `attachmentTools.ts`, `bugmail.ts`, `timeTracking.test-int.ts`, `usersAdmin.ts`, `services.test-int.ts`, `flagRepository.ts`, `depTree.test-int.ts`, `seeAlsoUpdate.test-int.ts`, `authSecurityHardening.test-int.ts`, `mfaPolicy.test-int.ts`, `bugParityUpdate.test-int.ts`, `ldap.ts`, `createUser`, `importWriters.ts`, `bugExportRepository.ts`, `mfaLockEnforcement.test-int.ts`, `mfaPersistence.test-int.ts`, `siteParams.ts`, `restRoutes`?**
  _High betweenness centrality (0.070) - this node is a cross-community bridge._
- **Are the 11 inferred relationships involving `insertBug()` (e.g. with `makeBug()` and `makeBug()`) actually correct?**
  _`insertBug()` has 11 INFERRED edges - model-reasoned connections that need verification._
- **What connects `RFC-6238`, `RFC-6238`, `RFC-6238` to the rest of the system?**
  _52 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `createUser` be split into smaller, more focused modules?**
  _Cohesion score 0.04616588419405321 - nodes in this community are weakly interconnected._
- **Why does `canSeeBug()` connect `permissions/index.ts` to `run.ts`, `bugVisibility.test.ts`, `M1–M8 task index (from `docs/plans/pv3-019-parallel-plan.md`)`, `ProductGroupControlRecord`, `M1 — Security and data model`, `bugRepository.ts`, `Typezilla Parallel Plan — Full Bugzilla 5.2 Parity (pv3)`?**
  _High betweenness centrality (0.040) - this node is a cross-community bridge._
- **Should `attachmentTools.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.08502024291497975 - nodes in this community are weakly interconnected._
- **Why does `zod` connect `systemParameterRepository.ts` to `ConflictError`, `UnauthorizedError`, `rest.ts`, `mfaRepository.ts`, `workflowRepository.ts`, `pagination.ts`, `seeAlso/index.ts`, `bugRepository.ts`, `fieldValues.ts`, `xml.ts`, `booleanChart.ts`, `ValidationError`, `authRepository.ts`, `product.ts`, `attachmentTools.ts`, `Locale`, `schemas/customFields.ts`, `usersAdmin.ts`, `shared/package.json`, `flagRepository.ts`, `schemas/auth.ts`, `src/index.ts`, `ldap.ts`, `schemas/flag.ts`, `mfaPersistence.test-int.ts`, `restRoutes`?**
  _High betweenness centrality (0.031) - this node is a cross-community bridge._