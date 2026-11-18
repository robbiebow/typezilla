import { BugStatus, canCast, INT32_MAX, shouldAutoConfirm } from "@typezilla/shared";
import { Prisma } from "../generated/prisma/client";
import { prisma } from "../db";
import {
  ConflictError,
  ForbiddenError,
  NotFoundError,
  ValidationError,
} from "../errors";
import { prismaCode } from "./prismaErrors";
import { recordActivity } from "./activity";

/** The bug's vote total plus the caller's own count. */
export type VoteState = { total: number; mine: number };

/** `castVote` result: state after the cast plus whether a row was created. */
export type CastVoteResult = VoteState & { created: boolean };

/**
 * Rethrows domain errors untouched. Maps serialization failures (P2034,
 * including deadlocks) and duplicate-key races from concurrent casts creating
 * the same BugVote row (P2002) to ConflictError so callers can retry.
 */
function mapTxError(err: unknown): never {
  if (
    err instanceof ValidationError ||
    err instanceof NotFoundError ||
    err instanceof ForbiddenError ||
    err instanceof ConflictError
  )
    throw err;
  const code = prismaCode(err);
  // P2002 defensively covers a concurrent insert of the same (bugId, email)
  // vote racing the upsert; both contenders get a retryable ConflictError.
  // The bug-row lock usually serializes same-bug casts, so this is a safety net.
  if (code === "P2034" || code === "P2002")
    throw new ConflictError("concurrent modification — please retry");
  throw err;
}

/**
 * Sets the caller's vote on the bug inside a serializable transaction:
 * budget check, BugVote upsert, votesTotal maintenance, `votes` activity, and
 * transactional auto-confirm (status + everconfirmed latch).
 */
export async function castVote(
  bugId: number,
  email: string,
  count: number,
): Promise<CastVoteResult> {
  if (!Number.isInteger(count) || count <= 0)
    throw new ValidationError("count must be a positive integer");
  try {
    return await prisma.$transaction(
      async (tx) => {
        // Lock the bug row first: under serializable isolation plain reads take
        // shared locks, so two same-bug casts would deadlock upgrading them.
        await tx.$queryRaw`SELECT id FROM Bug WHERE id = ${bugId} FOR UPDATE`;
        const bug = await tx.bug.findUnique({
          where: { id: bugId },
          include: { product: true },
        });
        if (!bug) throw new NotFoundError("bug not found");
        const { votesPerUser, votesToConfirm } = bug.product;
        if (votesPerUser === 0)
          throw new ForbiddenError("voting is disabled for this product");

        const existing = await tx.bugVote.findUnique({
          where: { bugId_email: { bugId, email } },
        });

        // The budget spans all of the user's votes in the product, with the new
        // count replacing the existing row on this bug — so usage excludes this
        // bug's current row and the check is against the resulting total. A
        // reduction (or no-op) never raises usage, so it stays allowed even when
        // a lowered budget left the user over it; only increases must fit the
        // budget (resulting usage ≤ max(current usage, budget)).
        const otherVotes = await tx.bugVote.aggregate({
          where: { email, bugId: { not: bugId }, bug: { productId: bug.productId } },
          _sum: { count: true },
        });
        const used = otherVotes._sum.count ?? 0;
        if (count > (existing?.count ?? 0) && !canCast(used, count, votesPerUser))
          throw new ConflictError("vote budget exceeded");

        if (existing && existing.count === count)
          return { created: false, total: bug.votesTotal, mine: count };

        if (existing)
          await tx.bugVote.update({
            where: { bugId_email: { bugId, email } },
            data: { count },
          });
        else await tx.bugVote.create({ data: { bugId, email, count } });
        // Recompute while holding the same-bug lock so casts and removals share
        // one total-maintenance strategy and repair denormalized-total drift.
        const votes = await tx.bugVote.aggregate({ where: { bugId }, _sum: { count: true } });
        const total = votes._sum.count ?? 0;
        if (total > INT32_MAX)
          throw new ConflictError("vote total exceeded INT32_MAX");
        await tx.bug.update({ where: { id: bugId }, data: { votesTotal: total } });
        await recordActivity(tx, bugId, email, "votes", bug.votesTotal, total);

        // Auto-confirm is a latch: only UNCONFIRMED bugs promote, and the
        // `everconfirmed` activity row is written at most once per bug.
        if (
          bug.status === BugStatus.UNCONFIRMED &&
          shouldAutoConfirm(total, votesToConfirm)
        ) {
          const firstConfirm = !bug.everconfirmed;
          await tx.bug.update({
            where: { id: bugId },
            data: {
              status: BugStatus.CONFIRMED,
              ...(firstConfirm ? { everconfirmed: true } : {}),
            },
          });
          await recordActivity(tx, bugId, email, "status", bug.status, BugStatus.CONFIRMED);
          if (firstConfirm)
            await recordActivity(tx, bugId, email, "everconfirmed", false, true);
        }

        return { created: !existing, total, mine: count };
      },
      { isolationLevel: Prisma.TransactionIsolationLevel.Serializable },
    );
  } catch (err) {
    mapTxError(err);
  }
}

/** Idempotently removes the caller's vote. Always allowed, even at a zero budget. */
export async function removeVote(bugId: number, email: string): Promise<void> {
  try {
    await prisma.$transaction(
      async (tx) => {
        // Same upfront bug-row lock as `castVote`, keeping lock order stable.
        await tx.$queryRaw`SELECT id FROM Bug WHERE id = ${bugId} FOR UPDATE`;
        const bug = await tx.bug.findUnique({ where: { id: bugId } });
        if (!bug) throw new NotFoundError("bug not found");
        const existing = await tx.bugVote.findUnique({
          where: { bugId_email: { bugId, email } },
        });
        if (!existing) return;
        await tx.bugVote.delete({ where: { bugId_email: { bugId, email } } });
        // Recompute from the remaining rows so `votesTotal === SUM(count)` holds
        // even if the denormalised column had drifted.
        const remaining = await tx.bugVote.aggregate({ where: { bugId }, _sum: { count: true } });
        const total = remaining._sum.count ?? 0;
        await tx.bug.update({ where: { id: bugId }, data: { votesTotal: total } });
        await recordActivity(tx, bugId, email, "votes", bug.votesTotal, total);
      },
      { isolationLevel: Prisma.TransactionIsolationLevel.Serializable },
    );
  } catch (err) {
    mapTxError(err);
  }
}

/** The bug's vote total and the caller's own count (0 when they have none). */
export async function getVoteState(bugId: number, email: string): Promise<VoteState> {
  const bug = await prisma.bug.findUnique({
    where: { id: bugId },
    include: { votes: { where: { email } } },
  });
  if (!bug) throw new NotFoundError("bug not found");
  return { total: bug.votesTotal, mine: bug.votes[0]?.count ?? 0 };
}
