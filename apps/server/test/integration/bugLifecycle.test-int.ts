/**
 * Contract for the builder (M4 tasks 6-9, 15):
 * `updateBug(id, patch, actorEmail, actorUserId?)` in `src/repositories/bugRepository.ts`:
 * - `BugPatch` also accepts `duplicateOfId?: number | null`; activity values are stringified.
 * - Check order (when `actorUserId` is given): bug not found (NotFoundError) ->
 *   `canEditBug` (ForbiddenError) -> `canConfirmBug` when moving to CONFIRMED from another status
 *   (ForbiddenError) -> `validateTransition` (WorkflowError) -> `validateResolution` on the
 *   effective {status, resolution, duplicateOfId} (WorkflowError) -> duplicate target exists
 *   (NotFoundError) and is not the bug itself (WorkflowError).
 * - A rejected update writes no activity rows and leaves the bug unchanged.
 * - Reopen: when current status is in RESOLVED|VERIFIED|CLOSED and the new status is in
 *   REOPENED|CONFIRMED|UNCONFIRMED, `resolution` and `duplicateOfId` are cleared to null.
 *   Activity rows are written only for fields that changed. A patch that itself sets a
 *   resolution on such a move is rejected (WorkflowError).
 * - Without `actorUserId` no permission checks run; workflow checks always run.
 * `createBug(input, actorUserId?)` requires `canEnterBug` when an actor is given.
 * `WorkflowError` is exported from `src/errors.ts`.
 */
import { validateTransition } from '@typezilla/shared';
import { describe, expect, it } from 'vitest';
import { prisma } from '../../src/db';
import { ForbiddenError, NotFoundError, WorkflowError } from '../../src/errors';
import { createBug, listActivity, updateBug } from '../../src/repositories/bugRepository';
import { editComment } from '../../src/repositories/commentRepository';
import {
  addToGroup,
  createGroupRow,
  createTaxonomy,
  createUser,
  insertBug,
  setControl,
  type Taxonomy,
} from '../helpers/fixtures';

const ACTOR = 'editor@x.io';

/** A product with an editBugs group and a canConfirm group; the actor is always an editor. */
async function setup(opts: { canConfirm?: boolean } = {}) {
  const t = await createTaxonomy();
  const editors = await createGroupRow('editors');
  const confirmers = await createGroupRow('confirmers');
  await setControl(t.product.id, editors.id, { editBugs: true });
  await setControl(t.product.id, confirmers.id, { canConfirm: true });
  const actor = await createUser({ email: ACTOR });
  await addToGroup(actor.id, editors.id);
  if (opts.canConfirm) await addToGroup(actor.id, confirmers.id);
  const bug = await insertBug(t);
  return { t, actor, bug };
}

function setState(
  id: number,
  state: { status: string; resolution?: string | null; duplicateOfId?: number | null },
) {
  return prisma.bug.update({ where: { id }, data: state });
}

const reload = (id: number) => prisma.bug.findUniqueOrThrow({ where: { id } });
const activityCount = (bugId: number) => prisma.bugActivity.count({ where: { bugId } });

describe('updateBug transitions', () => {
  it('throws WorkflowError for UNCONFIRMED -> IN_PROGRESS', async () => {
    const { bug, actor } = await setup();

    await expect(
      updateBug(bug.id, { status: 'IN_PROGRESS' }, ACTOR, actor.id),
    ).rejects.toBeInstanceOf(WorkflowError);
  });

  it('throws WorkflowError for an invalid transition even without an actor id', async () => {
    const { bug } = await setup();

    await expect(updateBug(bug.id, { status: 'IN_PROGRESS' }, ACTOR)).rejects.toBeInstanceOf(
      WorkflowError,
    );
  });

  it('writes no activity rows and leaves the bug unchanged when the change is rejected', async () => {
    const { bug, actor } = await setup();

    await updateBug(bug.id, { status: 'IN_PROGRESS', summary: 'new' }, ACTOR, actor.id).catch(
      () => undefined,
    );

    expect(await activityCount(bug.id)).toBe(0);
    expect(await reload(bug.id)).toMatchObject({ status: 'UNCONFIRMED', summary: 's' });
  });

  it('accepts UNCONFIRMED -> RESOLVED with FIXED and writes status and resolution rows', async () => {
    const { bug, actor } = await setup();

    await updateBug(bug.id, { status: 'RESOLVED', resolution: 'FIXED' }, ACTOR, actor.id);

    const rows = await listActivity(bug.id);
    expect(rows.map((r) => [r.field, r.oldValue, r.newValue]).sort()).toEqual([
      ['resolution', null, 'FIXED'],
      ['status', 'UNCONFIRMED', 'RESOLVED'],
    ]);
    expect(await reload(bug.id)).toMatchObject({ status: 'RESOLVED', resolution: 'FIXED' });
  });

  it('does not treat a same-status patch as a transition', async () => {
    const { bug, actor } = await setup();

    await updateBug(bug.id, { status: 'UNCONFIRMED', summary: 'renamed' }, ACTOR, actor.id);

    expect((await listActivity(bug.id)).map((r) => r.field)).toEqual(['summary']);
  });

  describe('precedence', () => {
    it('reports a missing bug (NotFoundError) before anything else', async () => {
      const { actor } = await setup();

      await expect(
        updateBug(999_999, { status: 'IN_PROGRESS' }, ACTOR, actor.id),
      ).rejects.toBeInstanceOf(NotFoundError);
    });

    it('reports canEditBug (Forbidden) before an invalid transition', async () => {
      const { bug } = await setup();
      const outsider = await createUser();

      await expect(
        updateBug(bug.id, { status: 'IN_PROGRESS' }, 'o@x.io', outsider.id),
      ).rejects.toBeInstanceOf(ForbiddenError);
    });

    it('reports canConfirmBug (Forbidden) before an invalid transition', async () => {
      const { bug, actor } = await setup();
      await setState(bug.id, { status: 'CLOSED', resolution: 'FIXED' }); // CLOSED -> CONFIRMED is not in the table

      await expect(
        updateBug(bug.id, { status: 'CONFIRMED' }, ACTOR, actor.id),
      ).rejects.toBeInstanceOf(ForbiddenError);
    });

    it('reports an invalid transition before an invalid resolution', async () => {
      const { bug, actor } = await setup();
      const transition = validateTransition('UNCONFIRMED' as never, 'IN_PROGRESS' as never);

      const error = await updateBug(
        bug.id,
        { status: 'IN_PROGRESS', resolution: 'FIXED' },
        ACTOR,
        actor.id,
      ).catch((e: unknown) => e);

      expect(error).toBeInstanceOf(WorkflowError);
      expect((error as Error).message).toBe((transition as { message: string }).message);
    });
  });
});

describe('resolution', () => {
  it('throws WorkflowError when moving to RESOLVED without a resolution', async () => {
    const { bug, actor } = await setup();

    await expect(updateBug(bug.id, { status: 'RESOLVED' }, ACTOR, actor.id)).rejects.toBeInstanceOf(
      WorkflowError,
    );
    expect(await activityCount(bug.id)).toBe(0);
  });

  it('throws WorkflowError for DUPLICATE without duplicateOfId', async () => {
    const { bug, actor } = await setup();

    await expect(
      updateBug(bug.id, { status: 'RESOLVED', resolution: 'DUPLICATE' }, ACTOR, actor.id),
    ).rejects.toBeInstanceOf(WorkflowError);
  });

  it('throws WorkflowError for FIXED with a duplicateOfId', async () => {
    const { t, bug, actor } = await setup();
    const other = await insertBug(t);

    await expect(
      updateBug(
        bug.id,
        { status: 'RESOLVED', resolution: 'FIXED', duplicateOfId: other.id },
        ACTOR,
        actor.id,
      ),
    ).rejects.toBeInstanceOf(WorkflowError);
  });

  it('accepts RESOLVED + DUPLICATE + a valid duplicateOfId and writes activity rows', async () => {
    const { t, bug, actor } = await setup();
    const other = await insertBug(t);

    await updateBug(
      bug.id,
      { status: 'RESOLVED', resolution: 'DUPLICATE', duplicateOfId: other.id },
      ACTOR,
      actor.id,
    );

    expect(await reload(bug.id)).toMatchObject({
      status: 'RESOLVED',
      resolution: 'DUPLICATE',
      duplicateOfId: other.id,
    });
    const rows = await listActivity(bug.id);
    expect(rows.map((r) => [r.field, r.oldValue, r.newValue]).sort()).toEqual([
      ['duplicateOfId', null, String(other.id)],
      ['resolution', null, 'DUPLICATE'],
      ['status', 'UNCONFIRMED', 'RESOLVED'],
    ]);
  });

  it('throws NotFoundError when the duplicate target does not exist', async () => {
    const { bug, actor } = await setup();

    await expect(
      updateBug(
        bug.id,
        { status: 'RESOLVED', resolution: 'DUPLICATE', duplicateOfId: 999_999 },
        ACTOR,
        actor.id,
      ),
    ).rejects.toBeInstanceOf(NotFoundError);
    expect(await activityCount(bug.id)).toBe(0);
  });

  it('throws WorkflowError when a bug is marked a duplicate of itself', async () => {
    const { bug, actor } = await setup();

    await expect(
      updateBug(
        bug.id,
        { status: 'RESOLVED', resolution: 'DUPLICATE', duplicateOfId: bug.id },
        ACTOR,
        actor.id,
      ),
    ).rejects.toBeInstanceOf(WorkflowError);
  });

  it('throws WorkflowError when moving to a non-resolved status with a resolution in the patch', async () => {
    const { bug, actor } = await setup();
    await setState(bug.id, { status: 'CONFIRMED' });

    await expect(
      updateBug(bug.id, { status: 'IN_PROGRESS', resolution: 'FIXED' }, ACTOR, actor.id),
    ).rejects.toBeInstanceOf(WorkflowError);
    expect((await reload(bug.id)).status).toBe('CONFIRMED');
  });
});

describe('reopen', () => {
  async function resolvedDuplicate() {
    const ctx = await setup({ canConfirm: true });
    const other = await insertBug(ctx.t);
    await setState(ctx.bug.id, {
      status: 'RESOLVED',
      resolution: 'DUPLICATE',
      duplicateOfId: other.id,
    });
    return { ...ctx, other };
  }

  it('reopens RESOLVED/DUPLICATE to REOPENED, clearing resolution and duplicateOfId', async () => {
    const { bug, actor } = await resolvedDuplicate();

    await updateBug(bug.id, { status: 'REOPENED' }, ACTOR, actor.id);

    expect(await reload(bug.id)).toMatchObject({
      status: 'REOPENED',
      resolution: null,
      duplicateOfId: null,
    });
  });

  it('writes three activity rows (status, resolution, duplicateOfId) on reopen', async () => {
    const { bug, actor, other } = await resolvedDuplicate();

    await updateBug(bug.id, { status: 'REOPENED' }, ACTOR, actor.id);

    const rows = await listActivity(bug.id);
    expect(rows.map((r) => [r.field, r.oldValue, r.newValue]).sort()).toEqual([
      ['duplicateOfId', String(other.id), null],
      ['resolution', 'DUPLICATE', null],
      ['status', 'RESOLVED', 'REOPENED'],
    ]);
  });

  it('writes only a status row for CONFIRMED -> UNCONFIRMED', async () => {
    const { bug, actor } = await setup({ canConfirm: true });
    await setState(bug.id, { status: 'CONFIRMED' });

    await updateBug(bug.id, { status: 'UNCONFIRMED' }, ACTOR, actor.id);

    expect((await listActivity(bug.id)).map((r) => [r.field, r.oldValue, r.newValue])).toEqual([
      ['status', 'CONFIRMED', 'UNCONFIRMED'],
    ]);
  });

  it('throws WorkflowError when the reopen patch sets a resolution', async () => {
    const { bug, actor } = await resolvedDuplicate();

    await expect(
      updateBug(bug.id, { status: 'REOPENED', resolution: 'FIXED' }, ACTOR, actor.id),
    ).rejects.toBeInstanceOf(WorkflowError);
    expect(await reload(bug.id)).toMatchObject({ status: 'RESOLVED', resolution: 'DUPLICATE' });
  });
});

describe('confirm', () => {
  it('throws ForbiddenError for UNCONFIRMED -> CONFIRMED without canConfirm and leaves status unchanged', async () => {
    const { bug, actor } = await setup();

    await expect(
      updateBug(bug.id, { status: 'CONFIRMED' }, ACTOR, actor.id),
    ).rejects.toBeInstanceOf(ForbiddenError);
    expect((await reload(bug.id)).status).toBe('UNCONFIRMED');
    expect(await activityCount(bug.id)).toBe(0);
  });

  it('allows UNCONFIRMED -> CONFIRMED with canConfirm', async () => {
    const { bug, actor } = await setup({ canConfirm: true });

    await updateBug(bug.id, { status: 'CONFIRMED' }, ACTOR, actor.id);

    expect((await reload(bug.id)).status).toBe('CONFIRMED');
  });

  it('does not require canConfirm to move to RESOLVED', async () => {
    const { bug, actor } = await setup();

    await updateBug(bug.id, { status: 'RESOLVED', resolution: 'FIXED' }, ACTOR, actor.id);

    expect((await reload(bug.id)).status).toBe('RESOLVED');
  });

  it('does not require canConfirm when the status stays CONFIRMED', async () => {
    const { bug, actor } = await setup();
    await setState(bug.id, { status: 'CONFIRMED' });

    await updateBug(bug.id, { status: 'CONFIRMED', summary: 'renamed' }, ACTOR, actor.id);

    expect((await reload(bug.id)).summary).toBe('renamed');
  });

  it('skips the check when no actorUserId is given', async () => {
    const { bug } = await setup();

    await updateBug(bug.id, { status: 'CONFIRMED' }, ACTOR);

    expect((await reload(bug.id)).status).toBe('CONFIRMED');
  });
});

describe('full lifecycle', () => {
  async function seed() {
    const t: Taxonomy = await createTaxonomy();
    const insider = await createGroupRow('insider');
    const entryGroup = await createGroupRow('entrants');
    const triageGroup = await createGroupRow('triagers');
    await setControl(t.product.id, entryGroup.id, { entry: true });
    await setControl(t.product.id, triageGroup.id, { canConfirm: true, editBugs: true });
    const reporter = await createUser({ email: 'reporter@x.io' });
    const triager = await createUser({ email: 'triager@x.io' });
    const outsider = await createUser({ email: 'outsider@x.io' });
    await addToGroup(reporter.id, entryGroup.id);
    await addToGroup(triager.id, triageGroup.id);
    await addToGroup(triager.id, insider.id);
    return { t, reporter, triager, outsider };
  }

  it('runs create -> comment -> confirm -> resolve -> reopen -> dependencies -> private comment', async () => {
    const { t, reporter, triager, outsider } = await seed();

    // 1. Create (reporter has entry; outsider does not).
    const input = {
      summary: 'Crash',
      productId: t.product.id,
      componentId: t.component.id,
      versionId: t.version.id,
      reporterEmail: reporter.email,
    };
    await expect(
      createBug({ ...input, reporterEmail: outsider.email }, outsider.id),
    ).rejects.toBeInstanceOf(ForbiddenError);
    const bug = await createBug(input, reporter.id);

    // 2. Comment.
    await prisma.bugComment.create({
      data: { bugId: bug.id, authorEmail: reporter.email, text: 'more info' },
    });

    // 3. Triage: confirm, then resolve.
    await updateBug(bug.id, { status: 'CONFIRMED' }, triager.email, triager.id);
    await updateBug(bug.id, { status: 'RESOLVED', resolution: 'FIXED' }, triager.email, triager.id);

    // 4. Reopen.
    await updateBug(bug.id, { status: 'REOPENED' }, triager.email, triager.id);
    expect(await reload(bug.id)).toMatchObject({ status: 'REOPENED', resolution: null });
    const activity = await listActivity(bug.id);
    expect(
      activity.filter((r) => r.field === 'status').map((r) => [r.oldValue, r.newValue]),
    ).toEqual([
      ['UNCONFIRMED', 'CONFIRMED'],
      ['CONFIRMED', 'RESOLVED'],
      ['RESOLVED', 'REOPENED'],
    ]);
    expect(
      activity.filter((r) => r.field === 'resolution').map((r) => [r.oldValue, r.newValue]),
    ).toEqual([
      [null, 'FIXED'],
      ['FIXED', null],
    ]);
    expect(activity.map((r) => r.id)).toEqual([...activity.map((r) => r.id)].sort((a, b) => a - b));

    // 5. Dependencies.
    // Dynamic import so the other describes in this file still run before dependencyRepository exists.
    const { addDependency } = await import('../../src/repositories/dependencyRepository');
    const other = await insertBug(t);
    await addDependency(bug.id, other.id);
    await expect(addDependency(other.id, bug.id)).rejects.toBeInstanceOf(WorkflowError);

    // 6. Private comment edits.
    const triagerComment = await prisma.bugComment.create({
      data: { bugId: bug.id, authorEmail: triager.email, text: 'internal' },
    });
    await editComment(triagerComment.id, triager.id, { isPrivate: true });
    expect(
      (await prisma.bugComment.findUniqueOrThrow({ where: { id: triagerComment.id } })).isPrivate,
    ).toBe(true);

    const outsiderComment = await prisma.bugComment.create({
      data: { bugId: bug.id, authorEmail: outsider.email, text: 'mine' },
    });
    await expect(
      editComment(outsiderComment.id, outsider.id, { isPrivate: true }),
    ).rejects.toBeInstanceOf(ForbiddenError);
    // Task 47: private-comment existence is not leaked — a non-insider's edit
    // attempt (any field) fails closed as "not found", not "forbidden".
    await expect(
      editComment(triagerComment.id, reporter.id, { text: 'hijack' }),
    ).rejects.toBeInstanceOf(NotFoundError);
  });
});
