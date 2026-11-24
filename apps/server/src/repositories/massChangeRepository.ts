import { prisma } from '../db';
import {
  ForbiddenError,
  ValidationError,
  WorkflowError,
} from '../errors';
import { applyBugUpdate, getBug, type BugPatch } from './bugRepository';
import {
  getProductControls,
  getUserGroupIds,
} from './permissionRepository';
import { isTimeTrackingMember } from './timeTrackingRepository';
import { sendBugMail } from '../notifications/bugmail';
import { runBugAfterUpdateHooks } from '../extensions/registry';

export interface MassChangeResult {
  id: number;
  deltaTs: string;
}

/**
 * Permission-checked mass change: applies one patch to every selected bug in
 * a single transaction. Any failure (workflow, tuple, duplicate safety) rolls
 * back every bug's changes and no bugmail goes out.
 *
 * Per-bug gates (visibility 404, product editbugs 403, time-tracking 403) run
 * before any mutation so a bad selection aborts the whole request.
 */
export async function updateBugsMass(
  ids: number[],
  patch: BugPatch,
  actorEmail: string,
  actorUserId: number,
): Promise<MassChangeResult[]> {
  const uniqueIds = [...new Set(ids)].sort((a, b) => a - b);

  // Visibility first: an invisible selection is an indistinguishable 404.
  for (const id of uniqueIds) await getBug(id, actorUserId, actorEmail);
  // Every selected product must grant the actor editbugs: a product with no
  // group granting it does not allow mass edits for this actor.
  const groupIds = await getUserGroupIds(actorUserId);
  const checkedProducts = new Set<number>();
  for (const id of uniqueIds) {
    const bug = await prisma.bug.findUniqueOrThrow({
      where: { id },
      select: { productId: true },
    });
    if (checkedProducts.has(bug.productId)) continue;
    checkedProducts.add(bug.productId);
    const controls = await getProductControls(bug.productId);
    if (!controls.some((c) => c.editBugs && groupIds.includes(c.groupId))) {
      throw new ForbiddenError('not allowed to edit this bug');
    }
  }
  // Time patches are refused (before any write) to callers outside the
  // configured time-tracking group.
  if (
    (patch.estimatedTime !== undefined || patch.remainingTime !== undefined) &&
    !(await isTimeTrackingMember(actorUserId))
  ) {
    throw new ForbiddenError('not allowed to set time tracking fields');
  }

  const results = await prisma.$transaction(async (tx) => {
    const applied = [];
    for (const id of uniqueIds) {
      // A per-bug patch copy so one bug's hook mutations never leak into the
      // next bug's update.
      try {
        applied.push(
          await applyBugUpdate(tx, { id, patch: { ...patch }, actorEmail, actorUserId }),
        );
      } catch (err) {
        // A workflow violation (invalid transition, missing required comment)
        // aborts the whole mass change as a 400, like request validation.
        if (err instanceof WorkflowError) throw new ValidationError(err.message);
        throw err;
      }
    }
    return applied;
  });

  // Bugmail goes out only after the whole batch committed: one message per
  // recipient per bug, each localized and filtered for that recipient (shared
  // bugmail composition).
  for (const { bug, activity, oldBug, duplicateTargetId } of results) {
    await runBugAfterUpdateHooks({ id: bug.id, bug, activity, oldBug, actorEmail });
    if (activity.length > 0) {
      await sendBugMail(
        bug.id,
        actorEmail,
        activity,
        'FIELD_CHANGE',
        undefined,
        oldBug,
      ).catch((err: unknown) => {
        console.error(
          '[bugmail] failed to send mass-change notification for bug %d: %s',
          bug.id,
          err,
        );
      });
    }
  }
  return results.map((r) => ({ id: r.bug.id, deltaTs: r.bug.updatedAt.toISOString() }));
}
