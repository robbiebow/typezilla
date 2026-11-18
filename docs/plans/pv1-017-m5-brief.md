# pv1-017 — M5 Voting

**Status:** Complete (2026-11-13). **Size:** Medium-large.

## Goal

Bugzilla-style voting: users allocate votes to bugs within each product's per-user budget. A configurable vote threshold automatically confirms unconfirmed bugs. Vote changes write activity, and totals are exposed through REST, search, CSV, and the web UI.

## Decisions

- `BugVote(bugId, email, count)` has a composite primary key `(bugId, email)` and cascades on bug deletion. Email follows the `BugCc` convention: `VARCHAR(191)`, no user foreign key.
- `Product.votesPerUser` and `Product.votesToConfirm`, plus denormalized `Bug.votesTotal`, are non-negative integers defaulting to zero. `votesTotal` must always equal `SUM(BugVote.count)` and is maintained in the same serializable transaction as vote mutations.
- A user's budget applies across all bugs in a product. There is no per-bug cap. Zero budget disables casting/changing votes but never removal; zero confirmation threshold disables promotion.
- `POST /rest/bug/:id/vote {count}` sets the caller's vote (201 on creation, 200 on change). `DELETE` is idempotent and returns 204. `GET` returns `{data:{total,mine}}`. Counts are positive integers.
- Any authenticated user who can see the bug may vote. Invisible bugs return 404, disabled voting 403, and budget or serialization conflicts 409 using the standard error envelope.
- Voting on confirmed or resolved bugs is allowed and votes are retained. Auto-confirm only applies to `UNCONFIRMED` bugs; it bypasses normal confirm permission, sets `everconfirmed`, and records status/latch activity. Voting sends no mail.
- Product moves are impossible in the current update API, so no move cleanup is needed.
- Admins may configure vote policy on product create and a hidden admin `PUT /rest/product/:id` route.
- `createProductSchema` intentionally rejects unknown keys, including unknown vote-policy fields.
- Bugzilla votes are not imported: imported bugs have zero `votesTotal` and no `BugVote` rows.

## Waves

Each task is red → green. Run only touched tests during waves; run all gates at completion.

### 1. Migration and schema

- Test migration 25 by replaying to 24, seeding existing rows, applying 25, and inspecting columns, defaults, composite key, foreign key, cascade, and existing-row defaults.
- Add `BugVote` to the schema-is-empty invariant.
- Implement hand-written `20260101000025_voting/migration.sql`, update `apps/server/prisma/schema.prisma`, and generate the client.

### 2. Shared domain

- Unit-test vote schemas, budget boundaries, and auto-confirm threshold edge cases in `packages/shared/test/votes/votes.test.ts`.
- Implement pure helpers and Zod schemas in `packages/shared/src/votes`, `schemas/vote.ts`, and exports.
- Unit-test numeric `votes` chart operators and empty/non-empty behavior; add `votes` to `booleanChart.ts` mapped to `votesTotal`.

### 3. Vote repository

- Integration-test create/change/no-op/remove, vote state, total invariant, and activity old/new bug totals.
- Test per-product budgets, exact boundaries, rollback, other users, disabled voting, and serializable concurrent casts.
- Test auto-confirm without confirm rights, activity ordering, reopened latch behavior, disabled threshold, and non-unconfirmed bugs.
- Implement `voteRepository.ts` with serializable transactions, row locking where needed, P2034 conflict mapping, and `recordActivity`. No mail.

### 4. REST and product policy

- Integration-test vote GET/POST/DELETE response/status/error/auth/visibility contracts and update the OpenAPI expected route list.
- Implement routes beside the CC routes using existing authorization and schemas.
- Test admin product update, non-admin 403, invalid values, unknown product, create defaults, and serialized policy fields.
- Implement shared product schema changes and the hidden admin product PUT.

### 5. Search, list, CSV, and sorting

- Test `votes` list/CSV values, `votesTotal` detail serialization, and chart filtering.
- Test `sort=votes&dir=desc`, defaults, invalid sort/dir, and CSV sorting.
- Implement column mapping and opt-in sort/dir while preserving default `id asc` order.

### 6. Web UI

- Add vote state/actions and bug detail controls, votes list column and sorting, and product policy inputs.
- UI behavior is specified by the e2e journey; unit-test only extracted pure helpers.

### 7. E2E and gate

- Write `apps/web/e2e/voting.spec.ts` red first: admin configures policy, user votes and auto-confirms, history and list totals appear, budget is enforced, and clearing works.
- Fix only exposed glue/selector issues.
- Run `corepack pnpm test`, `test:integration`, `e2e`, and `typecheck`; record exact counts here and in `docs/STATUS.md`.

## Primary files

- `apps/server/prisma/{schema.prisma,migrations/20260101000025_voting/migration.sql}`
- `apps/server/src/repositories/{voteRepository.ts,bugRepository.ts}`
- `apps/server/src/routes/{rest.ts,schemas.ts,products.ts}`
- `packages/shared/src/{votes,schemas/vote.ts,schemas/product.ts,search/booleanChart.ts,index.ts}`
- `apps/web/src/lib/actions.ts`, bug list/detail pages, and admin products page
- New migration/repository/REST integration tests, shared vote unit tests, and `apps/web/e2e/voting.spec.ts`

## Outcome

Implemented all seven waves. Voting includes transactional per-product budgets, automatic confirmation and activity, public vote REST routes, admin product policy controls, chart/list/CSV totals and sorting, and bug/list/admin web UI.

Gate (2026-11-13): **1004 unit / 1242 integration / 31 e2e passed**, typecheck clean. Final validation also caps vote cast and product-policy inputs at signed 32-bit integer max, rejects unknown product-policy keys, and restricts vote charts to canonical integer comparisons.

Review-driven refinements: same-bug `FOR UPDATE` locking inside serializable transactions; reductions remain allowed after an admin lowers a budget below current usage; concurrent auto-confirmation writes one status/latch transition; malformed numeric chart filters return validation errors instead of reaching Prisma.

## Final review follow-ups (2026-11-13)

Verdict: **approve with warnings**, no critical findings. The reviewer independently reran all gates: **1004 unit / 1242 integration / 31 e2e passed**, typecheck clean. No tests were deleted, skipped, or weakened.

### Warnings

- `packages/shared/src/search/booleanChart.ts`: vote chart values are canonical integers but are not range-checked. Values above signed 32-bit max, or long strings that convert to `Infinity`, can reach Prisma and produce a 500. Add a range check and overflow tests.
- `apps/server/src/repositories/voteRepository.ts`: casting derives `votesTotal` incrementally while removal recomputes `SUM(count)`. Use one strategy in both paths—preferably recomputing the sum under the existing bug lock—so drift handling is consistent.
- `apps/web/src/lib/actions.ts`: `removeVoteAction` ignores non-OK API responses and redirects as though removal succeeded. Handle errors like `saveVoteAction`.
- `apps/web/src/app/bugs/page.tsx`: validate forwarded sort parameters and preserve `sort`/`dir` in pagination links; otherwise invalid sorts replace the list with an error and paging can reset vote sorting.
- Document intentional API/import behavior: `createProductSchema` now rejects unknown keys, and Bugzilla votes are not imported (imported bugs have zero `votesTotal` and no `BugVote` rows).

### Suggestions

- Require at least one recognized field in product-policy `PUT` so `{}` is not a successful no-op; consider a typed response schema for this hidden route.
- Hide or explain vote controls when a product has voting disabled; optionally expose remaining budget.
- Clarify the P2002 retry-conflict mapping, and consider a dedicated replacement-budget helper with direct unit coverage.
- Consider limiting list sorting to meaningful scalar/relation fields rather than sorting `keywords` by relation count.
- Make the OpenAPI chart-field assertion less dependent on the generated schema's `anyOf[0].enum` shape.

### Follow-up resolution (2026-11-14)

All warnings and actionable suggestions above are implemented. Vote charts enforce signed 32-bit bounds at both shared-schema and direct REST boundaries; casts and removals recompute totals under the bug lock; aggregate overflow returns 409 and rolls back; removal errors surface in the web UI; list sorting is validated and preserved across pagination; direction without a valid sort is ignored; empty product-policy updates fail; disabled products explain voting state while retaining removal for existing votes; import/API behavior is documented; and the OpenAPI assertion traverses nested enums. The follow-up reviewer approved with no critical findings or warnings.

Gate: **1009 unit / 1253 integration / 37 e2e passed**, typecheck clean. Commands: `corepack pnpm test`, `corepack pnpm test:integration`, `corepack pnpm e2e`, and `corepack pnpm typecheck`.

Independent verification: **1015 unit / 1268 integration / 39 e2e passed**, typecheck clean. The higher counts include later suite additions and a deterministic custom-field deadlock-mapping regression test. Follow-ups also removed incidental fixture concurrency, avoided redundant viewer-email lookups, clarified conflict/proxy comments, and upgraded Next.js to 16.4.6.

## Risks

- Keep `votesTotal` synchronized on every mutation and in any future importer.
- Map Prisma P2034 serialization failures to 409 and prove concurrent votes cannot exceed budget.
- Add `votesTotal` to the strict detail response schema or serialization will silently drop it.
- Preserve existing default ordering and `everconfirmed` activity semantics.
- Migrations are intentionally not re-run-safe; Prisma applies each once.
