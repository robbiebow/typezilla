# Graph Report - typezilla  (2026-11-28)

## Corpus Check
- 814 files · ~553,248 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 12 file(s) not represented in the graph (top: (none) 6, .example 2, .toml 1)

## Summary
- 4665 nodes · 13927 edges · 190 communities (167 shown, 23 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 313 edges (avg confidence: 0.9)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `8837126e`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- compat.ts
- ValidationError
- releaseCheck.ts
- import/cli.ts
- ref_vitest
- fixtures.ts
- seeAlsoRepository.ts
- firstParam
- actions.ts
- systemParameterRepository.ts
- NotFoundError
- ForbiddenError
- e2e/helpers.ts
- bugUserLastVisitRepository.ts
- xml.ts
- bugRepository.ts
- tabularReport.ts
- createTaxonomy
- lookupMap
- ReportBuilder
- shared/package.json
- paramAuth.ts
- repairs.ts
- bugs.ts
- rest.ts
- createUser
- importWriters.ts
- m5.ts
- whineParity.test-int.ts
- ldap.ts
- updateBug
- t.ts
- mysqlReader.ts
- mysql
- web/package.json
- attachmentTools.ts
- importRun.ts
- attachmentTools.ts
- dependencies
- mfaRepository.ts
- 2026-11-20 — M0 Wave 1
- dependencyRepository.ts
- ldapClient.ts
- api.ts
- seriesRepository.ts
- writers/taxonomy.ts
- workflow.ts
- api.ts
- routes/auth.ts
- extensions/registry.ts
- server.ts
- services.test-int.ts
- import/cli.ts
- xmlReader.ts
- bz52.web
- Typezilla Rebuild Plan
- transform/groups.ts
- next
- MysqlSourceReader
- recorder.ts
- ldapClient.test.ts
- m1Attachments.test.ts
- schemas/customFields.ts
- errors.ts
- workflow/index.ts
- canSeeBug
- Bugzilla 5.2 Parameter Inventory (Reference Only)
- mailQueueRetention.test-int.ts
- schemas/auth.ts
- exports
- csv.properties.test.ts
- package.json
- bugmail.ts
- subpathExports.test.ts
- cadence.ts
- steps
- buildCustomFieldsSchema.test.ts
- siteParams.ts
- run.ts
- buglistFormats.ts
- mfa.test-int.ts
- Typezilla Status
- adminUsers.test.ts
- emailPreferenceRepository.ts
- bugmailParityPreferences.test.ts
- booleanChartCustomFields.test.ts
- parse.ts
- mfaLockEnforcement.test-int.ts
- dataDriven.ts
- bugVisibility.test.ts
- M6 Search and Bug Lists Brief
- accountRecovery.test-int.ts
- resolveRecipients
- permissions/index.ts
- writers/m4.ts
- Bugzilla 5.2 WebService Method Inventory (M0 task 1c)
- pv3 M4 — search, lists, reports, charts, requests, user pages
- timeTracking.test-int.ts
- scheduler.ts
- M2 Importer Implementation Brief
- fidelity.test-int.ts
- UnauthorizedError
- bugmailDigest.test.ts
- massChangeRepository.ts
- bugs/page.tsx
- userPreferenceRepository.ts
- bugmailTimeRedaction.test.ts
- voteSearch.test-int.ts
- bugmailVisibility.test.ts
- reports/page.tsx
- compilerOptions
- privateOnlyBugmail.test.ts
- impersonation.test.ts
- booleanChart.ts
- ProductGroupControlRecord
- ref_mysql2
- pv2-018 Task 23 — Bugzilla REST v1 compatibility layer
- nav/registry.ts
- M1–M8 task index (from `docs/plans/pv3-019-parallel-plan.md`)
- server/package.json
- BugStatus
- compilerOptions
- M2 — Admin configuration
- bugzilla-5.2-matrix.md
- params/registry.ts
- Typezilla
- schemas/bug.ts
- ref_node_fs
- M6 — API contracts
- M3 — Bug features
- envAuth.ts
- FlagType
- buglistTimeSummary.test-int.ts
- schemas/flag.ts
- chartData.ts
- mysql2@^3.24.6
- workflowRepository.ts
- Typezilla Status
- Custom Field EAV Storage
- @fastify/cookie
- flagRepository.ts
- @fastify/rate-limit
- M0-M1 Implementation Plan
- install.sh
- @fastify/swagger
- allowBuilds
- @prisma/adapter-mariadb
- API contract harness (Bugzilla 5.2 parity)
- zod@^4.6.7
- Typezilla Parallel Plan — Full Bugzilla 5.2 Parity (pv3)
- migration29-user-locale.test-int.ts
- migration31-auth-provider.test-int.ts
- bugmailParityAlternatives.test.ts
- markdown.ts
- scripts
- Importer fidelity harness (M0 task 3)
- whineParity.test-int.ts
- Bugzilla 5.2 Parity Matrix — Index
- 2. Cross-cutting shape deltas (the expensive ones)
- chartData.test.ts
- scheduler.ts
- server/tsconfig.json
- BugVote Model
- M4 — Search, lists and reports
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
- seeAlsoUpdate.test-int.ts
- booleanChart.properties.test.ts
- schemas/comment.ts
- enabled.test.ts
- Typezilla Parallel Plan — Full Bugzilla Parity (pv2)
- group.ts
- depTree.test-int.ts
- ForbiddenError
- fieldValues.ts
- openapi.test-int.ts
- infra/params.ts
- migration20-parity-fields.test-int.ts
- tabularReport.test.ts
- mail.test.ts

## God Nodes (most connected - your core abstractions)
1. `createUser()` - 239 edges
2. `prisma` - 237 edges
3. `createTaxonomy()` - 200 edges
4. `insertBug()` - 175 edges
5. `ValidationError` - 161 edges
6. `createGroupRow()` - 144 edges
7. `NotFoundError` - 139 edges
8. `buildApp()` - 136 edges
9. `addToGroup()` - 122 edges
10. `createApiKeyFor()` - 110 edges

## Surprising Connections (you probably didn't know these)
- `Remaining review follow-ups` --references--> `BugChildTable`  [INFERRED]
  docs/plans/pv3-019-execution.md → apps/server/src/sanity/queries.ts
- `Remaining review follow-ups` --references--> `BugIdColumn`  [INFERRED]
  docs/plans/pv3-019-execution.md → apps/server/src/sanity/queries.ts
- `M3 task 53 + 52 — schema slice and importer M3 (2026-11-22)` --references--> `toApiBug()`  [INFERRED]
  docs/plans/pv3-019-execution.md → apps/server/src/repositories/bugRepository.ts
- `M3 hardening wave and milestone gate (2026-11-25)` --references--> `activityEntry()`  [INFERRED]
  docs/plans/pv3-019-execution.md → apps/server/src/repositories/activity.ts
- `pv3 M4 — wave 1 (2026-11-25)` --references--> `canViewBugRow()`  [INFERRED]
  docs/plans/pv3-019-execution.md → apps/server/src/repositories/permissionRepository.ts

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

## Communities (190 total, 23 thin omitted)

### Community 0 - "compat.ts"
Cohesion: 0.11
Nodes (43): listActivity(), AttachmentUpload, readAttachmentUpload(), body(), bugNames(), COMPAT_COLUMNS, compatRoutes(), parseIdOrAlias() (+35 more)

### Community 1 - "ValidationError"
Cohesion: 0.10
Nodes (31): addCustomFieldOption(), afterValue(), assertField(), assertProductsExist(), assertVisibilityControl(), beforeValue(), CustomFieldOptionPatch, customFieldOptionPatchSchema (+23 more)

### Community 2 - "releaseCheck.ts"
Cohesion: 0.26
Nodes (10): CacheConfig, cacheGet(), cacheKey(), cacheSet(), exchange(), pickServer(), InfraParams, fetchText() (+2 more)

### Community 3 - "import/cli.ts"
Cohesion: 0.07
Nodes (32): existing(), EXPECTED_CHARSET, ids(), PreflightIssue, PreflightResult, runPreflight(), COLUMN_ALTERNATES, OPTIONAL_FIELDDEFS_COLUMNS (+24 more)

### Community 4 - "ref_vitest"
Cohesion: 0.05
Nodes (38): buildApp(), firstHeader(), loggerConfig(), normalize(), resolveClientIp(), loginAs(), fixtureSql(), attachmentFixture() (+30 more)

### Community 5 - "fixtures.ts"
Cohesion: 0.06
Nodes (25): addComponentWatch(), ComponentWatcherRef, ComponentWatchListRow, createComponent(), createProduct(), createSessionFor(), createVersion(), Taxonomy (+17 more)

### Community 6 - "seeAlsoRepository.ts"
Cohesion: 0.15
Nodes (34): applyCreateParams(), createBug(), paramFlag(), paramText(), addSeeAlsoUrl(), applyCreateSeeAlso(), assertCanEditAll(), BugLock (+26 more)

### Community 7 - "firstParam"
Cohesion: 0.07
Nodes (81): ActivatePage(), Classification, ClassificationsPage(), CustomFieldsPage(), Named, FlagTypesPage(), Keyword, KeywordsPage() (+73 more)

### Community 8 - "actions.ts"
Cohesion: 0.05
Nodes (77): CommentData, DELIVERY_LABEL_KEYS, DELIVERY_SETTINGS, eventLabel(), MATRIX_EVENT_ROWS, ROLE_COLUMNS, ROLE_KEYS, UserPreference (+69 more)

### Community 9 - "systemParameterRepository.ts"
Cohesion: 0.05
Nodes (57): adapter, CORE_GROUPS, ensureCoreGroups(), primary, prisma, runSeed(), clearSentMails(), getSentMails() (+49 more)

### Community 10 - "NotFoundError"
Cohesion: 0.06
Nodes (80): ConflictError, NotFoundError, mapAliasConflict(), createClassification(), deleteClassification(), listClassifications(), updateClassification(), assertComponent() (+72 more)

### Community 11 - "ForbiddenError"
Cohesion: 0.05
Nodes (75): HttpError, showsDebug(), ActivityRow, AttachmentRow, CommentRow, findBug(), isInsider(), loadBugExport() (+67 more)

### Community 12 - "e2e/helpers.ts"
Cohesion: 0.09
Nodes (12): getActivationToken(), ADMIN, API, loginAs(), PASSWORD, USER, bugIds, createdBugs (+4 more)

### Community 13 - "bugUserLastVisitRepository.ts"
Cohesion: 0.27
Nodes (15): assertInvolved(), BUG_SELECT, BugUserLastVisitRow, getLastVisit(), getLastVisits(), insiderEmails(), listLastVisits(), recordLastVisit() (+7 more)

### Community 14 - "xml.ts"
Cohesion: 0.09
Nodes (35): ATTACHMENT_CONTAINERS, ATTACHMENT_SCALARS, AttachmentRow, BUG_CONTAINERS, BUG_SCALARS, BugRow, buildTree(), CcRow (+27 more)

### Community 15 - "bugRepository.ts"
Cohesion: 0.04
Nodes (79): applyCcs(), bugIdFromField(), CommittedEmailIn, EmailActor, EmailInResult, KNOWN_FIELDS, parsePrivateFlag(), processEmailMessage() (+71 more)

### Community 16 - "tabularReport.ts"
Cohesion: 0.13
Nodes (27): parseChart(), tabularQuery, tabularReportRoutes(), RFC-4180, aggregateRows(), chartHeight(), crc32(), CRC_TABLE (+19 more)

### Community 17 - "createTaxonomy"
Cohesion: 0.03
Nodes (101): addToGroup(), createGroupRow(), createTaxonomy(), insertBug(), setControl(), decoyFixture(), file(), file() (+93 more)

### Community 18 - "lookupMap"
Cohesion: 0.14
Nodes (20): FlagRow, FlagTargetRow, FlagTypeRow, mapFlag(), mapFlagType(), NamedQueryRow, lookupMap(), recordMap() (+12 more)

### Community 19 - "ReportBuilder"
Cohesion: 0.06
Nodes (24): EntityCounts, ImportReport, ImportWarning, ReportBuilder, harness(), loadParamsWriter(), loadValuesTransform(), loadValuesWriter() (+16 more)

### Community 20 - "shared/package.json"
Cohesion: 0.14
Nodes (15): dependencies, zod@^4.6.7, devDependencies, fast-check@^4.10.2, @types/node@^26.6.6, typescript@^5.9.3, name, private (+7 more)

### Community 21 - "paramAuth.ts"
Cohesion: 0.10
Nodes (23): AuthProvider, fastify, FastifyInstance, getAuthProvider(), ldapEnvConfig(), parseRoleMap(), LDAP_PARAMS, RADIUS_PARAMS (+15 more)

### Community 22 - "repairs.ts"
Cohesion: 0.05
Nodes (53): errorEnvelope(), registerErrorEnvelope(), toStatus(), claimable(), createEnvTransport(), deliver(), flushMailQueue(), getTransport() (+45 more)

### Community 23 - "bugs.ts"
Cohesion: 0.07
Nodes (25): ACTIVITY_FIELD_NAMES, ActivityLookups, ActivityRow, EMAIL_FIELDS, mapActivity(), BugRow, CommentRow, BugGroupMapRow (+17 more)

### Community 24 - "rest.ts"
Cohesion: 0.04
Nodes (74): BugListQuery, listBugs(), ListBugsOptions, orderByInput(), withSeeAlso(), listComponentWatches(), removeComponentWatch(), getPreferences() (+66 more)

### Community 25 - "createUser"
Cohesion: 0.04
Nodes (46): FIXTURES_DIR, SeedContext, SEEDS, seedUser(), createApiKeyFor(), createUser(), authed(), authed() (+38 more)

### Community 26 - "importWriters.ts"
Cohesion: 0.13
Nodes (28): bugBatch(), Ctx, fetchFixtureBlob(), FIXTURE_BLOBS, importAttachments(), importBugs(), importTaxonomy(), importThroughBugs() (+20 more)

### Community 27 - "m5.ts"
Cohesion: 0.10
Nodes (20): ComponentWatchRow, EmailSettingRow, M5Rows, NamedqueryGroupMapRow, RUN_DAY_TO_ISO, runDayCadence(), runTimeHour(), UserGroupRow (+12 more)

### Community 28 - "whineParity.test-int.ts"
Cohesion: 0.04
Nodes (36): createSavedSearch(), assignBugToGroup(), createBugGroupRow(), restrictedPairFixture(), seedDueWhineOn(), authed(), cleanupProductIds, authed() (+28 more)

### Community 29 - "ldap.ts"
Cohesion: 0.12
Nodes (19): filterAttributes(), LdapFilter, matchesFilter(), parseLdapFilter(), parseOne(), unescapeValue(), values(), attribute() (+11 more)

### Community 30 - "updateBug"
Cohesion: 0.05
Nodes (25): updateBug(), createCustomField(), invalidate(), authedHeaders(), seed(), mkFields(), authHeaders(), mkFields() (+17 more)

### Community 31 - "t.ts"
Cohesion: 0.09
Nodes (22): FeatureCatalog, loadFeatureCatalogs(), mergeFeatureCatalogs(), fromAcceptLanguage(), resolveLocale(), here, referencedKeys(), SRC_ROOTS (+14 more)

### Community 32 - "mysqlReader.ts"
Cohesion: 0.18
Nodes (11): SourceCharset, OPTIONAL_SOURCE_COLUMNS, OPTIONAL_SOURCE_TABLES, SELECT_ALTERNATES, SOURCE_COLUMNS, SOURCE_KEYS, decodeText(), SourceCharset (+3 more)

### Community 33 - "mysql"
Cohesion: 0.05
Nodes (37): context, dockerfile, mailpit, mysql, DATABASE_URL, HOST, MYSQL_DATABASE, MYSQL_PASSWORD (+29 more)

### Community 34 - "web/package.json"
Cohesion: 0.12
Nodes (20): @typezilla/shared@workspace:*, devDependencies, mysql2@^3.24.6, @playwright/test@^1.64.1, @types/node@^26.6.5, @types/react@^19.3.0, @types/react-dom@^19.3.0, typescript@^5.9.3 (+12 more)

### Community 35 - "attachmentTools.ts"
Cohesion: 0.22
Nodes (13): AttachmentBaseConfig, AttachmentBaseRequest, buildAppBaseRedirect(), buildAttachmentBaseRedirect(), DEFAULT_PORTS, isAttachmentBaseHost(), sameHost(), splitHost() (+5 more)

### Community 36 - "importRun.ts"
Cohesion: 0.06
Nodes (36): FIXTURE_DIR, fixtureDbName(), loadBugzillaFixture(), failingSource(), fakeSource(), FakeSourceOptions, fullColumns(), Row (+28 more)

### Community 37 - "attachmentTools.ts"
Cohesion: 0.09
Nodes (25): byteLength(), diffPostImages(), displayPath(), escapeHtml(), fileKey(), FileState, hunkHeader(), InterdiffOptions (+17 more)

### Community 38 - "dependencies"
Cohesion: 0.12
Nodes (16): dependencies, bcrypt@^6.0.0, fastify@^5.12.7, @fastify/multipart@^10.1.5, @fastify/swagger-ui@^6.1.2, fastify-type-provider-zod@^7.0.0, nodemailer@^10.2.0, openapi-types@^12.1.3 (+8 more)

### Community 39 - "mfaRepository.ts"
Cohesion: 0.12
Nodes (35): base32Decode(), base32Encode(), generateTotpSecret(), otpauthUrl(), totpAt(), RFC-6238, verifyTotp(), verifyTotpStep() (+27 more)

### Community 40 - "2026-11-20 — M0 Wave 1"
Cohesion: 0.10
Nodes (20): 2026-11-20 — M0 Wave 1, M1 execution and first gate, M2 implementation and working gate, M3 hardening wave and milestone gate (2026-11-25), M3 task 53 + 52 — schema slice and importer M3 (2026-11-22), Next work, Next work, pv3 execution log (+12 more)

### Community 41 - "dependencyRepository.ts"
Cohesion: 0.07
Nodes (47): CodedHttpError, ValidationError, resolveUser(), assertAttachmentSize(), getAttachment(), applyCreateDependencies(), buildDirectionTree(), deepestLevel() (+39 more)

### Community 42 - "ldapClient.ts"
Cohesion: 0.15
Nodes (19): bind(), boundConnections, cacheKey(), Connection, encodeLength(), enumerated(), integer(), ldapMessage() (+11 more)

### Community 43 - "api.ts"
Cohesion: 0.05
Nodes (55): dependencies, next@^16.4.6, react@^19.3.1, react-dom@^19.3.1, CustomFieldInputs(), Comment(), CommentBody(), EDITABLE_RESOLUTIONS (+47 more)

### Community 44 - "seriesRepository.ts"
Cohesion: 0.05
Nodes (69): CollectResult, collectStats(), isRealCalendarDate(), lockName(), OLD_DATASETS, OPEN_DATASETS, RESOLVED_DATASETS, runCollection() (+61 more)

### Community 45 - "writers/taxonomy.ts"
Cohesion: 0.12
Nodes (18): mapControlValue(), diffVisibility(), GroupControlRow, mapGroupControl(), ClassificationRow, mapClassification(), Named, TaxonomyInput (+10 more)

### Community 46 - "workflow.ts"
Cohesion: 0.06
Nodes (33): BugLookups, mapBug(), mapBugTime(), attachIdFromExtraData(), CommentTagRow, mapComment(), mapCommentWorkTime(), foldEmail() (+25 more)

### Community 47 - "api.ts"
Cohesion: 0.10
Nodes (22): GET(), GET(), FORMATS, GET(), FORMATS, GET(), ImpersonationBanner(), metadata (+14 more)

### Community 48 - "routes/auth.ts"
Cohesion: 0.09
Nodes (40): applyRegistrationPolicy(), Complexity, COMPLEXITY_RULES, configuredComplexity(), loginPasswordNeedsChange(), parseRegexpParam(), sessionCookieSettings(), ldapOverrides() (+32 more)

### Community 49 - "extensions/registry.ts"
Cohesion: 0.10
Nodes (17): bugAfterUpdate, BugAfterUpdateContext, bugBeforeUpdate, BugBeforeUpdateContext, HookHandler, hooks, HookUnregister, HookVetoError (+9 more)

### Community 50 - "server.ts"
Cohesion: 0.09
Nodes (18): SEED_PASSWORD, StartOptions, startServer(), startMysqlOnce(), Running, flushMailQueue, Running, startRetentionScheduler (+10 more)

### Community 51 - "services.test-int.ts"
Cohesion: 0.12
Nodes (6): ENV_VARS, makeBug(), makeMailedBug(), PARAMS, radiusAccept(), startRadiusServer()

### Community 52 - "import/cli.ts"
Cohesion: 0.21
Nodes (12): CliDeps, errorText(), issueLines(), Out, printReport(), runCli(), Source, ImportOptions (+4 more)

### Community 53 - "xmlReader.ts"
Cohesion: 0.14
Nodes (5): defaultSource(), XmlSourceReader, DEFAULT_KEYWORD_IDS, DependencyRow, ParsedBug

### Community 54 - "bz52.web"
Cohesion: 0.09
Nodes (22): context, dockerfile, build, environment, image, tmpfs, volumes, build (+14 more)

### Community 55 - "Typezilla Rebuild Plan"
Cohesion: 0.09
Nodes (18): Permission Engine Design, Typezilla Rebuild Plan, Monorepo Layout, Test Strategy, Bug Workflow State Machine, M2 Identity and Sessions Brief, Permission Property Invariants, M3 Permission Engine Brief (+10 more)

### Community 56 - "transform/groups.ts"
Cohesion: 0.19
Nodes (13): CONTROL_VALUES, flattenGroups(), GroupGroupRow, GroupRow, mapGroup(), mapGroupName(), UserGroupRow, mapUser() (+5 more)

### Community 57 - "next"
Cohesion: 0.06
Nodes (27): config, AttachmentPage(), SiblingPatch, ToolAttachment, ToolsResponse, BugTreePage(), DependencyTree, TreeBranch() (+19 more)

### Community 58 - "MysqlSourceReader"
Cohesion: 0.22
Nodes (4): isCfName(), MysqlSourceReader, q(), SchemaInfo

### Community 59 - "recorder.ts"
Cohesion: 0.17
Nodes (14): ContractCase, ContractFixture, loadFixtures(), normalizeVolatile(), typezillaPath(), VOLATILE, VOLATILE_KEYS, ADMIN (+6 more)

### Community 60 - "ldapClient.test.ts"
Cohesion: 0.33
Nodes (12): encodeLength(), enumerated(), ldapMessage(), ldapResult(), octetString(), parseChildren(), parseTlv(), SearchEvent (+4 more)

### Community 61 - "m1Attachments.test.ts"
Cohesion: 0.23
Nodes (7): AttachmentRow, mapAttachment(), AttachmentInput, writeAttachment(), lookups, lookups, row

### Community 62 - "schemas/customFields.ts"
Cohesion: 0.10
Nodes (22): CUSTOM_FIELD_TYPES, CustomFieldInput, customFieldInputSchema, customFieldNameSchema, CustomFieldOptionInput, customFieldOptionInputSchema, CustomFieldType, customFieldTypeSchema (+14 more)

### Community 63 - "errors.ts"
Cohesion: 0.06
Nodes (47): ForbiddenError, WatchError, fastify, FastifyRequest, requireAuth(), deleteBug(), BuglistPreferences, BuglistPreferencesPatch (+39 more)

### Community 64 - "workflow/index.ts"
Cohesion: 0.18
Nodes (10): Delegation outcomes, REOPEN_TARGETS, RESOLVED_STATUSES, TRANSITIONS, validateTransition(), ValidationResult, ALL, EXPECTED (+2 more)

### Community 65 - "canSeeBug"
Cohesion: 0.24
Nodes (10): M1 — Security and data model, Wave 2 (depends on 3, 5, 7), Wave 3 (depends on 8–13), Wave 4 (depends on 14, 15), Wave 5 (depends on 17), Wave 6 (depends on 16–20), BugVisibilityContext, canSeeBug() (+2 more)

### Community 66 - "Bugzilla 5.2 Parameter Inventory (Reference Only)"
Cohesion: 0.11
Nodes (19): Bugzilla 5.2 Parameter Inventory (Reference Only), Counts, Panel: Admin (`Bugzilla/Config/Admin.pm`, sortkey 200) — 4 parameters, Panel: Advanced (`Bugzilla/Config/Advanced.pm`, sortkey 1700) — 4 parameters, Panel: Attachment (`Bugzilla/Config/Attachment.pm`, sortkey 400) — 5 parameters, Panel: Auth (`Bugzilla/Config/Auth.pm`, sortkey 300) — 14 parameters, Panel: BugChange (`Bugzilla/Config/BugChange.pm`, sortkey 500) — 7 parameters, Panel: BugFields (`Bugzilla/Config/BugFields.pm`, sortkey 600) — 10 parameters (+11 more)

### Community 67 - "mailQueueRetention.test-int.ts"
Cohesion: 0.13
Nodes (19): cutoffFor(), parseRetentionDays(), pruneMailQueue(), prunePendingDigestEntries(), pruneWhineNagState(), retentionEnabled(), runRetention(), startRetentionScheduler() (+11 more)

### Community 68 - "schemas/auth.ts"
Cohesion: 0.17
Nodes (13): activateSchema, createApiKeySchema, emailChangeSchema, forgotPasswordSchema, LoginInput, loginSchema, passwordPolicy(), RegisterInput (+5 more)

### Community 69 - "exports"
Cohesion: 0.15
Nodes (13): exports, ./charts/tabularReport, ./i18n, ./import/xml, ./params, ./patch, ./permissions, ./permissions/bugVisibility (+5 more)

### Community 70 - "csv.properties.test.ts"
Cohesion: 0.23
Nodes (6): bugsToCSV(), cell(), RFC-4180, cell, RFC-4180, RFC-4180

### Community 71 - "package.json"
Cohesion: 0.12
Nodes (17): devDependencies, typescript@^5.9.3, vitest@^5.0.5, typescript, vitest, name, packageManager, private (+9 more)

### Community 72 - "bugmail.ts"
Cohesion: 0.09
Nodes (33): runMailBeforeSendHooks(), BugChange, claimableDigest(), determineEvents(), DigestEntry, digestSchedulerEnabled(), escapeHtml(), EventType (+25 more)

### Community 73 - "subpathExports.test.ts"
Cohesion: 0.39
Nodes (4): canCast(), exceedsBudget(), remainingBudget(), shouldAutoConfirm()

### Community 74 - "cadence.ts"
Cohesion: 0.27
Nodes (7): isDue(), isoDayOfWeek(), nextDueAfter(), slotOn(), WhineScheduleSpec, daily, load()

### Community 75 - "steps"
Cohesion: 0.09
Nodes (28): runs-on, steps, jobs, e2e, security, test, name, on (+20 more)

### Community 76 - "buildCustomFieldsSchema.test.ts"
Cohesion: 0.20
Nodes (10): buildCustomFieldsSchema(), isClear(), all, create(), due, flag, tags, team (+2 more)

### Community 77 - "siteParams.ts"
Cohesion: 0.21
Nodes (12): DISPLAY_PARAMS, escapeHtml(), fastify, FastifyRequest, isAdmin(), maskEmails(), pathOf(), PUBLIC_PREFIXES (+4 more)

### Community 78 - "run.ts"
Cohesion: 0.09
Nodes (35): PreflightError, DRY_RUN_TABLES, ImportStageError, runImport(), mapCommentTags(), mapFlagTarget(), mapGroupInheritance(), planParameters() (+27 more)

### Community 79 - "buglistFormats.ts"
Cohesion: 0.06
Nodes (44): baseUrlFor(), buglistFormatRoutes(), contentType(), Format, formatQuery, FORMATS, parseChart(), REQUIRED_COLUMNS (+36 more)

### Community 80 - "mfa.test-int.ts"
Cohesion: 0.27
Nodes (9): base32Decode(), codeFor(), enrollAndActivate(), passwordLoginForMfa(), post(), STEP, T0, totpAt() (+1 more)

### Community 81 - "Typezilla Status"
Cohesion: 0.17
Nodes (11): M1 Parity Fields and Audit Completeness, M2 Bugzilla 5 Importer, M4 Reports and Whining, M5 Voting, Post-v1 Implementation Plan, M4 Outcome Notes, M4 Reports and Whining Brief, M5 Review Follow-ups (+3 more)

### Community 82 - "adminUsers.test.ts"
Cohesion: 0.25
Nodes (6): ADMIN, adminSession, db, inject(), plebSession, USER

### Community 83 - "emailPreferenceRepository.ts"
Cohesion: 0.14
Nodes (19): assertMatrixCellKey(), getMatrixPreference(), isGlobalEvent(), isMatrixEvent(), legacyEventName(), MATRIX_CELLS, matrixCellKey(), saveMatrixPreference() (+11 more)

### Community 84 - "bugmailParityPreferences.test.ts"
Cohesion: 0.18
Nodes (7): events, EVT, getPreferencesForUsers, REL, roles, sendMail, state

### Community 85 - "booleanChartCustomFields.test.ts"
Cohesion: 0.14
Nodes (12): booleanChartSchema, CHART_FIELDS, compileChart(), OPERATORS, one(), single(), one(), single() (+4 more)

### Community 86 - "parse.ts"
Cohesion: 0.18
Nodes (20): EmailCliDeps, Out, runEmailCli(), RFC-2822, collectParts(), decodeAttachmentBody(), decodeQuotedPrintable(), decodeText() (+12 more)

### Community 87 - "mfaLockEnforcement.test-int.ts"
Cohesion: 0.26
Nodes (10): base32Decode(), codeFor(), enrollAndActivate(), lockOutViaWrongTotp(), passwordLoginForMfa(), post(), STEP, T0 (+2 more)

### Community 88 - "dataDriven.ts"
Cohesion: 0.19
Nodes (11): DEFAULT_WORKFLOW, ParsedWorkflowDefinition, statusDefSchema, transitionDefSchema, transitionMatrix(), validateWorkflowDefinition(), WorkflowDefinition, workflowDefinitionSchema (+3 more)

### Community 89 - "bugVisibility.test.ts"
Cohesion: 0.24
Nodes (5): VisibilityControl, CONTROL_VALUES, distinctIds(), groupsAndOutsideUser(), userIdOutsideGroups()

### Community 90 - "M6 Search and Bug Lists Brief"
Cohesion: 0.15
Nodes (9): Whine Scheduler, Boolean Chart Query Builder, CSV Export Function, Quicksearch Parser, Saved Searches, M6 Search and Bug Lists Brief, CSV Export, Grouped-Count Reports (+1 more)

### Community 91 - "accountRecovery.test-int.ts"
Cohesion: 0.36
Nodes (7): changeEmail(), failLogins(), login(), loginAsAdmin(), mailTo(), post(), T0

### Community 92 - "resolveRecipients"
Cohesion: 0.12
Nodes (11): ComponentWatcher, RecipientOptions, resolveRecipients(), sendMail, state, bug, recipientsFor(), bug (+3 more)

### Community 93 - "permissions/index.ts"
Cohesion: 0.18
Nodes (13): canConfirmBug(), canEditBug(), canEnterBug(), ControlFlag, Controls, GroupIds, hasFlag(), isMemberOf() (+5 more)

### Community 94 - "writers/m4.ts"
Cohesion: 0.24
Nodes (17): asUtcDate(), BugUserLastVisitRow, CategoryGroupMapRow, NamedqueryFooterLinkRow, NamedqueryGroupMapRow, ProfileSettingRow, SeriesDataRow, seriesDate() (+9 more)

### Community 95 - "Bugzilla 5.2 WebService Method Inventory (M0 task 1c)"
Cohesion: 0.15
Nodes (13): Bugzilla 5.2 WebService Method Inventory (M0 task 1c), Bugzilla::WebService::Bug, Bugzilla::WebService::BugUserLastVisit, Bugzilla::WebService::Bugzilla, Bugzilla::WebService::Classification, Bugzilla::WebService::Component, Bugzilla::WebService::FlagType, Bugzilla::WebService::Group (+5 more)

### Community 96 - "pv3 M4 — search, lists, reports, charts, requests, user pages"
Cohesion: 0.12
Nodes (15): Checklist, M4 gate — PASS (2026-11-27), Progress log, pv3 M4 — search, lists, reports, charts, requests, user pages, Scope and reference, Slice order, Wave 1 — request queue (2026-11-25), Wave 2 — most-frequently-reported (2026-11-25) (+7 more)

### Community 97 - "timeTracking.test-int.ts"
Cohesion: 0.22
Nodes (5): Actor, actor(), NULL_TIMES, setupAccess(), TIME_FIELDS

### Community 99 - "M2 Importer Implementation Brief"
Cohesion: 0.18
Nodes (9): Bugzilla 5 Test Fixture, Golden Import Snapshot, ImportMap Id Mapping, Import Report, M2 Importer Implementation Brief, M2 Outcome Notes, Import Preflight Checks, Source Charset Modes (+1 more)

### Community 100 - "fidelity.test-int.ts"
Cohesion: 0.29
Nodes (4): SQL_PATH, statusMappings, targetRows(), targetTables()

### Community 101 - "UnauthorizedError"
Cohesion: 0.13
Nodes (22): INVALID_CREDENTIALS, isLocalAccount(), signInDirectoryAccount(), authenticateRadius(), loginInput, RadiusConfig, attribute(), hidePassword() (+14 more)

### Community 102 - "bugmailDigest.test.ts"
Cohesion: 0.22
Nodes (4): digestApi, getUserPreferenceMock, sendMail, state

### Community 103 - "massChangeRepository.ts"
Cohesion: 0.16
Nodes (22): assertTokenSecretConfigured(), canonicalIds(), decode(), encode(), expiresAt(), issueMassToken(), issueUpdateToken(), resolveTokenSecret() (+14 more)

### Community 104 - "bugs/page.tsx"
Cohesion: 0.17
Nodes (13): BugRow, MassChangeTable(), PRIORITIES, BugListPage(), BuglistPreferences, columnsParam(), resolveColumns(), resolveSort() (+5 more)

### Community 105 - "userPreferenceRepository.ts"
Cohesion: 0.11
Nodes (32): BUG_SELECT, listPersonalBugs(), listPersonalRequests(), listPersonalVotes(), Paged, PersonalBugRole, PersonalBugRow, PersonalRequestRole (+24 more)

### Community 107 - "voteSearch.test-int.ts"
Cohesion: 0.36
Nodes (5): authed(), marker(), setup(), setVotes(), votesSum()

### Community 109 - "reports/page.tsx"
Cohesion: 0.12
Nodes (15): GROUP_BY_FIELDS, Report, ReportGroup, SavedSearch, TabularPage, TabularTable, TimeReport, TimeReportGroup (+7 more)

### Community 110 - "compilerOptions"
Cohesion: 0.18
Nodes (10): compilerOptions, allowJs, incremental, jsx, moduleResolution, plugins, exclude, extends (+2 more)

### Community 112 - "impersonation.test.ts"
Cohesion: 0.25
Nodes (6): ADMIN, adminSession, db, impersonationSession, inject(), TARGET

### Community 113 - "booleanChart.ts"
Cohesion: 0.12
Nodes (22): BooleanChartGroup, BugWhere, ChartField, compileCondition(), compileConditionLeaf(), compileCustomCondition(), Condition, conditionSchema (+14 more)

### Community 114 - "ProductGroupControlRecord"
Cohesion: 0.28
Nodes (5): ProductGroupControlRecord, BugVisibilityContext, Ctx, ctx(), reporterAndCc()

### Community 115 - "ref_mysql2"
Cohesion: 0.04
Nodes (60): mysql-memory-server@^1.17.0, bootStandalone(), bootWorkerDb(), defaultDeps, MySQLDB, resolveWorkerId(), schemaNameForWorker(), schemaNameFromUrl() (+52 more)

### Community 116 - "pv2-018 Task 23 — Bugzilla REST v1 compatibility layer"
Cohesion: 0.25
Nodes (7): 1. Auth (Bugzilla credential forms), 2. login / logout / valid_login, 3. Bug routes and response shapes, 4. cc / votes adapters, product / user / field, 5. Intentional deviations (documented, not chased), 6. Test/verification record, pv2-018 Task 23 — Bugzilla REST v1 compatibility layer

### Community 117 - "nav/registry.ts"
Cohesion: 0.36
Nodes (6): navItems, loadNavItems(), NavItemModule, navItemsFor(), NavAudience, NavItem

### Community 118 - "M1–M8 task index (from `docs/plans/pv3-019-parallel-plan.md`)"
Cohesion: 0.20
Nodes (10): M0 — Specification and harnesses (tasks 1–7), M1–M8 task index (from `docs/plans/pv3-019-parallel-plan.md`), M1 — Security and data model (tasks 8–21), M2 — Admin configuration (tasks 22–44), M3 — Bug features (tasks 45–63), M4 — Search, lists and reports (tasks 64–82), M5 — Mail (tasks 83–94), M6 — API contracts (tasks 95–107) (+2 more)

### Community 119 - "server/package.json"
Cohesion: 0.21
Nodes (12): devDependencies, @types/bcrypt@^6.0.0, @types/nodemailer@^8.0.2, typescript@^5.9.3, vitest@^5.0.5, typescript, vitest, name (+4 more)

### Community 120 - "BugStatus"
Cohesion: 0.25
Nodes (5): Corrections made during orchestrator verification, BugStatus, validateResolution(), NEEDS, OPEN

### Community 121 - "compilerOptions"
Cohesion: 0.20
Nodes (9): compilerOptions, esModuleInterop, forceConsistentCasingInFileNames, module, moduleResolution, noEmit, skipLibCheck, strict (+1 more)

### Community 122 - "M2 — Admin configuration"
Cohesion: 0.29
Nodes (7): M2 — Admin configuration, Wave 10 (depends on 33–39), Wave 11 (depends on 40, 41), Wave 12 (depends on 42, 43), Wave 7 (depends on 21; uses task 6), Wave 8 (depends on 22–29), Wave 9 (depends on 30–32)

### Community 123 - "bugzilla-5.2-matrix.md"
Cohesion: 0.22
Nodes (4): Bugzilla 5.2 Reference Inventory — CGI Scripts, email_in.pl, and User Settings, Root CGI scripts and email_in.pl, Row counts, User setting definitions

### Community 124 - "params/registry.ts"
Cohesion: 0.11
Nodes (22): canonicalDefault(), listSystemParameters(), esc(), isSecret(), MASKED_SECRET, nameParams, paramsFeatureRoutes(), putBody (+14 more)

### Community 125 - "Typezilla"
Cohesion: 0.22
Nodes (3): Bugzilla 5 Importer, Custom Fields, Typezilla

### Community 126 - "schemas/bug.ts"
Cohesion: 0.12
Nodes (8): alias, CreateBugInput, createBugSchema, isoDate, timeInputSchema, validPayload, base, validBug

### Community 127 - "ref_node_fs"
Cohesion: 0.06
Nodes (26): FeatureRouteModule, featureRoutes(), loadFeatureRouteModules(), fixtureDir, readme, FIXTURE_README, README, findForbiddenImports() (+18 more)

### Community 128 - "M6 — API contracts"
Cohesion: 0.29
Nodes (7): M6 — API contracts, Wave 28 (depends on 94; extends task 2), Wave 29 (depends on 95–99), Wave 30 (depends on 100), Wave 31 (depends on 102, 103), Wave 32 (depends on 104, 105), Wave 33 (depends on 101, 106)

### Community 129 - "M3 — Bug features"
Cohesion: 0.29
Nodes (7): M3 — Bug features, Wave 13 (depends on 44), Wave 14 (depends on 45–52), Wave 15 (depends on 53), Wave 16 (depends on 56–59), Wave 17 (depends on 60), Wave 18 (depends on 54–62)

### Community 130 - "envAuth.ts"
Cohesion: 0.47
Nodes (5): headerName(), headerValue(), resolveEnvUser(), USER_SELECT, AUTH_PROVIDER_ENV

### Community 131 - "FlagType"
Cohesion: 0.32
Nodes (8): FlagType, Component, Named, Bug, Fragment summary, Owning-task mapping (plan `docs/plans/pv3-019-parallel-plan.md`), Summary, Transport surface notes

### Community 133 - "schemas/flag.ts"
Cohesion: 0.43
Nodes (5): CreateFlagTypeInput, createFlagTypeSchema, FlagStatus, flagStatusSchema, setFlagSchema

### Community 134 - "chartData.ts"
Cohesion: 0.33
Nodes (5): ChartInput, ChartOutput, ChartPoint, epochDay(), isCollectionDue()

### Community 135 - "mysql2@^3.24.6"
Cohesion: 0.33
Nodes (4): mysql2@^3.24.6, tsx@^4.23.15, mysql2, tsx

### Community 136 - "workflowRepository.ts"
Cohesion: 0.60
Nodes (5): assertNoStrandedBugs(), getWorkflowDefinition(), pairKey(), saveWorkflowDefinition(), WorkflowDb

### Community 137 - "Typezilla Status"
Cohesion: 0.29
Nodes (4): Ops 015 Harness and Hygiene, Phase 5 Cost Results, Parallel Integration Suite, Per-worker Database Schemas

### Community 138 - "Custom Field EAV Storage"
Cohesion: 0.29
Nodes (5): M3 Custom Fields, Runtime Zod Schema Builder, Custom Field EAV Storage, M3 Custom Fields Implementation Brief, M3 Outcome Notes

### Community 140 - "flagRepository.ts"
Cohesion: 0.12
Nodes (27): ActorContext, currentActor(), currentRequestId(), runWithActor(), storage, activityEntry(), activityValue(), addFlagExclusion() (+19 more)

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

### Community 149 - "Typezilla Parallel Plan — Full Bugzilla 5.2 Parity (pv3)"
Cohesion: 0.10
Nodes (19): M0 — Specification and harnesses, M5 — Mail, M7 — Importer and XML completeness, M8 — Final checks, Risks and mitigations, Rules for every subagent prompt, Scope and acceptance criteria, Typezilla Parallel Plan — Full Bugzilla 5.2 Parity (pv3) (+11 more)

### Community 150 - "migration29-user-locale.test-int.ts"
Cohesion: 0.40
Nodes (5): dirs(), migrateAll(), MIGRATIONS_DIR, SCHEMA_FILE, SCRATCH_DB

### Community 151 - "migration31-auth-provider.test-int.ts"
Cohesion: 0.40
Nodes (5): dirs(), migrateAll(), MIGRATIONS_DIR, SCHEMA_FILE, SCRATCH_DB

### Community 152 - "bugmailParityAlternatives.test.ts"
Cohesion: 0.14
Nodes (5): getUserPreference, sendMail, state, sendMail, state

### Community 153 - "markdown.ts"
Cohesion: 0.31
Nodes (10): codeToken(), escapeHtml(), isBlockStart(), renderBlocks(), renderCommentMarkdown(), renderInline(), renderLinks(), stripDangerousMarkup() (+2 more)

### Community 154 - "scripts"
Cohesion: 0.40
Nodes (5): scripts, dev, import, seed, test:integration

### Community 155 - "Importer fidelity harness (M0 task 3)"
Cohesion: 0.40
Nodes (4): Current state: MINIMAL DEV FIXTURE (intentionally red), Importer fidelity harness (M0 task 3), Regenerating the reference dump, Running

### Community 156 - "whineParity.test-int.ts"
Cohesion: 0.04
Nodes (54): TestUser, auth(), bugList(), meta(), STANDARD_OPERATORS, base32Decode(), codeFor(), enrollAndActivate() (+46 more)

### Community 157 - "Bugzilla 5.2 Parity Matrix — Index"
Cohesion: 0.40
Nodes (5): Assessment progress, Bugzilla 5.2 Parity Matrix — Index, Owning milestone/task explanation, Scope definitions, Status of this index

### Community 158 - "2. Cross-cutting shape deltas (the expensive ones)"
Cohesion: 0.40
Nodes (5): 2.2 List envelope — `{data,total,limit,offset}` vs `{bugs:[...]}`, 2.3 Field naming — camelCase vs Bugzilla snake_case, 2.4 Auth — `ApiKey` header vs Bugzilla token/key params, 2.5 Login — `/rest/login` does not exist, 2. Cross-cutting shape deltas (the expensive ones)

### Community 159 - "chartData.test.ts"
Cohesion: 0.40
Nodes (3): ChartInput, ChartLogic, Point

### Community 160 - "scheduler.ts"
Cohesion: 0.12
Nodes (27): getPreferencesForUsers(), buildWhineMail(), BuildWhineMailInput, MAIL_ROW_CAP, WhineRow, WhineSection, claimTick(), deliveryRecipients() (+19 more)

### Community 161 - "server/tsconfig.json"
Cohesion: 0.50
Nodes (3): extends, include, ../../tsconfig.base.json

### Community 163 - "M4 — Search, lists and reports"
Cohesion: 0.40
Nodes (5): M4 — Search, lists and reports, Wave 19 (depends on 63), Wave 20 (depends on 64–71), Wave 21 (depends on 72–75), Wave 22 (depends on 76–81)

### Community 164 - "M7 Notifications Brief"
Cohesion: 0.50
Nodes (3): Bugmail Composer, Email Preferences, M7 Notifications Brief

### Community 165 - "quicksearch.ts"
Cohesion: 0.09
Nodes (32): clausesToConditions(), clauseToConditions(), clauseToGroups(), DATE_FIELDS, defaultWords(), EXEC_FIELD_MAP, EXECUTABLE_FIELDS, expandOrTerms() (+24 more)

### Community 166 - "shared/tsconfig.json"
Cohesion: 0.50
Nodes (3): extends, include, ../../tsconfig.base.json

### Community 176 - "seeAlsoUpdate.test-int.ts"
Cohesion: 0.24
Nodes (4): authHeaders(), editorFixture(), getBug(), putBug()

### Community 177 - "booleanChart.properties.test.ts"
Cohesion: 0.40
Nodes (4): chart, condition, field, operator

### Community 178 - "schemas/comment.ts"
Cohesion: 0.40
Nodes (3): EditCommentInput, ListCommentsQuery, listCommentsQuerySchema

### Community 179 - "enabled.test.ts"
Cohesion: 0.50
Nodes (3): ENV_KEYS, load(), saved

### Community 180 - "Typezilla Parallel Plan — Full Bugzilla Parity (pv2)"
Cohesion: 0.50
Nodes (3): Context for the executing session, Execution notes for the orchestrating session, Typezilla Parallel Plan — Full Bugzilla Parity (pv2)

### Community 183 - "depTree.test-int.ts"
Cohesion: 0.36
Nodes (7): configureDot(), link(), makeBugs(), makeFakeDot(), restrictedDependencyFixture(), threeLevelChain(), twoDeepChain()

### Community 188 - "ForbiddenError"
Cohesion: 0.08
Nodes (50): recordActivity(), assertAttachmentVisible(), authorizeAttachmentEdit(), createAttachment(), deleteAttachment(), FIELD_NAMES, isAdminMember(), listAttachments() (+42 more)

### Community 190 - "fieldValues.ts"
Cohesion: 0.38
Nodes (5): EDITABLE_FIELD_NAMES, EditableFieldName, editableFieldNameSchema, FieldValueInput, fieldValueInputSchema

### Community 192 - "openapi.test-int.ts"
Cohesion: 0.33
Nodes (4): @apidevtools/swagger-parser@^13.1.0, collectEnumValues(), EXPECTED, @apidevtools/swagger-parser

### Community 193 - "infra/params.ts"
Cohesion: 0.17
Nodes (13): registerInfraEffects(), INFRA_PARAMS, loadInfraParams(), perRequest, readInfraParams(), clients, closeShadowClients(), runWithShadow() (+5 more)

### Community 197 - "migration20-parity-fields.test-int.ts"
Cohesion: 0.40
Nodes (4): migrationDirs(), MIGRATIONS_DIR, SCRATCH_DB, seedAtMigration19()

## Knowledge Gaps
- **62 isolated node(s):** `RFC-2865`, `../../tsconfig.base.json`, `RFC-6238`, `RFC-6238`, `RFC-6238` (+57 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 1736 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **23 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `prisma` connect `systemParameterRepository.ts` to `compat.ts`, `ValidationError`, `envAuth.ts`, `import/cli.ts`, `ref_vitest`, `fixtures.ts`, `seeAlsoRepository.ts`, `buglistTimeSummary.test-int.ts`, `workflowRepository.ts`, `NotFoundError`, `ForbiddenError`, `flagRepository.ts`, `bugUserLastVisitRepository.ts`, `bugRepository.ts`, `createTaxonomy`, `repairs.ts`, `rest.ts`, `createUser`, `importWriters.ts`, `m5.ts`, `whineParity.test-int.ts`, `whineParity.test-int.ts`, `updateBug`, `ldap.ts`, `scheduler.ts`, `importRun.ts`, `mfaRepository.ts`, `dependencyRepository.ts`, `ldapClient.ts`, `seriesRepository.ts`, `routes/auth.ts`, `seeAlsoUpdate.test-int.ts`, `server.ts`, `services.test-int.ts`, `import/cli.ts`, `extensions/registry.ts`, `depTree.test-int.ts`, `ForbiddenError`, `errors.ts`, `infra/params.ts`, `mailQueueRetention.test-int.ts`, `migration20-parity-fields.test-int.ts`, `bugmail.ts`, `siteParams.ts`, `run.ts`, `buglistFormats.ts`, `mfa.test-int.ts`, `emailPreferenceRepository.ts`, `parse.ts`, `mfaLockEnforcement.test-int.ts`, `accountRecovery.test-int.ts`, `timeTracking.test-int.ts`, `fidelity.test-int.ts`, `UnauthorizedError`, `userPreferenceRepository.ts`, `voteSearch.test-int.ts`, `ref_mysql2`, `params/registry.ts`?**
  _High betweenness centrality (0.087) - this node is a cross-community bridge._
- **Are the 11 inferred relationships involving `insertBug()` (e.g. with `makeBug()` and `makeBug()`) actually correct?**
  _`insertBug()` has 11 INFERRED edges - model-reasoned connections that need verification._
- **What connects `RFC-2865`, `../../tsconfig.base.json`, `RFC-6238` to the rest of the system?**
  _62 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `compat.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.10815602836879433 - nodes in this community are weakly interconnected._
- **Why does `ValidationError` connect `dependencyRepository.ts` to `compat.ts`, `ValidationError`, `ref_vitest`, `fixtures.ts`, `seeAlsoRepository.ts`, `workflowRepository.ts`, `systemParameterRepository.ts`, `NotFoundError`, `ForbiddenError`, `flagRepository.ts`, `bugUserLastVisitRepository.ts`, `bugRepository.ts`, `tabularReport.ts`, `createTaxonomy`, `paramAuth.ts`, `repairs.ts`, `rest.ts`, `createUser`, `whineParity.test-int.ts`, `ldap.ts`, `updateBug`, `mfaRepository.ts`, `seriesRepository.ts`, `routes/auth.ts`, `depTree.test-int.ts`, `ForbiddenError`, `errors.ts`, `buglistFormats.ts`, `emailPreferenceRepository.ts`, `parse.ts`, `userPreferenceRepository.ts`, `params/registry.ts`?**
  _High betweenness centrality (0.039) - this node is a cross-community bridge._
- **Should `ValidationError` be split into smaller, more focused modules?**
  _Cohesion score 0.09747899159663866 - nodes in this community are weakly interconnected._
- **Why does `NotFoundError` connect `NotFoundError` to `compat.ts`, `ValidationError`, `fixtures.ts`, `seeAlsoRepository.ts`, `systemParameterRepository.ts`, `ForbiddenError`, `flagRepository.ts`, `bugUserLastVisitRepository.ts`, `bugRepository.ts`, `createTaxonomy`, `rest.ts`, `createUser`, `mfaRepository.ts`, `dependencyRepository.ts`, `seriesRepository.ts`, `routes/auth.ts`, `ForbiddenError`, `errors.ts`, `userPreferenceRepository.ts`, `params/registry.ts`?**
  _High betweenness centrality (0.025) - this node is a cross-community bridge._