# Typezilla security audit (pv3 M8 task 114)

Read-only review of every permission path and `canSeeBug` call site, performed
2026-12-01 against commit `45741e3` plus the M8 matrix-closure changes. TDD was
used for the one code change: a failing integration test was added first, then
the fix, then the test went green.

## Permission model under review

| Layer                 | Location                                               | Responsibility                                                                                                    |
| --------------------- | ------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------- |
| Pure visibility       | `packages/shared/src/permissions/bugVisibility.ts`     | `canSeeBug` = product controls AND (all mandatory bug groups OR reporter/CC override)                             |
| Product visibility    | `packages/shared/src/permissions/index.ts`             | `canSeeProduct`, `canEditBug`, `canConfirmBug`, `canSeeComment`                                                   |
| Effective memberships | `apps/server/src/repositories/permissionRepository.ts` | direct + regexp + transitive `GroupInheritance` closure, `strict_isolation`, `or_groups`, insider/editbugs checks |
| Session/API identity  | `apps/server/src/middleware/auth.ts`                   | API key, `X-Bugzilla-API-Key`, compat query key/token, session cookie, env auth                                   |
| Admin gate            | `apps/server/src/routes/adminGuard.ts`                 | `requireAdmin` membership in the `admin` group                                                                    |
| Request policy        | `apps/server/src/middleware/siteParams.ts`             | `requirelogin`, `shutdownhtml`, `websocket_email_filter`, HSTS/SSL redirects                                      |

## `canSeeBug` call sites

`canSeeBug` itself is called only from `canViewBugRow`
(`permissionRepository.ts`), which is the single semantic choke point. Every
caller of `canViewBugRow` / `canViewBug` / `bugGroupVisibilityCondition` was
reviewed:

| Call site                                                                                          | Surface                               | Verdict                                                                                                      |
| -------------------------------------------------------------------------------------------------- | ------------------------------------- | ------------------------------------------------------------------------------------------------------------ |
| `routes/rest.ts` (`authorizeBug`, `getBug`, attachment get, history, comments, activity)           | `/rest` API                           | enforced (404, no existence leak)                                                                            |
| `routes/compat.ts`, `services/bugService.ts`                                                       | `/rest/v1`, XML-RPC, JSON-RPC         | enforced through `authorizeBug` before every bug/comment/attachment read/write                               |
| `routes/features/attachmentTools.ts`                                                               | diff/interdiff/tools                  | enforced via `assertAttachmentVisible`; anonymous content only on the configured attachment base host        |
| `routes/xmlExport.ts` → `bugExportRepository.ts`                                                   | DTD XML export                        | enforced; private comments/attachment flags insider-only, time-tracking group-gated                          |
| `repositories/bugRepository.ts` (`compileBugWhere`, `listBugs`, `getBug`, activity, update guards) | search, list, CSV, feeds, reports     | enforced in the shared where-compiler (`getVisibleProductIds` + `bugGroupVisibilityCondition` + `or_groups`) |
| `repositories/reportRepository.ts`, `timeTrackingRepository.ts`                                    | grouped/tabular/time reports          | reuse `compileBugWhere`                                                                                      |
| `repositories/standardReportRepository.ts`, `seriesRepository.ts`                                  | duplicates/weekly/series              | per-row `canViewBugRow` / product visibility, owner-visibility snapshot semantics                            |
| `repositories/requestQueueRepository.ts`                                                           | flag request queue                    | per-row `canViewBugRow` + private-attachment insider gate                                                    |
| `repositories/userListRepository.ts`                                                               | my bugs/votes/requests                | per-row `canViewBugRow`                                                                                      |
| `repositories/commentRepository.ts`                                                                | private comments, work time, tagging  | insider + time-group + tagger-group gates                                                                    |
| `repositories/attachmentRepository.ts`                                                             | attachment metadata/bytes/edits       | bug visibility + insider + author/editor gates                                                               |
| `repositories/dependencyRepository.ts`                                                             | dependency tree/graph                 | every returned node visibility-checked; actor must see the source bug                                        |
| `repositories/bugUserLastVisitRepository.ts`                                                       | last-visit API                        | `canViewBugRow`                                                                                              |
| `emailIn/process.ts`                                                                               | inbound mail create/update/attachment | actor must see the target bug; private attachments insider-only                                              |
| `notifications/bugmail.ts`                                                                         | every recipient                       | per-recipient `canViewBugRow`; private-content digest recipients re-checked at flush                         |
| `repositories/massChangeRepository.ts`                                                             | mass change                           | per-bug `applyBugUpdate` guard (fix below)                                                                   |

## Findings

### Critical — fixed: write paths did not enforce per-bug group visibility

`applyBugUpdate` enforced `canEditBug` from product group controls but did not
check whether the actor could **see** the bug. A logged-in user with edit
rights on the product who was not a member of a mandatory `BugGroup` could
update a restricted bug by guessing its id (`PUT /rest/bug/:id`,
`POST /rest/bug/mass-change`, and any other `applyBugUpdate` caller), and the
response then disclosed the bug.

- Regression tests (red first) in
  `apps/server/test/integration/bugGroupsRead.test-int.ts`:
  - non-member `PUT` → **404** and the row is unchanged;
  - group member `PUT` → 200.
- Fix: `applyBugUpdate` loads the bug's groups and returns
  `NotFoundError` before any mutation when `canViewBugRow` is false. Existing
  reporter/CC accessibility overrides and `or_groups` still apply because the
  guard uses the shared `canViewBugRow` semantics.

### Low — observations, no change required

1. `GET /rest/user/:email` (authenticated) discloses `isActive` and `createdAt`
   for an exact address. It is rate-limited and email addresses are masked when
   `webservice_email_filter` is on. Accepted: Bugzilla's user lookup behaves
   comparably.
2. `search_comment_tags` searches tag names across all bugs but requires
   membership in `comment_taggers_group`; it returns tag strings only, not bug
   data. This matches 5.2's autocomplete contract.
3. Transport-only XML-RPC/JSON-RPC methods are absent (see the parity matrix),
   which reduces attack surface rather than adding to it.

## Verified controls

- **Authentication:** bcrypt password verification with a dummy hash for
  unknown users (timing), API keys stored as SHA-256 hashes, revoked keys
  refused, disabled accounts blocked at session resolution and at every auth
  provider.
- **Session cookie:** `httpOnly`, `sameSite=strict`, `secure` in production,
  `cookiepath`/`cookiedomain` honoured, `rememberlogin` controls persistence.
- **Authorization:** admin-only routes call `requireAdmin`; impersonation
  requires admin and records the actor; stopping impersonation is only possible
  from an impersonation session.
- **Rate limiting:** global per-user/per-IP limiter; `/health` exempt;
  `inbound_proxies` controls forwarded-IP trust.
- **Parameter and secret handling:** `type p` parameters are masked on read and
  a masked write is treated as unchanged.
- **Mail:** recipients are visibility-checked, private digests re-check
  insider membership at flush time, and queued mail is claimed atomically.
- **SSRF/command:** the dependency graph uses an admin-configured local binary
  path with `spawn` arguments (no shell); the release check honours
  `proxy_url`.
- **Output safety:** XML export escapes values; patch rendering is
  script-free; error envelopes do not include stack traces.

## Residual risk

The residual risks are the accepted non-blocking gaps recorded in
`docs/parity/bugzilla-5.2-matrix.md` (no central admin `audit_log`, no
`profiles_activity`; transport-only RPC methods missing). None bypasses a
permission check on an implemented surface.
