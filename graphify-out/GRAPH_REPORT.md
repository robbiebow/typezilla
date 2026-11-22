# Graph Report - typezilla  (2026-11-21)

## Corpus Check
- 588 files · ~378,554 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 12 file(s) not represented in the graph (top: (none) 6, .example 2, .toml 1)

## Summary
- 3349 nodes · 9651 edges · 157 communities (144 shown, 13 thin omitted)
- Extraction: 97% EXTRACTED · 3% INFERRED · 0% AMBIGUOUS · INFERRED: 266 edges (avg confidence: 0.9)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `cc78518b`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- customFieldRepository.ts
- web/package.json
- importWriters.ts
- Typezilla Rebuild Plan
- compat.ts
- ConflictError
- ref_zod
- bugExportRepository.ts
- ldapClient.ts
- firstParam
- mysql
- rest.ts
- createUser
- ReportBuilder
- bugs.ts
- actions.ts
- ldap.ts
- bugGroupsDerivedRead.test-int.ts
- repairs.ts
- mfaRepository.ts
- e2e/helpers.ts
- workflow.ts
- mfaPolicy.test-int.ts
- ldapClient.test.ts
- canSeeBug
- shared/package.json
- importRun.ts
- writers/customFields.ts
- services.test-int.ts
- xml.ts
- booleanChartCustomFields.test.ts
- permissions/index.ts
- watchUserRepository.ts
- pv2-018 Task 8 — Extension / REST compatibility recon
- mail.locale.test.ts
- transform/groups.ts
- subpathExports.test.ts
- steps
- server/package.json
- bugRepository.ts
- scheduler.ts
- schemas/bug.ts
- package.json
- writers/taxonomy.ts
- booleanChart.ts
- authRepository.ts
- dependencies
- t.ts
- bugVisibility.test.ts
- NotFoundError
- bugmail.ts
- M6 Search and Bug Lists Brief
- Bugzilla 5.2 WebService Method Inventory (M0 task 1c)
- InMemoryImportMap
- M2 Importer Implementation Brief
- restRoutes
- reports/page.tsx
- ref_node_path
- recoveryCounter.test-int.ts
- flagRepository.ts
- accountRecovery.test-int.ts
- compilerOptions
- Typezilla Status
- Bugzilla 5.2 Parameter Inventory (Reference Only)
- cadence.ts
- compilerOptions
- bugGroupVisibilityHardening.test-int.ts
- search/page.tsx
- Typezilla
- bz52.web
- transport.ts
- 2026-11-20 — M0 Wave 1
- schemas/customFields.ts
- paramAuth.ts
- Custom Field EAV Storage
- install.sh
- src/db.ts
- allowBuilds
- src/index.ts
- permissionRepository.ts
- search/report.ts
- Typezilla Status
- BugVote Model
- M1–M8 task index (from `docs/plans/pv3-019-parallel-plan.md`)
- shadowDb.ts
- M3 — Bug features
- AGENTS.md
- mail.ts
- M0-M1 Implementation Plan
- scripts
- server/tsconfig.json
- t
- shared/tsconfig.json
- schemas/auth.ts
- FlagType
- M6 — API contracts
- nav/registry.ts
- releaseCheck.ts
- Breaking Next.js Changes Warning
- Agent Model Pins
- Test Gate Commands
- systemParameterRepository.ts
- csv.properties.test.ts
- Typezilla Parallel Plan — Full Bugzilla 5.2 Parity (pv3)
- flags.ts
- M7 Notifications Brief
- customFieldRoutes.test-int.ts
- migration30-whine-claim.test-int.ts
- M9 Implementation Brief — Web UI
- loginAs
- api.ts
- customFieldsParity.test-int.ts
- buildCustomFieldsSchema.test.ts
- resolveLocale.test.ts
- M1 — Security and data model
- flagTypeAdmin.test-int.ts
- fieldValues.ts
- radiusClient.ts
- API contract harness (Bugzilla 5.2 parity)
- M5 — Mail
- dataDriven.ts
- exports
- helpers/db.ts
- ref_node_fs
- migration31-auth-provider.test-int.ts
- schemas/flag.ts
- params/registry.ts
- pagination.ts
- quicksearch.ts
- Bugzilla 5.2 Parity Matrix — Index
- NOTIFICATION_EVENTS
- run.ts
- server.ts
- booleanChart.properties.test.ts
- enabled.test.ts
- feature.ts
- Typezilla Parallel Plan — Full Bugzilla Parity (pv2)
- Importer fidelity harness (M0 task 3)
- report.test-int.ts
- fidelity.test-int.ts
- bugzilla-5.2-matrix.md
- noDefaultExport.ts
- noItems.ts
- migration29-user-locale.test-int.ts
- whines.ts
- adminUsers.test.ts
- cli.ts
- coreAuth.test-int.ts
- createTaxonomy
- M2 — Admin configuration
- migration20-parity-fields.test-int.ts
- web/src/i18n/index.ts
- next.config.ts
- ref_vitest
- requireAuth

## God Nodes (most connected - your core abstractions)
1. `prisma` - 171 edges
2. `createUser()` - 155 edges
3. `createTaxonomy()` - 143 edges
4. `insertBug()` - 122 edges
5. `NotFoundError` - 116 edges
6. `createGroupRow()` - 99 edges
7. `ValidationError` - 98 edges
8. `buildApp()` - 97 edges
9. `addToGroup()` - 84 edges
10. `restRoutes()` - 77 edges

## Surprising Connections (you probably didn't know these)
- `Remaining review follow-ups` --references--> `BugChildTable`  [INFERRED]
  docs/plans/pv3-019-execution.md → apps/server/src/sanity/queries.ts
- `Remaining review follow-ups` --references--> `BugIdColumn`  [INFERRED]
  docs/plans/pv3-019-execution.md → apps/server/src/sanity/queries.ts
- `4. cc / votes adapters, product / user / field` --references--> `removeVote()`  [INFERRED]
  docs/plans/pv2-018-task23-compat.md → apps/server/src/repositories/voteRepository.ts
- `Wave 1 (parallel)` --references--> `validateTransition()`  [INFERRED]
  docs/plans/pv3-019-parallel-plan.md → packages/shared/src/workflow/index.ts
- `Playwright setup notes` --references--> `startMysqlOnce()`  [INFERRED]
  docs/plans/v1-010-m9-brief.md → apps/server/test/helpers/db.ts

## Import Cycles
- 2-file cycle: `packages/shared/src/permissions/bugVisibility.ts -> packages/shared/src/permissions/index.ts -> packages/shared/src/permissions/bugVisibility.ts`

## Hyperedges (group relationships)
- **Post-v1 milestone sequence M1-M5** — docs_plans_pv1_011_post_v1_brief_m1_parity_fields, docs_plans_pv1_011_post_v1_brief_m2_importer, docs_plans_pv1_011_post_v1_brief_m3_custom_fields, docs_plans_pv1_011_post_v1_brief_m4_reports_whining, docs_plans_pv1_011_post_v1_brief_m5_voting [EXTRACTED 1.00]
- **v1 rebuild milestone briefs implementing the rebuild plan** — docs_plans_v1_001_typezilla_rebuild_rebuild_plan, docs_plans_v1_002_m0_m1_brief_m0_m1_brief, docs_plans_v1_003_m2_brief_identity_sessions, docs_plans_v1_004_m3_brief_permission_engine_brief, docs_plans_v1_005_m4_brief_bug_lifecycle_brief, docs_plans_v1_006_m5_brief_attachments_flags_brief, docs_plans_v1_007_m6_brief_search_brief, docs_plans_v1_008_m7_brief_notifications_brief, docs_plans_v1_009_m8_brief_rest_hardening_brief [EXTRACTED 1.00]
- **Whining feature stack: scheduler, at-most-once sends, user-facing docs** — readme_whining, docs_plans_pv1_014_m4_brief_whine_scheduler, docs_plans_pv1_014_m4_brief_at_most_once_sends [INFERRED 0.85]

## Communities (157 total, 13 thin omitted)

### Community 0 - "customFieldRepository.ts"
Cohesion: 0.07
Nodes (48): ConflictError, ValidationError, addCustomFieldOption(), afterValue(), assertField(), assertProductsExist(), assertVisibilityControl(), beforeValue() (+40 more)

### Community 1 - "web/package.json"
Cohesion: 0.10
Nodes (25): dependencies, next@^16.4.6, react@^19.3.1, react-dom@^19.3.1, @typezilla/shared@workspace:*, devDependencies, mysql2@^3.24.6, @playwright/test@^1.64.1 (+17 more)

### Community 2 - "importWriters.ts"
Cohesion: 0.12
Nodes (30): convertSavedSearch(), bugBatch(), Ctx, fetchFixtureBlob(), FIXTURE_BLOBS, importAttachments(), importBugs(), importTaxonomy() (+22 more)

### Community 3 - "Typezilla Rebuild Plan"
Cohesion: 0.09
Nodes (18): Permission Engine Design, Typezilla Rebuild Plan, Monorepo Layout, Test Strategy, Bug Workflow State Machine, M2 Identity and Sessions Brief, Permission Property Invariants, M3 Permission Engine Brief (+10 more)

### Community 4 - "compat.ts"
Cohesion: 0.10
Nodes (46): listActivity(), withKeywords(), getVoteState(), AttachmentUpload, readAttachmentUpload(), body(), bugNames(), COMPAT_COLUMNS (+38 more)

### Community 5 - "ConflictError"
Cohesion: 0.07
Nodes (50): currentActor(), activityEntry(), activityValue(), recordActivity(), createClassification(), deleteClassification(), listClassifications(), updateClassification() (+42 more)

### Community 6 - "ref_zod"
Cohesion: 0.27
Nodes (7): createProductSchema, GROUP_CONTROLS, groupControlSchema, productGroupControlSchema, votePolicySchema, BugVoteCount, castVoteSchema

### Community 7 - "bugExportRepository.ts"
Cohesion: 0.18
Nodes (16): ActivityRow, AttachmentRow, CommentRow, findBug(), isInsider(), loadBugExport(), exportParams, xmlExportRoutes() (+8 more)

### Community 8 - "ldapClient.ts"
Cohesion: 0.15
Nodes (19): bind(), boundConnections, cacheKey(), Connection, encodeLength(), enumerated(), integer(), ldapMessage() (+11 more)

### Community 9 - "firstParam"
Cohesion: 0.12
Nodes (46): ActivatePage(), Classification, ClassificationsPage(), CustomFieldsPage(), FlagTypesPage(), Keyword, KeywordsPage(), ParamRow (+38 more)

### Community 10 - "mysql"
Cohesion: 0.05
Nodes (37): context, dockerfile, mailpit, mysql, DATABASE_URL, HOST, MYSQL_DATABASE, MYSQL_PASSWORD (+29 more)

### Community 11 - "rest.ts"
Cohesion: 0.04
Nodes (46): assertVisibilityValue(), BUG_COLUMN, createFieldValue(), deleteFieldValue(), findOrThrow(), listFieldValues(), updateFieldValue(), listWhines() (+38 more)

### Community 12 - "createUser"
Cohesion: 0.07
Nodes (45): setSystemParameter(), addToGroup(), createGroupRow(), createUser(), setControl(), Taxonomy, authed(), decoyFixture() (+37 more)

### Community 13 - "ReportBuilder"
Cohesion: 0.08
Nodes (16): EntityCounts, ImportReport, ImportWarning, ReportBuilder, harness(), lookups, loadValuesTransform(), loadValuesWriter() (+8 more)

### Community 14 - "bugs.ts"
Cohesion: 0.07
Nodes (31): ACTIVITY_FIELD_NAMES, ActivityLookups, ActivityRow, EMAIL_FIELDS, mapActivity(), mapAttachment(), BugRow, attachIdFromExtraData() (+23 more)

### Community 15 - "actions.ts"
Cohesion: 0.13
Nodes (50): addCcAction(), addCommentAction(), addDependencyAction(), adminCrud(), adoptSessionCookie(), controlField(), createBugAction(), createClassificationAction() (+42 more)

### Community 16 - "ldap.ts"
Cohesion: 0.12
Nodes (19): filterAttributes(), LdapFilter, matchesFilter(), parseLdapFilter(), parseOne(), unescapeValue(), values(), attribute() (+11 more)

### Community 17 - "bugGroupsDerivedRead.test-int.ts"
Cohesion: 0.10
Nodes (21): createSavedSearch(), createWhine(), assignBugToGroup(), createBugGroupRow(), restrictedPairFixture(), seedDueWhineOn(), authed(), chart (+13 more)

### Community 18 - "repairs.ts"
Cohesion: 0.16
Nodes (19): ascending(), bugIdsWhere(), runSanityChecks(), SanityProblem, BUG_CHILD_TABLES, BugChildTable, BugIdColumn, deleteOrphanedRows() (+11 more)

### Community 19 - "mfaRepository.ts"
Cohesion: 0.12
Nodes (35): base32Decode(), base32Encode(), generateTotpSecret(), otpauthUrl(), totpAt(), RFC-6238, verifyTotp(), verifyTotpStep() (+27 more)

### Community 20 - "e2e/helpers.ts"
Cohesion: 0.27
Nodes (6): ADMIN, API, loginAs(), PASSWORD, USER, @playwright/test

### Community 21 - "workflow.ts"
Cohesion: 0.09
Nodes (17): BugLookups, mapBug(), Condition, FIELDS, IGNORED, KNOWN_RESOLUTIONS, KNOWN_STATUSES, mapResolution() (+9 more)

### Community 22 - "mfaPolicy.test-int.ts"
Cohesion: 0.23
Nodes (11): base32Decode(), codeFor(), createAdmin(), enrollAndActivate(), post(), put(), requireMfa(), STEP (+3 more)

### Community 23 - "ldapClient.test.ts"
Cohesion: 0.33
Nodes (12): encodeLength(), enumerated(), ldapMessage(), ldapResult(), octetString(), parseChildren(), parseTlv(), SearchEvent (+4 more)

### Community 24 - "canSeeBug"
Cohesion: 0.23
Nodes (8): BugVisibilityContext, canSeeBug(), isMemberOf(), canSeeProduct(), ProductGroupControlRecord, Ctx, ctx(), reporterAndCc()

### Community 25 - "shared/package.json"
Cohesion: 0.19
Nodes (12): dependencies, zod@^4.6.7, devDependencies, fast-check@^4.10.2, @types/node@^26.6.6, typescript@^5.9.3, name, private (+4 more)

### Community 26 - "importRun.ts"
Cohesion: 0.06
Nodes (35): failingSource(), fakeSource(), FakeSourceOptions, fullColumns(), Row, SchemaColumn, fixtureSql(), FROZEN (+27 more)

### Community 27 - "writers/customFields.ts"
Cohesion: 0.09
Nodes (27): CustomFieldType, inferType(), isBoolean(), isDate(), mapFieldType(), MappedFieldType, MergedOption, mergeOptions() (+19 more)

### Community 28 - "services.test-int.ts"
Cohesion: 0.09
Nodes (13): mysql-memory-server@^1.17.0, bootStandalone(), resolveWorkerId(), applyDurabilityTuning(), runPrisma(), SERVER_DIR, ENV_VARS, PARAMS (+5 more)

### Community 29 - "xml.ts"
Cohesion: 0.09
Nodes (37): ATTACHMENT_CONTAINERS, ATTACHMENT_SCALARS, AttachmentRow, BUG_CONTAINERS, BUG_SCALARS, BugRow, buildTree(), CcRow (+29 more)

### Community 30 - "booleanChartCustomFields.test.ts"
Cohesion: 0.19
Nodes (10): booleanChartSchema, compileChart(), OPERATORS, one(), single(), one(), single(), cf() (+2 more)

### Community 31 - "permissions/index.ts"
Cohesion: 0.16
Nodes (14): canConfirmBug(), canEditBug(), canEnterBug(), canSeeComment(), ControlFlag, Controls, GroupIds, hasFlag() (+6 more)

### Community 32 - "watchUserRepository.ts"
Cohesion: 0.30
Nodes (7): WatchError, addWatch(), getWatchers(), getWatching(), removeWatch(), logsFor(), respond()

### Community 33 - "pv2-018 Task 8 — Extension / REST compatibility recon"
Cohesion: 0.14
Nodes (13): 1.2 `/rest/*` in `apps/server/src/routes/products.ts`, 1.3 Non-`/rest` in `apps/server/src/routes/auth.ts`, 1. Current HTTP surface (authoritative line numbers), 2.1 Error envelope — incompatible code space, 2.3 Field naming — camelCase vs Bugzilla snake_case, 2.5 Login — `/rest/login` does not exist, 2. Cross-cutting shape deltas (the expensive ones), 6. Recommendations (cheap aliases vs intentional deviations) (+5 more)

### Community 34 - "mail.locale.test.ts"
Cohesion: 0.09
Nodes (18): bugAfterUpdate, BugAfterUpdateContext, bugBeforeUpdate, BugBeforeUpdateContext, HookHandler, hooks, HookUnregister, HookVetoError (+10 more)

### Community 35 - "transform/groups.ts"
Cohesion: 0.10
Nodes (18): CONTROL_VALUES, flattenGroups(), GroupGroupRow, GroupRow, mapGroup(), mapGroupName(), UserGroupRow, ProfileRow (+10 more)

### Community 36 - "subpathExports.test.ts"
Cohesion: 0.60
Nodes (4): canCast(), exceedsBudget(), remainingBudget(), shouldAutoConfirm()

### Community 37 - "steps"
Cohesion: 0.15
Nodes (16): runs-on, steps, jobs, e2e, test, name, on, pull_request (+8 more)

### Community 38 - "server/package.json"
Cohesion: 0.13
Nodes (13): devDependencies, @apidevtools/swagger-parser@^13.1.0, @types/bcrypt@^6.0.0, @types/nodemailer@^8.0.2, typescript@^5.9.3, vitest@^5.0.5, typescript, vitest (+5 more)

### Community 39 - "bugRepository.ts"
Cohesion: 0.06
Nodes (29): InvalidReferenceError, WorkflowError, ActivityChange, assertChangeParams(), assertGroupChangeAllowed(), assertMilestoneInProduct(), assertOk(), assertReferencesExist() (+21 more)

### Community 40 - "scheduler.ts"
Cohesion: 0.17
Nodes (20): getPreferencesForUsers(), buildWhineMail(), claimTick(), MAIL_COLUMNS, nagStaleAssignees(), periodSlot(), releaseTick(), runDueWhines() (+12 more)

### Community 41 - "schemas/bug.ts"
Cohesion: 0.17
Nodes (6): alias, CreateBugInput, createBugSchema, isoDate, validPayload, base

### Community 42 - "package.json"
Cohesion: 0.12
Nodes (17): devDependencies, typescript@^5.9.3, vitest@^5.0.5, typescript, vitest, name, packageManager, private (+9 more)

### Community 43 - "writers/taxonomy.ts"
Cohesion: 0.20
Nodes (11): mapControlValue(), diffVisibility(), GroupControlRow, mapGroupControl(), ClassificationRow, mapClassification(), Named, TaxonomyInput (+3 more)

### Community 44 - "booleanChart.ts"
Cohesion: 0.18
Nodes (14): BooleanChartGroup, BugWhere, CHART_FIELDS, compileCondition(), compileCustomCondition(), Condition, conditionSchema, customEqualsLeaf() (+6 more)

### Community 45 - "authRepository.ts"
Cohesion: 0.11
Nodes (30): sessionCookieSettings(), activateUser(), AUTH_PROVIDER_LOCAL, bcryptRounds(), confirmEmailChange(), createApiKey(), forgotPassword(), getDummyHash() (+22 more)

### Community 46 - "dependencies"
Cohesion: 0.08
Nodes (35): dependencies, bcrypt@^6.0.0, fastify@^5.12.7, @fastify/cookie@^11.1.3, @fastify/multipart@^10.1.5, @fastify/rate-limit@^11.2.1, @fastify/swagger@^9.9.2, @fastify/swagger-ui@^6.1.2 (+27 more)

### Community 47 - "t.ts"
Cohesion: 0.15
Nodes (12): Catalog, catalog, en, Locale, localeSchema, UserLocale, mailCatalog, mailEn (+4 more)

### Community 48 - "bugVisibility.test.ts"
Cohesion: 0.22
Nodes (6): VisibilityControl, BugVisibilityContext, CONTROL_VALUES, distinctIds(), groupsAndOutsideUser(), userIdOutsideGroups()

### Community 49 - "NotFoundError"
Cohesion: 0.07
Nodes (51): NotFoundError, deleteBug(), addMember(), assertNoInheritanceCycle(), createGroup(), grantMembership(), removeMember(), requireBless() (+43 more)

### Community 50 - "bugmail.ts"
Cohesion: 0.06
Nodes (20): runMailBeforeSendHooks(), BugChange, sendBugMail(), BugForRecipients, resolveRecipients(), Viewer, sendMail, state (+12 more)

### Community 51 - "M6 Search and Bug Lists Brief"
Cohesion: 0.15
Nodes (9): Whine Scheduler, Boolean Chart Query Builder, CSV Export Function, Quicksearch Parser, Saved Searches, M6 Search and Bug Lists Brief, CSV Export, Grouped-Count Reports (+1 more)

### Community 52 - "Bugzilla 5.2 WebService Method Inventory (M0 task 1c)"
Cohesion: 0.15
Nodes (13): Bugzilla 5.2 WebService Method Inventory (M0 task 1c), Bugzilla::WebService::Bug, Bugzilla::WebService::BugUserLastVisit, Bugzilla::WebService::Bugzilla, Bugzilla::WebService::Classification, Bugzilla::WebService::Component, Bugzilla::WebService::FlagType, Bugzilla::WebService::Group (+5 more)

### Community 54 - "M2 Importer Implementation Brief"
Cohesion: 0.18
Nodes (9): Bugzilla 5 Test Fixture, Golden Import Snapshot, ImportMap Id Mapping, Import Report, M2 Importer Implementation Brief, M2 Outcome Notes, Import Preflight Checks, Source Charset Modes (+1 more)

### Community 55 - "restRoutes"
Cohesion: 0.06
Nodes (66): ForbiddenError, assertAttachmentSize(), assertAttachmentVisible(), authorizeAttachmentEdit(), createAttachment(), deleteAttachment(), FIELD_NAMES, getAttachment() (+58 more)

### Community 56 - "reports/page.tsx"
Cohesion: 0.32
Nodes (5): GROUP_BY_FIELDS, Report, ReportGroup, SavedSearch, barWidth()

### Community 57 - "ref_node_path"
Cohesion: 0.17
Nodes (14): ContractCase, ContractFixture, loadFixtures(), normalizeVolatile(), typezillaPath(), VOLATILE, VOLATILE_KEYS, ADMIN (+6 more)

### Community 58 - "recoveryCounter.test-int.ts"
Cohesion: 0.24
Nodes (9): base32Decode(), codeFor(), enrollAndActivate(), passwordLoginForMfa(), post(), STEP, T0, totpAt() (+1 more)

### Community 59 - "flagRepository.ts"
Cohesion: 0.16
Nodes (17): addFlagExclusion(), addFlagInclusion(), addTarget(), assertApplies(), ccAddresses(), FlagTypePatch, isMemberOf(), removeFlagExclusion() (+9 more)

### Community 60 - "accountRecovery.test-int.ts"
Cohesion: 0.36
Nodes (7): changeEmail(), failLogins(), login(), loginAsAdmin(), mailTo(), post(), T0

### Community 61 - "compilerOptions"
Cohesion: 0.18
Nodes (10): compilerOptions, allowJs, incremental, jsx, moduleResolution, plugins, exclude, extends (+2 more)

### Community 62 - "Typezilla Status"
Cohesion: 0.29
Nodes (4): Ops 015 Harness and Hygiene, Phase 5 Cost Results, Parallel Integration Suite, Per-worker Database Schemas

### Community 63 - "Bugzilla 5.2 Parameter Inventory (Reference Only)"
Cohesion: 0.11
Nodes (19): Bugzilla 5.2 Parameter Inventory (Reference Only), Counts, Panel: Admin (`Bugzilla/Config/Admin.pm`, sortkey 200) — 4 parameters, Panel: Advanced (`Bugzilla/Config/Advanced.pm`, sortkey 1700) — 4 parameters, Panel: Attachment (`Bugzilla/Config/Attachment.pm`, sortkey 400) — 5 parameters, Panel: Auth (`Bugzilla/Config/Auth.pm`, sortkey 300) — 14 parameters, Panel: BugChange (`Bugzilla/Config/BugChange.pm`, sortkey 500) — 7 parameters, Panel: BugFields (`Bugzilla/Config/BugFields.pm`, sortkey 600) — 10 parameters (+11 more)

### Community 64 - "cadence.ts"
Cohesion: 0.27
Nodes (7): isDue(), isoDayOfWeek(), nextDueAfter(), slotOn(), WhineScheduleSpec, daily, load()

### Community 65 - "compilerOptions"
Cohesion: 0.20
Nodes (9): compilerOptions, esModuleInterop, forceConsistentCasingInFileNames, module, moduleResolution, noEmit, skipLibCheck, strict (+1 more)

### Community 66 - "bugGroupVisibilityHardening.test-int.ts"
Cohesion: 0.33
Nodes (3): login(), restrictedFixture(), setBugAccessFlags()

### Community 67 - "search/page.tsx"
Cohesion: 0.43
Nodes (4): BugRow, SearchPage(), CsvExportQuery, exportCsvHref()

### Community 68 - "Typezilla"
Cohesion: 0.22
Nodes (3): Bugzilla 5 Importer, Custom Fields, Typezilla

### Community 69 - "bz52.web"
Cohesion: 0.09
Nodes (22): context, dockerfile, build, environment, image, tmpfs, volumes, build (+14 more)

### Community 70 - "transport.ts"
Cohesion: 0.18
Nodes (17): createEnvTransport(), deliver(), flushMailQueue(), getTransport(), isOn(), MailTransport, queue, readParam() (+9 more)

### Community 71 - "2026-11-20 — M0 Wave 1"
Cohesion: 0.25
Nodes (7): 2026-11-20 — M0 Wave 1, M1 execution and first gate, M2 implementation and working gate, Next work, pv3 execution log, Reference environment, Verification

### Community 72 - "schemas/customFields.ts"
Cohesion: 0.13
Nodes (15): CUSTOM_FIELD_TYPES, CustomFieldInput, customFieldInputSchema, customFieldNameSchema, CustomFieldOptionInput, customFieldOptionInputSchema, CustomFieldType, customFieldTypeSchema (+7 more)

### Community 73 - "paramAuth.ts"
Cohesion: 0.09
Nodes (26): AuthProvider, fastify, FastifyInstance, getAuthProvider(), ldapEnvConfig(), parseRoleMap(), LDAP_PARAMS, RADIUS_PARAMS (+18 more)

### Community 74 - "Custom Field EAV Storage"
Cohesion: 0.29
Nodes (5): M3 Custom Fields, Runtime Zod Schema Builder, Custom Field EAV Storage, M3 Custom Fields Implementation Brief, M3 Outcome Notes

### Community 75 - "install.sh"
Cohesion: 0.52
Nodes (6): die(), info(), prompt(), install.sh script, success(), warn()

### Community 76 - "src/db.ts"
Cohesion: 0.07
Nodes (31): adapter, primary, prisma, clearSentMails(), getSentMails(), getPreferences(), setPreference(), createProduct() (+23 more)

### Community 77 - "allowBuilds"
Cohesion: 0.29
Nodes (6): allowBuilds, bcrypt, esbuild, prisma, @prisma/engines, packages

### Community 78 - "src/index.ts"
Cohesion: 0.15
Nodes (8): VERSION, createAttachmentSchema, addMemberSchema, createGroupSchema, COLUMNS, DEFAULT_COLUMNS, SORTABLE_COLUMNS, base

### Community 79 - "permissionRepository.ts"
Cohesion: 0.09
Nodes (27): CORE_GROUPS, ensureCoreGroups(), runSeed(), errorEnvelope(), HttpError, registerErrorEnvelope(), showsDebug(), toStatus() (+19 more)

### Community 80 - "search/report.ts"
Cohesion: 0.29
Nodes (7): FieldDef, GROUP_BY_FIELDS, GROUPABLE_CUSTOM_TYPES, groupRows(), ReportGroup, validateGroupBy(), defs

### Community 81 - "Typezilla Status"
Cohesion: 0.17
Nodes (11): M1 Parity Fields and Audit Completeness, M2 Bugzilla 5 Importer, M4 Reports and Whining, M5 Voting, Post-v1 Implementation Plan, M4 Outcome Notes, M4 Reports and Whining Brief, M5 Review Follow-ups (+3 more)

### Community 83 - "M1–M8 task index (from `docs/plans/pv3-019-parallel-plan.md`)"
Cohesion: 0.20
Nodes (10): M0 — Specification and harnesses (tasks 1–7), M1–M8 task index (from `docs/plans/pv3-019-parallel-plan.md`), M1 — Security and data model (tasks 8–21), M2 — Admin configuration (tasks 22–44), M3 — Bug features (tasks 45–63), M4 — Search, lists and reports (tasks 64–82), M5 — Mail (tasks 83–94), M6 — API contracts (tasks 95–107) (+2 more)

### Community 84 - "shadowDb.ts"
Cohesion: 0.14
Nodes (15): getDatabaseUrl(), registerInfraEffects(), INFRA_PARAMS, InfraParams, loadInfraParams(), perRequest, readInfraParams(), clients (+7 more)

### Community 85 - "M3 — Bug features"
Cohesion: 0.29
Nodes (7): M3 — Bug features, Wave 13 (depends on 44), Wave 14 (depends on 45–52), Wave 15 (depends on 53), Wave 16 (depends on 56–59), Wave 17 (depends on 60), Wave 18 (depends on 54–62)

### Community 87 - "mail.ts"
Cohesion: 0.25
Nodes (5): BuildWhineMailInput, MAIL_ROW_CAP, WhineRow, base, load()

### Community 88 - "M0-M1 Implementation Plan"
Cohesion: 0.29
Nodes (5): M0-M1 Implementation Brief, mysql-memory-server Integration Testing, BugActivity Audit Rows, M0-M1 Implementation Plan, truncateAll Per-test Reset

### Community 89 - "scripts"
Cohesion: 0.40
Nodes (5): scripts, dev, import, seed, test:integration

### Community 90 - "server/tsconfig.json"
Cohesion: 0.50
Nodes (3): extends, include, ../../tsconfig.base.json

### Community 91 - "t"
Cohesion: 0.12
Nodes (22): Named, CustomFieldInputs(), Activity, BugPage(), Comment, Flag, ProductWithMilestones, inFlightPolicy (+14 more)

### Community 92 - "shared/tsconfig.json"
Cohesion: 0.50
Nodes (3): extends, include, ../../tsconfig.base.json

### Community 93 - "schemas/auth.ts"
Cohesion: 0.17
Nodes (13): activateSchema, createApiKeySchema, emailChangeSchema, forgotPasswordSchema, LoginInput, loginSchema, passwordPolicy(), RegisterInput (+5 more)

### Community 94 - "FlagType"
Cohesion: 0.38
Nodes (7): FlagType, Product, Bug, Fragment summary, Owning-task mapping (plan `docs/plans/pv3-019-parallel-plan.md`), Summary, Transport surface notes

### Community 95 - "M6 — API contracts"
Cohesion: 0.29
Nodes (7): M6 — API contracts, Wave 28 (depends on 94; extends task 2), Wave 29 (depends on 95–99), Wave 30 (depends on 100), Wave 31 (depends on 102, 103), Wave 32 (depends on 104, 105), Wave 33 (depends on 101, 106)

### Community 96 - "nav/registry.ts"
Cohesion: 0.36
Nodes (6): navItems, loadNavItems(), NavItemModule, navItemsFor(), NavAudience, NavItem

### Community 97 - "releaseCheck.ts"
Cohesion: 0.29
Nodes (9): CacheConfig, cacheGet(), cacheKey(), cacheSet(), exchange(), pickServer(), fetchText(), lastAttempt (+1 more)

### Community 102 - "systemParameterRepository.ts"
Cohesion: 0.10
Nodes (34): applyRegistrationPolicy(), Complexity, COMPLEXITY_RULES, configuredComplexity(), loginPasswordNeedsChange(), parseRegexpParam(), headerName(), headerValue() (+26 more)

### Community 103 - "csv.properties.test.ts"
Cohesion: 0.23
Nodes (6): bugsToCSV(), cell(), RFC-4180, cell, RFC-4180, RFC-4180

### Community 104 - "Typezilla Parallel Plan — Full Bugzilla 5.2 Parity (pv3)"
Cohesion: 0.11
Nodes (18): M0 — Specification and harnesses, M4 — Search, lists and reports, M7 — Importer and XML completeness, M8 — Final checks, Risks and mitigations, Rules for every subagent prompt, Scope and acceptance criteria, Typezilla Parallel Plan — Full Bugzilla 5.2 Parity (pv3) (+10 more)

### Community 105 - "flags.ts"
Cohesion: 0.22
Nodes (12): FlagRow, FlagTargetRow, FlagTypeRow, mapFlag(), mapFlagType(), FlagsInput, FlagTargetsInput, writeFlags() (+4 more)

### Community 106 - "M7 Notifications Brief"
Cohesion: 0.50
Nodes (3): Bugmail Composer, Email Preferences, M7 Notifications Brief

### Community 107 - "customFieldRoutes.test-int.ts"
Cohesion: 0.40
Nodes (4): authed(), mk(), mkSelect(), useValue()

### Community 108 - "migration30-whine-claim.test-int.ts"
Cohesion: 0.40
Nodes (5): dirs(), migrateAll(), MIGRATIONS_DIR, SCHEMA_FILE, SCRATCH_DB

### Community 109 - "M9 Implementation Brief — Web UI"
Cohesion: 0.22
Nodes (8): Conventions, Environment variables for apps/web, M9 Implementation Brief — Web UI, New packages in apps/web, Next.js app setup in `apps/web/`, Playwright e2e tests (`apps/web/e2e/`), Playwright setup notes, Scope

### Community 110 - "loginAs"
Cohesion: 0.04
Nodes (55): loginAs(), TestUser, authorOwnsAttachment(), editorAuthoredAttachmentOnOthersBug(), insertAttachment(), spies, base32Decode(), codeFor() (+47 more)

### Community 111 - "api.ts"
Cohesion: 0.14
Nodes (14): GET(), GET(), ImpersonationBanner(), metadata, RootLayout(), ProfilePage(), GET(), API_URL (+6 more)

### Community 112 - "customFieldsParity.test-int.ts"
Cohesion: 0.38
Nodes (4): adminPost(), authed(), LARGE, mkController()

### Community 113 - "buildCustomFieldsSchema.test.ts"
Cohesion: 0.20
Nodes (10): buildCustomFieldsSchema(), isClear(), all, create(), due, flag, tags, team (+2 more)

### Community 114 - "resolveLocale.test.ts"
Cohesion: 0.33
Nodes (3): fromAcceptLanguage(), resolveLocale(), SUPPORTED_LOCALES

### Community 115 - "M1 — Security and data model"
Cohesion: 0.33
Nodes (6): M1 — Security and data model, Wave 2 (depends on 3, 5, 7), Wave 3 (depends on 8–13), Wave 4 (depends on 14, 15), Wave 5 (depends on 17), Wave 6 (depends on 16–20)

### Community 116 - "flagTypeAdmin.test-int.ts"
Cohesion: 0.28
Nodes (5): createVersion(), anyVersion(), authed(), makeGroupedType(), makeType()

### Community 117 - "fieldValues.ts"
Cohesion: 0.38
Nodes (5): EDITABLE_FIELD_NAMES, EditableFieldName, editableFieldNameSchema, FieldValueInput, fieldValueInputSchema

### Community 118 - "radiusClient.ts"
Cohesion: 0.15
Nodes (19): INVALID_CREDENTIALS, isLocalAccount(), signInDirectoryAccount(), authenticateRadius(), loginInput, RadiusConfig, attribute(), hidePassword() (+11 more)

### Community 119 - "API contract harness (Bugzilla 5.2 parity)"
Cohesion: 0.33
Nodes (5): API contract harness (Bugzilla 5.2 parity), Fixtures, Layout, Recording fixtures from the live 5.2 reference, Running the replay (offline, deterministic)

### Community 120 - "M5 — Mail"
Cohesion: 0.33
Nodes (6): M5 — Mail, Wave 23 (depends on 82), Wave 24 (depends on 83–87), Wave 25 (depends on 88), Wave 26 (depends on 89), Wave 27 (depends on 90–93)

### Community 121 - "dataDriven.ts"
Cohesion: 0.07
Nodes (27): Corrections made during orchestrator verification, Delegation outcomes, DEFAULT_WORKFLOW, ParsedWorkflowDefinition, statusDefSchema, transitionDefSchema, transitionMatrix(), validateWorkflowDefinition() (+19 more)

### Community 122 - "exports"
Cohesion: 0.20
Nodes (10): exports, ./i18n, ./import/xml, ./params, ./permissions, ./permissions/bugVisibility, ./search, ./votes (+2 more)

### Community 123 - "helpers/db.ts"
Cohesion: 0.07
Nodes (41): FIXTURE_DIR, fixtureDbName(), loadBugzillaFixture(), bootWorkerDb(), defaultDeps, MySQLDB, schemaNameForWorker(), schemaNameFromUrl() (+33 more)

### Community 124 - "ref_node_fs"
Cohesion: 0.05
Nodes (33): FeatureRouteModule, featureRoutes(), loadFeatureRouteModules(), dirs(), migrateAll(), migrateThrough(), MIGRATIONS_DIR, SCRATCH_DB (+25 more)

### Community 125 - "migration31-auth-provider.test-int.ts"
Cohesion: 0.40
Nodes (5): dirs(), migrateAll(), MIGRATIONS_DIR, SCHEMA_FILE, SCRATCH_DB

### Community 126 - "schemas/flag.ts"
Cohesion: 0.43
Nodes (5): CreateFlagTypeInput, createFlagTypeSchema, FlagStatus, flagStatusSchema, setFlagSchema

### Community 127 - "params/registry.ts"
Cohesion: 0.11
Nodes (17): planParameters(), writeParameters(), invalidateParameterCache(), loadParamsTransform(), loadParamsWriter(), PARAM_NAMES, PARAM_PANELS, PARAM_REGISTRY (+9 more)

### Community 128 - "pagination.ts"
Cohesion: 0.40
Nodes (4): MAX_PAGE_SIZE, paginated(), Pagination, paginationSchema

### Community 129 - "quicksearch.ts"
Cohesion: 0.38
Nodes (5): ChartField, FIELDS, isField(), parseQuickSearch(), SearchClause

### Community 130 - "Bugzilla 5.2 Parity Matrix — Index"
Cohesion: 0.40
Nodes (5): Assessment progress, Bugzilla 5.2 Parity Matrix — Index, Owning milestone/task explanation, Scope definitions, Status of this index

### Community 131 - "NOTIFICATION_EVENTS"
Cohesion: 0.50
Nodes (3): NOTIFICATION_EVENTS, NotificationEvent, notificationEventSchema

### Community 132 - "run.ts"
Cohesion: 0.10
Nodes (33): PreflightError, DRY_RUN_TABLES, ImportStageError, runImport(), AttachmentRow, mapFlagTarget(), mapGroupInheritance(), NamedQueryRow (+25 more)

### Community 133 - "server.ts"
Cohesion: 0.18
Nodes (7): SEED_PASSWORD, StartOptions, startServer(), startMysqlOnce(), Running, API_PORT, globalSetup()

### Community 134 - "booleanChart.properties.test.ts"
Cohesion: 0.40
Nodes (4): chart, condition, field, operator

### Community 135 - "enabled.test.ts"
Cohesion: 0.50
Nodes (3): ENV_KEYS, load(), saved

### Community 137 - "Typezilla Parallel Plan — Full Bugzilla Parity (pv2)"
Cohesion: 0.50
Nodes (3): Context for the executing session, Execution notes for the orchestrating session, Typezilla Parallel Plan — Full Bugzilla Parity (pv2)

### Community 138 - "Importer fidelity harness (M0 task 3)"
Cohesion: 0.40
Nodes (4): Current state: MINIMAL DEV FIXTURE (intentionally red), Importer fidelity harness (M0 task 3), Regenerating the reference dump, Running

### Community 139 - "report.test-int.ts"
Cohesion: 0.08
Nodes (10): authed(), cleanupProductIds, authed(), cleanupProductIds, authed(), marker(), setup(), setVotes() (+2 more)

### Community 140 - "fidelity.test-int.ts"
Cohesion: 0.29
Nodes (4): SQL_PATH, statusMappings, targetRows(), targetTables()

### Community 141 - "bugzilla-5.2-matrix.md"
Cohesion: 0.22
Nodes (4): Bugzilla 5.2 Reference Inventory — CGI Scripts, email_in.pl, and User Settings, Root CGI scripts and email_in.pl, Row counts, User setting definitions

### Community 144 - "migration29-user-locale.test-int.ts"
Cohesion: 0.40
Nodes (5): dirs(), migrateAll(), MIGRATIONS_DIR, SCHEMA_FILE, SCRATCH_DB

### Community 146 - "adminUsers.test.ts"
Cohesion: 0.25
Nodes (6): ADMIN, adminSession, db, inject(), plebSession, USER

### Community 147 - "cli.ts"
Cohesion: 0.04
Nodes (43): CliDeps, defaultSource(), errorText(), issueLines(), Out, printReport(), runCli(), Source (+35 more)

### Community 149 - "coreAuth.test-int.ts"
Cohesion: 0.33
Nodes (5): makeAdmin(), makeBug(), multipart(), PARAMS, upload()

### Community 150 - "createTaxonomy"
Cohesion: 0.07
Nodes (40): createComponent(), createTaxonomy(), insertBug(), makeBugs(), setup(), file(), makeBug(), setup() (+32 more)

### Community 152 - "M2 — Admin configuration"
Cohesion: 0.29
Nodes (7): M2 — Admin configuration, Wave 10 (depends on 33–39), Wave 11 (depends on 40, 41), Wave 12 (depends on 42, 43), Wave 7 (depends on 21; uses task 6), Wave 8 (depends on 22–29), Wave 9 (depends on 30–32)

### Community 153 - "migration20-parity-fields.test-int.ts"
Cohesion: 0.40
Nodes (4): migrationDirs(), MIGRATIONS_DIR, SCRATCH_DB, seedAtMigration19()

### Community 156 - "web/src/i18n/index.ts"
Cohesion: 0.70
Nodes (3): FeatureCatalog, loadFeatureCatalogs(), mergeFeatureCatalogs()

### Community 159 - "ref_vitest"
Cohesion: 0.04
Nodes (47): buildApp(), firstHeader(), loggerConfig(), normalize(), resolveClientIp(), FIXTURES_DIR, SeedContext, SEEDS (+39 more)

### Community 163 - "requireAuth"
Cohesion: 0.06
Nodes (48): ActorContext, runWithActor(), storage, fastify, FastifyRequest, requireAuth(), resolveUser(), resolveApiKeyUser() (+40 more)

## Knowledge Gaps
- **52 isolated node(s):** `RFC-4180`, `RFC-4180`, `RFC-4180`, `RFC-6238`, `RFC-6238` (+47 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 1214 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **13 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `prisma` connect `src/db.ts` to `customFieldRepository.ts`, `importWriters.ts`, `run.ts`, `server.ts`, `ConflictError`, `bugExportRepository.ts`, `compat.ts`, `ldapClient.ts`, `rest.ts`, `fidelity.test-int.ts`, `createUser`, `report.test-int.ts`, `ldap.ts`, `bugGroupsDerivedRead.test-int.ts`, `repairs.ts`, `cli.ts`, `mfaRepository.ts`, `coreAuth.test-int.ts`, `createTaxonomy`, `mfaPolicy.test-int.ts`, `migration20-parity-fields.test-int.ts`, `importRun.ts`, `services.test-int.ts`, `ref_vitest`, `watchUserRepository.ts`, `mail.locale.test.ts`, `requireAuth`, `bugRepository.ts`, `scheduler.ts`, `authRepository.ts`, `NotFoundError`, `bugmail.ts`, `restRoutes`, `recoveryCounter.test-int.ts`, `flagRepository.ts`, `accountRecovery.test-int.ts`, `bugGroupVisibilityHardening.test-int.ts`, `paramAuth.ts`, `permissionRepository.ts`, `shadowDb.ts`, `systemParameterRepository.ts`, `customFieldRoutes.test-int.ts`, `loginAs`, `customFieldsParity.test-int.ts`, `flagTypeAdmin.test-int.ts`, `radiusClient.ts`?**
  _High betweenness centrality (0.075) - this node is a cross-community bridge._
- **Are the 10 inferred relationships involving `insertBug()` (e.g. with `makeBug()` and `makeBug()`) actually correct?**
  _`insertBug()` has 10 INFERRED edges - model-reasoned connections that need verification._
- **What connects `RFC-4180`, `RFC-4180`, `RFC-4180` to the rest of the system?**
  _52 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `customFieldRepository.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.06758832565284179 - nodes in this community are weakly interconnected._
- **Why does `zod` connect `requireAuth` to `customFieldRepository.ts`, `pagination.ts`, `NOTIFICATION_EVENTS`, `ConflictError`, `ref_zod`, `bugExportRepository.ts`, `rest.ts`, `ldap.ts`, `mfaRepository.ts`, `shared/package.json`, `xml.ts`, `schemas/bug.ts`, `booleanChart.ts`, `authRepository.ts`, `t.ts`, `NotFoundError`, `restRoutes`, `flagRepository.ts`, `schemas/customFields.ts`, `src/index.ts`, `permissionRepository.ts`, `schemas/auth.ts`, `systemParameterRepository.ts`, `fieldValues.ts`, `radiusClient.ts`, `dataDriven.ts`, `schemas/flag.ts`?**
  _High betweenness centrality (0.029) - this node is a cross-community bridge._
- **Should `web/package.json` be split into smaller, more focused modules?**
  _Cohesion score 0.09846153846153846 - nodes in this community are weakly interconnected._
- **Why does `NotFoundError` connect `NotFoundError` to `customFieldRepository.ts`, `compat.ts`, `ConflictError`, `bugExportRepository.ts`, `rest.ts`, `createUser`, `bugGroupsDerivedRead.test-int.ts`, `mfaRepository.ts`, `createTaxonomy`, `watchUserRepository.ts`, `requireAuth`, `bugRepository.ts`, `authRepository.ts`, `restRoutes`, `flagRepository.ts`, `src/db.ts`, `permissionRepository.ts`, `systemParameterRepository.ts`, `flagTypeAdmin.test-int.ts`?**
  _High betweenness centrality (0.022) - this node is a cross-community bridge._