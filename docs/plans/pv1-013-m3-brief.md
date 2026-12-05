# M3 — Custom fields: implementation brief

**Status:** Approved. **Size:** Large (about 30 tasks, 3 waves). **Baseline:** v1 + M1 + M2 green (677 unit / 850 integration / 17 e2e).

## 1. Goal, assumptions, scope

**Goal:** Add admin-defined per-bug custom fields (text, select, multi-select, date, boolean). Storage is EAV with no runtime DDL. Fields are validated against their definitions, written with `recordActivity`, searchable as `cf_<name>`, and shown in the UI. The M2 importer maps `cf_*` columns to them.

**Assumptions**

1. Custom fields are bug-only. Bugzilla's `cf_*` columns live on `bugs` in practice. Attachment and user fields are out.
2. The M1 checklist in `bugRepository.ts` (schema, `UPDATABLE_FIELDS`, `updateBugBody`, `bugSchema`/`bugRowSchema`, `SCALAR_COLUMNS`/`COLUMNS`, `CHART_FIELDS`) is the pattern. Custom fields can't use the static lists, so M3 adds a definition-driven path beside them.
3. Definitions change rarely, so they can be cached in-process.

**In scope**

- `CustomField`, `CustomFieldOption`, `CustomFieldProduct` and `BugCustomValue` tables.
- Admin CRUD with deactivate, and option management.
- A `customFields` record on bug create, update and GET.
- Activity rows, search (chart and list columns), the web UI and the importer extension.

**Out of scope**

- Attachment and user fields.
- Visibility rules such as "shown only when status is X".
- Per-field permissions.
- Field renames and type changes after creation.
- Numeric types.
- Reordering UI (`sortkey` is editable but there's no drag and drop).

**Decisions**

- Each field has `description` (help text) and `sortkey`.
- Fields are not in the default buglist columns. They're opt-in through the column picker and `columns=cf_x`.
- `cf_` is part of the stored name, matching Bugzilla. Chart and column names equal the stored name.

## 2. Design

### Data model (migration `20260101000022_custom_fields`)

```
CustomField(id, name VARCHAR(64) UNIQUE   -- 'cf_' + [a-z0-9_]{1,60}
            label VARCHAR(100), description VARCHAR(255) NULL,
            type ENUM('TEXT','SELECT','MULTI_SELECT','DATE','BOOLEAN'),
            sortkey INT DEFAULT 0, isRequired BOOL DEFAULT false,
            isActive BOOL DEFAULT true, createdAt)
CustomFieldOption(id, fieldId FK, value VARCHAR(100), sortkey, isActive; UNIQUE(fieldId,value))
CustomFieldProduct(fieldId FK, productId FK, PK(fieldId,productId))   -- no rows = global
BugCustomValue(id, bugId FK cascade, fieldId FK, value VARCHAR(255) NULL, valueText TEXT NULL,
               valueDate DATE NULL, optionId INT NULL FK,
               INDEX(fieldId, value), INDEX(fieldId, valueDate), INDEX(fieldId, optionId), INDEX(bugId, fieldId))
```

- **Product scoping:** a join table, not a nullable FK. Scoping to several products is common, and "no rows = global" needs no sentinel. The FK cost is one extra query, which the cached definitions absorb.
- **Value representation (decision):** typed columns on a single row per (bug, field, value), not a single varchar and not JSON.
  - TEXT uses `valueText`, which is not indexed. Search is `contains`/`equals`.
  - SELECT and MULTI_SELECT use `optionId`. A multi-select is one row per chosen option, so `UNIQUE(bugId, fieldId, optionId)` applies. Option rows are never deleted, only deactivated, so history stays readable.
  - BOOLEAN uses `value` `'1'`/`'0'`.
  - DATE uses `valueDate`.
  - Single-valued types have `UNIQUE(bugId, fieldId)` enforced in the repository, because MySQL can't make that index partial.
  - JSON is rejected, because MySQL can't index it usefully and chart compilation would need generated columns.
  - A single varchar is rejected, because it loses date ordering and option integrity.
  - Native columns per cf_ would be Bugzilla's approach, but they need runtime DDL.
- **Semantics:** no row means never set or cleared, and search `isEmpty` matches it. Setting `null` or `''` deletes the row. `false` is stored (`'0'`), so "never set" and "false" differ. The API returns `null` for unset (`[]` for multi-select, `false` is never inferred).
- **Deactivation:** `isActive=false` hides the field from forms and from writes, and keeps stored values, which still show in views, search and history. Delete is allowed only when the field has no values (otherwise 409), as in `removeKeyword`. Options are deactivated, never deleted once used.
- **Required:** `isRequired` is enforced on create only (for applicable, active fields), and on update only when the patch explicitly clears it. Existing bugs are **not** backfilled. A required field that is empty on an old bug is allowed until someone edits that field. The UI marks it as missing but doesn't block unrelated edits.

### Write path

- A new `customFieldRepository.ts` has:
  - admin CRUD
  - `loadDefinitions()`, cached with `invalidate()` on any admin write
  - `setBugCustomValues(tx, bugId, productId, input, {requireAll})`, which returns `{name, before, after}[]`
- `createBug` calls it inside the existing transaction after `bug.create`, next to `setBugKeywords`. `updateBug` calls it next to the keywords block and writes one `recordActivity(tx, id, actor, name, before, after)` per changed field.
  - Single-valued fields: the old and new values are strings. A date uses `YYYY-MM-DD`.
  - A select stores the option value, not its id.
  - A multi-select is the sorted, comma-joined list, as for keywords.
  - Activity names equal the `cf_` name, so the importer's passthrough of unknown field names lines up with M2's activity mapping.
- A field not applicable to the bug's product, an inactive field, or an unknown name returns 400 (`ValidationError`). Clearing a stored value on an inactive field is allowed.
- Edits go through the existing `canEditBug` check. There is no per-field permission.
- Activity changes feed `sendBugMail` through the existing `FIELD_CHANGE` path with no further change.

### Runtime Zod

- `buildCustomFieldsSchema(defs, {productId, mode:'create'|'update'})` in `packages/shared/src/schemas/customFields.ts` is a pure function that returns a `z.object({...}).strict()`. It uses the definitions as plain data (`FieldDef[]`), so it is unit-testable without a database.
  - TEXT: `z.string().max(…)`, nullable.
  - SELECT: `z.enum` of the active option values, nullable.
  - MULTI_SELECT: an array of the same enum.
  - DATE: an ISO date string.
  - BOOLEAN: `z.boolean()`.
  - Create mode requires the required fields. Update mode makes everything optional, with `null` meaning clear.
- `.strict()` makes an unknown name a 400. The schema is built per request from the cached definitions (cheap: about tens of fields). The cache is cleared on admin writes. A static `customFields: z.record(z.string(), z.unknown()).optional()` in `createBugSchema` and `updateBugBody` is the first gate. The repository then runs the dynamic schema.
- The repository maps a Zod failure to a `ValidationError` with the field name, giving the usual envelope.

### REST

- `GET /rest/bug/:id` and the list return `customFields: {cf_x: value}`, containing every applicable field with a value or `null`, including inactive fields that have values. `POST`/`PUT /rest/bug` accept `customFields`.
- Admin routes (the `/rest/keyword` pattern, HIDDEN from OpenAPI like the other admin routes):
  - `GET /rest/field/custom` (`?includeInactive=1`), including options and `productIds`.
  - `POST /rest/field/custom` with `{name, label, description, type, sortkey, isRequired, productIds, options}`.
  - `PUT /rest/field/custom/:id`. It can change `label`, `description`, `sortkey`, `isRequired`, `isActive` and `productIds`. Name and type are immutable.
  - `POST /rest/field/custom/:id/option`, `PUT .../option/:optionId` (`value` rename disallowed, `isActive` and `sortkey` allowed), and `DELETE` for the field and for an option (409 when in use).
  - Admin only (403 otherwise).
  - A bug-facing `GET /rest/field/custom/applicable?productId=` returns active definitions for the form.
- Update `bugSchema`/`bugRowSchema` in `routes/schemas.ts` so responses declare `customFields`.

### Search

- `CHART_FIELDS` is a static enum, so `cf_*` can't be added to it. Change the chart condition schema to `z.union([z.enum(CHART_FIELDS), z.string().regex(/^cf_[a-z0-9_]{1,60}$/)])`.
- `compileChart(chart, {customFields?: Record<string, FieldDef>})` takes definitions as an optional second argument, kept pure and database-free. Unknown `cf_` names throw a `ValidationError` in the repository before compile.
- `wrap` for `cf_*` emits `{ customValues: { some: { fieldId, ...leaf } } }`, where the leaf is:
  - TEXT: `valueText` with `contains`/`equals`/`startsWith`
  - SELECT/MULTI_SELECT: `option: { value }`, so `equals` means "has this option"
  - BOOLEAN: `value: '1'|'0'`
  - DATE: `valueDate` with `equals` and, with new operators, `lessThan`/`greaterThan`
  - `isEmpty` is `{ customValues: { none: { fieldId } } }`
  - `isNotEmpty` is `some` with `fieldId` only`
- `OPERATORS` gains `lessThan` and `greaterThan` (date and `deadline`). The existing operators are unchanged, and their tests stay unmodified.
- List columns: `listBugs` accepts `cf_*` in `columns` after validating against the definitions. It adds `customValues: { select: …}` and flattens to the same value shapes as GET.
- **Indexes** (see Risks) cover the `some` subqueries.

### Web UI

- `apps/web/src/app/admin/custom-fields/page.tsx`, mirroring `admin/keywords/page.tsx`, plus a nav link in `layout.tsx`:
  - a list that shows inactive fields in a muted style
  - a create form (type picker, product multi-select, required checkbox)
  - an options editor shown for select types
  - deactivate and activate toggles
- `BugForm.tsx` (new bug) and the edit form fetch `applicable?productId=` and render one control per type: input, select, multi-select, date input, checkbox (tri-state is not needed: unchecked on create is "not set"). The product select re-fetches the fields.
- `bugs/[id]/page.tsx` shows the set values after Keywords, and the history table shows the `cf_` rows through the existing activity rendering.

### Importer extension

- `SOURCE_COLUMNS` gains `customfields: ['id','name','type','description','sortkey','mandatory','enter_bug','obsolete','custom']` and `fielddefs` gains `type`. The `cf_*` column names remain the source of truth for values (readable through the existing `/^cf_\w+$/` exception in `mysqlReader.ts`). The drift test covers `customfields`. _Verify_ the Bugzilla 5.0 versus 5.2 column set (`fielddefs` holds the definitions in some releases) and use whichever exists, falling back to inference.
- New `transform/customField.ts`:
  - `mapFieldType(bzType)`: Bugzilla `FIELD_TYPE_FREETEXT(1)`/`TEXTAREA(4)`/`BUG_ID(6)` → TEXT, `SINGLE_SELECT(2)` → SELECT, `MULTI_SELECT(3)` → MULTI_SELECT, `DATETIME(5)`/`DATE(10)` → DATE, `BUG_URLS(7)`, `KEYWORDS(8)`, `NUMERIC`, `EXTENSION` and others → TEXT with a `CF_TYPE_DOWNGRADED` warning.
  - `inferType(column, sampleValues)`, used only when metadata is missing: all values parse as dates → DATE, tiny int `0/1` → BOOLEAN, otherwise TEXT. There is no inferred SELECT.
  - Select options come from the Bugzilla `<name>` value tables (`cf_x` table: `id, value, sortkey`). Distinct values seen in `bugs` that aren't in the value table are added as options with a `CF_OPTION_ADDED` warning.
- New `writers/customFields.ts` auto-creates definitions (`name`, `label` = description or name, global scope, not required, active, `ImportMap` entity `customfield`) and `BugCustomValue` rows in the bug batch transaction. Values written directly as rows (bypassing the repository, like the rest of M2). The static import guard from M2 stays green.
- Replace `reportCfFields` and `CF_FIELD_IGNORED`: it is removed as a warning for columns that now import. It stays for columns that are skipped (for example an unsupported extension type with no readable values).
- A re-run skips existing `ImportMap` entries. Existing definitions are matched by name and never modified. `bugs_activity` rows for `cf_*` fields already pass through; M3 maps fields whose name matches an imported definition so the `UNKNOWN_ACTIVITY_FIELD` warning stops.
- Dry-run counts "would create" definitions and values and writes nothing.

## 3. Test strategy

| Level       | Content                                                                                                                                                                                                            | Location                                           |
| ----------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | -------------------------------------------------- |
| Unit        | `buildCustomFieldsSchema`, `compileChart` with `cf_*`, field-name regex, importer transforms, `activityValue` formats, with Prisma mocked.                                                                         | `packages/shared/test`, `apps/server/test/unit/**` |
| Integration | Migration 22 on a populated DB; definition repository; create and update paths with activity; search against real data; admin routes; importer against the Bugzilla fixture (add `cf_*` columns and value tables). | `apps/server/test/integration/*.test-int.ts`       |
| E2E         | One journey (admin defines, user files, edits, searches).                                                                                                                                                          | `apps/web` e2e                                     |

Edge cases: every type and `null` clearing; a select value that's inactive or not in the options; a field out of product scope; a required field on create versus update; a multi-select with duplicates; a deactivated field with stored values; a name collision with built-in fields (`cf_` prefix makes this impossible, tested); date boundaries.
Run: `pnpm test`, `pnpm test:integration`, `pnpm e2e`.

## 4. Tasks (Test → Implement)

### Wave A — Schema and admin CRUD

1. Test (integration): migration 22 applies over a populated DB. The four tables exist, `UNIQUE(name)` and `UNIQUE(fieldId, value)` reject duplicates, and deleting a bug cascades values → Implement: `migrations/20260101000022_custom_fields/migration.sql`, the Prisma models and a regenerate.
2. Test (unit): `customFieldNameSchema` accepts `cf_[a-z0-9_]{1,60}` and rejects uppercase, spaces, no prefix, and a name that is too long → Implement: `packages/shared/src/schemas/customFields.ts`.
3. Test (unit): `customFieldInputSchema` — type enum, options required for select types and forbidden otherwise, `label` ≤ 100 → Implement: same file.
4. Test (integration): `createCustomField` — a global field, a product-scoped field (join rows) and a select with options; a duplicate name returns 409; a bad name or an unknown product returns 400 → Implement: `repositories/customFieldRepository.ts`.
5. Test (integration): `updateCustomField` — a label, description, `sortkey`, `isRequired` and `isActive` change, and a product-scope replace; an attempted name or type change returns 400 → Implement: same.
6. Test (integration): option management — add, deactivate, reject duplicates, reject an option on a non-select field (400); deleting an in-use option or field returns 409, and an unused one is deleted → Implement: same.
7. Test (integration): `loadDefinitions()` is cached and `invalidate()` runs after every admin write (counts Prisma calls) → Implement: the cache in the repository.
8. Test (integration, routes): the admin endpoints return 403 for non-admins, 401 for anonymous, the error envelope for validation failures, and a correct list with `includeInactive` → Implement: routes in `rest.ts`, a `customFieldBody` Zod object and the `applicable` route.

### Wave B — Write/read path, activity and search

9. Test (unit): `buildCustomFieldsSchema` per type, with `.strict()` unknown-name rejection, option enum membership, required in create mode only, `null` clearing in update mode, and product scoping → Implement: the same shared module.
10. Test (integration): `createBug` with `customFields` stores typed rows, a missing required field returns 400, and an out-of-scope or inactive field returns 400. A failure rolls back the bug → Implement: `setBugCustomValues`, called in `createBug` (and `createBugSchema` gets the static record).
11. Test (integration): `updateBug` — set, change and clear for each type. One activity row per changed field with the right old and new strings (including multi-select as a sorted list and dates as `YYYY-MM-DD`). An unchanged value writes none. A 403 for a user without `editbugs` → Implement: the hook in `updateBug` (next to keywords) and `BugPatch.customFields`.
12. Test (integration): single-valued fields never get duplicate rows when updated twice and concurrent updates don't (transaction retry or a unique key) → Implement: delete-then-insert in the transaction, a `UNIQUE(bugId, fieldId, optionId)` constraint for multi, and a repository check for single.
13. Test (integration): `getBug` and `listBugs` return `customFields` and `cf_*` columns, with `null`/`[]` for unset and inactive fields that hold values still returned → Implement: `getBug`, `withCustomFields`, `COLUMNS` extension.
14. Test (unit): `compileChart` for `cf_*` per type and operator, `isEmpty`/`isNotEmpty`, and `lessThan`/`greaterThan` on dates; existing chart tests unchanged → Implement: `booleanChart.ts` (schema union, `OPERATORS`, `wrap`).
15. Test (integration): search results for each type across several bugs. An unknown `cf_` name returns 400. Visibility still filters by product → Implement: definitions passed from `listBugs` to `compileChart`.
16. Test (integration, performance): with 20k bugs × 3 fields, `cf_x equals` and `isEmpty` run under a stated budget, and `EXPLAIN` shows the composite index in use → Implement: index tuning, if needed. The budget is recorded in the test.
17. Test (integration): a notification is sent for a custom-field change (`FIELD_CHANGE`) and respects `EmailPreference` → Implement: none expected.

### Wave C — REST/OpenAPI, importer, UI, e2e

18. Test (integration): `POST`/`PUT /rest/bug` accept `customFields` and invalid input yields the envelope with the field name; `GET` returns them → Implement: `updateBugBody`, `bugSchema`/`bugRowSchema`, route wiring.
19. Test (integration): the OpenAPI document lists `customFields` on the bug schema → Implement: `routes/schemas.ts`.
20. Test (unit): `mapFieldType` for every Bugzilla type constant, `inferType` for date/boolean/text samples, and the option value-table merge with `CF_OPTION_ADDED` → Implement: `import/transform/customField.ts`.
21. Test (integration): the drift test for the new `SOURCE_COLUMNS` entries; the fixture gains `cf_text`, `cf_sel` (with value table), `cf_multi`, `cf_date`, `cf_bool` columns and data → Implement: `columns.ts`, `fixtures/bugzilla5/schema.sql` and `data.sql`.
22. Test (integration): `writeCustomFields` creates definitions and options through `ImportMap`, and bug batches write the values in the same transaction (a forced failure rolls both back) → Implement: `writers/customFields.ts`, wired into `run.ts` and `writers/bugs.ts`.
23. Test (integration, golden): the full import matches the updated `expected.json`. `CF_FIELD_IGNORED` is gone for imported columns. Activity rows for `cf_*` fields don't produce `UNKNOWN_ACTIVITY_FIELD`. A second run writes 0, and dry-run writes 0 → Implement: `run.ts`, `transform/activity.ts`, the `reportCfFields` update.
24. Test (static): the import guard still passes, and the importer doesn't call `customFieldRepository` → Implement: none (a guard check).
25. Test (web unit/component or e2e smoke): the admin custom-fields page lists, creates, edits options and deactivates → Implement: `admin/custom-fields/page.tsx` and the nav link.
26. Test (e2e): see the journey below → Implement: `BugForm.tsx`, the edit form, `bugs/[id]/page.tsx`, the column picker (including `cf_*`).
27. Test (doc check): the README documents custom fields, the importer's type mapping and inference limits, and the required-field semantics → Implement: README sections.
28. Gate: run all suites.

**E2E journey:** an admin creates a select field `cf_team` (options A and B, scoped to a product) and a required text field. A user files a bug in that product. The form shows both fields, and a bug in another product shows neither. The bug view shows the values. The user edits the select and the history shows the `cf_team` row. A search by `cf_team = B` finds the bug. The admin deactivates the field, and the form hides it while the bug view keeps the value.

## 5. Risks

1. **EAV search performance.** Each `cf_*` condition is an `EXISTS` subquery on `BugCustomValue`.
   - The indexes `(fieldId, value)`, `(fieldId, valueDate)`, `(fieldId, optionId)` and `(bugId, fieldId)` cover the equality, range and per-bug lookups.
   - `valueText` is deliberately unindexed, so TEXT `contains` scans the rows of one field only. If measured too slow, add a `FULLTEXT` index in a follow-up.
   - Task 16 sets a budget and checks `EXPLAIN`. Fewer than ~5 `cf_*` conditions per query is the supported range.
2. **Runtime Zod cost.** Building a schema per request is O(fields). Definitions are cached, and `invalidate()` runs on every admin write. This is single-instance only. Document that multi-instance deployment needs a TTL or version check (add a short TTL, such as 30 s, as a safety net).
3. **Name collisions.** The `cf_` prefix with `[a-z0-9_]` makes a collision with built-in chart fields impossible, and it matches Bugzilla's names, which the importer needs. Names are immutable once created, because they are history keys.
4. **Required fields on existing bugs.** No backfill. "Required" applies at create, and at edit only if the user touches the field. Document this.
5. **Importer type inference.** Prefer Bugzilla metadata, and infer only without it. Inference is conservative (TEXT unless every value is a date or `0/1`). An unsupported type is downgraded to TEXT with a warning. Select options are the value table plus any distinct values found.
6. **Data integrity.** Deactivation never deletes data. Option and field delete is allowed only when unused. A `UNIQUE(bugId, fieldId, optionId)` prevents duplicate multi-select rows, and the single-valued uniqueness is enforced in the repository only.
7. **Mixed static and dynamic chart schema.** Widening `field` to a union can break callers that use `ChartField` as a type. Keep `ChartField` for the built-ins and add `CustomFieldChartName`.
8. **Source Bugzilla variance** (`fielddefs` vs `customfields`, value-table naming). The preflight checks which exists and falls back to inference, with a warning.

## 6. Milestone gate

- `pnpm test`, `pnpm test:integration` and `pnpm e2e` are green, with exact counts reported against the 677 / 850 / 17 baseline.
- The performance test (task 16) passes with its budget recorded.
- The importer fixture imports custom fields with a stable golden file, an idempotent re-run and a zero-write dry-run.
- The README is updated, and the M3 outcome notes are appended to this brief.

## M3 outcome notes

Recorded after the M3 review (batch 1: importer fixes; batch 2: app/schema fixes). Deviations
from this brief, as listed by the review:

- **`bugRowSchema.customFields` is optional.** List rows carry flat `cf_*` keys (one column per
  requested `cf_` name) instead of a nested `customFields` record; only `GET /rest/bug/:id`
  returns the nested `customFields` map.
- **The `/search` page is new** (it did not exist in the brief) and there is no column picker
  anywhere in the web UI, so `cf_*` list columns are API-only (`columns=cf_x`) for now; the
  column-picker UI is deferred.
- **The admin options editor is comma-input-at-create only.** The REST admin option routes
  (add/rename-guard/deactivate/delete) work, but the web admin page only collects options as a
  comma-separated input when creating a select field; an options editor for later
  add/deactivate is deferred.
- **The e2e "another product shows neither field" step is skipped**: the e2e seed has a single
  product, so product-scoping is covered by the integration tests instead.
- **`CustomFieldChartName` is dropped as dead code** (Risk 7's extra type was never needed;
  `ChartField` plus the `cf_` regex union is sufficient).
- **The required-on-update rule is now ENFORCED per §2** ("on update only when the patch
  explicitly clears it"), not create-only as the README said. Explicitly clearing a required
  field on update (`null` for single-valued, `null`/`[]` for multi-select, `''` for text) is a
  400 naming the field; merely omitting the field stays fine. The README's required bullet is
  updated accordingly.
- **The definitions cache gained a ~30 s TTL** per Risk 2 (a safety net beyond `invalidate()`),
  documented in the README together with a multi-instance note (the cache is per process; new
  `cf_` names can take up to one TTL to be accepted).
- **Importer definitions come from `fielddefs` rows with `custom=1`, with a `customfields`
  table fallback** (batch 1), matching Risk 8.

### Test-artifact changes (review-fix batches 1-2)

- `packages/shared/test/schemas/buildCustomFieldsSchema.test.ts` — added: required fields reject
  empty clears in create mode; required fields cannot be explicitly cleared in update mode;
  stored (deactivated) option values are accepted in update mode only; TEXT is bounded at 65,535
  characters (the `valueText` column is MySQL TEXT = 65,535 bytes).
- `packages/shared/test/search/booleanChartCustomFields.test.ts` — added: chart values
  `true`/`false` compile like `'1'`/`'0'` for BOOLEAN fields (and parse in `booleanChartSchema`);
  invalid date values throw an error naming the field (mapped to 400, not 500).
- `apps/server/test/integration/customFieldWrite.test-int.ts` — added: clearing a required field
  on update fails with a ValidationError naming the field; a deactivated option can be kept or
  cleared on update but not newly set (select and multi-select); the task-12 parallel-update
  test (two concurrent updates of one single-valued field both succeed, one row remains, both
  activity rows have truthful before values).
- `apps/server/test/integration/customFieldRepository.test-int.ts` — added: `loadDefinitions()`
  reloads after the 30 s TTL without `invalidate()`; a concurrent duplicate name maps to
  ConflictError (409).
- `apps/server/test/integration/customFieldRoutes.test-int.ts` — added: `GET
  /rest/field/custom/applicable` returns 404 for an unknown product or one the caller cannot
  see.
- `apps/server/test/integration/customFieldSearch.test-int.ts` — added: an invalid chart date is
  a ValidationError (400, not a 500).
- `apps/server/test/integration/customFieldSearchPerf.test-int.ts` — the EXPLAIN check is
  restored with `FORMAT=TRADITIONAL` (asserting a composite `BugCustomValue_fieldId*` index with
  `ref` access), the budget is tightened from 2,000 ms to 500 ms against the measured ~46 ms, and
  the scale stays at 2,000 bugs (kept from the review; the plan shape is scale-independent).
- `apps/web/test/customFields.test.ts` (new) plus the root `vitest.config.ts` include for
  `apps/web/test/**` — unit tests for the pure form helper: edit-mode sends `null` for cleared
  inputs and `false` for an unchecked previously-set/present boolean; create mode is unchanged.
- `apps/server/test/integration/__snapshots__/openapi.test-int.ts.snap` — updated for the intentional
  chart-condition `value` widening (`string | boolean` for BOOLEAN `cf_*` values); the only hunk is
  that schema block.
- `apps/web/e2e/customFields.spec.ts` — the journey gained `cf_free` (text) and `cf_flag`
  (boolean) fixture fields, a "deactivated option survives an unrelated edit" step, and the
  edit-form clear step (clear the text, uncheck the boolean).
