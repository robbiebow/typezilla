import fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import type { ProductGroupControlRecord, VisibilityControl } from '@typezilla/shared';
// The builder creates this module in Wave 3 (plan task 15).
import { canSeeBug } from '@typezilla/shared/permissions/bugVisibility';

/**
 * Proposed input contract for `canSeeBug` (pure, shared logic only).
 *
 * Modeled on Bugzilla 5.2 `Bug::_user_has_bug_rights`:
 *
 * A user can see a bug when any of the following holds:
 *  1. they are a member of every mandatory bug group (AND semantics), or
 *  2. they reported the bug and the bug is reporter-accessible, or
 *  3. they are on the CC list and the bug is cc-list-accessible, or
 *  4. no product group-control row that applies to them is Mandatory.
 *
 * `userId: null` models an anonymous / logged-out user. The `entry` flag on
 * product group controls gates bug creation, not viewing existing bugs
 * (Bugzilla 5.2 semantics), so it does not affect `canSeeBug`.
 */
interface BugVisibilityContext {
  /** Groups the viewing user belongs to; empty for anonymous users. */
  userGroupIds: readonly number[];
  /** Viewing user id, or null for anonymous. */
  userId: number | null;
  /** Mandatory bug groups (`bug_group_map`); the user needs ALL of them. */
  bugGroupIds: readonly number[];
  /** Reporter of the bug, or null (e.g. imported / anonymous bug). */
  reporterId: number | null;
  /** Users on the bug CC list. */
  ccUserIds: readonly number[];
  /** Bug's `reporter_accessible` flag. */
  reporterAccessible: boolean;
  /** Bug's `cclist_accessible` flag. */
  cclistAccessible: boolean;
  /** Product `group_control_map` rows for the bug's product. */
  productControls: readonly ProductGroupControlRecord[];
}

const CONTROL_VALUES: readonly VisibilityControl[] = ['NA', 'Open', 'Shown', 'Mandatory'];

const ctx = (over: Partial<BugVisibilityContext> = {}): BugVisibilityContext => ({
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

// ---------------------------------------------------------------------------
// Arbitrary generators (deterministic, isolated — no shared mutable state)
// ---------------------------------------------------------------------------

/** Distinct ids in [1, 1000] with length between min and maxLen. */
const distinctIds = (min: number, maxLen: number) =>
  fc
    .array(fc.integer({ min: 1, max: 1000 }), { minLength: min, maxLength: maxLen })
    .map((ids) => [...new Set(ids)]);

/** A user id that is not one of the given group ids (ids share a range). */
const userIdOutsideGroups = (groups: readonly number[]) =>
  fc.integer({ min: 1, max: 1000 }).filter((id) => !groups.includes(id));

const groupsAndOutsideUser = (min: number, maxLen: number) =>
  distinctIds(min, maxLen).chain((bugGroups) =>
    userIdOutsideGroups(bugGroups).map((userId) => [bugGroups, userId] as const),
  );

/** Restricts membership so the user misses the last mandatory group. */
const missingLastGroup = (bugGroups: readonly number[]) => bugGroups.slice(0, -1);

// ---------------------------------------------------------------------------
// 1. Bug-group AND semantics
// ---------------------------------------------------------------------------

describe('canSeeBug: mandatory bug groups (AND semantics)', () => {
  it('is visible when the user is a member of every mandatory bug group, regardless of overrides', () => {
    fc.assert(
      fc.property(distinctIds(1, 5), distinctIds(0, 4), (bugGroups, extraUserGroups) => {
        const visible = canSeeBug(
          ctx({
            bugGroupIds: bugGroups,
            userGroupIds: [...bugGroups, ...extraUserGroups],
            reporterAccessible: false,
            cclistAccessible: false,
          }),
        );
        expect(visible).toBe(true);
      }),
    );
  });

  it('is not visible when the user is missing at least one mandatory bug group and no override applies', () => {
    fc.assert(
      fc.property(distinctIds(1, 5), (bugGroups) => {
        const visible = canSeeBug(
          ctx({
            bugGroupIds: bugGroups,
            userGroupIds: missingLastGroup(bugGroups),
            reporterAccessible: false,
            cclistAccessible: false,
          }),
        );
        expect(visible).toBe(false);
      }),
    );
  });

  it('is not visible when the user is missing exactly one of several mandatory bug groups', () => {
    fc.assert(
      fc.property(distinctIds(2, 5), distinctIds(0, 3), (bugGroups, extra) => {
        const missing = bugGroups[bugGroups.length - 1];
        const userGroups = [...bugGroups.slice(0, -1), ...extra].filter((g) => g !== missing);
        expect(
          canSeeBug(
            ctx({
              bugGroupIds: bugGroups,
              userGroupIds: userGroups,
              reporterAccessible: false,
              cclistAccessible: false,
            }),
          ),
        ).toBe(false);
      }),
    );
  });

  it('a nonmember with no groups and no override cannot see a restricted bug', () => {
    expect(
      canSeeBug(
        ctx({
          bugGroupIds: [7],
          userGroupIds: [],
          userId: 42,
          reporterAccessible: false,
          cclistAccessible: false,
        }),
      ),
    ).toBe(false);
  });
});

// ---------------------------------------------------------------------------
// 2. Reporter and CC overrides
// ---------------------------------------------------------------------------

describe('canSeeBug: reporter and CC overrides', () => {
  it('the reporter sees the bug exactly when it is reporter-accessible', () => {
    fc.assert(
      fc.property(
        groupsAndOutsideUser(1, 4),
        fc.boolean(),
        ([bugGroups, userId], reporterAccessible) => {
          const visible = canSeeBug(
            ctx({
              userId,
              bugGroupIds: bugGroups,
              userGroupIds: missingLastGroup(bugGroups),
              reporterId: userId,
              reporterAccessible,
              cclistAccessible: false,
            }),
          );
          expect(visible).toBe(reporterAccessible);
        },
      ),
    );
  });

  it('a CC user sees the bug exactly when it is cc-list-accessible', () => {
    fc.assert(
      fc.property(
        groupsAndOutsideUser(1, 4),
        fc.boolean(),
        ([bugGroups, userId], cclistAccessible) => {
          const visible = canSeeBug(
            ctx({
              userId,
              bugGroupIds: bugGroups,
              userGroupIds: missingLastGroup(bugGroups),
              ccUserIds: [userId],
              reporterAccessible: false,
              cclistAccessible,
            }),
          );
          expect(visible).toBe(cclistAccessible);
        },
      ),
    );
  });

  it('the reporter does not get the CC override and a CC user does not get the reporter override', () => {
    fc.assert(
      fc.property(
        groupsAndOutsideUser(1, 3),
        ([bugGroups, userId]) => {
          const base = { bugGroupIds: bugGroups, userGroupIds: missingLastGroup(bugGroups) };
          // Reporter with only the cc flag set: no access.
          expect(
            canSeeBug(
              ctx({
                ...base,
                userId,
                reporterId: userId,
                reporterAccessible: false,
                cclistAccessible: true,
              }),
            ),
          ).toBe(false);
          // CC user with only the reporter flag set: no access.
          expect(
            canSeeBug(
              ctx({
                ...base,
                userId,
                ccUserIds: [userId],
                reporterAccessible: true,
                cclistAccessible: false,
              }),
            ),
          ).toBe(false);
        },
      ),
    );
  });

  it('another user is not covered by the reporter or CC override', () => {
    fc.assert(
      fc.property(
        groupsAndOutsideUser(1, 3),
        ([bugGroups, userId]) => {
          expect(
            canSeeBug(
              ctx({
                userId,
                bugGroupIds: bugGroups,
                userGroupIds: [],
                reporterId: userId + 5000,
                ccUserIds: [userId + 5001],
                reporterAccessible: true,
                cclistAccessible: true,
              }),
            ),
          ).toBe(false);
        },
      ),
    );
  });
});

// ---------------------------------------------------------------------------
// 3. Product group-control rules (Bugzilla 5.2 semantics)
// ---------------------------------------------------------------------------

describe('canSeeBug: product group controls', () => {
  it('a Mandatory control the user is not a member of blocks visibility of an otherwise unrestricted bug', () => {
    fc.assert(
      fc.property(
        fc.integer({ min: 1, max: 1000 }),
        fc.constantFrom(...CONTROL_VALUES),
        fc.boolean(),
        (groupId, memberControl, entry) => {
          expect(
            canSeeBug(
              ctx({
                userId: 42,
                userGroupIds: [],
                productControls: [
                  control({ groupId, memberControl, otherControl: 'Mandatory', entry }),
                ],
              }),
            ),
          ).toBe(false);
        },
      ),
    );
  });

  it('membership in the Mandatory control group restores visibility', () => {
    fc.assert(
      fc.property(
        fc.integer({ min: 1, max: 1000 }),
        fc.constantFrom(...CONTROL_VALUES),
        (groupId, memberControl) => {
          expect(
            canSeeBug(
              ctx({
                userId: 42,
                userGroupIds: [groupId],
                productControls: [control({ groupId, memberControl, otherControl: 'Mandatory' })],
              }),
            ),
          ).toBe(true);
        },
      ),
    );
  });

  it('NA, Open and Shown other controls never block a nonmember viewing an unrestricted bug', () => {
    fc.assert(
      fc.property(
        fc.integer({ min: 1, max: 1000 }),
        fc.constantFrom('NA' as const, 'Open' as const, 'Shown' as const),
        (groupId, otherControl) => {
          expect(
            canSeeBug(
              ctx({
                userId: 42,
                userGroupIds: [],
                productControls: [control({ groupId, otherControl })],
              }),
            ),
          ).toBe(true);
        },
      ),
    );
  });

  it('the entry flag alone does not change visibility of an existing bug (it gates bug creation)', () => {
    fc.assert(
      fc.property(fc.integer({ min: 1, max: 1000 }), fc.boolean(), (groupId, entry) => {
        expect(
          canSeeBug(
            ctx({ userId: 42, userGroupIds: [], productControls: [control({ groupId, entry })] }),
          ),
        ).toBe(true);
      }),
    );
  });

  it('product controls do not rescue a bug restricted by mandatory bug groups', () => {
    fc.assert(
      fc.property(
        distinctIds(1, 3).chain((bugGroups) =>
          fc
            .array(fc.integer({ min: 1, max: 1000 }).filter((id) => !bugGroups.includes(id)), {
              minLength: 0,
              maxLength: 3,
            })
            .map((ids) => [bugGroups, [...new Set(ids)]] as const),
        ),
        ([bugGroups, userGroupIds]) => {
        expect(
          canSeeBug(
            ctx({
              userId: 42,
              userGroupIds,
              bugGroupIds: bugGroups,
              productControls: [
                control({ groupId: bugGroups[0], memberControl: 'Open', otherControl: 'Open' }),
              ],
              reporterAccessible: false,
              cclistAccessible: false,
            }),
          ),
        ).toBe(false);
      }),
    );
  });
});

// ---------------------------------------------------------------------------
// 4. Unrestricted bugs and anonymous users
// ---------------------------------------------------------------------------

describe('canSeeBug: unrestricted bugs', () => {
  it('any user, including anonymous, sees a bug with no groups and no mandatory controls', () => {
    fc.assert(
      fc.property(
        fc.option(fc.integer({ min: 1, max: 1000 }), { nil: null }),
        distinctIds(0, 4),
        (userId, userGroupIds) => {
          expect(
            canSeeBug(
              ctx({
                userId,
                userGroupIds: userId === null ? [] : userGroupIds,
                reporterAccessible: false,
                cclistAccessible: false,
              }),
            ),
          ).toBe(true);
        },
      ),
    );
  });

  it('an anonymous user cannot see a bug restricted by a mandatory group even with overrides on', () => {
    expect(
      canSeeBug(
        ctx({
          userId: null,
          userGroupIds: [],
          bugGroupIds: [5],
          reporterAccessible: true,
          cclistAccessible: true,
        }),
      ),
    ).toBe(false);
  });
});
