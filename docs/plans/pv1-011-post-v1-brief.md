# Typezilla Post-v1 — Implementation Plan

**Status:** Approved
**Size:** Large (five milestones; only M1 is fully decomposed)

## Goal

Close the Bugzilla 5 parity gaps left by v1, then add a Bugzilla 5 data importer and the highest-value deferred features, one green milestone at a time.

## Assumptions

1. v1 is complete and green (342 unit / 507 integration / 11 e2e). That is the baseline for every milestone.
2. Typezilla stays a self-hosted, single-tenant monolith. Identity stays email-keyed.
3. The importer targets Bugzilla 5.x MySQL/MariaDB dumps read through a read-only connection. It does not target the Bugzilla XML or REST format.
4. **Dropped (not planned):**
   - Impersonation: low value for single-tenant self-hosting, and admins can already act through the API.
   - XML import/export: the importer plus REST and CSV cover its use cases.
   - Localization: English only.
   - LDAP/RADIUS: revisit only on explicit demand. It would be a pluggable auth provider, not a milestone.
5. **Bundled:**
   - Charts, CSV and whining become one reports milestone, M4, built on `SavedSearch`.
   - Voting is a small optional M5.

## Scope

**In:** M1 parity fields, M2 Bugzilla 5 importer, M3 custom fields, M4 reports and whining, M5 voting (optional).
**Out:** everything in Assumption 4, and any Bugzilla UI or extension compatibility.

## Milestone order and rationale

1. **M1 — Parity fields and audit completeness.**
   - It is valuable on its own.
   - It is the importer's hard prerequisite. Without it, `assigned_to`, `qa_contact`, `alias`, `keywords`, `status_whiteboard`, `target_milestone`, `deadline` and `everconfirmed` have nowhere to land, and history for CCs, attachments, dependencies and flags can't be represented.
2. **M2 — Importer.** It consumes M1's schema. Bulk path, group seeding and workflow relaxation are inside M2, because only the importer needs them.
3. **M3 — Custom fields.** Real Bugzilla installs almost always have `cf_*` columns. M2 imports them as a labelled comment or a warning report. M3 then adds proper storage, and a small M3 follow-up task extends the importer.
   - It comes after M1 so it reuses M1's "add a field" pattern (schema, Zod, activity, search) and generalises it.
   - Doing it before M1 would generalise a pattern that isn't stable yet.
4. **M4 — Reports and whining.** It builds on `SavedSearch`/`runSavedSearch` and the unused `shared/search/csv.ts`. It is independent of M2 and M3, so it can swap with M3 if reporting is more urgent than migration fidelity.
5. **M5 — Voting.** It is small, needs a per-product vote policy, and has the least demand.

Every milestone ends with the full unit and integration suites green. It also ends with e2e green if the UI is touched, and every schema change lands as a hand-written SQL migration.

## Design conventions (all milestones)

- Hand-written SQL migrations in `apps/server/prisma/migrations`, applied with `prisma migrate deploy`. Never `db push`.
- Zod schemas live in `packages/shared`. Routes validate with them and return the `{error, code, message}` envelope.
- Permission checks live in repositories, not routes.
- Per-user toggles use the `EmailPreference` table pattern, extending `NOTIFICATION_EVENTS` only when a new change-triggered mail exists.
- Unit tests mock Prisma. Integration tests use mysql-memory-server, `migrate deploy` and `truncateAll` per test.

## Test strategy

| Level            | Pattern                                                                                                                                                        |
| ---------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Unit (Vitest)    | Pure Zod/search/workflow code in `shared`. Repository logic with mocked Prisma.                                                                                |
| Integration      | Real MySQL. Each migration is tested against a pre-populated database, with rows inserted at the prior migration level. Route tests assert the error envelope. |
| E2E (Playwright) | Only for UI-touching milestones: one journey per milestone.                                                                                                    |
| Gate             | `pnpm test && pnpm test:integration` every milestone, plus `pnpm e2e` for UI milestones. Report exact counts.                                                  |

## Milestones and tasks

### M1 — Bugzilla parity fields and audit completeness (fully decomposed)

**Goal:** Add the missing per-bug fields and make `BugActivity` record every change Bugzilla records. M1 must stand alone and unblock M2.

**Scope in:**

- `assigneeEmail`, `qaContactEmail`, `alias` (unique), `whiteboard`, `targetMilestoneId`, `deadline`, `everconfirmed`.
- Keywords: a `Keyword` table, a `BugKeyword` join, admin CRUD, and setting keywords on a bug.
- Activity rows for CCs, dependencies, attachments, flags, and all the new fields.
- `BugActivity.attachId`.
- Search columns and chart fields for the new fields.
- REST, OpenAPI and web UI.

**Scope out:** votes, custom fields, comment-edit history, and `bugs_activity` fidelity beyond field name, old/new, actor and `attachId`.

**Key decisions:**

- Assignee is a nullable per-bug `assigneeEmail`. It is copied from `Component.defaultAssignee` at create time and is not re-derived afterwards. Existing rows are backfilled from their component's default.
- `everconfirmed` is backfilled: false if the status is `UNCONFIRMED`, otherwise true. It becomes true on the first move out of `UNCONFIRMED` and never goes back to false.
- Aliases are case-insensitively unique and 1–40 characters, with no spaces or commas, and not purely numeric. A bug is addressable as `/bug/:idOrAlias`.
- Keywords are an admin-managed vocabulary. An unknown keyword is a 400. Activity records one `keywords` row with the sorted, comma-joined list.
- Activity is written through one `recordActivity(tx, …)` helper used by all mutation paths, replacing the `UPDATABLE_FIELDS`-only logic.
- The "add a bug field" touch-points (schema, `UPDATABLE_FIELDS`, `updateBugBody`, `bugSchema`/`bugRowSchema`, `SCALAR_COLUMNS`/`COLUMNS`, `CHART_FIELDS`) are listed in a code comment, so M3 can generalise them.

**Tasks** (each is Test → Implement, red then green):

1. **Migration.**
   - Test: an integration test applies migration 20 over a DB seeded at migration 19 with bugs. New columns are null or defaulted, `everconfirmed` is backfilled, and `assigneeEmail` is backfilled from the component default.
   - Implement: hand-written SQL for the columns, `alias` unique index, `Keyword`, `BugKeyword` and `BugActivity.attachId`, plus the `schema.prisma` update and a Prisma regenerate.
2. **Shared schemas.**
   - Test (unit): the alias rules, whiteboard max length (≤255), a `keywords` string array, an ISO date for `deadline`, and email validity for assignee and QA contact.
   - Implement: extend the shared bug create/update Zod schemas.
3. **Create defaults.**
   - Test (unit with mocked Prisma, then integration): `createBug` with no assignee uses the component default. An explicit assignee, QA contact or alias is persisted. A duplicate alias returns 409 with the envelope. An `UNCONFIRMED` start gives `everconfirmed=false`.
   - Implement: `createBug` in `bugRepository.ts`.
4. **everconfirmed transition.**
   - Test: moving from `UNCONFIRMED` to `CONFIRMED` sets `everconfirmed=true` and writes an activity row. Reopening doesn't reset it. Confirming without `canconfirm` is a 403.
   - Implement: `updateBug` transition hook.
5. **Updatable fields and activity.**
   - Test: updating assignee, QA contact, alias, whiteboard, `targetMilestoneId` or deadline writes one activity row with old and new values, and null↔value is handled. A user without `editbugs` gets 403.
   - Implement: extend `UPDATABLE_FIELDS` and call `recordActivity`.
6. **Milestone validation.**
   - Test: a `targetMilestoneId` from another product returns 400. A product change with a stale milestone is rejected or cleared (open question 1).
   - Implement: validation in `updateBug` and `createBug`.
7. **Keywords.**
   - Test: admin CRUD of keywords (non-admin gets 403, deleting an in-use keyword returns 409). Setting keywords on a bug creates join rows and a single activity row, and an unknown keyword returns 400.
   - Implement: `keywordRepository.ts`, routes and bug keyword handling.
8. **Activity completeness.**
   - Test (one per event, in `bugRepository.ts` or the owning repository):
     - Adding or removing a CC writes a `cc` row.
     - Adding or removing a dependency writes `blocks` and `dependson` rows on both bugs.
     - Creating or updating an attachment writes a row with `attachId`.
     - Setting a flag writes a `flagtypes.name` row.
     - Comments write none.
   - Implement: call `recordActivity` from each mutation path. The CC, dependency, attachment and flag repositories are unverified, so check them first.
9. **Search.**
   - Test (unit in `shared`, then integration): the chart fields `assigned_to`, `qa_contact`, `alias`, `whiteboard`, `target_milestone`, `keywords`, `everconfirmed` and `deadline` compile to the right SQL. Keyword matching works with `anyexact`/`nowords`. List columns are selectable and sortable.
   - Implement: `CHART_FIELDS`, `SCALAR_COLUMNS`/`COLUMNS`.
10. **REST and OpenAPI.**
    - Test: `GET /bug/:idOrAlias` resolves by alias (404 envelope on a miss). Responses include the new fields. The OpenAPI document lists them. `PUT` accepts the new fields.
    - Implement: `routes/rest.ts` (`updateBugBody`) and `routes/schemas.ts` (`bugSchema`/`bugRowSchema`).
11. **Notifications.**
    - Test: assignee and QA contact receive bugmail. A change to a new field emits `FIELD_CHANGE`. `EmailPreference` opt-outs are respected. A reassignment mails the old assignee, if the existing mail rules support it.
    - Implement: `sendBugMail` recipient resolution. This is unverified, so check it first.
12. **Web UI and e2e.**
    - Test (e2e): file a bug with an alias and keywords, reassign it, set a milestone, then see the history entries for all of these, including a CC add.
    - Implement: the `apps/web` bug form, view, edit, history and list-column picker, plus a keyword admin page.
13. **Gate:** the full unit, integration and e2e suites are green, with counts reported.

**Risks:**

- The `everconfirmed` and assignee backfills must be correct on large tables. The migration must be idempotent on re-run, and tested with realistic row counts.
- Making `recordActivity` the single path can regress existing activity tests. Keep the existing assertions unchanged.
- An alias lookup that overlaps numeric ids is ambiguous. The numeric-alias rule prevents it.

#### M1 outcome notes

- `everconfirmed`: the migration backfills true for any non-`UNCONFIRMED` status. At runtime it latches true only on a transition to `CONFIRMED`; resolving directly from `UNCONFIRMED` does not confirm. This replaces the plan's "first move out of `UNCONFIRMED`" wording.
- Attachment updates (obsolete toggles) write activity: field `attachment.isobsolete`, values `0`/`1`, with `attachId`, in the same transaction as the toggle (task 8).
- The old assignee is not mailed on reassignment, because recipient resolution uses post-update state. Deferred, with the M2 importer's notification needs in mind.
- Migration idempotence: the migration is not re-run-safe by design. `prisma migrate deploy` never re-applies an applied migration, so there are no `IF NOT EXISTS` guards.
- Product moves can't arise: `updateBug` doesn't accept `productId` changes, so open question 1 is moot.

### M2 — Bugzilla 5 importer (coarse; expand at entry)

**Goal:** A repeatable CLI that imports a Bugzilla 5 database into Typezilla, preserving ids, history and permissions.

**Scope in:**

- Users, groups, products, components, versions, milestones, bugs with M1 fields, comments (including private), attachments, flags, CCs, dependencies, duplicates, keywords, saved searches and activity.
- A dry-run mode, a mapping report, and idempotent re-runs.

**Scope out:** `cf_*` fields (reported as warnings until M3), votes, whines and series data.

**Key decisions:**

- **Prerequisite tasks first:**
  1. A bulk write path with `skipNotifications` and no per-row mail.
  2. Seeding of the `insider`, `editbugs` and `admin` groups (`runSeed` doesn't create them).
  3. An `ImportMap(entity, sourceId, targetId)` table.
- Ids are preserved where possible, and `AUTO_INCREMENT` is bumped after import.
- Edge statuses and resolutions (`LATER`, `REMIND`, and so on) are imported as data and bypass `validateTransition`/`validateResolution`. Either they are added to the workflow data, or import inserts rows directly. Decide at entry.
- Activity rows are inserted directly, with `attach_id` mapped to `attachId`.
- Users are merged by case-folded email.
- `group_control_map` is mapped onto the simplified model, and any stricter-than-Typezilla rule is reported.

**Test strategy:** golden-file fixtures (a small Bugzilla schema dump) loaded into a second mysql-memory-server schema, then compared against the expected Typezilla state. The final check is row counts per entity.

**Risks:** attachment size and memory use (stream the blobs), charset (latin1 vs utf8mb4), orphaned rows in source data, and a partial run that leaves the target half-filled (wrap each entity batch in a transaction and record progress).

### M3 — Custom fields (coarse)

**Goal:** Admin-defined per-bug fields of type text, select, multi-select, date and boolean.

**Key decisions:**

- Store in `CustomField` (definition) plus `BugCustomValue` rows. Avoid DDL at runtime.
- Reuse M1's `recordActivity`, Zod and chart-field patterns by generating them from the field definitions.
- A field can be product-scoped.
- The importer is extended to map `cf_*` fields.

**Risks:** search performance on the EAV layout (add composite indexes and measure) and Zod schema generation at runtime.

### M4 — Reports and whining (coarse)

**Goal:** CSV export of any bug list, tabular and chart reports over `SavedSearch`, and scheduled "whine" emails.

**Key decisions:**

- Wire the existing `shared/search/csv.ts` to a route.
- Reports are grouped counts rendered on the server.
- Whining is a `WhineSchedule` model (saved search, cadence, recipients) run by an in-process scheduler with a lock row (single instance, so no queue).
- Whine mail uses the email-preference table pattern. Recipients can opt out.

**Risks:** CSV injection (escape leading `=`, `+`, `-` and `@`), report cost on large result sets (cap rows), and duplicate runs after a restart (the lock row and `lastRunAt`).

### M5 — Voting (coarse, optional)

**Goal:** Users vote for bugs within a per-product vote budget.

**Key decisions:** a `BugVote(bugId, email, count)` table, `Product.votesPerUser` and `votesToConfirm`, and auto-confirmation using the M1 `everconfirmed` logic. It writes activity and is a search and sort column.

**Risks:** concurrent votes exceeding the budget (check inside a transaction), and cleanup on a bug's move or resolution.

## Open questions

1. When a bug's product changes, should the target milestone be cleared or the change rejected? **Decision: clear it** (matches Bugzilla behaviour of resetting per-product fields on move).
2. Should M3 come before M2 if the source Bugzilla relies heavily on `cf_*` fields? Deferred to M2 entry.
3. Does the importer need to run against a live source, or only against dumps? Deferred to M2 entry.
4. Is LDAP genuinely not needed, or should an auth-provider seam be added in M2? Deferred.
5. Should M5 ship at all? Deferred.

## Next step

Implement M1 task by task (tester red → builder green), wave by wave: schema foundation (tasks 1–2), repository logic (tasks 3–8), API surface (tasks 9–11), web UI (task 12). Revisit this plan at M2 entry, when a `planner` agent decomposes M2.
