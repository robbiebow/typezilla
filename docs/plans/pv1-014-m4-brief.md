# M4 — Reports and whining: implementation brief

**Status:** Approved. **Size:** Medium (~20 tasks, 3 waves). **Baseline:** v1 + M1 + M2 + M3 green (843 unit / 1050 integration / 24 e2e at the M3 gate).

## 1. Goal, scope

**Goal:** CSV export of any bug list (wiring the unused `packages/shared/src/search/csv.ts`), tabular + bar-chart reports with grouped counts, and scheduled "whine" emails over saved searches, run by an in-process scheduler.

**In scope:** a CSV route with injection-safe escaping and a row cap; a grouped-count report endpoint and a `/reports` page (table + CSS bars); `WhineSchedule`/`WhineRecipient`/lock tables (migration `20260101000024`), cadence math, a scheduler started from `server.ts`, whine mail with per-user opt-out, REST routes and a `/whines` page.
**Out of scope:** streaming/bulk CSV export, cron expressions, per-user timezones, chart image generation, any new npm dependency, whining on non-saved-search queries, scheduler HA (single instance only).

## 2. Decisions

1. **CSV route: `GET /rest/bug.csv`**, accepting the same `listBugsQuery` as `GET /rest/bug` (`quicksearch`, `chart`, `columns`, `limit`, `offset`) plus `savedSearchId` (runs `runSavedSearch`). A dedicated path keeps the JSON route's Zod response schema untouched and gives a plain `<a href>` export link (a link can't set an `Accept` header, so `format=csv` content negotiation buys nothing).
2. **Columns:** the existing whitelist — `DEFAULT_COLUMNS` by default; `columns=` validated against `COLUMNS` in `bugRepository.ts` plus active `cf_*` (the M3 path). Unknown column → 400 envelope.
3. **Escaping:** extend `cell()` in `csv.ts` so any value starting with `=`, `+`, `-`, `@`, tab or CR is prefixed with `'` (OWASP CSV-injection rule), in addition to the existing RFC 4180 quoting. Applied in the helper so every caller is safe. False positives (a whiteboard literally starting with `-`) are accepted and documented.
4. **Cap: 10,000 rows** (`CSV_ROW_CAP`). `bugsToCSV` buffers a string and an unbounded export pins memory and the rate limiter; 10k covers real exports. When `total` exceeds the cap the body holds the first 10k rows (id order, deterministic) and the response carries `X-Truncated-At: 10000`. Headers: `Content-Type: text/csv; charset=utf-8`, `Content-Disposition: attachment; filename="bugs.csv"`.
5. **Web export:** an "Export CSV" link on `/search` and `/saved-searches/[id]/run`, pointing at a web proxy route `apps/web/src/app/api/bug.csv/route.ts` that mirrors `api/attachment/[id]/route.ts` (forward `sessionHeaders()`, pass through `content-type`/`content-disposition`). A direct API link would drop the `sid` cookie cross-origin.
6. **Report endpoint: `GET /rest/report?groupBy=<field>`** with exactly one of `chart` (JSON, as on `/rest/bug`), `savedSearchId`, or `quicksearch`. **Standalone with optional saved-search reuse:** the search page already produces chart strings; forcing a saved-search round-trip for every ad-hoc report is friction, while `savedSearchId` still satisfies "reports over SavedSearch". Response `{groupBy, total, capped, groups: [{value, count}]}`, sorted count desc then value asc. Counts are computed in JS from rows selecting only the group key, capped at `REPORT_ROW_CAP = 10_000` rows (same rationale as CSV; `capped: true` when `total` exceeds it).
7. **Groupable fields:** `status`, `resolution`, `severity`, `priority`, `product`, `component`, `assignee`, `qa_contact`, `target_milestone`, plus `cf_*` of type SELECT, MULTI_SELECT, BOOLEAN (a multi-select bug counts once per chosen option, Bugzilla-style). Anything else (summary, text/date cf) is a 400: unbounded cardinality makes a "grouped count" meaningless. Null/empty → `value: ""`, rendered "(none)".
8. **Web reports:** `/reports/page.tsx` — a form (group-by select, saved-search select or the search-page chart params) with a table and **CSS horizontal bars** (inline `width: %`; no chart library — one dep-free, printable component).
9. **Cadence:** `cadence 'daily'|'weekly'` + `dayOfWeek` (ISO 1=Mon … 7=Sun, required iff weekly) + `hourUtc TINYINT` (0–23, default 9). Not cron: a cron parser is its own milestone, and two fixed cadences keep `nextDueAfter(lastRunAt, schedule, now)` a pure, fully testable function. **UTC only**, documented (no user-timezone store exists; DST math is a bug factory).
10. **Tables (migration `20260101000024_whining`):** `WhineSchedule(id, savedSearchId FK CASCADE, createdByUserId FK CASCADE, cadence, dayOfWeek NULL, hourUtc, isActive BOOL DEFAULT 1, lastRunAt DATETIME NULL, createdAt)`; `WhineRecipient(scheduleId FK CASCADE, email VARCHAR(255), PK(scheduleId, email))`; `WhineSchedulerState(id TINYINT PK, lockedAt DATETIME NULL, lockedBy VARCHAR(64) NULL)`. Deleting a saved search deletes its schedules (cascade), and deleting a user deletes their schedules.
11. **Recipients are stored by email** (email-keyed identity, like every bug field), **validated at create** to match an existing user's email case-insensitively (400 naming unknown addresses — this turns "mail to nonexistent users" into a create-time error). At send, emails resolve to userIds for opt-out; an email whose user was since deleted is skipped and logged.
12. **Opt-out:** `NOTIFICATION_EVENTS` gains `'WHINE'` (documented convention deviation: it is not change-triggered, but reusing the enum makes `EmailPreference`, `getPreferencesForUsers(userIds, 'WHINE')` and the profile preferences UI work unchanged). Send-time check skips opted-out recipients.
13. **Scheduler:** `startWhineScheduler()` is called from `server.ts` after `listen`, **not** `app.ts` — `buildApp()` runs in every integration test and must never start timers. `WHINE_ENABLED`: `1`/`0` explicit; unset → on when `NODE_ENV==='production'`, off otherwise; hard-off when `NODE_ENV==='test'`. Tick every 5 min (`WHINE_INTERVAL_MS` override). `runDueWhines(now: Date)` is exported and takes an injected clock.
14. **Duplicate-run protection:** the singleton `WhineSchedulerState` row is the plan's lock row — the tick claims it via a conditional `UPDATE … WHERE id=1 AND (lockedAt IS NULL OR lockedAt < now − 1h)`, releases at the end. Each send additionally claims the schedule atomically: `UPDATE WhineSchedule SET lastRunAt=now WHERE id=? AND (lastRunAt IS NULL OR lastRunAt < cutoff)`; affected rows = 1 → send. A crash mid-send skips that period rather than double-sending (**at-most-once**).
15. **Email content:** subject `[Whine] <search name> (<total> bugs)`; body: total, a link `${WEB_URL}/saved-searches/<id>/run` (new `WEB_URL` env, default `http://localhost:3000`), **top 20 rows** (`id | status | priority | summary`) with a "showing 20 of N" line, and an opt-out line pointing at Profile → preferences. Full-list mail would be megabytes on big searches; the link is the full list. The search runs as `createdByUserId` (Bugzilla runs whines as the whiner).
16. **Surface:** REST `GET/POST /rest/whine`, `DELETE /rest/whine/:id` (owner; admin for any) + a small `/whines` page (list, create form with saved-search/recipient/cadence inputs, delete) reusing the `saved-searches` server-action pattern. Chosen over a "whine this" form on the run page because schedules need a management surface (who gets mailed, when, delete) anyway.

## 3. Test strategy

| Level                                                          | Content                                                                                                                                                                                                                                                                                                                                       |
| -------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Unit (Vitest, `packages/shared/test`, `apps/server/test/unit`) | `cell()` injection escaping; `groupRows` counts/sort/multi-select/(none); groupBy field validation against `FieldDef[]`; `nextDueAfter` cadence math (UTC boundaries); whine mail builder; `whineEnabled()` env matrix.                                                                                                                       |
| Integration (mysql-memory-server, `*.test-int.ts`)             | CSV route (headers, body, 400 envelope, visibility, truncation, `savedSearchId`); report route/repository on seeded data; whine CRUD + permission envelopes; `runDueWhines` with the capturing transport and an injected `now`; lock claim/release/stale-reclaim; per-schedule claim (no duplicate send on re-run/restart); opt-out skipping. |
| E2E (Playwright)                                               | **One** journey: search page → Export CSV downloads a file → `/reports` renders table + bars → create a whine on a saved search and see it listed. Scheduler firing is _not_ e2e (injected clock in integration).                                                                                                                             |

Edge cases: a value starting with each of `= + - @`; exactly 10k vs 10k+1 rows; empty result set; unknown/`cf_text` groupBy; multi-select double-counting; weekly without `dayOfWeek`; due-at-hour boundary (09:00:00 UTC); `lastRunAt` in the future; opted-out recipient; deleted recipient user; scheduler disabled by env; two overlapping ticks.

## 4. Tasks (Test → Implement)

### Wave A — CSV export

1. Test (unit): `cell()` prefixes `'` before `=`, `+`, `-`, `@`, tab, CR-leading values and leaves safe values and existing quoting unchanged → Implement: `packages/shared/src/search/csv.ts`.
2. Test (integration): `GET /rest/bug.csv` with `chart`/`columns` returns `text/csv`, `Content-Disposition`, a CRLF body matching `bugsToCSV`, and respects visibility; an unknown column or bad chart returns the 400 error envelope → Implement: the route in `routes/rest.ts` calling `listBugs` with the raised export cap.
3. Test (integration): >10k matching bugs truncates at 10,000 rows with `X-Truncated-At: 10000`; `savedSearchId` runs the saved search; `limit` can lower the row count → Implement: `CSV_ROW_CAP`, truncation and the `savedSearchId` branch.
4. Test (web unit): the `api/bug.csv` proxy forwards the session cookie and passes through `content-type`/`content-disposition` (mock `fetch`), and the export links render on `/search` and the saved-search run page → Implement: `apps/web/src/app/api/bug.csv/route.ts` + the two links.

### Wave B — Reports

5. Test (unit): `groupRows` — counts per value, count-desc/value-asc sort, multi-select counts once per option, empty → `""`, `capped` flag → Implement: `packages/shared/src/search/report.ts`.
6. Test (unit): groupBy validation accepts the nine built-ins and SELECT/MULTI_SELECT/BOOLEAN `cf_*`, rejects `summary`, text/date `cf_*` and unknown names (error naming the field) → Implement: `reportQuerySchema`/`validateGroupBy` in the same module.
7. Test (integration): `runReport` over seeded bugs (chart, `savedSearchId` and `quicksearch` inputs) returns correct counts, visible bugs only; >10k rows sets `capped: true` → Implement: `repositories/reportRepository.ts` (reuses `compileChart` + the `cf_*` select path from `listBugs`).
8. Test (integration, routes): `GET /rest/report` returns grouped counts and the envelope for bad groupBy (400), missing saved search (404), bad chart JSON (400), and no query source (400); the OpenAPI document includes `reportSchema` → Implement: the route, `reportSchema` in `routes/schemas.ts`.
9. Test (web unit): the bar-width helper (percent of max, zero-case) → Implement: `apps/web/src/app/reports/page.tsx` (form + table + CSS bars).

### Wave C — Whining

10. Test (integration): migration 24 applies over a populated DB at migration 23; the tables, FKs and cascade-on-saved-search-delete work → Implement: `migrations/20260101000024_whining/migration.sql`, Prisma models, regenerate.
11. Test (unit): `nextDueAfter` — daily runs at `hourUtc` after 24h, weekly only on `dayOfWeek`, `lastRunAt=null` is due immediately at the next tick, boundary instants, weekly missing `dayOfWeek` throws → Implement: `packages/shared/src/whine/cadence.ts`.
12. Test (unit): the whine mail builder — subject with count, body with link (`WEB_URL`), top-20 rows, "showing 20 of N", opt-out line → Implement: `apps/server/src/whine/mail.ts`.
13. Test (integration): `createWhine` validates saved-search access (404 for a private search of someone else), recipient emails (400 naming an unknown address), cadence (`dayOfWeek` required iff weekly, `hourUtc` 0–23); list shows own schedules; delete is owner-only (403), admin may delete any → Implement: `repositories/whineRepository.ts`.
14. Test (integration, routes): `GET/POST /rest/whine`, `DELETE /rest/whine/:id` return the schemas and the error envelope; `NOTIFICATION_EVENTS` includes `WHINE` and `PUT /rest/user/preferences` accepts it → Implement: routes, `whineSchema` in `routes/schemas.ts`, `'WHINE'` in `packages/shared/src/schemas/notification.ts`.
15. Test (integration): `runDueWhines(now)` sends one mail per due active schedule via the capturing transport; inactive/not-yet-due schedules are skipped; recipients with `WHINE` disabled and deleted-user emails are skipped → Implement: `apps/server/src/whine/scheduler.ts`.
16. Test (integration): lock and duplicate-run behavior — an overlapping tick is a no-op while the lock is held; a stale lock (>1h) is reclaimed; a second `runDueWhines` in the same period sends nothing (per-schedule `lastRunAt` claim); a mid-send crash period is not resent → Implement: the lock row claim/release and the claim `UPDATE` in the scheduler.
17. Test (unit): `whineEnabled()` — `1`/`0`/unset × production/dev/test, with `NODE_ENV=test` hard-off → Implement: `whineEnabled` + `startWhineScheduler()` wiring in `server.ts` (interval calls `runDueWhines`).
18. Test (web unit): the `/whines` form helper builds the create payload (emails split/trimmed, cadence + day) → Implement: `apps/web/src/app/whines/page.tsx` (list, create, delete actions).
19. Test (doc check): the README documents the CSV route and its escaping/cap, reports, whining (UTC cadence, opt-out, `WHINE_ENABLED`, `WEB_URL`) → Implement: README sections.
20. Gate: e2e journey (CSV download from `/search`, report table + bars, whine created and listed) and the full `pnpm test && pnpm test:integration && pnpm e2e` with counts reported.

## 5. Files to modify / new files

- Modify: `packages/shared/src/search/csv.ts`; `packages/shared/src/schemas/notification.ts`; `apps/server/src/routes/rest.ts`, `routes/schemas.ts`, `repositories/bugRepository.ts` (export `COLUMNS` for CSV/report validation), `server.ts`; `apps/web/src/app/search/page.tsx`, `saved-searches/[id]/run/page.tsx`.
- New: `packages/shared/src/search/report.ts`, `packages/shared/src/whine/cadence.ts` (+ tests under `packages/shared/test`); `apps/server/src/repositories/whineRepository.ts`, `apps/server/src/whine/{scheduler,mail}.ts`, `migrations/20260101000024_whining/` (+ integration tests `csvRoutes`, `report`, `whineRepository`, `whineScheduler`, `whineRoutes` under `apps/server/test/integration`); `apps/web/src/app/api/bug.csv/route.ts`, `apps/web/src/app/reports/page.tsx`, `apps/web/src/app/whines/page.tsx` (+ `apps/web/test` unit tests); `apps/web/e2e/reportsWhining.spec.ts`.

## 6. Risks

1. **CSV injection** — handled in `cell()` (task 1), never in the route; tests cover each leading character. Excel-formula injection is the OWASP case.
2. **Report/CSV cost** — both paths cap at 10k rows and reuse the existing per-user rate limit (600/min); the buffered `bugsToCSV` string is why the cap exists. Streaming export is a follow-up.
3. **Duplicate whine runs** — at-most-once via the atomic `lastRunAt` claim plus the singleton lock row; a crash mid-send loses one period by design. The restart case (task 16) is explicitly tested.
4. **Timezones** — UTC only, documented; `hourUtc` is the send hour. Per-user tz is out of scope.
5. **Scheduler in tests** — never started from `buildApp`; `NODE_ENV=test` is a hard off switch (task 17), and tests call `runDueWhines(now)` directly.
6. **Mail volume** — top-20 + link caps body size; recipient validation at create stops typos; opt-out is checked at send time, so revoking consent takes effect immediately.
7. **`NOTIFICATION_EVENTS` convention drift** — `'WHINE'` is not change-triggered; documented as a deliberate deviation so the preferences UI and `EmailPreference` pattern are reused verbatim.

## 7. Milestone gate

All suites green with exact counts against the recorded baseline; the perf caps (10k) hold in the truncation tests; README updated and M4 outcome notes appended after review.

## 8. M4 outcome notes (recorded at the gate)

Gate result: PASS after fixes. Final counts: 935 unit / 1147 integration / 25 e2e, typecheck clean. All 20 tasks done.

Caught by the wave review and the gate (all fixed red-first, in commits 28f2f4c, b8c84de, 5d09bae):

- **`assignee` grouping and column used the component's `defaultAssignee`** (stale from v1, before PV1 M1 added `assigneeEmail`). Reassigned bugs counted under the wrong person in reports, the bug list, and CSV export. Reports now group by `assigneeEmail` with null → `""`; the list/CSV column uses `assigneeEmail` but keeps its pinned fallback to the component default when the assignee is unset (two existing tests pin that behavior). The asymmetry is deliberate, but has a cost: a deliberately unassigned bug (assigneeEmail set to null via REST) shows the component default in the list and CSV while the report groups it under "". Follow-up: show "" in the column too, updating the two tests that pin the fixture-shortcut fallback. Related: notifications/recipients.ts also reads component.defaultAssignee alongside the actual assignee — same follow-up.
- **`dayOfWeek` had no 1–7 range check.** Out-of-range values created never-sending schedules or, for huge values, a 500. Now a 400 envelope before any write.
- **Duplicate recipients** collided on the case-insensitive `(scheduleId, email)` PK (a 500); now de-duplicated case-insensitively, and an empty recipients array is a 400.
- **`releaseTick` was not owner-conditional** — a stale-reclaiming tick's lock could be cleared by the old tick's late release. Locks now carry a per-tick identity.
- The OpenAPI snapshot went stale twice (new routes, then `minItems: 1`); the new e2e journey leaked its saved search into `savedSearches.spec.ts`.

Recorded deviations and debt:

- **The shared cadence module (`packages/shared/src/whine/cadence.ts`) has no production caller and its semantics are wrong for real `lastRunAt` values** (tick latency makes `nextDueAfter` skip a day; never-run semantics differ from the scheduler's slot check). The scheduler's own slot-based due-check is the operative implementation and is fully tested. Follow-up: delete the module or rewrite it as the scheduler's slot logic — do not adopt it as-is.
- **A transport failure after a successful claim loses that period** (at-most-once by design, now stated in the README).
- **Whines are a disclosure vector** (decision 15): recipients see what the creator can see, including private products; opt-out is their only control. Now stated explicitly in the README.
- One failed send no longer blocks later schedules on a tick; that schedule's period stays claimed.
- Out of scope, unchanged: streaming CSV, cron expressions, per-user timezones, scheduler HA.
