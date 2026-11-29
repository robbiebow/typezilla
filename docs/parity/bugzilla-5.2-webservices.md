# Bugzilla 5.2 WebService Method Inventory (M0 task 1c)

**Source of truth**: `/tmp/bugzilla-5.2` at `release-5.2`, commit `276673a`.
**Scope**: every public method in `Bugzilla/WebService/*.pm` and every REST route declared in
`Bugzilla/WebService/Server/REST/Resources/*.pm`.
**Exclusions**: no Typezilla recon beyond a single read of existing `/rest/v1` compat route
declarations; no tests, no code changes.

Public methods are taken from each module's `PUBLIC_METHODS` constant, which is the contract
shared by XML-RPC, JSON-RPC and REST (`Bugzilla/WebService/Server/*` dispatch). REST routes are
taken from each resource's `_rest_resources` array; the route patterns below are copied verbatim
(minus the `^`/`$` anchors) and shown as Bugzilla's `/rest/v1` suffix.

## Owning-task mapping (plan `docs/plans/pv3-019-parallel-plan.md`)

The task constrained ownership to tasks 34, 35 and 36. Mapping:

| Task | Plan role | WebService classes |
|---|---|---|
| 34 | `editvalues` / `editworkflow` (field + bug data surface) | `Bug`, `BugUserLastVisit`, `Bugzilla` |
| 35 | Admin CRUD (classifications, components, flag types, products) | `Classification`, `Component`, `FlagType`, `Product` |
| 36 | Groups / users admin | `Group`, `User` |

Note: flag-type administration is task **37** in the plan; because this inventory was pinned to
34/35/36, `FlagType` is carried under 35 (the nearest admin-CRUD task) and should be reassigned to
37 when the matrix is closed (task 113).

## Status legend

- **pending matrix assessment** — default; not yet compared to Typezilla.
- **partial** — an obvious existing `/rest/v1` compat route for the same method exists in
  `apps/server/src/routes/compat.ts`; parity is unverified.

## Summary

| Class | Public methods | Owning task |
|---|---|---|
| `Bugzilla::WebService::Bug` | 18 | 34 |
| `Bugzilla::WebService::BugUserLastVisit` | 2 | 34 |
| `Bugzilla::WebService::Bugzilla` | 6 | 34 |
| `Bugzilla::WebService::Classification` | 1 | 35 |
| `Bugzilla::WebService::Component` | 1 | 35 |
| `Bugzilla::WebService::FlagType` | 3 | 35 |
| `Bugzilla::WebService::Product` | 6 | 35 |
| `Bugzilla::WebService::Group` | 3 | 36 |
| `Bugzilla::WebService::User` | 7 | 36 |
| **Total** | **47** | |

Modules with no public API methods (internal helpers only): `Bugzilla/WebService/Constants.pm`,
`Bugzilla/WebService/Server.pm`, `Bugzilla/WebService/Util.pm`. Their subs are not part of the
wire contract and are listed for completeness in the last section.

---

## Bugzilla::WebService::Bug

Reference: `Bugzilla/WebService/Bug.pm` (`PUBLIC_METHODS` at line 64).
REST resource: `Bugzilla/WebService/Server/REST/Resources/Bug.pm`.

| Method | REST route (as declared) | Owning task | Typezilla status |
|---|---|---|---|
| `add_attachment` | `POST /bug/([^/]+)/attachment` | 34 | done — M6 REST replay covers multipart JSON upload |
| `add_comment` | `POST /bug/([^/]+)/comment` | 34, 47 | done — M6 REST replay covers creation; task 47 covers native Markdown fields |
| `attachments` | `GET /bug/([^/]+)/attachment`, `GET /bug/attachment/([^/]+)` | 34 | done — M6 REST replay covers list/get with field projection |
| `comments` | `GET /bug/([^/]+)/comment`, `GET /bug/comment/([^/]+)` | 34, 47 | done — M6 REST replay covers comments; task 47 covers tags/private filtering |
| `create` | `POST /bug` | 34 | done — M6 REST replay and both real clients create bugs |
| `fields` | `GET /field/bug`, `GET /field/bug/([^/]+)` | 34 | done — M6 REST replay covers system field projection |
| `get` | `GET /bug/$`, `GET /bug/([^/]+)` | 34 | done — M6 REST replay covers the recorded 5.2 bug shape |
| `history` | `GET /bug/([^/]+)/history` | 34 | done — M6 REST replay covers `new_since` |
| `legal_values` | `GET /field/bug/([^/]+)/values`, `GET /field/bug/([^/]+)/([^/]+)/values` | 34 | done — M6 REST replay covers the non-select-field 400 contract |
| `possible_duplicates` | — (JSON-RPC/XML-RPC only) | 34 | partial — REST dispatch contract pinned (400); transport method remains open |
| `render_comment` | — (JSON-RPC/XML-RPC only) | 34 | pending matrix assessment |
| `search` | `GET /bug` | 34 | done — M6 REST replay covers summary filter, limit/offset and include_fields |
| `search_comment_tags` | `GET /bug/comment/tags/([^/]+)` | 34 | done — M6 REST replay covers substring and limit |
| `update` | `PUT /bug/([^/]+)` | 34 | done — M6 REST replay covers See Also delta and update responses |
| `update_attachment` | `PUT /bug/attachment/([^/]+)` | 34 | partial — route exists; not exercised by an M6 fixture |
| `update_comment_tags` | `PUT /bug/comment/([^/]+)/tags` | 34 | done — M6 REST replay covers add and return |
| `update_see_also` | — (JSON-RPC/XML-RPC only) | 34 | partial — REST `see_also` delta pinned; transport-only method remains open |
| `update_tags` | — (JSON-RPC/XML-RPC only) | 34 | pending matrix assessment |

Non-public subs in the same file (not wire methods): `_legal_field_values`, `_translate_comment`,
`_bug_to_hash`, `_user_to_hash`, `_attachment_to_hash`, `_flag_to_hash`, `_add_update_tokens`.

## Bugzilla::WebService::BugUserLastVisit

Reference: `Bugzilla/WebService/BugUserLastVisit.pm` (`PUBLIC_METHODS` at line 21).
REST resource: `Bugzilla/WebService/Server/REST/Resources/BugUserLastVisit.pm`.

| Method | REST route (as declared) | Owning task | Typezilla status |
|---|---|---|---|
| `get` | `GET /bug_user_last_visit/(\d+)` | 34 | done — M6 REST replay pins the reference 100500 envelope |
| `update` | `POST /bug_user_last_visit/(\d+)` | 34 | done — M6 REST replay covers visit recording |

## Bugzilla::WebService::Bugzilla

Reference: `Bugzilla/WebService/Bugzilla.pm` (`PUBLIC_METHODS` at line 33; `LOGIN_EXEMPT` at line 23).
REST resource: `Bugzilla/WebService/Server/REST/Resources/Bugzilla.pm`.

| Method | REST route (as declared) | Owning task | Typezilla status |
|---|---|---|---|
| `extensions` | `GET /extensions` | 34 | done — M6 REST replay |
| `last_audit_time` | `GET /last_audit_time` | 34 | done — M6 REST replay |
| `parameters` | `GET /parameters` | 34 | done — M6 REST replay (projected, secrets masked) |
| `time` | `GET /time` | 34 | done — M6 REST replay |
| `timezone` | `GET /timezone` | 34 | done — M6 REST replay |
| `version` | `GET /version` | 34 | done — M6 REST replay |

## Bugzilla::WebService::Classification

Reference: `Bugzilla/WebService/Classification.pm` (`PUBLIC_METHODS` at line 24).
REST resource: `Bugzilla/WebService/Server/REST/Resources/Classification.pm`.

| Method | REST route (as declared) | Owning task | Typezilla status |
|---|---|---|---|
| `get` | `GET /classification/([^/]+)` | 35 | done — M6 REST replay (products + dotted projection) |

## Bugzilla::WebService::Component

Reference: `Bugzilla/WebService/Component.pm` (`PUBLIC_METHODS` at line 22).
REST resource: `Bugzilla/WebService/Server/REST/Resources/Component.pm`.

| Method | REST route (as declared) | Owning task | Typezilla status |
|---|---|---|---|
| `create` | `POST /component` | 35 | done — M6 REST replay (plus duplicate error 1200) |

## Bugzilla::WebService::FlagType

Reference: `Bugzilla/WebService/FlagType.pm` (`PUBLIC_METHODS` at line 24).
REST resource: `Bugzilla/WebService/Server/REST/Resources/FlagType.pm`.

| Method | REST route (as declared) | Owning task | Typezilla status |
|---|---|---|---|
| `create` | `POST /flag_type` | 35 (plan: 37) | pending matrix assessment |
| `get` | `GET /flag_type/([^/]+)`, `GET /flag_type/([^/]+)/([^/]+)` | 35 (plan: 37) | pending matrix assessment |
| `update` | `PUT /flag_type/([^/]+)` | 35 (plan: 37) | pending matrix assessment |

## Bugzilla::WebService::Product

Reference: `Bugzilla/WebService/Product.pm` (`PUBLIC_METHODS` at line 30).
REST resource: `Bugzilla/WebService/Server/REST/Resources/Product.pm`.

| Method | REST route (as declared) | Owning task | Typezilla status |
|---|---|---|---|
| `create` | `POST /product` | 35 | done — M6 REST replay |
| `get` | `GET /product`, `GET /product/([^/]+)` | 35 | done — M6 REST replay (criteria-required + projection) |
| `get_accessible_products` | `GET /product_accessible` | 35 | done — M6 REST replay |
| `get_enterable_products` | `GET /product_enterable` | 35 | done — M6 REST replay |
| `get_selectable_products` | `GET /product_selectable` | 35 | done — M6 REST replay |
| `update` | `PUT /product/([^/]+)` | 35 | done — M6 REST replay (is_open delta) |

## Bugzilla::WebService::Group

Reference: `Bugzilla/WebService/Group.pm` (`PUBLIC_METHODS` at line 23).
REST resource: `Bugzilla/WebService/Server/REST/Resources/Group.pm`.

| Method | REST route (as declared) | Owning task | Typezilla status |
|---|---|---|---|
| `create` | `POST /group` | 36 | done — M6 REST replay |
| `get` | `GET /group` | 36 | done — M6 REST replay |
| `update` | `PUT /group/([^/]+)` | 36 | done — M6 REST replay (description delta) |

## Bugzilla::WebService::User

Reference: `Bugzilla/WebService/User.pm` (`PUBLIC_METHODS` at line 33).
REST resource: `Bugzilla/WebService/Server/REST/Resources/User.pm`.

| Method | REST route (as declared) | Owning task | Typezilla status |
|---|---|---|---|
| `create` | `POST /user` | 36 | done — M6 REST replay |
| `get` | `GET /user`, `GET /user/([^/]+)` | 36 | done — M6 REST replay covers groups and field projection |
| `login` | `GET /login` | 36 | done — M6 REST replay and real clients |
| `logout` | `GET /logout` | 36 | done — M6 REST replay |
| `offer_account_by_email` | — (JSON-RPC/XML-RPC only) | 36 | pending matrix assessment |
| `update` | `PUT /user/([^/]+)` | 36 | done — M6 REST replay (full_name delta) |
| `valid_login` | `GET /valid_login` | 36 | done — M6 REST replay (login/password validation) |

---

## Transport surface notes

- `PUBLIC_METHODS` is the single source for XML-RPC (`xmlrpc.cgi`) and JSON-RPC (`jsonrpc.cgi`)
  dispatch, so every method above must exist on both transports in addition to the REST route
  shown.
- Methods marked “JSON-RPC/XML-RPC only” have no `_rest_resources` entry in 5.2 and therefore must
  **not** be exposed as REST routes.
- `Bugzilla::WebService::Bugzilla` sets `LOGIN_EXEMPT => {parameters, timezone, version}`; the
  other three global methods require login.
- `Bugzilla::WebService::Bug` defines `PUBLIC_METHODS` plus helper constants `PRODUCT_SPECIFIC_FIELDS`,
  `DATE_FIELDS`, `BASE64_FIELDS`, `READ_ONLY`, `ATTACHMENT_MAPPED_SETTERS`,
  `ATTACHMENT_MAPPED_RETURNS`; these affect parameter handling but are not separate methods.

## Modules with no public API methods

| Module | Subs | Notes |
|---|---|---|
| `Bugzilla/WebService/Constants.pm` | `REST_STATUS_CODE_MAP`, `WS_DISPATCH` | constants/dispatch table only |
| `Bugzilla/WebService/Server.pm` | `handle_login`, `datetime_format_inbound`, `datetime_format_outbound`, `bz_etag` | server-side helpers |
| `Bugzilla/WebService/Util.pm` | `extract_flags`, `filter`, `filter_wants`, `taint_data`, `_delete_bad_keys`, `validate`, `translate`, `params_to_objects`, `fix_credentials` | shared validation/filtering helpers |

## REST resource files and their route counts

| Resource file | Route patterns paired | Methods mapped |
|---|---|---|
| `Resources/Bug.pm` | 14 | `search`, `create`, `get`, `update`, `comments`, `add_comment`, `search_comment_tags`, `update_comment_tags`, `history`, `attachments`, `add_attachment`, `update_attachment`, `fields`, `legal_values` |
| `Resources/BugUserLastVisit.pm` | 2 | `get`, `update` |
| `Resources/Bugzilla.pm` | 6 | `version`, `extensions`, `timezone`, `time`, `last_audit_time`, `parameters` |
| `Resources/Classification.pm` | 1 | `get` |
| `Resources/Component.pm` | 1 | `create` |
| `Resources/FlagType.pm` | 3 | `create`, `get`, `update` |
| `Resources/Group.pm` | 2 | `get`, `create`, `update` |
| `Resources/Product.pm` | 5 | `get_accessible_products`, `get_enterable_products`, `get_selectable_products`, `get`, `create`, `update` |
| `Resources/User.pm` | 6 | `login`, `logout`, `valid_login`, `get`, `create`, `update` |
