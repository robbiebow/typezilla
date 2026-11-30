# Bugzilla 5.2 Parity Matrix — Index

This is the index page for the Bugzilla 5.2 parity matrix. It links the four
completed inventory fragments, records scope and row counts, and maps rows to
their owning milestone and task in `docs/plans/pv3-019-parallel-plan.md`.

**Reference source of truth:** `/tmp/bugzilla-5.2` (Bugzilla 5.2), commit
`276673ab67562bd27676d8c3a3770ec9897637b8` (short `276673a`, tag `release-5.2`).

**Important — the matrix is not closed.** The fragments are mechanical
inventories only. Every row marked `pending matrix assessment` still requires a
Typezilla assessment of **done / partial / missing** before the matrix can be
considered closed (closure is task 113 in the plan). A handful of WebService
rows are pre-marked `partial` because an obvious existing `/rest/v1` compat
route exists in `apps/server/src/routes/compat.ts`; that parity is unverified
and those rows likewise still require proper assessment. Separately, the M1
gate (task 21) has assessed the M1 security/data-model rows listed under
[Assessment progress](#assessment-progress) below; those rows are marked
`done`/`partial` with evidence and do not need reassessment, but the remaining
~280 rows are still open.

## Fragment summary

| Fragment | Scope | Stable ID prefix | Rows | Owning task source |
|---|---|---|---|---|
| [bugzilla-5.2-cgi.md](bugzilla-5.2-cgi.md) | Root `*.cgi` scripts, `email_in.pl`, and user setting definitions from `Bugzilla/Install.pm` `SETTINGS()` | `CGI-*`, `SET-*` | 68 (51 CGI + 17 settings) | Fragment columns, referencing plan task numbers |
| [bugzilla-5.2-params.md](bugzilla-5.2-params.md) | Every parameter definition in `Bugzilla/Config/*.pm`, grouped by panel in sortkey order | `<panel>-<n>` (e.g. `core-1`) | 103 | Owning task 8 for all parameters; feature task noted where obvious |
| [bugzilla-5.2-schema.md](bugzilla-5.2-schema.md) | Every table defined by `Bugzilla::DB::Schema` `ABSTRACT_SCHEMA`, with per-table line numbers | numbered `1..n` | 76 | Owning milestone/task derived from schema and importer tasks |
| [bugzilla-5.2-webservices.md](bugzilla-5.2-webservices.md) | Every public method in `Bugzilla/WebService/*.pm` (`PUBLIC_METHODS`) and every REST route in `Bugzilla/WebService/Server/REST/Resources/*.pm` | class + method name | 47 | Pinned to tasks 34/35/36 (see caveat below) |
| **Total** | | | **294** | |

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
  numbers in the *Owning task(s)* column; tasks resolve to milestones via the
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
- **All other rows remain pending matrix assessment** (including the rest of
  the M1-owned schema rows such as `attach_data`, `logincookies`, `groups`,
  `group_control_map`, `user_group_map`, `profile_search` and
  `profiles_activity`), and the pre-marked `partial` WebService rows still
  require proper verification.

This is a progress snapshot, not matrix closure; task 113 still owns closing
every remaining row.

## Status of this index

This document is an index only. It does not close the matrix: only the M1-gate
rows listed under [Assessment progress](#assessment-progress) have been
assessed against Typezilla, and all other `pending matrix assessment` rows in
the fragments still require a Typezilla done/partial/missing determination
before task 113 can close them.
