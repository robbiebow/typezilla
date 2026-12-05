# Bugzilla 5.2 Parity Matrix — Index

This is the index page for the Bugzilla 5.2 parity matrix. It links the four
completed inventory fragments, records scope and row counts, and maps rows to
their owning milestone and task in `docs/plans/pv3-019-parallel-plan.md`.

**Reference source of truth:** `/tmp/bugzilla-5.2` (Bugzilla 5.2), commit
`276673ab67562bd27676d8c3a3770ec9897637b8` (short `276673a`, tag `release-5.2`).

**Closed at the M8 gate (task 113, 2026-12-01).** Every one of the 294 rows is
now assessed against Typezilla as **done**, **partial**, **missing** or
**not applicable**, with the evidence and any gap recorded in the fragment
cell. Closure here means "assessed and explicitly justified", not "all done":
the residual gaps are listed under [Assessment progress](#assessment-progress)
and are accepted as non-blocking release limitations.

## Fragment summary

| Fragment                                                   | Scope                                                                                                                                         | Stable ID prefix              | Rows                      | Owning task source                                                 |
| ---------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------- | ------------------------- | ------------------------------------------------------------------ |
| [bugzilla-5.2-cgi.md](bugzilla-5.2-cgi.md)                 | Root `*.cgi` scripts, `email_in.pl`, and user setting definitions from `Bugzilla/Install.pm` `SETTINGS()`                                     | `CGI-*`, `SET-*`              | 68 (51 CGI + 17 settings) | Fragment columns, referencing plan task numbers                    |
| [bugzilla-5.2-params.md](bugzilla-5.2-params.md)           | Every parameter definition in `Bugzilla/Config/*.pm`, grouped by panel in sortkey order                                                       | `<panel>-<n>` (e.g. `core-1`) | 103                       | Owning task 8 for all parameters; feature task noted where obvious |
| [bugzilla-5.2-schema.md](bugzilla-5.2-schema.md)           | Every table defined by `Bugzilla::DB::Schema` `ABSTRACT_SCHEMA`, with per-table line numbers                                                  | numbered `1..n`               | 76                        | Owning milestone/task derived from schema and importer tasks       |
| [bugzilla-5.2-webservices.md](bugzilla-5.2-webservices.md) | Every public method in `Bugzilla/WebService/*.pm` (`PUBLIC_METHODS`) and every REST route in `Bugzilla/WebService/Server/REST/Resources/*.pm` | class + method name           | 47                        | Pinned to tasks 34/35/36 (see caveat below)                        |
| **Total**                                                  |                                                                                                                                               |                               | **294**                   |                                                                    |

Caveat from the WebService fragment: flag-type administration is task **37**
in the plan, but the fragment's ownership was pinned to tasks 34/35/36, so
`FlagType` is carried under 35 and should be reassigned to 37 when the matrix
is closed (task 113).

## Scope definitions

- **CGI fragment** — every root `*.cgi` script in the 5.2 tree, the
  `email_in.pl` CLI processor, and every user setting installed by
  `Bugzilla/Install.pm` `SETTINGS()` (dynamic-legal-value settings subclassed
  in `Bugzilla/User/Setting/{Skin,Lang,Timezone}.pm`; the obsolete
  `per_bug_queries` setting is deleted at install and not inventoried).
  Modes/actions are listed only where obvious from action-parameter dispatch.
- **Params fragment** — every parameter definition across the
  `Bugzilla/Config/*.pm` panels, in `editparams.cgi` presentation (sortkey)
  order. `Common.pm` contains only checker functions and defines no panel.
- **Schema fragment** — every table in `ABSTRACT_SCHEMA`
  (`Bugzilla/DB/Schema.pm`), with exact file:line references.
- **WebService fragment** — the wire contract shared by XML-RPC, JSON-RPC and
  REST: each module's `PUBLIC_METHODS` plus the REST route patterns from each
  resource's `_rest_resources`. Internal helper modules (`Constants.pm`,
  `Server.pm`, `Util.pm`) have no public methods and are excluded from counts.

## M1–M8 task index (from `docs/plans/pv3-019-parallel-plan.md`)

Fragments reference task numbers; this index summarizes which milestones own
the assessment and implementation work. Full task text is in the plan.

### M0 — Specification and harnesses (tasks 1–7)

Task 1 defines this matrix (inventory of every 5.2 CGI page, `editparams`
parameter, database table, WebService method, `email_in` behavior and user
setting, one row each with done/partial/missing status and owning task number).
The four fragments are task 1's mechanical inventory output; the status
assessment per row remains outstanding. Tasks 2–7 are the contract/fidelity
harnesses and recon scouts that feed later milestones.

### M1 — Security and data model (tasks 8–21)

Visibility (`canSeeBug`), account security, MFA, attachments, importer M1 and
the M1 schema/migration. Milestone gate: task 21 (includes a matrix update).

### M2 — Admin configuration (tasks 22–44)

Parameter registry and effects, `editvalues`, `editworkflow`, admin CRUD,
groups/users, flag types, custom fields, sanity check, importer M2. Milestone
gate: task 44.

### M3 — Bug features (tasks 45–63)

Time tracking, See Also, comment features, moving/closing, bug editing,
dependency tree/graph, attachment tools (patch viewer/interdiff), importer M3.
Milestone gate: task 63.

### M4 — Search, lists and reports (tasks 64–82)

Advanced search/quicksearch, buglist and its formats, `report.cgi`, charts,
standard reports, request queue, user pages/preferences, importer M4.
Milestone gate: task 82.

### M5 — Mail (tasks 83–94)

Mail preferences/headers, component watching/digests, email-in, whines,
importer M5. Milestone gate: task 94.

### M6 — API contracts (tasks 95–107)

REST `bug` contract, other REST resources, XML-RPC, JSON-RPC and real
clients, auth parity, shared service layer. Milestone gate: task 107.

### M7 — Importer and XML completeness (tasks 108–112)

Importer completeness against 5.0/5.2 dumps, full 5.2 DTD XML export and
`importxml`. Milestone gate: task 112.

**Verified at the M7 gate (2026-11-30).** The 5.2 reference-dump fidelity harness
is 18/18 (all core entities plus See Also, time tracking, comment tags, whines,
`watch`, email/profile settings, saved-search shares, series and last visits).
`GET /bug/:idOrAlias/export.xml` emits the full `show.xml.tmpl` DTD document
(attachment data/flags included), and `--from-xml` imports that document by
resolving names/emails against the target DB, idempotently. `bz_schema` remains
unverified and is left to task 113; CGI/WebService row statuses are unchanged by
this note.

### M8 — Final checks (tasks 113–118)

Task 113 closes this parity matrix (every row done or explicitly justified).
Tasks 114–118: security audit, performance benchmark, documentation, perf
fixes and the final gate.

## Owning milestone/task explanation

- The **CGI fragment** assigns each script/setting one or more plan task
  numbers in the _Owning task(s)_ column; tasks resolve to milestones via the
  index above (e.g. task 35 → M2 admin CRUD, task 98 → M6 JSON-RPC and real
  clients). One row (`CGI-047` `testagent.cgi`) has no owning task — it is
  QA-only test surface with no parity task.
- The **params fragment** is uniformly owned by task 8's scope (the matrix
  itself); implementation ownership is task 22 (parameter registry tests), 31
  (shared registry), 33 (parameters API and `/admin/params`), and 43
  (remaining parameter effects), with feature tasks noted per row where the
  controlling feature is obvious.
- The **schema fragment** assigns each table to a milestone schema task
  (task 14 M1, task 30 M2, task 53 M3, task 72 M4, task 88 M5) or to the
  milestone importer / admin task that owns it.
- The **WebService fragment** maps its 47 methods to tasks 34, 35 and 36
  (see the FlagType→37 caveat above); endpoint-level CGI rows for
  `rest.cgi`/`jsonrpc.cgi`/`xmlrpc.cgi` are owned by M6 tasks 95–105.

## Assessment progress

Rows assessed so far, by milestone gate:

- **M1 (task 21) — 10 rows assessed (2 done, 8 partial):**
  - Schema fragment: `attachments` (#11, partial), `profiles` (#33, partial),
    `login_failure` (#46, partial), `tokens` (#47, partial), `bug_group_map`
    (#52, done), `user_api_keys` (#76, partial).
  - CGI fragment: `createaccount.cgi` (CGI-007, done), `relogin.cgi`
    (CGI-035, partial), `token.cgi` (CGI-048, partial), `userprefs.cgi`
    (CGI-049, partial — account/MFA and apikey portions only).
- **M6 (task 107) — WebService REST rows assessed by contract replay:**
  `Bugzilla` `extensions`/`last_audit_time`/`parameters`/`time`/`timezone`/
  `version`; `Classification.get`; `Component.create`; `Group.create`/`get`/
  `update`; `Product.create`/`get`/`get_accessible_products`/
  `get_enterable_products`/`get_selectable_products`/`update`; `User.create`/
  `get`/`login`/`logout`/`update`/`valid_login`; `BugUserLastVisit.get`/
  `update`; and the `Bug` REST rows exercised by
  `test/contract/fixtures/rest/bug/*` (`get`, `search`, `create`, `update`,
  `comments`, `add_comment`, `attachments`, `add_attachment`, `history`,
  `search_comment_tags`, `update_comment_tags`, `fields`, `legal_values`).
  Statuses in `bugzilla-5.2-webservices.md` record the fixture evidence.
  Transport-only methods (`render_comment`, `update_tags`,
  `offer_account_by_email`, `possible_duplicates`, `update_see_also`) and the
  flag-type rows remain open or partial.
- **M8 (task 113) — all remaining rows assessed.** The M8 pass resolved every
  `pending matrix assessment` cell in the four fragments and refreshed stale
  in-progress statuses from M2–M7.

### M8 closure counts

| Fragment           | Rows    | Done    | Partial | Missing | Deferred / N/A    |
| ------------------ | ------- | ------- | ------- | ------- | ----------------- |
| CGI + settings     | 68      | 30      | 34      | 2       | 1 deferred, 1 N/A |
| Parameters         | 103     | 102     | 1       | 0       | 0                 |
| Schema tables      | 76      | 60      | 11      | 5       | 0                 |
| WebService methods | 47      | 41      | 3       | 3       | 0                 |
| **Total**          | **294** | **233** | **49**  | **10**  | **2**             |

### Accepted non-blocking gaps

- **Parameters** — all 102 behavioral parameters are registered, validated and
  effect-tested (`paramEffects/*.test-int.ts`); `utf8_collate` is the only
  informational read-only parameter.
- **User settings** — `timezone` and `email_format` are applied; the remaining
  per-user preferences are stored, validated and displayed but several are not
  yet consulted by the UI/mailer (`display_quips`, `comment_sort_order`,
  `csv_colsepchar`, `zoom_textareas`, `state_addselfcc`, `skin`, `lang`,
  `quote_replies`, `comment_box_position`, `quicksearch_fulltext`,
  `requestee_cc`, `bugmail_new_prefix`, `possible_duplicates`). This is the
  largest residual area and is recorded as a preference-effect limitation, not
  a data-loss or security issue.
- **Admin UI** — `editvalues`, `editworkflow`, `editsettings` and parts of
  component/version/milestone edit/delete are REST-complete but lack dedicated
  web pages; the product page covers create/list for components, versions and
  milestones.
- **Transport-only WebService methods** — `render_comment`, `update_tags`,
  `offer_account_by_email`, `possible_duplicates` and `update_see_also` are
  absent from XML-RPC/JSON-RPC; all REST equivalents that clients use are
  covered. Flag-type update is native `PATCH` rather than the `/rest/v1` `PUT`
  alias.
- **Schema/audit** — no central admin `audit_log` or `profiles_activity`
  table, no per-user `profile_search` last-query row, no Bugzilla free-form
  bug tags (`tag`/`bug_tag`), no `bz_schema` version gate, and no TheSchwartz
  tables (replaced by typed durable queue rows). Each is justified in place.
- **Legacy CGI** — `page.cgi` static pages, `search_plugin.cgi` (OpenSearch)
  and `testagent.cgi` are not implemented; all are explicitly out of scope.

## Status of this index

This document is an index. The matrix was closed at the M8 gate (task 113):
every row in the four fragments carries a done/partial/missing determination,
and the residual gaps above are the explicit, non-blocking justifications.
