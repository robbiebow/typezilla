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

| Service      | Address               |
| ------------ | --------------------- |
| Web UI       | http://localhost:3100 |
| API          | http://localhost:3000 |
| MySQL        | localhost:3307        |
| Mailpit UI   | http://localhost:8026 |
| Mailpit SMTP | localhost:1026        |

MySQL is published on 3307 and Mailpit on 1026/8026 rather than the upstream
defaults (3306, 1025 and 8025) because those host ports are commonly claimed by
another local stack (for example the Foundation project's MySQL and MailHog).
Docker would otherwise fail to bind them while leaving the container running
and unreachable.

## Running tests

Format and lint (Biome, no database required; `format:check` is the CI gate):

```sh
corepack pnpm format:check
corepack pnpm lint
```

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

Parity harnesses (integration config, MySQL via `mysql-memory-server`):

- `test:contract` replays recorded Bugzilla 5.2 REST request/response pairs
  against Typezilla and diffs the responses (volatile values normalized) — see
  `apps/server/test/contract/README.md`.
- `test:fidelity` imports a Bugzilla 5.2-shaped dump into a scratch database and
  compares every entity and field against the imported Typezilla database — see
  `apps/server/test/fidelity/README.md`.

```sh
corepack pnpm test:contract
corepack pnpm test:fidelity
```

Both are offline CI gates (the `test` job runs them after `test:integration`).
The real-client suite (`test/contract/clients/realClients.contract.test-int.ts`)
is excluded from the default `test:contract` run because it requires
`python-bugzilla` and the `bugzilla` CLI. To run it manually, install the
prerequisites (`pipx install python-bugzilla`, and point
`TYPEZILLA_CLIENT_PYTHON` at the venv's `bin/python`; optionally
`TYPEZILLA_BUGZILLA_CLI`) and run:

```sh
corepack pnpm test:contract:clients
```

See `apps/server/test/contract/README.md` for details.

Performance benchmark (temporary MySQL, seeds 100k bugs; not part of the gate):

```sh
corepack pnpm test:perf
```

The measured baseline and the M8 long-format fix are in
[`docs/perf-baseline.md`](docs/perf-baseline.md).

## Importing from Bugzilla

Imports a Bugzilla 5.0 or 5.2 database into Typezilla. The importer reads from a MySQL or MariaDB source (read-only) and writes to the configured Typezilla database.

```bash
pnpm --filter @typezilla/server import --source mysql://user:pass@host/bugzilla --dry-run
pnpm --filter @typezilla/server import --source mysql://user:pass@host/bugzilla --report report.json
```

Flags:

| Flag                                                    | Meaning                                                                                          |
| ------------------------------------------------------- | ------------------------------------------------------------------------------------------------ |
| `--source <url>`                                        | Required. Connection URL of the Bugzilla database.                                               |
| `--dry-run`                                             | Runs the preflight checks and counts rows. Writes nothing.                                       |
| `--report <path>`                                       | Writes the report as JSON, also for a dry run that finds blockers.                               |
| `--source-charset <utf8mb4\|latin1\|latin1-utf8-bytes>` | How the source text is encoded. Default `utf8mb4`.                                               |
| `--insider-group <name>`                                | Bugzilla group that becomes the Typezilla `insider` group. Default `insidergroup`.               |
| `--allow-unmapped-bug-groups`                           | Deprecated no-op, accepted for compatibility: `bug_group_map` rows now import as per-bug groups. |
| `--batch-size <n>`                                      | Bugs per transaction. Default 500.                                                               |
| `--max-attachment-mb <n>`                               | Largest expected attachment, checked against `max_allowed_packet`. Default 64.                   |

The import is idempotent: ids are preserved and a second run skips what's already imported. A run that fails part way can be run again. M4 sources also import series/categories/samples and legacy subscriptions, setting definitions/legal values/profile settings, group-shared named queries and `bug_user_last_visit`. Series CGI queries are converted to executable quicksearch; unsupported forms are skipped with `SERIES_QUERY_UNCONVERTED`. Legacy file-mined old charts are not migrated.

### Caveats

- **Custom fields.** `cf_*` columns import as custom fields (see below). A column that can't be
  imported keeps its `CF_FIELD_IGNORED` warning with its count of non-null values. Definitions
  read `fielddefs.is_mandatory` on Bugzilla 5.2 sources and the older `fielddefs.mandatory` on 5.0-era sources.
- **Per-bug groups.** `bug_group_map` rows import as Typezilla per-bug groups (`BugGroup`),
  preserving the bug and group ids; the source group names map through as groups. Bug aliases
  import from the `bugs.alias` column or, on Bugzilla 5.2 sources, from the `bugs_aliases` table.
- **Logins.** Imported users can't log in until they reset their password or an administrator activates them. Passwords aren't imported. User real names and disable reasons (`profiles.realname`, `profiles.disabledtext`) are preserved as `realName` and `disabledText`.
- **No mail.** The importer sends no notifications.
- **Memory.** The importer loads the child tables (comments, CCs, keywords and activity) into memory for each run. `--batch-size` bounds the bug batches, not the child rows, so very large sources need enough RAM.
- **Attachment fields.** Attachment descriptions, privacy (`isprivate` → `isPrivate`) and patch
  flags (`ispatch` → `isPatch`) are imported. Older sources without an `attachments.ispatch`
  column import as non-patch.
- **Charsets.** `--source-charset latin1` decodes text as latin1. `latin1-utf8-bytes` handles legacy databases that store UTF-8 bytes in latin1 columns: it reads the text as raw bytes and decodes it as UTF-8. All modes strip NUL bytes from text. Attachment data is never decoded.

### Importing from a dump

Don't point the importer at a production database. Restore a dump into a scratch database and use that as the source:

```bash
mysql -e 'CREATE DATABASE bz_scratch'
mysql bz_scratch < bugzilla-dump.sql
pnpm --filter @typezilla/server import --source mysql://user@localhost/bz_scratch
```

### Importing from an XML export

The same importer accepts a Bugzilla 5.2 XML export (`show_bug.cgi?ctype=xml` with
the full `bugzilla.dtd` document):

```bash
pnpm --filter @typezilla/server import --from-xml --source bugs.xml --dry-run
pnpm --filter @typezilla/server import --from-xml --source bugs.xml
```

The XML reader resolves names against the target database exactly like Bugzilla's
`importxml.pl`: users by email, and products, components, versions, keywords,
flag types and groups by name. Create those target records first (or import a
database dump). An unknown product or component fails the run with a clear error;
unknown users fall back to the document's `exporter`, and unknown keywords, flag
types or groups are skipped with a warning. `<data encoding="base64">` attachment
bytes, patch/obsolete/private flags, comments (including work time and privacy),
CCs, See Also, dependencies, duplicates, aliases, group membership, accessibility
flags and time tracking are imported. The full DTD export is also available at
`GET /bug/:idOrAlias/export.xml`.

DTD XML limitations: attachment `delta_ts` is the attachment creation time (there
is no attachment update column), `actual_time` is not importable, the target schema
has no `bug_file_loc` column, `cf_*` elements are not imported from XML, bugs
carrying a DTD `error` attribute are skipped, and unknown keywords/flag types/groups
are dropped with warnings. Bug activity is not part of the 5.2 XML format.

### Exit codes

| Exit code | Meaning                                                               |
| --------- | --------------------------------------------------------------------- |
| 0         | The import (or dry run) succeeded.                                    |
| 1         | Invalid arguments, a failed preflight, or an error during the import. |
| 2         | A dry run found blockers. See `preflight.failures` in the report.     |

## Key features

| Feature                 | Notes                                                                                                                                                                                                                                                                                                                  |
| ----------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Bug lifecycle           | Data-driven status/resolution state machine with `validateTransition` and `validateResolution` pure functions                                                                                                                                                                                                          |
| Comments & markdown     | Per-bug threads via `GET/POST /rest/bug/:id/comment` (edit `PUT /rest/bug/:id/comment/:commentId`); Markdown comments render as sanitized HTML, plain ones as escaped text; comments can be private and carry work time                                                                                                |
| Time tracking           | Estimated and remaining time on the bug; actual time is the summed comment work time; `/reports?mode=time` groups time totals by field                                                                                                                                                                                 |
| Dependencies            | Blocks / depends-on edges with a dependency tree at `/bugs/[id]/tree` (`GET /rest/bug/:id/dependencytree`, `GET /rest/bug/:id/dependencygraph`)                                                                                                                                                                        |
| Flag requests           | Pending flag requests at `/requests` (`GET /rest/request`): requester/requestee (`-` = none) filters with `do_union`, product/component/type filters, and grouping by requester/requestee/category/type. Requestees are mailed when a flag is requested; the requester is mailed when someone else grants or denies it |
| See Also                | Cross-bug and cross-tracker links on `GET/POST/DELETE /rest/bug/:id/see_also` and `see_also` on `PUT /rest/bug/:id`; Bugzilla/Launchpad/Jira/Google/RT/SourceForge URLs are validated and classified, and a local link maintains its reciprocal row                                                                    |
| Move, duplicates & mass | Product/component/version moves and "duplicate of" on the bug form; multi-bug mass changes from the `/bugs` list (checkbox selection, token-gated `POST /rest/bug/mass-change`)                                                                                                                                        |
| Bug templates           | Bookmarkable, prefilled new-bug form at `/bugs/new/template`                                                                                                                                                                                                                                                           |
| Permission engine       | `canSeeProduct`, `canEnterBug`, `canConfirmBug`, `canEditBug`, `canSeeComment` — pure functions in `packages/shared`, property-tested with fast-check                                                                                                                                                                  |
| Authentication          | bcrypt passwords, signed session cookies, SHA-256-hashed API keys, single-use activation tokens                                                                                                                                                                                                                        |
| Search                  | Advanced `/search` form and specific-bug lookup, `/rest/search/meta`, quicksearch and boolean charts with status shorthands, inclusive comparisons, De Morgan negation, dates, regexp, relation fields and field-specific history operators                                                                            |
| Bug list feeds          | Atom, iCalendar and RDF outputs at `/rest/buglist/{atom,ics,rdf}` (and `/api/buglist/*` for the web), sharing the JSON list's query, saved searches and per-bug visibility                                                                                                                                             |
| Saved searches          | Persist and re-run boolean chart queries; global or group-only sharing with inherited membership and deduplicated footer results                                                                                                                                                                                       |
| CSV export              | `GET /rest/bug.csv` with injection-safe escaping and a 10,000-row cap                                                                                                                                                                                                                                                  |
| Reports                 | Grouped counts, 1D/2D/3D cross-tabs with CSV/SVG/PNG, most-frequently-reported duplicates and weekly seven-day summaries at `/reports*`                                                                                                                                                                                |
| Charts & series         | Series/categories, immutable samples, per-user subscriptions and `/charts`; an administrator explicitly runs `POST /rest/collectstats` to collect a date (no implicit scheduler)                                                                                                                                       |
| Bug list outputs        | Persistent column chooser and multi-sort, Atom/iCal/RDF feeds, bounded long HTML and time-summary output with explicit truncation                                                                                                                                                                                      |
| Personal pages          | `/my/bugs`, `/my/votes`, `/my/requests`, full profile settings and per-user `last_visit` tracking                                                                                                                                                                                                                      |
| Whining                 | Scheduled result mails over saved searches, with per-user opt-out                                                                                                                                                                                                                                                      |
| Attachments             | Stored as bytes in MySQL; metadata-only list endpoint; obsolete marking                                                                                                                                                                                                                                                |
| Patches & interdiff     | `/attachments/[id]` shows the raw patch text, the bug's other revisions, and marks the immediately-older one; `GET /rest/attachment/:id/diff` and `GET /rest/attachment/interdiff`                                                                                                                                     |
| Flags                   | Requestable and non-requestable flag types with multiplicable option                                                                                                                                                                                                                                                   |
| Notifications           | Bugzilla role×event bugmail with legacy opt-outs, X-Bugzilla/thread headers, HTML/text, recipient locale/timezone, user and component watches, and durable opt-in digests (`bugmail_delivery`)                                                                                                                         |
| Email-in                | Authorized bug creation/update through `/rest/email/in` and CLI, byte-exact attachments, actor-scoped Message-ID dedup and post-commit bugmail                                                                                                                                                                         |
| REST API                | Bugzilla-style error envelope `{ error, code, message }`, pagination, rate limiting, OpenAPI spec via `@fastify/swagger`                                                                                                                                                                                               |

## Security and visibility

### Per-bug groups

A bug can be restricted to one or more **bug groups** (`BugGroup`, imported from
Bugzilla's `bug_group_map`). A user sees a group-restricted bug only when product
group controls let them see the product **and** they belong to _every_ mandatory
bug group. Two per-bug overrides can let others through: the reporter when the
bug's `reporter_accessible` flag is set, and users on the CC list when
`cclist_accessible` is set. Visibility is enforced consistently across search,
CSV export, reports, XML export, whine mails, notifications **and writes**: a
caller who cannot see a restricted bug gets `404` from update/mass-change paths
and the row is never modified. The M8 audit (`docs/security-audit.md`) reviewed
every `canSeeBug` call site and fixed this write-side gap red-first.

### Accounts

- **Real names and disabled users.** Users carry a `realName`, and an
  administrator can disable an account with a `disabledText` reason — disabled
  users cannot log in or use existing sessions/API keys.
- **Password policy.** Passwords must be at least 8 characters, mix letters and
  digits, and not contain the account's email address.
- **Lockout.** Five consecutive password failures (configurable via
  `LOGIN_MAX_FAILURES`) lock the account for 30 minutes (`LOGIN_LOCKOUT_MINUTES`).
  An administrator can unlock it early.
- **Email change.** Changing an email address mails a single-use confirmation
  token to the new address. On confirmation every email-keyed reference (CCs,
  assignee, comments, votes, …) migrates to the new address atomically, and the old
  address stays **reserved** so no other account can ever claim it.
- **Forgot/reset password.** Forgotten-password requests always report
  acceptance (no account enumeration) and mail a single-use reset token; setting
  a new password requires the token and a policy-compliant password.

### MFA and API keys

Users can enroll a TOTP authenticator (verified before activation) and receive
single-use recovery codes. Login becomes a two-step flow — password, then a
time-based or recovery code — and groups can be marked `requireMfa` so members
must enroll before login completes. Failed TOTP and recovery attempts share a
persistent per-account limit and lock, and accepted TOTP timesteps cannot be
replayed across server processes. Enrollment requires recent password
reauthentication. API keys carry a description and can be revoked by their
owner (revocation is immediate).

### Attachments

Attachments have descriptions and a patch flag, and can be marked **private** —
private attachments (content and metadata) are visible only to members of the
`insider` group. Attachment deletion is gated by the `allow_attachment_deletion`
system parameter and is refused while it is off. Imported attachment-created and
attachment-updated comments (`longdescs` types 5 and 6) retain their attachment
link, so their privacy follows the attachment during import and later edits.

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

### Mail, watches and digests

Profile → Email controls the role/event matrix, `email_format`, `timezone` and
`bugmail_delivery`. Profile → Watch manages component watches (including
flag-requests-only). Unregistered recipient addresses are not mailed. Digests
are stored in `PendingDigestEntry`, claimed atomically across instances and
checked again for visibility at flush; delivered rows share the MTA retention
window. The digest scheduler is off under `NODE_ENV=test`; production can tune
`DIGEST_ENABLED` and `DIGEST_INTERVAL_MS`.

Email-in accepts RFC 5322 messages at `/rest/email/in` (API key) and through the
CLI. It preserves binary attachments, nested multipart and quoted-printable
bodies, enforces product/bug permissions and attachment limits, and sends
bugmail only after a successful commit. Message IDs deduplicate per actor.

### Whining

A whine schedule emails the results of a saved search on a fixed schedule.
Manage schedules through `GET/POST /rest/whine`, `DELETE /rest/whine/:id`
(owner only; an admin may delete any), or the `/whines` page (list, create,
delete).

- **Recipient-local cadence.** Each schedule has a cadence of `daily` or `weekly` —
  `dayOfWeek` (1=Monday … 7=Sunday) is required exactly when weekly — plus
  `hourUtc` (0–23, default 9), the send hour in each recipient's own timezone
  (their `timezone` user setting; UTC when unset), so recipients in different
  zones get the mail at their local `hourUtc`.
- **Recipients** are email addresses, validated at create against existing user
  accounts (an unknown address is a 400 naming it), plus at most one recipient
  group, whose membership expands at delivery time (direct and group recipients
  de-duplicate case-insensitively). The event's searches — the primary saved
  search plus optional extras, each a named section of the mail — run as each
  recipient: **a recipient sees the bugs they can see**, never the whiner's
  wider visibility. With `onlyIfResults`, a period whose searches return no
  bugs sends nothing. The mail has the subject `[Whine] <search name>
  (<total> bugs)`, the total, a link to the full list per search (`WEB_URL`,
  default `http://localhost:3000`), the top 20 rows per search, and a
  "showing 20 of N" line.
- **Opt-out.** Every mail ends with an opt-out line pointing at Profile →
  preferences. Recipients who disable the `WHINE` notification event are skipped
  at send time, so revoking consent takes effect immediately.
- **Scheduler.** An in-process scheduler ticks every 5 minutes
  (`WHINE_INTERVAL_MS` overrides) and mails each due schedule at most once per
  period. `WHINE_ENABLED=1`/`0` switches it explicitly; unset means on in
  production and off otherwise, and `NODE_ENV=test` is a hard off switch.

### Mail queue and nag retention

The persisted mail queue and the whine nag marker are pruned on an hourly
in-process tick (started after `listen`, never on import; `NODE_ENV=test` is a
hard off switch, `RETENTION_ENABLED=1`/`0` overrides the production default, and
`RETENTION_INTERVAL_MS` changes the interval).

- `mail_queue_retention_days` (default `7`) deletes **only** delivered or
  abandoned mail rows older than the window; pending and claimed rows are never
  touched.
- `whine_nag_retention_days` (default `7`) resets — never deletes — the
  `WhineNagState` singleton's `lastNagDay` once it is older than the window.
- An empty, non-numeric, negative or overflowing value disables that one prune;
  the other still runs. `0` keeps only rows strictly before the current instant
  (for the nag marker, before today's UTC day).

### Security review

`docs/security-audit.md` records the M8 permission-path review: the pure
visibility rule, every `canSeeBug`/`canViewBugRow` call site, authentication,
session cookie flags, admin/impersonation gates, rate limiting, secret masking,
mail-recipient checks and output escaping. The only critical finding was the
write-side group-visibility gap above, now covered by regression tests.

## Parity status

The Bugzilla 5.2 parity matrix (294 rows: CGI pages, parameters, schema tables
and WebService methods) was closed at the M8 gate; every row is assessed with
evidence and the residual gaps are listed in
[`docs/parity/bugzilla-5.2-matrix.md`](docs/parity/bugzilla-5.2-matrix.md).
Known non-blocking gaps:

- Several per-user preferences are stored/displayed but not yet applied by the
  UI or mailer (`display_quips`, `comment_sort_order`, `csv_colsepchar`,
  `zoom_textareas`, `state_addselfcc`, `skin`, `lang`, `quote_replies`,
  `comment_box_position`, `quicksearch_fulltext`, `requestee_cc`,
  `bugmail_new_prefix`, `possible_duplicates`); `timezone` and `email_format`
  are applied.
- `editvalues`, `editworkflow` and `editsettings` are REST-complete but have no
  dedicated admin web page; component/version/milestone edit/delete are
  REST-only.
- Transport-only XML-RPC/JSON-RPC methods (`render_comment`, `update_tags`,
  `offer_account_by_email`, `possible_duplicates`, `update_see_also`) are not
  exposed; all REST equivalents used by clients are covered.
- No central admin `audit_log`/`profiles_activity`, no `bz_schema` version gate,
  no free-form bug tags (`tag`/`bug_tag`), and no TheSchwartz tables (typed
  durable queue rows replace them).
- Legacy `page.cgi` static pages, `search_plugin.cgi` (OpenSearch) and
  `testagent.cgi` are out of scope.

## Architecture decisions

- **MySQL only.** All database interactions go through Prisma with named migrations. `db push` is never used.
- **Shared Zod schemas.** `packages/shared` owns all validation schemas and pure business logic. The server and web client import from the same source, eliminating duplication.
- **No direct database access from the web app.** `apps/web` calls the REST API exclusively.
- **Test isolation.** Integration tests boot MySQL via `mysql-memory-server` and truncate all tables between tests — no test depends on Docker.

## CI

GitHub Actions runs on every push and pull request:

- `quality` — `format:check` and `lint` (Biome), no database required.
- `test` — typecheck, unit tests, integration tests, then offline contract and
  fidelity parity gates (`test:contract`, `test:fidelity`).
- `security` — Trivy secret/misconfig scan.
- `e2e` — Playwright end-to-end tests.

See [`.github/workflows/ci.yml`](.github/workflows/ci.yml). The real Python client
suite is intentionally **not** in CI (it needs `python-bugzilla` and the
`bugzilla` CLI); it remains a manual gate via `test:contract:clients`.

Repository administrators must mark the `quality` and `test` jobs as required
checks in branch protection; the `test` job includes the contract/fidelity
gates. Adding the jobs alone does not enforce merges.
