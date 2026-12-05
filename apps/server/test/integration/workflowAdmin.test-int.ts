/**
 * M2 task 25. Contract for the builder:
 * Repository `apps/server/src/repositories/workflowRepository.ts`:
 * - `getWorkflowDefinition()` -> the `WorkflowDefinition` (from @typezilla/shared) currently
 *   stored in the database; a fresh database is seeded with `DEFAULT_WORKFLOW` (the 7 standard
 *   statuses and the standard transition matrix, nothing comment-required).
 * - `saveWorkflowDefinition(def)` -> persists the definition (status list and transition
 *   matrix) and returns the stored definition. Persisted statuses also appear as 'status'
 *   field values (task 24) so the admin CRUD surfaces agree.
 * - `saveWorkflowDefinition` first validates with the shared `validateWorkflowDefinition`;
 *   a structurally invalid definition (unknown endpoint, orphan cycle, stranded non-terminal
 *   status, ...) -> ValidationError.
 * - Database rule beyond the shared checks: a definition whose transitions leave a status
 *   that currently has bugs without any outgoing transition -> ConflictError (the edit would
 *   strand those bugs). Removing a status that existing bugs are in -> ConflictError too.
 * `updateBug` (src/repositories/bugRepository.ts) honors the database matrix instead of the
 * hard-coded TRANSITIONS table:
 * - a from/to pair absent from the stored matrix -> WorkflowError, even if the static table
 *   allows it; a pair present in the stored matrix is accepted, even if the static table
 *   rejects it;
 * - when the stored transition is marked commentRequired, the patch must carry a non-empty
 *   `comment` (a new BugPatch field); without it -> WorkflowError; with it the update succeeds
 *   and a BugComment row is stored;
 * - resolution rules (`validateResolution`) still apply on top of the matrix.
 * Admin routes (hidden from OpenAPI like the keyword routes; admin = member of `admin` group):
 * - `GET /rest/workflow` -> the stored definition (any authenticated user).
 * - `PUT /rest/workflow` -> 200 with the stored definition (non-admin 403, structurally
 *   invalid body 400, strand/used-status conflict 409). Errors use the standard envelope
 *   `{ error: true, code, message }`.
 */
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { DEFAULT_WORKFLOW } from '@typezilla/shared';
import { buildApp } from '../../src/app';
import { prisma } from '../../src/db';
import { ConflictError, ValidationError, WorkflowError } from '../../src/errors';
import { updateBug } from '../../src/repositories/bugRepository';
import {
  getWorkflowDefinition,
  saveWorkflowDefinition,
} from '../../src/repositories/workflowRepository';
import {
  addToGroup,
  createApiKeyFor,
  createGroupRow,
  createTaxonomy,
  createUser,
  insertBug,
} from '../helpers/fixtures';

let app: ReturnType<typeof buildApp>;
beforeEach(() => {
  app = buildApp();
});
afterEach(async () => {
  await app.close();
});

const envelope = (code: number) => ({ error: true, code, message: expect.any(String) });

async function authed(admin: boolean) {
  const user = await createUser();
  if (admin) {
    const group =
      (await prisma.group.findUnique({ where: { name: 'admin' } })) ??
      (await createGroupRow('admin'));
    await addToGroup(user.id, group.id);
  }
  const { key } = await createApiKeyFor(user);
  return { authorization: `ApiKey ${key}` };
}

async function makeBug(status: string) {
  return insertBug(await createTaxonomy(), { status });
}

/** The default definition with one transition edited: `from` -> `to` removed and replaced by
 *  `from` -> `replacement`, optionally comment-required. */
function withTransition(
  from: string,
  to: string,
  replacement: string | null,
  commentRequired = false,
) {
  return {
    ...DEFAULT_WORKFLOW,
    transitions: DEFAULT_WORKFLOW.transitions.flatMap((t) => {
      if (t.from !== from || t.to !== to) return [t];
      return replacement === null ? [] : [{ from, to: replacement, commentRequired }];
    }),
  };
}

describe('workflow repository — stored definition', () => {
  it('seeds a fresh database with the default workflow', async () => {
    const stored = await getWorkflowDefinition();

    expect(stored).toEqual(DEFAULT_WORKFLOW);
  });

  it('persists an edited definition and returns it', async () => {
    const edited = withTransition('UNCONFIRMED', 'RESOLVED', 'IN_PROGRESS');

    const stored = await saveWorkflowDefinition(edited);

    expect(stored).toEqual(edited);
    expect(await getWorkflowDefinition()).toEqual(edited);
  });

  it('rejects a structurally invalid definition with ValidationError', async () => {
    await expect(
      saveWorkflowDefinition({
        statuses: [{ value: 'OPEN' }, { value: 'DONE', isTerminal: true }],
        transitions: [
          { from: 'OPEN', to: 'DONE' },
          { from: 'OPEN', to: 'GHOST' },
        ],
      }),
    ).rejects.toBeInstanceOf(ValidationError);
  });

  it('rejects an orphan cycle unreachable from the start status', async () => {
    // The default workflow plus a self-contained X <-> Y cycle that nothing leads into.
    const withOrphanCycle = {
      ...DEFAULT_WORKFLOW,
      statuses: [...DEFAULT_WORKFLOW.statuses, { value: 'X' }, { value: 'Y' }],
      transitions: [
        ...DEFAULT_WORKFLOW.transitions,
        { from: 'X', to: 'Y' },
        { from: 'Y', to: 'X' },
      ],
    };

    await expect(saveWorkflowDefinition(withOrphanCycle)).rejects.toBeInstanceOf(ValidationError);
  });

  it('rejects an edit that strands bugs in a status with no outgoing transition', async () => {
    await makeBug('CONFIRMED');

    // Every transition out of CONFIRMED is removed while a bug sits in CONFIRMED.
    const stranded = {
      ...DEFAULT_WORKFLOW,
      transitions: DEFAULT_WORKFLOW.transitions.filter((t) => t.from !== 'CONFIRMED'),
    };

    await expect(saveWorkflowDefinition(stranded)).rejects.toBeInstanceOf(ConflictError);
    // The stored definition is unchanged after the rejected edit.
    expect(await getWorkflowDefinition()).toEqual(DEFAULT_WORKFLOW);
  });

  it('rejects stranding edits for statuses no bug currently occupies', async () => {
    // The shared data-driven spec requires every non-terminal status to have at
    // least one outgoing transition and every status to be reachable, whether or
    // not any bug currently occupies the affected status. Current bug occupancy
    // only controls the more specific ConflictError for occupied statuses (see
    // the "rejects an edit that strands bugs" test above), never permission to
    // strand: stranding is always invalid.
    await makeBug('UNCONFIRMED');

    // Nothing is in VERIFIED, but cutting all of its exits still strands the
    // status (and makes CLOSED unreachable), so the edit is rejected.
    const cut = {
      ...DEFAULT_WORKFLOW,
      transitions: DEFAULT_WORKFLOW.transitions.filter((t) => t.from !== 'VERIFIED'),
    };

    await expect(saveWorkflowDefinition(cut)).rejects.toBeInstanceOf(ValidationError);
    // The stored definition is unchanged after the rejected edit.
    expect(await getWorkflowDefinition()).toEqual(DEFAULT_WORKFLOW);
  });

  it('rejects removing a status that existing bugs are in', async () => {
    await makeBug('IN_PROGRESS');

    const shrunk = {
      ...DEFAULT_WORKFLOW,
      statuses: DEFAULT_WORKFLOW.statuses.filter((s) => s.value !== 'IN_PROGRESS'),
      transitions: DEFAULT_WORKFLOW.transitions.filter(
        (t) => t.from !== 'IN_PROGRESS' && t.to !== 'IN_PROGRESS',
      ),
    };

    await expect(saveWorkflowDefinition(shrunk)).rejects.toBeInstanceOf(ConflictError);
  });
});

describe('updateBug honors the database workflow', () => {
  it('follows the default matrix before any admin edit', async () => {
    const bug = await makeBug('UNCONFIRMED');

    await expect(
      updateBug(bug.id, { status: 'IN_PROGRESS' }, 'editor@x.io'),
    ).rejects.toBeInstanceOf(WorkflowError);

    await expect(updateBug(bug.id, { status: 'CONFIRMED' }, 'editor@x.io')).resolves.toMatchObject({
      id: bug.id,
      status: 'CONFIRMED',
    });
  });

  it('rejects a transition the admin removed from the matrix', async () => {
    await saveWorkflowDefinition(withTransition('UNCONFIRMED', 'RESOLVED', 'IN_PROGRESS'));
    const bug = await makeBug('UNCONFIRMED');

    await expect(
      updateBug(bug.id, { status: 'RESOLVED', resolution: 'FIXED' }, 'editor@x.io'),
    ).rejects.toBeInstanceOf(WorkflowError);
  });

  it('accepts a transition the admin added to the matrix', async () => {
    await saveWorkflowDefinition(withTransition('UNCONFIRMED', 'RESOLVED', 'IN_PROGRESS'));
    const bug = await makeBug('UNCONFIRMED');

    await expect(
      updateBug(bug.id, { status: 'IN_PROGRESS' }, 'editor@x.io'),
    ).resolves.toMatchObject({ id: bug.id, status: 'IN_PROGRESS' });
  });

  it('still enforces resolution rules on top of the matrix', async () => {
    await saveWorkflowDefinition(withTransition('UNCONFIRMED', 'RESOLVED', 'IN_PROGRESS'));
    const bug = await makeBug('UNCONFIRMED');

    // IN_PROGRESS is now legal from UNCONFIRMED, but a resolved-status resolution is not.
    await expect(
      updateBug(bug.id, { status: 'IN_PROGRESS', resolution: 'FIXED' }, 'editor@x.io'),
    ).rejects.toBeInstanceOf(WorkflowError);
  });

  it('requires a comment on a comment-required transition', async () => {
    await saveWorkflowDefinition(withTransition('UNCONFIRMED', 'CONFIRMED', 'CONFIRMED', true));
    const bug = await makeBug('UNCONFIRMED');

    await expect(updateBug(bug.id, { status: 'CONFIRMED' }, 'editor@x.io')).rejects.toBeInstanceOf(
      WorkflowError,
    );

    const commentsBefore = await prisma.bugComment.count({ where: { bugId: bug.id } });

    await expect(
      updateBug(bug.id, { status: 'CONFIRMED', comment: 'reproduced locally' }, 'editor@x.io'),
    ).resolves.toMatchObject({ id: bug.id, status: 'CONFIRMED' });

    const comments = await prisma.bugComment.findMany({ where: { bugId: bug.id } });
    expect(comments).toHaveLength(commentsBefore + 1);
    expect(comments.at(-1)).toMatchObject({
      authorEmail: 'editor@x.io',
      text: 'reproduced locally',
    });
  });

  it('rejects an empty comment on a comment-required transition', async () => {
    await saveWorkflowDefinition(withTransition('UNCONFIRMED', 'CONFIRMED', 'CONFIRMED', true));
    const bug = await makeBug('UNCONFIRMED');

    await expect(
      updateBug(bug.id, { status: 'CONFIRMED', comment: '' }, 'editor@x.io'),
    ).rejects.toBeInstanceOf(WorkflowError);
  });

  it('rejects a whitespace-only comment on a comment-required transition', async () => {
    await saveWorkflowDefinition(withTransition('UNCONFIRMED', 'CONFIRMED', 'CONFIRMED', true));
    const bug = await makeBug('UNCONFIRMED');

    await expect(
      updateBug(bug.id, { status: 'CONFIRMED', comment: '   ' }, 'editor@x.io'),
    ).rejects.toBeInstanceOf(WorkflowError);
  });

  it('does not require a comment when the stored transition is not comment-required', async () => {
    const bug = await makeBug('UNCONFIRMED');

    await expect(updateBug(bug.id, { status: 'CONFIRMED' }, 'editor@x.io')).resolves.toMatchObject({
      status: 'CONFIRMED',
    });
  });
});

describe('workflow admin routes', () => {
  it('returns the stored definition to any authenticated user', async () => {
    const res = await app.inject({
      method: 'GET',
      url: '/rest/workflow',
      headers: await authed(false),
    });

    expect(res.statusCode).toBe(200);
    expect(res.json()).toEqual(DEFAULT_WORKFLOW);
  });

  it('lets an admin save a definition (200) and rejects a non-admin with 403', async () => {
    const edited = withTransition('UNCONFIRMED', 'RESOLVED', 'IN_PROGRESS');

    const ok = await app.inject({
      method: 'PUT',
      url: '/rest/workflow',
      headers: await authed(true),
      payload: edited,
    });
    const forbidden = await app.inject({
      method: 'PUT',
      url: '/rest/workflow',
      headers: await authed(false),
      payload: edited,
    });

    expect(ok.statusCode).toBe(200);
    expect(ok.json()).toEqual(edited);
    expect(await getWorkflowDefinition()).toEqual(edited);
    expect(forbidden.statusCode).toBe(403);
    expect(forbidden.json()).toEqual(envelope(403));
  });

  it('rejects a structurally invalid definition with 400 and the envelope', async () => {
    const res = await app.inject({
      method: 'PUT',
      url: '/rest/workflow',
      headers: await authed(true),
      payload: {
        statuses: [{ value: 'A' }],
        transitions: [{ from: 'A', to: 'GHOST' }],
      },
    });

    expect(res.statusCode).toBe(400);
    expect(res.json()).toEqual(envelope(400));
  });

  it('rejects a stranding definition with 409 and the envelope', async () => {
    await makeBug('CONFIRMED');

    const res = await app.inject({
      method: 'PUT',
      url: '/rest/workflow',
      headers: await authed(true),
      payload: {
        ...DEFAULT_WORKFLOW,
        transitions: DEFAULT_WORKFLOW.transitions.filter((t) => t.from !== 'CONFIRMED'),
      },
    });

    expect(res.statusCode).toBe(409);
    expect(res.json()).toEqual(envelope(409));
    expect(await getWorkflowDefinition()).toEqual(DEFAULT_WORKFLOW);
  });
});
