# Graph Report - typezilla  (2026-11-27)

## Corpus Check
- 775 files · ~512,661 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 12 file(s) not represented in the graph (top: (none) 6, .example 2, .toml 1)

## Summary
- 4377 nodes · 13066 edges · 181 communities (157 shown, 24 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 309 edges (avg confidence: 0.9)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `bcaa7ae7`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- src/index.ts
- dependencyRepository.ts
- rest.ts
- specific/page.tsx
- ref_vitest
- createGroupRow
- errorEnvelope.ts
- firstParam
- actions.ts
- ref_vitest
- NotFoundError
- seedUsers.ts
- e2e/helpers.ts
- requireAuth
- xml.ts
- bugRepository.ts
- tabularReport.ts
- replay.contract.test-int.ts
- run.ts
- ReportBuilder
- flagTypeAdmin.test-int.ts
- paramAuth.ts
- repairs.ts
- bugs.ts
- restRoutes
- createUser
- importWriters.ts
- writers/customFields.ts
- foldEmail
- workflow.ts
- flagRepository.ts
- bugs/[id]/page.tsx
- ldap.ts
- mysql
- buglistPreferencesRepository.ts
- transport.ts
- importRun.ts
- attachmentTools.ts
- dependencies
- mfaRepository.ts
- 2026-11-20 — M0 Wave 1
- exports
- ldapClient.ts
- massChange.ts
- seriesRepository.ts
- bugExportRepository.ts
- createCustomField
- writers/m4.ts
- customFieldRepository.ts
- extensions/registry.ts
- MysqlSourceReader
- escape.ts
- ref_node_fs
- bugParityUpdate.test-int.ts
- bz52.web
- Typezilla Rebuild Plan
- siteParams.ts
- mfaLockEnforcement.test-int.ts
- transform/groups.ts
- schemas/bug.ts
- requestQueueRepository.ts
- mfaPolicy.test-int.ts
- schemas/customFields.ts
- releaseCheck.ts
- mfaPersistence.test-int.ts
- seeAlsoRepository.ts
- Bugzilla 5.2 Parameter Inventory (Reference Only)
- mailQueueRetention.ts
- schemas/auth.ts
- depTree.test-int.ts
- ldapClient.test.ts
- package.json
- profile/page.tsx
- lookupMap
- cadence.ts
- steps
- recoveryAfterFailures.test-int.ts
- product.ts
- sessionHeaders
- buildCustomFieldsSchema.test.ts
- permissions/index.ts
- Typezilla Status
- systemParameterRepository.ts
- params/registry.ts
- mail.test.ts
- booleanChartSchema
- timeTrackingRepository.ts
- cli.test.ts
- workflowRepository.ts
- bugVisibility.test.ts
- M6 Search and Bug Lists Brief
- voteSearch.test-int.ts
- resolveRecipients
- charts.test-int.ts
- fidelity.test-int.ts
- Bugzilla 5.2 WebService Method Inventory (M0 task 1c)
- pv3 M4 — search, lists, reports, charts, requests, user pages
- schemas/flag.ts
- scheduler.ts
- M2 Importer Implementation Brief
- errors.ts
- authRepository.ts
- booleanChartCustomFields.test.ts
- createTaxonomy
- bugs/page.tsx
- userPreferenceRepository.ts
- bugmailTimeRedaction.test.ts
- UnauthorizedError
- bugmailVisibility.test.ts
- reports/page.tsx
- compilerOptions
- privateOnlyBugmail.test.ts
- search/report.ts
- booleanChart.ts
- search/page.tsx
- helpers/db.ts
- openapi.test-int.ts
- nav/registry.ts
- M1–M8 task index (from `docs/plans/pv3-019-parallel-plan.md`)
- server/package.json
- envAuth.ts
- compilerOptions
- t.ts
- bugzilla-5.2-matrix.md
- migration20-parity-fields.test-int.ts
- Typezilla
- compose.test.ts
- web/package.json
- cli.ts
- services.test-int.ts
- permissionRepository.ts
- FlagType
- migration29-user-locale.test-int.ts
- server.ts
- chartData.ts
- bugTemplates.ts
- writers/taxonomy.ts
- Typezilla Status
- Custom Field EAV Storage
- shadowDb.ts
- bugUserLastVisitRepository.ts
- runtimeContracts.test.ts
- M0-M1 Implementation Plan
- install.sh
- tabularReport.test.ts
- allowBuilds
- @fastify/cookie
- API contract harness (Bugzilla 5.2 parity)
- @fastify/multipart
- Typezilla Parallel Plan — Full Bugzilla 5.2 Parity (pv3)
- markdown.ts
- @fastify/swagger-ui
- nodemailer
- @prisma/adapter-mariadb
- scripts
- Importer fidelity harness (M0 task 3)
- @prisma/client@^7.10.1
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
- @fastify/rate-limit
- ref_mysql2
- whines.ts
- adminUsers.test.ts
- migration31-auth-provider.test-int.ts
- impersonation.test.ts

## God Nodes (most connected - your core abstractions)
1. `prisma` - 220 edges
2. `createUser()` - 213 edges
3. `createTaxonomy()` - 188 edges
4. `insertBug()` - 168 edges
5. `ValidationError` - 149 edges
6. `createGroupRow()` - 139 edges
7. `NotFoundError` - 137 edges
8. `buildApp()` - 132 edges
9. `addToGroup()` - 118 edges
10. `createApiKeyFor()` - 103 edges

## Surprising Connections (you probably didn't know these)
- `Recon already done (paste into task prompts where noted)` --references--> `Session`  [INFERRED]
  docs/plans/pv2-018-parallel-plan.md → apps/server/src/auth/paramAuth.ts
- `Wave 4 (depends on 3)` --references--> `LdapAuthProvider`  [INFERRED]
  docs/plans/pv2-018-parallel-plan.md → apps/server/src/auth/providers/ldap.ts
- `Remaining review follow-ups` --references--> `BugChildTable`  [INFERRED]
  docs/plans/pv3-019-execution.md → apps/server/src/sanity/queries.ts
- `Remaining review follow-ups` --references--> `BugIdColumn`  [INFERRED]
  docs/plans/pv3-019-execution.md → apps/server/src/sanity/queries.ts
- `Corrections made during orchestrator verification` --references--> `BugStatus`  [INFERRED]
  docs/plans/pv3-019-execution.md → packages/shared/src/workflow/index.ts

## Import Cycles
- 2-file cycle: `apps/server/src/repositories/bugRepository.ts -> apps/server/src/repositories/timeTrackingRepository.ts -> apps/server/src/repositories/bugRepository.ts`
- 2-file cycle: `packages/shared/src/permissions/bugVisibility.ts -> packages/shared/src/permissions/index.ts -> packages/shared/src/permissions/bugVisibility.ts`
- 3-file cycle: `apps/server/src/notifications/bugmail.ts -> apps/server/src/repositories/timeTrackingRepository.ts -> apps/server/src/repositories/bugRepository.ts -> apps/server/src/notifications/bugmail.ts`
- 3-file cycle: `apps/server/src/repositories/bugRepository.ts -> apps/server/src/repositories/timeTrackingRepository.ts -> apps/server/src/repositories/savedSearchRepository.ts -> apps/server/src/repositories/bugRepository.ts`
- 3-file cycle: `apps/server/src/repositories/bugRepository.ts -> apps/server/src/repositories/timeTrackingRepository.ts -> apps/server/src/repositories/reportRepository.ts -> apps/server/src/repositories/bugRepository.ts`
- 4-file cycle: `apps/server/src/notifications/bugmail.ts -> apps/server/src/repositories/timeTrackingRepository.ts -> apps/server/src/repositories/savedSearchRepository.ts -> apps/server/src/repositories/bugRepository.ts -> apps/server/src/notifications/bugmail.ts`
- 4-file cycle: `apps/server/src/notifications/bugmail.ts -> apps/server/src/repositories/timeTrackingRepository.ts -> apps/server/src/repositories/reportRepository.ts -> apps/server/src/repositories/bugRepository.ts -> apps/server/src/notifications/bugmail.ts`
- 4-file cycle: `apps/server/src/repositories/bugRepository.ts -> apps/server/src/repositories/timeTrackingRepository.ts -> apps/server/src/repositories/reportRepository.ts -> apps/server/src/repositories/savedSearchRepository.ts -> apps/server/src/repositories/bugRepository.ts`
- 5-file cycle: `apps/server/src/notifications/bugmail.ts -> apps/server/src/repositories/timeTrackingRepository.ts -> apps/server/src/repositories/reportRepository.ts -> apps/server/src/repositories/savedSearchRepository.ts -> apps/server/src/repositories/bugRepository.ts -> apps/server/src/notifications/bugmail.ts`

## Hyperedges (group relationships)
- **Post-v1 milestone sequence M1-M5** — docs_plans_pv1_011_post_v1_brief_m1_parity_fields, docs_plans_pv1_011_post_v1_brief_m2_importer, docs_plans_pv1_011_post_v1_brief_m3_custom_fields, docs_plans_pv1_011_post_v1_brief_m4_reports_whining, docs_plans_pv1_011_post_v1_brief_m5_voting [EXTRACTED 1.00]
- **v1 rebuild milestone briefs implementing the rebuild plan** — docs_plans_v1_001_typezilla_rebuild_rebuild_plan, docs_plans_v1_002_m0_m1_brief_m0_m1_brief, docs_plans_v1_003_m2_brief_identity_sessions, docs_plans_v1_004_m3_brief_permission_engine_brief, docs_plans_v1_005_m4_brief_bug_lifecycle_brief, docs_plans_v1_006_m5_brief_attachments_flags_brief, docs_plans_v1_007_m6_brief_search_brief, docs_plans_v1_008_m7_brief_notifications_brief, docs_plans_v1_009_m8_brief_rest_hardening_brief [EXTRACTED 1.00]
- **Whining feature stack: scheduler, at-most-once sends, user-facing docs** — readme_whining, docs_plans_pv1_014_m4_brief_whine_scheduler, docs_plans_pv1_014_m4_brief_at_most_once_sends [INFERRED 0.85]

## Communities (181 total, 24 thin omitted)

### Community 0 - "src/index.ts"
Cohesion: 0.09
Nodes (14): VERSION, createAttachmentSchema, listCommentsQuerySchema, EDITABLE_FIELD_NAMES, EditableFieldName, editableFieldNameSchema, FieldValueInput, fieldValueInputSchema (+6 more)

### Community 1 - "dependencyRepository.ts"
Cohesion: 0.14
Nodes (18): addDependency(), buildDirectionTree(), deepestLevel(), DependencyTree, DependencyTreeNode, DependencyTreeOptions, expandNode(), getDependencies() (+10 more)

### Community 2 - "rest.ts"
Cohesion: 0.05
Nodes (81): ForbiddenError, getAttachment(), listCc(), assertGroupChangeAllowed(), assertMoveAllowed(), listBugs(), getPreferences(), listFieldValues() (+73 more)

### Community 3 - "specific/page.tsx"
Cohesion: 0.29
Nodes (7): BugRow, CLOSED_STATUSES, Comment, commentWordsMatch(), MetaProduct, OPEN_STATUSES, SpecificBugSearchPage()

### Community 4 - "ref_vitest"
Cohesion: 0.06
Nodes (37): buildApp(), firstHeader(), loggerConfig(), normalize(), resolveClientIp(), createSessionFor(), loginAs(), post() (+29 more)

### Community 5 - "createGroupRow"
Cohesion: 0.04
Nodes (67): createAttachment(), updateAttachment(), setSystemParameter(), addToGroup(), createGroupRow(), setControl(), Taxonomy, decoyFixture() (+59 more)

### Community 6 - "errorEnvelope.ts"
Cohesion: 0.12
Nodes (15): toStatus(), 1.2 `/rest/*` in `apps/server/src/routes/products.ts`, 1.3 Non-`/rest` in `apps/server/src/routes/auth.ts`, 1. Current HTTP surface (authoritative line numbers), 2.1 Error envelope — incompatible code space, 2.2 List envelope — `{data,total,limit,offset}` vs `{bugs:[...]}`, 2.3 Field naming — camelCase vs Bugzilla snake_case, 2.5 Login — `/rest/login` does not exist (+7 more)

### Community 7 - "firstParam"
Cohesion: 0.07
Nodes (68): ActivatePage(), Classification, ClassificationsPage(), CustomFieldsPage(), Named, FlagTypesPage(), Keyword, KeywordsPage() (+60 more)

### Community 8 - "actions.ts"
Cohesion: 0.08
Nodes (64): addCcAction(), addCommentAction(), addDependencyAction(), addSeeAlsoAction(), adminCrud(), adoptSessionCookie(), controlField(), createBugAction() (+56 more)

### Community 9 - "ref_vitest"
Cohesion: 0.05
Nodes (45): adapter, CORE_GROUPS, ensureCoreGroups(), primary, prisma, runSeed(), clearSentMails(), getSentMails() (+37 more)

### Community 10 - "NotFoundError"
Cohesion: 0.06
Nodes (83): ConflictError, NotFoundError, mapAliasConflict(), createClassification(), deleteClassification(), listClassifications(), updateClassification(), assertComponent() (+75 more)

### Community 11 - "seedUsers.ts"
Cohesion: 0.22
Nodes (8): Conventions, Environment variables for apps/web, M9 Implementation Brief — Web UI, New packages in apps/web, Next.js app setup in `apps/web/`, Playwright e2e tests (`apps/web/e2e/`), Playwright setup notes, Scope

### Community 12 - "e2e/helpers.ts"
Cohesion: 0.09
Nodes (12): getActivationToken(), ADMIN, API, loginAs(), PASSWORD, USER, bugIds, createdBugs (+4 more)

### Community 13 - "requireAuth"
Cohesion: 0.05
Nodes (70): fastify, FastifyRequest, requireAuth(), resolveUser(), listAttachments(), resolveApiKeyUser(), deleteBug(), listAllBugs() (+62 more)

### Community 14 - "xml.ts"
Cohesion: 0.09
Nodes (35): ATTACHMENT_CONTAINERS, ATTACHMENT_SCALARS, AttachmentRow, BUG_CONTAINERS, BUG_SCALARS, BugRow, buildTree(), CcRow (+27 more)

### Community 15 - "bugRepository.ts"
Cohesion: 0.04
Nodes (53): InvalidReferenceError, WorkflowError, runBugAfterUpdateHooks(), applyBugUpdate(), assertChangeParams(), assertMilestoneInProduct(), assertOk(), assertReferencesExist() (+45 more)

### Community 16 - "tabularReport.ts"
Cohesion: 0.14
Nodes (24): RFC-4180, aggregateRows(), chartHeight(), crc32(), CRC_TABLE, csvEscape(), encodePng(), escapeXml() (+16 more)

### Community 17 - "replay.contract.test-int.ts"
Cohesion: 0.17
Nodes (14): ContractCase, ContractFixture, loadFixtures(), normalizeVolatile(), typezillaPath(), VOLATILE, VOLATILE_KEYS, ADMIN (+6 more)

### Community 18 - "run.ts"
Cohesion: 0.08
Nodes (43): PreflightError, DRY_RUN_TABLES, ImportStageError, runImport(), AttachmentRow, mapCommentTags(), mapFlagTarget(), mapGroupInheritance() (+35 more)

### Community 19 - "ReportBuilder"
Cohesion: 0.05
Nodes (26): EntityCounts, ImportReport, ImportWarning, ReportBuilder, harness(), lookups, loadParamsTransform(), loadParamsWriter() (+18 more)

### Community 20 - "flagTypeAdmin.test-int.ts"
Cohesion: 0.13
Nodes (8): createVersion(), duplicateFixture(), MoveFixture, moveFixture(), anyVersion(), authed(), makeGroupedType(), makeType()

### Community 21 - "paramAuth.ts"
Cohesion: 0.10
Nodes (19): AuthProvider, fastify, FastifyInstance, getAuthProvider(), ldapEnvConfig(), parseRoleMap(), LDAP_PARAMS, RADIUS_PARAMS (+11 more)

### Community 22 - "repairs.ts"
Cohesion: 0.14
Nodes (21): ascending(), bugIdsWhere(), runSanityChecks(), SanityProblem, BUG_CHILD_TABLES, BugChildTable, BugIdColumn, deleteOrphanedRows() (+13 more)

### Community 23 - "bugs.ts"
Cohesion: 0.08
Nodes (27): ActivityRow, BugRow, attachIdFromExtraData(), CommentRow, CommentTagRow, mapComment(), mapCommentWorkTime(), BugGroupMapRow (+19 more)

### Community 24 - "restRoutes"
Cohesion: 0.09
Nodes (48): logout(), body(), bugNames(), COMPAT_COLUMNS, compatRoutes(), parseIdOrAlias(), Query, queryInt() (+40 more)

### Community 25 - "createUser"
Cohesion: 0.04
Nodes (44): FIXTURES_DIR, SeedContext, SEEDS, seedUser(), createApiKeyFor(), createUser(), authed(), authed() (+36 more)

### Community 26 - "importWriters.ts"
Cohesion: 0.12
Nodes (27): bugBatch(), Ctx, fetchFixtureBlob(), FIXTURE_BLOBS, importAttachments(), importBugs(), importTaxonomy(), importThroughBugs() (+19 more)

### Community 27 - "writers/customFields.ts"
Cohesion: 0.10
Nodes (26): CustomFieldType, inferType(), isBoolean(), isDate(), mapFieldType(), MappedFieldType, MergedOption, mergeOptions() (+18 more)

### Community 28 - "foldEmail"
Cohesion: 0.11
Nodes (17): ACTIVITY_FIELD_NAMES, ActivityLookups, EMAIL_FIELDS, mapActivity(), mapAttachment(), foldEmail(), Condition, convertSavedSearch() (+9 more)

### Community 29 - "workflow.ts"
Cohesion: 0.06
Nodes (21): BugLookups, mapBug(), mapBugTime(), mapResolution(), mapStatus(), lookups, LooseRow, sendMail (+13 more)

### Community 30 - "flagRepository.ts"
Cohesion: 0.13
Nodes (25): ActorContext, currentActor(), currentRequestId(), runWithActor(), storage, ActivityChange, activityEntry(), activityValue() (+17 more)

### Community 31 - "bugs/[id]/page.tsx"
Cohesion: 0.06
Nodes (48): dependencies, next@^16.4.6, react@^19.3.1, react-dom@^19.3.1, CustomFieldInputs(), Comment(), CommentBody(), CommentData (+40 more)

### Community 32 - "ldap.ts"
Cohesion: 0.12
Nodes (19): filterAttributes(), LdapFilter, matchesFilter(), parseLdapFilter(), parseOne(), unescapeValue(), values(), attribute() (+11 more)

### Community 33 - "mysql"
Cohesion: 0.05
Nodes (37): context, dockerfile, mailpit, mysql, DATABASE_URL, HOST, MYSQL_DATABASE, MYSQL_PASSWORD (+29 more)

### Community 34 - "buglistPreferencesRepository.ts"
Cohesion: 0.18
Nodes (12): BuglistPreferences, BuglistPreferencesPatch, BuglistSortKey, decodeColumns(), decodeSort(), getBuglistPreferences(), updateBuglistPreferences(), buglistPreferencesRoutes() (+4 more)

### Community 35 - "transport.ts"
Cohesion: 0.21
Nodes (16): claimable(), createEnvTransport(), deliver(), flushMailQueue(), getTransport(), isOn(), MailTransport, readParam() (+8 more)

### Community 36 - "importRun.ts"
Cohesion: 0.08
Nodes (27): failingSource(), fakeSource(), FakeSourceOptions, fullColumns(), Row, SchemaColumn, fixtureSql(), FROZEN (+19 more)

### Community 37 - "attachmentTools.ts"
Cohesion: 0.06
Nodes (49): CodedHttpError, getSystemParameterValuesFresh(), AttachmentBaseConfig, AttachmentBaseRequest, buildAppBaseRedirect(), buildAttachmentBaseRedirect(), DEFAULT_PORTS, isAttachmentBaseHost() (+41 more)

### Community 38 - "dependencies"
Cohesion: 0.12
Nodes (16): dependencies, bcrypt@^6.0.0, fastify@^5.12.7, @fastify/swagger@^9.9.2, fastify-type-provider-zod@^7.0.0, openapi-types@^12.1.3, prisma@^7.10.1, tsx@^4.23.15 (+8 more)

### Community 39 - "mfaRepository.ts"
Cohesion: 0.12
Nodes (35): base32Decode(), base32Encode(), generateTotpSecret(), otpauthUrl(), totpAt(), RFC-6238, verifyTotp(), verifyTotpStep() (+27 more)

### Community 40 - "2026-11-20 — M0 Wave 1"
Cohesion: 0.11
Nodes (18): 2026-11-20 — M0 Wave 1, Corrections made during orchestrator verification, M1 execution and first gate, M2 implementation and working gate, M3 hardening wave and milestone gate (2026-11-25), M3 task 53 + 52 — schema slice and importer M3 (2026-11-22), Next work, Next work (+10 more)

### Community 41 - "exports"
Cohesion: 0.06
Nodes (31): dependencies, zod@^4.6.7, devDependencies, fast-check@^4.10.2, @types/node@^26.6.6, typescript@^5.9.3, exports, ./charts/tabularReport (+23 more)

### Community 42 - "ldapClient.ts"
Cohesion: 0.15
Nodes (19): bind(), boundConnections, cacheKey(), Connection, encodeLength(), enumerated(), integer(), ldapMessage() (+11 more)

### Community 43 - "massChange.ts"
Cohesion: 0.18
Nodes (20): assertTokenSecretConfigured(), canonicalIds(), decode(), encode(), expiresAt(), issueMassToken(), issueUpdateToken(), resolveTokenSecret() (+12 more)

### Community 44 - "seriesRepository.ts"
Cohesion: 0.07
Nodes (53): CollectResult, collectStats(), isRealCalendarDate(), lockName(), OLD_DATASETS, OPEN_DATASETS, RESOLVED_DATASETS, runCollection() (+45 more)

### Community 45 - "bugExportRepository.ts"
Cohesion: 0.19
Nodes (15): ActivityRow, AttachmentRow, CommentRow, findBug(), isInsider(), loadBugExport(), isTimeActivityField(), redactTimeActivity() (+7 more)

### Community 46 - "createCustomField"
Cohesion: 0.06
Nodes (18): createCustomField(), invalidate(), authedHeaders(), seed(), mkFields(), authHeaders(), mkFields(), authHeaders() (+10 more)

### Community 47 - "writers/m4.ts"
Cohesion: 0.24
Nodes (17): asUtcDate(), BugUserLastVisitRow, CategoryGroupMapRow, NamedqueryFooterLinkRow, NamedqueryGroupMapRow, ProfileSettingRow, SeriesDataRow, seriesDate() (+9 more)

### Community 48 - "customFieldRepository.ts"
Cohesion: 0.09
Nodes (34): ValidationError, addCustomFieldOption(), afterValue(), assertField(), assertProductsExist(), assertVisibilityControl(), beforeValue(), CustomFieldOptionPatch (+26 more)

### Community 49 - "extensions/registry.ts"
Cohesion: 0.10
Nodes (17): bugAfterUpdate, BugAfterUpdateContext, bugBeforeUpdate, BugBeforeUpdateContext, HookHandler, hooks, HookUnregister, HookVetoError (+9 more)

### Community 50 - "MysqlSourceReader"
Cohesion: 0.22
Nodes (5): isCfName(), MysqlSourceReader, q(), SchemaInfo, readSource()

### Community 51 - "escape.ts"
Cohesion: 0.11
Nodes (27): atomFeed(), AtomFeedInput, buglistLongHtml(), fieldRow(), LongBug, LongBugAttachment, LongBugComment, truncationNote() (+19 more)

### Community 52 - "ref_node_fs"
Cohesion: 0.06
Nodes (27): FeatureRouteModule, featureRoutes(), loadFeatureRouteModules(), fixtureDir, readme, FIXTURE_README, README, findForbiddenImports() (+19 more)

### Community 53 - "bugParityUpdate.test-int.ts"
Cohesion: 0.15
Nodes (7): listActivity(), setup(), setupOutsider(), cfActivity(), authed(), keywordActivity(), makeBug()

### Community 54 - "bz52.web"
Cohesion: 0.09
Nodes (22): context, dockerfile, build, environment, image, tmpfs, volumes, build (+14 more)

### Community 55 - "Typezilla Rebuild Plan"
Cohesion: 0.09
Nodes (18): Permission Engine Design, Typezilla Rebuild Plan, Monorepo Layout, Test Strategy, Bug Workflow State Machine, M2 Identity and Sessions Brief, Permission Property Invariants, M3 Permission Engine Brief (+10 more)

### Community 56 - "siteParams.ts"
Cohesion: 0.21
Nodes (12): DISPLAY_PARAMS, escapeHtml(), fastify, FastifyRequest, isAdmin(), maskEmails(), pathOf(), PUBLIC_PREFIXES (+4 more)

### Community 57 - "mfaLockEnforcement.test-int.ts"
Cohesion: 0.26
Nodes (10): base32Decode(), codeFor(), enrollAndActivate(), lockOutViaWrongTotp(), passwordLoginForMfa(), post(), STEP, T0 (+2 more)

### Community 58 - "transform/groups.ts"
Cohesion: 0.19
Nodes (13): CONTROL_VALUES, flattenGroups(), GroupGroupRow, GroupRow, mapGroup(), mapGroupName(), UserGroupRow, mapUser() (+5 more)

### Community 59 - "schemas/bug.ts"
Cohesion: 0.12
Nodes (8): alias, CreateBugInput, createBugSchema, isoDate, timeInputSchema, validPayload, base, validBug

### Community 60 - "requestQueueRepository.ts"
Cohesion: 0.21
Nodes (12): GROUP_KEYS, groupKey(), isRequestGroup(), isRequestStatus(), listRequests(), RequestGroup, RequestQueue, RequestQueueQuery (+4 more)

### Community 61 - "mfaPolicy.test-int.ts"
Cohesion: 0.23
Nodes (11): base32Decode(), codeFor(), createAdmin(), enrollAndActivate(), post(), put(), requireMfa(), STEP (+3 more)

### Community 62 - "schemas/customFields.ts"
Cohesion: 0.13
Nodes (14): CUSTOM_FIELD_TYPES, CustomFieldInput, customFieldNameSchema, CustomFieldOptionInput, customFieldOptionInputSchema, CustomFieldType, customFieldTypeSchema, fieldValueSchema() (+6 more)

### Community 63 - "releaseCheck.ts"
Cohesion: 0.29
Nodes (9): CacheConfig, cacheGet(), cacheKey(), cacheSet(), exchange(), pickServer(), fetchText(), lastAttempt (+1 more)

### Community 64 - "mfaPersistence.test-int.ts"
Cohesion: 0.08
Nodes (28): base32Decode(), codeFor(), enrollAndActivate(), passwordLoginForMfa(), post(), STEP, T0, totpAt() (+20 more)

### Community 65 - "seeAlsoRepository.ts"
Cohesion: 0.11
Nodes (43): recordActivity(), addCc(), removeCc(), applyCreateParams(), createBug(), applyCreateDependencies(), paramFlag(), paramText() (+35 more)

### Community 66 - "Bugzilla 5.2 Parameter Inventory (Reference Only)"
Cohesion: 0.11
Nodes (19): Bugzilla 5.2 Parameter Inventory (Reference Only), Counts, Panel: Admin (`Bugzilla/Config/Admin.pm`, sortkey 200) — 4 parameters, Panel: Advanced (`Bugzilla/Config/Advanced.pm`, sortkey 1700) — 4 parameters, Panel: Attachment (`Bugzilla/Config/Attachment.pm`, sortkey 400) — 5 parameters, Panel: Auth (`Bugzilla/Config/Auth.pm`, sortkey 300) — 14 parameters, Panel: BugChange (`Bugzilla/Config/BugChange.pm`, sortkey 500) — 7 parameters, Panel: BugFields (`Bugzilla/Config/BugFields.pm`, sortkey 600) — 10 parameters (+11 more)

### Community 67 - "mailQueueRetention.ts"
Cohesion: 0.13
Nodes (17): cutoffFor(), parseRetentionDays(), pruneMailQueue(), pruneWhineNagState(), retentionEnabled(), runRetention(), startRetentionScheduler(), MAIL (+9 more)

### Community 68 - "schemas/auth.ts"
Cohesion: 0.17
Nodes (13): activateSchema, createApiKeySchema, emailChangeSchema, forgotPasswordSchema, LoginInput, loginSchema, passwordPolicy(), RegisterInput (+5 more)

### Community 69 - "depTree.test-int.ts"
Cohesion: 0.36
Nodes (7): configureDot(), link(), makeBugs(), makeFakeDot(), restrictedDependencyFixture(), threeLevelChain(), twoDeepChain()

### Community 70 - "ldapClient.test.ts"
Cohesion: 0.33
Nodes (12): encodeLength(), enumerated(), ldapMessage(), ldapResult(), octetString(), parseChildren(), parseTlv(), SearchEvent (+4 more)

### Community 71 - "package.json"
Cohesion: 0.12
Nodes (17): devDependencies, typescript@^5.9.3, vitest@^5.0.5, typescript, vitest, name, packageManager, private (+9 more)

### Community 72 - "profile/page.tsx"
Cohesion: 0.22
Nodes (8): ImpersonationBanner(), metadata, RootLayout(), ProfilePage(), SETTING_LABEL_KEYS, UserPreference, CurrentUser, currentUser

### Community 73 - "lookupMap"
Cohesion: 0.22
Nodes (12): FlagRow, FlagTargetRow, FlagTypeRow, mapFlag(), mapFlagType(), FlagsInput, FlagTargetsInput, writeFlags() (+4 more)

### Community 74 - "cadence.ts"
Cohesion: 0.27
Nodes (7): isDue(), isoDayOfWeek(), nextDueAfter(), slotOn(), WhineScheduleSpec, daily, load()

### Community 75 - "steps"
Cohesion: 0.09
Nodes (28): runs-on, steps, jobs, e2e, security, test, name, on (+20 more)

### Community 76 - "recoveryAfterFailures.test-int.ts"
Cohesion: 0.26
Nodes (10): base32Decode(), codeFor(), enrollAndActivate(), fourWrongTotp(), passwordLoginForMfa(), post(), STEP, T0 (+2 more)

### Community 77 - "product.ts"
Cohesion: 0.18
Nodes (11): createProductSchema, GROUP_CONTROLS, groupControlSchema, productGroupControlSchema, votePolicySchema, BugVoteCount, castVoteSchema, canCast() (+3 more)

### Community 78 - "sessionHeaders"
Cohesion: 0.12
Nodes (13): GET(), GET(), FORMATS, GET(), FORMATS, GET(), POST(), POST() (+5 more)

### Community 79 - "buildCustomFieldsSchema.test.ts"
Cohesion: 0.20
Nodes (10): buildCustomFieldsSchema(), isClear(), all, create(), due, flag, tags, team (+2 more)

### Community 80 - "permissions/index.ts"
Cohesion: 0.09
Nodes (28): M1 — Security and data model, Wave 2 (depends on 3, 5, 7), Wave 3 (depends on 8–13), Wave 4 (depends on 14, 15), Wave 5 (depends on 17), Wave 6 (depends on 16–20), BugVisibilityContext, canSeeBug() (+20 more)

### Community 81 - "Typezilla Status"
Cohesion: 0.17
Nodes (11): M1 Parity Fields and Audit Completeness, M2 Bugzilla 5 Importer, M4 Reports and Whining, M5 Voting, Post-v1 Implementation Plan, M4 Outcome Notes, M4 Reports and Whining Brief, M5 Review Follow-ups (+3 more)

### Community 82 - "systemParameterRepository.ts"
Cohesion: 0.11
Nodes (28): applySearchDefaults(), DEFAULT_QUERY_FIELDS, parseDefaultQuery(), cachedValues, canonicalDefault(), getSystemParameterValue(), listSystemParameters(), baseUrlFor() (+20 more)

### Community 83 - "params/registry.ts"
Cohesion: 0.18
Nodes (9): PARAM_PANELS, PARAMS, ParamSpec, ParamType, SELECT_CHOICES, ValidatedParam, EXPECTED, EXPECTED_PANELS (+1 more)

### Community 85 - "booleanChartSchema"
Cohesion: 0.15
Nodes (11): CHART_FIELDS, compileChart(), one(), single(), chart, condition, field, operator (+3 more)

### Community 86 - "timeTrackingRepository.ts"
Cohesion: 0.08
Nodes (38): compileBugWhere(), loadDefinitions(), passesGroupParam(), AxisDef, buildReportSelect(), combinedReportSelect(), customAxisExtractor(), customGroupValue() (+30 more)

### Community 87 - "cli.test.ts"
Cohesion: 0.27
Nodes (7): loadCli(), ARGV, BLOCKER, exec(), execXml(), harness(), REPORT

### Community 88 - "workflowRepository.ts"
Cohesion: 0.09
Nodes (27): invalidateParameterCache(), assertNoStrandedBugs(), getWorkflowDefinition(), pairKey(), saveWorkflowDefinition(), WorkflowDb, Delegation outcomes, DEFAULT_WORKFLOW (+19 more)

### Community 89 - "bugVisibility.test.ts"
Cohesion: 0.22
Nodes (6): VisibilityControl, BugVisibilityContext, CONTROL_VALUES, distinctIds(), groupsAndOutsideUser(), userIdOutsideGroups()

### Community 90 - "M6 Search and Bug Lists Brief"
Cohesion: 0.15
Nodes (9): Whine Scheduler, Boolean Chart Query Builder, CSV Export Function, Quicksearch Parser, Saved Searches, M6 Search and Bug Lists Brief, CSV Export, Grouped-Count Reports (+1 more)

### Community 91 - "voteSearch.test-int.ts"
Cohesion: 0.36
Nodes (5): authed(), marker(), setup(), setVotes(), votesSum()

### Community 92 - "resolveRecipients"
Cohesion: 0.09
Nodes (17): BugForRecipients, resolveRecipients(), sendMail, state, bug, base, base, Context for the executing session (+9 more)

### Community 93 - "charts.test-int.ts"
Cohesion: 0.08
Nodes (23): TestUser, changeEmail(), failLogins(), login(), loginAsAdmin(), mailTo(), post(), T0 (+15 more)

### Community 94 - "fidelity.test-int.ts"
Cohesion: 0.29
Nodes (4): SQL_PATH, statusMappings, targetRows(), targetTables()

### Community 95 - "Bugzilla 5.2 WebService Method Inventory (M0 task 1c)"
Cohesion: 0.15
Nodes (13): Bugzilla 5.2 WebService Method Inventory (M0 task 1c), Bugzilla::WebService::Bug, Bugzilla::WebService::BugUserLastVisit, Bugzilla::WebService::Bugzilla, Bugzilla::WebService::Classification, Bugzilla::WebService::Component, Bugzilla::WebService::FlagType, Bugzilla::WebService::Group (+5 more)

### Community 96 - "pv3 M4 — search, lists, reports, charts, requests, user pages"
Cohesion: 0.13
Nodes (14): Checklist, Progress log, pv3 M4 — search, lists, reports, charts, requests, user pages, Scope and reference, Slice order, Wave 1 — request queue (2026-11-25), Wave 2 — most-frequently-reported (2026-11-25), Wave 3 — bug list feeds (2026-11-25) (+6 more)

### Community 97 - "schemas/flag.ts"
Cohesion: 0.43
Nodes (5): CreateFlagTypeInput, createFlagTypeSchema, FlagStatus, flagStatusSchema, setFlagSchema

### Community 99 - "M2 Importer Implementation Brief"
Cohesion: 0.18
Nodes (9): Bugzilla 5 Test Fixture, Golden Import Snapshot, ImportMap Id Mapping, Import Report, M2 Importer Implementation Brief, M2 Outcome Notes, Import Preflight Checks, Source Charset Modes (+1 more)

### Community 100 - "errors.ts"
Cohesion: 0.08
Nodes (35): MidairCollisionError, WatchError, runMailBeforeSendHooks(), errorEnvelope(), HttpError, registerErrorEnvelope(), showsDebug(), BugChange (+27 more)

### Community 101 - "authRepository.ts"
Cohesion: 0.09
Nodes (41): applyRegistrationPolicy(), Complexity, COMPLEXITY_RULES, configuredComplexity(), loginPasswordNeedsChange(), parseRegexpParam(), sessionCookieSettings(), ldapOverrides() (+33 more)

### Community 102 - "booleanChartCustomFields.test.ts"
Cohesion: 0.33
Nodes (4): OPERATORS, cf(), customFields, one()

### Community 103 - "createTaxonomy"
Cohesion: 0.04
Nodes (61): createComponent(), createProduct(), createTaxonomy(), insertBug(), makeBugs(), setup(), file(), makeBug() (+53 more)

### Community 104 - "bugs/page.tsx"
Cohesion: 0.13
Nodes (18): BugRow, MassChangeTable(), BugListPage(), BuglistPreferences, columnsParam(), resolveColumns(), resolveSort(), SortKey (+10 more)

### Community 105 - "userPreferenceRepository.ts"
Cohesion: 0.12
Nodes (30): BUG_SELECT, listPersonalBugs(), listPersonalRequests(), listPersonalVotes(), Paged, PersonalBugRole, PersonalBugRow, PersonalRequestRole (+22 more)

### Community 107 - "UnauthorizedError"
Cohesion: 0.15
Nodes (19): INVALID_CREDENTIALS, isLocalAccount(), signInDirectoryAccount(), authenticateRadius(), loginInput, RadiusConfig, attribute(), hidePassword() (+11 more)

### Community 109 - "reports/page.tsx"
Cohesion: 0.13
Nodes (16): GROUP_BY_FIELDS, Report, ReportGroup, ReportsPage(), SavedSearch, TabularPage, TabularTable, TimeReport (+8 more)

### Community 110 - "compilerOptions"
Cohesion: 0.18
Nodes (10): compilerOptions, allowJs, incremental, jsx, moduleResolution, plugins, exclude, extends (+2 more)

### Community 112 - "search/report.ts"
Cohesion: 0.29
Nodes (7): FieldDef, GROUP_BY_FIELDS, GROUPABLE_CUSTOM_TYPES, groupRows(), ReportGroup, validateGroupBy(), defs

### Community 113 - "booleanChart.ts"
Cohesion: 0.12
Nodes (22): BooleanChartGroup, BugWhere, ChartField, compileCondition(), compileConditionLeaf(), compileCustomCondition(), Condition, conditionSchema (+14 more)

### Community 114 - "search/page.tsx"
Cohesion: 0.07
Nodes (27): config, AttachmentPage(), SiblingPatch, ToolAttachment, ToolsResponse, BugTreePage(), DependencyTree, TreeBranch() (+19 more)

### Community 115 - "helpers/db.ts"
Cohesion: 0.11
Nodes (23): mysql-memory-server@^1.17.0, SEED_PASSWORD, bootStandalone(), bootWorkerDb(), defaultDeps, MySQLDB, schemaNameForWorker(), schemaNameFromUrl() (+15 more)

### Community 116 - "openapi.test-int.ts"
Cohesion: 0.33
Nodes (4): @apidevtools/swagger-parser@^13.1.0, collectEnumValues(), EXPECTED, @apidevtools/swagger-parser

### Community 117 - "nav/registry.ts"
Cohesion: 0.36
Nodes (6): navItems, loadNavItems(), NavItemModule, navItemsFor(), NavAudience, NavItem

### Community 118 - "M1–M8 task index (from `docs/plans/pv3-019-parallel-plan.md`)"
Cohesion: 0.20
Nodes (10): M0 — Specification and harnesses (tasks 1–7), M1–M8 task index (from `docs/plans/pv3-019-parallel-plan.md`), M1 — Security and data model (tasks 8–21), M2 — Admin configuration (tasks 22–44), M3 — Bug features (tasks 45–63), M4 — Search, lists and reports (tasks 64–82), M5 — Mail (tasks 83–94), M6 — API contracts (tasks 95–107) (+2 more)

### Community 119 - "server/package.json"
Cohesion: 0.21
Nodes (12): devDependencies, @types/bcrypt@^6.0.0, @types/nodemailer@^8.0.2, typescript@^5.9.3, vitest@^5.0.5, typescript, vitest, name (+4 more)

### Community 120 - "envAuth.ts"
Cohesion: 0.47
Nodes (5): headerName(), headerValue(), resolveEnvUser(), USER_SELECT, AUTH_PROVIDER_ENV

### Community 121 - "compilerOptions"
Cohesion: 0.20
Nodes (9): compilerOptions, esModuleInterop, forceConsistentCasingInFileNames, module, moduleResolution, noEmit, skipLibCheck, strict (+1 more)

### Community 122 - "t.ts"
Cohesion: 0.14
Nodes (12): Catalog, catalog, en, localeSchema, SUPPORTED_LOCALES, UserLocale, mailCatalog, mailEn (+4 more)

### Community 123 - "bugzilla-5.2-matrix.md"
Cohesion: 0.22
Nodes (4): Bugzilla 5.2 Reference Inventory — CGI Scripts, email_in.pl, and User Settings, Root CGI scripts and email_in.pl, Row counts, User setting definitions

### Community 124 - "migration20-parity-fields.test-int.ts"
Cohesion: 0.40
Nodes (4): migrationDirs(), MIGRATIONS_DIR, SCRATCH_DB, seedAtMigration19()

### Community 125 - "Typezilla"
Cohesion: 0.22
Nodes (3): Bugzilla 5 Importer, Custom Fields, Typezilla

### Community 126 - "compose.test.ts"
Cohesion: 0.53
Nodes (4): compose(), install(), read(), readme()

### Community 127 - "web/package.json"
Cohesion: 0.12
Nodes (20): @typezilla/shared@workspace:*, devDependencies, mysql2@^3.24.6, @playwright/test@^1.64.1, @types/node@^26.6.5, @types/react@^19.3.0, @types/react-dom@^19.3.0, typescript@^5.9.3 (+12 more)

### Community 128 - "cli.ts"
Cohesion: 0.05
Nodes (40): CliDeps, defaultSource(), errorText(), issueLines(), Out, printReport(), runCli(), Source (+32 more)

### Community 129 - "services.test-int.ts"
Cohesion: 0.12
Nodes (5): resolveWorkerId(), ENV_VARS, PARAMS, radiusAccept(), startRadiusServer()

### Community 130 - "permissionRepository.ts"
Cohesion: 0.11
Nodes (29): assertAttachmentSize(), assertAttachmentVisible(), authorizeAttachmentEdit(), deleteAttachment(), FIELD_NAMES, isAdminMember(), markObsolete(), setObsolete() (+21 more)

### Community 131 - "FlagType"
Cohesion: 0.32
Nodes (8): FlagType, Component, Named, Bug, Fragment summary, Owning-task mapping (plan `docs/plans/pv3-019-parallel-plan.md`), Summary, Transport surface notes

### Community 132 - "migration29-user-locale.test-int.ts"
Cohesion: 0.40
Nodes (5): dirs(), migrateAll(), MIGRATIONS_DIR, SCHEMA_FILE, SCRATCH_DB

### Community 133 - "server.ts"
Cohesion: 0.21
Nodes (6): StartOptions, startServer(), Running, flushMailQueue, Running, startRetentionScheduler

### Community 134 - "chartData.ts"
Cohesion: 0.33
Nodes (5): ChartInput, ChartOutput, ChartPoint, epochDay(), isCollectionDue()

### Community 135 - "bugTemplates.ts"
Cohesion: 0.38
Nodes (5): BugDescriptionInput, formatBugDescription(), GUIDED_PLACEHOLDER_KEYS, GUIDED_SECTIONS, meaningful()

### Community 136 - "writers/taxonomy.ts"
Cohesion: 0.22
Nodes (9): mapControlValue(), diffVisibility(), GroupControlRow, mapGroupControl(), ClassificationRow, mapClassification(), Named, TaxonomyInput (+1 more)

### Community 137 - "Typezilla Status"
Cohesion: 0.29
Nodes (4): Ops 015 Harness and Hygiene, Phase 5 Cost Results, Parallel Integration Suite, Per-worker Database Schemas

### Community 138 - "Custom Field EAV Storage"
Cohesion: 0.29
Nodes (5): M3 Custom Fields, Runtime Zod Schema Builder, Custom Field EAV Storage, M3 Custom Fields Implementation Brief, M3 Outcome Notes

### Community 139 - "shadowDb.ts"
Cohesion: 0.12
Nodes (17): getDatabaseUrl(), registerInfraEffects(), INFRA_PARAMS, InfraParams, loadInfraParams(), perRequest, readInfraParams(), clients (+9 more)

### Community 140 - "bugUserLastVisitRepository.ts"
Cohesion: 0.25
Nodes (16): assertInvolved(), BUG_SELECT, BugUserLastVisitRow, getLastVisit(), getLastVisits(), insiderEmails(), listLastVisits(), pruneLastVisits() (+8 more)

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
Cohesion: 0.04
Nodes (45): M0 — Specification and harnesses, M2 — Admin configuration, M3 — Bug features, M4 — Search, lists and reports, M5 — Mail, M6 — API contracts, M7 — Importer and XML completeness, M8 — Final checks (+37 more)

### Community 150 - "markdown.ts"
Cohesion: 0.31
Nodes (10): codeToken(), escapeHtml(), isBlockStart(), renderBlocks(), renderCommentMarkdown(), renderInline(), renderLinks(), stripDangerousMarkup() (+2 more)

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
Cohesion: 0.11
Nodes (26): getPreferencesForUsers(), buildWhineMail(), BuildWhineMailInput, MAIL_ROW_CAP, WhineRow, claimTick(), MAIL_COLUMNS, nagStaleAssignees() (+18 more)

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

### Community 176 - "@fastify/rate-limit"
Cohesion: 0.33
Nodes (4): @fastify/rate-limit@^11.2.1, mysql2@^3.24.6, mysql2, @fastify/rate-limit

### Community 178 - "ref_mysql2"
Cohesion: 0.06
Nodes (43): FIXTURE_DIR, fixtureDbName(), loadBugzillaFixture(), scratchDbName(), startMysqlOnceForWorker(), BRIEF_TABLES, Fixture, load() (+35 more)

### Community 180 - "adminUsers.test.ts"
Cohesion: 0.25
Nodes (6): ADMIN, adminSession, db, inject(), plebSession, USER

### Community 187 - "migration31-auth-provider.test-int.ts"
Cohesion: 0.40
Nodes (5): dirs(), migrateAll(), MIGRATIONS_DIR, SCHEMA_FILE, SCRATCH_DB

### Community 188 - "impersonation.test.ts"
Cohesion: 0.25
Nodes (6): ADMIN, adminSession, db, impersonationSession, inject(), TARGET

## Knowledge Gaps
- **55 isolated node(s):** `RFC-2865`, `../../tsconfig.base.json`, `RFC-4180`, `../../tsconfig.base.json`, `../../tsconfig.base.json` (+50 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 1599 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **24 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `prisma` connect `ref_vitest` to `cli.ts`, `dependencyRepository.ts`, `permissionRepository.ts`, `rest.ts`, `ref_vitest`, `createGroupRow`, `services.test-int.ts`, `NotFoundError`, `shadowDb.ts`, `bugUserLastVisitRepository.ts`, `requireAuth`, `bugRepository.ts`, `run.ts`, `flagTypeAdmin.test-int.ts`, `paramAuth.ts`, `repairs.ts`, `restRoutes`, `createUser`, `importWriters.ts`, `flagRepository.ts`, `seeAlsoUpdate.test-int.ts`, `scheduler.ts`, `ldap.ts`, `buglistPreferencesRepository.ts`, `transport.ts`, `importRun.ts`, `mfaRepository.ts`, `ldapClient.ts`, `seriesRepository.ts`, `bugExportRepository.ts`, `createCustomField`, `customFieldRepository.ts`, `extensions/registry.ts`, `bugParityUpdate.test-int.ts`, `siteParams.ts`, `mfaLockEnforcement.test-int.ts`, `requestQueueRepository.ts`, `mfaPolicy.test-int.ts`, `mfaPersistence.test-int.ts`, `seeAlsoRepository.ts`, `mailQueueRetention.ts`, `depTree.test-int.ts`, `recoveryAfterFailures.test-int.ts`, `systemParameterRepository.ts`, `timeTrackingRepository.ts`, `workflowRepository.ts`, `voteSearch.test-int.ts`, `charts.test-int.ts`, `fidelity.test-int.ts`, `errors.ts`, `authRepository.ts`, `createTaxonomy`, `userPreferenceRepository.ts`, `UnauthorizedError`, `helpers/db.ts`, `envAuth.ts`, `migration20-parity-fields.test-int.ts`?**
  _High betweenness centrality (0.090) - this node is a cross-community bridge._
- **Are the 11 inferred relationships involving `insertBug()` (e.g. with `makeBug()` and `makeBug()`) actually correct?**
  _`insertBug()` has 11 INFERRED edges - model-reasoned connections that need verification._
- **What connects `RFC-2865`, `../../tsconfig.base.json`, `RFC-4180` to the rest of the system?**
  _55 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `src/index.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.0896551724137931 - nodes in this community are weakly interconnected._
- **Why does `ValidationError` connect `customFieldRepository.ts` to `dependencyRepository.ts`, `permissionRepository.ts`, `rest.ts`, `createGroupRow`, `ref_vitest`, `NotFoundError`, `bugUserLastVisitRepository.ts`, `requireAuth`, `bugRepository.ts`, `flagTypeAdmin.test-int.ts`, `paramAuth.ts`, `repairs.ts`, `restRoutes`, `createUser`, `flagRepository.ts`, `ldap.ts`, `buglistPreferencesRepository.ts`, `mfaRepository.ts`, `seriesRepository.ts`, `createCustomField`, `bugParityUpdate.test-int.ts`, `seeAlsoRepository.ts`, `depTree.test-int.ts`, `systemParameterRepository.ts`, `timeTrackingRepository.ts`, `workflowRepository.ts`, `errors.ts`, `authRepository.ts`, `createTaxonomy`, `userPreferenceRepository.ts`?**
  _High betweenness centrality (0.043) - this node is a cross-community bridge._
- **Should `dependencyRepository.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.13852813852813853 - nodes in this community are weakly interconnected._
- **Why does `canSeeBug()` connect `permissions/index.ts` to `permissionRepository.ts`, `run.ts`, `Typezilla Parallel Plan — Full Bugzilla 5.2 Parity (pv3)`, `M1–M8 task index (from `docs/plans/pv3-019-parallel-plan.md`)`, `bugVisibility.test.ts`?**
  _High betweenness centrality (0.041) - this node is a cross-community bridge._