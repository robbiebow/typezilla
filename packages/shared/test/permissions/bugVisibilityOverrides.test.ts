/**
 * M1 security gate, tester C (RED step): reporter and CC override semantics
 * for bug visibility.
 *
 * Contract for the builder (packages/shared/src/permissions/bugVisibility.ts):
 *
 * `reporterAccessible` and `cclistAccessible` describe ONE bug (per-Bug
 * columns, Bugzilla 5.2 `bugs.reporter_accessible` / `bugs.cclist_accessible`);
 * they are not global or Group-level state. A user who holds BOTH roles on
 * the bug (reporter and CC) is granted access when EITHER flag is true —
 * the two overrides OR together, mirroring Bugzilla 5.2
 * `Bug::_user_has_bug_rights`. Each read path (list, CSV export, detail)
 * must apply exactly these semantics, so the shared check stays pure and
 * free of cross-bug state.
 */
import { describe, expect, it } from 'vitest';
import type { ProductGroupControlRecord } from '@typezilla/shared';
import { canSeeBug } from '@typezilla/shared/permissions/bugVisibility';

interface Ctx {
  userGroupIds: readonly number[];
  userId: number | null;
  bugGroupIds: readonly number[];
  reporterId: number | null;
  ccUserIds: readonly number[];
  reporterAccessible: boolean;
  cclistAccessible: boolean;
  productControls: readonly ProductGroupControlRecord[];
}

const ctx = (over: Partial<Ctx> = {}): Ctx => ({
  userGroupIds: [],
  userId: 1,
  bugGroupIds: [],
  reporterId: null,
  ccUserIds: [],
  reporterAccessible: true,
  cclistAccessible: true,
  productControls: [],
  ...over,
});

const control = (
  over: Partial<ProductGroupControlRecord> = {},
): ProductGroupControlRecord => ({
  groupId: 100,
  memberControl: 'NA',
  otherControl: 'NA',
  entry: false,
  canConfirm: false,
  editBugs: false,
  ...over,
});

/** The viewer is the bug's reporter AND on its CC list, but misses the mandatory group. */
const reporterAndCc = (flags: { reporterAccessible: boolean; cclistAccessible: boolean }) =>
  ctx({
    userId: 7,
    bugGroupIds: [9],
    userGroupIds: [],
    reporterId: 7,
    ccUserIds: [7],
    ...flags,
  });

// ---------------------------------------------------------------------------
// 1. Reporter and CC overrides OR together for the same user
// ---------------------------------------------------------------------------

describe('canSeeBug: reporter and CC overrides OR together for the same user', () => {
  it('a user who is both reporter and CC sees the bug when both flags are true', () => {
    expect(
      canSeeBug(reporterAndCc({ reporterAccessible: true, cclistAccessible: true })),
    ).toBe(true);
  });

  it('a user who is both reporter and CC sees the bug when only reporter_accessible is true', () => {
    expect(
      canSeeBug(reporterAndCc({ reporterAccessible: true, cclistAccessible: false })),
    ).toBe(true);
  });

  it('a user who is both reporter and CC sees the bug when only cclist_accessible is true', () => {
    expect(
      canSeeBug(reporterAndCc({ reporterAccessible: false, cclistAccessible: true })),
    ).toBe(true);
  });

  it('a user who is both reporter and CC cannot see the bug when both flags are false', () => {
    expect(
      canSeeBug(reporterAndCc({ reporterAccessible: false, cclistAccessible: false })),
    ).toBe(false);
  });

  it('a member of every mandatory bug group sees the bug regardless of both override flags', () => {
    expect(
      canSeeBug(
        reporterAndCc({ reporterAccessible: false, cclistAccessible: false }),
      ),
    ).toBe(false);
    expect(
      canSeeBug(
        ctx({
          userId: 7,
          bugGroupIds: [9],
          userGroupIds: [9],
          reporterId: 7,
          ccUserIds: [7],
          reporterAccessible: false,
          cclistAccessible: false,
        }),
      ),
    ).toBe(true);
  });

  it('the OR does not leak to a user holding only one role', () => {
    const base = { userId: 7, bugGroupIds: [9], userGroupIds: [] };
    // Reporter only: the CC flag must not rescue them.
    expect(
      canSeeBug(
        ctx({ ...base, reporterId: 7, ccUserIds: [], reporterAccessible: false, cclistAccessible: true }),
      ),
    ).toBe(false);
    // CC only: the reporter flag must not rescue them.
    expect(
      canSeeBug(
        ctx({ ...base, reporterId: null, ccUserIds: [7], reporterAccessible: true, cclistAccessible: false }),
      ),
    ).toBe(false);
  });

  it('a mandatory product control still blocks the reporter/CC overrides', () => {
    expect(
      canSeeBug({
        ...reporterAndCc({ reporterAccessible: true, cclistAccessible: true }),
        productControls: [control({ groupId: 100, otherControl: 'Mandatory' })],
      }),
    ).toBe(false);
  });
});

// ---------------------------------------------------------------------------
// 2. Per-bug semantics: the flags describe one bug, with no shared state
//    (list, CSV and detail must therefore observe identical results)
// ---------------------------------------------------------------------------

describe('canSeeBug: per-bug flags are evaluated per bug with no cross-bug state', () => {
  it('gives independent results for two bugs whose flags differ', () => {
    const viewer = { userId: 7, bugGroupIds: [9], userGroupIds: [], reporterId: 7, ccUserIds: [7] };
    const locked = canSeeBug(ctx({ ...viewer, reporterAccessible: false, cclistAccessible: false }));
    const unlocked = canSeeBug(ctx({ ...viewer, reporterAccessible: true, cclistAccessible: false }));

    expect(locked).toBe(false);
    expect(unlocked).toBe(true);
  });

  it('returns the same result on repeated evaluation of the same context', () => {
    const c = reporterAndCc({ reporterAccessible: true, cclistAccessible: false });

    expect(canSeeBug(c)).toBe(canSeeBug(c));
    expect(canSeeBug(c)).toBe(true);
  });

  it('a different viewer of the same bug gets an independent answer', () => {
    const bug = { bugGroupIds: [9], reporterId: 7, ccUserIds: [7], reporterAccessible: true, cclistAccessible: false };

    expect(canSeeBug(ctx({ ...bug, userId: 7, userGroupIds: [] }))).toBe(true);
    expect(canSeeBug(ctx({ ...bug, userId: 8, userGroupIds: [] }))).toBe(false);
  });
});
