# Graph Report - typezilla  (2026-11-26)

## Corpus Check
- 766 files · ~498,730 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 12 file(s) not represented in the graph (top: (none) 6, .example 2, .toml 1)

## Summary
- 4299 nodes · 12865 edges · 184 communities (160 shown, 24 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 308 edges (avg confidence: 0.9)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `8e952abf`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- NotFoundError
- middleware/auth.ts
- rest.ts
- ForbiddenError
- ref_vitest
- buglistFormats.ts
- flagRepository.ts
- firstParam
- actions.ts
- src/db.ts
- NotFoundError
- commentRepository.ts
- e2e/helpers.ts
- errors.ts
- xml.ts
- workflowRepository.ts
- tabularReport.ts
- zod
- cli.ts
- ReportBuilder
- nodemailer
- paramAuth.ts
- repairs.ts
- bugs.ts
- compat.ts
- createUser
- importWriters.ts
- writers/customFields.ts
- run.ts
- workflow.ts
- BooleanChart
- group.ts
- t.ts
- mysql
- buglistPreferencesRepository.ts
- flagTypeAdmin.test-int.ts
- importRun.ts
- attachmentTools.ts
- dependencies
- mfaRepository.ts
- bugExportRepository.ts
- standardReportRepository.ts
- ldapClient.ts
- massChange.ts
- writers/taxonomy.ts
- context.ts
- privateOnlyBugmail.test.ts
- schemas/bug.ts
- releaseCheck.ts
- extensions/registry.ts
- schemas/flag.ts
- timeTracking.test-int.ts
- ref_node_fs
- Connection
- bz52.web
- Typezilla Rebuild Plan
- siteParams.ts
- bugUserLastVisitRepository.ts
- transform/groups.ts
- params/registry.ts
- recoveryCounter.test-int.ts
- mfaPolicy.test-int.ts
- requestQueueRepository.ts
- resolveRecipients
- 2026-11-20 — M0 Wave 1
- seeAlsoRepository.ts
- Bugzilla 5.2 Parameter Inventory (Reference Only)
- mailQueueRetention.ts
- schemas/auth.ts
- createGroupRow
- savedSearch.test.ts
- package.json
- shared/package.json
- lookupMap
- cadence.ts
- steps
- schemas/customFields.ts
- requireAuth
- sessionHeaders
- mfaPersistence.test-int.ts
- properties.test.ts
- Typezilla Status
- migration20-parity-fields.test-int.ts
- productRoutes
- mail.ts
- seeAlsoUpdate.test-int.ts
- bugRepository.ts
- authSecurityHardening.test-int.ts
- workflowRepository.ts
- Connection
- M6 Search and Bug Lists Brief
- retentionScheduler.test.ts
- accountRecovery.test-int.ts
- authSecurityHardening.test-int.ts
- ref_mysql2
- Bugzilla 5.2 WebService Method Inventory (M0 task 1c)
- pv3 M4 — search, lists, reports, charts, requests, user pages
- accountRecovery.test-int.ts
- scheduler.ts
- M2 Importer Implementation Brief
- openapi.test-int.ts
- authRepository.ts
- M5 — Mail
- depTree.test-int.ts
- bugs/page.tsx
- userPreferenceRepository.ts
- resolveLocale.test.ts
- UnauthorizedError
- bugGroupVisibilityHardening.test-int.ts
- reports/page.tsx
- compilerOptions
- tree/page.tsx
- migration29-user-locale.test-int.ts
- booleanChart.ts
- search/page.tsx
- services.test-int.ts
- ldapClient.test.ts
- nav/registry.ts
- M1–M8 task index (from `docs/plans/pv3-019-parallel-plan.md`)
- server/package.json
- M2 — Admin configuration
- compilerOptions
- bugs/[id]/page.tsx
- bugzilla-5.2-matrix.md
- buildCustomFieldsSchema.test.ts
- Typezilla
- standardReportRepository.ts
- locale.test.ts
- collectstats.ts
- canSeeBug
- resolveRecipients
- FlagType
- @fastify/swagger-ui
- server.ts
- permissionRepository.ts
- releaseCheck.ts
- exports
- Typezilla Status
- Custom Field EAV Storage
- shadowDb.ts
- bugsToCSV
- M0-M1 Implementation Plan
- install.sh
- tabularReport.test.ts
- allowBuilds
- createTaxonomy
- API contract harness (Bugzilla 5.2 parity)
- M6 — API contracts
- Typezilla Parallel Plan — Full Bugzilla 5.2 Parity (pv3)
- markdown.ts
- M3 — Bug features
- scripts
- Importer fidelity harness (M0 task 3)
- bugmailTimeRedaction.test.ts
- Bugzilla 5.2 Parity Matrix — Index
- seeAlsoUpdate.test-int.ts
- chartData.test.ts
- scheduler.ts
- server/tsconfig.json
- BugVote Model
- catalogReferences.test.ts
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
- fidelity.test-int.ts
- specific/page.tsx
- customFieldsParity.test-int.ts
- whines.ts
- bugTemplates.ts
- series.ts
- fieldValues.ts
- customFieldRoutes.test-int.ts
- buglistLongFormat.ts
- fastify-type-provider-zod
- prisma

## God Nodes (most connected - your core abstractions)
1. `prisma` - 218 edges
2. `createUser()` - 211 edges
3. `createTaxonomy()` - 187 edges
4. `insertBug()` - 167 edges
5. `ValidationError` - 149 edges
6. `createGroupRow()` - 138 edges
7. `NotFoundError` - 137 edges
8. `buildApp()` - 130 edges
9. `addToGroup()` - 116 edges
10. `restRoutes()` - 101 edges

## Surprising Connections (you probably didn't know these)
- `Wave 4 (depends on 3)` --references--> `LdapAuthProvider`  [INFERRED]
  docs/plans/pv2-018-parallel-plan.md → apps/server/src/auth/providers/ldap.ts
- `Remaining review follow-ups` --references--> `BugChildTable`  [INFERRED]
  docs/plans/pv3-019-execution.md → apps/server/src/sanity/queries.ts
- `Remaining review follow-ups` --references--> `BugIdColumn`  [INFERRED]
  docs/plans/pv3-019-execution.md → apps/server/src/sanity/queries.ts
- `4. cc / votes adapters, product / user / field` --references--> `removeVote()`  [INFERRED]
  docs/plans/pv2-018-task23-compat.md → apps/server/src/repositories/voteRepository.ts
- `1. Auth (Bugzilla credential forms)` --references--> `resolveUser()`  [INFERRED]
  docs/plans/pv2-018-task23-compat.md → apps/server/src/middleware/auth.ts

## Import Cycles
- 2-file cycle: `apps/server/src/repositories/bugRepository.ts -> apps/server/src/repositories/timeTrackingRepository.ts -> apps/server/src/repositories/bugRepository.ts`
- 2-file cycle: `packages/shared/src/permissions/bugVisibility.ts -> packages/shared/src/permissions/index.ts -> packages/shared/src/permissions/bugVisibility.ts`
- 3-file cycle: `apps/server/src/repositories/bugRepository.ts -> apps/server/src/repositories/timeTrackingRepository.ts -> apps/server/src/repositories/reportRepository.ts -> apps/server/src/repositories/bugRepository.ts`
- 3-file cycle: `apps/server/src/repositories/bugRepository.ts -> apps/server/src/repositories/timeTrackingRepository.ts -> apps/server/src/repositories/savedSearchRepository.ts -> apps/server/src/repositories/bugRepository.ts`
- 3-file cycle: `apps/server/src/notifications/bugmail.ts -> apps/server/src/repositories/timeTrackingRepository.ts -> apps/server/src/repositories/bugRepository.ts -> apps/server/src/notifications/bugmail.ts`
- 4-file cycle: `apps/server/src/notifications/bugmail.ts -> apps/server/src/repositories/timeTrackingRepository.ts -> apps/server/src/repositories/reportRepository.ts -> apps/server/src/repositories/bugRepository.ts -> apps/server/src/notifications/bugmail.ts`
- 4-file cycle: `apps/server/src/repositories/bugRepository.ts -> apps/server/src/repositories/timeTrackingRepository.ts -> apps/server/src/repositories/reportRepository.ts -> apps/server/src/repositories/savedSearchRepository.ts -> apps/server/src/repositories/bugRepository.ts`
- 4-file cycle: `apps/server/src/notifications/bugmail.ts -> apps/server/src/repositories/timeTrackingRepository.ts -> apps/server/src/repositories/savedSearchRepository.ts -> apps/server/src/repositories/bugRepository.ts -> apps/server/src/notifications/bugmail.ts`
- 5-file cycle: `apps/server/src/notifications/bugmail.ts -> apps/server/src/repositories/timeTrackingRepository.ts -> apps/server/src/repositories/reportRepository.ts -> apps/server/src/repositories/savedSearchRepository.ts -> apps/server/src/repositories/bugRepository.ts -> apps/server/src/notifications/bugmail.ts`

## Hyperedges (group relationships)
- **Post-v1 milestone sequence M1-M5** — docs_plans_pv1_011_post_v1_brief_m1_parity_fields, docs_plans_pv1_011_post_v1_brief_m2_importer, docs_plans_pv1_011_post_v1_brief_m3_custom_fields, docs_plans_pv1_011_post_v1_brief_m4_reports_whining, docs_plans_pv1_011_post_v1_brief_m5_voting [EXTRACTED 1.00]
- **v1 rebuild milestone briefs implementing the rebuild plan** — docs_plans_v1_001_typezilla_rebuild_rebuild_plan, docs_plans_v1_002_m0_m1_brief_m0_m1_brief, docs_plans_v1_003_m2_brief_identity_sessions, docs_plans_v1_004_m3_brief_permission_engine_brief, docs_plans_v1_005_m4_brief_bug_lifecycle_brief, docs_plans_v1_006_m5_brief_attachments_flags_brief, docs_plans_v1_007_m6_brief_search_brief, docs_plans_v1_008_m7_brief_notifications_brief, docs_plans_v1_009_m8_brief_rest_hardening_brief [EXTRACTED 1.00]
- **Whining feature stack: scheduler, at-most-once sends, user-facing docs** — readme_whining, docs_plans_pv1_014_m4_brief_whine_scheduler, docs_plans_pv1_014_m4_brief_at_most_once_sends [INFERRED 0.85]

## Communities (184 total, 24 thin omitted)

### Community 0 - "NotFoundError"
Cohesion: 0.10
Nodes (35): recordActivity(), getAttachment(), markObsolete(), setObsolete(), unmarkObsolete(), addCc(), listCc(), removeCc() (+27 more)

### Community 1 - "middleware/auth.ts"
Cohesion: 0.09
Nodes (28): headerName(), headerValue(), resolveEnvUser(), USER_SELECT, fastify, FastifyRequest, resolveUser(), AUTH_PROVIDER_ENV (+20 more)

### Community 2 - "rest.ts"
Cohesion: 0.06
Nodes (44): WatchError, getPreferences(), listFieldValues(), addWatch(), getWatchers(), getWatching(), removeWatch(), addCommentBody (+36 more)

### Community 3 - "ForbiddenError"
Cohesion: 0.05
Nodes (75): ForbiddenError, assertGroupChangeAllowed(), BugListQuery, compileBugWhere(), listBugs(), ListBugsOptions, midairCollision(), orderByInput() (+67 more)

### Community 4 - "ref_vitest"
Cohesion: 0.06
Nodes (34): buildApp(), firstHeader(), loggerConfig(), normalize(), resolveClientIp(), createSessionFor(), loginAs(), attachmentFixture() (+26 more)

### Community 5 - "buglistFormats.ts"
Cohesion: 0.11
Nodes (28): baseUrlFor(), buglistFormatRoutes(), contentType(), Format, formatQuery, FORMATS, parseChart(), REQUIRED_COLUMNS (+20 more)

### Community 6 - "flagRepository.ts"
Cohesion: 0.07
Nodes (42): ActorContext, currentActor(), currentRequestId(), runWithActor(), storage, sendBugMail(), ActivityChange, activityEntry() (+34 more)

### Community 7 - "firstParam"
Cohesion: 0.08
Nodes (65): ActivatePage(), Classification, ClassificationsPage(), CustomFieldsPage(), Named, FlagTypesPage(), Keyword, KeywordsPage() (+57 more)

### Community 8 - "actions.ts"
Cohesion: 0.09
Nodes (63): addCcAction(), addCommentAction(), addDependencyAction(), addSeeAlsoAction(), adminCrud(), adoptSessionCookie(), controlField(), createBugAction() (+55 more)

### Community 9 - "src/db.ts"
Cohesion: 0.04
Nodes (63): adapter, primary, prisma, claimable(), clearSentMails(), createEnvTransport(), deliver(), flushMailQueue() (+55 more)

### Community 10 - "NotFoundError"
Cohesion: 0.05
Nodes (89): ConflictError, NotFoundError, mapAliasConflict(), createClassification(), deleteClassification(), listClassifications(), updateClassification(), assertComponent() (+81 more)

### Community 11 - "commentRepository.ts"
Cohesion: 0.10
Nodes (23): MidairCollisionError, errorEnvelope(), HttpError, registerErrorEnvelope(), showsDebug(), toStatus(), listActivity(), editComment() (+15 more)

### Community 12 - "e2e/helpers.ts"
Cohesion: 0.06
Nodes (33): lockFree(), getActivationToken(), ADMIN, API, loginAs(), PASSWORD, USER, bugIds (+25 more)

### Community 13 - "errors.ts"
Cohesion: 0.15
Nodes (21): deleteBug(), getSetting(), getSettingValue(), listSettings(), SELECT, setSettingDefault(), deleteUser(), present() (+13 more)

### Community 14 - "xml.ts"
Cohesion: 0.09
Nodes (37): ATTACHMENT_CONTAINERS, ATTACHMENT_SCALARS, AttachmentRow, BUG_CONTAINERS, BUG_SCALARS, BugRow, buildTree(), CcRow (+29 more)

### Community 15 - "workflowRepository.ts"
Cohesion: 0.16
Nodes (16): assertNoStrandedBugs(), getWorkflowDefinition(), pairKey(), saveWorkflowDefinition(), WorkflowDb, DEFAULT_WORKFLOW, ParsedWorkflowDefinition, statusDefSchema (+8 more)

### Community 16 - "tabularReport.ts"
Cohesion: 0.12
Nodes (27): parseChart(), tabularQuery, tabularReportRoutes(), RFC-4180, aggregateRows(), chartHeight(), crc32(), CRC_TABLE (+19 more)

### Community 17 - "zod"
Cohesion: 0.07
Nodes (22): VERSION, createAttachmentSchema, EditCommentInput, ListCommentsQuery, listCommentsQuerySchema, NOTIFICATION_EVENTS, notificationEventSchema, MAX_PAGE_SIZE (+14 more)

### Community 18 - "cli.ts"
Cohesion: 0.05
Nodes (38): CliDeps, defaultSource(), errorText(), issueLines(), Out, printReport(), runCli(), Source (+30 more)

### Community 19 - "ReportBuilder"
Cohesion: 0.08
Nodes (15): EntityCounts, ImportReport, ImportWarning, ReportBuilder, loadParamsTransform(), loadValuesTransform(), loadValuesWriter(), statusRows (+7 more)

### Community 21 - "paramAuth.ts"
Cohesion: 0.06
Nodes (42): AuthProvider, fastify, FastifyInstance, getAuthProvider(), ldapEnvConfig(), parseRoleMap(), filterAttributes(), LdapFilter (+34 more)

### Community 22 - "repairs.ts"
Cohesion: 0.14
Nodes (21): ascending(), bugIdsWhere(), runSanityChecks(), SanityProblem, BUG_CHILD_TABLES, BugChildTable, BugIdColumn, deleteOrphanedRows() (+13 more)

### Community 23 - "bugs.ts"
Cohesion: 0.10
Nodes (26): ActivityLookups, ActivityRow, EMAIL_FIELDS, mapActivity(), BugRow, attachIdFromExtraData(), CommentRow, CommentTagRow (+18 more)

### Community 24 - "compat.ts"
Cohesion: 0.12
Nodes (42): listAttachments(), getBug(), withMyVote(), body(), bugNames(), COMPAT_COLUMNS, compatRoutes(), parseIdOrAlias() (+34 more)

### Community 25 - "createUser"
Cohesion: 0.04
Nodes (41): FIXTURES_DIR, SeedContext, SEEDS, seedUser(), createApiKeyFor(), createUser(), authed(), authed() (+33 more)

### Community 26 - "importWriters.ts"
Cohesion: 0.11
Nodes (29): bugBatch(), Ctx, fetchFixtureBlob(), FIXTURE_BLOBS, importAttachments(), importBugs(), importTaxonomy(), importThroughBugs() (+21 more)

### Community 27 - "writers/customFields.ts"
Cohesion: 0.09
Nodes (27): CustomFieldType, inferType(), isBoolean(), isDate(), mapFieldType(), MappedFieldType, MergedOption, mergeOptions() (+19 more)

### Community 28 - "run.ts"
Cohesion: 0.08
Nodes (36): PreflightError, DRY_RUN_TABLES, ImportStageError, runImport(), mapCommentTags(), mapFlagTarget(), mapGroupInheritance(), planParameters() (+28 more)

### Community 29 - "workflow.ts"
Cohesion: 0.10
Nodes (14): BugLookups, mapBug(), mapBugTime(), KNOWN_RESOLUTIONS, KNOWN_STATUSES, mapResolution(), mapStatus(), STATUS_MAP (+6 more)

### Community 30 - "BooleanChart"
Cohesion: 0.09
Nodes (12): authed(), cleanupProductIds, authed(), marker(), setup(), setVotes(), votesSum(), authed() (+4 more)

### Community 32 - "t.ts"
Cohesion: 0.17
Nodes (12): Catalog, catalog, en, localeSchema, SUPPORTED_LOCALES, UserLocale, mailCatalog, mailEn (+4 more)

### Community 33 - "mysql"
Cohesion: 0.05
Nodes (37): context, dockerfile, mailpit, mysql, DATABASE_URL, HOST, MYSQL_DATABASE, MYSQL_PASSWORD (+29 more)

### Community 34 - "buglistPreferencesRepository.ts"
Cohesion: 0.18
Nodes (12): BuglistPreferences, BuglistPreferencesPatch, BuglistSortKey, decodeColumns(), decodeSort(), getBuglistPreferences(), updateBuglistPreferences(), buglistPreferencesRoutes() (+4 more)

### Community 35 - "flagTypeAdmin.test-int.ts"
Cohesion: 0.13
Nodes (8): createVersion(), duplicateFixture(), MoveFixture, moveFixture(), anyVersion(), authed(), makeGroupedType(), makeType()

### Community 36 - "importRun.ts"
Cohesion: 0.06
Nodes (34): failingSource(), fakeSource(), FakeSourceOptions, fullColumns(), Row, SchemaColumn, fixtureSql(), FROZEN (+26 more)

### Community 37 - "attachmentTools.ts"
Cohesion: 0.06
Nodes (49): CodedHttpError, getSystemParameterValuesFresh(), AttachmentBaseConfig, AttachmentBaseRequest, buildAppBaseRedirect(), buildAttachmentBaseRedirect(), DEFAULT_PORTS, isAttachmentBaseHost() (+41 more)

### Community 38 - "dependencies"
Cohesion: 0.09
Nodes (22): dependencies, bcrypt@^6.0.0, fastify@^5.12.7, @fastify/multipart@^10.1.5, @fastify/rate-limit@^11.2.1, @fastify/swagger@^9.9.2, mysql2@^3.24.6, openapi-types@^12.1.3 (+14 more)

### Community 39 - "mfaRepository.ts"
Cohesion: 0.12
Nodes (35): base32Decode(), base32Encode(), generateTotpSecret(), otpauthUrl(), totpAt(), RFC-6238, verifyTotp(), verifyTotpStep() (+27 more)

### Community 40 - "bugExportRepository.ts"
Cohesion: 0.18
Nodes (16): ActivityRow, AttachmentRow, CommentRow, findBug(), isInsider(), loadBugExport(), exportParams, xmlExportRoutes() (+8 more)

### Community 41 - "standardReportRepository.ts"
Cohesion: 0.24
Nodes (5): VisibilityControl, CONTROL_VALUES, distinctIds(), groupsAndOutsideUser(), userIdOutsideGroups()

### Community 42 - "ldapClient.ts"
Cohesion: 0.23
Nodes (17): bind(), boundConnections, cacheKey(), encodeLength(), enumerated(), integer(), ldapMessage(), octetString() (+9 more)

### Community 43 - "massChange.ts"
Cohesion: 0.18
Nodes (20): assertTokenSecretConfigured(), canonicalIds(), decode(), encode(), expiresAt(), issueMassToken(), issueUpdateToken(), resolveTokenSecret() (+12 more)

### Community 44 - "writers/taxonomy.ts"
Cohesion: 0.09
Nodes (18): ACTIVITY_FIELD_NAMES, mapControlValue(), diffVisibility(), GroupControlRow, mapGroupControl(), ClassificationRow, mapClassification(), Named (+10 more)

### Community 45 - "context.ts"
Cohesion: 0.14
Nodes (17): AttachmentRow, mapAttachment(), AttachmentInput, writeAttachment(), lookupMap(), MapDb, recordMap(), WriterContext (+9 more)

### Community 47 - "schemas/bug.ts"
Cohesion: 0.12
Nodes (8): alias, CreateBugInput, createBugSchema, isoDate, timeInputSchema, validPayload, base, validBug

### Community 48 - "releaseCheck.ts"
Cohesion: 0.22
Nodes (12): classifyTracker(), invalid(), isSeeAlsoUrl(), NormalizedSeeAlsoUrl, normalizeSeeAlsoUrl(), positiveInt(), seeAlsoMutationBodySchema, seeAlsoReplacementSchema (+4 more)

### Community 49 - "extensions/registry.ts"
Cohesion: 0.10
Nodes (17): bugAfterUpdate, BugAfterUpdateContext, bugBeforeUpdate, BugBeforeUpdateContext, HookHandler, hooks, HookUnregister, HookVetoError (+9 more)

### Community 50 - "schemas/flag.ts"
Cohesion: 0.43
Nodes (5): CreateFlagTypeInput, createFlagTypeSchema, FlagStatus, flagStatusSchema, setFlagSchema

### Community 51 - "timeTracking.test-int.ts"
Cohesion: 0.22
Nodes (5): Actor, actor(), NULL_TIMES, setupAccess(), TIME_FIELDS

### Community 52 - "ref_node_fs"
Cohesion: 0.04
Nodes (40): FeatureRouteModule, featureRoutes(), loadFeatureRouteModules(), ContractCase, ContractFixture, loadFixtures(), normalizeVolatile(), typezillaPath() (+32 more)

### Community 54 - "bz52.web"
Cohesion: 0.09
Nodes (22): context, dockerfile, build, environment, image, tmpfs, volumes, build (+14 more)

### Community 55 - "Typezilla Rebuild Plan"
Cohesion: 0.09
Nodes (18): Permission Engine Design, Typezilla Rebuild Plan, Monorepo Layout, Test Strategy, Bug Workflow State Machine, M2 Identity and Sessions Brief, Permission Property Invariants, M3 Permission Engine Brief (+10 more)

### Community 56 - "siteParams.ts"
Cohesion: 0.21
Nodes (12): DISPLAY_PARAMS, escapeHtml(), fastify, FastifyRequest, isAdmin(), maskEmails(), pathOf(), PUBLIC_PREFIXES (+4 more)

### Community 57 - "bugUserLastVisitRepository.ts"
Cohesion: 0.25
Nodes (16): assertInvolved(), BUG_SELECT, BugUserLastVisitRow, getLastVisit(), getLastVisits(), insiderEmails(), listLastVisits(), pruneLastVisits() (+8 more)

### Community 58 - "transform/groups.ts"
Cohesion: 0.24
Nodes (13): CONTROL_VALUES, flattenGroups(), GroupGroupRow, GroupRow, mapGroup(), mapGroupName(), UserGroupRow, mapUser() (+5 more)

### Community 59 - "params/registry.ts"
Cohesion: 0.15
Nodes (11): PARAM_NAMES, PARAM_PANELS, PARAM_REGISTRY, PARAMS, ParamSpec, ParamType, SELECT_CHOICES, ValidatedParam (+3 more)

### Community 60 - "recoveryCounter.test-int.ts"
Cohesion: 0.24
Nodes (9): base32Decode(), codeFor(), enrollAndActivate(), passwordLoginForMfa(), post(), STEP, T0, totpAt() (+1 more)

### Community 61 - "mfaPolicy.test-int.ts"
Cohesion: 0.23
Nodes (11): base32Decode(), codeFor(), createAdmin(), enrollAndActivate(), post(), put(), requireMfa(), STEP (+3 more)

### Community 62 - "requestQueueRepository.ts"
Cohesion: 0.21
Nodes (12): GROUP_KEYS, groupKey(), isRequestGroup(), isRequestStatus(), listRequests(), RequestGroup, RequestQueue, RequestQueueQuery (+4 more)

### Community 63 - "resolveRecipients"
Cohesion: 0.31
Nodes (5): BugForRecipients, resolveRecipients(), bug, base, base

### Community 64 - "2026-11-20 — M0 Wave 1"
Cohesion: 0.12
Nodes (15): 2026-11-20 — M0 Wave 1, M1 execution and first gate, M2 implementation and working gate, M3 hardening wave and milestone gate (2026-11-25), M3 task 53 + 52 — schema slice and importer M3 (2026-11-22), Next work, Next work, pv3 execution log (+7 more)

### Community 65 - "seeAlsoRepository.ts"
Cohesion: 0.14
Nodes (36): applyCreateParams(), createBug(), paramFlag(), paramInt(), paramText(), passesGroupParam(), applySearchDefaults(), DEFAULT_QUERY_FIELDS (+28 more)

### Community 66 - "Bugzilla 5.2 Parameter Inventory (Reference Only)"
Cohesion: 0.11
Nodes (19): Bugzilla 5.2 Parameter Inventory (Reference Only), Counts, Panel: Admin (`Bugzilla/Config/Admin.pm`, sortkey 200) — 4 parameters, Panel: Advanced (`Bugzilla/Config/Advanced.pm`, sortkey 1700) — 4 parameters, Panel: Attachment (`Bugzilla/Config/Attachment.pm`, sortkey 400) — 5 parameters, Panel: Auth (`Bugzilla/Config/Auth.pm`, sortkey 300) — 14 parameters, Panel: BugChange (`Bugzilla/Config/BugChange.pm`, sortkey 500) — 7 parameters, Panel: BugFields (`Bugzilla/Config/BugFields.pm`, sortkey 600) — 10 parameters (+11 more)

### Community 67 - "mailQueueRetention.ts"
Cohesion: 0.26
Nodes (10): cutoffFor(), parseRetentionDays(), pruneMailQueue(), pruneWhineNagState(), retentionEnabled(), runRetention(), startRetentionScheduler(), MAIL (+2 more)

### Community 68 - "schemas/auth.ts"
Cohesion: 0.17
Nodes (13): activateSchema, createApiKeySchema, emailChangeSchema, forgotPasswordSchema, LoginInput, loginSchema, passwordPolicy(), RegisterInput (+5 more)

### Community 69 - "createGroupRow"
Cohesion: 0.04
Nodes (64): createAttachment(), setSystemParameter(), addToGroup(), createGroupRow(), setControl(), Taxonomy, decoyFixture(), file() (+56 more)

### Community 70 - "savedSearch.test.ts"
Cohesion: 0.19
Nodes (8): Condition, convertSavedSearch(), FIELDS, IGNORED, NamedQueryRow, SavedSearchesInput, expectedChart(), lookups

### Community 71 - "package.json"
Cohesion: 0.12
Nodes (17): devDependencies, typescript@^5.9.3, vitest@^5.0.5, typescript, vitest, name, packageManager, private (+9 more)

### Community 72 - "shared/package.json"
Cohesion: 0.19
Nodes (12): dependencies, zod@^4.6.7, devDependencies, fast-check@^4.10.2, @types/node@^26.6.6, typescript@^5.9.3, name, private (+4 more)

### Community 73 - "lookupMap"
Cohesion: 0.12
Nodes (19): FlagRow, FlagTargetRow, FlagTypeRow, mapFlag(), mapFlagType(), FlagsInput, FlagTargetsInput, writeFlags() (+11 more)

### Community 74 - "cadence.ts"
Cohesion: 0.27
Nodes (7): isDue(), isoDayOfWeek(), nextDueAfter(), slotOn(), WhineScheduleSpec, daily, load()

### Community 75 - "steps"
Cohesion: 0.09
Nodes (28): runs-on, steps, jobs, e2e, security, test, name, on (+20 more)

### Community 76 - "schemas/customFields.ts"
Cohesion: 0.10
Nodes (19): CUSTOM_FIELD_TYPES, CustomFieldInput, customFieldNameSchema, CustomFieldOptionInput, customFieldOptionInputSchema, CustomFieldType, customFieldTypeSchema, FieldDef (+11 more)

### Community 77 - "requireAuth"
Cohesion: 0.08
Nodes (43): requireAuth(), addMember(), assertNoInheritanceCycle(), createGroup(), grantMembership(), removeMember(), requireBless(), setGroupMfaRequirement() (+35 more)

### Community 78 - "sessionHeaders"
Cohesion: 0.08
Nodes (24): GET(), GET(), FORMATS, GET(), FORMATS, GET(), ImpersonationBanner(), metadata (+16 more)

### Community 79 - "mfaPersistence.test-int.ts"
Cohesion: 0.22
Nodes (10): base32Decode(), challengeRow(), codeFor(), enrollAndActivate(), passwordLoginForMfa(), post(), STEP, T0 (+2 more)

### Community 80 - "properties.test.ts"
Cohesion: 0.15
Nodes (9): canConfirmBug(), ProductGroupControlRecord, BugVisibilityContext, Ctx, Flag, control, controls, flagFns (+1 more)

### Community 81 - "Typezilla Status"
Cohesion: 0.17
Nodes (11): M1 Parity Fields and Audit Completeness, M2 Bugzilla 5 Importer, M4 Reports and Whining, M5 Voting, Post-v1 Implementation Plan, M4 Outcome Notes, M4 Reports and Whining Brief, M5 Review Follow-ups (+3 more)

### Community 82 - "migration20-parity-fields.test-int.ts"
Cohesion: 0.40
Nodes (4): migrationDirs(), MIGRATIONS_DIR, SCRATCH_DB, seedAtMigration19()

### Community 83 - "productRoutes"
Cohesion: 0.25
Nodes (7): 1. Auth (Bugzilla credential forms), 2. login / logout / valid_login, 3. Bug routes and response shapes, 4. cc / votes adapters, product / user / field, 5. Intentional deviations (documented, not chased), 6. Test/verification record, pv2-018 Task 23 — Bugzilla REST v1 compatibility layer

### Community 84 - "mail.ts"
Cohesion: 0.25
Nodes (5): BuildWhineMailInput, MAIL_ROW_CAP, WhineRow, base, load()

### Community 85 - "seeAlsoUpdate.test-int.ts"
Cohesion: 0.15
Nodes (11): CHART_FIELDS, compileChart(), one(), single(), chart, condition, field, operator (+3 more)

### Community 86 - "bugRepository.ts"
Cohesion: 0.05
Nodes (46): InvalidReferenceError, ValidationError, WorkflowError, runBugAfterUpdateHooks(), applyBugUpdate(), assertChangeParams(), assertMilestoneInProduct(), assertMoveAllowed() (+38 more)

### Community 87 - "authSecurityHardening.test-int.ts"
Cohesion: 0.08
Nodes (21): base32Decode(), codeFor(), enrollAndActivate(), passwordLoginForMfa(), post(), STEP, T0, totpAt() (+13 more)

### Community 88 - "workflowRepository.ts"
Cohesion: 0.11
Nodes (16): Corrections made during orchestrator verification, Delegation outcomes, BugStatus, isReopen(), REOPEN_TARGETS, RESOLVED_STATUSES, TRANSITIONS, validateResolution() (+8 more)

### Community 89 - "Connection"
Cohesion: 0.19
Nodes (5): SourceCharset, isCfName(), MysqlSourceReader, q(), SchemaInfo

### Community 90 - "M6 Search and Bug Lists Brief"
Cohesion: 0.15
Nodes (9): Whine Scheduler, Boolean Chart Query Builder, CSV Export Function, Quicksearch Parser, Saved Searches, M6 Search and Bug Lists Brief, CSV Export, Grouped-Count Reports (+1 more)

### Community 91 - "retentionScheduler.test.ts"
Cohesion: 0.25
Nodes (7): deleteMany, ENV_KEYS, getSystemParameterValues, load(), saved, startCapturing(), updateMany

### Community 92 - "accountRecovery.test-int.ts"
Cohesion: 0.33
Nodes (4): OPERATORS, cf(), customFields, one()

### Community 93 - "authSecurityHardening.test-int.ts"
Cohesion: 0.26
Nodes (10): base32Decode(), codeFor(), enrollAndActivate(), fourWrongTotp(), passwordLoginForMfa(), post(), STEP, T0 (+2 more)

### Community 94 - "ref_mysql2"
Cohesion: 0.05
Nodes (49): FIXTURE_DIR, fixtureDbName(), loadBugzillaFixture(), scratchDbName(), startMysqlOnceForWorker(), BRIEF_TABLES, Fixture, load() (+41 more)

### Community 95 - "Bugzilla 5.2 WebService Method Inventory (M0 task 1c)"
Cohesion: 0.15
Nodes (13): Bugzilla 5.2 WebService Method Inventory (M0 task 1c), Bugzilla::WebService::Bug, Bugzilla::WebService::BugUserLastVisit, Bugzilla::WebService::Bugzilla, Bugzilla::WebService::Classification, Bugzilla::WebService::Component, Bugzilla::WebService::FlagType, Bugzilla::WebService::Group (+5 more)

### Community 96 - "pv3 M4 — search, lists, reports, charts, requests, user pages"
Cohesion: 0.15
Nodes (12): Checklist, Progress log, pv3 M4 — search, lists, reports, charts, requests, user pages, Scope and reference, Slice order, Wave 1 — request queue (2026-11-25), Wave 2 — most-frequently-reported (2026-11-25), Wave 3 — bug list feeds (2026-11-25) (+4 more)

### Community 97 - "accountRecovery.test-int.ts"
Cohesion: 0.09
Nodes (27): TestUser, changeEmail(), failLogins(), login(), loginAsAdmin(), mailTo(), post(), T0 (+19 more)

### Community 99 - "M2 Importer Implementation Brief"
Cohesion: 0.18
Nodes (9): Bugzilla 5 Test Fixture, Golden Import Snapshot, ImportMap Id Mapping, Import Report, M2 Importer Implementation Brief, M2 Outcome Notes, Import Preflight Checks, Source Charset Modes (+1 more)

### Community 100 - "openapi.test-int.ts"
Cohesion: 0.33
Nodes (4): @apidevtools/swagger-parser@^13.1.0, collectEnumValues(), EXPECTED, @apidevtools/swagger-parser

### Community 101 - "authRepository.ts"
Cohesion: 0.10
Nodes (37): applyRegistrationPolicy(), Complexity, COMPLEXITY_RULES, configuredComplexity(), loginPasswordNeedsChange(), parseRegexpParam(), sessionCookieSettings(), activateUser() (+29 more)

### Community 102 - "M5 — Mail"
Cohesion: 0.33
Nodes (6): M5 — Mail, Wave 23 (depends on 82), Wave 24 (depends on 83–87), Wave 25 (depends on 88), Wave 26 (depends on 89), Wave 27 (depends on 90–93)

### Community 103 - "depTree.test-int.ts"
Cohesion: 0.36
Nodes (7): configureDot(), link(), makeBugs(), makeFakeDot(), restrictedDependencyFixture(), threeLevelChain(), twoDeepChain()

### Community 104 - "bugs/page.tsx"
Cohesion: 0.16
Nodes (15): BugRow, MassChangeTable(), PRIORITIES, BugListPage(), BuglistPreferences, columnsParam(), resolveColumns(), resolveSort() (+7 more)

### Community 105 - "userPreferenceRepository.ts"
Cohesion: 0.07
Nodes (43): CORE_GROUPS, ensureCoreGroups(), runSeed(), BUG_SELECT, listPersonalBugs(), listPersonalRequests(), listPersonalVotes(), Paged (+35 more)

### Community 107 - "UnauthorizedError"
Cohesion: 0.14
Nodes (21): INVALID_CREDENTIALS, isLocalAccount(), signInDirectoryAccount(), authenticateRadius(), loginInput, RadiusConfig, attribute(), hidePassword() (+13 more)

### Community 109 - "reports/page.tsx"
Cohesion: 0.13
Nodes (16): GROUP_BY_FIELDS, Report, ReportGroup, ReportsPage(), SavedSearch, TabularPage, TabularTable, TimeReport (+8 more)

### Community 110 - "compilerOptions"
Cohesion: 0.18
Nodes (10): compilerOptions, allowJs, incremental, jsx, moduleResolution, plugins, exclude, extends (+2 more)

### Community 111 - "tree/page.tsx"
Cohesion: 0.50
Nodes (4): BugTreePage(), DependencyTree, TreeBranch(), TreeNode

### Community 113 - "booleanChart.ts"
Cohesion: 0.16
Nodes (16): BooleanChartGroup, BugWhere, ChartField, compileCondition(), compileConditionLeaf(), compileCustomCondition(), conditionSchema, customEqualsLeaf() (+8 more)

### Community 114 - "search/page.tsx"
Cohesion: 0.08
Nodes (21): config, AttachmentPage(), SiblingPatch, ToolAttachment, ToolsResponse, BugRow, RunSavedSearchPage(), AdvancedSearchForm() (+13 more)

### Community 115 - "services.test-int.ts"
Cohesion: 0.06
Nodes (28): mysql-memory-server@^1.17.0, SEED_PASSWORD, bootStandalone(), bootWorkerDb(), defaultDeps, MySQLDB, resolveWorkerId(), schemaNameForWorker() (+20 more)

### Community 116 - "ldapClient.test.ts"
Cohesion: 0.33
Nodes (12): encodeLength(), enumerated(), ldapMessage(), ldapResult(), octetString(), parseChildren(), parseTlv(), SearchEvent (+4 more)

### Community 117 - "nav/registry.ts"
Cohesion: 0.36
Nodes (6): navItems, loadNavItems(), NavItemModule, navItemsFor(), NavAudience, NavItem

### Community 118 - "M1–M8 task index (from `docs/plans/pv3-019-parallel-plan.md`)"
Cohesion: 0.20
Nodes (10): M0 — Specification and harnesses (tasks 1–7), M1–M8 task index (from `docs/plans/pv3-019-parallel-plan.md`), M1 — Security and data model (tasks 8–21), M2 — Admin configuration (tasks 22–44), M3 — Bug features (tasks 45–63), M4 — Search, lists and reports (tasks 64–82), M5 — Mail (tasks 83–94), M6 — API contracts (tasks 95–107) (+2 more)

### Community 119 - "server/package.json"
Cohesion: 0.17
Nodes (14): @fastify/cookie@^11.1.3, devDependencies, @types/bcrypt@^6.0.0, @types/nodemailer@^8.0.2, typescript@^5.9.3, vitest@^5.0.5, typescript, vitest (+6 more)

### Community 120 - "M2 — Admin configuration"
Cohesion: 0.29
Nodes (7): M2 — Admin configuration, Wave 10 (depends on 33–39), Wave 11 (depends on 40, 41), Wave 12 (depends on 42, 43), Wave 7 (depends on 21; uses task 6), Wave 8 (depends on 22–29), Wave 9 (depends on 30–32)

### Community 121 - "compilerOptions"
Cohesion: 0.20
Nodes (9): compilerOptions, esModuleInterop, forceConsistentCasingInFileNames, module, moduleResolution, noEmit, skipLibCheck, strict (+1 more)

### Community 122 - "bugs/[id]/page.tsx"
Cohesion: 0.06
Nodes (47): dependencies, next@^16.4.6, react@^19.3.1, react-dom@^19.3.1, CustomFieldInputs(), Comment(), CommentBody(), CommentData (+39 more)

### Community 123 - "bugzilla-5.2-matrix.md"
Cohesion: 0.22
Nodes (4): Bugzilla 5.2 Reference Inventory — CGI Scripts, email_in.pl, and User Settings, Root CGI scripts and email_in.pl, Row counts, User setting definitions

### Community 124 - "buildCustomFieldsSchema.test.ts"
Cohesion: 0.20
Nodes (10): buildCustomFieldsSchema(), isClear(), all, create(), due, flag, tags, team (+2 more)

### Community 125 - "Typezilla"
Cohesion: 0.22
Nodes (3): Bugzilla 5 Importer, Custom Fields, Typezilla

### Community 126 - "standardReportRepository.ts"
Cohesion: 0.16
Nodes (16): DuplicateReport, duplicateReport(), DuplicateReportQuery, DuplicateRow, DuplicateSort, EXCEPT_RESOLUTIONS, FULLY_EXCLUDED_STATUSES, PARTLY_EXCLUDED_STATUSES (+8 more)

### Community 127 - "locale.test.ts"
Cohesion: 0.50
Nodes (3): NOW, sent, state

### Community 128 - "collectstats.ts"
Cohesion: 0.15
Nodes (15): CollectResult, collectStats(), isRealCalendarDate(), lockName(), OLD_DATASETS, OPEN_DATASETS, RESOLVED_DATASETS, runCollection() (+7 more)

### Community 129 - "canSeeBug"
Cohesion: 0.15
Nodes (14): M1 — Security and data model, Wave 2 (depends on 3, 5, 7), Wave 3 (depends on 8–13), Wave 4 (depends on 14, 15), Wave 5 (depends on 17), Wave 6 (depends on 16–20), BugVisibilityContext, canSeeBug() (+6 more)

### Community 130 - "resolveRecipients"
Cohesion: 0.20
Nodes (9): Context for the executing session, Execution notes for the orchestrating session, The plan, Typezilla Parallel Plan — Full Bugzilla Parity (pv2), Wave 1 (parallel — all red tests + recon; no two tasks touch the same file), Wave 2 (depends on 1 — green for wave-1 behaviors; builders need their red tests to exist), Wave 4 (depends on 3), Wave 5 (depends on 4 and on the task-8 recon report) (+1 more)

### Community 131 - "FlagType"
Cohesion: 0.32
Nodes (8): FlagType, Component, Named, Bug, Fragment summary, Owning-task mapping (plan `docs/plans/pv3-019-parallel-plan.md`), Summary, Transport surface notes

### Community 133 - "server.ts"
Cohesion: 0.21
Nodes (6): StartOptions, startServer(), Running, flushMailQueue, Running, startRetentionScheduler

### Community 134 - "permissionRepository.ts"
Cohesion: 0.07
Nodes (42): runMailBeforeSendHooks(), BugChange, assertAttachmentSize(), assertAttachmentVisible(), authorizeAttachmentEdit(), deleteAttachment(), FIELD_NAMES, isAdminMember() (+34 more)

### Community 135 - "releaseCheck.ts"
Cohesion: 0.29
Nodes (9): CacheConfig, cacheGet(), cacheKey(), cacheSet(), exchange(), pickServer(), fetchText(), lastAttempt (+1 more)

### Community 136 - "exports"
Cohesion: 0.15
Nodes (13): exports, ./charts/tabularReport, ./i18n, ./import/xml, ./params, ./patch, ./permissions, ./permissions/bugVisibility (+5 more)

### Community 137 - "Typezilla Status"
Cohesion: 0.29
Nodes (4): Ops 015 Harness and Hygiene, Phase 5 Cost Results, Parallel Integration Suite, Per-worker Database Schemas

### Community 138 - "Custom Field EAV Storage"
Cohesion: 0.29
Nodes (5): M3 Custom Fields, Runtime Zod Schema Builder, Custom Field EAV Storage, M3 Custom Fields Implementation Brief, M3 Outcome Notes

### Community 139 - "shadowDb.ts"
Cohesion: 0.15
Nodes (15): registerInfraEffects(), INFRA_PARAMS, InfraParams, loadInfraParams(), perRequest, readInfraParams(), clients, closeShadowClients() (+7 more)

### Community 140 - "bugsToCSV"
Cohesion: 0.21
Nodes (6): bugsToCSV(), cell(), RFC-4180, cell, RFC-4180, RFC-4180

### Community 142 - "M0-M1 Implementation Plan"
Cohesion: 0.29
Nodes (5): M0-M1 Implementation Brief, mysql-memory-server Integration Testing, BugActivity Audit Rows, M0-M1 Implementation Plan, truncateAll Per-test Reset

### Community 143 - "install.sh"
Cohesion: 0.52
Nodes (6): die(), info(), prompt(), install.sh script, success(), warn()

### Community 145 - "allowBuilds"
Cohesion: 0.29
Nodes (6): allowBuilds, bcrypt, esbuild, prisma, @prisma/engines, packages

### Community 146 - "createTaxonomy"
Cohesion: 0.04
Nodes (56): createComponent(), createTaxonomy(), insertBug(), makeBugs(), setup(), authorOwnsAttachment(), editorAuthoredAttachmentOnOthersBug(), insertAttachment() (+48 more)

### Community 147 - "API contract harness (Bugzilla 5.2 parity)"
Cohesion: 0.33
Nodes (5): API contract harness (Bugzilla 5.2 parity), Fixtures, Layout, Recording fixtures from the live 5.2 reference, Running the replay (offline, deterministic)

### Community 148 - "M6 — API contracts"
Cohesion: 0.29
Nodes (7): M6 — API contracts, Wave 28 (depends on 94; extends task 2), Wave 29 (depends on 95–99), Wave 30 (depends on 100), Wave 31 (depends on 102, 103), Wave 32 (depends on 104, 105), Wave 33 (depends on 101, 106)

### Community 149 - "Typezilla Parallel Plan — Full Bugzilla 5.2 Parity (pv3)"
Cohesion: 0.11
Nodes (18): M0 — Specification and harnesses, M4 — Search, lists and reports, M7 — Importer and XML completeness, M8 — Final checks, Risks and mitigations, Rules for every subagent prompt, Scope and acceptance criteria, Typezilla Parallel Plan — Full Bugzilla 5.2 Parity (pv3) (+10 more)

### Community 150 - "markdown.ts"
Cohesion: 0.31
Nodes (10): codeToken(), escapeHtml(), isBlockStart(), renderBlocks(), renderCommentMarkdown(), renderInline(), renderLinks(), stripDangerousMarkup() (+2 more)

### Community 152 - "M3 — Bug features"
Cohesion: 0.29
Nodes (7): M3 — Bug features, Wave 13 (depends on 44), Wave 14 (depends on 45–52), Wave 15 (depends on 53), Wave 16 (depends on 56–59), Wave 17 (depends on 60), Wave 18 (depends on 54–62)

### Community 154 - "scripts"
Cohesion: 0.40
Nodes (5): scripts, dev, import, seed, test:integration

### Community 155 - "Importer fidelity harness (M0 task 3)"
Cohesion: 0.40
Nodes (4): Current state: MINIMAL DEV FIXTURE (intentionally red), Importer fidelity harness (M0 task 3), Regenerating the reference dump, Running

### Community 157 - "Bugzilla 5.2 Parity Matrix — Index"
Cohesion: 0.40
Nodes (5): Assessment progress, Bugzilla 5.2 Parity Matrix — Index, Owning milestone/task explanation, Scope definitions, Status of this index

### Community 158 - "seeAlsoUpdate.test-int.ts"
Cohesion: 0.24
Nodes (4): authHeaders(), editorFixture(), getBug(), putBug()

### Community 159 - "chartData.test.ts"
Cohesion: 0.40
Nodes (3): ChartInput, ChartLogic, Point

### Community 160 - "scheduler.ts"
Cohesion: 0.16
Nodes (21): Session, getPreferencesForUsers(), buildWhineMail(), claimTick(), MAIL_COLUMNS, nagStaleAssignees(), periodSlot(), releaseTick() (+13 more)

### Community 161 - "server/tsconfig.json"
Cohesion: 0.50
Nodes (3): extends, include, ../../tsconfig.base.json

### Community 163 - "catalogReferences.test.ts"
Cohesion: 0.31
Nodes (7): FeatureCatalog, loadFeatureCatalogs(), mergeFeatureCatalogs(), here, referencedKeys(), SRC_ROOTS, tsFiles()

### Community 164 - "M7 Notifications Brief"
Cohesion: 0.50
Nodes (3): Bugmail Composer, Email Preferences, M7 Notifications Brief

### Community 165 - "quicksearch.ts"
Cohesion: 0.13
Nodes (24): clausesToConditions(), clauseToConditions(), defaultWords(), EXEC_FIELD_MAP, EXECUTABLE_FIELDS, FIELD_MAP, fieldSyntax(), OPERATOR_SYMBOLS (+16 more)

### Community 166 - "shared/tsconfig.json"
Cohesion: 0.50
Nodes (3): extends, include, ../../tsconfig.base.json

### Community 177 - "fidelity.test-int.ts"
Cohesion: 0.29
Nodes (4): SQL_PATH, statusMappings, targetRows(), targetTables()

### Community 179 - "specific/page.tsx"
Cohesion: 0.29
Nodes (7): BugRow, CLOSED_STATUSES, Comment, commentWordsMatch(), MetaProduct, OPEN_STATUSES, SpecificBugSearchPage()

### Community 181 - "customFieldsParity.test-int.ts"
Cohesion: 0.38
Nodes (4): adminPost(), authed(), LARGE, mkController()

### Community 184 - "bugTemplates.ts"
Cohesion: 0.38
Nodes (5): BugDescriptionInput, formatBugDescription(), GUIDED_PLACEHOLDER_KEYS, GUIDED_SECTIONS, meaningful()

### Community 185 - "series.ts"
Cohesion: 0.19
Nodes (26): chartData(), createSeries(), deleteSeries(), getSeries(), isAdmin(), isSubscribed(), listCategories(), listSeries() (+18 more)

### Community 186 - "fieldValues.ts"
Cohesion: 0.38
Nodes (5): EDITABLE_FIELD_NAMES, EditableFieldName, editableFieldNameSchema, FieldValueInput, fieldValueInputSchema

### Community 187 - "customFieldRoutes.test-int.ts"
Cohesion: 0.40
Nodes (4): authed(), mk(), mkSelect(), useValue()

### Community 191 - "buglistLongFormat.ts"
Cohesion: 0.13
Nodes (21): listAllBugs(), buglistLongFormatRoutes(), longFormatQuery, parseLongFormatChart(), buglistTimeSummaryRoutes(), parseTimeSummaryChart(), timeSummaryQuery, id (+13 more)

## Knowledge Gaps
- **55 isolated node(s):** `RFC-4514`, `RFC-4515`, `RFC-2865`, `../../tsconfig.base.json`, `RFC-4180` (+50 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 1573 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **24 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `prisma` connect `src/db.ts` to `collectstats.ts`, `middleware/auth.ts`, `NotFoundError`, `ForbiddenError`, `rest.ts`, `buglistFormats.ts`, `permissionRepository.ts`, `flagRepository.ts`, `ref_vitest`, `NotFoundError`, `shadowDb.ts`, `commentRepository.ts`, `errors.ts`, `workflowRepository.ts`, `cli.ts`, `createTaxonomy`, `paramAuth.ts`, `repairs.ts`, `compat.ts`, `createUser`, `importWriters.ts`, `run.ts`, `BooleanChart`, `seeAlsoUpdate.test-int.ts`, `scheduler.ts`, `buglistPreferencesRepository.ts`, `flagTypeAdmin.test-int.ts`, `importRun.ts`, `mfaRepository.ts`, `bugExportRepository.ts`, `context.ts`, `fidelity.test-int.ts`, `extensions/registry.ts`, `timeTracking.test-int.ts`, `customFieldsParity.test-int.ts`, `siteParams.ts`, `bugUserLastVisitRepository.ts`, `series.ts`, `customFieldRoutes.test-int.ts`, `recoveryCounter.test-int.ts`, `mfaPolicy.test-int.ts`, `requestQueueRepository.ts`, `buglistLongFormat.ts`, `seeAlsoRepository.ts`, `mailQueueRetention.ts`, `createGroupRow`, `requireAuth`, `mfaPersistence.test-int.ts`, `migration20-parity-fields.test-int.ts`, `bugRepository.ts`, `authSecurityHardening.test-int.ts`, `authSecurityHardening.test-int.ts`, `accountRecovery.test-int.ts`, `authRepository.ts`, `depTree.test-int.ts`, `userPreferenceRepository.ts`, `UnauthorizedError`, `services.test-int.ts`, `standardReportRepository.ts`?**
  _High betweenness centrality (0.092) - this node is a cross-community bridge._
- **Are the 11 inferred relationships involving `insertBug()` (e.g. with `makeBug()` and `makeBug()`) actually correct?**
  _`insertBug()` has 11 INFERRED edges - model-reasoned connections that need verification._
- **What connects `RFC-4514`, `RFC-4515`, `RFC-2865` to the rest of the system?**
  _55 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `NotFoundError` be split into smaller, more focused modules?**
  _Cohesion score 0.10303030303030303 - nodes in this community are weakly interconnected._
- **Why does `canSeeBug()` connect `canSeeBug` to `permissionRepository.ts`, `standardReportRepository.ts`, `commentRepository.ts`, `Typezilla Parallel Plan — Full Bugzilla 5.2 Parity (pv3)`, `M1–M8 task index (from `docs/plans/pv3-019-parallel-plan.md`)`, `run.ts`?**
  _High betweenness centrality (0.029) - this node is a cross-community bridge._
- **Should `middleware/auth.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.08961593172119488 - nodes in this community are weakly interconnected._
- **Why does `ValidationError` connect `bugRepository.ts` to `collectstats.ts`, `NotFoundError`, `middleware/auth.ts`, `ForbiddenError`, `rest.ts`, `buglistFormats.ts`, `permissionRepository.ts`, `flagRepository.ts`, `src/db.ts`, `NotFoundError`, `commentRepository.ts`, `errors.ts`, `workflowRepository.ts`, `tabularReport.ts`, `createTaxonomy`, `paramAuth.ts`, `repairs.ts`, `compat.ts`, `createUser`, `buglistPreferencesRepository.ts`, `flagTypeAdmin.test-int.ts`, `mfaRepository.ts`, `series.ts`, `bugUserLastVisitRepository.ts`, `buglistLongFormat.ts`, `seeAlsoRepository.ts`, `createGroupRow`, `requireAuth`, `authRepository.ts`, `depTree.test-int.ts`, `userPreferenceRepository.ts`?**
  _High betweenness centrality (0.028) - this node is a cross-community bridge._