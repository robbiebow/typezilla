# Graph Report - typezilla  (2026-11-26)

## Corpus Check
- 774 files · ~507,166 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 12 file(s) not represented in the graph (top: (none) 6, .example 2, .toml 1)

## Summary
- 4357 nodes · 13018 edges · 177 communities (155 shown, 22 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 309 edges (avg confidence: 0.9)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `5422d357`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- flagRepository.ts
- errors.ts
- rest.ts
- next
- ref_vitest
- buglistFormats.ts
- errorEnvelope.ts
- firstParam
- actions.ts
- ref_vitest
- NotFoundError
- bugmailTimeRedaction.test.ts
- e2e/helpers.ts
- requireAuth
- xml.ts
- bugRepository.ts
- tabularReport.ts
- src/index.ts
- run.ts
- ReportBuilder
- createCustomField
- ldap.ts
- repairs.ts
- bugs.ts
- compat.ts
- createApiKeyFor
- importWriters.ts
- writers/customFields.ts
- context.ts
- workflow.ts
- transport.ts
- t
- NotFoundError
- mysql
- buglistPreferencesRepository.ts
- MysqlSourceReader
- importRun.ts
- attachmentTools.ts
- dependencies
- mfaRepository.ts
- writers/taxonomy.ts
- standardReportRepository.ts
- ldapClient.ts
- massChange.ts
- standardReportRepository.ts
- bugExportRepository.ts
- BooleanChart
- writers/m4.ts
- customFieldRepository.ts
- extensions/registry.ts
- schemas/flag.ts
- new/page.tsx
- ref_node_fs
- web/package.json
- bz52.web
- Typezilla Rebuild Plan
- siteParams.ts
- bugUserLastVisitRepository.ts
- transform/groups.ts
- bugParityUpdate.test-int.ts
- requestQueueRepository.ts
- mfaPolicy.test-int.ts
- buildCustomFieldsSchema.test.ts
- accountRecovery.test-int.ts
- 2026-11-20 — M0 Wave 1
- seeAlso/index.ts
- Bugzilla 5.2 Parameter Inventory (Reference Only)
- mailQueueRetention.ts
- schemas/auth.ts
- depTree.test-int.ts
- privateOnlyBugmail.test.ts
- package.json
- shared/package.json
- lookupMap
- cadence.ts
- steps
- schemas/customFields.ts
- product.ts
- sessionHeaders
- mfaPersistence.test-int.ts
- permissions/index.ts
- Typezilla Status
- catalogReferences.test.ts
- envAuth.ts
- mail.test.ts
- seeAlsoUpdate.test-int.ts
- ForbiddenError
- M5 — Mail
- workflowRepository.ts
- runtimeContracts.test.ts
- M6 Search and Bug Lists Brief
- retentionScheduler.test.ts
- booleanChart.properties.test.ts
- mysql2@^3.24.6
- ref_mysql2
- Bugzilla 5.2 WebService Method Inventory (M0 task 1c)
- pv3 M4 — search, lists, reports, charts, requests, user pages
- mfaLockEnforcement.test-int.ts
- scheduler.ts
- M2 Importer Implementation Brief
- openapi.test-int.ts
- authRepository.ts
- schemas/customFields.test.ts
- createTaxonomy
- bugs/page.tsx
- userPreferenceRepository.ts
- UnauthorizedError
- fidelity.test-int.ts
- reports/page.tsx
- compilerOptions
- M9 Implementation Brief — Web UI
- booleanChart.ts
- search/page.tsx
- services.test-int.ts
- ldapClient.test.ts
- nav/registry.ts
- M1–M8 task index (from `docs/plans/pv3-019-parallel-plan.md`)
- server/package.json
- M2 — Admin configuration
- compilerOptions
- t.ts
- bugzilla-5.2-matrix.md
- bugmailVisibility.test.ts
- Typezilla
- ProductGroupControlRecord
- canSeeBug
- resolveRecipients
- FlagType
- bcrypt
- server.ts
- attachmentRepository.ts
- exports
- Typezilla Status
- Custom Field EAV Storage
- features/params.ts
- bugsToCSV
- M0-M1 Implementation Plan
- install.sh
- tabularReport.test.ts
- allowBuilds
- createTaxonomy
- API contract harness (Bugzilla 5.2 parity)
- M6 — API contracts
- Typezilla Parallel Plan — Full Bugzilla 5.2 Parity (pv3)
- i18n.ts
- scripts
- Importer fidelity harness (M0 task 3)
- Bugzilla 5.2 Parity Matrix — Index
- seeAlsoUpdate.test-int.ts
- chartData.test.ts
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
- @fastify/cookie
- enabled.test.ts
- @fastify/swagger-ui
- prisma
- voteSearch.test-int.ts
- @prisma/client@^7.10.1
- fieldValues.ts
- adminUsers.test.ts
- impersonation.test.ts
- migration31-auth-provider.test-int.ts
- zod@^4.6.7
- advancedRegression.test.ts

## God Nodes (most connected - your core abstractions)
1. `prisma` - 220 edges
2. `createUser()` - 212 edges
3. `createTaxonomy()` - 188 edges
4. `insertBug()` - 168 edges
5. `ValidationError` - 149 edges
6. `createGroupRow()` - 139 edges
7. `NotFoundError` - 137 edges
8. `buildApp()` - 131 edges
9. `addToGroup()` - 117 edges
10. `createApiKeyFor()` - 103 edges

## Surprising Connections (you probably didn't know these)
- `Wave 4 (depends on 3)` --references--> `LdapAuthProvider`  [INFERRED]
  docs/plans/pv2-018-parallel-plan.md → apps/server/src/auth/providers/ldap.ts
- `Remaining review follow-ups` --references--> `BugChildTable`  [INFERRED]
  docs/plans/pv3-019-execution.md → apps/server/src/sanity/queries.ts
- `Remaining review follow-ups` --references--> `BugIdColumn`  [INFERRED]
  docs/plans/pv3-019-execution.md → apps/server/src/sanity/queries.ts
- `M3 hardening wave and milestone gate (2026-11-25)` --references--> `activityEntry()`  [INFERRED]
  docs/plans/pv3-019-execution.md → apps/server/src/repositories/activity.ts
- `1. Auth (Bugzilla credential forms)` --references--> `resolveUser()`  [INFERRED]
  docs/plans/pv2-018-task23-compat.md → apps/server/src/middleware/auth.ts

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

## Communities (177 total, 22 thin omitted)

### Community 0 - "flagRepository.ts"
Cohesion: 0.11
Nodes (25): addFlagExclusion(), addFlagInclusion(), addTarget(), assertApplies(), ccAddresses(), clearFlag(), createFlagType(), FlagTypePatch (+17 more)

### Community 1 - "errors.ts"
Cohesion: 0.10
Nodes (32): resolveUser(), addDependency(), buildDirectionTree(), deepestLevel(), DependencyTree, DependencyTreeNode, DependencyTreeOptions, expandNode() (+24 more)

### Community 2 - "rest.ts"
Cohesion: 0.04
Nodes (90): getAttachment(), addCc(), removeCc(), listBugs(), orderByInput(), withMyVote(), withSeeAlso(), getPreferences() (+82 more)

### Community 3 - "next"
Cohesion: 0.09
Nodes (16): config, BugTreePage(), DependencyTree, TreeBranch(), TreeNode, TreeControls(), BugRow, CLOSED_STATUSES (+8 more)

### Community 4 - "ref_vitest"
Cohesion: 0.06
Nodes (33): buildApp(), firstHeader(), loggerConfig(), normalize(), resolveClientIp(), createSessionFor(), loginAs(), attachmentFixture() (+25 more)

### Community 5 - "buglistFormats.ts"
Cohesion: 0.11
Nodes (25): atomFeed(), AtomFeedInput, buglistLongHtml(), fieldRow(), LongBug, LongBugAttachment, LongBugComment, buglistTimeSummaryHtml() (+17 more)

### Community 6 - "errorEnvelope.ts"
Cohesion: 0.10
Nodes (21): errorEnvelope(), registerErrorEnvelope(), toStatus(), 1.2 `/rest/*` in `apps/server/src/routes/products.ts`, 1.3 Non-`/rest` in `apps/server/src/routes/auth.ts`, 1. Current HTTP surface (authoritative line numbers), 2.1 Error envelope — incompatible code space, 2.2 List envelope — `{data,total,limit,offset}` vs `{bugs:[...]}` (+13 more)

### Community 7 - "firstParam"
Cohesion: 0.08
Nodes (70): ActivatePage(), Classification, ClassificationsPage(), CustomFieldsPage(), FlagTypesPage(), Keyword, KeywordsPage(), ParamRow (+62 more)

### Community 8 - "actions.ts"
Cohesion: 0.05
Nodes (74): CommentData, Activity, CommentRow, Flag, ProductOption, ImpersonationBanner(), metadata, RootLayout() (+66 more)

### Community 9 - "ref_vitest"
Cohesion: 0.06
Nodes (37): adapter, CORE_GROUPS, ensureCoreGroups(), primary, prisma, runSeed(), clearSentMails(), getSentMails() (+29 more)

### Community 10 - "NotFoundError"
Cohesion: 0.08
Nodes (61): ConflictError, recordActivity(), createClassification(), deleteClassification(), listClassifications(), updateClassification(), assertComponent(), assertProduct() (+53 more)

### Community 12 - "e2e/helpers.ts"
Cohesion: 0.09
Nodes (12): getActivationToken(), ADMIN, API, loginAs(), PASSWORD, USER, bugIds, createdBugs (+4 more)

### Community 13 - "requireAuth"
Cohesion: 0.06
Nodes (44): CodedHttpError, WatchError, fastify, FastifyRequest, requireAuth(), listAttachments(), BugPatch, listAllBugs() (+36 more)

### Community 14 - "xml.ts"
Cohesion: 0.09
Nodes (35): ATTACHMENT_CONTAINERS, ATTACHMENT_SCALARS, AttachmentRow, BUG_CONTAINERS, BUG_SCALARS, BugRow, buildTree(), CcRow (+27 more)

### Community 15 - "bugRepository.ts"
Cohesion: 0.04
Nodes (52): InvalidReferenceError, MidairCollisionError, listCc(), assertMilestoneInProduct(), assertReferencesExist(), BugReferences, BugRow, BugVersion (+44 more)

### Community 16 - "tabularReport.ts"
Cohesion: 0.14
Nodes (24): RFC-4180, aggregateRows(), chartHeight(), crc32(), CRC_TABLE, csvEscape(), encodePng(), escapeXml() (+16 more)

### Community 17 - "src/index.ts"
Cohesion: 0.05
Nodes (24): page(), src(), VERSION, createAttachmentSchema, alias, CreateBugInput, isoDate, EditCommentInput (+16 more)

### Community 18 - "run.ts"
Cohesion: 0.10
Nodes (32): PreflightError, DRY_RUN_TABLES, ImportStageError, runImport(), mapCommentTags(), mapFlagTarget(), mapGroupInheritance(), planParameters() (+24 more)

### Community 19 - "ReportBuilder"
Cohesion: 0.05
Nodes (24): EntityCounts, ImportReport, ImportWarning, ReportBuilder, loadParamsTransform(), loadParamsWriter(), loadValuesWriter(), statusRows (+16 more)

### Community 20 - "createCustomField"
Cohesion: 0.07
Nodes (17): createCustomField(), invalidate(), authedHeaders(), seed(), mkFields(), authHeaders(), mkFields(), authHeaders() (+9 more)

### Community 21 - "ldap.ts"
Cohesion: 0.06
Nodes (37): AuthProvider, fastify, FastifyInstance, getAuthProvider(), ldapEnvConfig(), parseRoleMap(), filterAttributes(), LdapFilter (+29 more)

### Community 22 - "repairs.ts"
Cohesion: 0.14
Nodes (21): ascending(), bugIdsWhere(), runSanityChecks(), SanityProblem, BUG_CHILD_TABLES, BugChildTable, BugIdColumn, deleteOrphanedRows() (+13 more)

### Community 23 - "bugs.ts"
Cohesion: 0.08
Nodes (28): ACTIVITY_FIELD_NAMES, ActivityLookups, ActivityRow, EMAIL_FIELDS, mapActivity(), BugRow, attachIdFromExtraData(), CommentRow (+20 more)

### Community 24 - "compat.ts"
Cohesion: 0.08
Nodes (51): ActorContext, currentRequestId(), runWithActor(), storage, logout(), body(), bugNames(), COMPAT_COLUMNS (+43 more)

### Community 25 - "createApiKeyFor"
Cohesion: 0.05
Nodes (27): FIXTURES_DIR, SeedContext, SEEDS, seedUser(), createApiKeyFor(), authed(), defaultPreferences, apiHeaders() (+19 more)

### Community 26 - "importWriters.ts"
Cohesion: 0.12
Nodes (29): bugBatch(), Ctx, fetchFixtureBlob(), FIXTURE_BLOBS, importAttachments(), importBugs(), importTaxonomy(), importThroughBugs() (+21 more)

### Community 27 - "writers/customFields.ts"
Cohesion: 0.07
Nodes (28): existing(), ids(), runPreflight(), SourceReader, CustomFieldType, inferType(), isBoolean(), isDate() (+20 more)

### Community 28 - "context.ts"
Cohesion: 0.11
Nodes (21): AttachmentRow, mapAttachment(), Condition, convertSavedSearch(), FIELDS, IGNORED, NamedQueryRow, AttachmentInput (+13 more)

### Community 29 - "workflow.ts"
Cohesion: 0.07
Nodes (21): BugLookups, mapBug(), mapBugTime(), MappedSeeAlso, SeeAlsoRow, KNOWN_RESOLUTIONS, KNOWN_STATUSES, mapResolution() (+13 more)

### Community 30 - "transport.ts"
Cohesion: 0.16
Nodes (20): claimable(), createEnvTransport(), deliver(), flushMailQueue(), getTransport(), isOn(), MailTransport, readParam() (+12 more)

### Community 31 - "t"
Cohesion: 0.15
Nodes (20): CustomFieldInputs(), EDITABLE_RESOLUTIONS, EditBug, EditForm(), EditProductOption, safeHref(), SeeAlso(), trackerOf() (+12 more)

### Community 32 - "NotFoundError"
Cohesion: 0.10
Nodes (42): NotFoundError, deleteBug(), addMember(), assertNoInheritanceCycle(), createGroup(), grantMembership(), removeMember(), requireBless() (+34 more)

### Community 33 - "mysql"
Cohesion: 0.05
Nodes (37): context, dockerfile, mailpit, mysql, DATABASE_URL, HOST, MYSQL_DATABASE, MYSQL_PASSWORD (+29 more)

### Community 34 - "buglistPreferencesRepository.ts"
Cohesion: 0.18
Nodes (12): BuglistPreferences, BuglistPreferencesPatch, BuglistSortKey, decodeColumns(), decodeSort(), getBuglistPreferences(), updateBuglistPreferences(), buglistPreferencesRoutes() (+4 more)

### Community 35 - "MysqlSourceReader"
Cohesion: 0.06
Nodes (37): CliDeps, defaultSource(), errorText(), issueLines(), Out, printReport(), runCli(), Source (+29 more)

### Community 36 - "importRun.ts"
Cohesion: 0.07
Nodes (34): failingSource(), fakeSource(), FakeSourceOptions, fullColumns(), Row, SchemaColumn, fixtureSql(), FROZEN (+26 more)

### Community 37 - "attachmentTools.ts"
Cohesion: 0.06
Nodes (48): getSystemParameterValuesFresh(), AttachmentBaseConfig, AttachmentBaseRequest, buildAppBaseRedirect(), buildAttachmentBaseRedirect(), DEFAULT_PORTS, isAttachmentBaseHost(), sameHost() (+40 more)

### Community 38 - "dependencies"
Cohesion: 0.12
Nodes (16): dependencies, fastify@^5.12.7, @fastify/multipart@^10.1.5, @fastify/rate-limit@^11.2.1, @fastify/swagger@^9.9.2, fastify-type-provider-zod@^7.0.0, nodemailer@^10.2.0, openapi-types@^12.1.3 (+8 more)

### Community 39 - "mfaRepository.ts"
Cohesion: 0.12
Nodes (37): base32Decode(), base32Encode(), generateTotpSecret(), otpauthUrl(), totpAt(), RFC-6238, verifyTotp(), verifyTotpStep() (+29 more)

### Community 40 - "writers/taxonomy.ts"
Cohesion: 0.20
Nodes (11): mapControlValue(), diffVisibility(), GroupControlRow, mapGroupControl(), ClassificationRow, mapClassification(), Named, TaxonomyInput (+3 more)

### Community 41 - "standardReportRepository.ts"
Cohesion: 0.22
Nodes (6): VisibilityControl, BugVisibilityContext, CONTROL_VALUES, distinctIds(), groupsAndOutsideUser(), userIdOutsideGroups()

### Community 42 - "ldapClient.ts"
Cohesion: 0.15
Nodes (19): bind(), boundConnections, cacheKey(), Connection, encodeLength(), enumerated(), integer(), ldapMessage() (+11 more)

### Community 43 - "massChange.ts"
Cohesion: 0.20
Nodes (18): assertTokenSecretConfigured(), canonicalIds(), decode(), encode(), expiresAt(), issueMassToken(), issueUpdateToken(), resolveTokenSecret() (+10 more)

### Community 44 - "standardReportRepository.ts"
Cohesion: 0.07
Nodes (56): CollectResult, collectStats(), isRealCalendarDate(), lockName(), OLD_DATASETS, OPEN_DATASETS, RESOLVED_DATASETS, runCollection() (+48 more)

### Community 45 - "bugExportRepository.ts"
Cohesion: 0.17
Nodes (18): ActivityRow, AttachmentRow, CommentRow, findBug(), isInsider(), loadBugExport(), isTimeActivityField(), redactTimeActivity() (+10 more)

### Community 46 - "BooleanChart"
Cohesion: 0.05
Nodes (23): createSavedSearch(), assignBugToGroup(), createBugGroupRow(), restrictedPairFixture(), seedDueWhineOn(), authed(), cleanupProductIds, authed() (+15 more)

### Community 47 - "writers/m4.ts"
Cohesion: 0.33
Nodes (14): asUtcDate(), BugUserLastVisitRow, CategoryGroupMapRow, NamedqueryFooterLinkRow, NamedqueryGroupMapRow, ProfileSettingRow, SeriesDataRow, seriesDate() (+6 more)

### Community 48 - "customFieldRepository.ts"
Cohesion: 0.07
Nodes (46): ValidationError, assertAttachmentSize(), assertTupleConsistent(), addCustomFieldOption(), afterValue(), assertField(), assertProductsExist(), assertVisibilityControl() (+38 more)

### Community 49 - "extensions/registry.ts"
Cohesion: 0.10
Nodes (17): bugAfterUpdate, BugAfterUpdateContext, bugBeforeUpdate, BugBeforeUpdateContext, HookHandler, hooks, HookUnregister, HookVetoError (+9 more)

### Community 50 - "schemas/flag.ts"
Cohesion: 0.43
Nodes (5): CreateFlagTypeInput, createFlagTypeSchema, FlagStatus, flagStatusSchema, setFlagSchema

### Community 51 - "new/page.tsx"
Cohesion: 0.17
Nodes (10): Named, CloneDraft, createCustomFieldAction(), setCustomFieldActiveAction(), TEMPLATE_FIELDS, CustomFieldDef, customFieldDisplay(), CustomFieldOptionDef (+2 more)

### Community 52 - "ref_node_fs"
Cohesion: 0.05
Nodes (41): FeatureRouteModule, featureRoutes(), loadFeatureRouteModules(), ContractCase, ContractFixture, loadFixtures(), normalizeVolatile(), typezillaPath() (+33 more)

### Community 53 - "web/package.json"
Cohesion: 0.10
Nodes (25): dependencies, next@^16.4.6, react@^19.3.1, react-dom@^19.3.1, @typezilla/shared@workspace:*, devDependencies, mysql2@^3.24.6, @playwright/test@^1.64.1 (+17 more)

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
Cohesion: 0.27
Nodes (15): assertInvolved(), BUG_SELECT, BugUserLastVisitRow, getLastVisit(), getLastVisits(), insiderEmails(), listLastVisits(), recordLastVisit() (+7 more)

### Community 58 - "transform/groups.ts"
Cohesion: 0.19
Nodes (13): CONTROL_VALUES, flattenGroups(), GroupGroupRow, GroupRow, mapGroup(), mapGroupName(), UserGroupRow, mapUser() (+5 more)

### Community 59 - "bugParityUpdate.test-int.ts"
Cohesion: 0.15
Nodes (7): listActivity(), setup(), setupOutsider(), cfActivity(), authed(), keywordActivity(), makeBug()

### Community 60 - "requestQueueRepository.ts"
Cohesion: 0.21
Nodes (12): GROUP_KEYS, groupKey(), isRequestGroup(), isRequestStatus(), listRequests(), RequestGroup, RequestQueue, RequestQueueQuery (+4 more)

### Community 61 - "mfaPolicy.test-int.ts"
Cohesion: 0.23
Nodes (11): base32Decode(), codeFor(), createAdmin(), enrollAndActivate(), post(), put(), requireMfa(), STEP (+3 more)

### Community 62 - "buildCustomFieldsSchema.test.ts"
Cohesion: 0.20
Nodes (10): buildCustomFieldsSchema(), isClear(), all, create(), due, flag, tags, team (+2 more)

### Community 63 - "accountRecovery.test-int.ts"
Cohesion: 0.36
Nodes (7): changeEmail(), failLogins(), login(), loginAsAdmin(), mailTo(), post(), T0

### Community 64 - "2026-11-20 — M0 Wave 1"
Cohesion: 0.12
Nodes (16): 2026-11-20 — M0 Wave 1, M1 execution and first gate, M2 implementation and working gate, M3 hardening wave and milestone gate (2026-11-25), M3 task 53 + 52 — schema slice and importer M3 (2026-11-22), Next work, Next work, pv3 execution log (+8 more)

### Community 65 - "seeAlso/index.ts"
Cohesion: 0.26
Nodes (12): classifyTracker(), invalid(), isSeeAlsoUrl(), NormalizedSeeAlsoUrl, normalizeSeeAlsoUrl(), positiveInt(), seeAlsoMutationBodySchema, seeAlsoReplacementSchema (+4 more)

### Community 66 - "Bugzilla 5.2 Parameter Inventory (Reference Only)"
Cohesion: 0.11
Nodes (19): Bugzilla 5.2 Parameter Inventory (Reference Only), Counts, Panel: Admin (`Bugzilla/Config/Admin.pm`, sortkey 200) — 4 parameters, Panel: Advanced (`Bugzilla/Config/Advanced.pm`, sortkey 1700) — 4 parameters, Panel: Attachment (`Bugzilla/Config/Attachment.pm`, sortkey 400) — 5 parameters, Panel: Auth (`Bugzilla/Config/Auth.pm`, sortkey 300) — 14 parameters, Panel: BugChange (`Bugzilla/Config/BugChange.pm`, sortkey 500) — 7 parameters, Panel: BugFields (`Bugzilla/Config/BugFields.pm`, sortkey 600) — 10 parameters (+11 more)

### Community 67 - "mailQueueRetention.ts"
Cohesion: 0.26
Nodes (10): cutoffFor(), parseRetentionDays(), pruneMailQueue(), pruneWhineNagState(), retentionEnabled(), runRetention(), startRetentionScheduler(), MAIL (+2 more)

### Community 68 - "schemas/auth.ts"
Cohesion: 0.17
Nodes (13): activateSchema, createApiKeySchema, emailChangeSchema, forgotPasswordSchema, LoginInput, loginSchema, passwordPolicy(), RegisterInput (+5 more)

### Community 69 - "depTree.test-int.ts"
Cohesion: 0.36
Nodes (7): configureDot(), link(), makeBugs(), makeFakeDot(), restrictedDependencyFixture(), threeLevelChain(), twoDeepChain()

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
Cohesion: 0.12
Nodes (18): CUSTOM_FIELD_TYPES, CustomFieldInput, CustomFieldOptionInput, customFieldOptionInputSchema, CustomFieldType, customFieldTypeSchema, FieldDef, fieldValueSchema() (+10 more)

### Community 77 - "product.ts"
Cohesion: 0.43
Nodes (5): createProductSchema, GROUP_CONTROLS, groupControlSchema, productGroupControlSchema, votePolicySchema

### Community 78 - "sessionHeaders"
Cohesion: 0.16
Nodes (14): GET(), GET(), FORMATS, GET(), FORMATS, GET(), POST(), POST() (+6 more)

### Community 79 - "mfaPersistence.test-int.ts"
Cohesion: 0.04
Nodes (52): TestUser, auth(), bugList(), meta(), STANDARD_OPERATORS, base32Decode(), codeFor(), enrollAndActivate() (+44 more)

### Community 80 - "permissions/index.ts"
Cohesion: 0.16
Nodes (12): BugVisibilityContext, canConfirmBug(), canEnterBug(), ControlFlag, Controls, GroupIds, hasFlag(), Flag (+4 more)

### Community 81 - "Typezilla Status"
Cohesion: 0.17
Nodes (11): M1 Parity Fields and Audit Completeness, M2 Bugzilla 5 Importer, M4 Reports and Whining, M5 Voting, Post-v1 Implementation Plan, M4 Outcome Notes, M4 Reports and Whining Brief, M5 Review Follow-ups (+3 more)

### Community 82 - "catalogReferences.test.ts"
Cohesion: 0.31
Nodes (7): FeatureCatalog, loadFeatureCatalogs(), mergeFeatureCatalogs(), here, referencedKeys(), SRC_ROOTS, tsFiles()

### Community 83 - "envAuth.ts"
Cohesion: 0.47
Nodes (5): headerName(), headerValue(), resolveEnvUser(), USER_SELECT, AUTH_PROVIDER_ENV

### Community 85 - "seeAlsoUpdate.test-int.ts"
Cohesion: 0.23
Nodes (7): CHART_FIELDS, compileChart(), one(), single(), one(), single(), TIME_FIELDS

### Community 86 - "ForbiddenError"
Cohesion: 0.05
Nodes (96): ForbiddenError, WorkflowError, runBugAfterUpdateHooks(), runMailBeforeSendHooks(), currentActor(), HttpError, showsDebug(), BugChange (+88 more)

### Community 87 - "M5 — Mail"
Cohesion: 0.33
Nodes (6): M5 — Mail, Wave 23 (depends on 82), Wave 24 (depends on 83–87), Wave 25 (depends on 88), Wave 26 (depends on 89), Wave 27 (depends on 90–93)

### Community 88 - "workflowRepository.ts"
Cohesion: 0.07
Nodes (34): invalidateParameterCache(), assertNoStrandedBugs(), getWorkflowDefinition(), pairKey(), saveWorkflowDefinition(), WorkflowDb, Corrections made during orchestrator verification, Delegation outcomes (+26 more)

### Community 90 - "M6 Search and Bug Lists Brief"
Cohesion: 0.15
Nodes (9): Whine Scheduler, Boolean Chart Query Builder, CSV Export Function, Quicksearch Parser, Saved Searches, M6 Search and Bug Lists Brief, CSV Export, Grouped-Count Reports (+1 more)

### Community 91 - "retentionScheduler.test.ts"
Cohesion: 0.25
Nodes (7): deleteMany, ENV_KEYS, getSystemParameterValues, load(), saved, startCapturing(), updateMany

### Community 92 - "booleanChart.properties.test.ts"
Cohesion: 0.40
Nodes (4): chart, condition, field, operator

### Community 93 - "mysql2@^3.24.6"
Cohesion: 0.33
Nodes (4): mysql2@^3.24.6, tsx@^4.23.15, mysql2, tsx

### Community 94 - "ref_mysql2"
Cohesion: 0.04
Nodes (65): mysql-memory-server@^1.17.0, FIXTURE_DIR, fixtureDbName(), loadBugzillaFixture(), bootStandalone(), bootWorkerDb(), defaultDeps, MySQLDB (+57 more)

### Community 95 - "Bugzilla 5.2 WebService Method Inventory (M0 task 1c)"
Cohesion: 0.15
Nodes (13): Bugzilla 5.2 WebService Method Inventory (M0 task 1c), Bugzilla::WebService::Bug, Bugzilla::WebService::BugUserLastVisit, Bugzilla::WebService::Bugzilla, Bugzilla::WebService::Classification, Bugzilla::WebService::Component, Bugzilla::WebService::FlagType, Bugzilla::WebService::Group (+5 more)

### Community 96 - "pv3 M4 — search, lists, reports, charts, requests, user pages"
Cohesion: 0.14
Nodes (13): Checklist, Progress log, pv3 M4 — search, lists, reports, charts, requests, user pages, Scope and reference, Slice order, Wave 1 — request queue (2026-11-25), Wave 2 — most-frequently-reported (2026-11-25), Wave 3 — bug list feeds (2026-11-25) (+5 more)

### Community 97 - "mfaLockEnforcement.test-int.ts"
Cohesion: 0.26
Nodes (10): base32Decode(), codeFor(), enrollAndActivate(), lockOutViaWrongTotp(), passwordLoginForMfa(), post(), STEP, T0 (+2 more)

### Community 99 - "M2 Importer Implementation Brief"
Cohesion: 0.18
Nodes (9): Bugzilla 5 Test Fixture, Golden Import Snapshot, ImportMap Id Mapping, Import Report, M2 Importer Implementation Brief, M2 Outcome Notes, Import Preflight Checks, Source Charset Modes (+1 more)

### Community 100 - "openapi.test-int.ts"
Cohesion: 0.33
Nodes (4): @apidevtools/swagger-parser@^13.1.0, collectEnumValues(), EXPECTED, @apidevtools/swagger-parser

### Community 101 - "authRepository.ts"
Cohesion: 0.09
Nodes (43): applyRegistrationPolicy(), Complexity, COMPLEXITY_RULES, configuredComplexity(), loginPasswordNeedsChange(), parseRegexpParam(), sessionCookieSettings(), ldapOverrides() (+35 more)

### Community 102 - "schemas/customFields.test.ts"
Cohesion: 0.50
Nodes (3): customFieldNameSchema, base, opts

### Community 103 - "createTaxonomy"
Cohesion: 0.05
Nodes (56): createComponent(), createTaxonomy(), createVersion(), insertBug(), makeBugs(), authorOwnsAttachment(), editorAuthoredAttachmentOnOthersBug(), insertAttachment() (+48 more)

### Community 104 - "bugs/page.tsx"
Cohesion: 0.14
Nodes (17): BugRow, MassChangeTable(), PRIORITIES, BugListPage(), BuglistPreferences, columnsParam(), resolveColumns(), resolveSort() (+9 more)

### Community 105 - "userPreferenceRepository.ts"
Cohesion: 0.12
Nodes (31): BUG_SELECT, listPersonalBugs(), listPersonalRequests(), listPersonalVotes(), Paged, PersonalBugRole, PersonalBugRow, PersonalRequestRole (+23 more)

### Community 107 - "UnauthorizedError"
Cohesion: 0.16
Nodes (16): INVALID_CREDENTIALS, isLocalAccount(), signInDirectoryAccount(), authenticateRadius(), loginInput, RadiusConfig, attribute(), hidePassword() (+8 more)

### Community 108 - "fidelity.test-int.ts"
Cohesion: 0.29
Nodes (4): SQL_PATH, statusMappings, targetRows(), targetTables()

### Community 109 - "reports/page.tsx"
Cohesion: 0.12
Nodes (15): GROUP_BY_FIELDS, Report, ReportGroup, SavedSearch, TabularPage, TabularTable, TimeReport, TimeReportGroup (+7 more)

### Community 110 - "compilerOptions"
Cohesion: 0.18
Nodes (10): compilerOptions, allowJs, incremental, jsx, moduleResolution, plugins, exclude, extends (+2 more)

### Community 112 - "M9 Implementation Brief — Web UI"
Cohesion: 0.22
Nodes (8): Conventions, Environment variables for apps/web, M9 Implementation Brief — Web UI, New packages in apps/web, Next.js app setup in `apps/web/`, Playwright e2e tests (`apps/web/e2e/`), Playwright setup notes, Scope

### Community 113 - "booleanChart.ts"
Cohesion: 0.10
Nodes (24): BooleanChartGroup, BugWhere, ChartField, compileCondition(), compileConditionLeaf(), compileCustomCondition(), conditionSchema, customEqualsLeaf() (+16 more)

### Community 114 - "search/page.tsx"
Cohesion: 0.17
Nodes (10): AdvancedSearchForm(), AdvancedSearchFormProps, ConditionRow, EMPTY_ROW, BugRow, isChartJson(), MetaResponse, SearchPage() (+2 more)

### Community 115 - "services.test-int.ts"
Cohesion: 0.12
Nodes (5): resolveWorkerId(), ENV_VARS, PARAMS, radiusAccept(), startRadiusServer()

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
Cohesion: 0.21
Nodes (12): devDependencies, @types/bcrypt@^6.0.0, @types/nodemailer@^8.0.2, typescript@^5.9.3, vitest@^5.0.5, typescript, vitest, name (+4 more)

### Community 120 - "M2 — Admin configuration"
Cohesion: 0.29
Nodes (7): M2 — Admin configuration, Wave 10 (depends on 33–39), Wave 11 (depends on 40, 41), Wave 12 (depends on 42, 43), Wave 7 (depends on 21; uses task 6), Wave 8 (depends on 22–29), Wave 9 (depends on 30–32)

### Community 121 - "compilerOptions"
Cohesion: 0.20
Nodes (9): compilerOptions, esModuleInterop, forceConsistentCasingInFileNames, module, moduleResolution, noEmit, skipLibCheck, strict (+1 more)

### Community 122 - "t.ts"
Cohesion: 0.10
Nodes (17): BugDescriptionInput, formatBugDescription(), GUIDED_PLACEHOLDER_KEYS, GUIDED_SECTIONS, meaningful(), Catalog, catalog, en (+9 more)

### Community 123 - "bugzilla-5.2-matrix.md"
Cohesion: 0.22
Nodes (4): Bugzilla 5.2 Reference Inventory — CGI Scripts, email_in.pl, and User Settings, Root CGI scripts and email_in.pl, Row counts, User setting definitions

### Community 125 - "Typezilla"
Cohesion: 0.22
Nodes (3): Bugzilla 5 Importer, Custom Fields, Typezilla

### Community 127 - "ProductGroupControlRecord"
Cohesion: 0.32
Nodes (4): ProductGroupControlRecord, Ctx, ctx(), reporterAndCc()

### Community 129 - "canSeeBug"
Cohesion: 0.20
Nodes (11): M1 — Security and data model, M8 — Final checks, Wave 2 (depends on 3, 5, 7), Wave 37 (depends on 112), Wave 38 (depends on 113–116), Wave 3 (depends on 8–13), Wave 4 (depends on 14, 15), Wave 5 (depends on 17) (+3 more)

### Community 130 - "resolveRecipients"
Cohesion: 0.09
Nodes (17): BugForRecipients, resolveRecipients(), sendMail, state, bug, base, base, Context for the executing session (+9 more)

### Community 131 - "FlagType"
Cohesion: 0.32
Nodes (8): FlagType, Component, Named, Bug, Fragment summary, Owning-task mapping (plan `docs/plans/pv3-019-parallel-plan.md`), Summary, Transport surface notes

### Community 132 - "bcrypt"
Cohesion: 0.40
Nodes (3): bcrypt@^6.0.0, SEED_PASSWORD, bcrypt

### Community 133 - "server.ts"
Cohesion: 0.16
Nodes (8): StartOptions, startMysqlOnce(), Running, flushMailQueue, Running, startRetentionScheduler, API_PORT, globalSetup()

### Community 134 - "attachmentRepository.ts"
Cohesion: 0.20
Nodes (16): assertAttachmentVisible(), authorizeAttachmentEdit(), deleteAttachment(), FIELD_NAMES, isAdminMember(), markObsolete(), setObsolete(), unmarkObsolete() (+8 more)

### Community 136 - "exports"
Cohesion: 0.15
Nodes (13): exports, ./charts/tabularReport, ./i18n, ./import/xml, ./params, ./patch, ./permissions, ./permissions/bugVisibility (+5 more)

### Community 137 - "Typezilla Status"
Cohesion: 0.29
Nodes (4): Ops 015 Harness and Hygiene, Phase 5 Cost Results, Parallel Integration Suite, Per-worker Database Schemas

### Community 138 - "Custom Field EAV Storage"
Cohesion: 0.29
Nodes (5): M3 Custom Fields, Runtime Zod Schema Builder, Custom Field EAV Storage, M3 Custom Fields Implementation Brief, M3 Outcome Notes

### Community 139 - "features/params.ts"
Cohesion: 0.05
Nodes (47): getDatabaseUrl(), registerInfraEffects(), CacheConfig, cacheGet(), cacheKey(), cacheSet(), exchange(), pickServer() (+39 more)

### Community 140 - "bugsToCSV"
Cohesion: 0.23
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
Nodes (89): createAttachment(), cachedValues, setSystemParameter(), addToGroup(), createGroupRow(), createUser(), setControl(), Taxonomy (+81 more)

### Community 147 - "API contract harness (Bugzilla 5.2 parity)"
Cohesion: 0.33
Nodes (5): API contract harness (Bugzilla 5.2 parity), Fixtures, Layout, Recording fixtures from the live 5.2 reference, Running the replay (offline, deterministic)

### Community 148 - "M6 — API contracts"
Cohesion: 0.29
Nodes (7): M6 — API contracts, Wave 28 (depends on 94; extends task 2), Wave 29 (depends on 95–99), Wave 30 (depends on 100), Wave 31 (depends on 102, 103), Wave 32 (depends on 104, 105), Wave 33 (depends on 101, 106)

### Community 149 - "Typezilla Parallel Plan — Full Bugzilla 5.2 Parity (pv3)"
Cohesion: 0.09
Nodes (22): M0 — Specification and harnesses, M3 — Bug features, M4 — Search, lists and reports, M7 — Importer and XML completeness, Risks and mitigations, Rules for every subagent prompt, Scope and acceptance criteria, Typezilla Parallel Plan — Full Bugzilla 5.2 Parity (pv3) (+14 more)

### Community 150 - "i18n.ts"
Cohesion: 0.06
Nodes (28): Comment(), CommentBody(), BugPage(), isTimeMember(), TimeTrackingWorkInput(), groupKey(), requesteeLabel(), RequestQueue (+20 more)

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
Cohesion: 0.13
Nodes (24): Session, getPreferencesForUsers(), buildWhineMail(), BuildWhineMailInput, MAIL_ROW_CAP, WhineRow, claimTick(), MAIL_COLUMNS (+16 more)

### Community 161 - "server/tsconfig.json"
Cohesion: 0.50
Nodes (3): extends, include, ../../tsconfig.base.json

### Community 164 - "M7 Notifications Brief"
Cohesion: 0.50
Nodes (3): Bugmail Composer, Email Preferences, M7 Notifications Brief

### Community 165 - "quicksearch.ts"
Cohesion: 0.10
Nodes (28): Condition, Operator, DATE_FIELDS, defaultWords(), EXEC_FIELD_MAP, EXECUTABLE_FIELDS, expandOrTerms(), FIELD_MAP (+20 more)

### Community 166 - "shared/tsconfig.json"
Cohesion: 0.50
Nodes (3): extends, include, ../../tsconfig.base.json

### Community 177 - "enabled.test.ts"
Cohesion: 0.50
Nodes (3): ENV_KEYS, load(), saved

### Community 183 - "voteSearch.test-int.ts"
Cohesion: 0.36
Nodes (5): authed(), marker(), setup(), setVotes(), votesSum()

### Community 186 - "fieldValues.ts"
Cohesion: 0.38
Nodes (5): EDITABLE_FIELD_NAMES, EditableFieldName, editableFieldNameSchema, FieldValueInput, fieldValueInputSchema

### Community 187 - "adminUsers.test.ts"
Cohesion: 0.25
Nodes (6): ADMIN, adminSession, db, inject(), plebSession, USER

### Community 188 - "impersonation.test.ts"
Cohesion: 0.25
Nodes (6): ADMIN, adminSession, db, impersonationSession, inject(), TARGET

### Community 191 - "migration31-auth-provider.test-int.ts"
Cohesion: 0.40
Nodes (5): dirs(), migrateAll(), MIGRATIONS_DIR, SCHEMA_FILE, SCRATCH_DB

### Community 197 - "advancedRegression.test.ts"
Cohesion: 0.83
Nodes (3): clausesToConditions(), clauseToConditions(), quickSearchToChart()

## Knowledge Gaps
- **55 isolated node(s):** `../../tsconfig.base.json`, `RFC-4180`, `RFC-4180`, `RFC-4180`, `RFC-4180` (+50 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 1589 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **22 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `prisma` connect `ref_vitest` to `flagRepository.ts`, `errors.ts`, `rest.ts`, `bcrypt`, `ref_vitest`, `attachmentRepository.ts`, `NotFoundError`, `features/params.ts`, `requireAuth`, `bugRepository.ts`, `run.ts`, `createTaxonomy`, `createCustomField`, `ldap.ts`, `repairs.ts`, `compat.ts`, `createApiKeyFor`, `importWriters.ts`, `context.ts`, `transport.ts`, `seeAlsoUpdate.test-int.ts`, `NotFoundError`, `scheduler.ts`, `buglistPreferencesRepository.ts`, `MysqlSourceReader`, `importRun.ts`, `mfaRepository.ts`, `ldapClient.ts`, `standardReportRepository.ts`, `bugExportRepository.ts`, `BooleanChart`, `customFieldRepository.ts`, `extensions/registry.ts`, `voteSearch.test-int.ts`, `siteParams.ts`, `bugUserLastVisitRepository.ts`, `bugParityUpdate.test-int.ts`, `requestQueueRepository.ts`, `mfaPolicy.test-int.ts`, `accountRecovery.test-int.ts`, `mailQueueRetention.ts`, `depTree.test-int.ts`, `mfaPersistence.test-int.ts`, `envAuth.ts`, `ForbiddenError`, `workflowRepository.ts`, `ref_mysql2`, `mfaLockEnforcement.test-int.ts`, `authRepository.ts`, `createTaxonomy`, `userPreferenceRepository.ts`, `UnauthorizedError`, `fidelity.test-int.ts`, `services.test-int.ts`?**
  _High betweenness centrality (0.082) - this node is a cross-community bridge._
- **Are the 11 inferred relationships involving `insertBug()` (e.g. with `makeBug()` and `makeBug()`) actually correct?**
  _`insertBug()` has 11 INFERRED edges - model-reasoned connections that need verification._
- **What connects `../../tsconfig.base.json`, `RFC-4180`, `RFC-4180` to the rest of the system?**
  _55 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `flagRepository.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.10634920634920635 - nodes in this community are weakly interconnected._
- **Why does `ValidationError` connect `customFieldRepository.ts` to `flagRepository.ts`, `errors.ts`, `rest.ts`, `attachmentRepository.ts`, `ref_vitest`, `NotFoundError`, `features/params.ts`, `requireAuth`, `bugRepository.ts`, `createTaxonomy`, `createCustomField`, `ldap.ts`, `repairs.ts`, `compat.ts`, `createApiKeyFor`, `NotFoundError`, `buglistPreferencesRepository.ts`, `mfaRepository.ts`, `standardReportRepository.ts`, `BooleanChart`, `bugUserLastVisitRepository.ts`, `bugParityUpdate.test-int.ts`, `depTree.test-int.ts`, `ForbiddenError`, `workflowRepository.ts`, `authRepository.ts`, `createTaxonomy`, `userPreferenceRepository.ts`?**
  _High betweenness centrality (0.033) - this node is a cross-community bridge._
- **Should `errors.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.09957325746799431 - nodes in this community are weakly interconnected._
- **Why does `canSeeBug()` connect `canSeeBug` to `standardReportRepository.ts`, `permissions/index.ts`, `run.ts`, `M1–M8 task index (from `docs/plans/pv3-019-parallel-plan.md`)`, `ForbiddenError`, `ProductGroupControlRecord`?**
  _High betweenness centrality (0.031) - this node is a cross-community bridge._