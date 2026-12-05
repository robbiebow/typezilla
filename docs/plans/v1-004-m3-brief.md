# M3 Implementation Brief — Permission Engine (Gate Milestone)

Read alongside `001-typezilla-rebuild.md` (M3 section) and prior briefs for conventions. M3 is a gate milestone: M4+ depends on its correctness.

## Scope

**In (M3):**

- `ProductGroupControl` Prisma model: `productId`, `groupId`, `memberControl`, `otherControl`, `entry` (bool), `canConfirm` (bool), `editBugs` (bool)
  - `memberControl` and `otherControl`: enum `VisibilityControl` = `NA | Open | Shown | Mandatory`
  - `NA`: group not involved; `Open`: members may see; `Shown`: default-visible; `Mandatory`: must be a member
- One named migration: `product_group_control`
- Pure permission functions in `packages/shared/src/permissions/index.ts` (no I/O, no async):
  - `canSeeProduct(userGroupIds, controls)` — returns boolean
  - `canEnterBug(userGroupIds, controls)` — entry group required
  - `canConfirmBug(userGroupIds, controls)` — canConfirm group required
  - `canEditBug(userGroupIds, controls)` — editBugs group required
  - `canSeeComment(userGroupIds, isPrivate, insiderGroupId)` — private → insider group only
- Property-based tests with `fast-check` (install in `packages/shared` devDeps): invariant that no combination of non-membership + controls allows unauthorized access
- Query-level visibility filter: `getVisibleProductIds(userId)` in `apps/server/src/repositories/permissionRepository.ts` — queries DB for user's groups + product controls, returns product IDs the user may see
- Bug list and bug view must filter by `getVisibleProductIds` (extend `bugRepository.ts`)
- `isPrivate` comment filtering: `listComments` must hide private comments from non-insiders (pass `userId`, check insider group via `permissionRepository`)
- Edit guard: `updateBug` checks `canEditBug` for the bug's product before writing (throws `ForbiddenError`)
- New error class: `ForbiddenError` in `apps/server/src/errors.ts`

**Out (M3):** group inheritance (group→group grants, regex membership — deferred to later), UI exposure of controls, classification-level restrictions.

## New packages

- `fast-check` in `packages/shared` devDependencies (property-based tests)

## New shared exports (`packages/shared/src/index.ts`)

- Re-export all permission functions and `VisibilityControl` enum from `permissions/index.ts`

## Test strategy

- **Unit / property-based** in `packages/shared/test/permissions/`: table-driven cases for all 4 functions + fast-check invariants (no unauthorized access, no false-negatives for full members)
- **Integration** in `apps/server/test/integration/permissionRepository.test-int.ts`: DB round-trip for `getVisibleProductIds`, private comment filtering in `listComments`, edit guard in `updateBug`
- **Unit** for `ForbiddenError` shape in existing `apps/server/test/unit/errors.test.ts`

## Conventions

- Follow M0-M1 patterns: `*.test-int.ts` for integration, `truncateAll` auto-discovers new table
- Commands: `corepack pnpm test` and `corepack pnpm test:integration` from repo root
- Prisma: named migrations, never `db push`; `prisma.config.ts` already handles `DATABASE_URL`

## Permission model simplifications

- **`canSeeProduct` deviates from Bugzilla.** Bugzilla applies `memberControl` to members only and `otherControl` to non-members only. M3 blocks a non-member when either `memberControl` or `otherControl` is `Mandatory`, and never blocks members. Non-members are therefore treated more strictly than in Bugzilla.
- **Why:** Existing property tests specify this behavior, and M3 has no UI that exposes controls.
- **Revisit:** Task `M3-permission-model-revision`, before M4 ships. Change `canSeeProduct` to use `otherControl` for non-members and `memberControl` for members, and update its tests.
