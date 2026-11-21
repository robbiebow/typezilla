# Graph Report - typezilla  (2026-11-21)

## Corpus Check
- 588 files · ~375,283 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 12 file(s) not represented in the graph (top: (none) 6, .example 2, .toml 1)

## Summary
- 3318 nodes · 9639 edges · 152 communities (136 shown, 16 thin omitted)
- Extraction: 97% EXTRACTED · 3% INFERRED · 0% AMBIGUOUS · INFERRED: 255 edges (avg confidence: 0.9)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `102db976`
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
- createTaxonomy
- ReportBuilder
- bugs.ts
- actions.ts
- e2e/helpers.ts
- repairs.ts
- bugGroupVisibilityHardening.test-int.ts
- mfaRepository.ts
- MysqlSourceReader
- workflow.ts
- siteParams.ts
- ldap.ts
- bugmail.test.ts
- shared/package.json
- importRun.ts
- writers/customFields.ts
- services.test-int.ts
- xml.ts
- booleanChartCustomFields.test.ts
- permissions/index.ts
- watchUserRepository.ts
- sendBugMail
- mail.locale.test.ts
- transform/groups.ts
- savedSearch.ts
- steps
- server/package.json
- bugRepository.ts
- scheduler.ts
- ldapClient.test.ts
- package.json
- writers/taxonomy.ts
- booleanChart.ts
- authRepository.ts
- dependencies
- errorEnvelope.ts
- runtimeContracts.test.ts
- NotFoundError
- resolveRecipients
- M6 Search and Bug Lists Brief
- Bugzilla 5.2 WebService Method Inventory (M0 task 1c)
- InMemoryImportMap
- M2 Importer Implementation Brief
- reportRepository.ts
- reports/page.tsx
- ref_node_path
- recoveryCounter.test-int.ts
- restRoutes
- products/[id]/page.tsx
- compilerOptions
- Typezilla Status
- Bugzilla 5.2 Parameter Inventory (Reference Only)
- cadence.ts
- compilerOptions
- m1Attachments.test.ts
- next
- Typezilla
- bz52.web
- transport.ts
- 2026-11-20 — M0 Wave 1
- schemas/customFields.ts
- paramAuth.ts
- Custom Field EAV Storage
- install.sh
- createTaxonomy
- allowBuilds
- src/index.ts
- src/db.ts
- search/report.ts
- Typezilla Status
- BugVote Model
- M1–M8 task index (from `docs/plans/pv3-019-parallel-plan.md`)
- shadowDb.ts
- fixtures.ts
- AGENTS.md
- mail.ts
- M0-M1 Implementation Plan
- scripts
- server/tsconfig.json
- t
- shared/tsconfig.json
- schemas/auth.ts
- FlagType
- mfaPersistence.test-int.ts
- nav/registry.ts
- customFieldsParity.test-int.ts
- Breaking Next.js Changes Warning
- Agent Model Pins
- Test Gate Commands
- coreAuth.test-int.ts
- csv.properties.test.ts
- Typezilla Parallel Plan — Full Bugzilla 5.2 Parity (pv3)
- flags.ts
- M7 Notifications Brief
- bugmailVisibility.test.ts
- importGuard.test.ts
- privateOnlyBugmail.test.ts
- mfaLockEnforcement.test-int.ts
- fieldValues.ts
- schemas/bug.ts
- buildCustomFieldsSchema.test.ts
- api.ts
- M9 Implementation Brief — Web UI
- bugParityUpdate.test-int.ts
- migration29-user-locale.test-int.ts
- radiusClient.ts
- API contract harness (Bugzilla 5.2 parity)
- migration30-whine-claim.test-int.ts
- dataDriven.ts
- xmlReader.ts
- ref_node_url
- ref_node_fs
- migration31-auth-provider.test-int.ts
- schemas/flag.ts
- params/registry.ts
- NOTIFICATION_EVENTS
- quicksearch.ts
- Bugzilla 5.2 Parity Matrix — Index
- M3 — Bug features
- run.ts
- server.ts
- booleanChart.properties.test.ts
- enabled.test.ts
- feature.ts
- The plan
- Importer fidelity harness (M0 task 3)
- voteSearch.test-int.ts
- fidelity.test-int.ts
- bugzilla-5.2-matrix.md
- noDefaultExport.ts
- noItems.ts
- M6 — API contracts
- whines.ts
- resolution.test.ts
- MysqlSourceReader
- ref_vitest
- compose.test.ts
- createUser
- systemParameterRepository.ts

## God Nodes (most connected - your core abstractions)
1. `prisma` - 171 edges
2. `createUser()` - 155 edges
3. `createTaxonomy()` - 143 edges
4. `insertBug()` - 122 edges
5. `NotFoundError` - 115 edges
6. `createGroupRow()` - 99 edges
7. `buildApp()` - 97 edges
8. `ValidationError` - 97 edges
9. `addToGroup()` - 84 edges
10. `restRoutes()` - 80 edges

## Surprising Connections (you probably didn't know these)
- `1. Auth (Bugzilla credential forms)` --references--> `resolveUser()`  [INFERRED]
  docs/plans/pv2-018-task23-compat.md → apps/server/src/middleware/auth.ts
- `7. Open questions for the orchestrator / Task 23` --references--> `sendBugMail()`  [INFERRED]
  docs/plans/pv2-018-extension-compat-recon.md → apps/server/src/notifications/bugmail.ts
- `2.5 Login — `/rest/login` does not exist` --references--> `createApiKey()`  [INFERRED]
  docs/plans/pv2-018-extension-compat-recon.md → apps/server/src/repositories/authRepository.ts
- `Corrections made during orchestrator verification` --references--> `BugStatus`  [INFERRED]
  docs/plans/pv3-019-execution.md → packages/shared/src/workflow/index.ts
- `M1 — Security and data model (tasks 8–21)` --references--> `canSeeBug()`  [INFERRED]
  docs/parity/bugzilla-5.2-matrix.md → packages/shared/src/permissions/bugVisibility.ts

## Import Cycles
- 2-file cycle: `packages/shared/src/permissions/bugVisibility.ts -> packages/shared/src/permissions/index.ts -> packages/shared/src/permissions/bugVisibility.ts`

## Hyperedges (group relationships)
- **Post-v1 milestone sequence M1-M5** — docs_plans_pv1_011_post_v1_brief_m1_parity_fields, docs_plans_pv1_011_post_v1_brief_m2_importer, docs_plans_pv1_011_post_v1_brief_m3_custom_fields, docs_plans_pv1_011_post_v1_brief_m4_reports_whining, docs_plans_pv1_011_post_v1_brief_m5_voting [EXTRACTED 1.00]
- **v1 rebuild milestone briefs implementing the rebuild plan** — docs_plans_v1_001_typezilla_rebuild_rebuild_plan, docs_plans_v1_002_m0_m1_brief_m0_m1_brief, docs_plans_v1_003_m2_brief_identity_sessions, docs_plans_v1_004_m3_brief_permission_engine_brief, docs_plans_v1_005_m4_brief_bug_lifecycle_brief, docs_plans_v1_006_m5_brief_attachments_flags_brief, docs_plans_v1_007_m6_brief_search_brief, docs_plans_v1_008_m7_brief_notifications_brief, docs_plans_v1_009_m8_brief_rest_hardening_brief [EXTRACTED 1.00]
- **Whining feature stack: scheduler, at-most-once sends, user-facing docs** — readme_whining, docs_plans_pv1_014_m4_brief_whine_scheduler, docs_plans_pv1_014_m4_brief_at_most_once_sends [INFERRED 0.85]

## Communities (152 total, 16 thin omitted)

### Community 0 - "customFieldRepository.ts"
Cohesion: 0.08
Nodes (41): ValidationError, addCustomFieldOption(), afterValue(), assertField(), assertProductsExist(), assertVisibilityControl(), beforeValue(), createCustomField() (+33 more)

### Community 1 - "web/package.json"
Cohesion: 0.10
Nodes (25): dependencies, next@^16.4.6, react@^19.3.1, react-dom@^19.3.1, @typezilla/shared@workspace:*, devDependencies, mysql2@^3.24.6, @playwright/test@^1.64.1 (+17 more)

### Community 2 - "importWriters.ts"
Cohesion: 0.11
Nodes (29): bugBatch(), Ctx, fetchFixtureBlob(), FIXTURE_BLOBS, importAttachments(), importBugs(), importTaxonomy(), importThroughBugs() (+21 more)

### Community 3 - "Typezilla Rebuild Plan"
Cohesion: 0.09
Nodes (18): Permission Engine Design, Typezilla Rebuild Plan, Monorepo Layout, Test Strategy, Bug Workflow State Machine, M2 Identity and Sessions Brief, Permission Property Invariants, M3 Permission Engine Brief (+10 more)

### Community 4 - "compat.ts"
Cohesion: 0.09
Nodes (48): logout(), body(), bugNames(), COMPAT_COLUMNS, compatRoutes(), parseIdOrAlias(), Query, queryInt() (+40 more)

### Community 5 - "ConflictError"
Cohesion: 0.08
Nodes (50): ConflictError, createClassification(), deleteClassification(), listClassifications(), updateClassification(), assertComponent(), assertProduct(), componentInclude (+42 more)

### Community 6 - "ref_zod"
Cohesion: 0.43
Nodes (5): createProductSchema, GROUP_CONTROLS, groupControlSchema, productGroupControlSchema, votePolicySchema

### Community 7 - "bugExportRepository.ts"
Cohesion: 0.18
Nodes (16): ActivityRow, AttachmentRow, CommentRow, findBug(), isInsider(), loadBugExport(), exportParams, xmlExportRoutes() (+8 more)

### Community 8 - "ldapClient.ts"
Cohesion: 0.15
Nodes (19): bind(), boundConnections, cacheKey(), Connection, encodeLength(), enumerated(), integer(), ldapMessage() (+11 more)

### Community 9 - "firstParam"
Cohesion: 0.17
Nodes (30): ActivatePage(), Classification, ClassificationsPage(), CustomFieldsPage(), Named, FlagTypesPage(), Keyword, KeywordsPage() (+22 more)

### Community 10 - "mysql"
Cohesion: 0.05
Nodes (37): context, dockerfile, mailpit, mysql, DATABASE_URL, HOST, MYSQL_DATABASE, MYSQL_PASSWORD (+29 more)

### Community 11 - "rest.ts"
Cohesion: 0.05
Nodes (48): BugListQuery, ListBugsOptions, createSavedSearch(), deleteSavedSearch(), getSavedSearch(), listSavedSearches(), runSavedSearch(), assertKnownRecipients() (+40 more)

### Community 12 - "createTaxonomy"
Cohesion: 0.06
Nodes (55): createAttachment(), getAttachment(), listAttachments(), setSystemParameter(), addToGroup(), createGroupRow(), setControl(), Taxonomy (+47 more)

### Community 13 - "ReportBuilder"
Cohesion: 0.07
Nodes (21): EntityCounts, ImportReport, ImportWarning, ReportBuilder, loadParamsTransform(), loadParamsWriter(), loadValuesTransform(), loadValuesWriter() (+13 more)

### Community 14 - "bugs.ts"
Cohesion: 0.08
Nodes (27): ACTIVITY_FIELD_NAMES, ActivityLookups, ActivityRow, EMAIL_FIELDS, mapActivity(), BugRow, attachIdFromExtraData(), CommentRow (+19 more)

### Community 15 - "actions.ts"
Cohesion: 0.12
Nodes (58): Activity, BugPage(), Comment, Flag, ProductWithMilestones, addCcAction(), addCommentAction(), addDependencyAction() (+50 more)

### Community 16 - "e2e/helpers.ts"
Cohesion: 0.24
Nodes (7): getActivationToken(), ADMIN, API, loginAs(), PASSWORD, USER, @playwright/test

### Community 17 - "repairs.ts"
Cohesion: 0.18
Nodes (17): ascending(), bugIdsWhere(), runSanityChecks(), SanityProblem, BUG_CHILD_TABLES, deleteOrphanedRows(), everconfirmedMismatchWhere(), findMissingGroupControls() (+9 more)

### Community 18 - "bugGroupVisibilityHardening.test-int.ts"
Cohesion: 0.33
Nodes (3): login(), restrictedFixture(), setBugAccessFlags()

### Community 19 - "mfaRepository.ts"
Cohesion: 0.12
Nodes (35): base32Decode(), base32Encode(), generateTotpSecret(), otpauthUrl(), totpAt(), RFC-6238, verifyTotp(), verifyTotpStep() (+27 more)

### Community 20 - "MysqlSourceReader"
Cohesion: 0.25
Nodes (4): isCfName(), MysqlSourceReader, q(), SchemaInfo

### Community 21 - "workflow.ts"
Cohesion: 0.08
Nodes (18): BugLookups, mapBug(), KNOWN_RESOLUTIONS, KNOWN_STATUSES, mapResolution(), mapStatus(), STATUS_MAP, Warn (+10 more)

### Community 22 - "siteParams.ts"
Cohesion: 0.25
Nodes (10): escapeHtml(), fastify, FastifyRequest, isAdmin(), maskEmails(), pathOf(), PUBLIC_PREFIXES, registerSiteParams() (+2 more)

### Community 23 - "ldap.ts"
Cohesion: 0.12
Nodes (19): filterAttributes(), LdapFilter, matchesFilter(), parseLdapFilter(), parseOne(), unescapeValue(), values(), attribute() (+11 more)

### Community 25 - "shared/package.json"
Cohesion: 0.10
Nodes (22): dependencies, zod@^4.6.7, devDependencies, fast-check@^4.10.2, @types/node@^26.6.6, typescript@^5.9.3, exports, ./i18n (+14 more)

### Community 26 - "importRun.ts"
Cohesion: 0.06
Nodes (33): failingSource(), fakeSource(), FakeSourceOptions, fullColumns(), Row, SchemaColumn, fixtureSql(), FROZEN (+25 more)

### Community 27 - "writers/customFields.ts"
Cohesion: 0.08
Nodes (27): existing(), ids(), runPreflight(), SourceReader, CustomFieldType, inferType(), isBoolean(), isDate() (+19 more)

### Community 28 - "services.test-int.ts"
Cohesion: 0.12
Nodes (5): resolveWorkerId(), ENV_VARS, PARAMS, radiusAccept(), startRadiusServer()

### Community 29 - "xml.ts"
Cohesion: 0.09
Nodes (35): ATTACHMENT_CONTAINERS, ATTACHMENT_SCALARS, AttachmentRow, BUG_CONTAINERS, BUG_SCALARS, BugRow, buildTree(), CcRow (+27 more)

### Community 30 - "booleanChartCustomFields.test.ts"
Cohesion: 0.19
Nodes (10): booleanChartSchema, compileChart(), OPERATORS, one(), single(), one(), single(), cf() (+2 more)

### Community 31 - "permissions/index.ts"
Cohesion: 0.07
Nodes (30): M1 — Security and data model, Wave 2 (depends on 3, 5, 7), Wave 3 (depends on 8–13), Wave 4 (depends on 14, 15), Wave 5 (depends on 17), Wave 6 (depends on 16–20), BugVisibilityContext, canSeeBug() (+22 more)

### Community 32 - "watchUserRepository.ts"
Cohesion: 0.46
Nodes (5): WatchError, addWatch(), getWatchers(), getWatching(), removeWatch()

### Community 33 - "sendBugMail"
Cohesion: 0.12
Nodes (15): toStatus(), 1.2 `/rest/*` in `apps/server/src/routes/products.ts`, 1.3 Non-`/rest` in `apps/server/src/routes/auth.ts`, 1. Current HTTP surface (authoritative line numbers), 2.1 Error envelope — incompatible code space, 2.2 List envelope — `{data,total,limit,offset}` vs `{bugs:[...]}`, 2.3 Field naming — camelCase vs Bugzilla snake_case, 2.5 Login — `/rest/login` does not exist (+7 more)

### Community 34 - "mail.locale.test.ts"
Cohesion: 0.10
Nodes (17): bugAfterUpdate, BugAfterUpdateContext, bugBeforeUpdate, BugBeforeUpdateContext, HookHandler, hooks, HookUnregister, HookVetoError (+9 more)

### Community 35 - "transform/groups.ts"
Cohesion: 0.18
Nodes (14): CONTROL_VALUES, flattenGroups(), GroupGroupRow, GroupRow, mapControlValue(), mapGroup(), mapGroupName(), UserGroupRow (+6 more)

### Community 36 - "savedSearch.ts"
Cohesion: 0.17
Nodes (9): Condition, convertSavedSearch(), FIELDS, IGNORED, NamedQueryRow, SavedSearchesInput, writeSavedSearches(), expectedChart() (+1 more)

### Community 37 - "steps"
Cohesion: 0.15
Nodes (16): runs-on, steps, jobs, e2e, test, name, on, pull_request (+8 more)

### Community 38 - "server/package.json"
Cohesion: 0.13
Nodes (13): devDependencies, @apidevtools/swagger-parser@^13.1.0, @types/bcrypt@^6.0.0, @types/nodemailer@^8.0.2, typescript@^5.9.3, vitest@^5.0.5, typescript, vitest (+5 more)

### Community 39 - "bugRepository.ts"
Cohesion: 0.06
Nodes (45): InvalidReferenceError, WorkflowError, runBugAfterUpdateHooks(), assertChangeParams(), assertMilestoneInProduct(), assertOk(), assertReferencesExist(), BugPatch (+37 more)

### Community 40 - "scheduler.ts"
Cohesion: 0.17
Nodes (20): getPreferencesForUsers(), buildWhineMail(), claimTick(), MAIL_COLUMNS, nagStaleAssignees(), periodSlot(), releaseTick(), runDueWhines() (+12 more)

### Community 41 - "ldapClient.test.ts"
Cohesion: 0.33
Nodes (12): encodeLength(), enumerated(), ldapMessage(), ldapResult(), octetString(), parseChildren(), parseTlv(), SearchEvent (+4 more)

### Community 42 - "package.json"
Cohesion: 0.12
Nodes (17): devDependencies, typescript@^5.9.3, vitest@^5.0.5, typescript, vitest, name, packageManager, private (+9 more)

### Community 43 - "writers/taxonomy.ts"
Cohesion: 0.21
Nodes (10): diffVisibility(), GroupControlRow, mapGroupControl(), ClassificationRow, mapClassification(), Named, TaxonomyInput, writeGroupControls() (+2 more)

### Community 44 - "booleanChart.ts"
Cohesion: 0.18
Nodes (14): BooleanChartGroup, BugWhere, CHART_FIELDS, compileCondition(), compileCustomCondition(), Condition, conditionSchema, customEqualsLeaf() (+6 more)

### Community 45 - "authRepository.ts"
Cohesion: 0.08
Nodes (44): applyRegistrationPolicy(), Complexity, COMPLEXITY_RULES, configuredComplexity(), loginPasswordNeedsChange(), parseRegexpParam(), sessionCookieSettings(), headerName() (+36 more)

### Community 46 - "dependencies"
Cohesion: 0.08
Nodes (34): dependencies, bcrypt@^6.0.0, fastify@^5.12.7, @fastify/cookie@^11.1.3, @fastify/multipart@^10.1.5, @fastify/rate-limit@^11.2.1, @fastify/swagger@^9.9.2, @fastify/swagger-ui@^6.1.2 (+26 more)

### Community 47 - "errorEnvelope.ts"
Cohesion: 0.10
Nodes (24): applyCreateParams(), CustomFieldView, paramFlag(), paramInt(), paramText(), passesGroupParam(), insiderGroupName(), customGroupValue() (+16 more)

### Community 49 - "NotFoundError"
Cohesion: 0.10
Nodes (38): NotFoundError, deleteBug(), addMember(), createGroup(), grantMembership(), removeMember(), requireBless(), setBugGroups() (+30 more)

### Community 50 - "resolveRecipients"
Cohesion: 0.18
Nodes (8): runMailBeforeSendHooks(), BugChange, BugForRecipients, resolveRecipients(), Viewer, bug, base, base

### Community 51 - "M6 Search and Bug Lists Brief"
Cohesion: 0.15
Nodes (9): Whine Scheduler, Boolean Chart Query Builder, CSV Export Function, Quicksearch Parser, Saved Searches, M6 Search and Bug Lists Brief, CSV Export, Grouped-Count Reports (+1 more)

### Community 52 - "Bugzilla 5.2 WebService Method Inventory (M0 task 1c)"
Cohesion: 0.15
Nodes (13): Bugzilla 5.2 WebService Method Inventory (M0 task 1c), Bugzilla::WebService::Bug, Bugzilla::WebService::BugUserLastVisit, Bugzilla::WebService::Bugzilla, Bugzilla::WebService::Classification, Bugzilla::WebService::Component, Bugzilla::WebService::FlagType, Bugzilla::WebService::Group (+5 more)

### Community 54 - "M2 Importer Implementation Brief"
Cohesion: 0.18
Nodes (9): Bugzilla 5 Test Fixture, Golden Import Snapshot, ImportMap Id Mapping, Import Report, M2 Importer Implementation Brief, M2 Outcome Notes, Import Preflight Checks, Source Charset Modes (+1 more)

### Community 55 - "reportRepository.ts"
Cohesion: 0.12
Nodes (20): ActorContext, currentActor(), runWithActor(), storage, ActivityChange, activityValue(), recordActivity(), addCc() (+12 more)

### Community 56 - "reports/page.tsx"
Cohesion: 0.31
Nodes (6): GROUP_BY_FIELDS, Report, ReportGroup, ReportsPage(), SavedSearch, barWidth()

### Community 57 - "ref_node_path"
Cohesion: 0.09
Nodes (17): ContractCase, ContractFixture, loadFixtures(), normalizeVolatile(), typezillaPath(), VOLATILE, VOLATILE_KEYS, ADMIN (+9 more)

### Community 58 - "recoveryCounter.test-int.ts"
Cohesion: 0.24
Nodes (9): base32Decode(), codeFor(), enrollAndActivate(), passwordLoginForMfa(), post(), STEP, T0, totpAt() (+1 more)

### Community 59 - "restRoutes"
Cohesion: 0.06
Nodes (63): ForbiddenError, HttpError, showsDebug(), sendBugMail(), activityEntry(), assertAttachmentSize(), assertAttachmentVisible(), authorizeAttachmentEdit() (+55 more)

### Community 60 - "products/[id]/page.tsx"
Cohesion: 0.25
Nodes (9): ControlSelect(), GroupControl, GroupControlsPage(), Classification, Component, Named, Product, ProductEditPage() (+1 more)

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

### Community 66 - "m1Attachments.test.ts"
Cohesion: 0.14
Nodes (16): AttachmentRow, mapAttachment(), AttachmentInput, writeAttachment(), lookupMap(), MapDb, recordMap(), WriterContext (+8 more)

### Community 67 - "next"
Cohesion: 0.11
Nodes (13): config, BUG_SORTS, BugListPage(), BugRow, toInt(), BugRow, RunSavedSearchPage(), BugRow (+5 more)

### Community 68 - "Typezilla"
Cohesion: 0.22
Nodes (3): Bugzilla 5 Importer, Custom Fields, Typezilla

### Community 69 - "bz52.web"
Cohesion: 0.09
Nodes (22): context, dockerfile, build, environment, image, tmpfs, volumes, build (+14 more)

### Community 70 - "transport.ts"
Cohesion: 0.17
Nodes (18): nodemailer@^10.2.0, createEnvTransport(), deliver(), flushMailQueue(), getTransport(), isOn(), MailTransport, queue (+10 more)

### Community 71 - "2026-11-20 — M0 Wave 1"
Cohesion: 0.22
Nodes (8): 2026-11-20 — M0 Wave 1, Corrections made during orchestrator verification, M1 execution and first gate, M2 implementation and working gate, Next work, pv3 execution log, Reference environment, Verification

### Community 72 - "schemas/customFields.ts"
Cohesion: 0.13
Nodes (14): CUSTOM_FIELD_TYPES, CustomFieldInput, customFieldNameSchema, CustomFieldOptionInput, customFieldOptionInputSchema, CustomFieldType, customFieldTypeSchema, fieldValueSchema() (+6 more)

### Community 73 - "paramAuth.ts"
Cohesion: 0.11
Nodes (19): AuthProvider, fastify, FastifyInstance, getAuthProvider(), ldapEnvConfig(), parseRoleMap(), LDAP_PARAMS, RADIUS_PARAMS (+11 more)

### Community 74 - "Custom Field EAV Storage"
Cohesion: 0.29
Nodes (5): M3 Custom Fields, Runtime Zod Schema Builder, Custom Field EAV Storage, M3 Custom Fields Implementation Brief, M3 Outcome Notes

### Community 75 - "install.sh"
Cohesion: 0.52
Nodes (6): die(), info(), prompt(), install.sh script, success(), warn()

### Community 76 - "createTaxonomy"
Cohesion: 0.05
Nodes (47): createComponent(), createTaxonomy(), insertBug(), makeBugs(), setup(), makeBug(), twoBugs(), authHeaders() (+39 more)

### Community 77 - "allowBuilds"
Cohesion: 0.29
Nodes (6): allowBuilds, bcrypt, esbuild, prisma, @prisma/engines, packages

### Community 78 - "src/index.ts"
Cohesion: 0.06
Nodes (22): VERSION, createAttachmentSchema, EditCommentInput, ListCommentsQuery, listCommentsQuerySchema, addMemberSchema, createGroupSchema, MAX_PAGE_SIZE (+14 more)

### Community 79 - "src/db.ts"
Cohesion: 0.05
Nodes (44): adapter, CORE_GROUPS, ensureCoreGroups(), primary, prisma, runSeed(), clearSentMails(), getSentMails() (+36 more)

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
Cohesion: 0.11
Nodes (24): getDatabaseUrl(), registerInfraEffects(), CacheConfig, cacheGet(), cacheKey(), cacheSet(), exchange(), pickServer() (+16 more)

### Community 85 - "fixtures.ts"
Cohesion: 0.23
Nodes (6): createProduct(), createSessionFor(), authed(), mk(), mkSelect(), useValue()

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
Cohesion: 0.07
Nodes (27): CustomFieldInputs(), inFlightPolicy, productPolicy(), VoteControls(), BugForm(), Named, ProductOption, CustomFieldDef (+19 more)

### Community 92 - "shared/tsconfig.json"
Cohesion: 0.50
Nodes (3): extends, include, ../../tsconfig.base.json

### Community 93 - "schemas/auth.ts"
Cohesion: 0.17
Nodes (13): activateSchema, createApiKeySchema, emailChangeSchema, forgotPasswordSchema, LoginInput, loginSchema, passwordPolicy(), RegisterInput (+5 more)

### Community 94 - "FlagType"
Cohesion: 0.38
Nodes (7): FlagType, Product, Bug, Fragment summary, Owning-task mapping (plan `docs/plans/pv3-019-parallel-plan.md`), Summary, Transport surface notes

### Community 95 - "mfaPersistence.test-int.ts"
Cohesion: 0.24
Nodes (9): base32Decode(), codeFor(), enrollAndActivate(), passwordLoginForMfa(), post(), STEP, T0, totpAt() (+1 more)

### Community 96 - "nav/registry.ts"
Cohesion: 0.36
Nodes (6): navItems, loadNavItems(), NavItemModule, navItemsFor(), NavAudience, NavItem

### Community 97 - "customFieldsParity.test-int.ts"
Cohesion: 0.38
Nodes (4): adminPost(), authed(), LARGE, mkController()

### Community 102 - "coreAuth.test-int.ts"
Cohesion: 0.33
Nodes (5): makeAdmin(), makeBug(), multipart(), PARAMS, upload()

### Community 103 - "csv.properties.test.ts"
Cohesion: 0.23
Nodes (6): bugsToCSV(), cell(), RFC-4180, cell, RFC-4180, RFC-4180

### Community 104 - "Typezilla Parallel Plan — Full Bugzilla 5.2 Parity (pv3)"
Cohesion: 0.06
Nodes (31): M0 — Specification and harnesses, M2 — Admin configuration, M4 — Search, lists and reports, M5 — Mail, M7 — Importer and XML completeness, M8 — Final checks, Risks and mitigations, Rules for every subagent prompt (+23 more)

### Community 105 - "flags.ts"
Cohesion: 0.18
Nodes (14): FlagRow, FlagTargetRow, FlagTypeRow, mapFlag(), mapFlagType(), FlagsInput, FlagTargetsInput, writeFlags() (+6 more)

### Community 106 - "M7 Notifications Brief"
Cohesion: 0.50
Nodes (3): Bugmail Composer, Email Preferences, M7 Notifications Brief

### Community 108 - "importGuard.test.ts"
Cohesion: 0.33
Nodes (5): findForbiddenImports(), IMPORT_DIR, specifiers(), tsFiles(), WORKFLOW_VALIDATORS

### Community 110 - "mfaLockEnforcement.test-int.ts"
Cohesion: 0.05
Nodes (55): loginAs(), TestUser, authorOwnsAttachment(), editorAuthoredAttachmentOnOthersBug(), insertAttachment(), spies, base32Decode(), codeFor() (+47 more)

### Community 111 - "fieldValues.ts"
Cohesion: 0.38
Nodes (5): EDITABLE_FIELD_NAMES, EditableFieldName, editableFieldNameSchema, FieldValueInput, fieldValueInputSchema

### Community 112 - "schemas/bug.ts"
Cohesion: 0.40
Nodes (3): alias, CreateBugInput, isoDate

### Community 113 - "buildCustomFieldsSchema.test.ts"
Cohesion: 0.20
Nodes (10): buildCustomFieldsSchema(), isClear(), all, create(), due, flag, tags, team (+2 more)

### Community 114 - "api.ts"
Cohesion: 0.17
Nodes (14): GET(), GET(), ImpersonationBanner(), metadata, RootLayout(), ProfilePage(), GET(), API_URL (+6 more)

### Community 115 - "M9 Implementation Brief — Web UI"
Cohesion: 0.22
Nodes (8): Conventions, Environment variables for apps/web, M9 Implementation Brief — Web UI, New packages in apps/web, Next.js app setup in `apps/web/`, Playwright e2e tests (`apps/web/e2e/`), Playwright setup notes, Scope

### Community 117 - "migration29-user-locale.test-int.ts"
Cohesion: 0.40
Nodes (5): dirs(), migrateAll(), MIGRATIONS_DIR, SCHEMA_FILE, SCRATCH_DB

### Community 118 - "radiusClient.ts"
Cohesion: 0.14
Nodes (21): INVALID_CREDENTIALS, isLocalAccount(), signInDirectoryAccount(), authenticateRadius(), loginInput, RadiusConfig, attribute(), hidePassword() (+13 more)

### Community 119 - "API contract harness (Bugzilla 5.2 parity)"
Cohesion: 0.33
Nodes (5): API contract harness (Bugzilla 5.2 parity), Fixtures, Layout, Recording fixtures from the live 5.2 reference, Running the replay (offline, deterministic)

### Community 120 - "migration30-whine-claim.test-int.ts"
Cohesion: 0.40
Nodes (5): dirs(), migrateAll(), MIGRATIONS_DIR, SCHEMA_FILE, SCRATCH_DB

### Community 121 - "dataDriven.ts"
Cohesion: 0.09
Nodes (26): assertNoStrandedBugs(), getWorkflowDefinition(), pairKey(), saveWorkflowDefinition(), WorkflowDb, Delegation outcomes, DEFAULT_WORKFLOW, ParsedWorkflowDefinition (+18 more)

### Community 122 - "xmlReader.ts"
Cohesion: 0.18
Nodes (6): defaultSource(), SourceRow, XmlSourceReader, DEFAULT_KEYWORD_IDS, DependencyRow, ParsedBug

### Community 123 - "ref_node_url"
Cohesion: 0.06
Nodes (49): mysql-memory-server@^1.17.0, FIXTURE_DIR, fixtureDbName(), loadBugzillaFixture(), bootStandalone(), bootWorkerDb(), defaultDeps, MySQLDB (+41 more)

### Community 124 - "ref_node_fs"
Cohesion: 0.09
Nodes (21): FeatureRouteModule, featureRoutes(), loadFeatureRouteModules(), dirs(), migrateAll(), MIGRATIONS_DIR, SCRATCH_DB, fixtureDir (+13 more)

### Community 125 - "migration31-auth-provider.test-int.ts"
Cohesion: 0.40
Nodes (5): dirs(), migrateAll(), MIGRATIONS_DIR, SCHEMA_FILE, SCRATCH_DB

### Community 126 - "schemas/flag.ts"
Cohesion: 0.43
Nodes (5): CreateFlagTypeInput, createFlagTypeSchema, FlagStatus, flagStatusSchema, setFlagSchema

### Community 127 - "params/registry.ts"
Cohesion: 0.20
Nodes (8): PARAM_PANELS, PARAMS, ParamSpec, ParamType, ValidatedParam, EXPECTED, EXPECTED_PANELS, load()

### Community 128 - "NOTIFICATION_EVENTS"
Cohesion: 0.50
Nodes (3): NOTIFICATION_EVENTS, NotificationEvent, notificationEventSchema

### Community 129 - "quicksearch.ts"
Cohesion: 0.38
Nodes (5): ChartField, FIELDS, isField(), parseQuickSearch(), SearchClause

### Community 130 - "Bugzilla 5.2 Parity Matrix — Index"
Cohesion: 0.40
Nodes (5): Assessment progress, Bugzilla 5.2 Parity Matrix — Index, Owning milestone/task explanation, Scope definitions, Status of this index

### Community 131 - "M3 — Bug features"
Cohesion: 0.29
Nodes (7): M3 — Bug features, Wave 13 (depends on 44), Wave 14 (depends on 45–52), Wave 15 (depends on 53), Wave 16 (depends on 56–59), Wave 17 (depends on 60), Wave 18 (depends on 54–62)

### Community 132 - "run.ts"
Cohesion: 0.09
Nodes (35): CliDeps, errorText(), issueLines(), Out, printReport(), runCli(), Source, ImportOptions (+27 more)

### Community 133 - "server.ts"
Cohesion: 0.18
Nodes (7): SEED_PASSWORD, StartOptions, startServer(), startMysqlOnce(), Running, API_PORT, globalSetup()

### Community 134 - "booleanChart.properties.test.ts"
Cohesion: 0.40
Nodes (4): chart, condition, field, operator

### Community 135 - "enabled.test.ts"
Cohesion: 0.50
Nodes (3): ENV_KEYS, load(), saved

### Community 137 - "The plan"
Cohesion: 0.18
Nodes (10): Context for the executing session, Execution notes for the orchestrating session, The plan, Typezilla Parallel Plan — Full Bugzilla Parity (pv2), Wave 1 (parallel — all red tests + recon; no two tasks touch the same file), Wave 2 (depends on 1 — green for wave-1 behaviors; builders need their red tests to exist), Wave 3 (depends on 2), Wave 4 (depends on 3) (+2 more)

### Community 138 - "Importer fidelity harness (M0 task 3)"
Cohesion: 0.40
Nodes (4): Current state: MINIMAL DEV FIXTURE (intentionally red), Importer fidelity harness (M0 task 3), Regenerating the reference dump, Running

### Community 139 - "voteSearch.test-int.ts"
Cohesion: 0.36
Nodes (5): authed(), marker(), setup(), setVotes(), votesSum()

### Community 140 - "fidelity.test-int.ts"
Cohesion: 0.29
Nodes (4): SQL_PATH, statusMappings, targetRows(), targetTables()

### Community 141 - "bugzilla-5.2-matrix.md"
Cohesion: 0.22
Nodes (4): Bugzilla 5.2 Reference Inventory — CGI Scripts, email_in.pl, and User Settings, Root CGI scripts and email_in.pl, Row counts, User setting definitions

### Community 144 - "M6 — API contracts"
Cohesion: 0.29
Nodes (7): M6 — API contracts, Wave 28 (depends on 94; extends task 2), Wave 29 (depends on 95–99), Wave 30 (depends on 100), Wave 31 (depends on 102, 103), Wave 32 (depends on 104, 105), Wave 33 (depends on 101, 106)

### Community 146 - "resolution.test.ts"
Cohesion: 0.40
Nodes (3): Resolution, NEEDS, OPEN

### Community 147 - "MysqlSourceReader"
Cohesion: 0.15
Nodes (14): SourceCharset, EXPECTED_CHARSET, PreflightResult, COLUMN_ALTERNATES, OPTIONAL_FIELDDEFS_COLUMNS, OPTIONAL_SOURCE_COLUMNS, OPTIONAL_SOURCE_TABLES, SELECT_ALTERNATES (+6 more)

### Community 148 - "ref_vitest"
Cohesion: 0.05
Nodes (41): buildApp(), firstHeader(), loggerConfig(), normalize(), resolveClientIp(), errorEnvelope(), registerErrorEnvelope(), ENV_VARS (+33 more)

### Community 150 - "compose.test.ts"
Cohesion: 0.53
Nodes (4): compose(), install(), read(), readme()

### Community 159 - "createUser"
Cohesion: 0.04
Nodes (34): FIXTURES_DIR, SeedContext, SEEDS, seedUser(), createApiKeyFor(), createUser(), authed(), authHeaders() (+26 more)

### Community 163 - "systemParameterRepository.ts"
Cohesion: 0.07
Nodes (49): fastify, FastifyRequest, requireAuth(), resolveUser(), getDependencies(), addFlagExclusion(), addFlagInclusion(), addTarget() (+41 more)

## Knowledge Gaps
- **52 isolated node(s):** `RFC-4511`, `RFC-4515`, `RFC-4514`, `RFC-2865`, `RFC-4180` (+47 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 1191 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **16 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `prisma` connect `src/db.ts` to `customFieldRepository.ts`, `importWriters.ts`, `run.ts`, `server.ts`, `ConflictError`, `bugExportRepository.ts`, `compat.ts`, `ldapClient.ts`, `rest.ts`, `fidelity.test-int.ts`, `createTaxonomy`, `voteSearch.test-int.ts`, `repairs.ts`, `bugGroupVisibilityHardening.test-int.ts`, `MysqlSourceReader`, `mfaRepository.ts`, `ref_vitest`, `siteParams.ts`, `ldap.ts`, `importRun.ts`, `services.test-int.ts`, `createUser`, `watchUserRepository.ts`, `mail.locale.test.ts`, `systemParameterRepository.ts`, `bugRepository.ts`, `scheduler.ts`, `authRepository.ts`, `errorEnvelope.ts`, `NotFoundError`, `resolveRecipients`, `reportRepository.ts`, `recoveryCounter.test-int.ts`, `restRoutes`, `m1Attachments.test.ts`, `paramAuth.ts`, `createTaxonomy`, `shadowDb.ts`, `fixtures.ts`, `mfaPersistence.test-int.ts`, `customFieldsParity.test-int.ts`, `coreAuth.test-int.ts`, `mfaLockEnforcement.test-int.ts`, `bugParityUpdate.test-int.ts`, `radiusClient.ts`, `dataDriven.ts`?**
  _High betweenness centrality (0.082) - this node is a cross-community bridge._
- **Are the 10 inferred relationships involving `insertBug()` (e.g. with `makeBug()` and `makeBug()`) actually correct?**
  _`insertBug()` has 10 INFERRED edges - model-reasoned connections that need verification._
- **What connects `RFC-4511`, `RFC-4515`, `RFC-4514` to the rest of the system?**
  _52 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `customFieldRepository.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.07966457023060797 - nodes in this community are weakly interconnected._
- **Why does `Typezilla Parallel Plan — Full Bugzilla 5.2 Parity (pv3)` connect `Typezilla Parallel Plan — Full Bugzilla 5.2 Parity (pv3)` to `M6 — API contracts`, `M3 — Bug features`, `permissions/index.ts`?**
  _High betweenness centrality (0.038) - this node is a cross-community bridge._
- **Should `web/package.json` be split into smaller, more focused modules?**
  _Cohesion score 0.09846153846153846 - nodes in this community are weakly interconnected._
- **Why does `zod` connect `systemParameterRepository.ts` to `customFieldRepository.ts`, `NOTIFICATION_EVENTS`, `ConflictError`, `ref_zod`, `bugExportRepository.ts`, `rest.ts`, `mfaRepository.ts`, `ldap.ts`, `shared/package.json`, `xml.ts`, `booleanChart.ts`, `authRepository.ts`, `errorEnvelope.ts`, `NotFoundError`, `restRoutes`, `schemas/customFields.ts`, `src/index.ts`, `t`, `schemas/auth.ts`, `fieldValues.ts`, `schemas/bug.ts`, `radiusClient.ts`, `dataDriven.ts`, `schemas/flag.ts`?**
  _High betweenness centrality (0.032) - this node is a cross-community bridge._