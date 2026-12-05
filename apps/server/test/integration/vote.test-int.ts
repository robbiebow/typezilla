/**
 * Contract for the builder (M5 Wave 3, docs/plans/pv1-017-m5-brief.md):
 * `src/repositories/voteRepository.ts` exports:
 * - `castVote(bugId, email, count)` — sets the user's vote on the bug inside a
 *   serializable transaction. Returns `{ created, total, mine }` where `created`
 *   is true when a `BugVote` row was inserted, false when an existing row was
 *   changed. `count` must be a positive integer (ValidationError). Unknown bug
 *   → NotFoundError. `Product.votesPerUser === 0` → ForbiddenError. A count
 *   that would push the user past their per-product budget (sum of the user's
 *   BugVote counts across all bugs in the product, with the new count replacing
 *   the existing row on change) → ConflictError; nothing is written.
 * - `removeVote(bugId, email)` — idempotent delete; always allowed, even when
 *   `votesPerUser === 0`. Unknown bug → NotFoundError.
 * - `getVoteState(bugId, email)` — `{ total, mine }` for the bug / caller.
 * Invariants on every mutation:
 * - `Bug.votesTotal` always equals `SUM(BugVote.count)` for that bug.
 * - Each effective mutation writes one `votes` activity row whose old/new
 *   values are the bug's total before/after the mutation. A no-op cast
 *   (same count) writes no rows. Failed casts write nothing (rollback).
 * - When the new total reaches `Product.votesToConfirm` (> 0) and the bug is
 *   UNCONFIRMED, the bug is auto-confirmed inside the same transaction without
 *   confirm rights: status → CONFIRMED and, if not already true, `everconfirmed`
 *   → true, with `status` and (first time only) `everconfirmed` activity rows
 *   after the `votes` row. CONFIRMED/RESOLVED/IN_PROGRESS bugs are never
 *   promoted and their votes are retained.
 * - Concurrent serializable casts cannot exceed the budget; Prisma P2034
 *   serialization failures and budget conflicts both surface as ConflictError.
 */
import { describe, expect, it } from 'vitest';
import { INT32_MAX } from '@typezilla/shared';
import { prisma } from '../../src/db';
import { ConflictError, ForbiddenError, NotFoundError, ValidationError } from '../../src/errors';
// RED (Wave 3): voteRepository does not exist yet.
import { castVote, getVoteState, removeVote } from '../../src/repositories/voteRepository';
import { createTaxonomy, insertBug } from '../helpers/fixtures';

const VOTER = 'voter@x.io';
const OTHER = 'other@x.io';

/** A taxonomy whose product has the given vote policy, plus one UNCONFIRMED bug. */
async function setup(
  policy: { votesPerUser?: number; votesToConfirm?: number } = {},
  suffix = '1',
) {
  const t = await createTaxonomy(suffix);
  await prisma.product.update({
    where: { id: t.product.id },
    data: {
      votesPerUser: policy.votesPerUser ?? 10,
      votesToConfirm: policy.votesToConfirm ?? 0,
    },
  });
  const bug = await insertBug(t);
  return { t, bug };
}

const reloadBug = (id: number) => prisma.bug.findUniqueOrThrow({ where: { id } });
const votesSum = async (bugId: number) =>
  Number(
    (await prisma.bugVote.aggregate({ where: { bugId }, _sum: { count: true } }))._sum.count ?? 0,
  );
const activityRows = (bugId: number) =>
  prisma.bugActivity.findMany({ where: { bugId }, orderBy: { id: 'asc' } });

/** Asserts the denormalized total matches SUM(BugVote.count). */
async function expectTotalsInSync(bugId: number) {
  expect((await reloadBug(bugId)).votesTotal).toBe(await votesSum(bugId));
}

describe('voteRepository basics', () => {
  it('casts a vote, creating a BugVote row and updating votesTotal', async () => {
    const { bug } = await setup();

    const result = await castVote(bug.id, VOTER, 3);

    expect(result).toMatchObject({ created: true, total: 3, mine: 3 });
    expect(await votesSum(bug.id)).toBe(3);
    await expectTotalsInSync(bug.id);
  });

  it('changes an existing vote and keeps votesTotal equal to SUM(count)', async () => {
    const { bug } = await setup();
    await castVote(bug.id, VOTER, 2);

    const result = await castVote(bug.id, VOTER, 5);

    expect(result).toMatchObject({ created: false, total: 5, mine: 5 });
    expect(await votesSum(bug.id)).toBe(5);
    await expectTotalsInSync(bug.id);
  });

  it('treats a same-count cast as a no-op: no activity row, total unchanged', async () => {
    const { bug } = await setup();
    await castVote(bug.id, VOTER, 2);
    const before = (await reloadBug(bug.id)).votesTotal;
    const rowsBefore = await prisma.bugActivity.count({ where: { bugId: bug.id } });

    const result = await castVote(bug.id, VOTER, 2);

    expect(result).toMatchObject({ created: false, total: before, mine: 2 });
    expect(await prisma.bugActivity.count({ where: { bugId: bug.id } })).toBe(rowsBefore);
    await expectTotalsInSync(bug.id);
  });

  it('removes a vote, and removal is idempotent with no extra activity', async () => {
    const { bug } = await setup();
    await castVote(bug.id, VOTER, 4);

    await removeVote(bug.id, VOTER);
    await expect(removeVote(bug.id, VOTER)).resolves.not.toThrow();

    expect(await votesSum(bug.id)).toBe(0);
    expect((await reloadBug(bug.id)).votesTotal).toBe(0);
    // Effective cast and effective removal each write one `votes` activity row.
    const removals = (await activityRows(bug.id)).filter((r) => r.field === 'votes');
    expect(removals).toHaveLength(2);
  });

  it('getVoteState reports the bug total and the caller own count', async () => {
    const { bug } = await setup();
    await castVote(bug.id, VOTER, 2);
    await castVote(bug.id, OTHER, 5);

    expect(await getVoteState(bug.id, VOTER)).toEqual({ total: 7, mine: 2 });
    expect(await getVoteState(bug.id, 'nobody@x.io')).toEqual({ total: 7, mine: 0 });
  });

  it('throws NotFoundError for an unknown bug', async () => {
    await setup();

    await expect(castVote(999_999, VOTER, 1)).rejects.toBeInstanceOf(NotFoundError);
    await expect(removeVote(999_999, VOTER)).rejects.toBeInstanceOf(NotFoundError);
    await expect(getVoteState(999_999, VOTER)).rejects.toBeInstanceOf(NotFoundError);
  });

  it('throws ValidationError for non-positive or non-integer counts', async () => {
    const { bug } = await setup();

    for (const bad of [0, -1, 1.5, NaN]) {
      await expect(castVote(bug.id, VOTER, bad)).rejects.toBeInstanceOf(ValidationError);
    }
    expect(await votesSum(bug.id)).toBe(0);
  });
});

describe('vote activity', () => {
  it('repairs a drifted total on cast and records the actual old and recomputed totals', async () => {
    const { bug } = await setup();
    await castVote(bug.id, OTHER, 4);
    await prisma.bug.update({ where: { id: bug.id }, data: { votesTotal: 99 } });

    const result = await castVote(bug.id, VOTER, 2);

    expect(result).toMatchObject({ created: true, total: 6, mine: 2 });
    await expectTotalsInSync(bug.id);
    const rows = (await activityRows(bug.id)).filter((r) => r.field === 'votes');
    expect(rows.at(-1)).toMatchObject({ oldValue: '99', newValue: '6' });
  });

  it('records votes activity with the old and new bug totals on cast, change, and remove', async () => {
    const { bug } = await setup();
    await castVote(bug.id, VOTER, 2);
    await castVote(bug.id, VOTER, 5);
    await castVote(bug.id, OTHER, 1);
    await removeVote(bug.id, VOTER);

    const rows = (await activityRows(bug.id)).filter((r) => r.field === 'votes');
    expect(rows.map((r) => [r.actorEmail, r.oldValue, r.newValue])).toEqual([
      [VOTER, '0', '2'],
      [VOTER, '2', '5'],
      [OTHER, '5', '6'],
      [VOTER, '6', '1'],
    ]);
  });

  it('keeps votesTotal equal to SUM(count) after every mutation kind', async () => {
    const { t, bug } = await setup();
    const bug2 = await insertBug(t);

    await castVote(bug.id, VOTER, 1);
    await castVote(bug2.id, VOTER, 2);
    await castVote(bug.id, VOTER, 4);
    await castVote(bug.id, OTHER, 3);
    await removeVote(bug2.id, VOTER);
    await castVote(bug.id, OTHER, 1);

    await expectTotalsInSync(bug.id);
    await expectTotalsInSync(bug2.id);
  });
});

describe('per-product per-user budget', () => {
  it('allows a cast that exactly exhausts the budget', async () => {
    const { bug } = await setup({ votesPerUser: 3 });

    await expect(castVote(bug.id, VOTER, 3)).resolves.toMatchObject({ total: 3 });
    await expectTotalsInSync(bug.id);
  });

  it('rejects a cast one over the budget and writes nothing (rollback)', async () => {
    const { bug } = await setup({ votesPerUser: 3 });

    await expect(castVote(bug.id, VOTER, 4)).rejects.toBeInstanceOf(ConflictError);

    expect(await votesSum(bug.id)).toBe(0);
    expect((await reloadBug(bug.id)).votesTotal).toBe(0);
    expect(await prisma.bugActivity.count({ where: { bugId: bug.id } })).toBe(0);
  });

  it('counts the budget across all bugs in the product', async () => {
    const { t, bug } = await setup({ votesPerUser: 5 });
    const bug2 = await insertBug(t);
    await castVote(bug.id, VOTER, 3);

    // 3 used; 3 more on another bug would be 6 > 5.
    await expect(castVote(bug2.id, VOTER, 3)).rejects.toBeInstanceOf(ConflictError);
    // 2 more fits exactly.
    await expect(castVote(bug2.id, VOTER, 2)).resolves.toMatchObject({ total: 2 });
    await expectTotalsInSync(bug2.id);
  });

  it('replaces the existing row when checking a change, not adding to it', async () => {
    const { t, bug } = await setup({ votesPerUser: 5 });
    const bug2 = await insertBug(t);
    await castVote(bug.id, VOTER, 3);
    await castVote(bug2.id, VOTER, 1);

    // Used 4 of 5; raising bug2 to 2 fits; raising bug to 3+? change bug 3->2 also fits.
    await expect(castVote(bug2.id, VOTER, 2)).resolves.toMatchObject({ created: false });
    // Raising bug 3 -> 4 would need 4+2 = 6 > 5.
    await expect(castVote(bug.id, VOTER, 4)).rejects.toBeInstanceOf(ConflictError);
    expect((await reloadBug(bug.id)).votesTotal).toBe(3);
  });

  it('rolls back the changed row and votesTotal on a budget-conflicting change', async () => {
    const { t, bug } = await setup({ votesPerUser: 5 });
    await castVote(bug.id, VOTER, 2);
    const bug2 = await insertBug(t);
    await castVote(bug2.id, VOTER, 3);
    const rowsBefore = await prisma.bugActivity.count({ where: { bugId: bug.id } });

    await expect(castVote(bug.id, VOTER, 3)).rejects.toBeInstanceOf(ConflictError); // 3+3=6>4

    expect(await votesSum(bug.id)).toBe(2);
    expect((await reloadBug(bug.id)).votesTotal).toBe(2);
    expect(await prisma.bugActivity.count({ where: { bugId: bug.id } })).toBe(rowsBefore);
  });

  it('applies the budget per user: other users are unaffected', async () => {
    const { bug } = await setup({ votesPerUser: 2 });
    await castVote(bug.id, VOTER, 2);

    await expect(castVote(bug.id, OTHER, 2)).resolves.toMatchObject({ total: 4 });
    // VOTER has already used 2 of 2; raising their own vote to 3 exceeds it.
    await expect(castVote(bug.id, VOTER, 3)).rejects.toBeInstanceOf(ConflictError);
  });

  it('applies the budget per product, not across products', async () => {
    const { bug } = await setup({ votesPerUser: 2 });
    await castVote(bug.id, VOTER, 2);
    const otherTaxonomy = await setup({ votesPerUser: 2 }, '2');

    await expect(castVote(otherTaxonomy.bug.id, VOTER, 2)).resolves.toMatchObject({ total: 2 });
  });

  it('frees budget after removal', async () => {
    const { t, bug } = await setup({ votesPerUser: 3 });
    const bug2 = await insertBug(t);
    await castVote(bug.id, VOTER, 3);
    await expect(castVote(bug2.id, VOTER, 1)).rejects.toBeInstanceOf(ConflictError);

    await removeVote(bug.id, VOTER);

    await expect(castVote(bug2.id, VOTER, 3)).resolves.toMatchObject({ total: 3 });
  });

  it('allows reducing a vote below a lowered budget even when usage stays above it', async () => {
    const { bug } = await setup({ votesPerUser: 10 });
    await castVote(bug.id, VOTER, 5);
    // An admin lowers the budget after the user already spent 5 of it.
    await prisma.product.update({ where: { id: bug.productId }, data: { votesPerUser: 3 } });

    // Reducing 5 -> 4 lowers usage even though 4 > 3, so it must be allowed.
    await expect(castVote(bug.id, VOTER, 4)).resolves.toMatchObject({ created: false, mine: 4 });
    await expectTotalsInSync(bug.id);

    // Increasing is still forbidden: 5 would raise usage back above the budget.
    await expect(castVote(bug.id, VOTER, 5)).rejects.toBeInstanceOf(ConflictError);
    expect(await votesSum(bug.id)).toBe(4);
    await expectTotalsInSync(bug.id);
  });

  it('forbids cast and change when votesPerUser is 0 but allows delete', async () => {
    const { bug } = await setup({ votesPerUser: 2 });
    await castVote(bug.id, VOTER, 1);
    await prisma.product.update({ where: { id: bug.productId }, data: { votesPerUser: 0 } });

    await expect(castVote(bug.id, VOTER, 1)).rejects.toBeInstanceOf(ForbiddenError);
    await expect(castVote(bug.id, VOTER, 2)).rejects.toBeInstanceOf(ForbiddenError); // change
    await expect(castVote(bug.id, VOTER, 1)).rejects.toBeInstanceOf(ForbiddenError); // no-op also forbidden

    await expect(removeVote(bug.id, VOTER)).resolves.not.toThrow();
    expect(await votesSum(bug.id)).toBe(0);
    expect((await reloadBug(bug.id)).votesTotal).toBe(0);
  });
});

describe('aggregate vote total limits', () => {
  it('rejects an overflowing second vote and rolls back all of its writes', async () => {
    const { bug } = await setup({ votesPerUser: INT32_MAX });
    await castVote(bug.id, VOTER, INT32_MAX);
    const bugBefore = await reloadBug(bug.id);
    const activityBefore = await activityRows(bug.id);

    await expect(castVote(bug.id, OTHER, INT32_MAX)).rejects.toMatchObject({
      name: 'ConflictError',
      message: expect.stringMatching(/vote total exceeded/i),
    });

    expect(await reloadBug(bug.id)).toEqual(bugBefore);
    expect(await prisma.bugVote.findMany({ where: { bugId: bug.id } })).toEqual([
      expect.objectContaining({ email: VOTER, count: INT32_MAX }),
    ]);
    expect(await activityRows(bug.id)).toEqual(activityBefore);
  });
});

describe('concurrent casts (serializable)', () => {
  it('cannot exceed the budget', async () => {
    const { t } = await setup({ votesPerUser: 3 });
    const bugs = [await insertBug(t), await insertBug(t)];

    // Two concurrent casts of 2 each by the same user; only 3 fit in the budget.
    await Promise.allSettled(bugs.map((b) => castVote(b.id, VOTER, 2)));

    // Invariant check only. The error mapping of the losing cast is asserted
    // deterministically in the next test; a conditional assertion here ran only
    // when the race happened to produce a rejection.
    const used = await Promise.all(bugs.map((b) => votesSum(b.id)));
    expect(used.reduce((a, b) => a + b, 0)).toBeLessThanOrEqual(3);
    for (const b of bugs) await expectTotalsInSync(b.id);
    // At least one cast succeeded (both failing would also satisfy the invariant,
    // but the budget of 3 always admits at least one cast of 2).
    expect(used.some((n) => n > 0)).toBe(true);
  });

  it('maps a conflicting second commit to ConflictError', async () => {
    const { t } = await setup({ votesPerUser: 3 });
    const bugs = [await insertBug(t), await insertBug(t)];

    // Deterministic version of the race's error mapping: the first commit takes
    // 2 of the 3-vote budget, so the second cast of 2 cannot fit and its conflict
    // must surface as ConflictError, never a raw driver error.
    await castVote(bugs[0].id, VOTER, 2);
    await expect(castVote(bugs[1].id, VOTER, 2)).rejects.toBeInstanceOf(ConflictError);
    expect((await votesSum(bugs[0].id)) + (await votesSum(bugs[1].id))).toBe(2);
    for (const b of bugs) await expectTotalsInSync(b.id);
  });
  it('two users concurrently voting on the same UNCONFIRMED bug cross the threshold exactly once', async () => {
    const { bug } = await setup({ votesToConfirm: 2 });

    // Either cast alone stays below the threshold; together they reach it.
    const results = await Promise.allSettled([
      castVote(bug.id, VOTER, 1),
      castVote(bug.id, OTHER, 1),
    ]);

    for (const r of results) {
      if (r.status === 'rejected') throw r.reason;
    }
    expect((await reloadBug(bug.id)).votesTotal).toBe(2);
    await expectTotalsInSync(bug.id);
    expect(await reloadBug(bug.id)).toMatchObject({ status: 'CONFIRMED', everconfirmed: true });
    const rows = await activityRows(bug.id);
    expect(rows.filter((r) => r.field === 'status')).toHaveLength(1);
    expect(rows.filter((r) => r.field === 'everconfirmed').length).toBeLessThanOrEqual(1);
  });
});

describe('auto-confirm at threshold', () => {
  it('confirms an UNCONFIRMED bug at the threshold without confirm rights', async () => {
    const { bug } = await setup({ votesToConfirm: 2 });

    await castVote(bug.id, VOTER, 2);

    expect(await reloadBug(bug.id)).toMatchObject({ status: 'CONFIRMED', everconfirmed: true });
  });

  it('writes votes, status, and everconfirmed activity rows in that order', async () => {
    const { bug } = await setup({ votesToConfirm: 2 });

    await castVote(bug.id, VOTER, 2);

    const rows = await activityRows(bug.id);
    expect(rows.map((r) => [r.field, r.oldValue, r.newValue])).toEqual([
      ['votes', '0', '2'],
      ['status', 'UNCONFIRMED', 'CONFIRMED'],
      ['everconfirmed', 'false', 'true'],
    ]);
  });

  it('only writes a status row when the bug was already everconfirmed (reopened latch)', async () => {
    const { bug } = await setup({ votesToConfirm: 2 });
    await castVote(bug.id, VOTER, 2); // confirms, everconfirmed = true
    await prisma.bug.update({
      where: { id: bug.id },
      data: { status: 'UNCONFIRMED', votesTotal: 0 },
    });
    await prisma.bugVote.deleteMany({ where: { bugId: bug.id } });
    await prisma.bugActivity.deleteMany({ where: { bugId: bug.id } });

    await castVote(bug.id, OTHER, 2);

    expect(await reloadBug(bug.id)).toMatchObject({ status: 'CONFIRMED', everconfirmed: true });
    const rows = await activityRows(bug.id);
    expect(rows.map((r) => r.field)).toEqual(['votes', 'status']);
  });

  it('removal below the threshold never demotes a confirmed bug', async () => {
    const { bug } = await setup({ votesToConfirm: 2 });
    await castVote(bug.id, VOTER, 2);
    expect((await reloadBug(bug.id)).status).toBe('CONFIRMED');

    await removeVote(bug.id, VOTER);

    expect(await reloadBug(bug.id)).toMatchObject({
      status: 'CONFIRMED',
      everconfirmed: true,
      votesTotal: 0,
    });
    await expectTotalsInSync(bug.id);
    // Only the `votes` removal row: no status or everconfirmed activity.
    const rows = await activityRows(bug.id);
    expect(rows.filter((r) => r.field === 'votes')).toHaveLength(2);
    expect(rows.filter((r) => r.field === 'status')).toHaveLength(1);
    expect(rows.filter((r) => r.field === 'everconfirmed')).toHaveLength(1);
  });

  it('does not promote when votesToConfirm is 0', async () => {
    const { bug } = await setup({ votesToConfirm: 0 });

    await castVote(bug.id, VOTER, 5);

    expect((await reloadBug(bug.id)).status).toBe('UNCONFIRMED');
  });

  it('promotes only at the threshold, not below it', async () => {
    const { bug } = await setup({ votesToConfirm: 3 });

    await castVote(bug.id, VOTER, 2);

    expect((await reloadBug(bug.id)).status).toBe('UNCONFIRMED');
  });

  it('keeps votes on a CONFIRMED bug without re-writing activity', async () => {
    const { bug } = await setup({ votesToConfirm: 2 });
    await prisma.bug.update({
      where: { id: bug.id },
      data: { status: 'CONFIRMED', everconfirmed: true },
    });

    await castVote(bug.id, VOTER, 1);

    expect(await reloadBug(bug.id)).toMatchObject({ status: 'CONFIRMED', votesTotal: 1 });
    expect((await activityRows(bug.id)).map((r) => r.field)).toEqual(['votes']);
  });

  it('does not promote a RESOLVED bug, and retains its votes', async () => {
    const { bug } = await setup({ votesToConfirm: 1 });
    await prisma.bug.update({
      where: { id: bug.id },
      data: { status: 'RESOLVED', resolution: 'FIXED', everconfirmed: true },
    });

    await castVote(bug.id, VOTER, 2);

    expect(await reloadBug(bug.id)).toMatchObject({
      status: 'RESOLVED',
      resolution: 'FIXED',
      votesTotal: 2,
    });
  });

  it('does not promote an IN_PROGRESS bug', async () => {
    const { bug } = await setup({ votesToConfirm: 1 });
    await prisma.bug.update({
      where: { id: bug.id },
      data: { status: 'IN_PROGRESS', everconfirmed: true },
    });

    await castVote(bug.id, VOTER, 1);

    expect((await reloadBug(bug.id)).status).toBe('IN_PROGRESS');
  });
});
