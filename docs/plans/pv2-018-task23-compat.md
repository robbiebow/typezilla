# pv2-018 Task 23 — Bugzilla REST v1 compatibility layer

Implementation record for the compat layer built on the task-8 recon
(`pv2-018-extension-compat-recon.md`). Existing contracts stay green: the current
`/rest/*` response shapes (M8 envelope, list envelope, 201-on-create) are **not**
changed — the compat surface is additive.

- **Base path:** `/rest/v1` (chosen over bare `/rest/*` aliases because every
  cheap-alias path already collides with an existing route; see recon §7.1/§3.1.1).
- **Code:** `apps/server/src/routes/compat.ts` (routes, registered from `app.ts`)
  plus `apps/server/src/routes/compatAdapters.ts` (pure mapping functions,
  unit-tested in `apps/server/test/unit/compatAdapters.test.ts`).
- **Tests:** `apps/server/test/integration/compatRest.test-int.ts`.
- All `/rest/v1/*` routes are hidden from the OpenAPI document (`HIDDEN`) so the
  documented surface and the `openapi.test-int.ts` contract remain the current one.

## 1. Auth (Bugzilla credential forms)

`resolveUser` (`apps/server/src/middleware/auth.ts`) now accepts, in order:

1. `Authorization: ApiKey <key>` (unchanged),
2. `X-Bugzilla-API-Key: <key>` header,
3. `Bugzilla_api_key=<key>` or `Bugzilla_token=<key>` query parameters,
4. the `sid` session cookie (unchanged).

All forms resolve through the same API-key/session repositories as before. A
malformed `Authorization` header still short-circuits to unauthenticated
(pre-existing semantics, unchanged). `Bugzilla_token` accepts the same key
material as `Bugzilla_api_key` (see §2 — the login token _is_ an API key here).

## 2. login / logout / valid_login

| Route                                                                 | Auth     | Response                                                                                                        |
| --------------------------------------------------------------------- | -------- | --------------------------------------------------------------------------------------------------------------- |
| `GET\|POST /rest/v1/login` (`login`/`password` as query or JSON body) | public   | `{id, token}` — `token` is a freshly minted API key (name `bugzilla-rest-v1-login`); also sets the `sid` cookie |
| `GET /rest/v1/logout`                                                 | public   | `{ok: true}`; deletes the `sid` session if a cookie was sent                                                    |
| `GET /rest/v1/valid_login`                                            | required | `{id}`                                                                                                          |

## 3. Bug routes and response shapes

| Route                                                                        | Response shape                                                                                                          |
| ---------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------- |
| `GET /rest/v1/bug` (`limit`, `offset`, `quicksearch`)                        | `{bugs: [...], total_matches}`                                                                                          |
| `GET /rest/v1/bug/:id` (id or alias)                                         | `{bugs: [bug]}`                                                                                                         |
| `POST /rest/v1/bug`                                                          | `{id}` (201 — deviation, see §5)                                                                                        |
| `PUT /rest/v1/bug/:id`                                                       | `{bugs: [{id, changes: {field: {removed, added}}}]}` — `changes` derived from the `BugActivity` rows this update writes |
| `GET /rest/v1/bug/:id/comment`                                               | `{bugs: {"<id>": {comments: [...]}}}`                                                                                   |
| `POST /rest/v1/bug/:id/comment` (`comment`/`text`, `is_private`/`isPrivate`) | `{id}` (201)                                                                                                            |
| `GET /rest/v1/bug/:id/attachment`                                            | `{bugs: {"<id>": [attachment...]}}`                                                                                     |
| `POST /rest/v1/bug/:id/attachment` (multipart part `file`)                   | `{ids: [...]}` (201)                                                                                                    |
| `PUT /rest/v1/bug/:id/attachment/:aid` (`is_obsolete`/`isObsolete`)          | bare Bugzilla attachment object (obsolete toggle alias of `PUT /rest/attachment/:id`)                                   |
| `GET /rest/v1/bug/:id/history`                                               | `{bugs: [{id, history: [{when, who, changes: [{field_name, removed, added, attach_id}]}]}]}`                            |

**Field mapping** (camelCase → snake_case, `customFields` flattened to `cf_*`):
`reporterEmail→creator`, `assigneeEmail|assignee→assigned_to`,
`qaContactEmail→qa_contact`, `duplicateOfId→dupe_of`, `votesTotal→votes`,
`createdAt→creation_time`, `updatedAt→last_change_time`, `hardware→platform`,
`os→op_sys`, `productId|componentId|versionId|targetMilestoneId→product|component|
version|target_milestone` (replaced by resolved names on `GET /rest/v1/bug/:id`;
the list keeps numeric ids/mixed column values). Timestamps are ISO strings.
Unknown keys are snake-cased generically (`myVote→my_vote`, `deadline`, …), never
dropped from responses.

**Input mapping** (`fromBugzillaBugInput`): `assigned_to`, `qa_contact`, `dupe_of`,
`target_milestone` (numeric id) map to the camelCase patch keys; top-level `cf_*`
keys un-flatten into `customFields`; `product`/`component`/`version` accept names
(resolved against the product scope) or numeric ids; everything else is dropped.
Keywords must already exist (same rule as `POST /rest/bug`).

**History grouping heuristic:** `BugActivity` rows carry no transaction id, so one
history entry = consecutive rows by the same actor within 1s (`HISTORY_GROUP_WINDOW_MS`).

## 4. cc / votes adapters, product / user / field

| Route                                     | Behavior                                                                                                                       |
| ----------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------ |
| `PUT /rest/v1/bug/:id/cc` `{cc: [...]}`   | replaces the CC list; `{changes: {cc: {added, removed}}}`                                                                      |
| `PUT /rest/v1/bug/:id/votes` `{votes: n}` | `n>0` → `castVote(count=n)`, `n=0` → `removeVote`; `{changes: {votes: {added, removed}}}` (count deltas)                       |
| `GET /rest/v1/product`                    | `{products: [{id, name, votes_per_user, votes_to_confirm, components/versions/milestones: [{id, name}]}]}` (visibility-scoped) |
| `GET /rest/v1/product/:id`                | `{products: [product]}`                                                                                                        |
| `GET /rest/v1/user/:idOrEmail`            | `{users: [{id, name, email, can_login}]}` — numeric param = id, otherwise email                                                |
| `GET /rest/v1/field/bug`                  | `{fields: [{id, name, display_name, description, type, is_custom: true, is_active, values}]}` (custom fields only)             |

## 5. Intentional deviations (documented, not chased)

1. **Error envelope unchanged:** `{error: true, code: <HTTP status>, message}` —
   not Bugzilla's `{code: <BWCA code>, message}` without `error`. The Bugzilla
   error-code space is out of scope (would break the M8 envelope contract).
2. **201 on create:** `POST /rest/v1/bug`, `.../comment`, `.../attachment` return
   201 with the Bugzilla body shapes (Bugzilla returns 200). Preserved from the
   current API; a strict status-checking client is the known casualty.
3. **Multipart part name stays `file`** (M8 contract), not Bugzilla's `attachment`.
4. **`real_name`, `estimated_time`, `remaining_time`, `actual_time`, `see_also`,
   `url` absent** — no such columns; omitted from user/bug shapes.
5. **`GET /rest/v1/bug` listing** supports `limit`/`offset`/`quicksearch` only;
   Bugzilla's per-field query params (`product`, `status`, `creation_time`, …) are
   not mapped (the `chart`/saved-search superset stays Typezilla-only).
   `total_matches` is always present (Bugzilla omits it when not truncated).
6. **Comment listing** is capped at the repository default page (50) — no
   `limit`/`offset` passthrough on the compat route.
7. **`target_milestone`/`dupe_of` updates accept numeric ids only** (name lookup
   for milestones not implemented); changing `product`/`component`/`version` on
   update is rejected (`400`) — the repository has no move-bug path.
8. **`/rest/v1/bug/:id/attachment/:aid` supports the `is_obsolete` toggle only**
   (no attachment metadata edits/flags subresource).
9. **Login mints an API key per call** (name `bugzilla-rest-v1-login`); keys are
   never auto-revoked. The returned `token` is a Typezilla API key, not a Bugzilla
   login token — `Bugzilla_token` accepts it as key material.
10. **System-field catalog absent** from `/rest/v1/field/bug` (custom fields only).
11. **Bulk update (`PUT /rest/bug` with `ids`)** explicitly out of scope.
12. **Full product/component/classification/group CRUD**, whine/saved-search/watch/
    preferences/keyword/flag-type/report/CSV/vote/flag supersets remain Typezilla
    routes outside `/rest/v1` (no Bugzilla 5.0 REST equivalent).

## 6. Test/verification record

- `apps/server/test/unit/compatAdapters.test.ts` — 25 tests (red first: module missing).
- `apps/server/test/integration/compatRest.test-int.ts` — 26 tests (red first: 404s).
- Regression: full integration suite `corepack pnpm test:integration` → 78 files /
  1314 tests passed (includes `restApi`, `authMiddleware`, `productRoutes`,
  `groupRoutes`, `authRoutes`, `authRepository`, `openapi`, `userLocale`).
- `corepack pnpm test` (unit) → 90 files / 1162 tests passed.
- `corepack pnpm typecheck` → clean.
