export const VisibilityControl = {
  NA: "NA",
  Open: "Open",
  Shown: "Shown",
  Mandatory: "Mandatory",
} as const;
export type VisibilityControl =
  (typeof VisibilityControl)[keyof typeof VisibilityControl];

export interface ProductGroupControlRecord {
  groupId: number;
  memberControl: VisibilityControl;
  otherControl: VisibilityControl;
  entry: boolean;
  canConfirm: boolean;
  editBugs: boolean;
}

type GroupIds = readonly number[];
type Controls = readonly ProductGroupControlRecord[];
type ControlFlag = "entry" | "canConfirm" | "editBugs";

const isMemberOf = (userGroupIds: GroupIds, groupId: number): boolean =>
  userGroupIds.includes(groupId);

/**
 * A user may see a product unless some group they are NOT in has a Mandatory control.
 *
 * Simplified model (accepted design): a non-member is blocked if EITHER
 * `memberControl` OR `otherControl` is Mandatory; members are never blocked.
 * This is stricter than stock Bugzilla for non-members (which checks only
 * `otherControl` for non-members). The simplification was accepted in favour of
 * a predictable "if any Mandatory row exists you must be in that group" rule.
 */
export function canSeeProduct(
  userGroupIds: GroupIds,
  controls: Controls,
): boolean {
  return controls.every(
    (c) =>
      isMemberOf(userGroupIds, c.groupId) ||
      (c.memberControl !== VisibilityControl.Mandatory &&
        c.otherControl !== VisibilityControl.Mandatory),
  );
}

/** True when no group sets the flag; otherwise the user must be in a flagged group. */
function hasFlag(
  userGroupIds: GroupIds,
  controls: Controls,
  flag: ControlFlag,
): boolean {
  const flagged = controls.filter((c) => c[flag]);
  return (
    flagged.length === 0 ||
    flagged.some((c) => isMemberOf(userGroupIds, c.groupId))
  );
}

export const canEnterBug = (g: GroupIds, c: Controls): boolean =>
  hasFlag(g, c, "entry");
export const canConfirmBug = (g: GroupIds, c: Controls): boolean =>
  hasFlag(g, c, "canConfirm");
export const canEditBug = (g: GroupIds, c: Controls): boolean =>
  hasFlag(g, c, "editBugs");

export function canSeeComment(
  userGroupIds: GroupIds,
  isPrivate: boolean,
  insiderGroupId: number | null,
): boolean {
  return (
    !isPrivate ||
    (insiderGroupId !== null && isMemberOf(userGroupIds, insiderGroupId))
  );
}

export { canSeeBug } from './bugVisibility';
export type { BugVisibilityContext } from './bugVisibility';
