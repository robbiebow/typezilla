# Typezilla Parallel Plan — Full Bugzilla Parity (pv2)

**Source**: Decomposed 2026-11 for execution with the `subagent` tool (parallelize-plan skill).
**Status**: Not started. No code changes have been made for any task below — recon only.

## Context for the executing session

- Project: `/home/robbie/apps/typezilla` (pnpm monorepo; `apps/server`, `apps/web`, `packages/shared`).
- Baseline: all planned milestones v1 M0–M14 and pv1 M1–M5 are done and green (1015 unit / 1268 integration / 39 e2e, typecheck clean). See `docs/STATUS.md`.
- Goal: close the 7 deliberately-deferred parity gaps — impersonation, XML import/export, localization, LDAP/RADIUS, old-assignee reassignment mail, multi-instance whining, Bugzilla extension/REST compatibility.
- **Read `docs/STATUS.md`, the project `AGENTS.md`, and `docs/plans/pv1-011-post-v1-brief.md` first** — they contain the conventions this plan follows:
  - Hand-written SQL migrations in `apps/server/prisma/migrations`, applied with `prisma migrate deploy`. Never `db push`.
  - Zod schemas in `packages/shared`; routes validate and return `{ error, code, message }` envelope.
  - Permission checks in repositories, not routes.
  - TDD: red first, never weaken tests.
- Test gates: `corepack pnpm test` (unit), `corepack pnpm test:integration` (real MySQL via mysql-memory-server), `corepack pnpm e2e` (Playwright), `corepack pnpm typecheck`. Inside a wave, run only touched files: `corepack pnpm vitest run <paths>`.
- This project has a graphify knowledge graph (`graphify-out/graph.json`): run `graphify query "<question>"` before grepping for codebase questions, `graphify path "<A>" "<B>"` for relationships, `graphify explain "<concept>"` for focused concepts. Include this rule in every subagent prompt that explores code. After modifying code, run `graphify update .`.

## Recon already done (paste into task prompts where noted)

- Auth: `apps/server/src/repositories/authRepository.ts` — `login()`, `logout()`, `resolveSessionUser()`, `resolveApiKeyUser()`, `AuthUser { id, email }`. Sessions in a `Session` table with hex ids, `SESSION_TTL_MS = 7 days`. Routes in `apps/server/src/routes/auth.ts`; `GET /auth/me` (preHandler `requireAuth` from `middleware/auth.ts`). Admin detection is group-based.
- Reassignment mail: `apps/server/src/notifications/recipients.ts` — `resolveRecipients()` takes a `BugForRecipients`; called from `bugRepository.updateBug()` with post-update state only (old assignee therefore never mailed). Unit tests: `apps/server/test/unit/recipients.test.ts`, `recipientsParity.test.ts`.
- Whine scheduler: `apps/server/src/whine/scheduler.ts` — `runDueWhines()`, `claimTick()`/`releaseTick()` (lock row), `sendWhine()`, `sendableRecipientEmails()` (respects `EmailPreference`), `startWhineScheduler()`, `whineEnabled()`. Single-instance by design.
- Importer: `apps/server/src/import/` (transform + writers; `transform/workflow.ts`, writer modules referenced from `importWriters*` tests). Idempotent re-runs via `ImportMap`. CLI tests at `apps/server/test/unit/import/cli.test.ts`.
- Web UI: `apps/web/src/app/{login,bugs,search,reports,whines,admin,profile,saved-searches,...}` — Next-style app dir. E2E helpers: `apps/web/e2e/helpers.ts` (`loginAs()`).
- Shared: `packages/shared/src/{schemas,permissions,search,workflow,whine,votes}`.
- No `TODO`/`not implemented` markers anywhere; no deferred review follow-ups outstanding.

## The plan

**Goal**: Close all 7 deferred parity gaps.
**Tasks**: 24 · **Waves**: 6

### Wave 1 (parallel — all red tests + recon; no two tasks touch the same file)

1. [agent:tester] **Impersonation API — red**
   - Task: Write failing tests: `POST /auth/impersonate` (admin-only; non-admin 403 envelope) creates an impersonation session recording the _actor_ user and the _target_ user, and `GET /auth/me` reports `impersonatedBy`. Include a test that mutations during impersonation write `BugActivity.actorEmail` as the actor, labelled as impersonating. Run `corepack pnpm vitest run apps/server/test/unit/impersonation.test.ts`; tests must fail because the behavior is missing. Follow existing unit-test style: mock `../../src/db` prisma, use `buildApp()` + `app.inject` (see `apps/server/test/unit/auth.login.test.ts`).
   - Files (new): `apps/server/test/unit/impersonation.test.ts`. If an integration test is warranted: `apps/server/test/integration/impersonation.test-int.ts`.

2. [agent:tester] **Old-assignee mail on reassignment — red**
   - Task: Write failing tests (style of `apps/server/test/unit/recipients.test.ts`) in a new file `apps/server/test/unit/recipientsReassign.test.ts`: `resolveRecipients()` accepts an old (pre-change) bug snapshot and includes the previous `assigneeEmail`/`qaContactEmail` on reassignment/QA change; recipients respect `EmailPreference` opt-outs; no duplicate mail when the field is unchanged; old assignee is not added when it equals the new one.
   - Files (new): `apps/server/test/unit/recipientsReassign.test.ts`.

3. [agent:tester] **Multi-instance whine claim — red**
   - Task: Write a failing integration test `apps/server/test/integration/whineMultiInstance.test-int.ts`: two `runDueWhines()` calls against the same due `WhineSchedule` (simulating two instances, two prisma connections if feasible, else sequential claims) result in exactly one send and one `lastRunAt` update; a stale claim (lock token older than a timeout) is reclaimable. Follow existing whine integration test patterns. Must fail because the current single-instance claim can double-run or lose ticks.
   - Files (new): `apps/server/test/integration/whineMultiInstance.test-int.ts`.

4. [agent:tester] **XML export — red**
   - Task: Write failing tests `apps/server/test/unit/xmlExport.test.ts`: `GET /bug/:idOrAlias/export.xml` returns valid Bugzilla-5-style XML (`<bug>` element with fields, comments, attachments, activity history); private comments hidden without insider permission; content-type `application/xml`; correct XML escaping of user data.
   - Files (new): `apps/server/test/unit/xmlExport.test.ts`.

5. [agent:tester] **XML import — red**
   - Task: Write failing unit tests `packages/shared/test/import/xml.test.ts`: a pure parser (to live in `packages/shared/src/import/xml.ts`) parses a Bugzilla XML export into the same entity shapes the M2 importer writers consume (bugs, comments, attachments, flags, CCs, dependencies, keywords); malformed XML and unknown entities surface as Zod-style validation errors.
   - Files (new): `packages/shared/test/import/xml.test.ts`.

6. [agent:tester] **Auth provider seam — red**
   - Task: Write failing tests `apps/server/test/unit/authProvider.test.ts`: `authenticate(email, password)` is behind an `AuthProvider` interface selected by config (`local` default); local register/login/resolveSessionUser behaviour unchanged; an unknown provider name fails config validation at boot (test the config validator).
   - Files (new): `apps/server/test/unit/authProvider.test.ts`.

7. [agent:tester] **Localization catalog — red**
   - Task: Write failing unit tests `packages/shared/test/i18n/t.test.ts`: `t(key, params, locale)` in `packages/shared/src/i18n/` with `en` fallback, missing-key fallback to the `en` string, `{param}` interpolation, and a `User.locale` Zod validation (enum of supported locales, default `en`).
   - Files (new): `packages/shared/test/i18n/t.test.ts`.

8. [agent:scout] **Extension/REST-compat inventory (read-only)**
   - Task: Map the current REST surface (`apps/server/src/routes/rest.ts`) against Bugzilla 5 REST API v1 (`/rest/login`, `/rest/bug` list/get/create/update, `/rest/attachment/...`, `/rest/user`, etc.). Identify extension-hook seams Bugzilla extensions rely on (web request/response interception, bug-update before/after, mail-before-send). Write findings to `docs/plans/pv2-018-extension-compat-recon.md`: endpoint deltas with line numbers, plus a shortlist of 3–5 hook seams and the files they'd live in, and which REST v1 endpoints are cheap to alias vs intentional deviations. Rule: run `graphify query "<question>"` before any grep or source read; read raw files only for lines the graph already located.
   - Files (new): `docs/plans/pv2-018-extension-compat-recon.md`.

### Wave 2 (depends on 1 — green for wave-1 behaviors; builders need their red tests to exist)

9. [agent:builder] **Impersonation API — green**
   - Task: Make task 1's tests pass: `authRepository.impersonate()`, route in `routes/auth.ts`, actor tracking into `BugActivity`. Conventions: permission checks in the repository, error envelope, hand-written SQL migration for the impersonation actor column/table (test the migration over a DB seeded at the prior migration, per project convention).
   - Files: `apps/server/src/repositories/authRepository.ts`, `apps/server/src/routes/auth.ts`, new migration.

10. [agent:builder] **Old-assignee mail — green**
    - Task: Make task 2's tests pass: snapshot the pre-update bug row in `updateBug`, pass it to `resolveRecipients`. No other behavior changes.
    - Files: `apps/server/src/notifications/recipients.ts`, `apps/server/src/repositories/bugRepository.ts`.

11. [agent:builder] **Multi-instance whine — green**
    - Task: Make task 3's tests pass: make `claimTick` an atomic conditional update (`UPDATE ... WHERE` token is NULL or stale) with a stale-claim timeout.
    - Files: `apps/server/src/whine/scheduler.ts`.

12. [agent:builder] **XML export — green**
    - Task: Make task 4's tests pass: export route + serializer reusing existing repository reads; escape XML entities (mirror the CSV-injection discipline from M4).
    - Files: `apps/server/src/routes/` (rest.ts or new `routes/xmlExport.ts`), new serializer module.

13. [agent:builder] **XML import — green**
    - Task: Make task 5's tests pass: parser in `packages/shared/src/import/xml.ts` + a `--from-xml` mode in the existing import CLI reusing M2 writers; idempotent re-runs preserved. If writer signatures drifted from the entity shapes, add a small adapter (note it in the report).
    - Files: `packages/shared/src/import/xml.ts`, `apps/server/src/import/`.

14. [agent:builder] **Localization catalog — green**
    - Task: Make task 7's tests pass: `t()` + `en` catalog + `User.locale` schema. If a migration is needed for `User.locale`, it is hand-written and tested per convention. (Localization of actual strings is Wave 3/4, not this task.)
    - Files: `packages/shared/src/i18n/`, user schema in `packages/shared`, migration if needed.

    ⚠️ **Task 6's builder (auth provider seam) is intentionally NOT in Wave 2** — task 9 rewrites `authRepository.ts`, and two writing tasks on one file in one wave is forbidden. The seam lands as task 19 in Wave 3, after task 9.

### Wave 3 (depends on 2)

15. [agent:tester] **Impersonation UI — red**
    - Task: Failing e2e test `apps/web/e2e/impersonation.spec.ts`: an admin page lists users and starts impersonation; an "impersonating" banner with a stop button appears while impersonating; stopping restores the admin session. Use `apps/web/e2e/helpers.ts` `loginAs()`.
    - Files (new): `apps/web/e2e/impersonation.spec.ts`.

16. [agent:tester] **LDAP provider — red**
    - Task: Failing unit tests `apps/server/test/unit/authLdap.test.ts`: an `LdapAuthProvider` — bind with a DN template, attribute lookup for email, group→role mapping, config schema validation; never the default provider; failure to bind returns the same `UnauthorizedError` as bad credentials (no account-existence leak).
    - Files (new): `apps/server/test/unit/authLdap.test.ts`.

17. [agent:tester] **Localize web UI — red**
    - Task: Failing tests: every user-visible string in `apps/web/src/app/**` pages resolves through `t()` (spot-check login, bug view, error alerts, admin pages); locale resolution prefers `User.locale` then `Accept-Language`, falling back to `en`.
    - Files (new): web test file(s) under `apps/web` following the existing web test pattern.

18. [agent:tester] **Localize mail + extension hooks — red** (needs scout report from task 8)
    - Task: (a) Failing tests: bugmail and whine subjects/bodies go through `t()` with the _recipient's_ locale. (b) Failing tests `apps/server/test/unit/hooks.test.ts` for a hooks registry (seams per the task-8 recon shortlist — e.g. `onBugBeforeUpdate`, `onBugAfterUpdate`, `onMailBeforeSend`) that can veto (throw a typed error) or mutate the payload.
    - Files (new): `apps/server/test/unit/hooks.test.ts`, mail-localization test file.

19. [agent:builder] **Auth provider seam — green** (task 6's implementation, moved after task 9)
    - Task: Make task 6's tests pass: extract the `AuthProvider` interface, `local` implementation wrapping the current bcrypt logic, config-driven selection in `config.ts`. Behavior for `local` unchanged.
    - Files: `apps/server/src/repositories/authRepository.ts` (or new `apps/server/src/auth/providers/`), `apps/server/src/config.ts`.

### Wave 4 (depends on 3)

20. [agent:builder] **Impersonation UI + LDAP — green**
    - Task: Make tasks 15 and 16's tests pass: web admin impersonation page + banner (Next app dir, follow existing admin-page patterns); `LdapAuthProvider` behind config.
    - Files: `apps/web/src/app/admin/`, `apps/server/src/auth/providers/ldap.ts` (or equivalent location from task 19's structure).

21. [agent:builder] **Localize web UI — green**
    - Task: Make task 17's tests pass: replace literals with `t()`, resolve locale from `User.locale`/`Accept-Language`. String-replacement only; no layout changes.
    - Files: `apps/web/src/app/**` (string replacement only).

22. [agent:builder] **Localize mail + hooks — green**
    - Task: Make task 18's tests pass.
    - Files: `apps/server/src/notifications/`, new `apps/server/src/hooks.ts`.

### Wave 5 (depends on 4 and on the task-8 recon report)

23. [agent:builder] **Bugzilla REST v1 compatibility layer**
    - Task: Paste the task-8 recon report into the prompt. Alias current routes to Bugzilla's REST v1 paths and response shapes where the recon says it's cheap (`/rest/login`, `/rest/bug` list/get/update, etc.); document unshapeable endpoints as intentional deviations in `docs/plans/pv2-018`. Red-green within the task: write the failing compat tests first, then implement.
    - Files: compat module in `apps/server/src/routes/` (keep out of `rest.ts` if task 12 touched it heavily — coordinate via the diff), tests.

### Wave 6 (depends on all)

24. [agent:reviewer] **Final gate**
    - Task: Read the combined diff for seams between parallel tasks (especially `authRepository.ts` touched by tasks 9 + 19, `rest.ts`-adjacent code by tasks 12 + 23). Then run and report exact counts: `corepack pnpm test && corepack pnpm typecheck && corepack pnpm test:integration && corepack pnpm e2e`. Update `docs/STATUS.md` with a "pv2" milestone table. Read-only for code; may edit `docs/STATUS.md`. Run `graphify update .` at the end.
    - Files: `docs/STATUS.md` (edit allowed), review report.

## Execution notes for the orchestrating session

- Run each wave as ONE `subagent` call with `tasks: [{ agent, task }, ...]` (max 8 tasks per call). Waves are sequential.
- Between waves: read every result; if a task failed or was truncated, fix the cause or the task — never blind-retry. Paste findings the next wave needs into its task text (subagents cannot see this conversation).
- File-collision discipline is already baked in: the only same-file overlaps (`authRepository.ts` tasks 9→19, `rest.ts` tasks 12→23) are serialized across waves.
- After the last wave, the full suite + reviewer pass is task 24 itself.
- Localization (tasks 7/14/17/18/21/22) is the largest feature; if string extraction overruns a session, split it into a follow-up wave rather than weakening tests.
- Extension compatibility is deliberately scoped to REST v1 path/shape parity + internal hook seams — not running actual Bugzilla extensions.
