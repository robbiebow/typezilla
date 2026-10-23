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
 * DELIBERATE DEVIATION FROM BUGZILLA (simplified model): Bugzilla applies
 * `memberControl` to members only and `otherControl` to non-members only. Here
 * a non-member is blocked if EITHER `memberControl` or `otherControl` is
 * Mandatory, and members are never blocked. This is stricter than Bugzilla for
 * non-members. Must be revisited in M3-permission-model-revision before M4
 * ships. See "Permission model simplifications" in docs/plans/004-m3-brief.md.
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
