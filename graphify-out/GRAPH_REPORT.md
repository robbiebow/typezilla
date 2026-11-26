# Graph Report - typezilla  (2026-11-25)

## Corpus Check
- 709 files · ~457,300 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 12 file(s) not represented in the graph (top: (none) 6, .example 2, .toml 1)

## Summary
- 3942 nodes · 11763 edges · 168 communities (151 shown, 17 thin omitted)
- Extraction: 97% EXTRACTED · 3% INFERRED · 0% AMBIGUOUS · INFERRED: 299 edges (avg confidence: 0.9)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `2f9b1b11`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- permissions/index.ts
- flagTypeAdmin.test-int.ts
- rest.ts
- ForbiddenError
- ref_vitest
- buglistFormats.ts
- web/package.json
- firstParam
- actions.ts
- ref_vitest
- ConflictError
- ValidationError
- e2e/helpers.ts
- shadowDb.ts
- xml.ts
- writers/customFields.ts
- coreAuth.test-int.ts
- bugs/[id]/page.tsx
- bugRepository.ts
- ReportBuilder
- requireAuth
- ldap.ts
- 2026-11-20 — M0 Wave 1
- bugs.ts
- compat.ts
- createApiKeyFor
- importWriters.ts
- The plan
- run.ts
- workflow.ts
- importRun.ts
- BugStatus
- transport.ts
- mysql
- resolveRecipients
- errorEnvelope.ts
- importPreflight.test-int.ts
- attachmentTools.ts
- server/package.json
- mfaRepository.ts
- attachmentTools.ts
- MysqlSourceReader
- ldapClient.ts
- massChange.ts
- attachmentBase.ts
- m1Attachments.test.ts
- authRepository.ts
- mysqlReader.ts
- writers/taxonomy.ts
- bugmail.ts
- cli.ts
- lookupMap
- ref_node_fs
- errors.ts
- bz52.web
- Typezilla Rebuild Plan
- t.ts
- dependencyRepository.ts
- transform/groups.ts
- systemParameterRepository.ts
- accountRecovery.test-int.ts
- bugGroupsDerivedRead.test-int.ts
- services.test-int.ts
- seeAlso/index.ts
- recorder.ts
- compileChart
- Bugzilla 5.2 Parameter Inventory (Reference Only)
- requestQueueRepository.ts
- mfaPolicy.test-int.ts
- createGroupRow
- run/page.tsx
- package.json
- shared/package.json
- ldapClient.test.ts
- mfaPersistence.test-int.ts
- steps
- schemas/customFields.ts
- recoveryAfterFailures.test-int.ts
- api.ts
- quicksearch.ts
- bugExportRepository.ts
- Typezilla Status
- mailQueueRetention.ts
- Typezilla Parallel Plan — Full Bugzilla 5.2 Parity (pv3)
- seeAlsoUpdate.test-int.ts
- booleanChart.ts
- seeAlsoRepository.ts
- releaseCheck.ts
- workflowRepository.ts
- server.ts
- M6 Search and Bug Lists Brief
- mfaLockEnforcement.test-int.ts
- next
- siteParams.ts
- helpers/db.ts
- Bugzilla 5.2 WebService Method Inventory (M0 task 1c)
- pv3 M4 — search, lists, reports, charts, requests, user pages
- importPrerequisites.test-int.ts
- scheduler.ts
- M2 Importer Implementation Brief
- impersonation.test.ts
- search/report.ts
- customFieldsParity.test-int.ts
- createTaxonomy
- savedSearch.ts
- recoveryCounter.test-int.ts
- 2026-11-20 — M0 Wave 1
- exports
- src/index.ts
- reports/page.tsx
- compilerOptions
- markdown.ts
- cadence.ts
- depTree.test-int.ts
- bugsToCSV
- retentionScheduler.test.ts
- pv2-018 Task 23 — Bugzilla REST v1 compatibility layer
- nav/registry.ts
- M1–M8 task index (from `docs/plans/pv3-019-parallel-plan.md`)
- devDependencies
- fieldValues.ts
- compilerOptions
- bugParityUpdate.test-int.ts
- bugzilla-5.2-matrix.md
- compose.test.ts
- Typezilla
- mail.ts
- fidelity.test-int.ts
- schemas/flag.ts
- adminUsers.test.ts
- booleanChart.properties.test.ts
- FlagType
- schemas/customFields.test.ts
- bugTemplates.ts
- migration29-user-locale.test-int.ts
- bugmail.test.ts
- Typezilla Status
- Custom Field EAV Storage
- resolveLocale.test.ts
- M0-M1 Implementation Plan
- install.sh
- migration30-whine-claim.test-int.ts
- allowBuilds
- API contract harness (Bugzilla 5.2 parity)
- 2. Cross-cutting shape deltas (the expensive ones)
- migration31-auth-provider.test-int.ts
- PatchBudgetError
- scripts
- Importer fidelity harness (M0 task 3)
- whines.ts
- Bugzilla 5.2 Parity Matrix — Index
- bugVisibility.test.ts
- search/timeTracking.test.ts
- scheduler.ts
- server/tsconfig.json
- BugVote Model
- M7 Notifications Brief
- shared/tsconfig.json
- feature.ts
- AGENTS.md
- noDefaultExport.ts
- Breaking Next.js Changes Warning
- noItems.ts
- Agent Model Pins
- Test Gate Commands
- current.md
- enabled.test.ts

## God Nodes (most connected - your core abstractions)
1. `prisma` - 201 edges
2. `createUser()` - 195 edges
3. `createTaxonomy()` - 175 edges
4. `insertBug()` - 155 edges
5. `createGroupRow()` - 128 edges
6. `NotFoundError` - 123 edges
7. `ValidationError` - 121 edges
8. `buildApp()` - 121 edges
9. `addToGroup()` - 107 edges
10. `restRoutes()` - 98 edges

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

## Communities (168 total, 17 thin omitted)

### Community 0 - "permissions/index.ts"
Cohesion: 0.09
Nodes (28): M1 — Security and data model, Wave 2 (depends on 3, 5, 7), Wave 3 (depends on 8–13), Wave 4 (depends on 14, 15), Wave 5 (depends on 17), Wave 6 (depends on 16–20), BugVisibilityContext, canSeeBug() (+20 more)

### Community 1 - "flagTypeAdmin.test-int.ts"
Cohesion: 0.13
Nodes (8): createVersion(), duplicateFixture(), MoveFixture, moveFixture(), anyVersion(), authed(), makeGroupedType(), makeType()

### Community 2 - "rest.ts"
Cohesion: 0.04
Nodes (121): ForbiddenError, runMailBeforeSendHooks(), BugChange, sendBugMail(), recordActivity(), assertAttachmentVisible(), authorizeAttachmentEdit(), deleteAttachment() (+113 more)

### Community 3 - "ForbiddenError"
Cohesion: 0.05
Nodes (57): BugListQuery, clauseToCondition(), compileBugWhere(), ListBugsOptions, CustomFieldView, BUG_VISIBILITY_SELECT, bugGroupAllCondition(), bugGroupVisibilityCondition() (+49 more)

### Community 4 - "ref_vitest"
Cohesion: 0.08
Nodes (31): buildApp(), firstHeader(), loggerConfig(), normalize(), resolveClientIp(), createSessionFor(), loginAs(), attachmentFixture() (+23 more)

### Community 5 - "buglistFormats.ts"
Cohesion: 0.11
Nodes (24): baseUrlFor(), buglistFormatRoutes(), contentType(), Format, formatQuery, FORMATS, parseChart(), REQUIRED_COLUMNS (+16 more)

### Community 6 - "web/package.json"
Cohesion: 0.12
Nodes (20): @typezilla/shared@workspace:*, devDependencies, mysql2@^3.24.6, @playwright/test@^1.64.1, @types/node@^26.6.5, @types/react@^19.3.0, @types/react-dom@^19.3.0, typescript@^5.9.3 (+12 more)

### Community 7 - "firstParam"
Cohesion: 0.10
Nodes (50): ActivatePage(), Classification, ClassificationsPage(), CustomFieldsPage(), Named, FlagTypesPage(), Keyword, KeywordsPage() (+42 more)

### Community 8 - "actions.ts"
Cohesion: 0.11
Nodes (60): ProfilePage(), addCcAction(), addCommentAction(), addDependencyAction(), addSeeAlsoAction(), adminCrud(), adoptSessionCookie(), controlField() (+52 more)

### Community 9 - "ref_vitest"
Cohesion: 0.05
Nodes (32): adapter, primary, prisma, clearSentMails(), getSentMails(), setPreference(), changeEmail(), post() (+24 more)

### Community 10 - "ConflictError"
Cohesion: 0.07
Nodes (68): ConflictError, NotFoundError, mapAliasConflict(), createClassification(), deleteClassification(), listClassifications(), updateClassification(), assertComponent() (+60 more)

### Community 11 - "ValidationError"
Cohesion: 0.08
Nodes (41): ValidationError, assertAttachmentSize(), addCustomFieldOption(), afterValue(), assertField(), assertProductsExist(), assertVisibilityControl(), beforeValue() (+33 more)

### Community 12 - "e2e/helpers.ts"
Cohesion: 0.10
Nodes (11): ADMIN, API, loginAs(), PASSWORD, USER, bugIds, createdBugs, bugIds (+3 more)

### Community 13 - "shadowDb.ts"
Cohesion: 0.12
Nodes (16): getDatabaseUrl(), registerInfraEffects(), INFRA_PARAMS, InfraParams, loadInfraParams(), perRequest, readInfraParams(), clients (+8 more)

### Community 14 - "xml.ts"
Cohesion: 0.07
Nodes (40): defaultSource(), XmlSourceReader, ATTACHMENT_CONTAINERS, ATTACHMENT_SCALARS, AttachmentRow, BUG_CONTAINERS, BUG_SCALARS, BugRow (+32 more)

### Community 15 - "writers/customFields.ts"
Cohesion: 0.07
Nodes (33): existing(), EXPECTED_CHARSET, ids(), PreflightIssue, PreflightResult, runPreflight(), COLUMN_ALTERNATES, OPTIONAL_FIELDDEFS_COLUMNS (+25 more)

### Community 16 - "coreAuth.test-int.ts"
Cohesion: 0.33
Nodes (5): makeAdmin(), makeBug(), multipart(), PARAMS, upload()

### Community 17 - "bugs/[id]/page.tsx"
Cohesion: 0.06
Nodes (44): dependencies, next@^16.4.6, react@^19.3.1, react-dom@^19.3.1, CustomFieldInputs(), Comment(), CommentBody(), CommentData (+36 more)

### Community 18 - "bugRepository.ts"
Cohesion: 0.05
Nodes (51): InvalidReferenceError, WorkflowError, runBugAfterUpdateHooks(), applyBugUpdate(), applyCreateParams(), assertChangeParams(), assertGroupChangeAllowed(), assertMilestoneInProduct() (+43 more)

### Community 19 - "ReportBuilder"
Cohesion: 0.05
Nodes (25): EntityCounts, ImportReport, ImportWarning, ReportBuilder, harness(), loadParamsTransform(), loadParamsWriter(), loadValuesWriter() (+17 more)

### Community 20 - "requireAuth"
Cohesion: 0.05
Nodes (58): fastify, FastifyRequest, requireAuth(), deleteBug(), addFlagExclusion(), addFlagInclusion(), assertApplies(), FlagTypePatch (+50 more)

### Community 21 - "ldap.ts"
Cohesion: 0.07
Nodes (34): AuthProvider, fastify, FastifyInstance, getAuthProvider(), ldapEnvConfig(), parseRoleMap(), filterAttributes(), LdapFilter (+26 more)

### Community 22 - "2026-11-20 — M0 Wave 1"
Cohesion: 0.14
Nodes (21): ascending(), bugIdsWhere(), runSanityChecks(), SanityProblem, BUG_CHILD_TABLES, BugChildTable, BugIdColumn, deleteOrphanedRows() (+13 more)

### Community 23 - "bugs.ts"
Cohesion: 0.09
Nodes (26): ACTIVITY_FIELD_NAMES, ActivityLookups, ActivityRow, EMAIL_FIELDS, mapActivity(), BugRow, attachIdFromExtraData(), CommentRow (+18 more)

### Community 24 - "compat.ts"
Cohesion: 0.08
Nodes (55): logout(), getVisibleProductIds(), castVote(), CastVoteResult, getVoteState(), mapTxError(), removeVote(), VoteState (+47 more)

### Community 25 - "createApiKeyFor"
Cohesion: 0.04
Nodes (39): FIXTURES_DIR, SeedContext, SEEDS, seedUser(), createApiKeyFor(), createUser(), authed(), authHeaders() (+31 more)

### Community 26 - "importWriters.ts"
Cohesion: 0.12
Nodes (28): bugBatch(), Ctx, fetchFixtureBlob(), FIXTURE_BLOBS, importAttachments(), importBugs(), importTaxonomy(), importThroughBugs() (+20 more)

### Community 27 - "The plan"
Cohesion: 0.22
Nodes (8): Context for the executing session, Execution notes for the orchestrating session, The plan, Typezilla Parallel Plan — Full Bugzilla Parity (pv2), Wave 3 (depends on 2), Wave 4 (depends on 3), Wave 5 (depends on 4 and on the task-8 recon report), Wave 6 (depends on all)

### Community 28 - "run.ts"
Cohesion: 0.08
Nodes (43): PreflightError, DRY_RUN_TABLES, ImportStageError, runImport(), mapCommentTags(), mapFlagTarget(), mapGroupInheritance(), planParameters() (+35 more)

### Community 29 - "workflow.ts"
Cohesion: 0.08
Nodes (21): BugLookups, mapBug(), mapBugTime(), Condition, FIELDS, IGNORED, MappedSeeAlso, SeeAlsoRow (+13 more)

### Community 30 - "importRun.ts"
Cohesion: 0.13
Nodes (12): fixtureSql(), FROZEN, runFixtureImport(), snapshotTarget(), tableCounts(), tableNames(), Fixture, Fixture (+4 more)

### Community 31 - "BugStatus"
Cohesion: 0.10
Nodes (18): Corrections made during orchestrator verification, Delegation outcomes, M0 — Specification and harnesses, Wave 1 (parallel), BugStatus, isReopen(), REOPEN_TARGETS, RESOLVED_STATUSES (+10 more)

### Community 32 - "transport.ts"
Cohesion: 0.17
Nodes (19): nodemailer@^10.2.0, claimable(), createEnvTransport(), deliver(), flushMailQueue(), getTransport(), isOn(), MailTransport (+11 more)

### Community 33 - "mysql"
Cohesion: 0.05
Nodes (37): context, dockerfile, mailpit, mysql, DATABASE_URL, HOST, MYSQL_DATABASE, MYSQL_PASSWORD (+29 more)

### Community 34 - "resolveRecipients"
Cohesion: 0.24
Nodes (7): BugForRecipients, resolveRecipients(), bug, base, base, Wave 1 (parallel — all red tests + recon; no two tasks touch the same file), Wave 2 (depends on 1 — green for wave-1 behaviors; builders need their red tests to exist)

### Community 35 - "errorEnvelope.ts"
Cohesion: 0.15
Nodes (14): MidairCollisionError, WatchError, errorEnvelope(), HttpError, registerErrorEnvelope(), showsDebug(), toStatus(), addWatch() (+6 more)

### Community 36 - "importPreflight.test-int.ts"
Cohesion: 0.11
Nodes (22): failingSource(), fakeSource(), FakeSourceOptions, fullColumns(), Row, SchemaColumn, importOptions(), loadCli() (+14 more)

### Community 37 - "attachmentTools.ts"
Cohesion: 0.09
Nodes (24): byteLength(), diffPostImages(), displayPath(), escapeHtml(), fileKey(), FileState, hunkHeader(), InterdiffOptions (+16 more)

### Community 38 - "server/package.json"
Cohesion: 0.08
Nodes (33): dependencies, bcrypt@^6.0.0, fastify@^5.12.7, @fastify/cookie@^11.1.3, @fastify/multipart@^10.1.5, @fastify/rate-limit@^11.2.1, @fastify/swagger@^9.9.2, @fastify/swagger-ui@^6.1.2 (+25 more)

### Community 39 - "mfaRepository.ts"
Cohesion: 0.12
Nodes (35): base32Decode(), base32Encode(), generateTotpSecret(), otpauthUrl(), totpAt(), RFC-6238, verifyTotp(), verifyTotpStep() (+27 more)

### Community 40 - "attachmentTools.ts"
Cohesion: 0.24
Nodes (15): CodedHttpError, resolveUser(), getSystemParameterValuesFresh(), buildAppBaseRedirect(), isAttachmentBaseHost(), assertAttachmentVisible(), attachmentMeta(), attachmentToolsRoutes() (+7 more)

### Community 41 - "MysqlSourceReader"
Cohesion: 0.21
Nodes (5): isCfName(), MysqlSourceReader, q(), SchemaInfo, readSource()

### Community 42 - "ldapClient.ts"
Cohesion: 0.12
Nodes (24): bind(), boundConnections, cacheKey(), Connection, encodeLength(), enumerated(), integer(), ldapMessage() (+16 more)

### Community 43 - "massChange.ts"
Cohesion: 0.11
Nodes (27): assertTokenSecretConfigured(), canonicalIds(), decode(), encode(), expiresAt(), issueMassToken(), issueUpdateToken(), resolveTokenSecret() (+19 more)

### Community 44 - "attachmentBase.ts"
Cohesion: 0.22
Nodes (11): AttachmentBaseConfig, AttachmentBaseRequest, buildAttachmentBaseRedirect(), DEFAULT_PORTS, sameHost(), splitHost(), stripTrailingSlash(), validAttachmentBase() (+3 more)

### Community 45 - "m1Attachments.test.ts"
Cohesion: 0.23
Nodes (7): AttachmentRow, mapAttachment(), AttachmentInput, writeAttachment(), lookups, lookups, row

### Community 46 - "authRepository.ts"
Cohesion: 0.10
Nodes (42): sessionCookieSettings(), activateUser(), AUTH_PROVIDER_LOCAL, bcryptRounds(), confirmEmailChange(), createApiKey(), forgotPassword(), getDummyHash() (+34 more)

### Community 47 - "mysqlReader.ts"
Cohesion: 0.18
Nodes (10): SourceCharset, OPTIONAL_SOURCE_COLUMNS, OPTIONAL_SOURCE_TABLES, SELECT_ALTERNATES, SOURCE_COLUMNS, SOURCE_KEYS, decodeText(), SourceCharset (+2 more)

### Community 48 - "writers/taxonomy.ts"
Cohesion: 0.12
Nodes (17): mapControlValue(), diffVisibility(), GroupControlRow, mapGroupControl(), ClassificationRow, mapClassification(), Named, TaxonomyInput (+9 more)

### Community 49 - "bugmail.ts"
Cohesion: 0.10
Nodes (17): bugAfterUpdate, BugAfterUpdateContext, bugBeforeUpdate, BugBeforeUpdateContext, HookHandler, hooks, HookUnregister, HookVetoError (+9 more)

### Community 50 - "cli.ts"
Cohesion: 0.21
Nodes (12): CliDeps, errorText(), issueLines(), Out, printReport(), runCli(), Source, ImportOptions (+4 more)

### Community 51 - "lookupMap"
Cohesion: 0.22
Nodes (12): FlagRow, FlagTargetRow, FlagTypeRow, mapFlag(), mapFlagType(), FlagsInput, FlagTargetsInput, writeFlags() (+4 more)

### Community 52 - "ref_node_fs"
Cohesion: 0.05
Nodes (29): FeatureRouteModule, featureRoutes(), loadFeatureRouteModules(), fixtureDir, readme, FIXTURE_README, README, findForbiddenImports() (+21 more)

### Community 53 - "errors.ts"
Cohesion: 0.14
Nodes (21): INVALID_CREDENTIALS, isLocalAccount(), signInDirectoryAccount(), authenticateRadius(), loginInput, RadiusConfig, attribute(), hidePassword() (+13 more)

### Community 54 - "bz52.web"
Cohesion: 0.09
Nodes (22): context, dockerfile, build, environment, image, tmpfs, volumes, build (+14 more)

### Community 55 - "Typezilla Rebuild Plan"
Cohesion: 0.09
Nodes (18): Permission Engine Design, Typezilla Rebuild Plan, Monorepo Layout, Test Strategy, Bug Workflow State Machine, M2 Identity and Sessions Brief, Permission Property Invariants, M3 Permission Engine Brief (+10 more)

### Community 56 - "t.ts"
Cohesion: 0.14
Nodes (12): Catalog, catalog, en, localeSchema, SUPPORTED_LOCALES, UserLocale, mailCatalog, mailEn (+4 more)

### Community 57 - "dependencyRepository.ts"
Cohesion: 0.13
Nodes (24): buildDirectionTree(), deepestLevel(), DependencyTree, DependencyTreeNode, DependencyTreeOptions, expandNode(), getDependencyTree(), isOpen() (+16 more)

### Community 58 - "transform/groups.ts"
Cohesion: 0.19
Nodes (13): CONTROL_VALUES, flattenGroups(), GroupGroupRow, GroupRow, mapGroup(), mapGroupName(), UserGroupRow, mapUser() (+5 more)

### Community 59 - "systemParameterRepository.ts"
Cohesion: 0.08
Nodes (38): applyRegistrationPolicy(), Complexity, COMPLEXITY_RULES, configuredComplexity(), loginPasswordNeedsChange(), parseRegexpParam(), headerName(), headerValue() (+30 more)

### Community 60 - "accountRecovery.test-int.ts"
Cohesion: 0.09
Nodes (26): TestUser, changeEmail(), failLogins(), login(), loginAsAdmin(), mailTo(), post(), T0 (+18 more)

### Community 61 - "bugGroupsDerivedRead.test-int.ts"
Cohesion: 0.06
Nodes (30): createSavedSearch(), createWhine(), assignBugToGroup(), createBugGroupRow(), restrictedPairFixture(), seedDueWhineOn(), authed(), cleanupProductIds (+22 more)

### Community 62 - "services.test-int.ts"
Cohesion: 0.12
Nodes (5): resolveWorkerId(), ENV_VARS, PARAMS, radiusAccept(), startRadiusServer()

### Community 63 - "seeAlso/index.ts"
Cohesion: 0.26
Nodes (12): classifyTracker(), invalid(), isSeeAlsoUrl(), NormalizedSeeAlsoUrl, normalizeSeeAlsoUrl(), positiveInt(), seeAlsoMutationBodySchema, seeAlsoReplacementSchema (+4 more)

### Community 64 - "recorder.ts"
Cohesion: 0.17
Nodes (14): ContractCase, ContractFixture, loadFixtures(), normalizeVolatile(), typezillaPath(), VOLATILE, VOLATILE_KEYS, ADMIN (+6 more)

### Community 65 - "compileChart"
Cohesion: 0.19
Nodes (9): compileChart(), OPERATORS, one(), single(), one(), single(), cf(), customFields (+1 more)

### Community 66 - "Bugzilla 5.2 Parameter Inventory (Reference Only)"
Cohesion: 0.11
Nodes (19): Bugzilla 5.2 Parameter Inventory (Reference Only), Counts, Panel: Admin (`Bugzilla/Config/Admin.pm`, sortkey 200) — 4 parameters, Panel: Advanced (`Bugzilla/Config/Advanced.pm`, sortkey 1700) — 4 parameters, Panel: Attachment (`Bugzilla/Config/Attachment.pm`, sortkey 400) — 5 parameters, Panel: Auth (`Bugzilla/Config/Auth.pm`, sortkey 300) — 14 parameters, Panel: BugChange (`Bugzilla/Config/BugChange.pm`, sortkey 500) — 7 parameters, Panel: BugFields (`Bugzilla/Config/BugFields.pm`, sortkey 600) — 10 parameters (+11 more)

### Community 67 - "requestQueueRepository.ts"
Cohesion: 0.21
Nodes (12): GROUP_KEYS, groupKey(), isRequestGroup(), isRequestStatus(), listRequests(), RequestGroup, RequestQueue, RequestQueueQuery (+4 more)

### Community 68 - "mfaPolicy.test-int.ts"
Cohesion: 0.23
Nodes (11): base32Decode(), codeFor(), createAdmin(), enrollAndActivate(), post(), put(), requireMfa(), STEP (+3 more)

### Community 69 - "createGroupRow"
Cohesion: 0.04
Nodes (65): createAttachment(), setSystemParameter(), addToGroup(), createGroupRow(), setControl(), Taxonomy, decoyFixture(), file() (+57 more)

### Community 70 - "run/page.tsx"
Cohesion: 0.18
Nodes (11): AttachmentPage(), SiblingPatch, ToolAttachment, ToolsResponse, BugRow, RunSavedSearchPage(), BugRow, SearchPage() (+3 more)

### Community 71 - "package.json"
Cohesion: 0.12
Nodes (17): devDependencies, typescript@^5.9.3, vitest@^5.0.5, typescript, vitest, name, packageManager, private (+9 more)

### Community 72 - "shared/package.json"
Cohesion: 0.19
Nodes (13): dependencies, zod@^4.6.7, devDependencies, fast-check@^4.10.2, @types/node@^26.6.6, typescript@^5.9.3, @types/node, typescript (+5 more)

### Community 73 - "ldapClient.test.ts"
Cohesion: 0.33
Nodes (12): encodeLength(), enumerated(), ldapMessage(), ldapResult(), octetString(), parseChildren(), parseTlv(), SearchEvent (+4 more)

### Community 74 - "mfaPersistence.test-int.ts"
Cohesion: 0.21
Nodes (10): base32Decode(), challengeRow(), codeFor(), enrollAndActivate(), passwordLoginForMfa(), post(), STEP, T0 (+2 more)

### Community 75 - "steps"
Cohesion: 0.09
Nodes (28): runs-on, steps, jobs, e2e, security, test, name, on (+20 more)

### Community 76 - "schemas/customFields.ts"
Cohesion: 0.10
Nodes (21): buildCustomFieldsSchema(), CUSTOM_FIELD_TYPES, CustomFieldInput, CustomFieldOptionInput, customFieldOptionInputSchema, CustomFieldType, customFieldTypeSchema, fieldValueSchema() (+13 more)

### Community 77 - "recoveryAfterFailures.test-int.ts"
Cohesion: 0.26
Nodes (10): base32Decode(), codeFor(), enrollAndActivate(), fourWrongTotp(), passwordLoginForMfa(), post(), STEP, T0 (+2 more)

### Community 78 - "api.ts"
Cohesion: 0.15
Nodes (15): GET(), GET(), FORMATS, GET(), ImpersonationBanner(), metadata, RootLayout(), POST() (+7 more)

### Community 79 - "quicksearch.ts"
Cohesion: 0.21
Nodes (8): ChartField, COLUMNS, DEFAULT_COLUMNS, SORTABLE_COLUMNS, FIELDS, isField(), parseQuickSearch(), SearchClause

### Community 80 - "bugExportRepository.ts"
Cohesion: 0.05
Nodes (29): ActivityRow, AttachmentRow, CommentRow, findBug(), exportParams, xmlExportRoutes(), el(), escapeXml() (+21 more)

### Community 81 - "Typezilla Status"
Cohesion: 0.17
Nodes (11): M1 Parity Fields and Audit Completeness, M2 Bugzilla 5 Importer, M4 Reports and Whining, M5 Voting, Post-v1 Implementation Plan, M4 Outcome Notes, M4 Reports and Whining Brief, M5 Review Follow-ups (+3 more)

### Community 82 - "mailQueueRetention.ts"
Cohesion: 0.26
Nodes (10): cutoffFor(), parseRetentionDays(), pruneMailQueue(), pruneWhineNagState(), retentionEnabled(), runRetention(), startRetentionScheduler(), MAIL (+2 more)

### Community 83 - "Typezilla Parallel Plan — Full Bugzilla 5.2 Parity (pv3)"
Cohesion: 0.05
Nodes (43): M2 — Admin configuration, M3 — Bug features, M4 — Search, lists and reports, M5 — Mail, M6 — API contracts, M7 — Importer and XML completeness, M8 — Final checks, Risks and mitigations (+35 more)

### Community 84 - "seeAlsoUpdate.test-int.ts"
Cohesion: 0.24
Nodes (4): authHeaders(), editorFixture(), getBug(), putBug()

### Community 85 - "booleanChart.ts"
Cohesion: 0.18
Nodes (14): BooleanChartGroup, BugWhere, compileCondition(), compileCustomCondition(), conditionSchema, customEqualsLeaf(), customRangeLeaf(), Operator (+6 more)

### Community 86 - "seeAlsoRepository.ts"
Cohesion: 0.16
Nodes (26): ActorContext, currentActor(), currentRequestId(), runWithActor(), storage, ActivityChange, activityEntry(), activityValue() (+18 more)

### Community 87 - "releaseCheck.ts"
Cohesion: 0.29
Nodes (9): CacheConfig, cacheGet(), cacheKey(), cacheSet(), exchange(), pickServer(), fetchText(), lastAttempt (+1 more)

### Community 88 - "workflowRepository.ts"
Cohesion: 0.15
Nodes (18): invalidateParameterCache(), assertNoStrandedBugs(), findTransition(), getWorkflowDefinition(), pairKey(), saveWorkflowDefinition(), WorkflowDb, DEFAULT_WORKFLOW (+10 more)

### Community 89 - "server.ts"
Cohesion: 0.21
Nodes (6): StartOptions, startServer(), Running, flushMailQueue, Running, startRetentionScheduler

### Community 90 - "M6 Search and Bug Lists Brief"
Cohesion: 0.15
Nodes (9): Whine Scheduler, Boolean Chart Query Builder, CSV Export Function, Quicksearch Parser, Saved Searches, M6 Search and Bug Lists Brief, CSV Export, Grouped-Count Reports (+1 more)

### Community 91 - "mfaLockEnforcement.test-int.ts"
Cohesion: 0.26
Nodes (10): base32Decode(), codeFor(), enrollAndActivate(), lockOutViaWrongTotp(), passwordLoginForMfa(), post(), STEP, T0 (+2 more)

### Community 92 - "next"
Cohesion: 0.08
Nodes (16): config, BugRow, MassChangeTable(), PRIORITIES, BUG_SORTS, BugListPage(), toInt(), GET() (+8 more)

### Community 93 - "siteParams.ts"
Cohesion: 0.21
Nodes (12): DISPLAY_PARAMS, escapeHtml(), fastify, FastifyRequest, isAdmin(), maskEmails(), pathOf(), PUBLIC_PREFIXES (+4 more)

### Community 94 - "helpers/db.ts"
Cohesion: 0.05
Nodes (54): mysql-memory-server@^1.17.0, FIXTURE_DIR, fixtureDbName(), loadBugzillaFixture(), bootStandalone(), bootWorkerDb(), defaultDeps, MySQLDB (+46 more)

### Community 95 - "Bugzilla 5.2 WebService Method Inventory (M0 task 1c)"
Cohesion: 0.15
Nodes (13): Bugzilla 5.2 WebService Method Inventory (M0 task 1c), Bugzilla::WebService::Bug, Bugzilla::WebService::BugUserLastVisit, Bugzilla::WebService::Bugzilla, Bugzilla::WebService::Classification, Bugzilla::WebService::Component, Bugzilla::WebService::FlagType, Bugzilla::WebService::Group (+5 more)

### Community 96 - "pv3 M4 — search, lists, reports, charts, requests, user pages"
Cohesion: 0.20
Nodes (9): Checklist, Decisions, Progress log, pv3 M4 — search, lists, reports, charts, requests, user pages, Scope and reference, Slice order, Wave 1 — request queue (2026-11-25), Wave 2 — most-frequently-reported (2026-11-25) (+1 more)

### Community 97 - "importPrerequisites.test-int.ts"
Cohesion: 0.11
Nodes (16): CORE_GROUPS, ensureCoreGroups(), runSeed(), SEED_PASSWORD, startMysqlOnce(), CORE, API_PORT, globalSetup() (+8 more)

### Community 99 - "M2 Importer Implementation Brief"
Cohesion: 0.18
Nodes (9): Bugzilla 5 Test Fixture, Golden Import Snapshot, ImportMap Id Mapping, Import Report, M2 Importer Implementation Brief, M2 Outcome Notes, Import Preflight Checks, Source Charset Modes (+1 more)

### Community 100 - "impersonation.test.ts"
Cohesion: 0.25
Nodes (6): ADMIN, adminSession, db, impersonationSession, inject(), TARGET

### Community 101 - "search/report.ts"
Cohesion: 0.29
Nodes (7): FieldDef, GROUP_BY_FIELDS, GROUPABLE_CUSTOM_TYPES, groupRows(), ReportGroup, validateGroupBy(), defs

### Community 102 - "customFieldsParity.test-int.ts"
Cohesion: 0.38
Nodes (4): adminPost(), authed(), LARGE, mkController()

### Community 103 - "createTaxonomy"
Cohesion: 0.05
Nodes (51): createComponent(), createProduct(), createTaxonomy(), insertBug(), makeBugs(), setup(), authorOwnsAttachment(), editorAuthoredAttachmentOnOthersBug() (+43 more)

### Community 104 - "savedSearch.ts"
Cohesion: 0.15
Nodes (7): fields, lookups, row, users, collectWarnings(), Warning, lookups

### Community 105 - "recoveryCounter.test-int.ts"
Cohesion: 0.24
Nodes (9): base32Decode(), codeFor(), enrollAndActivate(), passwordLoginForMfa(), post(), STEP, T0, totpAt() (+1 more)

### Community 106 - "2026-11-20 — M0 Wave 1"
Cohesion: 0.17
Nodes (11): 2026-11-20 — M0 Wave 1, M1 execution and first gate, M2 implementation and working gate, M3 hardening wave and milestone gate (2026-11-25), M3 task 53 + 52 — schema slice and importer M3 (2026-11-22), Next work, Next work, pv3 execution log (+3 more)

### Community 107 - "exports"
Cohesion: 0.17
Nodes (12): exports, ./i18n, ./import/xml, ./params, ./patch, ./permissions, ./permissions/bugVisibility, ./search (+4 more)

### Community 108 - "src/index.ts"
Cohesion: 0.06
Nodes (24): VERSION, createAttachmentSchema, listCommentsQuerySchema, addMemberSchema, createGroupSchema, notificationEventSchema, MAX_PAGE_SIZE, Pagination (+16 more)

### Community 109 - "reports/page.tsx"
Cohesion: 0.25
Nodes (8): GROUP_BY_FIELDS, Report, ReportGroup, ReportsPage(), SavedSearch, TimeReport, TimeReportGroup, barWidth()

### Community 110 - "compilerOptions"
Cohesion: 0.18
Nodes (10): compilerOptions, allowJs, incremental, jsx, moduleResolution, plugins, exclude, extends (+2 more)

### Community 111 - "markdown.ts"
Cohesion: 0.20
Nodes (10): codeToken(), escapeHtml(), isBlockStart(), renderBlocks(), renderCommentMarkdown(), renderInline(), renderLinks(), stripDangerousMarkup() (+2 more)

### Community 112 - "cadence.ts"
Cohesion: 0.27
Nodes (7): isDue(), isoDayOfWeek(), nextDueAfter(), slotOn(), WhineScheduleSpec, daily, load()

### Community 113 - "depTree.test-int.ts"
Cohesion: 0.36
Nodes (7): configureDot(), link(), makeBugs(), makeFakeDot(), restrictedDependencyFixture(), threeLevelChain(), twoDeepChain()

### Community 114 - "bugsToCSV"
Cohesion: 0.23
Nodes (6): bugsToCSV(), cell(), RFC-4180, cell, RFC-4180, RFC-4180

### Community 115 - "retentionScheduler.test.ts"
Cohesion: 0.25
Nodes (7): deleteMany, ENV_KEYS, getSystemParameterValues, load(), saved, startCapturing(), updateMany

### Community 116 - "pv2-018 Task 23 — Bugzilla REST v1 compatibility layer"
Cohesion: 0.29
Nodes (6): 1. Auth (Bugzilla credential forms), 2. login / logout / valid_login, 4. cc / votes adapters, product / user / field, 5. Intentional deviations (documented, not chased), 6. Test/verification record, pv2-018 Task 23 — Bugzilla REST v1 compatibility layer

### Community 117 - "nav/registry.ts"
Cohesion: 0.36
Nodes (6): navItems, loadNavItems(), NavItemModule, navItemsFor(), NavAudience, NavItem

### Community 118 - "M1–M8 task index (from `docs/plans/pv3-019-parallel-plan.md`)"
Cohesion: 0.20
Nodes (10): M0 — Specification and harnesses (tasks 1–7), M1–M8 task index (from `docs/plans/pv3-019-parallel-plan.md`), M1 — Security and data model (tasks 8–21), M2 — Admin configuration (tasks 22–44), M3 — Bug features (tasks 45–63), M4 — Search, lists and reports (tasks 64–82), M5 — Mail (tasks 83–94), M6 — API contracts (tasks 95–107) (+2 more)

### Community 119 - "devDependencies"
Cohesion: 0.13
Nodes (13): devDependencies, @apidevtools/swagger-parser@^13.1.0, @types/bcrypt@^6.0.0, @types/nodemailer@^8.0.2, typescript@^5.9.3, vitest@^5.0.5, typescript, vitest (+5 more)

### Community 120 - "fieldValues.ts"
Cohesion: 0.38
Nodes (5): EDITABLE_FIELD_NAMES, EditableFieldName, editableFieldNameSchema, FieldValueInput, fieldValueInputSchema

### Community 121 - "compilerOptions"
Cohesion: 0.20
Nodes (9): compilerOptions, esModuleInterop, forceConsistentCasingInFileNames, module, moduleResolution, noEmit, skipLibCheck, strict (+1 more)

### Community 123 - "bugzilla-5.2-matrix.md"
Cohesion: 0.22
Nodes (4): Bugzilla 5.2 Reference Inventory — CGI Scripts, email_in.pl, and User Settings, Root CGI scripts and email_in.pl, Row counts, User setting definitions

### Community 124 - "compose.test.ts"
Cohesion: 0.53
Nodes (4): compose(), install(), read(), readme()

### Community 125 - "Typezilla"
Cohesion: 0.22
Nodes (3): Bugzilla 5 Importer, Custom Fields, Typezilla

### Community 126 - "mail.ts"
Cohesion: 0.25
Nodes (5): BuildWhineMailInput, MAIL_ROW_CAP, WhineRow, base, load()

### Community 127 - "fidelity.test-int.ts"
Cohesion: 0.29
Nodes (4): SQL_PATH, statusMappings, targetRows(), targetTables()

### Community 128 - "schemas/flag.ts"
Cohesion: 0.43
Nodes (5): CreateFlagTypeInput, createFlagTypeSchema, FlagStatus, flagStatusSchema, setFlagSchema

### Community 129 - "adminUsers.test.ts"
Cohesion: 0.25
Nodes (6): ADMIN, adminSession, db, inject(), plebSession, USER

### Community 130 - "booleanChart.properties.test.ts"
Cohesion: 0.40
Nodes (4): chart, condition, field, operator

### Community 131 - "FlagType"
Cohesion: 0.32
Nodes (8): FlagType, Component, Named, Bug, Fragment summary, Owning-task mapping (plan `docs/plans/pv3-019-parallel-plan.md`), Summary, Transport surface notes

### Community 132 - "schemas/customFields.test.ts"
Cohesion: 0.50
Nodes (3): customFieldNameSchema, base, opts

### Community 133 - "bugTemplates.ts"
Cohesion: 0.38
Nodes (5): BugDescriptionInput, formatBugDescription(), GUIDED_PLACEHOLDER_KEYS, GUIDED_SECTIONS, meaningful()

### Community 135 - "migration29-user-locale.test-int.ts"
Cohesion: 0.40
Nodes (5): dirs(), migrateAll(), MIGRATIONS_DIR, SCHEMA_FILE, SCRATCH_DB

### Community 137 - "Typezilla Status"
Cohesion: 0.29
Nodes (4): Ops 015 Harness and Hygiene, Phase 5 Cost Results, Parallel Integration Suite, Per-worker Database Schemas

### Community 138 - "Custom Field EAV Storage"
Cohesion: 0.29
Nodes (5): M3 Custom Fields, Runtime Zod Schema Builder, Custom Field EAV Storage, M3 Custom Fields Implementation Brief, M3 Outcome Notes

### Community 142 - "M0-M1 Implementation Plan"
Cohesion: 0.29
Nodes (5): M0-M1 Implementation Brief, mysql-memory-server Integration Testing, BugActivity Audit Rows, M0-M1 Implementation Plan, truncateAll Per-test Reset

### Community 143 - "install.sh"
Cohesion: 0.52
Nodes (6): die(), info(), prompt(), install.sh script, success(), warn()

### Community 144 - "migration30-whine-claim.test-int.ts"
Cohesion: 0.40
Nodes (5): dirs(), migrateAll(), MIGRATIONS_DIR, SCHEMA_FILE, SCRATCH_DB

### Community 145 - "allowBuilds"
Cohesion: 0.29
Nodes (6): allowBuilds, bcrypt, esbuild, prisma, @prisma/engines, packages

### Community 147 - "API contract harness (Bugzilla 5.2 parity)"
Cohesion: 0.33
Nodes (5): API contract harness (Bugzilla 5.2 parity), Fixtures, Layout, Recording fixtures from the live 5.2 reference, Running the replay (offline, deterministic)

### Community 148 - "2. Cross-cutting shape deltas (the expensive ones)"
Cohesion: 0.33
Nodes (6): 2.1 Error envelope — incompatible code space, 2.2 List envelope — `{data,total,limit,offset}` vs `{bugs:[...]}`, 2.3 Field naming — camelCase vs Bugzilla snake_case, 2.4 Auth — `ApiKey` header vs Bugzilla token/key params, 2.5 Login — `/rest/login` does not exist, 2. Cross-cutting shape deltas (the expensive ones)

### Community 149 - "migration31-auth-provider.test-int.ts"
Cohesion: 0.40
Nodes (5): dirs(), migrateAll(), MIGRATIONS_DIR, SCHEMA_FILE, SCRATCH_DB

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

### Community 160 - "scheduler.ts"
Cohesion: 0.17
Nodes (20): getPreferencesForUsers(), buildWhineMail(), claimTick(), MAIL_COLUMNS, nagStaleAssignees(), periodSlot(), releaseTick(), runDueWhines() (+12 more)

### Community 161 - "server/tsconfig.json"
Cohesion: 0.50
Nodes (3): extends, include, ../../tsconfig.base.json

### Community 164 - "M7 Notifications Brief"
Cohesion: 0.50
Nodes (3): Bugmail Composer, Email Preferences, M7 Notifications Brief

### Community 166 - "shared/tsconfig.json"
Cohesion: 0.50
Nodes (3): extends, include, ../../tsconfig.base.json

### Community 178 - "enabled.test.ts"
Cohesion: 0.50
Nodes (3): ENV_KEYS, load(), saved

## Knowledge Gaps
- **54 isolated node(s):** `RFC-5545`, `RFC-5545`, `../../tsconfig.base.json`, `../../tsconfig.base.json`, `../../tsconfig.base.json` (+49 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 1418 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **17 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `prisma` connect `ref_vitest` to `flagTypeAdmin.test-int.ts`, `rest.ts`, `ForbiddenError`, `ref_vitest`, `buglistFormats.ts`, `ConflictError`, `ValidationError`, `shadowDb.ts`, `writers/customFields.ts`, `coreAuth.test-int.ts`, `bugRepository.ts`, `requireAuth`, `ldap.ts`, `2026-11-20 — M0 Wave 1`, `compat.ts`, `createApiKeyFor`, `importWriters.ts`, `run.ts`, `importRun.ts`, `transport.ts`, `scheduler.ts`, `errorEnvelope.ts`, `importPreflight.test-int.ts`, `mfaRepository.ts`, `ldapClient.ts`, `authRepository.ts`, `bugmail.ts`, `cli.ts`, `errors.ts`, `dependencyRepository.ts`, `systemParameterRepository.ts`, `accountRecovery.test-int.ts`, `bugGroupsDerivedRead.test-int.ts`, `services.test-int.ts`, `requestQueueRepository.ts`, `mfaPolicy.test-int.ts`, `createGroupRow`, `mfaPersistence.test-int.ts`, `recoveryAfterFailures.test-int.ts`, `bugExportRepository.ts`, `mailQueueRetention.ts`, `seeAlsoUpdate.test-int.ts`, `seeAlsoRepository.ts`, `workflowRepository.ts`, `mfaLockEnforcement.test-int.ts`, `siteParams.ts`, `helpers/db.ts`, `importPrerequisites.test-int.ts`, `customFieldsParity.test-int.ts`, `createTaxonomy`, `recoveryCounter.test-int.ts`, `depTree.test-int.ts`, `bugParityUpdate.test-int.ts`, `fidelity.test-int.ts`?**
  _High betweenness centrality (0.082) - this node is a cross-community bridge._
- **Are the 11 inferred relationships involving `insertBug()` (e.g. with `makeBug()` and `makeBug()`) actually correct?**
  _`insertBug()` has 11 INFERRED edges - model-reasoned connections that need verification._
- **What connects `RFC-5545`, `RFC-5545`, `../../tsconfig.base.json` to the rest of the system?**
  _54 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `permissions/index.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.0915915915915916 - nodes in this community are weakly interconnected._
- **Why does `createTaxonomy()` connect `createTaxonomy` to `flagTypeAdmin.test-int.ts`, `rest.ts`, `ForbiddenError`, `ref_vitest`, `ref_vitest`, `ConflictError`, `ValidationError`, `coreAuth.test-int.ts`, `compat.ts`, `createApiKeyFor`, `importPreflight.test-int.ts`, `bugGroupsDerivedRead.test-int.ts`, `services.test-int.ts`, `createGroupRow`, `seeAlsoUpdate.test-int.ts`, `helpers/db.ts`, `importPrerequisites.test-int.ts`, `customFieldsParity.test-int.ts`, `depTree.test-int.ts`, `bugParityUpdate.test-int.ts`?**
  _High betweenness centrality (0.018) - this node is a cross-community bridge._
- **Should `flagTypeAdmin.test-int.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.13071895424836602 - nodes in this community are weakly interconnected._
- **Why does `canSeeBug()` connect `permissions/index.ts` to `ForbiddenError`, `Typezilla Parallel Plan — Full Bugzilla 5.2 Parity (pv3)`, `M1–M8 task index (from `docs/plans/pv3-019-parallel-plan.md`)`, `run.ts`, `bugVisibility.test.ts`?**
  _High betweenness centrality (0.017) - this node is a cross-community bridge._