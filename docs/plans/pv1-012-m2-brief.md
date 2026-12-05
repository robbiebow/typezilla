# M2 — Bugzilla 5 importer: implementation brief

**Status:** Approved
**Size:** Large (about 36 tasks, 3 waves). **Baseline:** v1 + M1 green (402 unit / 646 integration / 17 e2e).

## 1. Goal, assumptions, scope

**Goal:** A repeatable, read-only-source CLI imports a Bugzilla 5 MySQL/MariaDB database into Typezilla. It preserves bug, comment and attachment ids, history and permissions. It sends no mail.

**Assumptions**

1. The source is a MySQL/MariaDB database, either a live one over a read-only account or a restored dump. The importer takes a `mysql://` URL and doesn't care which (resolves plan open question 3).
2. The target is Typezilla at migration 20 or later, with only the baseline seed or an earlier import in it.
3. Typezilla identity is email-keyed. Emails are case-folded (`trim().toLowerCase()`) everywhere they are stored. _Verify_ that the app's register and login paths already fold case, and fix the importer to match them.
4. Imported users have `isActive = !disabledtext` and an unusable `passwordHash` (`'!imported'`, which bcrypt never matches). They set a password through the existing activation or reset flow. _Verify_ that the flow exists. If it doesn't, note it as a gap in the README and don't build it here.
5. LDAP and auth providers are out of scope (resolves plan open question 4). `cf_*` is decided in section 5.

**In scope:**

- Users, groups and memberships, product group controls.
- Classifications, products, components (plus default CCs), versions, milestones.
- Bugs with all M1 fields, comments (including private), attachments (with blobs), flag types and flags.
- CCs, dependencies, duplicates, keywords, saved searches and `bugs_activity`.
- Dry-run, mapping report, idempotent re-run, auto-increment bump.

**Out of scope:**

- `cf_*` values (warning only), votes, whines, series and charts.
- Per-bug groups (`bug_group_map`; see Risk 1), comment tags and comment edit history.
- Bugzilla extensions' tables, live or incremental sync, and checkpoint-based resumability (decided in section 2).
- LDAP, impersonation, XML.

## 2. Design

### Pipeline and CLI

- The entry is `apps/server/src/import/cli.ts`. Add the script `"import": "tsx src/import/cli.ts"` to `apps/server/package.json`. Run it as `pnpm --filter @typezilla/server import --source mysql://ro@host/bugzilla [--dry-run] [--report out.json] [--source-charset utf8mb4|latin1|latin1-utf8-bytes] [--insider-group insidergroup] [--allow-unmapped-bug-groups] [--batch-size 500]`.
- The target comes from `DATABASE_URL`, through the existing `prisma` client. Parse arguments with `node:util` `parseArgs`.
- `mysql2` moves from `devDependencies` to `dependencies`.
- The entry point is `runImport({ source, prisma, options }): Promise<ImportReport>`. The CLI is a thin wrapper around it.
- `SourceReader` is an interface with one async generator per source table. Each generator pages by primary key. The `MysqlSourceReader` implementation opens one connection, runs `SET SESSION TRANSACTION READ ONLY`, then `START TRANSACTION WITH CONSISTENT SNAPSHOT` for a stable view. Unit tests use an in-memory fake.
- Pure transforms live in `src/import/transform/*.ts`. They take a source row and return a target row, or return warnings.
- Writers live in `src/import/writers/*.ts`. They use Prisma `createMany` and `create` directly.

### Bulk path, mail and the workflow bypass (decision)

- The importer **bypasses the repositories entirely** and writes rows through its own writers. This replaces the coarse plan's "`skipNotifications` on `createBug`/`updateBug`".
  - `createBug`/`updateBug` enforce workflow, permissions and mail. They are also per-row transactions that re-read state.
  - Bypassing them removes the bug-mail and validation problems at once, and needs no repository change.
- Enforcement is a static test: nothing under `src/import/` may import `notifications/*`, `repositories/bugRepository` or `shared` workflow validators. An integration test also asserts that the mail transport mock is called 0 times.
- **Resolution and status** (decision): statuses and resolutions are inserted as data.
  - Status mapping: `NEW`→`CONFIRMED`, `ASSIGNED`→`IN_PROGRESS`, `REOPENED`→`CONFIRMED`, `CLOSED`→`VERIFIED`. Other statuses are identity-mapped. _Verify_ against the `BugStatus` enum in `packages/shared`.
  - Resolutions Typezilla doesn't know (`LATER`, `REMIND`, custom) map to `WONTFIX` and add a `RESOLUTION_MAPPED` warning. The original value stays verbatim in the imported `bugs_activity` rows. This keeps the shared Zod enums, search and UI unchanged.
  - The workflow tables are not relaxed.

### Ids and ImportMap

- **Preserved ids:** `bugs.bug_id`, `longdescs.comment_id`, `attachments.attach_id`.
- **Mapped ids:** every other entity gets a Typezilla id through a natural-key upsert, recorded in `ImportMap`. The natural keys are:
  - user: folded email
  - group and flagtype: name
  - product and keyword: name
  - component, version and milestone: (product, name)
  - classification: name
  - flag: preserved `flags.id`, with no collision check beyond the preflight
- Imported user ids are new auto-increment values.
- **Preflight** (fails before any write):
  - A source bug, comment or attachment id that exists in the target without an `ImportMap` row is a collision.
  - Unmapped `bug_group_map` rows exist and `--allow-unmapped-bug-groups` is not set.
  - The source doesn't have the expected tables or columns.
- After the import, run raw `ALTER TABLE … AUTO_INCREMENT = max(id)+1` for `Bug`, `BugComment` and `Attachment`.
- **ImportMap:** `ImportMap(entity VARCHAR(32), sourceId INT, targetId INT, PRIMARY KEY (entity, sourceId))`. Add a Prisma model and hand-written migration `20260101000021_import_map`.

### Transactions, idempotence, resumability, dry-run

- Order: groups → users → memberships → classifications, products, group controls → components, versions, milestones → keywords, flag types → bugs → attachments → flags → dependencies and duplicates → saved searches → auto-increment bump.
- A **batch** is one transaction (default 500 bugs). A bug batch writes the bug, its comments, CCs, keywords and activity, and the `ImportMap` rows, all atomically. Each attachment is its own transaction.
- **Idempotent re-run:** rows already in `ImportMap` are skipped and counted as `skipped`. A failed run leaves whole batches only. Re-running the same command finishes the job. A re-run never updates already-imported rows.
- **Resumability is scoped out as a separate feature.** There is no checkpoint file, because idempotent skip gives practical resume.
- Dependencies and duplicates are written after all bugs, because of FKs. Dangling references become `ORPHAN_ROW` warnings and are skipped.
- **Dry-run:** read, transform and run the preflight, then count "would create / skip" against `ImportMap` and the target. It makes **zero writes**, so it needs no rollback tricks. The same `ImportReport` is produced.

### Charset

- `--source-charset utf8mb4` (the default) means the driver decodes the text as utf8mb4.
- `latin1` decodes as latin1.
- `latin1-utf8-bytes` handles the common legacy case where UTF-8 bytes sit in latin1 columns. It reads columns as `binary` and decodes as UTF-8.
- The pure function `decodeText(buf|string, mode)` strips NUL bytes. Blobs are never decoded.
- _Verify_ the source column charsets during preflight (`information_schema.COLUMNS`). Warn if they disagree with the flag.

### Source tables (Bugzilla 5.0/5.2) — _verify_ items are marked

| Table                              | Columns read                                                                                                                                                                                                                                                                                                           |
| ---------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `profiles`                         | `userid, login_name, realname, disabledtext`                                                                                                                                                                                                                                                                           |
| `groups`                           | `id, name, description, isbuggroup, userregexp`                                                                                                                                                                                                                                                                        |
| `user_group_map`                   | `user_id, group_id, isbless, grant_type`. Use `isbless=0, grant_type=0` (direct member).                                                                                                                                                                                                                               |
| `group_group_map`                  | `member_id, grantor_id, grant_type`. Flatten transitive membership, `grant_type=0`. _Verify._                                                                                                                                                                                                                          |
| `group_control_map`                | `group_id, product_id, entry, membercontrol, othercontrol, canedit, editcomponents, editbugs, canconfirm`                                                                                                                                                                                                              |
| `classifications`, `products`      | `id, name, classification_id` (products also `isactive`)                                                                                                                                                                                                                                                               |
| `components`                       | `id, name, product_id, initialowner, initialqacontact`; `component_cc(user_id, component_id)`                                                                                                                                                                                                                          |
| `versions`, `milestones`           | `id, value, product_id`                                                                                                                                                                                                                                                                                                |
| `bugs`                             | `bug_id, assigned_to, bug_status, resolution, short_desc, op_sys, rep_platform, priority, bug_severity, product_id, component_id, version, target_milestone` (a value string, not an id), `reporter, qa_contact, status_whiteboard, everconfirmed, deadline, alias, creation_ts, delta_ts`. Report any `cf_*` columns. |
| `longdescs`                        | `comment_id, bug_id, who, bug_when, thetext, isprivate, type`. The lowest `comment_id` per bug is the description.                                                                                                                                                                                                     |
| `attachments`, `attach_data`       | `attach_id, bug_id, description, mimetype, filename, submitter_id, creation_ts, isobsolete, isprivate`; `attach_data(id, thedata)`, fetched one id at a time.                                                                                                                                                          |
| `flagtypes`, `flags`               | `id, name, description, target_type ('a'/'b'), is_active, is_requestable, is_multiplicable`; `flags(id, type_id, status, bug_id, attach_id, creation_date, modification_date, setter_id, requestee_id)`                                                                                                                |
| `cc`, `dependencies`, `duplicates` | `cc(bug_id, who)`; `dependencies(blocked, dependson)`; `duplicates(dupe_of, dupe)`                                                                                                                                                                                                                                     |
| `keyworddefs`, `keywords`          | `keyworddefs(id, name)`; `keywords(bug_id, keywordid)`                                                                                                                                                                                                                                                                 |
| `bugs_activity`, `fielddefs`       | `bugs_activity(bug_id, attach_id, who, bug_when, fieldid, added, removed)`; `fielddefs(id, name)`                                                                                                                                                                                                                      |
| `namedqueries`                     | `id, userid, name, query`. The query is a URL-parameter string. _Verify_ the schema.                                                                                                                                                                                                                                   |
| `bug_group_map`                    | `bug_id, group_id`. Read only for the preflight and warning.                                                                                                                                                                                                                                                           |

- Bugzilla `rep_platform` maps to `hardware`, and `op_sys` maps to `os`.
- `target_milestone` is resolved by (product, name).

### Groups and permissions

- The importer creates `insider`, `editbugs` and `admin` if they are missing (the group-seeding prerequisite). It does so through a shared idempotent `ensureCoreGroups()`, which `runSeed` also calls. _Verify:_ `seedUsers.ts` already creates `admin`.
- Source groups map by name:
  - `admin`→`admin`
  - `editbugs`→`editbugs`
  - the group named by `--insider-group` (default `insidergroup`; Bugzilla stores this in a param, not a group name)→`insider`
  - all other groups import under their own names
  - `canconfirm` becomes the per-product `canConfirm` flag in `ProductGroupControl`
- Control values: `0→NA, 1→Shown, 2→Open (default), 3→Mandatory`. _Verify_ against how `ProductGroupControl.memberControl` is read.
- `canedit` and `editcomponents` are not modelled and produce a warning. A `userregexp` produces `GROUP_REGEX_IGNORED`.
- **Permissions report:** a pure function `diffVisibility(controls)` flags every product where Bugzilla's rule (for example `othercontrol=Mandatory`) is stricter than Typezilla's `canSeeProduct`. It emits `STRICTER_CONTROL` warnings and never enforces anything.

### Activity

- `bugs_activity` rows go in directly with `actorEmail`, `field`, `oldValue` (`removed`), `newValue` (`added`), `attachId` (the source `attach_id`, which equals the target id because attachment ids are preserved), and `createdAt = bug_when`. Empty strings become null.
- Field names map through a table covering `bug_status→status`, `short_desc→summary`, `bug_severity→severity`, `assigned_to→assigneeEmail`, `qa_contact→qaContactEmail`, `status_whiteboard→whiteboard`, `target_milestone`, `cc`, `dependson`, `blocked`, `keywords`, `flagtypes.name`, `attachments.isobsolete→attachment.isobsolete`, and so on. Align the Typezilla names with the strings the M1 repositories write (`UPDATABLE_FIELDS`, and the `cc`, `blocks`, `dependson` and `flagtypes.name` writes).
- Unmapped fields are kept verbatim and counted as `UNKNOWN_ACTIVITY_FIELD`.
- Email-valued fields (`assigned_to`, `qa_contact`, `cc`) are case-folded. Keep the mapping table as one exported constant.
- `deadline` is stored as a date.

### Attachments and saved searches

- Attachments are read **one at a time**, never batched, and written in a single transaction each. `Bytes` can't be streamed through Prisma, so memory use is bounded by the largest attachment. The importer warns with `ATTACHMENT_LARGE` above `--max-attachment-mb` (default 64) and checks `max_allowed_packet` in preflight.
- Saved searches (`namedqueries`):
  - Convert a **simple URL query** to a `chart` through `parseQuickSearch` or the existing buglist-param translation. _Verify_ whether one exists.
  - Anything that doesn't convert is recorded as `SAVED_SEARCH_UNCONVERTED` with its raw query, in the report only.
  - Owners are matched by email. `isShared` is false.

### `cf_*`

- Source columns named `cf_*` are never read into the target. The report lists each column, the number of non-null bugs, and the warning `CF_FIELD_IGNORED`. M3 will extend the importer.

### Report

`ImportReport` has `{ dryRun, entities: { [entity]: { read, written, skipped } }, warnings: [{ code, entity, sourceId, message }], warningCounts }`. It is printed as a table and written as JSON when `--report` is given. The exit code is 0 on success, 1 on preflight failure or error, and 2 for a dry-run that finds blockers.

## 3. Test strategy

| Level       | Content                                                                                                                                                                                                                                         | Location                                           |
| ----------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------- |
| Unit        | Pure transforms with no database: status, resolution, email fold, charset, control map, group flatten, activity field map, saved-search conversion, diffVisibility, parseArgs. Orchestration against a fake `SourceReader` and a mocked Prisma. | `apps/server/test/unit/import/*.test.ts`           |
| Integration | Real MySQL: migration 21, `ensureCoreGroups`, writers, the full fixture import, re-run, dry-run, mail guard.                                                                                                                                    | `apps/server/test/integration/import*.test-int.ts` |
| Static      | The "no mail, no repositories" import guard.                                                                                                                                                                                                    | the unit folder                                    |
| E2E         | None. The importer has no UI. A smoke run of the existing e2e is part of the gate.                                                                                                                                                              | n/a                                                |

**Fixture strategy**

- Files are `apps/server/test/fixtures/bugzilla5/schema.sql` (hand-written DDL of the subset in section 2, with a header naming the Bugzilla version it mirrors) and `data.sql` (about 30 hand-written rows).
- A helper `loadBugzillaFixture()` creates scratch DB `bz5_source` on the existing mysql-memory-server, using `mysql2` with `multipleStatements`. It follows the `migration20_scratch` precedent in `migration20-parity-fields.test-int.ts` and drops the DB afterwards. The importer reads it through the real `MysqlSourceReader`.
- The source data covers:
  - Users that differ only by email case, and a disabled user.
  - `insidergroup` and `editbugs` members, nested groups, and a product with `othercontrol=Mandatory`.
  - A bug with a `NEW` status and one with `RESOLVED/LATER`.
  - A private comment, an obsolete attachment with a binary blob containing NUL bytes, and flags on a bug and on an attachment.
  - CCs, a dependency, a duplicate, and keywords.
  - A saved query that converts and one that doesn't.
  - Activity rows for several fields, a `cf_foo` column, a bug with an orphan dependency, and a `latin1` string (`'caf\xe9'`).
- A **drift test** checks that every column named in `SOURCE_COLUMNS` (exported from the reader) exists in the fixture DDL, via `information_schema`.
- **Golden file:** `expected.json` is a normalized dump of the target tables, with timestamps frozen from source values and no auto-generated ids except preserved ones. Updating it needs `UPDATE_GOLDEN=1`, and a reviewer reads the diff.

**End-state assertions**

- Row counts per entity match the source (bugs, comments, attachments, flags, CCs, activity, and so on). Skipped and orphan rows are listed.
- Spot checks:
  - Bug 3: summary, `assigneeEmail`, `whiteboard`, `targetMilestoneId`, `deadline`, `everconfirmed`, keywords, mapped status and resolution.
  - The private comment is `isPrivate`.
  - Attachment bytes equal the fixture bytes exactly, including the NUL.
  - A `latin1` string decodes correctly.
- Ids: preserved ids are equal, and `AUTO_INCREMENT` is greater than the max id (a new bug gets a larger id).
- The three core groups exist, and an insider can see the private comment through `commentRepository`.
- Mail: the transport mock is called 0 times.
- A second run gives `written = 0`, with every entity `skipped`.
- A dry-run on an empty target writes 0 rows (before and after counts of every table).

**Run:** `pnpm test`, `pnpm test:integration`, `pnpm e2e` (smoke).

## 4. Task list (Test → Implement)

### Wave 1 — Schema and prerequisites

1. Test (integration): migration 21 creates `ImportMap`, rejects a duplicate `(entity, sourceId)`, and applies cleanly on a populated DB → Implement: `migrations/20260101000021_import_map/migration.sql` and the `ImportMap` model.
2. Test (unit, then integration): `ensureCoreGroups()` creates `insider`, `editbugs` and `admin`, and a second call creates no duplicates → Implement: `db/groups.ts`. `runSeed` calls it.
3. Test (integration): after `runSeed`, `getInsiderGroupId()` isn't null and an insider can see a private comment → Implement: wire task 2 into `seed.ts` and the unit-test setup.
4. Test (unit): `parseArgs` — `--source` is required, flag defaults, and `--source-charset` values are validated → Implement: `import/options.ts`.
5. Test (unit): the report builder counts per entity and warning code → Implement: `import/report.ts`.
6. Test (unit, static): no file under `src/import/` imports `notifications/`, `bugRepository` or shared workflow validators → Implement: the structure of `src/import/`, and an import-guard test.
7. Test (integration): the fixture loader creates and drops `bz5_source`, and the drift test checks reader columns → Implement: `schema.sql`, the `data.sql` skeleton, `test/helpers/bugzillaFixture.ts`, `SOURCE_COLUMNS`.
8. Test (unit): `ImportMap` helper — `lookup`, `record`, and `loadAll(entity)` (a map in memory) → Implement: `import/importMap.ts`.
9. Test (integration): the `MysqlSourceReader` pages a table by key, runs read-only (a write attempt fails), and supports the consistent snapshot → Implement: `import/source/mysqlReader.ts`; move `mysql2` to dependencies.

### Wave 2 — Pure transforms and writers

10. Test: `foldEmail` trims and lowercases, and is idempotent → Implement: `transform/email.ts`.
11. Test: `decodeText` handles utf8mb4, latin1 and the utf8-bytes-in-latin1 case, and strips NUL → Implement: `transform/charset.ts`.
12. Test: `mapStatus` (`NEW`, `ASSIGNED`, `REOPENED`, `CLOSED`, identity) and `mapResolution` (`LATER`, `REMIND`→`WONTFIX` with a warning; known values unchanged) → Implement: `transform/workflow.ts`.
13. Test: `mapUser` — `isActive` from `disabledtext`, unusable hash, folded email; merging case-folded duplicates keeps one → Implement: `transform/user.ts`.
14. Test: `flattenGroups` (transitive `group_group_map`, cycle-safe), `mapGroupName` (`--insider-group` rename) and `mapControlValue` → Implement: `transform/groups.ts`.
15. Test: `mapGroupControl` (booleans, the `Open` mapping, `canedit` warning) and `diffVisibility` (`STRICTER_CONTROL`) → Implement: `transform/permissions.ts`.
16. Test: `mapBug` — all M1 fields, `rep_platform`→`hardware`, milestone by (product, name), unknown version warning, `cf_*` listing → Implement: `transform/bug.ts`.
17. Test: `mapComment` (first comment is the description, `isprivate`, `bug_when` timestamps), `mapAttachment` (flags, obsolete, folded author) → Implement: `transform/comment.ts`, `transform/attachment.ts`.
18. Test: `mapFlagType` (`target_type` to booleans) and `mapFlag` (status char, requestee) → Implement: `transform/flag.ts`.
19. Test: `mapActivity` — field-name table, email fields folded, empty→null, `attachId`, `UNKNOWN_ACTIVITY_FIELD` → Implement: `transform/activity.ts`. Field names come from one constant, checked by a test against the strings M1 writes.
20. Test: `convertSavedSearch` — a simple query becomes a chart; a complex one returns `unconverted` with the raw query → Implement: `transform/savedSearch.ts`.
21. Test (integration): `writeTaxonomy` — idempotent upsert of classification, product, component, version, milestone and keyword by natural key, with `ImportMap` rows → Implement: `writers/taxonomy.ts`.
22. Test (integration): `writeUsersAndGroups` — memberships, the `insider`, `editbugs` and `admin` mapping, and a user that already exists in the target is reused and mapped → Implement: `writers/users.ts`.
23. Test (integration): `writeBugBatch` — bugs with preserved ids and their comments, CCs, keywords and activity in one transaction; a forced failure rolls back the whole batch including `ImportMap` rows; mapped bugs are skipped → Implement: `writers/bugs.ts`.
24. Test (integration): `writeAttachment` — exact bytes, preserved id, fetched singly; a failure leaves no partial row → Implement: `writers/attachments.ts`.
25. Test (integration): `writeFlags` and `writeRelations` (dependencies, duplicates, `duplicateOfId`). An orphan row gives `ORPHAN_ROW` and is skipped → Implement: `writers/flags.ts`, `writers/relations.ts`.
26. Test (integration): `writeSavedSearches` — converted rows are saved; unconverted ones appear only in the report → Implement: `writers/savedSearches.ts`.
27. Test (integration): `bumpAutoIncrement` — a new bug, comment and attachment get an id above the imported maximum → Implement: `writers/autoIncrement.ts`.

### Wave 3 — Orchestration, dry-run, reporting, docs

28. Test (unit, fake source and mocked Prisma): `runImport` calls the stages in the documented order and aborts on a stage error with the report so far → Implement: `import/run.ts`.
29. Test (unit and integration): preflight — id collision, unmapped `bug_group_map` without the flag, missing source table, charset mismatch warning, and `max_allowed_packet` → Implement: `import/preflight.ts`.
30. Test (integration): **dry-run** against the fixture writes 0 rows (before and after table counts) and the report lists the "would create" counts → Implement: the dry-run branch in `run.ts`.
31. Test (integration, golden): a full import of the fixture matches `expected.json` and every assertion in section 3 → Implement: the wiring in `run.ts`, and `expected.json` generated once and reviewed.
32. Test (integration): a second run writes 0 and skips everything, and a run interrupted by a failure injected in batch 2 then completes on re-run, with no duplicates → Implement: skip-by-`ImportMap` and the batch boundaries.
33. Test (integration): mail guard — the transport mock is called 0 times; permissions — an insider sees the private comment and a non-member doesn't → Implement: no code expected; fix any leak found.
34. Test (integration): `cf_*` warnings are present in the report and no `cf_*` data is imported → Implement: reporting in `transform/bug.ts` and `report.ts`.
35. Test (unit): the CLI wrapper maps outcomes to the exit codes (0, 1, 2), prints the report table, and writes `--report` JSON → Implement: `import/cli.ts` and the `package.json` script.
36. Test (doc check): the README has an "Importing from Bugzilla" section listing every flag, the `cf_*` and `bug_group_map` warnings, the dump-restore procedure, and the activation caveat → Implement: README section and `fixtures/bugzilla5/README.md` (how to regenerate and extend the fixture).

## 5. Risks, mitigations, decisions

1. **Per-bug groups (`bug_group_map`) have no Typezilla model.** Restricted bugs would become visible. Mitigation: the preflight fails unless `--allow-unmapped-bug-groups` is set. A warning per bug is listed in the report. _Open question for the owner:_ is a per-bug group model needed before the real import?
2. **Group-control mismatch.** `canSeeProduct` is a documented simplification. The report lists every stricter rule and nothing is enforced.
3. **Memory on big attachments.** Single-row fetch, a size warning, and the `max_allowed_packet` check. True streaming isn't possible with `Bytes` in Prisma.
4. **Charset corruption.** The explicit `--source-charset` flag, a preflight check, and a fixture row that proves decoding.
5. **Partial runs.** Per-batch transactions, `ImportMap` written in the same transaction, idempotent re-run. There is no cross-batch atomicity, by design.
6. **Source drift across Bugzilla versions (4.x vs 5.0 vs 5.2).** The preflight checks tables and columns. The README states that the supported versions are 5.0 and 5.2. _Verify_ column differences (for example `longdescs.type`, `attach_data`).
7. **Activity names diverging from M1's strings.** One shared constant plus a test (task 19).
8. **Unknown statuses and resolutions** are lossy. The original value stays in the imported activity, and the report counts them.
9. **Large sources.** Batch size is configurable. Index-ordered paging avoids `OFFSET`.
10. **Imported users can't log in until they reset or activate.** Documented (assumption 4).

**Decided here:** dump or live source (a read-only connection, either one); the LDAP seam (out); resumability (idempotent re-run only); workflow bypass (direct writers, not a relaxed workflow); the bulk path (importer-only writers, with no `skipNotifications` flag on the repositories).

## 6. Milestone gate

- `pnpm test` and `pnpm test:integration` are fully green. `pnpm e2e` is green as a smoke check.
- The fixture import, re-run, dry-run and mail-guard tests run in CI.
- The README documents usage and caveats.
- Report exact counts, compared with the baseline of 402 unit / 646 integration / 17 e2e at M1.

## 7. M2 outcome notes (recorded at the gate)

- **Final counts:** 677 unit / 850 integration / 17 e2e.
- **Status mapping:** `REOPENED` and `CLOSED` are identity-mapped (they exist in `BugStatus`), not remapped as §2 sketched. Only `NEW`→`CONFIRMED` and `ASSIGNED`→`IN_PROGRESS` are remapped. This is more faithful than the brief's assumption.
- **User references** in `bugs`/`longdescs`/`attachments`/`flags` are `profiles.userid` values, resolved through email lookups (the brief treated them as emails).
- **Saved searches:** no buglist-parameter translator existed; `convertSavedSearch` builds `BooleanChart` directly for a supported parameter subset. Everything else is `SAVED_SEARCH_UNCONVERTED`.
- **Dropped fields, documented in the README:** attachment descriptions (no target column), user realnames (no target column), attachment `isprivate` (private attachments import as public, with a `PRIVATE_ATTACHMENT_DROPPED` warning per row).
- **`diffVisibility` premise corrected:** `canSeeProduct` already blocks non-members on Mandatory controls; the real gap is per-bug groups (Risk 1), so `STRICTER_CONTROL` flags every Mandatory control row as a visibility-difference report, enforcing nothing.
- **Charset modes are wired end-to-end:** the reader opens a BINARY connection for `latin1`/`latin1-utf8-bytes` and decodes every text value via `decodeText` (NUL-stripping applies in all modes; blobs are never decoded).
- **Known scaling limitation:** `runImport` loads child tables (comments/CCs/keywords/activity) into memory; `--batch-size` bounds bug batches, not child-row memory. Documented in the README; paged child reads are post-M2 work if a large source demands it.
