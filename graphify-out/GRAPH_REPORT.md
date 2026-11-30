# Graph Report - typezilla  (2026-11-30)

## Corpus Check
- 869 files · ~597,054 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 12 file(s) not represented in the graph (top: (none) 6, .example 2, .toml 1)

## Summary
- 4935 nodes · 14930 edges · 193 communities (174 shown, 19 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 341 edges (avg confidence: 0.9)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `092b3661`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- bugService.ts
- rpc/xmlrpc.ts
- ValidationError
- writers/customFields.ts
- ref_vitest
- createTaxonomy
- NotFoundError
- firstParam
- actions.ts
- ref_vitest
- ConflictError
- run.ts
- e2e/helpers.ts
- pv2-018 Task 8 — Extension / REST compatibility recon
- xml.ts
- services.test-int.ts
- tabularReport.ts
- bugs/[id]/page.tsx
- flags.ts
- ReportBuilder
- exports
- source/columns.ts
- repairs.ts
- web/package.json
- rest.ts
- bugExportRepository.ts
- importWriters.ts
- jsonrpc.contract.test-int.ts
- canSeeBug
- api.ts
- bugs.ts
- search/page.tsx
- attachmentRepository.ts
- mysql
- workflow.ts
- bugRepository.ts
- importRun.ts
- attachmentTools.ts
- dependencies
- mfaRepository.ts
- 2026-11-20 — M0 Wave 1
- seeAlso/index.ts
- ldapClient.ts
- attachmentBase.ts
- seriesRepository.ts
- subpathExports.test.ts
- siteParams.ts
- MysqlSourceReader
- routes/auth.ts
- extensions/registry.ts
- errors.ts
- writers/taxonomy.ts
- markdown.ts
- customFieldRepository.ts
- bz52.web
- Typezilla Rebuild Plan
- transform/groups.ts
- errors.ts
- errors.ts
- ref_node_fs
- import/cli.ts
- xmlrpcHarness.ts
- schemas/customFields.ts
- shadowDb.ts
- DtdXmlSourceReader
- buildCustomFieldsSchema.test.ts
- Bugzilla 5.2 Parameter Inventory (Reference Only)
- attachmentTools.ts
- rpc/jsonrpc.ts
- recoveryAfterFailures.test-int.ts
- authSecurityHardening.test-int.ts
- package.json
- bugmail.ts
- issue
- src/index.ts
- steps
- importxml.ts
- bugTokens.ts
- xmlReader.ts
- buglistFormats.ts
- paramAuth.ts
- Typezilla Status
- m5.ts
- emailPreferenceRepository.ts
- updateBug
- compileChart
- parse.ts
- ImportMap
- createGroupRow
- recoveryCounter.test-int.ts
- M6 Search and Bug Lists Brief
- requestQueueRepository.ts
- shared/package.json
- devDependencies
- writers/m4.ts
- Bugzilla 5.2 WebService Method Inventory (M0 task 1c)
- Progress log
- context.ts
- m5Writers.test.ts
- M2 Importer Implementation Brief
- bugExportRepository.ts
- ref_node_crypto
- TestUser
- workflowRepository.ts
- bugs/page.tsx
- userPreferenceRepository.ts
- ldapClient.test.ts
- flagTypeAdmin.test-int.ts
- checker.ts
- reports/page.tsx
- compilerOptions
- mfaLockEnforcement.test-int.ts
- pv2-018 Task 23 — Bugzilla REST v1 compatibility layer
- booleanChart.ts
- resolveRecipients
- helpers/db.ts
- flushMailQueue
- nav/registry.ts
- M1–M8 task index (from `docs/plans/pv3-019-parallel-plan.md`)
- importPrerequisites.test-int.ts
- Bugzilla 5.2 Parity Matrix — Index
- compilerOptions
- mfaPersistence.test-int.ts
- bugzilla-5.2-matrix.md
- params/registry.ts
- Typezilla
- bugmailDigest.test.ts
- M9 Implementation Brief — Web UI
- email/page.tsx
- csv.properties.test.ts
- booleanChartCustomFields.test.ts
- FlagType
- bugVisibilityOverrides.test.ts
- bugmailParityLocalization.test.ts
- privateOnlyBugmail.test.ts
- mfaPolicy.test-int.ts
- releaseCheck.ts
- Typezilla Status
- Custom Field EAV Storage
- M6 — API contracts
- createApiKeyFor
- bugmailParityPreferences.test.ts
- M0-M1 Implementation Plan
- install.sh
- fieldValues.ts
- allowBuilds
- migration29-user-locale.test-int.ts
- API contract harness (Bugzilla 5.2 parity)
- specific/page.tsx
- Typezilla Parallel Plan — Full Bugzilla 5.2 Parity (pv3)
- seeAlsoUpdate.test-int.ts
- workflow/index.ts
- scripts
- bugmailParityAlternatives.test.ts
- whines.ts
- Importer fidelity harness (M0 task 3)
- depTree.test-int.ts
- bugmailTimeRedaction.test.ts
- M2 — Admin configuration
- M3 — Bug features
- scheduler.ts
- server/tsconfig.json
- BugVote Model
- bugmailVisibility.test.ts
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
- Performance baseline — 100k bugs (pv3 M8 tasks 115/117)
- bugmailParityHeaders.test.ts
- Typezilla Parallel Plan — Full Bugzilla Parity (pv2)
- M5 — Mail
- resolution.test.ts
- properties.test.ts
- bugVisibility.test.ts
- sanityCheck.ts
- cadence.ts
- permissionRepository.ts
- enabled.test.ts
- mail.test.ts
- impersonation.test.ts
- fidelity.test-int.ts
- flagRepository.ts
- bugmail.test.ts

## God Nodes (most connected - your core abstractions)
1. `createUser()` - 250 edges
2. `prisma` - 249 edges
3. `createTaxonomy()` - 213 edges
4. `insertBug()` - 185 edges
5. `ValidationError` - 183 edges
6. `createGroupRow()` - 154 edges
7. `NotFoundError` - 151 edges
8. `buildApp()` - 143 edges
9. `addToGroup()` - 131 edges
10. `createApiKeyFor()` - 112 edges

## Surprising Connections (you probably didn't know these)
- `M3 task 53 + 52 — schema slice and importer M3 (2026-11-22)` --references--> `toApiBug()`  [INFERRED]
  docs/plans/pv3-019-execution.md → apps/server/src/repositories/bugRepository.ts
- `Results` --references--> `listBugs()`  [INFERRED]
  docs/perf-baseline.md → apps/server/src/repositories/bugRepository.ts
- `Wave 3 — bug list feeds (2026-11-25)` --references--> `listBugs()`  [INFERRED]
  docs/plans/pv3-020-m4.md → apps/server/src/repositories/bugRepository.ts
- `M1 — Security and data model (tasks 8–21)` --references--> `canSeeBug()`  [INFERRED]
  docs/parity/bugzilla-5.2-matrix.md → packages/shared/src/permissions/bugVisibility.ts
- `Corrections made during orchestrator verification` --references--> `BugStatus`  [INFERRED]
  docs/plans/pv3-019-execution.md → packages/shared/src/workflow/index.ts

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

## Communities (193 total, 19 thin omitted)

### Community 0 - "bugService.ts"
Cohesion: 0.05
Nodes (99): issueUpdateToken(), ActorContext, currentActor(), currentRequestId(), runWithActor(), storage, getAttachment(), addCc() (+91 more)

### Community 1 - "rpc/xmlrpc.ts"
Cohesion: 0.09
Nodes (42): logout(), resolveApiKeyUser(), revokeApiKeyByValue(), xmlrpcRoutes(), ANONYMOUS, bugAddComment(), bugComments(), bugCreate() (+34 more)

### Community 2 - "ValidationError"
Cohesion: 0.07
Nodes (45): EmailCliDeps, Out, runEmailCli(), RFC-2822, parseEmailMessage(), applyCcs(), bugIdFromField(), CommittedEmailIn (+37 more)

### Community 3 - "writers/customFields.ts"
Cohesion: 0.07
Nodes (28): existing(), ids(), runPreflight(), SourceReader, CustomFieldType, inferType(), isBoolean(), isDate() (+20 more)

### Community 4 - "ref_vitest"
Cohesion: 0.04
Nodes (49): buildApp(), firstHeader(), loggerConfig(), normalize(), resolveClientIp(), FIXTURES_DIR, SEEDS, seedUser() (+41 more)

### Community 5 - "createTaxonomy"
Cohesion: 0.04
Nodes (65): createTaxonomy(), insertBug(), makeBugs(), setup(), file(), makeBug(), setup(), authorOwnsAttachment() (+57 more)

### Community 6 - "NotFoundError"
Cohesion: 0.10
Nodes (40): NotFoundError, deleteBug(), addMember(), assertNoInheritanceCycle(), createGroup(), grantMembership(), removeMember(), requireBless() (+32 more)

### Community 7 - "firstParam"
Cohesion: 0.07
Nodes (66): ActivatePage(), Classification, ClassificationsPage(), CustomFieldsPage(), Named, FlagTypesPage(), KeywordsPage(), ParamRow (+58 more)

### Community 8 - "actions.ts"
Cohesion: 0.10
Nodes (68): addCcAction(), addCommentAction(), addComponentWatchAction(), addDependencyAction(), addSeeAlsoAction(), adminCrud(), adoptSessionCookie(), controlField() (+60 more)

### Community 9 - "ref_vitest"
Cohesion: 0.03
Nodes (70): adapter, primary, prisma, clearSentMails(), getSentMails(), MailTransport, sentMails, addComponentWatch() (+62 more)

### Community 10 - "ConflictError"
Cohesion: 0.06
Nodes (77): ConflictError, ActivityChange, recordActivity(), mapAliasConflict(), createClassification(), deleteClassification(), listClassifications(), updateClassification() (+69 more)

### Community 11 - "run.ts"
Cohesion: 0.13
Nodes (20): PreflightError, DRY_RUN_TABLES, ImportStageError, runImport(), mapFlagTarget(), mapGroupInheritance(), MappedSeeAlso, mapSeeAlso() (+12 more)

### Community 12 - "e2e/helpers.ts"
Cohesion: 0.09
Nodes (12): getActivationToken(), ADMIN, API, loginAs(), PASSWORD, USER, bugIds, createdBugs (+4 more)

### Community 13 - "pv2-018 Task 8 — Extension / REST compatibility recon"
Cohesion: 0.12
Nodes (15): toStatus(), 1.2 `/rest/*` in `apps/server/src/routes/products.ts`, 1.3 Non-`/rest` in `apps/server/src/routes/auth.ts`, 1. Current HTTP surface (authoritative line numbers), 2.1 Error envelope — incompatible code space, 2.2 List envelope — `{data,total,limit,offset}` vs `{bugs:[...]}`, 2.3 Field naming — camelCase vs Bugzilla snake_case, 2.5 Login — `/rest/login` does not exist (+7 more)

### Community 14 - "xml.ts"
Cohesion: 0.06
Nodes (42): ATTACHMENT_CONTAINERS, ATTACHMENT_SCALARS, AttachmentRow, BUG_CONTAINERS, BUG_SCALARS, BugRow, BugzillaDtdAttachment, BugzillaDtdComment (+34 more)

### Community 15 - "services.test-int.ts"
Cohesion: 0.08
Nodes (8): Auth, authed(), ENV_VARS, makeBug(), makeMailedBug(), PARAMS, radiusAccept(), startRadiusServer()

### Community 16 - "tabularReport.ts"
Cohesion: 0.12
Nodes (25): aggregateRows(), chartHeight(), crc32(), CRC_TABLE, csvEscape(), encodePng(), escapeXml(), escapeXmlAttribute() (+17 more)

### Community 17 - "bugs/[id]/page.tsx"
Cohesion: 0.07
Nodes (44): dependencies, next@^16.4.6, react@^19.3.1, react-dom@^19.3.1, CustomFieldInputs(), Comment(), CommentBody(), CommentData (+36 more)

### Community 18 - "flags.ts"
Cohesion: 0.12
Nodes (19): FlagRow, FlagTargetRow, FlagTypeRow, mapFlag(), mapFlagType(), FlagsInput, FlagTargetsInput, writeFlags() (+11 more)

### Community 19 - "ReportBuilder"
Cohesion: 0.07
Nodes (19): EntityCounts, ImportReport, ImportWarning, ReportBuilder, loadParamsWriter(), loadValuesTransform(), loadValuesWriter(), statusRows (+11 more)

### Community 20 - "exports"
Cohesion: 0.15
Nodes (13): exports, ./charts/tabularReport, ./i18n, ./import/xml, ./params, ./patch, ./permissions, ./permissions/bugVisibility (+5 more)

### Community 21 - "source/columns.ts"
Cohesion: 0.16
Nodes (15): EXPECTED_CHARSET, PreflightIssue, PreflightResult, COLUMN_ALTERNATES, OPTIONAL_FIELDDEFS_COLUMNS, OPTIONAL_SOURCE_COLUMNS, OPTIONAL_SOURCE_TABLES, SELECT_ALTERNATES (+7 more)

### Community 22 - "repairs.ts"
Cohesion: 0.20
Nodes (13): BUG_CHILD_TABLES, BugChildTable, BugIdColumn, deleteOrphanedRows(), everconfirmedMismatchWhere(), findMissingGroupControls(), MissingControl, nonTerminalStatuses() (+5 more)

### Community 23 - "web/package.json"
Cohesion: 0.12
Nodes (20): @typezilla/shared@workspace:*, devDependencies, mysql2@^3.24.6, @playwright/test@^1.64.1, @types/node@^26.6.5, @types/react@^19.3.0, @types/react-dom@^19.3.0, typescript@^5.9.3 (+12 more)

### Community 24 - "rest.ts"
Cohesion: 0.06
Nodes (47): listComponentWatches(), removeComponentWatch(), getPreferences(), listFieldValues(), listKeywords(), id, parseChart(), timeReportQuery (+39 more)

### Community 25 - "bugExportRepository.ts"
Cohesion: 0.16
Nodes (17): AttachmentRow, CommentRow, findBug(), FlagRow, formatDateOnly(), isInsider(), loadBugExport(), toBuffer() (+9 more)

### Community 26 - "importWriters.ts"
Cohesion: 0.13
Nodes (28): bugBatch(), Ctx, fetchFixtureBlob(), FIXTURE_BLOBS, importAttachments(), importBugs(), importTaxonomy(), importThroughBugs() (+20 more)

### Community 27 - "jsonrpc.contract.test-int.ts"
Cohesion: 0.12
Nodes (20): FIXTURES_DIR, JsonRpcCase, SeedContext, SEEDS, seedUser(), withLoginToken(), ContractCase, ContractFixture (+12 more)

### Community 28 - "canSeeBug"
Cohesion: 0.33
Nodes (6): M1 — Security and data model, Wave 2 (depends on 3, 5, 7), Wave 3 (depends on 8–13), Wave 4 (depends on 14, 15), Wave 5 (depends on 17), Wave 6 (depends on 16–20)

### Community 29 - "api.ts"
Cohesion: 0.08
Nodes (25): GET(), GET(), FORMATS, GET(), FORMATS, GET(), ImpersonationBanner(), metadata (+17 more)

### Community 30 - "bugs.ts"
Cohesion: 0.06
Nodes (38): ACTIVITY_FIELD_NAMES, ActivityLookups, ActivityRow, EMAIL_FIELDS, mapActivity(), BugRow, attachIdFromExtraData(), CommentRow (+30 more)

### Community 31 - "search/page.tsx"
Cohesion: 0.07
Nodes (26): config, AttachmentPage(), SiblingPatch, ToolAttachment, ToolsResponse, BugTreePage(), DependencyTree, TreeBranch() (+18 more)

### Community 32 - "attachmentRepository.ts"
Cohesion: 0.18
Nodes (18): assertAttachmentSize(), assertAttachmentVisible(), authorizeAttachmentEdit(), deleteAttachment(), FIELD_NAMES, isAdminMember(), listAttachments(), markObsolete() (+10 more)

### Community 33 - "mysql"
Cohesion: 0.05
Nodes (37): context, dockerfile, mailpit, mysql, DATABASE_URL, HOST, MYSQL_DATABASE, MYSQL_PASSWORD (+29 more)

### Community 34 - "workflow.ts"
Cohesion: 0.07
Nodes (20): BugLookups, mapBug(), mapBugTime(), KNOWN_RESOLUTIONS, KNOWN_STATUSES, mapResolution(), mapStatus(), STATUS_MAP (+12 more)

### Community 35 - "bugRepository.ts"
Cohesion: 0.03
Nodes (72): InvalidReferenceError, runBugAfterUpdateHooks(), applyBugUpdate(), applyCreateParams(), assertChangeParams(), assertMilestoneInProduct(), assertMoveAllowed(), assertOk() (+64 more)

### Community 36 - "importRun.ts"
Cohesion: 0.06
Nodes (38): FIXTURE_DIR, fixtureDbName(), loadBugzillaFixture(), failingSource(), fakeSource(), FakeSourceOptions, fullColumns(), Row (+30 more)

### Community 37 - "attachmentTools.ts"
Cohesion: 0.09
Nodes (24): byteLength(), diffPostImages(), displayPath(), escapeHtml(), fileKey(), FileState, hunkHeader(), InterdiffOptions (+16 more)

### Community 38 - "dependencies"
Cohesion: 0.08
Nodes (26): dependencies, bcrypt@^6.0.0, fastify@^5.12.7, @fastify/cookie@^11.1.3, @fastify/multipart@^10.1.5, @fastify/rate-limit@^11.2.1, @fastify/swagger@^9.9.2, @fastify/swagger-ui@^6.1.2 (+18 more)

### Community 39 - "mfaRepository.ts"
Cohesion: 0.12
Nodes (37): base32Decode(), base32Encode(), generateTotpSecret(), otpauthUrl(), totpAt(), RFC-6238, verifyTotp(), verifyTotpStep() (+29 more)

### Community 40 - "2026-11-20 — M0 Wave 1"
Cohesion: 0.08
Nodes (24): 2026-11-20 — M0 Wave 1, Corrections made during orchestrator verification, M1 execution and first gate, M2 implementation and working gate, M3 hardening wave and milestone gate (2026-11-25), M3 task 53 + 52 — schema slice and importer M3 (2026-11-22), Next work, Next work (+16 more)

### Community 41 - "seeAlso/index.ts"
Cohesion: 0.26
Nodes (12): classifyTracker(), invalid(), isSeeAlsoUrl(), NormalizedSeeAlsoUrl, normalizeSeeAlsoUrl(), positiveInt(), seeAlsoMutationBodySchema, seeAlsoReplacementSchema (+4 more)

### Community 42 - "ldapClient.ts"
Cohesion: 0.08
Nodes (39): bind(), boundConnections, cacheKey(), Connection, encodeLength(), enumerated(), integer(), ldapMessage() (+31 more)

### Community 43 - "attachmentBase.ts"
Cohesion: 0.24
Nodes (12): AttachmentBaseRequest, buildAppBaseRedirect(), buildAttachmentBaseRedirect(), DEFAULT_PORTS, isAttachmentBaseHost(), sameHost(), splitHost(), stripTrailingSlash() (+4 more)

### Community 44 - "seriesRepository.ts"
Cohesion: 0.06
Nodes (61): CollectResult, collectStats(), isRealCalendarDate(), lockName(), OLD_DATASETS, OPEN_DATASETS, RESOLVED_DATASETS, runCollection() (+53 more)

### Community 45 - "subpathExports.test.ts"
Cohesion: 0.39
Nodes (4): canCast(), exceedsBudget(), remainingBudget(), shouldAutoConfirm()

### Community 46 - "siteParams.ts"
Cohesion: 0.21
Nodes (12): DISPLAY_PARAMS, escapeHtml(), fastify, FastifyRequest, isAdmin(), maskEmails(), pathOf(), PUBLIC_PREFIXES (+4 more)

### Community 47 - "MysqlSourceReader"
Cohesion: 0.19
Nodes (5): isCfName(), MysqlSourceReader, q(), SchemaInfo, M4_TABLES

### Community 48 - "routes/auth.ts"
Cohesion: 0.08
Nodes (55): applyRegistrationPolicy(), Complexity, COMPLEXITY_RULES, configuredComplexity(), loginPasswordNeedsChange(), parseRegexpParam(), sessionCookieSettings(), activateUser() (+47 more)

### Community 49 - "extensions/registry.ts"
Cohesion: 0.10
Nodes (17): bugAfterUpdate, BugAfterUpdateContext, bugBeforeUpdate, BugBeforeUpdateContext, HookHandler, hooks, HookUnregister, HookVetoError (+9 more)

### Community 50 - "errors.ts"
Cohesion: 0.08
Nodes (36): WorkflowError, resolveUser(), addDependency(), applyCreateDependencies(), buildDirectionTree(), deepestLevel(), DependencyTree, DependencyTreeNode (+28 more)

### Community 51 - "writers/taxonomy.ts"
Cohesion: 0.20
Nodes (11): mapControlValue(), diffVisibility(), GroupControlRow, mapGroupControl(), ClassificationRow, mapClassification(), Named, TaxonomyInput (+3 more)

### Community 52 - "markdown.ts"
Cohesion: 0.31
Nodes (10): codeToken(), escapeHtml(), isBlockStart(), renderBlocks(), renderCommentMarkdown(), renderInline(), renderLinks(), stripDangerousMarkup() (+2 more)

### Community 53 - "customFieldRepository.ts"
Cohesion: 0.10
Nodes (31): addCustomFieldOption(), afterValue(), assertField(), assertProductsExist(), assertVisibilityControl(), beforeValue(), CustomFieldOptionPatch, customFieldOptionPatchSchema (+23 more)

### Community 54 - "bz52.web"
Cohesion: 0.09
Nodes (22): context, dockerfile, build, environment, image, tmpfs, volumes, build (+14 more)

### Community 55 - "Typezilla Rebuild Plan"
Cohesion: 0.09
Nodes (18): Permission Engine Design, Typezilla Rebuild Plan, Monorepo Layout, Test Strategy, Bug Workflow State Machine, M2 Identity and Sessions Brief, Permission Property Invariants, M3 Permission Engine Brief (+10 more)

### Community 56 - "transform/groups.ts"
Cohesion: 0.19
Nodes (13): CONTROL_VALUES, flattenGroups(), GroupGroupRow, GroupRow, mapGroup(), mapGroupName(), UserGroupRow, mapUser() (+5 more)

### Community 57 - "errors.ts"
Cohesion: 0.05
Nodes (59): BUGZILLA_REST_DOC, BugzillaWsError, CodedHttpError, MidairCollisionError, WatchError, fastify, FastifyRequest, requireAuth() (+51 more)

### Community 58 - "errors.ts"
Cohesion: 0.27
Nodes (15): assertInvolved(), BUG_SELECT, BugUserLastVisitRow, getLastVisit(), getLastVisits(), insiderEmails(), listLastVisits(), recordLastVisit() (+7 more)

### Community 59 - "ref_node_fs"
Cohesion: 0.06
Nodes (30): FeatureRouteModule, featureRoutes(), loadFeatureRouteModules(), fixtureDir, readme, FIXTURE_README, README, findForbiddenImports() (+22 more)

### Community 60 - "import/cli.ts"
Cohesion: 0.14
Nodes (17): CliDeps, defaultSource(), errorText(), issueLines(), legacyXml(), Out, printReport(), printWarnings() (+9 more)

### Community 61 - "xmlrpcHarness.ts"
Cohesion: 0.17
Nodes (17): decodeEntities(), decodeValue(), decodeXmlRpcResponse(), encodeValue(), encodeXmlRpcCall(), escapeXml(), loadXmlRpcFixtures(), normalizeXmlRpcVolatile() (+9 more)

### Community 62 - "schemas/customFields.ts"
Cohesion: 0.10
Nodes (20): CUSTOM_FIELD_TYPES, CustomFieldInput, customFieldInputSchema, customFieldNameSchema, CustomFieldOptionInput, customFieldOptionInputSchema, CustomFieldType, customFieldTypeSchema (+12 more)

### Community 63 - "shadowDb.ts"
Cohesion: 0.14
Nodes (15): getDatabaseUrl(), registerInfraEffects(), INFRA_PARAMS, InfraParams, loadInfraParams(), perRequest, readInfraParams(), clients (+7 more)

### Community 64 - "DtdXmlSourceReader"
Cohesion: 0.18
Nodes (3): decimal2(), DtdXmlSourceReader, SourceRow

### Community 65 - "buildCustomFieldsSchema.test.ts"
Cohesion: 0.20
Nodes (10): buildCustomFieldsSchema(), isClear(), all, create(), due, flag, tags, team (+2 more)

### Community 66 - "Bugzilla 5.2 Parameter Inventory (Reference Only)"
Cohesion: 0.11
Nodes (19): Bugzilla 5.2 Parameter Inventory (Reference Only), Counts, Panel: Admin (`Bugzilla/Config/Admin.pm`, sortkey 200) — 4 parameters, Panel: Advanced (`Bugzilla/Config/Advanced.pm`, sortkey 1700) — 4 parameters, Panel: Attachment (`Bugzilla/Config/Attachment.pm`, sortkey 400) — 5 parameters, Panel: Auth (`Bugzilla/Config/Auth.pm`, sortkey 300) — 14 parameters, Panel: BugChange (`Bugzilla/Config/BugChange.pm`, sortkey 500) — 7 parameters, Panel: BugFields (`Bugzilla/Config/BugFields.pm`, sortkey 600) — 10 parameters (+11 more)

### Community 67 - "attachmentTools.ts"
Cohesion: 0.27
Nodes (12): getSystemParameterValuesFresh(), AttachmentBaseConfig, attachmentMeta(), attachmentToolsRoutes(), authorizeContentViewer(), baseConfig(), decodeUtf8(), flagOff() (+4 more)

### Community 68 - "rpc/jsonrpc.ts"
Cohesion: 0.18
Nodes (13): jsonrpcRoutes(), asParam(), Handler, handlers, idList(), JsonRpcError, JsonRpcRequest, JsonRpcResponse (+5 more)

### Community 69 - "recoveryAfterFailures.test-int.ts"
Cohesion: 0.26
Nodes (10): base32Decode(), codeFor(), enrollAndActivate(), fourWrongTotp(), passwordLoginForMfa(), post(), STEP, T0 (+2 more)

### Community 70 - "authSecurityHardening.test-int.ts"
Cohesion: 0.24
Nodes (9): base32Decode(), codeFor(), enrollAndActivate(), passwordLoginForMfa(), post(), STEP, T0, totpAt() (+1 more)

### Community 71 - "package.json"
Cohesion: 0.12
Nodes (18): devDependencies, typescript@^5.9.3, vitest@^5.0.5, typescript, vitest, name, packageManager, private (+10 more)

### Community 72 - "bugmail.ts"
Cohesion: 0.09
Nodes (34): runMailBeforeSendHooks(), BugChange, claimableDigest(), determineEvents(), DigestEntry, digestSchedulerEnabled(), escapeHtml(), EventType (+26 more)

### Community 73 - "issue"
Cohesion: 0.37
Nodes (18): dtdChild(), dtdInt(), dtdOptDate(), dtdOptInt(), dtdOptStr(), dtdPerson(), dtdReqDate(), dtdReqInt() (+10 more)

### Community 74 - "src/index.ts"
Cohesion: 0.04
Nodes (47): FeatureCatalog, loadFeatureCatalogs(), mergeFeatureCatalogs(), fromAcceptLanguage(), resolveLocale(), here, referencedKeys(), SRC_ROOTS (+39 more)

### Community 75 - "steps"
Cohesion: 0.09
Nodes (28): runs-on, steps, jobs, e2e, security, test, name, on (+20 more)

### Community 76 - "importxml.ts"
Cohesion: 0.15
Nodes (12): DtdWarning, Prisma, ResolvedAttachment, ResolvedBug, ResolvedComment, ResolvedFlag, BugzillaDtdBug, BugzillaDtdDocument (+4 more)

### Community 77 - "bugTokens.ts"
Cohesion: 0.06
Nodes (42): assertTokenSecretConfigured(), canonicalIds(), decode(), encode(), expiresAt(), issueMassToken(), resolveTokenSecret(), secret() (+34 more)

### Community 78 - "xmlReader.ts"
Cohesion: 0.19
Nodes (4): XmlSourceReader, DEFAULT_KEYWORD_IDS, DependencyRow, ParsedBug

### Community 79 - "buglistFormats.ts"
Cohesion: 0.05
Nodes (56): BuglistPreferences, BuglistPreferencesPatch, BuglistSortKey, decodeColumns(), decodeSort(), getBuglistPreferences(), updateBuglistPreferences(), baseUrlFor() (+48 more)

### Community 80 - "paramAuth.ts"
Cohesion: 0.09
Nodes (26): AuthProvider, fastify, FastifyInstance, getAuthProvider(), ldapEnvConfig(), parseRoleMap(), LDAP_PARAMS, ldapOverrides() (+18 more)

### Community 81 - "Typezilla Status"
Cohesion: 0.17
Nodes (11): M1 Parity Fields and Audit Completeness, M2 Bugzilla 5 Importer, M4 Reports and Whining, M5 Voting, Post-v1 Implementation Plan, M4 Outcome Notes, M4 Reports and Whining Brief, M5 Review Follow-ups (+3 more)

### Community 82 - "m5.ts"
Cohesion: 0.15
Nodes (14): ComponentWatchRow, EmailSettingRow, M5Rows, NamedqueryGroupMapRow, RUN_DAY_TO_ISO, runDayCadence(), runTimeHour(), UserGroupRow (+6 more)

### Community 83 - "emailPreferenceRepository.ts"
Cohesion: 0.15
Nodes (20): assertMatrixCellKey(), getMatrixPreference(), getPreferencesForUsers(), isGlobalEvent(), isMatrixEvent(), legacyEventName(), MATRIX_CELLS, matrixCellKey() (+12 more)

### Community 84 - "updateBug"
Cohesion: 0.05
Nodes (33): updateBug(), createCustomField(), invalidate(), createUser(), setup(), setupOutsider(), many(), seed() (+25 more)

### Community 85 - "compileChart"
Cohesion: 0.15
Nodes (11): CHART_FIELDS, compileChart(), one(), single(), chart, condition, field, operator (+3 more)

### Community 86 - "parse.ts"
Cohesion: 0.23
Nodes (15): collectParts(), decodeAttachmentBody(), decodeQuotedPrintable(), decodeText(), EmailAttachment, findHeaderBodySep(), headerParam(), ParsedEmail (+7 more)

### Community 88 - "createGroupRow"
Cohesion: 0.04
Nodes (80): createAttachment(), setSystemParameter(), FIXTURES_DIR, grantAdmin(), grantEditbugs(), referenceTaxonomyTuple(), SeedContext, seedReferenceTaxonomy() (+72 more)

### Community 89 - "recoveryCounter.test-int.ts"
Cohesion: 0.24
Nodes (9): base32Decode(), codeFor(), enrollAndActivate(), passwordLoginForMfa(), post(), STEP, T0, totpAt() (+1 more)

### Community 90 - "M6 Search and Bug Lists Brief"
Cohesion: 0.15
Nodes (9): Whine Scheduler, Boolean Chart Query Builder, CSV Export Function, Quicksearch Parser, Saved Searches, M6 Search and Bug Lists Brief, CSV Export, Grouped-Count Reports (+1 more)

### Community 91 - "requestQueueRepository.ts"
Cohesion: 0.21
Nodes (12): GROUP_KEYS, groupKey(), isRequestGroup(), isRequestStatus(), listRequests(), RequestGroup, RequestQueue, RequestQueueQuery (+4 more)

### Community 92 - "shared/package.json"
Cohesion: 0.19
Nodes (13): dependencies, zod@^4.6.7, devDependencies, fast-check@^4.10.2, @types/node@^26.6.6, typescript@^5.9.3, @types/node, typescript (+5 more)

### Community 93 - "devDependencies"
Cohesion: 0.12
Nodes (18): openapi-types@^12.1.3, devDependencies, @apidevtools/swagger-parser@^13.1.0, @types/bcrypt@^6.0.0, @types/nodemailer@^8.0.2, typescript@^5.9.3, vitest@^5.0.5, typescript (+10 more)

### Community 94 - "writers/m4.ts"
Cohesion: 0.21
Nodes (19): asUtcDate(), BugUserLastVisitRow, CategoryGroupMapRow, NamedqueryFooterLinkRow, NamedqueryGroupMapRow, ProfileSettingRow, SeriesDataRow, seriesDate() (+11 more)

### Community 95 - "Bugzilla 5.2 WebService Method Inventory (M0 task 1c)"
Cohesion: 0.15
Nodes (13): Bugzilla 5.2 WebService Method Inventory (M0 task 1c), Bugzilla::WebService::Bug, Bugzilla::WebService::BugUserLastVisit, Bugzilla::WebService::Bugzilla, Bugzilla::WebService::Classification, Bugzilla::WebService::Component, Bugzilla::WebService::FlagType, Bugzilla::WebService::Group (+5 more)

### Community 96 - "Progress log"
Cohesion: 0.12
Nodes (15): Checklist, M4 gate — PASS (2026-11-27), Progress log, pv3 M4 — search, lists, reports, charts, requests, user pages, Scope and reference, Slice order, Wave 1 — request queue (2026-11-25), Wave 2 — most-frequently-reported (2026-11-25) (+7 more)

### Community 97 - "context.ts"
Cohesion: 0.10
Nodes (26): AttachmentRow, mapAttachment(), NamedQueryRow, AttachmentInput, writeAttachment(), CommentTagInput, writeCommentTags(), loadMap() (+18 more)

### Community 98 - "m5Writers.test.ts"
Cohesion: 0.22
Nodes (6): loadM5Writer(), materializedOptOuts(), NEXT_RUN, Row, write(), defaultEnabledCells()

### Community 99 - "M2 Importer Implementation Brief"
Cohesion: 0.18
Nodes (9): Bugzilla 5 Test Fixture, Golden Import Snapshot, ImportMap Id Mapping, Import Report, M2 Importer Implementation Brief, M2 Outcome Notes, Import Preflight Checks, Source Charset Modes (+1 more)

### Community 100 - "bugExportRepository.ts"
Cohesion: 0.22
Nodes (14): boolAttr(), el(), escapeAttribute(), escapeXml(), flagTag(), formatDate(), formatTime(), formatTimestamp() (+6 more)

### Community 101 - "ref_node_crypto"
Cohesion: 0.16
Nodes (15): INVALID_CREDENTIALS, isLocalAccount(), signInDirectoryAccount(), loginInput, RadiusConfig, attribute(), hidePassword(), md5() (+7 more)

### Community 102 - "TestUser"
Cohesion: 0.08
Nodes (23): TestUser, changeEmail(), failLogins(), login(), loginAsAdmin(), mailTo(), post(), T0 (+15 more)

### Community 103 - "workflowRepository.ts"
Cohesion: 0.16
Nodes (16): assertNoStrandedBugs(), getWorkflowDefinition(), pairKey(), saveWorkflowDefinition(), WorkflowDb, DEFAULT_WORKFLOW, ParsedWorkflowDefinition, statusDefSchema (+8 more)

### Community 104 - "bugs/page.tsx"
Cohesion: 0.17
Nodes (13): BugRow, MassChangeTable(), PRIORITIES, BugListPage(), BuglistPreferences, columnsParam(), resolveColumns(), resolveSort() (+5 more)

### Community 105 - "userPreferenceRepository.ts"
Cohesion: 0.11
Nodes (32): BUG_SELECT, listPersonalBugs(), listPersonalRequests(), listPersonalVotes(), Paged, PersonalBugRole, PersonalBugRow, PersonalRequestRole (+24 more)

### Community 106 - "ldapClient.test.ts"
Cohesion: 0.33
Nodes (12): encodeLength(), enumerated(), ldapMessage(), ldapResult(), octetString(), parseChildren(), parseTlv(), SearchEvent (+4 more)

### Community 107 - "flagTypeAdmin.test-int.ts"
Cohesion: 0.07
Nodes (14): createVersion(), duplicateFixture(), MoveFixture, moveFixture(), apiUser(), BINARY, MailOptions, SERVER_DIR (+6 more)

### Community 108 - "checker.ts"
Cohesion: 0.29
Nodes (9): getTransport(), ascending(), bugIdsWhere(), runSanityChecks(), SanityProblem, findOrphanedRows(), sendScheduledSanityCheckMail(), loadChecker() (+1 more)

### Community 109 - "reports/page.tsx"
Cohesion: 0.13
Nodes (16): GROUP_BY_FIELDS, Report, ReportGroup, ReportsPage(), SavedSearch, TabularPage, TabularTable, TimeReport (+8 more)

### Community 110 - "compilerOptions"
Cohesion: 0.18
Nodes (10): compilerOptions, allowJs, incremental, jsx, moduleResolution, plugins, exclude, extends (+2 more)

### Community 111 - "mfaLockEnforcement.test-int.ts"
Cohesion: 0.26
Nodes (10): base32Decode(), codeFor(), enrollAndActivate(), lockOutViaWrongTotp(), passwordLoginForMfa(), post(), STEP, T0 (+2 more)

### Community 112 - "pv2-018 Task 23 — Bugzilla REST v1 compatibility layer"
Cohesion: 0.25
Nodes (7): 1. Auth (Bugzilla credential forms), 2. login / logout / valid_login, 3. Bug routes and response shapes, 4. cc / votes adapters, product / user / field, 5. Intentional deviations (documented, not chased), 6. Test/verification record, pv2-018 Task 23 — Bugzilla REST v1 compatibility layer

### Community 113 - "booleanChart.ts"
Cohesion: 0.13
Nodes (21): BooleanChartGroup, BugWhere, ChartField, compileCondition(), compileConditionLeaf(), compileCustomCondition(), conditionSchema, customEqualsLeaf() (+13 more)

### Community 114 - "resolveRecipients"
Cohesion: 0.23
Nodes (8): ComponentWatcher, RecipientOptions, resolveRecipients(), bug, recipientsFor(), base, base, Wave 2 (depends on 1 — green for wave-1 behaviors; builders need their red tests to exist)

### Community 115 - "helpers/db.ts"
Cohesion: 0.03
Nodes (79): mysql-memory-server@^1.17.0, SEED_PASSWORD, bootStandalone(), bootWorkerDb(), createCachedConnect(), defaultDeps, MySQLDB, resolveWorkerId() (+71 more)

### Community 116 - "flushMailQueue"
Cohesion: 0.31
Nodes (10): claimable(), createEnvTransport(), deliver(), flushMailQueue(), isOn(), readParam(), send(), sendViaSmtp() (+2 more)

### Community 117 - "nav/registry.ts"
Cohesion: 0.36
Nodes (6): navItems, loadNavItems(), NavItemModule, navItemsFor(), NavAudience, NavItem

### Community 118 - "M1–M8 task index (from `docs/plans/pv3-019-parallel-plan.md`)"
Cohesion: 0.20
Nodes (10): M0 — Specification and harnesses (tasks 1–7), M1–M8 task index (from `docs/plans/pv3-019-parallel-plan.md`), M1 — Security and data model (tasks 8–21), M2 — Admin configuration (tasks 22–44), M3 — Bug features (tasks 45–63), M4 — Search, lists and reports (tasks 64–82), M5 — Mail (tasks 83–94), M6 — API contracts (tasks 95–107) (+2 more)

### Community 119 - "importPrerequisites.test-int.ts"
Cohesion: 0.39
Nodes (4): CORE_GROUPS, ensureCoreGroups(), runSeed(), CORE

### Community 120 - "Bugzilla 5.2 Parity Matrix — Index"
Cohesion: 0.29
Nodes (7): Accepted non-blocking gaps, Assessment progress, Bugzilla 5.2 Parity Matrix — Index, M8 closure counts, Owning milestone/task explanation, Scope definitions, Status of this index

### Community 121 - "compilerOptions"
Cohesion: 0.20
Nodes (9): compilerOptions, esModuleInterop, forceConsistentCasingInFileNames, module, moduleResolution, noEmit, skipLibCheck, strict (+1 more)

### Community 122 - "mfaPersistence.test-int.ts"
Cohesion: 0.14
Nodes (15): headerName(), headerValue(), resolveEnvUser(), USER_SELECT, AUTH_PROVIDER_ENV, base32Decode(), challengeRow(), codeFor() (+7 more)

### Community 123 - "bugzilla-5.2-matrix.md"
Cohesion: 0.22
Nodes (4): Bugzilla 5.2 Reference Inventory — CGI Scripts, email_in.pl, and User Settings, Root CGI scripts and email_in.pl, Row counts, User setting definitions

### Community 124 - "params/registry.ts"
Cohesion: 0.11
Nodes (26): planParameters(), writeParameters(), canonicalDefault(), invalidateParameterCache(), listSystemParameters(), esc(), isSecret(), MASKED_SECRET (+18 more)

### Community 125 - "Typezilla"
Cohesion: 0.22
Nodes (3): Bugzilla 5 Importer, Custom Fields, Typezilla

### Community 126 - "bugmailDigest.test.ts"
Cohesion: 0.22
Nodes (4): digestApi, getUserPreferenceMock, sendMail, state

### Community 127 - "M9 Implementation Brief — Web UI"
Cohesion: 0.22
Nodes (8): Conventions, Environment variables for apps/web, M9 Implementation Brief — Web UI, New packages in apps/web, Next.js app setup in `apps/web/`, Playwright e2e tests (`apps/web/e2e/`), Playwright setup notes, Scope

### Community 128 - "email/page.tsx"
Cohesion: 0.25
Nodes (8): DELIVERY_LABEL_KEYS, DELIVERY_SETTINGS, eventLabel(), MATRIX_EVENT_ROWS, ProfileEmailPage(), ROLE_COLUMNS, ROLE_KEYS, UserPreference

### Community 129 - "csv.properties.test.ts"
Cohesion: 0.23
Nodes (6): bugsToCSV(), cell(), RFC-4180, cell, RFC-4180, RFC-4180

### Community 130 - "booleanChartCustomFields.test.ts"
Cohesion: 0.33
Nodes (4): OPERATORS, cf(), customFields, one()

### Community 131 - "FlagType"
Cohesion: 0.21
Nodes (13): Session, FlagType, Keyword, Component, Named, Attachment, Bug, Series (+5 more)

### Community 132 - "bugVisibilityOverrides.test.ts"
Cohesion: 0.20
Nodes (6): ProductGroupControlRecord, BugVisibilityContext, Ctx, ctx(), reporterAndCc(), Flag

### Community 133 - "bugmailParityLocalization.test.ts"
Cohesion: 0.29
Nodes (4): instant, sendLocalizedMail(), sendMail, state

### Community 135 - "mfaPolicy.test-int.ts"
Cohesion: 0.23
Nodes (11): base32Decode(), codeFor(), createAdmin(), enrollAndActivate(), post(), put(), requireMfa(), STEP (+3 more)

### Community 136 - "releaseCheck.ts"
Cohesion: 0.29
Nodes (9): CacheConfig, cacheGet(), cacheKey(), cacheSet(), exchange(), pickServer(), fetchText(), lastAttempt (+1 more)

### Community 137 - "Typezilla Status"
Cohesion: 0.29
Nodes (4): Ops 015 Harness and Hygiene, Phase 5 Cost Results, Parallel Integration Suite, Per-worker Database Schemas

### Community 138 - "Custom Field EAV Storage"
Cohesion: 0.29
Nodes (5): M3 Custom Fields, Runtime Zod Schema Builder, Custom Field EAV Storage, M3 Custom Fields Implementation Brief, M3 Outcome Notes

### Community 139 - "M6 — API contracts"
Cohesion: 0.29
Nodes (7): M6 — API contracts, Wave 28 (depends on 94; extends task 2), Wave 29 (depends on 95–99), Wave 30 (depends on 100), Wave 31 (depends on 102, 103), Wave 32 (depends on 104, 105), Wave 33 (depends on 101, 106)

### Community 140 - "createApiKeyFor"
Cohesion: 0.03
Nodes (38): createApiKeyFor(), authed(), defaultPreferences, apiHeaders(), authHeaders(), actor(), Actor, actor() (+30 more)

### Community 141 - "bugmailParityPreferences.test.ts"
Cohesion: 0.17
Nodes (7): events, EVT, getPreferencesForUsers, REL, roles, sendMail, state

### Community 142 - "M0-M1 Implementation Plan"
Cohesion: 0.29
Nodes (5): M0-M1 Implementation Brief, mysql-memory-server Integration Testing, BugActivity Audit Rows, M0-M1 Implementation Plan, truncateAll Per-test Reset

### Community 143 - "install.sh"
Cohesion: 0.52
Nodes (6): die(), info(), prompt(), install.sh script, success(), warn()

### Community 144 - "fieldValues.ts"
Cohesion: 0.38
Nodes (5): EDITABLE_FIELD_NAMES, EditableFieldName, editableFieldNameSchema, FieldValueInput, fieldValueInputSchema

### Community 145 - "allowBuilds"
Cohesion: 0.29
Nodes (6): allowBuilds, bcrypt, esbuild, prisma, @prisma/engines, packages

### Community 146 - "migration29-user-locale.test-int.ts"
Cohesion: 0.40
Nodes (5): dirs(), migrateAll(), MIGRATIONS_DIR, SCHEMA_FILE, SCRATCH_DB

### Community 147 - "API contract harness (Bugzilla 5.2 parity)"
Cohesion: 0.29
Nodes (6): API contract harness (Bugzilla 5.2 parity), Fixtures, Layout, Real clients (XML-RPC, JSON-RPC and REST), Recording fixtures from the live 5.2 reference, Running the replay (offline, deterministic)

### Community 148 - "specific/page.tsx"
Cohesion: 0.29
Nodes (7): BugRow, CLOSED_STATUSES, Comment, commentWordsMatch(), MetaProduct, OPEN_STATUSES, SpecificBugSearchPage()

### Community 149 - "Typezilla Parallel Plan — Full Bugzilla 5.2 Parity (pv3)"
Cohesion: 0.12
Nodes (16): M4 — Search, lists and reports, M7 — Importer and XML completeness, M8 — Final checks, Risks and mitigations, Rules for every subagent prompt, Scope and acceptance criteria, Typezilla Parallel Plan — Full Bugzilla 5.2 Parity (pv3), Wave 19 (depends on 63) (+8 more)

### Community 150 - "seeAlsoUpdate.test-int.ts"
Cohesion: 0.24
Nodes (4): authHeaders(), editorFixture(), getBug(), putBug()

### Community 151 - "workflow/index.ts"
Cohesion: 0.17
Nodes (11): Delegation outcomes, M0 — Specification and harnesses, Wave 1 (parallel), REOPEN_TARGETS, TRANSITIONS, validateTransition(), ValidationResult, ALL (+3 more)

### Community 152 - "scripts"
Cohesion: 0.33
Nodes (6): scripts, dev, import, seed, test:integration, test:perf

### Community 153 - "bugmailParityAlternatives.test.ts"
Cohesion: 0.29
Nodes (3): getUserPreference, sendMail, state

### Community 155 - "Importer fidelity harness (M0 task 3)"
Cohesion: 0.40
Nodes (4): Current state: reference-generated dump, Importer fidelity harness (M0 task 3), Regenerating the reference dump, Running

### Community 156 - "depTree.test-int.ts"
Cohesion: 0.12
Nodes (17): CLIENTS_DIR, execFileAsync, runCli(), runProcess(), runPython(), seedBug(), configureDot(), link() (+9 more)

### Community 158 - "M2 — Admin configuration"
Cohesion: 0.29
Nodes (7): M2 — Admin configuration, Wave 10 (depends on 33–39), Wave 11 (depends on 40, 41), Wave 12 (depends on 42, 43), Wave 7 (depends on 21; uses task 6), Wave 8 (depends on 22–29), Wave 9 (depends on 30–32)

### Community 159 - "M3 — Bug features"
Cohesion: 0.29
Nodes (7): M3 — Bug features, Wave 13 (depends on 44), Wave 14 (depends on 45–52), Wave 15 (depends on 53), Wave 16 (depends on 56–59), Wave 17 (depends on 60), Wave 18 (depends on 54–62)

### Community 160 - "scheduler.ts"
Cohesion: 0.13
Nodes (26): buildWhineMail(), BuildWhineMailInput, MAIL_ROW_CAP, WhineRow, WhineSection, claimTick(), deliveryRecipients(), MAIL_COLUMNS (+18 more)

### Community 161 - "server/tsconfig.json"
Cohesion: 0.50
Nodes (3): extends, include, ../../tsconfig.base.json

### Community 164 - "M7 Notifications Brief"
Cohesion: 0.50
Nodes (3): Bugmail Composer, Email Preferences, M7 Notifications Brief

### Community 165 - "quicksearch.ts"
Cohesion: 0.09
Nodes (32): clausesToConditions(), clauseToConditions(), clauseToGroups(), DATE_FIELDS, defaultWords(), EXEC_FIELD_MAP, EXECUTABLE_FIELDS, expandOrTerms() (+24 more)

### Community 166 - "shared/tsconfig.json"
Cohesion: 0.50
Nodes (3): extends, include, ../../tsconfig.base.json

### Community 176 - "Performance baseline — 100k bugs (pv3 M8 tasks 115/117)"
Cohesion: 0.40
Nodes (4): Finding and fix (task 117), Observations (not fixed), Performance baseline — 100k bugs (pv3 M8 tasks 115/117), Results

### Community 178 - "Typezilla Parallel Plan — Full Bugzilla Parity (pv2)"
Cohesion: 0.50
Nodes (3): Context for the executing session, Execution notes for the orchestrating session, Typezilla Parallel Plan — Full Bugzilla Parity (pv2)

### Community 179 - "M5 — Mail"
Cohesion: 0.33
Nodes (6): M5 — Mail, Wave 23 (depends on 82), Wave 24 (depends on 83–87), Wave 25 (depends on 88), Wave 26 (depends on 89), Wave 27 (depends on 90–93)

### Community 180 - "resolution.test.ts"
Cohesion: 0.40
Nodes (3): validateResolution(), NEEDS, OPEN

### Community 181 - "properties.test.ts"
Cohesion: 0.40
Nodes (4): control, controls, flagFns, groupIds

### Community 182 - "bugVisibility.test.ts"
Cohesion: 0.24
Nodes (5): VisibilityControl, CONTROL_VALUES, distinctIds(), groupsAndOutsideUser(), userIdOutsideGroups()

### Community 183 - "sanityCheck.ts"
Cohesion: 0.67
Nodes (3): repairBody, sanityCheckRoutes(), runSanityRepair()

### Community 184 - "cadence.ts"
Cohesion: 0.36
Nodes (6): isDue(), isoDayOfWeek(), nextDueAfter(), slotOn(), WhineScheduleSpec, daily

### Community 185 - "permissionRepository.ts"
Cohesion: 0.05
Nodes (102): ForbiddenError, assertGroupChangeAllowed(), compileBugWhere(), listBugs(), withCustomFields(), addComment(), editComment(), listComments() (+94 more)

### Community 186 - "enabled.test.ts"
Cohesion: 0.50
Nodes (3): ENV_KEYS, load(), saved

### Community 188 - "impersonation.test.ts"
Cohesion: 0.25
Nodes (6): ADMIN, adminSession, db, impersonationSession, inject(), TARGET

### Community 192 - "fidelity.test-int.ts"
Cohesion: 0.29
Nodes (4): SQL_PATH, statusMappings, targetRows(), targetTables()

### Community 199 - "flagRepository.ts"
Cohesion: 0.10
Nodes (26): activityEntry(), activityValue(), addFlagExclusion(), addFlagInclusion(), addTarget(), assertApplies(), ccAddresses(), clearFlag() (+18 more)

## Knowledge Gaps
- **63 isolated node(s):** `RFC-2822`, `RFC-822`, `../../tsconfig.base.json`, `RFC-6238`, `RFC-6238` (+58 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 1801 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **19 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `prisma` connect `ref_vitest` to `bugService.ts`, `rpc/xmlrpc.ts`, `ValidationError`, `ref_vitest`, `createTaxonomy`, `NotFoundError`, `mfaPolicy.test-int.ts`, `ConflictError`, `run.ts`, `createApiKeyFor`, `services.test-int.ts`, `source/columns.ts`, `repairs.ts`, `seeAlsoUpdate.test-int.ts`, `rest.ts`, `bugExportRepository.ts`, `importWriters.ts`, `jsonrpc.contract.test-int.ts`, `depTree.test-int.ts`, `attachmentRepository.ts`, `scheduler.ts`, `bugRepository.ts`, `importRun.ts`, `mfaRepository.ts`, `ldapClient.ts`, `seriesRepository.ts`, `siteParams.ts`, `routes/auth.ts`, `extensions/registry.ts`, `errors.ts`, `customFieldRepository.ts`, `permissionRepository.ts`, `errors.ts`, `errors.ts`, `import/cli.ts`, `shadowDb.ts`, `fidelity.test-int.ts`, `recoveryAfterFailures.test-int.ts`, `authSecurityHardening.test-int.ts`, `flagRepository.ts`, `bugmail.ts`, `importxml.ts`, `bugTokens.ts`, `buglistFormats.ts`, `paramAuth.ts`, `emailPreferenceRepository.ts`, `updateBug`, `createGroupRow`, `recoveryCounter.test-int.ts`, `requestQueueRepository.ts`, `context.ts`, `ref_node_crypto`, `TestUser`, `workflowRepository.ts`, `userPreferenceRepository.ts`, `flagTypeAdmin.test-int.ts`, `checker.ts`, `mfaLockEnforcement.test-int.ts`, `helpers/db.ts`, `importPrerequisites.test-int.ts`, `mfaPersistence.test-int.ts`, `params/registry.ts`?**
  _High betweenness centrality (0.089) - this node is a cross-community bridge._
- **Are the 11 inferred relationships involving `insertBug()` (e.g. with `makeBug()` and `makeBug()`) actually correct?**
  _`insertBug()` has 11 INFERRED edges - model-reasoned connections that need verification._
- **What connects `RFC-2822`, `RFC-822`, `../../tsconfig.base.json` to the rest of the system?**
  _63 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `bugService.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.05088265835929388 - nodes in this community are weakly interconnected._
- **Why does `ValidationError` connect `ValidationError` to `bugService.ts`, `rpc/xmlrpc.ts`, `ref_vitest`, `createTaxonomy`, `NotFoundError`, `ref_vitest`, `ConflictError`, `repairs.ts`, `rest.ts`, `depTree.test-int.ts`, `attachmentRepository.ts`, `bugRepository.ts`, `mfaRepository.ts`, `ldapClient.ts`, `seriesRepository.ts`, `routes/auth.ts`, `errors.ts`, `customFieldRepository.ts`, `sanityCheck.ts`, `permissionRepository.ts`, `errors.ts`, `errors.ts`, `rpc/jsonrpc.ts`, `flagRepository.ts`, `buglistFormats.ts`, `paramAuth.ts`, `emailPreferenceRepository.ts`, `updateBug`, `parse.ts`, `createGroupRow`, `ref_node_crypto`, `workflowRepository.ts`, `userPreferenceRepository.ts`, `flagTypeAdmin.test-int.ts`, `params/registry.ts`?**
  _High betweenness centrality (0.030) - this node is a cross-community bridge._
- **Should `rpc/xmlrpc.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.08973172987974098 - nodes in this community are weakly interconnected._
- **Why does `zod` connect `errors.ts` to `NotFoundError`, `ConflictError`, `xml.ts`, `fieldValues.ts`, `rest.ts`, `bugExportRepository.ts`, `attachmentRepository.ts`, `bugRepository.ts`, `dependencies`, `mfaRepository.ts`, `seeAlso/index.ts`, `ldapClient.ts`, `seriesRepository.ts`, `routes/auth.ts`, `errors.ts`, `customFieldRepository.ts`, `sanityCheck.ts`, `permissionRepository.ts`, `errors.ts`, `schemas/customFields.ts`, `attachmentTools.ts`, `flagRepository.ts`, `src/index.ts`, `importxml.ts`, `buglistFormats.ts`, `devDependencies`, `ref_node_crypto`, `workflowRepository.ts`, `userPreferenceRepository.ts`, `booleanChart.ts`, `mfaPersistence.test-int.ts`, `params/registry.ts`?**
  _High betweenness centrality (0.028) - this node is a cross-community bridge._