# typezilla

A TypeScript reimplementation of Bugzilla — a bug-tracking system built as a pnpm monorepo with a Fastify API server, a Next.js web UI, and a shared validation and permissions library.

## Repository structure

```
apps/
  server/   Fastify REST API, Prisma ORM, MySQL
  web/      Next.js 16 frontend
packages/
  shared/   Zod schemas, workflow state machine, permission functions
```

## Prerequisites

- Node.js 22+
- corepack (`corepack enable`)
- pnpm 12 (managed by corepack)

## Quick start

Run the install script — it checks prerequisites, creates `.env` files, installs
dependencies, runs migrations, and seeds the database:

```sh
bash install.sh
```

The script asks whether to use Docker Compose (recommended) or a manually
managed MySQL instance, then prints the exact commands to start the server and
web UI.

## Manual setup

If you prefer step-by-step control:

```sh
corepack pnpm install
cp .env.example .env                    # set DATABASE_URL
cp apps/web/.env.example apps/web/.env  # set API_URL and AUTH_SECRET
```

Default `DATABASE_URL` for local development:

```
mysql://bugzilla:bugzilla@localhost:3307/bugzilla
```

Run the database and server with Docker Compose (optional, for local dev parity):

```sh
docker compose up
```

Or start the server directly (requires a running MySQL instance):

```sh
corepack pnpm --filter @typezilla/server exec prisma migrate deploy
corepack pnpm --filter @typezilla/server seed
corepack pnpm --filter @typezilla/server exec tsx src/server.ts
```

Start the web app:

```sh
corepack pnpm --filter @typezilla/web dev
```

### Local services and host ports

| Service | Address |
|---|---|
| Web UI | http://localhost:3100 |
| API | http://localhost:3000 |
| MySQL | localhost:3307 |
| Mailpit UI | http://localhost:8026 |
| Mailpit SMTP | localhost:1026 |

MySQL is published on 3307 and Mailpit on 1026/8026 rather than the upstream
defaults (3306, 1025 and 8025) because those host ports are commonly claimed by
another local stack (for example the Foundation project's MySQL and MailHog).
Docker would otherwise fail to bind them while leaving the container running
and unreachable.

## Running tests

Unit tests (no database required):

```sh
corepack pnpm test
```

Typecheck (all three packages, no emit):

```sh
corepack pnpm typecheck
```

Integration tests (start a temporary MySQL instance automatically via `mysql-memory-server`):

```sh
corepack pnpm test:integration
```

End-to-end tests (starts both apps against a temporary database):

```sh
corepack pnpm e2e
```

## Importing from Bugzilla

Imports a Bugzilla 5.0 or 5.2 database into Typezilla. The importer reads from a MySQL or MariaDB source (read-only) and writes to the configured Typezilla database.

```bash
pnpm --filter @typezilla/server import --source mysql://user:pass@host/bugzilla --dry-run
pnpm --filter @typezilla/server import --source mysql://user:pass@host/bugzilla --report report.json
```

Flags:

| Flag | Meaning |
|---|---|
| `--source <url>` | Required. Connection URL of the Bugzilla database. |
| `--dry-run` | Runs the preflight checks and counts rows. Writes nothing. |
| `--report <path>` | Writes the report as JSON, also for a dry run that finds blockers. |
| `--source-charset <utf8mb4\|latin1\|latin1-utf8-bytes>` | How the source text is encoded. Default `utf8mb4`. |
| `--insider-group <name>` | Bugzilla group that becomes the Typezilla `insider` group. Default `insidergroup`. |
| `--allow-unmapped-bug-groups` | Proceeds although `bug_group_map` has rows (see below). |
| `--batch-size <n>` | Bugs per transaction. Default 500. |
| `--max-attachment-mb <n>` | Largest expected attachment, checked against `max_allowed_packet`. Default 64. |

The import is idempotent: ids are preserved and a second run skips what's already imported. A run that fails part way can be run again.

### Caveats

- **Custom fields.** `cf_*` columns import as custom fields (see below). A column that can't be
  imported keeps its `CF_FIELD_IGNORED` warning with its count of non-null values.
- **Per-bug groups.** Typezilla has no per-bug group model, so every `bug_group_map` row is unmapped and those bugs would become visible to everyone. The preflight fails unless you pass `--allow-unmapped-bug-groups`; the report then lists the affected bugs as a warning.
- **Logins.** Imported users can't log in until they reset their password or an administrator activates them. Passwords aren't imported.
- **No mail.** The importer sends no notifications.
- **Memory.** The importer loads the child tables (comments, CCs, keywords and activity) into memory for each run. `--batch-size` bounds the bug batches, not the child rows, so very large sources need enough RAM.
- **Dropped fields.** Attachment descriptions and user real names aren't imported, because the target has no columns for them.
- **Private attachments.** Typezilla has no private attachments, so they import as public. The report lists each one as a `PRIVATE_ATTACHMENT_DROPPED` warning.
- **Charsets.** `--source-charset latin1` decodes text as latin1. `latin1-utf8-bytes` handles legacy databases that store UTF-8 bytes in latin1 columns: it reads the text as raw bytes and decodes it as UTF-8. All modes strip NUL bytes from text. Attachment data is never decoded.

### Importing from a dump

Don't point the importer at a production database. Restore a dump into a scratch database and use that as the source:

```bash
mysql -e 'CREATE DATABASE bz_scratch'
mysql bz_scratch < bugzilla-dump.sql
pnpm --filter @typezilla/server import --source mysql://user@localhost/bz_scratch
```

### Exit codes

| Exit code | Meaning |
|---|---|
| 0 | The import (or dry run) succeeded. |
| 1 | Invalid arguments, a failed preflight, or an error during the import. |
| 2 | A dry run found blockers. See `preflight.failures` in the report. |

## Key features

| Feature | Notes |
|---|---|
| Bug lifecycle | Data-driven status/resolution state machine with `validateTransition` and `validateResolution` pure functions |
| Permission engine | `canSeeProduct`, `canEnterBug`, `canConfirmBug`, `canEditBug`, `canSeeComment` — pure functions in `packages/shared`, property-tested with fast-check |
| Authentication | bcrypt passwords, signed session cookies, SHA-256-hashed API keys, single-use activation tokens |
| Search | Quicksearch token parser and boolean chart query builder (AND of OR groups) compiled to Prisma `where` clauses |
| Saved searches | Persist and re-run boolean chart queries; shareable across users |
| CSV export | `GET /rest/bug.csv` with injection-safe escaping and a 10,000-row cap |
| Reports | Grouped counts with CSS bar charts on `/reports` |
| Whining | Scheduled result mails over saved searches, with per-user opt-out |
| Attachments | Stored as bytes in MySQL; metadata-only list endpoint; obsolete marking |
| Flags | Requestable and non-requestable flag types with multiplicable option |
| Notifications | nodemailer-based bugmail with per-event preferences, own-change suppression, and user watches |
| REST API | Bugzilla-style error envelope `{ error, code, message }`, pagination, rate limiting, OpenAPI spec via `@fastify/swagger` |

## Custom fields

Admins define per-bug custom fields on `GET/POST/PUT/DELETE /rest/field/custom` (admin-only)
with five types: **text**, **select**, **multi-select**, **date**, and **boolean**. Fields are
optionally scoped to specific products (no scope rows = global), have a sort key, a required
flag, and can be deactivated — deactivation hides a field from forms and writes but keeps its
stored values, history, and searchability.

Semantics worth knowing:

- **Required is enforced at create time and on update when the patch explicitly clears the
  field** (`null`, or `''`/`[]`, is rejected with 400 naming the field; merely omitting it is
  fine). Making a field required later does not backfill or block unrelated edits of existing
  bugs — an old bug stays valid until someone edits that field.
- **Search** works by the field's `cf_` name in boolean charts (`cf_team`, `cf_due`), including
  `equals`, `contains` (text), `isEmpty`/`isNotEmpty`, and `lessThan`/`greaterThan` on dates.
  `cf_*` names are also selectable bug-list columns.
- Every change writes an audit row (field name = the `cf_` name) and sends `FIELD_CHANGE` bugmail.
- **Definitions are cached per process** (invalidated on admin writes, with a ~30 s TTL as the
  multi-instance safety net). With more than one server instance the cache is per instance, so
  definition changes propagate at most one TTL late: run the importer while a server is serving
  and new `cf_` names take up to 30 seconds to be accepted.

### Importing custom fields

The Bugzilla importer maps `cf_*` columns automatically: definitions come from the source
`fielddefs` table (rows with `custom=1`, the real Bugzilla 5 shape; `mandatory` becomes the
required flag and `obsolete=1` imports the field deactivated), with a `customfields` table
fallback for forks whose `fielddefs` has no `custom` column. Without either, definitions are
**inferred** from the data — all-date samples become date fields, `0`/`1` columns become
booleans, everything else becomes text. Inference never produces a select. A select value in
`bugs.cf_*` is the option text (never an option id) and `---` means unset; multi-select values
come only from the `bugs_<field>` map table. Select and multi-select options come from the
field's value table (sort keys preserved) plus any distinct values found in the bugs (reported
as `CF_OPTION_ADDED`); unsupported Bugzilla types are downgraded to text
(`CF_TYPE_DOWNGRADED`), a multi-select without its map table warns `CF_MAP_MISSING`, and
unreadable columns keep the `CF_FIELD_IGNORED` warning.

## CSV export, reports and whining

### CSV export

`GET /rest/bug.csv` accepts the same query as `GET /rest/bug` (`quicksearch`,
`chart`, `columns`, `limit`, `offset`) plus `savedSearchId` to run a saved search.
It returns `text/csv` as a `bugs.csv` attachment. The "Export CSV" links on
`/search` and the saved-search run page download through the `/api/bug.csv` web
proxy, which forwards the session cookie.

- **CSV injection.** Values starting with `=`, `+`, `-`, `@`, tab or CR are
  prefixed with `'` (a single quote) so spreadsheet apps treat them as text —
  the OWASP CSV-injection rule — on top of RFC 4180 quoting. A value that really
  starts with one of these characters is an accepted false positive.
- **Row cap.** An export holds at most 10,000 rows because the body is buffered.
  When more bugs match, the body holds the first 10,000 rows in id order and the
  response carries `X-Truncated-At: 10000`. A `limit` can only lower the row count.

### Reports

`GET /rest/report?groupBy=<field>` returns grouped counts for one bug source —
exactly one of `chart` (JSON, as on `/rest/bug`), `savedSearchId`, or
`quicksearch`. The response is `{ groupBy, total, capped, groups: [{ value,
count }] }`, sorted by count descending then value ascending; a null value is
`""`. Group-by fields are the nine built-ins (`status`, `resolution`, `severity`,
`priority`, `product`, `component`, `assignee`, `qa_contact`,
`target_milestone`) plus select, multi-select and boolean `cf_*` fields (a
multi-select bug counts once per chosen option); anything else is a 400. Counts
run over at most 10,000 rows, and `capped: true` marks a partial count.

The `/reports` page renders the grouped counts as a table with CSS horizontal
bars.

### Whining

A whine schedule emails the results of a saved search on a fixed schedule.
Manage schedules through `GET/POST /rest/whine`, `DELETE /rest/whine/:id`
(owner only; an admin may delete any), or the `/whines` page (list, create,
delete).

- **UTC-only cadence.** Each schedule has a cadence of `daily` or `weekly` —
  `dayOfWeek` (1=Monday … 7=Sunday) is required exactly when weekly — plus
  `hourUtc` (0–23, default 9), the send hour in UTC. Per-user timezones are out
  of scope.
- **Recipients** are email addresses, validated at create against existing user
  accounts (an unknown address is a 400 naming it). The search runs as its
  creator: **recipients see what the creator can see**, including private
  products — their own permissions don't apply, and opt-out is their only
  control. Only create whines for recipients you would trust with the search's
  full contents. The mail has the subject `[Whine] <search name> (<total> bugs)`, the
  total, a link to the full list (`WEB_URL`, default `http://localhost:3000`),
  the top 20 rows, and a "showing 20 of N" line.
- **Opt-out.** Every mail ends with an opt-out line pointing at Profile →
  preferences. Recipients who disable the `WHINE` notification event are skipped
  at send time, so revoking consent takes effect immediately.
- **Scheduler.** An in-process scheduler ticks every 5 minutes
  (`WHINE_INTERVAL_MS` overrides) and mails each due schedule at most once per
  period. `WHINE_ENABLED=1`/`0` switches it explicitly; unset means on in
  production and off otherwise, and `NODE_ENV=test` is a hard off switch.

## Architecture decisions

- **MySQL only.** All database interactions go through Prisma with named migrations. `db push` is never used.
- **Shared Zod schemas.** `packages/shared` owns all validation schemas and pure business logic. The server and web client import from the same source, eliminating duplication.
- **No direct database access from the web app.** `apps/web` calls the REST API exclusively.
- **Test isolation.** Integration tests boot MySQL via `mysql-memory-server` and truncate all tables between tests — no test depends on Docker.

## CI

GitHub Actions runs unit tests (`pnpm test`) and integration tests (`pnpm test:integration`) on every push and pull request. See [`.github/workflows/ci.yml`](.github/workflows/ci.yml).
