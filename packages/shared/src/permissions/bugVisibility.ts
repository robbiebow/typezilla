import { canSeeProduct } from './index';

export interface BugVisibilityContext {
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
  productControls: readonly import('./index').ProductGroupControlRecord[];
}

const isMemberOf = (userGroupIds: readonly number[], groupId: number): boolean =>
  userGroupIds.includes(groupId);

/**
 * Pure Bugzilla 5.2-style bug visibility check.
 *
 * A user sees a bug when product group controls do not block them
 * (`canSeeProduct`) AND they either belong to every mandatory bug group,
 * are the reporter of an reporter-accessible bug, or are on the CC list of
 * a cc-list-accessible bug. The `entry` flag gates bug creation, not
 * viewing, and is ignored here.
 */
export function canSeeBug(ctx: BugVisibilityContext): boolean {
  if (!canSeeProduct(ctx.userGroupIds, ctx.productControls)) {
    return false;
  }
  if (ctx.bugGroupIds.every((g) => isMemberOf(ctx.userGroupIds, g))) {
    return true;
  }
  const isReporter = ctx.userId !== null && ctx.reporterId === ctx.userId;
  const isCc = ctx.userId !== null && ctx.ccUserIds.includes(ctx.userId);
  // Reporter and CC overrides OR together for a user holding both roles.
  const overrideAccessible =
    (isReporter && ctx.reporterAccessible) || (isCc && ctx.cclistAccessible);
  if (isReporter || isCc) {
    return overrideAccessible;
  }
  return false;
}
