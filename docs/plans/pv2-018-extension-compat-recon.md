# pv2-018 Task 8 — Extension / REST compatibility recon

Read-only recon for **Task 23** (Bugzilla REST v1 compat layer) and **Task 18**
(hooks registry). No implementation or test files were modified.

- **Repo state:** Typezilla HTTP surface as of this recon.
- **Method:** `graphify query` / `graphify explain` first, then raw reads only of the
  line ranges the graph located.
- **Bugzilla reference:** `Bugzilla::WebService::*` REST v1 as shipped by **Bugzilla 5.0**
  (`/rest/...`). Where a shape is remembered rather than verified against a live 5.0
  instance it is marked ⚠️ **verify**. Nothing below is a substitute for pointing a
  compat test at a real 5.0 instance before gold-plating.

---

## 1. Current HTTP surface (authoritative line numbers)

### 1.1 `/rest/*` in `apps/server/src/routes/rest.ts` (786 lines total)

`restRoutes()` is declared at **L193**. Plugin-scoped auth hook at **L196**
(`app.addHook('onRequest', requireAuth)`), multipart registered at **L195**.

| Method          | Path                                      | Decl line   | Handler call (line)                                                |
| --------------- | ----------------------------------------- | ----------- | ------------------------------------------------------------------ |
| GET             | `/rest/bug`                               | 206         | `listBugs` (208), `paginated`                                      |
| GET             | `/rest/bug/:id`                           | 220         | `getBug` (221), accepts int **or alias**                           |
| GET             | `/rest/bug.csv`                           | 225         | `listBugs`/`runSavedSearch`; `text/csv`, `hide: true`              |
| GET             | `/rest/report`                            | 245         | `runReport` (249)                                                  |
| POST            | `/rest/bug`                               | 258         | `createBug` (261) + `withKeywords`/`withCustomFields`/`withMyVote` |
| PUT             | `/rest/bug/:id`                           | 268         | `updateBug` (275) + same three decorators                          |
| GET             | `/rest/bug/:id/comment`                   | 284         | `listComments` (288)                                               |
| POST            | `/rest/bug/:id/comment`                   | 294         | `addComment` (299)                                                 |
| PUT             | `/rest/bug/:id/comment/:commentId`        | 304         | `editComment` (315)                                                |
| GET             | `/rest/flag-type`                         | 320         | `listFlagTypes` (328)                                              |
| POST            | `/rest/flag-type`                         | 332         | `createFlagType` (334)                                             |
| PUT             | `/rest/attachment/:id`                    | 338         | `markObsolete`/`unmarkObsolete` (350) — body `{isObsolete}`        |
| GET             | `/rest/user/:email`                       | 355         | inline `prisma.user.findUnique`, `decodeURIComponent`              |
| GET             | `/rest/bug/:id/attachment`                | 368         | `listAttachments` (372)                                            |
| POST            | `/rest/bug/:id/attachment`                | 377         | `createAttachment` (384), multipart part `file`                    |
| GET             | `/rest/attachment/:id`                    | 393         | `getAttachment` (394) — raw bytes                                  |
| GET             | `/rest/bug/:id/flag`                      | 404         | `listFlags` (408)                                                  |
| POST            | `/rest/bug/:id/flag`                      | 413         | `setFlag` (420)                                                    |
| DELETE          | `/rest/bug/:id/flag/:flagId`              | 425         | `clearFlag` (437)                                                  |
| GET             | `/rest/bug/:id/dependency`                | 447         | `getDependencies` (451)                                            |
| POST            | `/rest/bug/:id/dependency`                | 456         | `addDependency` (469)                                              |
| DELETE          | `/rest/bug/:id/dependency/:blockerId`     | 475         | `removeDependency` (485)                                           |
| GET             | `/rest/bug/:id/cc`                        | 491         | `listCc` (495)                                                     |
| POST            | `/rest/bug/:id/cc`                        | 500         | `addCc` (506) — one email per call                                 |
| DELETE          | `/rest/bug/:id/cc/:email`                 | 512         | `removeCc` (518)                                                   |
| GET             | `/rest/bug/:id/vote`                      | 524         | `getVoteState` (528)                                               |
| POST            | `/rest/bug/:id/vote`                      | 533         | `castVote` (544), 201 if created else 200                          |
| DELETE          | `/rest/bug/:id/vote`                      | 550         | `removeVote` (554)                                                 |
| GET/POST/DELETE | `/rest/keyword[/:id]`                     | 559/564/570 | **hidden**; admin for writes                                       |
| GET/POST        | `/rest/field/custom`                      | 576/583     | **hidden**; custom-field CRUD, not Bugzilla's `/rest/field/bug`    |
| GET             | `/rest/field/custom/applicable`           | 588         | **hidden**                                                         |
| PUT/DELETE      | `/rest/field/custom/:id`                  | 599/606     | **hidden**                                                         |
| POST            | `/rest/field/custom/:id/option`           | 612         | **hidden**                                                         |
| PUT/DELETE      | `/rest/field/custom/:id/option/:optionId` | 619/631     | **hidden**                                                         |
| GET             | `/rest/bug/:id/history`                   | 639         | `listActivity` (650)                                               |
| GET/POST        | `/rest/saved-search`                      | 655/667     | paginated / create                                                 |
| GET             | `/rest/saved-search/:id/run`              | 686         | `runSavedSearch` (236 also)                                        |
| DELETE          | `/rest/saved-search/:id`                  | 702         |                                                                    |
| GET/POST/DELETE | `/rest/whine[/:id]`                       | 711/717/723 |                                                                    |
| GET/POST/DELETE | `/rest/user/watch[/:userId]`              | 731/736/754 | ⚠️ collides semantically with `/rest/user/:email`                  |
| GET/PUT         | `/rest/user/preferences`                  | 763/769     |                                                                    |

### 1.2 `/rest/*` in `apps/server/src/routes/products.ts`

| Method | Path                               | Line | Notes                                                                |
| ------ | ---------------------------------- | ---- | -------------------------------------------------------------------- |
| GET    | `/rest/product`                    | 15   | **hidden**; `{data, total}`, includes components/versions/milestones |
| POST   | `/rest/product`                    | 25   | **hidden**, admin; upserts `Unclassified` classification             |
| PUT    | `/rest/product/:id`                | 51   | **hidden**, admin; body is `votePolicySchema` only                   |
| GET    | `/rest/product/:id/group`          | 62   | **hidden**, admin; `{data,total}` of control rows                    |
| PUT    | `/rest/product/:id/group/:groupId` | 85   | **hidden**, admin                                                    |

### 1.3 Non-`/rest` in `apps/server/src/routes/auth.ts`

| Method | Path                 | Line                           |
| ------ | -------------------- | ------------------------------ |
| POST   | `/auth/register`     | 20                             |
| POST   | `/auth/activate`     | 25                             |
| POST   | `/auth/login`        | 31                             |
| POST   | `/auth/logout`       | 43                             |
| GET    | `/auth/me`           | 50 (`preHandler: requireAuth`) |
| POST   | `/auth/api-keys`     | 52                             |
| DELETE | `/auth/api-keys/:id` | 58                             |

`/health` at `app.ts:67` (`hide: true`). `/groups*` at `groups.ts:10-26` (no `/rest` prefix).

---

## 2. Cross-cutting shape deltas (the expensive ones)

These affect **every** endpoint, so Task 23 must decide on them before aliasing paths.

### 2.1 Error envelope — incompatible code space

- **This server** (`middleware/errorEnvelope.ts:14`): `{ error: true, code: <HTTP status>, message }`,
  status from `toStatus()` (**L18-27**); 5xx messages masked; unmatched routes get
  `{error:true, code:404, message:'route not found'}` from `setNotFoundHandler` (**L58**).
- **Bugzilla REST 5.0** returns `{"code": <bugzilla error code>, "message": "..."}`
  where `code` is BWCA-style (e.g. `101` invalid login, `102` no such user, `51` invalid
  param, `100` bug does not exist) ⚠️ **verify** exact numbers — and **no** `error: true` key.
- **Delta:** `code` currently equals the HTTP status; Bugzilla clients branch on the
  Bugzilla code. Cheap partial alias: keep `error`/`code`/`message`, add a Bugzilla
  `code` mapping (`toBugzillaCode(error)`), since existing tests assert the current
  envelope (`envelope()` helper, `restApi.test-int.ts:30`). Full removal of `error`
  and remapping `code` breaks M8 contract tests — treat as **intentional deviation**
  unless Task 23 also updates those tests (`/` decision needed, see §6).

### 2.2 List envelope — `{data,total,limit,offset}` vs `{bugs:[...]}`

- **This server** (`routes/schemas.ts:115-123` `paginatedResponseSchema`):
  `{ data: [...], total, limit, offset }`. Used by bug list, comments, attachments,
  flags, history, saved-search run.
- **Bugzilla 5.0**: `{ bugs: [...], faults?: [...], total_matches?: n }`; only
  `bugs`/`comments`/`attachments`/`products`/`users`/`groups`/`fields` wrappers —
  always a **named** array, and `total_matches` appears only when a limit truncated.
- **Delta:** key name + absence of `total`/`limit`/`offset` under those names.
  A compat layer can re-wrap cheaply (`{bugs: data, total_matches: total}`) without
  touching repositories.

### 2.3 Field naming — camelCase vs Bugzilla snake_case

- **This server** `bugSchema` (`schemas.ts:21-50`): `productId`, `componentId`, `versionId`,
  `reporterEmail`, `assigneeEmail`, `qaContactEmail`, `targetMilestoneId`, `duplicateOfId`,
  `votesTotal`, `myVote`, `everconfirmed`, `createdAt`, `updatedAt`, `deadline` (ISO),
  `customFields` (a **nested object**, not `cf_*` flat keys).
- **Bugzilla**: `product`, `component`, `version`, `creator`, `assigned_to`, `qa_contact`,
  `target_milestone`, `dupe_of`, `votes`, `creation_time`, `last_change_time`,
  `op_sys`, `platform`, `is_open`, `cf_<name>` at top level, `depends_on`, `blocks`,
  `cc`, `flags`, `see_also`, `url`, `estimated_time`/`remaining_time`/`actual_time`.
- **Delta:** large, mechanical (a pure mapping function over the existing row).
  `hardware`/`os` here vs `platform`/`op_sys` is a **rename**, not a gap.
  `customFields: {name: value}` → `cf_name: value` is a flatten.
- Note `bugRowSchema` (`schemas.ts:54-58`) is `.passthrough()` and already emits flat
  `cf_*` keys for variable-column list rows — the closest thing to Bugzilla shape that
  already exists. This is the best anchor for list-shape parity.

### 2.4 Auth — `ApiKey` header vs Bugzilla token/key params

- **This server** `middleware/auth.ts:11-19 resolveUser`: `Authorization: ApiKey <key>`
  → `resolveApiKeyUser`, else `sid` cookie → `resolveSessionUser`. `requireAuth` (**L22**)
  throws `UnauthorizedError('authentication required')` → 401 via envelope.
- **Bugzilla 5.0**: `Bugzilla_api_key` / `X-Bugzilla-API-Key` header, or `Bugzilla_token`
  query param, or HTTP Basic / `X-Bugzilla-Login` + `X-Bugzilla-Password` ⚠️ **verify**
  which of these 5.0 honors (the API-key form definitely exists).
- **Delta:** cheap alias = accept `X-Bugzilla-API-Key` header and `Bugzilla_api_key`/
  `Bugzilla_token` query params in `resolveUser`. Single insertion point, ~6 lines,
  no test churn. **Recommended as the cheapest high-value alias.**

### 2.5 Login — `/rest/login` does not exist

- **This server**: `POST /auth/login` (`auth.ts:31-41`) sets an httpOnly `sid` cookie and
  returns `{ user }`. No body returned token usable as a Bearer/API key.
- **Bugzilla 5.0**: `GET|POST /rest/login?login=&password=` → `{ id, token }` **plus**
  `Bugzilla_login`/`Bugzilla_logincookie` cookies; `restrict_login` param controls cookies.
  `GET /rest/logout`, `GET /rest/valid_login` also exist.
- **Delta:** need (a) a `/rest/login` + `/rest/logout` alias, (b) a _token_ in the body.
  `createApiKey` already exists (`auth.ts:52`, `repositories/authRepository.ts`) so the
  token can be minted without new persistence. **Cheap-ish alias** — the only new logic
  is minting/returning an API key on login. `valid_login` is a trivial alias of `/auth/me`.

---

## 3. Endpoint-by-endpoint matrix vs Bugzilla 5.0 REST v1

Verdict legend: **[A]** cheap alias (path and/or response re-wrap, no repository change) ·
**[D]** intentional deviation (document, do not chase) · **[G]** real gap (needs new behavior).

| Bugzilla 5.0 REST                                                                                                           | This server                                                                | Δ                                                                                                                                                                 | Verdict                                                                                                                       |
| --------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------- |
| `GET                                                                                                                        | POST /rest/login`→`{id, token}`                                            | `POST /auth/login` → `{user}` + `sid` cookie                                                                                                                      | path, verb, body token                                                                                                        | **[A]** add alias returning `{id, token}` (mint API key)          |
| `GET /rest/logout`                                                                                                          | `POST /auth/logout` (`auth.ts:43`)                                         | path + verb                                                                                                                                                       | **[A]**                                                                                                                       |
| `GET /rest/valid_login` → `{id}`                                                                                            | `GET /auth/me` (`auth.ts:50`)                                              | path                                                                                                                                                              | **[A]**                                                                                                                       |
| `GET /rest/bug` → `{bugs:[], total_matches?}`                                                                               | **L206** → `{data,total,limit,offset}`                                     | wrapper key                                                                                                                                                       | **[A]** re-wrap to `{bugs, total_matches}`                                                                                    |
| `POST /rest/bug` → `{id}`                                                                                                   | **L258** → 201 + full `bugSchema`                                          | status 201 vs 200, body shape                                                                                                                                     | **[A]** response adapter `{id}`; 201→200 is a shape choice — note it                                                          |
| `PUT /rest/bug` (bulk, `ids`)                                                                                               | —                                                                          | absent                                                                                                                                                            | **[D]** bulk update is deliberately out of scope (no repository bulk path)                                                    |
| `GET /rest/bug/{id}` → `{bugs:[bug]}`                                                                                       | **L220** → bare `bugSchema`                                                | array wrapper, field names (§2.3)                                                                                                                                 | **[A]** wrapper + field map                                                                                                   |
| `PUT /rest/bug/{id}` → `{bugs:[{id,changes}]}`                                                                              | **L268** → bare `bugSchema`                                                | wrapper + `changes` delta                                                                                                                                         | **[A]** `changes` is derivable from `activity` already returned by `updateBug` (`bugRepository.ts:275`)                       |
| `GET /rest/bug/{id}/comment` → `{bugs:{id:{comments:[]}}}`                                                                  | **L284** → `{data,total,limit,offset}`                                     | double-nested keying                                                                                                                                              | **[A]** (mechanical)                                                                                                          |
| `POST /rest/bug/{id}/comment` → `{id}`                                                                                      | **L294** → 201 + `commentSchema`                                           | body                                                                                                                                                              | **[A]**                                                                                                                       |
| `PUT /rest/bug/{id}/comment/{cid}` / `/rest/bug/comment/{cid}`                                                              | **L304** (only the nested form)                                            | Bugzilla's flat form missing                                                                                                                                      | **[D]** flat form is 2020+; 5.0 has no comment edit at all                                                                    |
| `GET /rest/bug/{id}/attachment` → `{bugs:{id:[…]}}`                                                                         | **L368** → `{data,…}`                                                      | wrapper                                                                                                                                                           | **[A]**                                                                                                                       |
| `POST /rest/bug/{id}/attachment` → `{ids:[…]}`                                                                              | **L377** → 201 `{id}`                                                      | `ids` array, multipart field names (`attachment` vs `file`)                                                                                                       | **[A]** for `ids`; multipart part name is a **[D]** (document `file`)                                                         |
| `GET /rest/attachment/{id}` → raw bytes                                                                                     | **L393** raw bytes                                                         | —                                                                                                                                                                 | **already compatible**                                                                                                        |
| `GET                                                                                                                        | PUT                                                                        | DELETE /rest/bug/{id}/attachment/{aid}`                                                                                                                           | —                                                                                                                             | absent (obsolete toggled via **L338** `PUT /rest/attachment/:id`) | **[A]** alias `PUT /rest/bug/:id/attachment/:aid` → same handler |
| `GET /rest/bug/{id}/history` → `{bugs:[{history:[{when,who,changes:[]}]}]}`                                                 | **L639** → `{data: activitySchema[]}`                                      | flat activity rows vs nested `history`/`changes`                                                                                                                  | **[A]** regroup; `recordActivity` already stores field/old/new (`repositories/activity.ts:39`)                                |
| `GET /rest/user/{id_or_email}` → `{users:[{id,name,email,can_login,real_name}]}`                                            | **L355** `GET /rest/user/:email` → bare `userSchema`                       | param kind (email only), `users` wrapper, `real_name` missing (no such column)                                                                                    | **[A]** wrapper + numeric-id lookup; `real_name` = **[D]** (no column)                                                        |
| `GET /rest/user` (`?ids=`/`?match=`)                                                                                        | —                                                                          | absent                                                                                                                                                            | **[D]** (or thin alias if a compat test needs it)                                                                             |
| `PUT /rest/user/{id}`                                                                                                       | —                                                                          | absent                                                                                                                                                            | **[D]** no profile-edit repository path                                                                                       |
| `GET /rest/group` → `{groups:[]}`                                                                                           | `GET /rest/product/:id/group` (`products.ts:62`, admin-only, control rows) | different semantics                                                                                                                                               | **[D]**                                                                                                                       |
| `POST/PUT /rest/group`                                                                                                      | `POST /groups` (`groups.ts:10`) — **no `/rest` prefix**                    | path + body                                                                                                                                                       | **[A]** path alias (admin)                                                                                                    |
| `GET /rest/product` → `{products:[…]}`                                                                                      | `products.ts:15` → `{data,total}`, **hidden from OpenAPI**                 | wrapper                                                                                                                                                           | **[A]** (also un-hide it for compat)                                                                                          |
| `GET /rest/product/{id}`                                                                                                    | `products.ts:51` is **PUT only**                                           | missing GET                                                                                                                                                       | **[A]** trivial                                                                                                               |
| `POST/PUT /rest/product/{id}` (full product incl. components/versions)                                                      | `products.ts:25/51` (policy fields only)                                   | partial                                                                                                                                                           | **[D]**                                                                                                                       |
| `GET /rest/component` / `POST /rest/component`                                                                              | — (`Component` rows only via Prisma/import)                                | absent                                                                                                                                                            | **[D]** or **[G]** if a 5.0 client needs it                                                                                   |
| `GET /rest/field/bug` → `{fields:[]}`                                                                                       | `GET /rest/field/custom` (**L576**, admin-only, custom fields only)        | different resource: Bugzilla lists _all_ fields                                                                                                                   | **[A]** partial — map `customFieldRepository.listCustomFields` to `fields` with `cf_` names; system-field entries are **[D]** |
| `GET /rest/classification`                                                                                                  | — (classification upserted ad hoc in `products.ts:29`)                     | absent                                                                                                                                                            | **[D]**                                                                                                                       |
| flags via `PUT /rest/bug/{id}` `flags:[…]`                                                                                  | `/rest/bug/:id/flag` CRUD (**L404-437**) is our own invention              | **Bugzilla has no `/flag` subresource** ⚠️ **verify**                                                                                                             | **[D]** keep; add `flags` to the bug mapping so reads look right                                                              |
| cc via `PUT /rest/bug/{id}/cc {cc:[…]}`                                                                                     | POST/DELETE per-email (**L500/L512**)                                      | verb + body vs path-param                                                                                                                                         | **[A]** thin adapter over `addCc`/`removeCc` loop; returns `{changes:{cc:{added,removed}}}`                                   |
| votes via `PUT /rest/bug/{id}/votes {votes:n}`                                                                              | `POST/DELETE /rest/bug/:id/vote` (**L533/L550**)                           | path plural + body                                                                                                                                                | **[A]**                                                                                                                       |
| `GET /rest/bug/{id}/see_also`, `?ctype=csv`, `?ctype=rss`                                                                   | `/rest/bug.csv` (**L225**), `/rest/report` (**L245**)                      | different mechanism                                                                                                                                               | **[D]** document as typezilla extensions                                                                                      |
| `GET /rest/bug_user_last_visit/{id}`                                                                                        | —                                                                          | absent                                                                                                                                                            | **[D]**                                                                                                                       |
| `/rest/saved-search*`, `/rest/whine*`, `/rest/user/watch*`, `/rest/user/preferences*`, `/rest/keyword*`, `/rest/flag-type*` | **L655-786**                                                               | **no Bugzilla REST equivalent** (whines are a UI/`whine.pl` cron feature; watch list is a Bugzilla UI concept; flag types are admin UI only in 5.0 ⚠️ **verify**) | **[D]** — document as deliberate supersets                                                                                    |

### 3.1 Deltas that are _bugs waiting to happen_ (not just shape)

1. **`/rest/user/` param namespace is crowded.** `GET /rest/user/:email` (**L355**)
   coexists with `GET /rest/user/watch` (**L731**), `POST /rest/user/watch` (**L736**),
   `DELETE /rest/user/watch/:userId` (**L754**) and `GET|PUT /rest/user/preferences`
   (**L763/L769**). This _works_ — find-my-way gives static segments precedence over
   params, and `whineRoutes.test-int.ts:245-259` plus
   `openapi.test-int.ts:34-35` exercise it green. The risk is **forward-looking**:
   Bugzilla's `/rest/user/{id_or_email}` needs a numeric id to route to the same
   handler, so `:email` must either accept `/^\d+$/` (like `idOrAliasParams`, L94-96,
   already does for bugs) or a second `:id` route must be added — and two param routes
   on the same segment prefix will collide. Decide this **before** adding user aliases;
   do not register a new alias after L355 expecting order to save it.
2. **`/rest/bug/:id` accepts aliases** (`idOrAliasParams`, L94-96). Bugzilla's
   `/rest/bug/{id}` also accepts aliases ✅. But `/rest/bug/:id/comment` etc. use strict
   `idParams` (L91) — inconsistent; compat tests should not assume alias support on
   subresources.
3. **`/rest/bug/:id/vote` POST returns 201 on first vote, 200 after** (L544-546).
   Bugzilla has no equivalent; if aliased to `PUT /votes`, always return 200.
4. **`PUT /rest/bug/:id` body is a flat patch** (`updateBugBody`, L135-150), not
   Bugzilla's `{ids, ...fields}` or `{changes}` form. Bulk semantics must be rejected
   explicitly, not silently ignored.
5. **`customFields` in the update body is a nested object** (L149). Bugzilla sends
   `cf_*` top-level keys. The alias must un-flatten before calling `updateBug`.
6. **`/rest/flag-type` is public** (`L320`) while most admin resources are `HIDDEN`.
   Not a Bugzilla concern, but a compat layer that un-hides things should be deliberate.
7. **`POST /rest/bug` and `POST …/comment` return 201** (L258/L294); Bugzilla returns
   200 everywhere. Any strict client checking `response.status === 200` will fail.
   `restApi.test-int.ts` asserts 201 — so changing it is **not** free.

---

## 4. Extension-hook seams (the shortlist for Task 18)

There is **no extension system today** — `graphify query "extension plugin system hook"`
returns only `compilerOptions.plugins` in `apps/web/tsconfig.json`. So "extension hooks"
means _where a registry would be called_ so that Bugzilla-extension behaviours
(`bug_end_of_update`, `bugmail`, `request_*` web hooks) have a home. Ranked by
Bugzilla-extension fidelity and blast radius.

### Seam 1 — Web request/response interception  ★ primary

**Owning files:** `apps/server/src/app.ts`, `apps/server/src/routes/rest.ts`,
`apps/server/src/middleware/errorEnvelope.ts`.

- App-level `onRequest` at **`app.ts:55-57`** (rate limit) is explicitly documented as
  "registered as an app-level hook so it runs before the auth hook of any child plugin".
  This is the exact insertion point for a Bugzilla `request_*`-style before-hook.
- Plugin-scoped auth hook at **`rest.ts:196`** (`app.addHook('onRequest', requireAuth)`) —
  per-route-group interception.
- Response/error interception: **`errorEnvelope.ts:30-48`** `registerErrorEnvelope`
  (`setErrorHandler`) and **L49** `setNotFoundHandler`. A Bugzilla `response` filter
  (e.g. rewriting the envelope to `{code,message}`) hooks here, once, for every route.
- **Why here:** a single before/after pair at these three points covers the whole API
  with no per-route registration — matching Bugzilla's `Bugzilla::Hook` request filters.
- **Caveat:** Fastify hooks are ordered by registration; a hook registered in
  `buildApp` after `registerErrorEnvelope(app)` (**L66**) but before the route plugins
  (**L68-71**) runs first. Register the extension hook **between L66 and L68**.

### Seam 2 — Bug update before/after ★ primary

**Owning file:** `apps/server/src/repositories/bugRepository.ts`.

- `updateBug` at **L167**; the transaction body starts **L175**. The natural
  `bug_before_update` point is **after** the permission/transition validation
  (≈L179-222) and **before** the write loop (≈L233-270) — a veto there throws a typed
  error and rolls nothing back because nothing is written yet.
- The natural `bug_after_update` point is **after** the transaction resolves
  (**L275-278**, where `const { bug, activity } = result;`) and **before** the
  `sendBugMail` call at **L281-286** — `activity: ActivityChange[]` is the ready-made
  change set, so an extension gets exactly Bugzilla's `{field, old, new}` triples.
- Symmetric point for creates: `createBug` at **L71**, transaction ends **L117**; the
  `createBug` → mail path has no `sendBugMail` today (creation is silent), so an
  after-create hook has no existing mail side-effect to interleave with.
- **Note:** the per-field checklist comment at **L139-146** already names `updateBugBody`
  and `UPDATABLE_FIELDS` — a hook that mutates the patch should run after that checklist,
  i.e. inside `updateBug`, not in the route.

### Seam 3 — Mail before send ★ primary

**Owning files:** `apps/server/src/notifications/bugmail.ts`,
`apps/server/src/notifications/transport.ts`.

- `sendBugMail` at **`bugmail.ts:24`**; the recipient resolution, dedupe and
  opt-out filtering runs **L31-56**; subject/body are composed **L58-61**; the transport
  is resolved lazily **L63-65** (`await import('./transport')` — deliberately so a
  per-file transport mock applies even when the module is cached) and the send loop is
  **L66**.
- A `mail_before_send` hook (Bugzilla's `bugmail` hook) belongs **after L56** (recipients
  final) and **before L58** if it may mutate recipients/subject, or immediately before
  **L66** if it only observes. Bugzilla's `bugmail` hook gets `{bug, vars, ...}` and may
  cancel — so recommend the earlier point plus a return-value veto.
- `getTransport()` at **`transport.ts:30`** is the ultimate choke point (test capture
  vs SMTP) — a wrapper there intercepts _all_ outbound mail including whines.
- Call sites that must all funnel through it (they already do):
  `bugRepository.ts:283` (FIELD_CHANGE), `commentRepository.ts:72` (COMMENT),
  `attachmentRepository.ts:24` (ATTACHMENT), `flagRepository.ts:95` and **`:123`** (FLAG).
- **Second, separate seam:** whine mail does **not** use `sendBugMail` — it has its own
  `sendWhine` (`apps/server/src/whine/scheduler.ts:130`, module-private) and `whine/mail.ts`. Task 18's
  "localize mail" tests must cover both paths.

### Seam 4 — Comment create/update after

**Owning file:** `apps/server/src/repositories/commentRepository.ts`.

- `addComment` at **L61-76**: validate (L67), persist (L68-70), mail (L72-74).
  A `comment_after_create` hook belongs between L70 and L72.
- `editComment` at **L39**: a before-hook for the private-comment permission check
  would wrap **L44-49**, which currently throws `ForbiddenError` inline.
- Lower priority than 1-3 (Bugzilla extensions rarely hook comments independently of
  `bug_end_of_update`), but it is the cleanest place to test a veto with low risk.

### Seam 5 — Activity/history write (`recordActivity`)

**Owning file:** `apps/server/src/repositories/activity.ts:39`.

- Every user-visible change funnels here (`bugRepository`, `attachmentRepository`,
  `flagRepository`, `commentRepository`). A `record_before_insert` hook here gets a
  uniform `(tx, bugId, actorEmail, field, old, new)` signature for **all** mutations —
  the single best place for an "audit extension" and the cheapest seam to test,
  because it needs no transaction reasoning.
- **Risk:** it is inside `$transaction(tx)` callbacks everywhere, so a hook that awaits
  an external call holds a DB transaction open. Document that hooks here must be fast
  and may not write outside `tx`.

**Not recommended:** hooking `middleware/auth.ts:11 resolveUser` (hot path, runs twice:
once in the rate-limit `keyGenerator` at `app.ts:47-52` and once in `requireAuth`), or
`routes/rest.ts` per-handler (58 handlers = 58 registration sites).

---

## 5. Test setup (for Tasks 18 and 23)

- Runner: **Vitest**. Unit + integration share the repo root config; integration has its
  own config.
- Exact commands (root `package.json` scripts):
  - full unit suite: `corepack pnpm test` → `vitest run`
  - typecheck: `corepack pnpm typecheck` → `corepack pnpm -r exec tsc --noEmit`
  - integration: `corepack pnpm test:integration` →
    `corepack pnpm --filter @typezilla/server test:integration` →
    `vitest run --config vitest.config.integration.ts`
  - single file: `corepack pnpm --filter @typezilla/server exec vitest run test/integration/restApi.test-int.ts`
  - e2e: `corepack pnpm e2e` (Playwright, `apps/web`)
- Integration test pattern (`apps/server/test/integration/restApi.test-int.ts`):
  `buildApp()` in `beforeEach`, `app.close()` in `afterEach`, then
  `app.inject({method,url,headers,payload})` — **no listening port**. Auth via a real API
  key: `createApiKeyFor(user)` → `{ authorization: \`ApiKey ${key}\` }`(**L34-38**).
  Fixtures in`apps/server/test/helpers/fixtures.ts`: `createTaxonomy`, `createUser`,
  `insertBug`, `loginAs`, `addToGroup`, `setControl`, `createGroupRow`.
- The M8 contract is documented in the header comment at
  `restApi.test-int.ts:1-10` — envelope, list envelope, `quicksearch`/`columns`/`chart`
  conventions, flag body, multipart part name `file`. **Task 23 must not silently break
  these**; aliasing new paths keeps them green, changing existing paths does not.
- Neighbouring integration suites that a compat/response-shape change could break:
  `bugParityRest`, `bugParityCreate`, `bugParityUpdate`, `csvRoutes`, `customFieldRest`,
  `customFieldRoutes`, `openapi`, `rateLimit`, `authMiddleware`, `voteRoutes`, `voteSearch`,
  `keywords`, `whineRoutes`, `report`, `productRoutes`, `groupRoutes`, `full-suite`.

---

## 6. Recommendations (cheap aliases vs intentional deviations)

### Do cheaply (high value, low risk) — suggest Task 23 scope

1. **Auth aliases** in `middleware/auth.ts:11-19`: accept `X-Bugzilla-API-Key` header and
   `Bugzilla_api_key`/`Bugzilla_token` query params. ~6 lines, zero test churn.
2. **`/rest/login` + `/rest/logout` + `/rest/valid_login`** → alias onto
   `authRepository.login`/`logout`, returning `{id, token}` with a freshly minted API key.
3. **Response adapters** (a pure mapping module, no repository edits) that re-wrap
   `{data,total}` → `{bugs|comments|attachments|users|products: [...]}` and camelCase →
   snake_case, including `customFields` → `cf_*`.
4. **`PUT /rest/bug/:id` `changes`** derived from the `activity` array `updateBug`
   already returns (`bugRepository.ts:275`).
5. **cc / votes verb aliases**: `PUT|DELETE /rest/bug/:id/cc` with `{cc:[...]}`,
   `PUT /rest/bug/:id/votes` with `{votes:n}` — thin adapters over the existing
   `addCc`/`removeCc`/`castVote`/`removeVote`.
6. **`PUT /rest/bug/:id/attachment/:aid`** → the existing `PUT /rest/attachment/:id` handler.
7. **`GET /rest/product/:id`** and un-hiding `/rest/product`.
8. **Widen `/rest/user/:email` to accept numeric ids** (`§3.1` item 1) so
   `/rest/user/{id_or_email}` routes without a colliding second param route.

### Keep as intentional deviations (document, don't implement)

- Bugzilla's error `code` space and the absence of `error: true` (§2.1) — unless the M8
  envelope tests are deliberately revised.
- Bulk endpoints: `PUT /rest/bug` with `ids`, `POST /rest/bug/{id}/comment` batch.
- Full product/component/version/milestone CRUD; `/rest/classification`; `/rest/group` write
  semantics (our group controls are product-scoped).
- `/rest/field/bug` full system-field catalogue (we have custom fields only).
- `real_name` / `estimated_time` / `remaining_time` / `actual_time` / `see_also` / `url` —
  no such columns.
- Multipart part name `file` (M8 contract) rather than Bugzilla's `attachment`.
- 201-on-create statuses.
- Typezilla-only supersets: `/rest/saved-search*`, `/rest/whine*`, `/rest/user/watch*`,
  `/rest/user/preferences*`, `/rest/keyword*`, `/rest/flag-type*`, `/rest/report`,
  `/rest/bug.csv`, `/rest/bug/:id/vote`, `/rest/bug/:id/flag`.

### Explicitly out of scope (per the parallel plan)

Running real Bugzilla Perl extensions. Extension compatibility = REST v1 path/shape
parity + the internal hook seams in §4.

---

## 7. Open questions for the orchestrator / Task 23

1. Does the compat layer **replace** the current paths or **add** `/rest/v1`-prefixed
   aliases? Adding keeps 17 integration suites green; replacing needs test edits the
   plan did not budget for.
2. Is changing the error envelope (dropping `error: true`, remapping `code`) allowed to
   touch `restApi.test-int.ts:30` and `errors.test.ts`? If not, §2.1 is a deviation.
3. `rest.ts` is a Task 12 collision target. Task 23 should live in a **new** file
   (e.g. `apps/server/src/routes/compat.ts`) registered from `app.ts`, not in `rest.ts`.
4. Hook seam ordering for Task 18: Seam 1 (app-level `onRequest` between `app.ts:66`
   and `:68`) is the only point that covers borrowed response interception; confirm the
   registry is synchronous-or-fast there (rate limit already does async work in that
   position, so it is safe).
5. Whine mail (`whine/scheduler.ts:130`) bypasses `sendBugMail` entirely — Task 18's
   `onMailBeforeSend` must be wired in **two** places or explicitly scoped to bugmail only.

---

## 8. Task 23 outcome (implemented)

Implemented in `apps/server/src/routes/compat.ts` + `compatAdapters.ts` under the
**`/rest/v1`** base path (open question 1 resolved: additive aliases, current
`/rest/*` shapes untouched). See **`pv2-018-task23-compat.md`** for the route
matrix, response shapes, and the full intentional-deviation list (error envelope
and 201 statuses preserved per plan; open question 2 answered: envelope tests not
touched). Compat routes are OpenAPI-hidden so the M8 document contract stays green.
