# M4 Implementation Brief — Bug Lifecycle

Read alongside `001-typezilla-rebuild.md` (M4 section) and prior briefs for conventions.

## Scope

**In (M4):**

- **Status and resolution types** in `packages/shared/src/workflow/index.ts` (re-export from index):
  - `BugStatus` enum: `UNCONFIRMED | CONFIRMED | IN_PROGRESS | RESOLVED | VERIFIED | REOPENED | CLOSED`
  - `Resolution` enum: `FIXED | INVALID | WONTFIX | DUPLICATE | WORKSFORME | MOVED`
  - `TRANSITIONS`: `Record<BugStatus, BugStatus[]>` — the valid transitions map (data-driven)
  - Pure functions: `validateTransition(from, to)`, `validateResolution(status, resolution, duplicateOfId?)` — return `{ ok }` or `{ ok: false, message }`
- **New Prisma models** (two new migrations):
  - `duplicateOfId Int?` added to `Bug` (self-referencing optional FK) — migration `bug_duplicate_field`
  - `BugDependency`: `blockerId Int`, `blocksId Int`, composite PK `@@id([blockerId, blocksId])` — migration `bug_dependency`
- **Extend `updateBug`** in `bugRepository.ts`:
  - Accept `status` and `resolution` changes; validate the transition first via `validateTransition`; enforce `validateResolution` (resolution required/cleared per status, duplicate link required iff `DUPLICATE`); write `BugActivity` rows for changed fields; throw `WorkflowError` on invalid transition/resolution
  - Reopen: any transition to `CONFIRMED` or `UNCONFIRMED` from a resolved state clears `resolution` and `duplicateOfId`, and records `BugActivity` rows for both cleared fields
- **Wiring permission checks**:
  - `createBug` in `bugRepository.ts`: call `canEnterBug(userGroupIds, controls)` before insert; throw `ForbiddenError` if denied
  - `updateBug`: transition to `CONFIRMED` requires `canConfirmBug`; throw `ForbiddenError` if denied
- **Dependency repository** `apps/server/src/repositories/dependencyRepository.ts`:
  - `addDependency(blockerId, blocksId)` — rejects cycles (DFS check) and self-references; throws `WorkflowError`
  - `removeDependency(blockerId, blocksId)`
  - `getDependencies(bugId)` — returns `{ blocks: number[], dependsOn: number[] }`
- **Comment editing** `apps/server/src/repositories/commentRepository.ts`:
  - `editComment(commentId, userId, patch: { text?, isPrivate? })` — only the comment's author may edit; `isPrivate: true` requires user to be in insiderGroup (check via `canSeeComment`); throws `ForbiddenError` if denied
- **New error class**: `WorkflowError` in `apps/server/src/errors.ts`
- **Full lifecycle integration test** `apps/server/test/integration/bugLifecycle.test-int.ts`:
  - Seed taxonomy + users + groups; create bug → add comment → transition to RESOLVED/FIXED → reopen → block another bug → detect cycle → edit private comment with permission checks

**Out (M4):** Playwright e2e (deferred to M9 when web UI exists), REST endpoints for transition/dependency (M8 API surface), notification on reopen (M7).

## Transition table (hardcode in `TRANSITIONS`)

| From        | To (valid next statuses)           |
| ----------- | ---------------------------------- |
| UNCONFIRMED | CONFIRMED, RESOLVED                |
| CONFIRMED   | IN_PROGRESS, RESOLVED, UNCONFIRMED |
| IN_PROGRESS | RESOLVED, CONFIRMED                |
| RESOLVED    | VERIFIED, REOPENED                 |
| VERIFIED    | CLOSED, REOPENED                   |
| REOPENED    | IN_PROGRESS, RESOLVED              |
| CLOSED      | REOPENED                           |

## Resolution rules (in `validateResolution`)

- Statuses `RESOLVED`, `VERIFIED`, `CLOSED`: resolution required (non-null)
- All others: resolution must be null
- If resolution is `DUPLICATE`: `duplicateOfId` required (non-null)
- If resolution is not `DUPLICATE`: `duplicateOfId` must be null

## Conventions (same as prior milestones)

- Migrations: named, ordered, never `db push`
- Test commands: `corepack pnpm test` and `corepack pnpm test:integration` from repo root
- Unit tests in `packages/shared/test/workflow/` for pure functions; integration tests `*.test-int.ts`
- `WorkflowError` and `ForbiddenError` are thrown as domain errors; the server maps them to HTTP 409 and 403 respectively

## Known concurrency limitation

Dependency cycle detection (`dependencyRepository.ts`, `reaches()`) is not serialized with the insert (TOCTOU). Concurrent opposing inserts (A->B and B->A) can both pass the check and create a cycle. Fix: wrap check + insert in a serializable transaction or use `SELECT ... FOR UPDATE`. Deferred to a future M4-concurrency-revision task.
