# Graph Report - typezilla  (2026-11-26)

## Corpus Check
- 734 files · ~472,178 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 12 file(s) not represented in the graph (top: (none) 6, .example 2, .toml 1)

## Summary
- 4048 nodes · 12191 edges · 174 communities (151 shown, 23 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 304 edges (avg confidence: 0.9)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `556e3515`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- canSeeBug
- fixtures.ts
- rest.ts
- timeTrackingRepository.ts
- ref_vitest
- buglistFormats.ts
- permissions/index.ts
- firstParam
- actions.ts
- src/db.ts
- NotFoundError
- ValidationError
- e2e/helpers.ts
- cli.ts
- xml.ts
- MysqlSourceReader
- tabularReport.ts
- bugs/[id]/page.tsx
- bugRepository.ts
- ReportBuilder
- bugExportRepository.ts
- ldap.ts
- repairs.ts
- bugs.ts
- compat.ts
- createApiKeyFor
- importWriters.ts
- writers/customFields.ts
- run.ts
- workflow.ts
- flags.ts
- authSecurityHardening.test-int.ts
- workflow/index.ts
- mysql
- The plan
- attachmentTools.ts
- importPreflight.test-int.ts
- attachmentTools.ts
- server/package.json
- mfaRepository.ts
- fastify
- 2026-11-20 — M0 Wave 1
- ldap.ts
- massChange.ts
- recoveryCounter.test-int.ts
- m1Attachments.test.ts
- authRepository.ts
- dependencyGraph.ts
- writers/taxonomy.ts
- bugmail.ts
- flagRepository.ts
- savedSearch.ts
- ref_node_fs
- radiusClient.ts
- bz52.web
- Typezilla Rebuild Plan
- src/index.ts
- attachmentRepository.ts
- transform/groups.ts
- features/params.ts
- mfaPersistence.test-int.ts
- recoveryAfterFailures.test-int.ts
- services.test-int.ts
- seeAlso/index.ts
- massChange.ts
- booleanChart.ts
- Bugzilla 5.2 Parameter Inventory (Reference Only)
- bugParityUpdate.test-int.ts
- mfaPolicy.test-int.ts
- createGroupRow
- resolveRecipients
- package.json
- shared/package.json
- accountRecovery.test-int.ts
- cadence.ts
- steps
- schemas/customFields.ts
- M9 Implementation Brief — Web UI
- api.ts
- search/report.ts
- bugmailTimeRedaction.test.ts
- Typezilla Status
- mailQueueRetention.ts
- M2 — Admin configuration
- mail.ts
- compileChart
- seeAlsoRepository.ts
- pv2-018 Task 23 — Bugzilla REST v1 compatibility layer
- workflowRepository.ts
- customFieldsParity.test-int.ts
- M6 Search and Bug Lists Brief
- mfaLockEnforcement.test-int.ts
- tree/page.tsx
- siteParams.ts
- helpers/db.ts
- Bugzilla 5.2 WebService Method Inventory (M0 task 1c)
- pv3 M4 — search, lists, reports, charts, requests, user pages
- cli.test.ts
- scheduler.ts
- M2 Importer Implementation Brief
- requireAuth
- bugTemplates.ts
- usersAdmin.ts
- bugGroupsRead.test-int.ts
- fieldValues.ts
- schemas/auth.ts
- buglistLongFormat.ts
- bugsToCSV
- BugStatus
- reports/page.tsx
- compilerOptions
- markdown.ts
- booleanChartCustomFields.test.ts
- buglistTimeSummary.test-int.ts
- buildCustomFieldsSchema.test.ts
- bugmail.test.ts
- M4 — Search, lists and reports
- nav/registry.ts
- M1–M8 task index (from `docs/plans/pv3-019-parallel-plan.md`)
- server/package.json
- locale.test.ts
- compilerOptions
- bugs/page.tsx
- bugzilla-5.2-matrix.md
- buildCustomFieldsSchema.test.ts
- Typezilla
- @fastify/swagger
- fidelity.test-int.ts
- @fastify/swagger-ui
- adminUsers.test.ts
- BooleanChart
- FlagType
- standardReportRepository.ts
- ProductGroupControlRecord
- fastify-type-provider-zod
- server.ts
- @prisma/client@^7.10.1
- Typezilla Status
- Custom Field EAV Storage
- impersonation.test.ts
- pv2-018 Task 8 — Extension / REST compatibility recon
- M0-M1 Implementation Plan
- install.sh
- tabularReport.test.ts
- allowBuilds
- search/timeTracking.test.ts
- API contract harness (Bugzilla 5.2 parity)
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
- restRoutes
- Typezilla Parallel Plan — Full Bugzilla 5.2 Parity (pv3)

## God Nodes (most connected - your core abstractions)
1. `prisma` - 207 edges
2. `createUser()` - 203 edges
3. `createTaxonomy()` - 180 edges
4. `insertBug()` - 160 edges
5. `createGroupRow()` - 133 edges
6. `ValidationError` - 131 edges
7. `buildApp()` - 126 edges
8. `NotFoundError` - 125 edges
9. `addToGroup()` - 111 edges
10. `restRoutes()` - 101 edges

## Surprising Connections (you probably didn't know these)
- `Wave 4 (depends on 3)` --references--> `LdapAuthProvider`  [INFERRED]
  docs/plans/pv2-018-parallel-plan.md → apps/server/src/auth/providers/ldap.ts
- `Remaining review follow-ups` --references--> `BugChildTable`  [INFERRED]
  docs/plans/pv3-019-execution.md → apps/server/src/sanity/queries.ts
- `Remaining review follow-ups` --references--> `BugIdColumn`  [INFERRED]
  docs/plans/pv3-019-execution.md → apps/server/src/sanity/queries.ts
- `M1 — Security and data model (tasks 8–21)` --references--> `canSeeBug()`  [INFERRED]
  docs/parity/bugzilla-5.2-matrix.md → packages/shared/src/permissions/bugVisibility.ts
- `1. Auth (Bugzilla credential forms)` --references--> `resolveUser()`  [INFERRED]
  docs/plans/pv2-018-task23-compat.md → apps/server/src/middleware/auth.ts

## Import Cycles
- 2-file cycle: `apps/server/src/repositories/bugRepository.ts -> apps/server/src/repositories/timeTrackingRepository.ts -> apps/server/src/repositories/bugRepository.ts`
- 2-file cycle: `packages/shared/src/permissions/bugVisibility.ts -> packages/shared/src/permissions/index.ts -> packages/shared/src/permissions/bugVisibility.ts`
- 3-file cycle: `apps/server/src/repositories/bugRepository.ts -> apps/server/src/repositories/timeTrackingRepository.ts -> apps/server/src/repositories/reportRepository.ts -> apps/server/src/repositories/bugRepository.ts`
- 3-file cycle: `apps/server/src/notifications/bugmail.ts -> apps/server/src/repositories/timeTrackingRepository.ts -> apps/server/src/repositories/bugRepository.ts -> apps/server/src/notifications/bugmail.ts`
- 3-file cycle: `apps/server/src/repositories/bugRepository.ts -> apps/server/src/repositories/timeTrackingRepository.ts -> apps/server/src/repositories/savedSearchRepository.ts -> apps/server/src/repositories/bugRepository.ts`
- 4-file cycle: `apps/server/src/notifications/bugmail.ts -> apps/server/src/repositories/timeTrackingRepository.ts -> apps/server/src/repositories/reportRepository.ts -> apps/server/src/repositories/bugRepository.ts -> apps/server/src/notifications/bugmail.ts`
- 4-file cycle: `apps/server/src/repositories/bugRepository.ts -> apps/server/src/repositories/timeTrackingRepository.ts -> apps/server/src/repositories/reportRepository.ts -> apps/server/src/repositories/savedSearchRepository.ts -> apps/server/src/repositories/bugRepository.ts`
- 4-file cycle: `apps/server/src/notifications/bugmail.ts -> apps/server/src/repositories/timeTrackingRepository.ts -> apps/server/src/repositories/savedSearchRepository.ts -> apps/server/src/repositories/bugRepository.ts -> apps/server/src/notifications/bugmail.ts`
- 5-file cycle: `apps/server/src/notifications/bugmail.ts -> apps/server/src/repositories/timeTrackingRepository.ts -> apps/server/src/repositories/reportRepository.ts -> apps/server/src/repositories/savedSearchRepository.ts -> apps/server/src/repositories/bugRepository.ts -> apps/server/src/notifications/bugmail.ts`

## Hyperedges (group relationships)
- **Post-v1 milestone sequence M1-M5** — docs_plans_pv1_011_post_v1_brief_m1_parity_fields, docs_plans_pv1_011_post_v1_brief_m2_importer, docs_plans_pv1_011_post_v1_brief_m3_custom_fields, docs_plans_pv1_011_post_v1_brief_m4_reports_whining, docs_plans_pv1_011_post_v1_brief_m5_voting [EXTRACTED 1.00]
- **v1 rebuild milestone briefs implementing the rebuild plan** — docs_plans_v1_001_typezilla_rebuild_rebuild_plan, docs_plans_v1_002_m0_m1_brief_m0_m1_brief, docs_plans_v1_003_m2_brief_identity_sessions, docs_plans_v1_004_m3_brief_permission_engine_brief, docs_plans_v1_005_m4_brief_bug_lifecycle_brief, docs_plans_v1_006_m5_brief_attachments_flags_brief, docs_plans_v1_007_m6_brief_search_brief, docs_plans_v1_008_m7_brief_notifications_brief, docs_plans_v1_009_m8_brief_rest_hardening_brief [EXTRACTED 1.00]
- **Whining feature stack: scheduler, at-most-once sends, user-facing docs** — readme_whining, docs_plans_pv1_014_m4_brief_whine_scheduler, docs_plans_pv1_014_m4_brief_at_most_once_sends [INFERRED 0.85]

## Communities (174 total, 23 thin omitted)

### Community 0 - "canSeeBug"
Cohesion: 0.18
Nodes (12): M1 — Security and data model, M8 — Final checks, Wave 2 (depends on 3, 5, 7), Wave 37 (depends on 112), Wave 38 (depends on 113–116), Wave 3 (depends on 8–13), Wave 4 (depends on 14, 15), Wave 5 (depends on 17) (+4 more)

### Community 1 - "fixtures.ts"
Cohesion: 0.06
Nodes (17): createComponent(), createProduct(), createSessionFor(), createVersion(), Taxonomy, makeBugViaRepo(), validInput(), authed() (+9 more)

### Community 2 - "rest.ts"
Cohesion: 0.06
Nodes (45): getPreferences(), listFieldValues(), listKeywords(), addCommentBody, createWhineBody, csvExportQuery, id, idOrAliasParams (+37 more)

### Community 3 - "timeTrackingRepository.ts"
Cohesion: 0.07
Nodes (49): isInsider(), loadBugExport(), clauseToCondition(), compileBugWhere(), loadDefinitions(), inGroupParam(), paramText(), passesGroupParam() (+41 more)

### Community 4 - "ref_vitest"
Cohesion: 0.05
Nodes (39): buildApp(), firstHeader(), loggerConfig(), normalize(), resolveClientIp(), loginAs(), configureBase(), attachmentFixture() (+31 more)

### Community 5 - "buglistFormats.ts"
Cohesion: 0.09
Nodes (33): baseUrlFor(), buglistFormatRoutes(), contentType(), Format, formatQuery, FORMATS, parseChart(), REQUIRED_COLUMNS (+25 more)

### Community 6 - "permissions/index.ts"
Cohesion: 0.19
Nodes (11): canConfirmBug(), canSeeComment(), ControlFlag, Controls, GroupIds, hasFlag(), isMemberOf(), control (+3 more)

### Community 7 - "firstParam"
Cohesion: 0.08
Nodes (60): config, Classification, ClassificationsPage(), CustomFieldsPage(), Named, FlagTypesPage(), Keyword, KeywordsPage() (+52 more)

### Community 8 - "actions.ts"
Cohesion: 0.09
Nodes (72): ActivatePage(), ImpersonationBanner(), metadata, RootLayout(), ProfilePage(), GET(), addCcAction(), addCommentAction() (+64 more)

### Community 9 - "src/db.ts"
Cohesion: 0.04
Nodes (58): adapter, CORE_GROUPS, ensureCoreGroups(), primary, prisma, runSeed(), SEED_PASSWORD, clearSentMails() (+50 more)

### Community 10 - "NotFoundError"
Cohesion: 0.05
Nodes (88): ConflictError, NotFoundError, mapAliasConflict(), createClassification(), deleteClassification(), listClassifications(), updateClassification(), assertComponent() (+80 more)

### Community 11 - "ValidationError"
Cohesion: 0.07
Nodes (46): ValidationError, listActivity(), addCustomFieldOption(), afterValue(), assertField(), assertProductsExist(), assertVisibilityControl(), beforeValue() (+38 more)

### Community 12 - "e2e/helpers.ts"
Cohesion: 0.06
Nodes (35): getActivationToken(), ADMIN, API, loginAs(), PASSWORD, USER, bugIds, createdBugs (+27 more)

### Community 13 - "cli.ts"
Cohesion: 0.21
Nodes (12): CliDeps, errorText(), issueLines(), Out, printReport(), runCli(), Source, ImportOptions (+4 more)

### Community 14 - "xml.ts"
Cohesion: 0.07
Nodes (40): defaultSource(), XmlSourceReader, ATTACHMENT_CONTAINERS, ATTACHMENT_SCALARS, AttachmentRow, BUG_CONTAINERS, BUG_SCALARS, BugRow (+32 more)

### Community 15 - "MysqlSourceReader"
Cohesion: 0.11
Nodes (14): SourceCharset, isCfName(), OPTIONAL_SOURCE_COLUMNS, OPTIONAL_SOURCE_TABLES, SELECT_ALTERNATES, SOURCE_COLUMNS, SOURCE_KEYS, MysqlSourceReader (+6 more)

### Community 16 - "tabularReport.ts"
Cohesion: 0.11
Nodes (27): parseChart(), tabularQuery, tabularReportRoutes(), RFC-4180, aggregateRows(), chartHeight(), crc32(), CRC_TABLE (+19 more)

### Community 17 - "bugs/[id]/page.tsx"
Cohesion: 0.07
Nodes (44): react-dom@^19.3.1, CustomFieldInputs(), Comment(), CommentBody(), CommentData, EDITABLE_RESOLUTIONS, EditBug, EditForm() (+36 more)

### Community 18 - "bugRepository.ts"
Cohesion: 0.06
Nodes (52): InvalidReferenceError, MidairCollisionError, WorkflowError, runBugAfterUpdateHooks(), applyBugUpdate(), applyCreateParams(), assertChangeParams(), assertMilestoneInProduct() (+44 more)

### Community 19 - "ReportBuilder"
Cohesion: 0.05
Nodes (25): EntityCounts, ImportReport, ImportWarning, ReportBuilder, harness(), loadParamsTransform(), loadParamsWriter(), loadValuesWriter() (+17 more)

### Community 20 - "bugExportRepository.ts"
Cohesion: 0.18
Nodes (14): ActivityRow, AttachmentRow, CommentRow, findBug(), exportParams, xmlExportRoutes(), el(), escapeXml() (+6 more)

### Community 21 - "ldap.ts"
Cohesion: 0.16
Nodes (14): AuthProvider, fastify, FastifyInstance, getAuthProvider(), ldapEnvConfig(), parseRoleMap(), LDAP_PARAMS, ldapOverrides() (+6 more)

### Community 22 - "repairs.ts"
Cohesion: 0.09
Nodes (35): claimable(), createEnvTransport(), deliver(), flushMailQueue(), getTransport(), isOn(), readParam(), send() (+27 more)

### Community 23 - "bugs.ts"
Cohesion: 0.09
Nodes (26): ACTIVITY_FIELD_NAMES, ActivityLookups, ActivityRow, EMAIL_FIELDS, mapActivity(), BugRow, attachIdFromExtraData(), CommentRow (+18 more)

### Community 24 - "compat.ts"
Cohesion: 0.08
Nodes (57): getAttachment(), addCc(), listCc(), removeCc(), getBug(), keywordNames(), toApiBug(), updateBug() (+49 more)

### Community 25 - "createApiKeyFor"
Cohesion: 0.03
Nodes (40): FIXTURES_DIR, SeedContext, SEEDS, seedUser(), createApiKeyFor(), createUser(), authed(), authed() (+32 more)

### Community 26 - "importWriters.ts"
Cohesion: 0.12
Nodes (29): bugBatch(), Ctx, fetchFixtureBlob(), FIXTURE_BLOBS, importAttachments(), importBugs(), importTaxonomy(), importThroughBugs() (+21 more)

### Community 27 - "writers/customFields.ts"
Cohesion: 0.07
Nodes (33): existing(), EXPECTED_CHARSET, ids(), PreflightIssue, PreflightResult, runPreflight(), COLUMN_ALTERNATES, OPTIONAL_FIELDDEFS_COLUMNS (+25 more)

### Community 28 - "run.ts"
Cohesion: 0.08
Nodes (43): PreflightError, DRY_RUN_TABLES, ImportStageError, runImport(), mapCommentTags(), mapFlagTarget(), mapGroupInheritance(), planParameters() (+35 more)

### Community 29 - "workflow.ts"
Cohesion: 0.08
Nodes (21): BugLookups, mapBug(), mapBugTime(), Condition, FIELDS, IGNORED, MappedSeeAlso, SeeAlsoRow (+13 more)

### Community 30 - "flags.ts"
Cohesion: 0.22
Nodes (12): FlagRow, FlagTargetRow, FlagTypeRow, mapFlag(), mapFlagType(), FlagsInput, FlagTargetsInput, writeFlags() (+4 more)

### Community 31 - "authSecurityHardening.test-int.ts"
Cohesion: 0.24
Nodes (9): base32Decode(), codeFor(), enrollAndActivate(), passwordLoginForMfa(), post(), STEP, T0, totpAt() (+1 more)

### Community 32 - "workflow/index.ts"
Cohesion: 0.18
Nodes (10): Delegation outcomes, REOPEN_TARGETS, RESOLVED_STATUSES, TRANSITIONS, validateTransition(), ValidationResult, ALL, EXPECTED (+2 more)

### Community 33 - "mysql"
Cohesion: 0.05
Nodes (37): context, dockerfile, mailpit, mysql, DATABASE_URL, HOST, MYSQL_DATABASE, MYSQL_PASSWORD (+29 more)

### Community 34 - "The plan"
Cohesion: 0.18
Nodes (10): Context for the executing session, Execution notes for the orchestrating session, The plan, Typezilla Parallel Plan — Full Bugzilla Parity (pv2), Wave 1 (parallel — all red tests + recon; no two tasks touch the same file), Wave 2 (depends on 1 — green for wave-1 behaviors; builders need their red tests to exist), Wave 3 (depends on 2), Wave 4 (depends on 3) (+2 more)

### Community 35 - "attachmentTools.ts"
Cohesion: 0.14
Nodes (25): CodedHttpError, resolveUser(), getSystemParameterValuesFresh(), AttachmentBaseConfig, AttachmentBaseRequest, buildAppBaseRedirect(), buildAttachmentBaseRedirect(), DEFAULT_PORTS (+17 more)

### Community 36 - "importPreflight.test-int.ts"
Cohesion: 0.07
Nodes (31): FIXTURE_DIR, fixtureDbName(), loadBugzillaFixture(), failingSource(), fakeSource(), FakeSourceOptions, fullColumns(), Row (+23 more)

### Community 37 - "attachmentTools.ts"
Cohesion: 0.09
Nodes (25): byteLength(), diffPostImages(), displayPath(), escapeHtml(), fileKey(), FileState, hunkHeader(), InterdiffOptions (+17 more)

### Community 38 - "server/package.json"
Cohesion: 0.09
Nodes (23): dependencies, bcrypt@^6.0.0, fastify@^5.12.7, @fastify/cookie@^11.1.3, @fastify/multipart@^10.1.5, @fastify/rate-limit@^11.2.1, mysql2@^3.24.6, nodemailer@^10.2.0 (+15 more)

### Community 39 - "mfaRepository.ts"
Cohesion: 0.11
Nodes (37): base32Decode(), base32Encode(), generateTotpSecret(), otpauthUrl(), totpAt(), RFC-6238, verifyTotp(), verifyTotpStep() (+29 more)

### Community 40 - "fastify"
Cohesion: 0.15
Nodes (10): headerName(), headerValue(), resolveEnvUser(), USER_SELECT, AUTH_PROVIDER_ENV, FeatureRouteModule, featureRoutes(), loadFeatureRouteModules() (+2 more)

### Community 41 - "2026-11-20 — M0 Wave 1"
Cohesion: 0.15
Nodes (12): 2026-11-20 — M0 Wave 1, M1 execution and first gate, M2 implementation and working gate, M3 hardening wave and milestone gate (2026-11-25), M3 task 53 + 52 — schema slice and importer M3 (2026-11-22), Next work, Next work, pv3 execution log (+4 more)

### Community 42 - "ldap.ts"
Cohesion: 0.06
Nodes (51): bind(), boundConnections, cacheKey(), Connection, encodeLength(), enumerated(), integer(), ldapMessage() (+43 more)

### Community 43 - "massChange.ts"
Cohesion: 0.20
Nodes (18): assertTokenSecretConfigured(), canonicalIds(), decode(), encode(), expiresAt(), issueMassToken(), issueUpdateToken(), resolveTokenSecret() (+10 more)

### Community 44 - "recoveryCounter.test-int.ts"
Cohesion: 0.24
Nodes (9): base32Decode(), codeFor(), enrollAndActivate(), passwordLoginForMfa(), post(), STEP, T0, totpAt() (+1 more)

### Community 45 - "m1Attachments.test.ts"
Cohesion: 0.23
Nodes (7): AttachmentRow, mapAttachment(), AttachmentInput, writeAttachment(), lookups, lookups, row

### Community 46 - "authRepository.ts"
Cohesion: 0.12
Nodes (40): applyRegistrationPolicy(), Complexity, COMPLEXITY_RULES, configuredComplexity(), loginPasswordNeedsChange(), parseRegexpParam(), sessionCookieSettings(), activateUser() (+32 more)

### Community 47 - "dependencyGraph.ts"
Cohesion: 0.11
Nodes (29): applyCreateDependencies(), buildDirectionTree(), deepestLevel(), DependencyTree, DependencyTreeNode, DependencyTreeOptions, expandNode(), getDependencyTree() (+21 more)

### Community 48 - "writers/taxonomy.ts"
Cohesion: 0.12
Nodes (17): mapControlValue(), diffVisibility(), GroupControlRow, mapGroupControl(), ClassificationRow, mapClassification(), Named, TaxonomyInput (+9 more)

### Community 49 - "bugmail.ts"
Cohesion: 0.10
Nodes (17): bugAfterUpdate, BugAfterUpdateContext, bugBeforeUpdate, BugBeforeUpdateContext, HookHandler, hooks, HookUnregister, HookVetoError (+9 more)

### Community 50 - "flagRepository.ts"
Cohesion: 0.10
Nodes (23): currentActor(), currentRequestId(), ActivityChange, activityEntry(), activityValue(), assertApplies(), ccAddresses(), clearFlag() (+15 more)

### Community 51 - "savedSearch.ts"
Cohesion: 0.15
Nodes (7): fields, lookups, row, users, collectWarnings(), Warning, lookups

### Community 52 - "ref_node_fs"
Cohesion: 0.05
Nodes (34): ContractCase, ContractFixture, loadFixtures(), normalizeVolatile(), typezillaPath(), VOLATILE, VOLATILE_KEYS, ADMIN (+26 more)

### Community 53 - "radiusClient.ts"
Cohesion: 0.13
Nodes (20): INVALID_CREDENTIALS, isLocalAccount(), signInDirectoryAccount(), authenticateRadius(), loginInput, RadiusConfig, attribute(), hidePassword() (+12 more)

### Community 54 - "bz52.web"
Cohesion: 0.09
Nodes (22): context, dockerfile, build, environment, image, tmpfs, volumes, build (+14 more)

### Community 55 - "Typezilla Rebuild Plan"
Cohesion: 0.09
Nodes (18): Permission Engine Design, Typezilla Rebuild Plan, Monorepo Layout, Test Strategy, Bug Workflow State Machine, M2 Identity and Sessions Brief, Permission Property Invariants, M3 Permission Engine Brief (+10 more)

### Community 56 - "src/index.ts"
Cohesion: 0.04
Nodes (42): FeatureCatalog, loadFeatureCatalogs(), mergeFeatureCatalogs(), fromAcceptLanguage(), resolveLocale(), here, referencedKeys(), SRC_ROOTS (+34 more)

### Community 57 - "attachmentRepository.ts"
Cohesion: 0.09
Nodes (36): WatchError, runMailBeforeSendHooks(), errorEnvelope(), HttpError, registerErrorEnvelope(), showsDebug(), toStatus(), BugChange (+28 more)

### Community 58 - "transform/groups.ts"
Cohesion: 0.19
Nodes (13): CONTROL_VALUES, flattenGroups(), GroupGroupRow, GroupRow, mapGroup(), mapGroupName(), UserGroupRow, mapUser() (+5 more)

### Community 59 - "features/params.ts"
Cohesion: 0.06
Nodes (45): getDatabaseUrl(), registerInfraEffects(), CacheConfig, cacheGet(), cacheKey(), cacheSet(), exchange(), pickServer() (+37 more)

### Community 60 - "mfaPersistence.test-int.ts"
Cohesion: 0.07
Nodes (24): TestUser, base32Decode(), codeFor(), enrollAndActivate(), passwordLoginForMfa(), post(), STEP, T0 (+16 more)

### Community 61 - "recoveryAfterFailures.test-int.ts"
Cohesion: 0.26
Nodes (10): base32Decode(), codeFor(), enrollAndActivate(), fourWrongTotp(), passwordLoginForMfa(), post(), STEP, T0 (+2 more)

### Community 62 - "services.test-int.ts"
Cohesion: 0.09
Nodes (11): configureDot(), link(), makeBugs(), makeFakeDot(), restrictedDependencyFixture(), threeLevelChain(), twoDeepChain(), ENV_VARS (+3 more)

### Community 63 - "seeAlso/index.ts"
Cohesion: 0.26
Nodes (12): classifyTracker(), invalid(), isSeeAlsoUrl(), NormalizedSeeAlsoUrl, normalizeSeeAlsoUrl(), positiveInt(), seeAlsoMutationBodySchema, seeAlsoReplacementSchema (+4 more)

### Community 64 - "massChange.ts"
Cohesion: 0.20
Nodes (8): invalidToken(), massChangeRoutes(), massIds, massPatchSchema, alias, CreateBugInput, isoDate, timeInputSchema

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

### Community 69 - "createGroupRow"
Cohesion: 0.04
Nodes (102): createAttachment(), addToGroup(), createGroupRow(), createTaxonomy(), insertBug(), setControl(), makeBugs(), setup() (+94 more)

### Community 70 - "resolveRecipients"
Cohesion: 0.31
Nodes (5): BugForRecipients, resolveRecipients(), bug, base, base

### Community 71 - "package.json"
Cohesion: 0.12
Nodes (17): devDependencies, typescript@^5.9.3, vitest@^5.0.5, typescript, vitest, name, packageManager, private (+9 more)

### Community 72 - "shared/package.json"
Cohesion: 0.19
Nodes (13): dependencies, zod@^4.6.7, devDependencies, fast-check@^4.10.2, @types/node@^26.6.6, typescript@^5.9.3, @types/node, typescript (+5 more)

### Community 73 - "accountRecovery.test-int.ts"
Cohesion: 0.36
Nodes (7): changeEmail(), failLogins(), login(), loginAsAdmin(), mailTo(), post(), T0

### Community 74 - "cadence.ts"
Cohesion: 0.27
Nodes (7): isDue(), isoDayOfWeek(), nextDueAfter(), slotOn(), WhineScheduleSpec, daily, load()

### Community 75 - "steps"
Cohesion: 0.09
Nodes (28): runs-on, steps, jobs, e2e, security, test, name, on (+20 more)

### Community 76 - "schemas/customFields.ts"
Cohesion: 0.13
Nodes (14): CUSTOM_FIELD_TYPES, CustomFieldInput, customFieldNameSchema, CustomFieldOptionInput, customFieldOptionInputSchema, CustomFieldType, customFieldTypeSchema, fieldValueSchema() (+6 more)

### Community 77 - "M9 Implementation Brief — Web UI"
Cohesion: 0.22
Nodes (8): Conventions, Environment variables for apps/web, M9 Implementation Brief — Web UI, New packages in apps/web, Next.js app setup in `apps/web/`, Playwright e2e tests (`apps/web/e2e/`), Playwright setup notes, Scope

### Community 78 - "api.ts"
Cohesion: 0.12
Nodes (13): GET(), GET(), FORMATS, GET(), FORMATS, GET(), POST(), POST() (+5 more)

### Community 79 - "search/report.ts"
Cohesion: 0.32
Nodes (5): FieldDef, GROUP_BY_FIELDS, GROUPABLE_CUSTOM_TYPES, ReportGroup, defs

### Community 81 - "Typezilla Status"
Cohesion: 0.17
Nodes (11): M1 Parity Fields and Audit Completeness, M2 Bugzilla 5 Importer, M4 Reports and Whining, M5 Voting, Post-v1 Implementation Plan, M4 Outcome Notes, M4 Reports and Whining Brief, M5 Review Follow-ups (+3 more)

### Community 82 - "mailQueueRetention.ts"
Cohesion: 0.13
Nodes (17): cutoffFor(), parseRetentionDays(), pruneMailQueue(), pruneWhineNagState(), retentionEnabled(), runRetention(), startRetentionScheduler(), MAIL (+9 more)

### Community 83 - "M2 — Admin configuration"
Cohesion: 0.29
Nodes (7): M2 — Admin configuration, Wave 10 (depends on 33–39), Wave 11 (depends on 40, 41), Wave 12 (depends on 42, 43), Wave 7 (depends on 21; uses task 6), Wave 8 (depends on 22–29), Wave 9 (depends on 30–32)

### Community 84 - "mail.ts"
Cohesion: 0.25
Nodes (5): BuildWhineMailInput, MAIL_ROW_CAP, WhineRow, base, load()

### Community 85 - "compileChart"
Cohesion: 0.21
Nodes (9): compileChart(), one(), single(), chart, condition, field, operator, one() (+1 more)

### Community 86 - "seeAlsoRepository.ts"
Cohesion: 0.18
Nodes (29): recordActivity(), paramFlag(), paramInt(), addSeeAlsoUrl(), applyCreateSeeAlso(), assertCanEditAll(), BugLock, canEditLocalBug() (+21 more)

### Community 87 - "pv2-018 Task 23 — Bugzilla REST v1 compatibility layer"
Cohesion: 0.25
Nodes (7): 1. Auth (Bugzilla credential forms), 2. login / logout / valid_login, 3. Bug routes and response shapes, 4. cc / votes adapters, product / user / field, 5. Intentional deviations (documented, not chased), 6. Test/verification record, pv2-018 Task 23 — Bugzilla REST v1 compatibility layer

### Community 88 - "workflowRepository.ts"
Cohesion: 0.16
Nodes (17): invalidateParameterCache(), assertNoStrandedBugs(), getWorkflowDefinition(), pairKey(), saveWorkflowDefinition(), WorkflowDb, DEFAULT_WORKFLOW, ParsedWorkflowDefinition (+9 more)

### Community 89 - "customFieldsParity.test-int.ts"
Cohesion: 0.38
Nodes (4): adminPost(), authed(), LARGE, mkController()

### Community 90 - "M6 Search and Bug Lists Brief"
Cohesion: 0.15
Nodes (9): Whine Scheduler, Boolean Chart Query Builder, CSV Export Function, Quicksearch Parser, Saved Searches, M6 Search and Bug Lists Brief, CSV Export, Grouped-Count Reports (+1 more)

### Community 91 - "mfaLockEnforcement.test-int.ts"
Cohesion: 0.26
Nodes (10): base32Decode(), codeFor(), enrollAndActivate(), lockOutViaWrongTotp(), passwordLoginForMfa(), post(), STEP, T0 (+2 more)

### Community 92 - "tree/page.tsx"
Cohesion: 0.43
Nodes (5): BugTreePage(), DependencyTree, TreeBranch(), TreeNode, TreeControls()

### Community 93 - "siteParams.ts"
Cohesion: 0.21
Nodes (12): DISPLAY_PARAMS, escapeHtml(), fastify, FastifyRequest, isAdmin(), maskEmails(), pathOf(), PUBLIC_PREFIXES (+4 more)

### Community 94 - "helpers/db.ts"
Cohesion: 0.04
Nodes (68): bootStandalone(), bootWorkerDb(), defaultDeps, MySQLDB, resolveWorkerId(), schemaNameForWorker(), schemaNameFromUrl(), scratchDbName() (+60 more)

### Community 95 - "Bugzilla 5.2 WebService Method Inventory (M0 task 1c)"
Cohesion: 0.15
Nodes (13): Bugzilla 5.2 WebService Method Inventory (M0 task 1c), Bugzilla::WebService::Bug, Bugzilla::WebService::BugUserLastVisit, Bugzilla::WebService::Bugzilla, Bugzilla::WebService::Classification, Bugzilla::WebService::Component, Bugzilla::WebService::FlagType, Bugzilla::WebService::Group (+5 more)

### Community 96 - "pv3 M4 — search, lists, reports, charts, requests, user pages"
Cohesion: 0.20
Nodes (9): Checklist, Progress log, pv3 M4 — search, lists, reports, charts, requests, user pages, Scope and reference, Slice order, Wave 1 — request queue (2026-11-25), Wave 2 — most-frequently-reported (2026-11-25), Wave 3 — bug list feeds (2026-11-25) (+1 more)

### Community 97 - "cli.test.ts"
Cohesion: 0.27
Nodes (7): loadCli(), ARGV, BLOCKER, exec(), execXml(), harness(), REPORT

### Community 99 - "M2 Importer Implementation Brief"
Cohesion: 0.18
Nodes (9): Bugzilla 5 Test Fixture, Golden Import Snapshot, ImportMap Id Mapping, Import Report, M2 Importer Implementation Brief, M2 Outcome Notes, Import Preflight Checks, Source Charset Modes (+1 more)

### Community 100 - "requireAuth"
Cohesion: 0.09
Nodes (26): ActorContext, runWithActor(), storage, fastify, FastifyRequest, requireAuth(), resolveApiKeyUser(), BuglistPreferences (+18 more)

### Community 101 - "bugTemplates.ts"
Cohesion: 0.38
Nodes (5): BugDescriptionInput, formatBugDescription(), GUIDED_PLACEHOLDER_KEYS, GUIDED_SECTIONS, meaningful()

### Community 102 - "usersAdmin.ts"
Cohesion: 0.17
Nodes (19): deleteBug(), getSetting(), getSettingValue(), listSettings(), SELECT, setSettingDefault(), deleteUser(), present() (+11 more)

### Community 103 - "bugGroupsRead.test-int.ts"
Cohesion: 0.60
Nodes (3): assignBugToGroup(), createBugGroupRow(), restrictedFixture()

### Community 104 - "fieldValues.ts"
Cohesion: 0.38
Nodes (5): EDITABLE_FIELD_NAMES, EditableFieldName, editableFieldNameSchema, FieldValueInput, fieldValueInputSchema

### Community 105 - "schemas/auth.ts"
Cohesion: 0.17
Nodes (13): activateSchema, createApiKeySchema, emailChangeSchema, forgotPasswordSchema, LoginInput, loginSchema, passwordPolicy(), RegisterInput (+5 more)

### Community 106 - "buglistLongFormat.ts"
Cohesion: 0.29
Nodes (9): listAttachments(), listAllBugs(), buglistLongFormatRoutes(), longFormatQuery, parseLongFormatChart(), buglistTimeSummaryRoutes(), parseTimeSummaryChart(), timeSummaryQuery (+1 more)

### Community 107 - "bugsToCSV"
Cohesion: 0.15
Nodes (13): exports, ./charts/tabularReport, ./i18n, ./import/xml, ./params, ./patch, ./permissions, ./permissions/bugVisibility (+5 more)

### Community 108 - "BugStatus"
Cohesion: 0.29
Nodes (4): Corrections made during orchestrator verification, BugStatus, NEEDS, OPEN

### Community 109 - "reports/page.tsx"
Cohesion: 0.13
Nodes (16): GROUP_BY_FIELDS, Report, ReportGroup, ReportsPage(), SavedSearch, TabularPage, TabularTable, TimeReport (+8 more)

### Community 110 - "compilerOptions"
Cohesion: 0.18
Nodes (10): compilerOptions, allowJs, incremental, jsx, moduleResolution, plugins, exclude, extends (+2 more)

### Community 111 - "markdown.ts"
Cohesion: 0.31
Nodes (10): codeToken(), escapeHtml(), isBlockStart(), renderBlocks(), renderCommentMarkdown(), renderInline(), renderLinks(), stripDangerousMarkup() (+2 more)

### Community 112 - "booleanChartCustomFields.test.ts"
Cohesion: 0.33
Nodes (4): OPERATORS, cf(), customFields, one()

### Community 114 - "buildCustomFieldsSchema.test.ts"
Cohesion: 0.23
Nodes (6): bugsToCSV(), cell(), RFC-4180, cell, RFC-4180, RFC-4180

### Community 116 - "M4 — Search, lists and reports"
Cohesion: 0.40
Nodes (5): M4 — Search, lists and reports, Wave 19 (depends on 63), Wave 20 (depends on 64–71), Wave 21 (depends on 72–75), Wave 22 (depends on 76–81)

### Community 117 - "nav/registry.ts"
Cohesion: 0.36
Nodes (6): navItems, loadNavItems(), NavItemModule, navItemsFor(), NavAudience, NavItem

### Community 118 - "M1–M8 task index (from `docs/plans/pv3-019-parallel-plan.md`)"
Cohesion: 0.20
Nodes (10): M0 — Specification and harnesses (tasks 1–7), M1–M8 task index (from `docs/plans/pv3-019-parallel-plan.md`), M1 — Security and data model (tasks 8–21), M2 — Admin configuration (tasks 22–44), M3 — Bug features (tasks 45–63), M4 — Search, lists and reports (tasks 64–82), M5 — Mail (tasks 83–94), M6 — API contracts (tasks 95–107) (+2 more)

### Community 119 - "server/package.json"
Cohesion: 0.18
Nodes (14): devDependencies, mysql-memory-server@^1.17.0, @types/bcrypt@^6.0.0, @types/nodemailer@^8.0.2, typescript@^5.9.3, vitest@^5.0.5, typescript, vitest (+6 more)

### Community 120 - "locale.test.ts"
Cohesion: 0.50
Nodes (3): NOW, sent, state

### Community 121 - "compilerOptions"
Cohesion: 0.20
Nodes (9): compilerOptions, esModuleInterop, forceConsistentCasingInFileNames, module, moduleResolution, noEmit, skipLibCheck, strict (+1 more)

### Community 122 - "bugs/page.tsx"
Cohesion: 0.13
Nodes (18): BugRow, MassChangeTable(), PRIORITIES, BugListPage(), BuglistPreferences, columnsParam(), resolveColumns(), resolveSort() (+10 more)

### Community 123 - "bugzilla-5.2-matrix.md"
Cohesion: 0.22
Nodes (4): Bugzilla 5.2 Reference Inventory — CGI Scripts, email_in.pl, and User Settings, Root CGI scripts and email_in.pl, Row counts, User setting definitions

### Community 124 - "buildCustomFieldsSchema.test.ts"
Cohesion: 0.20
Nodes (10): buildCustomFieldsSchema(), isClear(), all, create(), due, flag, tags, team (+2 more)

### Community 125 - "Typezilla"
Cohesion: 0.22
Nodes (3): Bugzilla 5 Importer, Custom Fields, Typezilla

### Community 127 - "fidelity.test-int.ts"
Cohesion: 0.29
Nodes (4): SQL_PATH, statusMappings, targetRows(), targetTables()

### Community 129 - "adminUsers.test.ts"
Cohesion: 0.25
Nodes (6): ADMIN, adminSession, db, inject(), plebSession, USER

### Community 130 - "BooleanChart"
Cohesion: 0.06
Nodes (16): authed(), cleanupProductIds, Actor, actor(), NULL_TIMES, TIME_FIELDS, authed(), marker() (+8 more)

### Community 131 - "FlagType"
Cohesion: 0.32
Nodes (8): FlagType, Component, Named, Bug, Fragment summary, Owning-task mapping (plan `docs/plans/pv3-019-parallel-plan.md`), Summary, Transport surface notes

### Community 132 - "standardReportRepository.ts"
Cohesion: 0.19
Nodes (12): DuplicateReport, duplicateReport(), DuplicateReportQuery, DuplicateRow, DuplicateSort, EXCEPT_RESOLUTIONS, FULLY_EXCLUDED_STATUSES, PARTLY_EXCLUDED_STATUSES (+4 more)

### Community 133 - "ProductGroupControlRecord"
Cohesion: 0.22
Nodes (5): ProductGroupControlRecord, Ctx, ctx(), reporterAndCc(), Flag

### Community 135 - "server.ts"
Cohesion: 0.17
Nodes (9): StartOptions, startServer(), startMysqlOnce(), Running, flushMailQueue, Running, startRetentionScheduler, API_PORT (+1 more)

### Community 137 - "Typezilla Status"
Cohesion: 0.29
Nodes (4): Ops 015 Harness and Hygiene, Phase 5 Cost Results, Parallel Integration Suite, Per-worker Database Schemas

### Community 138 - "Custom Field EAV Storage"
Cohesion: 0.29
Nodes (5): M3 Custom Fields, Runtime Zod Schema Builder, Custom Field EAV Storage, M3 Custom Fields Implementation Brief, M3 Outcome Notes

### Community 139 - "impersonation.test.ts"
Cohesion: 0.25
Nodes (6): ADMIN, adminSession, db, impersonationSession, inject(), TARGET

### Community 140 - "pv2-018 Task 8 — Extension / REST compatibility recon"
Cohesion: 0.20
Nodes (9): 1.2 `/rest/*` in `apps/server/src/routes/products.ts`, 1.3 Non-`/rest` in `apps/server/src/routes/auth.ts`, 1. Current HTTP surface (authoritative line numbers), 6. Recommendations (cheap aliases vs intentional deviations), 7. Open questions for the orchestrator / Task 23, 8. Task 23 outcome (implemented), Explicitly out of scope (per the parallel plan), Keep as intentional deviations (document, don't implement) (+1 more)

### Community 142 - "M0-M1 Implementation Plan"
Cohesion: 0.29
Nodes (5): M0-M1 Implementation Brief, mysql-memory-server Integration Testing, BugActivity Audit Rows, M0-M1 Implementation Plan, truncateAll Per-test Reset

### Community 143 - "install.sh"
Cohesion: 0.52
Nodes (6): die(), info(), prompt(), install.sh script, success(), warn()

### Community 145 - "allowBuilds"
Cohesion: 0.29
Nodes (6): allowBuilds, bcrypt, esbuild, prisma, @prisma/engines, packages

### Community 147 - "API contract harness (Bugzilla 5.2 parity)"
Cohesion: 0.33
Nodes (5): API contract harness (Bugzilla 5.2 parity), Fixtures, Layout, Recording fixtures from the live 5.2 reference, Running the replay (offline, deterministic)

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
Cohesion: 0.22
Nodes (6): VisibilityControl, BugVisibilityContext, CONTROL_VALUES, distinctIds(), groupsAndOutsideUser(), userIdOutsideGroups()

### Community 159 - "openapi.test-int.ts"
Cohesion: 0.33
Nodes (4): @apidevtools/swagger-parser@^13.1.0, collectEnumValues(), EXPECTED, @apidevtools/swagger-parser

### Community 160 - "scheduler.ts"
Cohesion: 0.16
Nodes (21): Session, getPreferencesForUsers(), buildWhineMail(), claimTick(), MAIL_COLUMNS, nagStaleAssignees(), periodSlot(), releaseTick() (+13 more)

### Community 161 - "server/tsconfig.json"
Cohesion: 0.50
Nodes (3): extends, include, ../../tsconfig.base.json

### Community 164 - "M7 Notifications Brief"
Cohesion: 0.50
Nodes (3): Bugmail Composer, Email Preferences, M7 Notifications Brief

### Community 165 - "quicksearch.ts"
Cohesion: 0.38
Nodes (5): ChartField, FIELDS, isField(), parseQuickSearch(), SearchClause

### Community 166 - "shared/tsconfig.json"
Cohesion: 0.50
Nodes (3): extends, include, ../../tsconfig.base.json

### Community 185 - "restRoutes"
Cohesion: 0.08
Nodes (56): ForbiddenError, assertGroupChangeAllowed(), assertMoveAllowed(), listBugs(), addComment(), editComment(), listComments(), shapeWorkTime() (+48 more)

### Community 187 - "Typezilla Parallel Plan — Full Bugzilla 5.2 Parity (pv3)"
Cohesion: 0.12
Nodes (16): M0 — Specification and harnesses, M5 — Mail, M7 — Importer and XML completeness, Risks and mitigations, Rules for every subagent prompt, Scope and acceptance criteria, Typezilla Parallel Plan — Full Bugzilla 5.2 Parity (pv3), Wave 1 (parallel) (+8 more)

## Knowledge Gaps
- **55 isolated node(s):** `RFC-4180`, `../../tsconfig.base.json`, `RFC-4180`, `RFC-4180`, `RFC-4180` (+50 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 1438 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **23 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `prisma` connect `src/db.ts` to `fixtures.ts`, `rest.ts`, `timeTrackingRepository.ts`, `standardReportRepository.ts`, `buglistFormats.ts`, `ref_vitest`, `BooleanChart`, `NotFoundError`, `ValidationError`, `cli.ts`, `bugRepository.ts`, `bugExportRepository.ts`, `repairs.ts`, `compat.ts`, `createApiKeyFor`, `importWriters.ts`, `writers/customFields.ts`, `run.ts`, `authSecurityHardening.test-int.ts`, `scheduler.ts`, `importPreflight.test-int.ts`, `mfaRepository.ts`, `fastify`, `ldap.ts`, `recoveryCounter.test-int.ts`, `authRepository.ts`, `dependencyGraph.ts`, `bugmail.ts`, `flagRepository.ts`, `radiusClient.ts`, `restRoutes`, `attachmentRepository.ts`, `features/params.ts`, `mfaPersistence.test-int.ts`, `recoveryAfterFailures.test-int.ts`, `services.test-int.ts`, `bugParityUpdate.test-int.ts`, `mfaPolicy.test-int.ts`, `createGroupRow`, `accountRecovery.test-int.ts`, `mailQueueRetention.ts`, `seeAlsoRepository.ts`, `workflowRepository.ts`, `customFieldsParity.test-int.ts`, `mfaLockEnforcement.test-int.ts`, `siteParams.ts`, `helpers/db.ts`, `requireAuth`, `usersAdmin.ts`, `bugGroupsRead.test-int.ts`, `buglistLongFormat.ts`, `buglistTimeSummary.test-int.ts`, `fidelity.test-int.ts`?**
  _High betweenness centrality (0.080) - this node is a cross-community bridge._
- **Are the 11 inferred relationships involving `insertBug()` (e.g. with `makeBug()` and `makeBug()`) actually correct?**
  _`insertBug()` has 11 INFERRED edges - model-reasoned connections that need verification._
- **What connects `RFC-4180`, `../../tsconfig.base.json`, `RFC-4180` to the rest of the system?**
  _55 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `fixtures.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.05990338164251208 - nodes in this community are weakly interconnected._
- **Why does `canSeeBug()` connect `canSeeBug` to `ProductGroupControlRecord`, `permissions/index.ts`, `M1–M8 task index (from `docs/plans/pv3-019-parallel-plan.md`)`, `restRoutes`, `run.ts`, `bugVisibility.test.ts`?**
  _High betweenness centrality (0.034) - this node is a cross-community bridge._
- **Should `rest.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.05803921568627451 - nodes in this community are weakly interconnected._
- **Why does `Typezilla Parallel Plan — Full Bugzilla 5.2 Parity (pv3)` connect `Typezilla Parallel Plan — Full Bugzilla 5.2 Parity (pv3)` to `canSeeBug`, `M2 — Admin configuration`, `M4 — Search, lists and reports`, `M3 — Bug features`, `M6 — API contracts`?**
  _High betweenness centrality (0.028) - this node is a cross-community bridge._