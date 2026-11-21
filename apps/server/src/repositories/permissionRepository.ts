import {
  canSeeBug,
  canSeeProduct,
  type ProductGroupControlRecord,
} from "@typezilla/shared";
import type { Prisma } from "../generated/prisma/client";
import { prisma } from "../db";
import { paramFlag, paramText } from "./paramEffects";

/** True when the group's userRegexp matches the email (case-insensitive); invalid patterns never match. */
function regexpMatches(pattern: string, email: string): boolean {
  try {
    return new RegExp(pattern, "i").test(email);
  } catch {
    return false;
  }
}

/**
 * Effective group ids: direct memberships, groups whose userRegexp matches the
 * user's email, and every group inherited (transitively) from those.
 */
export async function getUserGroupIds(userId: number): Promise<number[]> {
  const [rows, user, regexpGroups, edges] = await Promise.all([
    prisma.groupMember.findMany({ where: { userId } }),
    prisma.user.findUnique({ where: { id: userId }, select: { email: true } }),
    prisma.group.findMany({
      where: { userRegexp: { not: null } },
      select: { id: true, userRegexp: true },
    }),
    prisma.groupInheritance.findMany(),
  ]);
  const ids = new Set(rows.map((r) => r.groupId));
  if (user) {
    for (const g of regexpGroups) {
      if (g.userRegexp && regexpMatches(g.userRegexp, user.email)) ids.add(g.id);
    }
  }
  const queue = [...ids];
  for (let id = queue.pop(); id !== undefined; id = queue.pop()) {
    for (const edge of edges) {
      if (edge.memberGroupId === id && !ids.has(edge.groupId)) {
        ids.add(edge.groupId);
        queue.push(edge.groupId);
      }
    }
  }
  return [...ids];
}

/** Name of the insider group: the `insidergroup` parameter, else `insider`. */
async function insiderGroupName(): Promise<string> {
  return (await paramText("insidergroup")) ?? "insider";
}

export async function getInsiderGroupId(): Promise<number | null> {
  const group = await prisma.group.findUnique({
    where: { name: await insiderGroupName() },
  });
  return group?.id ?? null;
}

/**
 * strict_isolation: a user in a group that mandatorily controls some products
 * sees only those products. Returns the allowed product ids, or null when the
 * parameter is off or the user is not isolated.
 */
async function isolatedProductIds(
  userId: number,
  groupIds: number[],
): Promise<Set<number> | null> {
  if (!(await paramFlag("strict_isolation"))) return null;
  const rows = await prisma.productGroupControl.findMany({
    where: { groupId: { in: groupIds }, memberControl: "Mandatory" },
    select: { productId: true },
  });
  return rows.length === 0 ? null : new Set(rows.map((r) => r.productId));
}

export function getProductControls(
  productId: number,
): Promise<ProductGroupControlRecord[]> {
  return prisma.productGroupControl.findMany({ where: { productId } });
}

/**
 * Products the viewer may see. An anonymous viewer (`userId` omitted) is
 * treated as a caller with no groups.
 */
export async function getVisibleProductIds(userId?: number): Promise<number[]> {
  const [groupIds, products] = await Promise.all([
    userId === undefined ? Promise.resolve<number[]>([]) : getUserGroupIds(userId),
    prisma.product.findMany({
      include: { groupControls: true },
      orderBy: { id: "asc" },
    }),
  ]);
  const isolated =
    userId === undefined ? null : await isolatedProductIds(userId, groupIds);
  return products
    .filter((p) => canSeeProduct(groupIds, p.groupControls))
    .filter((p) => isolated === null || isolated.has(p.id))
    .map((p) => p.id);
}

/** The viewer identity needed for per-bug group visibility checks. */
export interface Viewer {
  id: number;
  email: string;
}

/** Bug shape `canViewBugRow` needs (grouped rows keep queries cheap). */
export type BugVisibilityRow = {
  productId: number;
  reporterEmail: string;
  /** Per-bug group-visibility overrides (Bugzilla 5.2 bugs.reporter_accessible / cclist_accessible). */
  reporterAccessible: boolean;
  cclistAccessible: boolean;
  groups: { group: { id: number } }[];
  ccs: { email: string }[];
};

/** Eager-load shape for `BugVisibilityRow` selectors. */
export const BUG_VISIBILITY_SELECT = {
  productId: true,
  reporterEmail: true,
  reporterAccessible: true,
  cclistAccessible: true,
  ccs: { select: { email: true } },
  groups: {
    select: { group: { select: { id: true } } },
  },
} as const;

/** Resolves a user id to the `Viewer` visibility checks need (null: no such user). */
export async function getViewer(userId?: number): Promise<Viewer | null> {
  if (userId === undefined) return null;
  return prisma.user.findUnique({
    where: { id: userId },
    select: { id: true, email: true },
  });
}

/**
 * Pure per-bug visibility via the shared `canSeeBug` semantics: product group
 * controls plus mandatory BugGroups with the bug's own reporter/CC
 * accessibility overrides. Anonymous (no viewer) means no memberships and no
 * overrides.
 */
export async function canViewBugRow(
  bug: BugVisibilityRow,
  viewer: Viewer | null,
): Promise<boolean> {
  const [userGroupIds, productControls] = await Promise.all([
    viewer === null ? Promise.resolve<number[]>([]) : getUserGroupIds(viewer.id),
    getProductControls(bug.productId),
  ]);
  const emailKey = (e: string) => e.toLowerCase();
  const isolated =
    viewer === null ? null : await isolatedProductIds(viewer.id, userGroupIds);
  if (isolated !== null && !isolated.has(bug.productId)) return false;
  const bugGroupIds = bug.groups.map((g) => g.group.id);
  // or_groups: membership in any one of the bug's groups is enough.
  const orGroups =
    bugGroupIds.some((id) => userGroupIds.includes(id)) &&
    (await paramFlag("or_groups"));
  return canSeeBug({
    userGroupIds,
    userId: viewer?.id ?? null,
    bugGroupIds: orGroups ? [] : bugGroupIds,
    // Reporter/CC are matched by email; the shared check only compares ids,
    // so a matching viewer is expressed as their own id, else null/empty.
    reporterId:
      viewer !== null && emailKey(bug.reporterEmail) === emailKey(viewer.email)
        ? viewer.id
        : null,
    ccUserIds:
      viewer !== null && bug.ccs.some((c) => emailKey(c.email) === emailKey(viewer.email))
        ? [viewer.id]
        : [],
    reporterAccessible: bug.reporterAccessible,
    cclistAccessible: bug.cclistAccessible,
    productControls: productControls as ProductGroupControlRecord[],
  });
}

/**
 * Whether the viewer may see the bug with this id (false for unknown bugs;
 * existence is never leaked). `viewerEmail` avoids a user lookup when known.
 */
export async function canViewBug(
  bugId: number,
  viewerUserId?: number,
  viewerEmail?: string,
): Promise<boolean> {
  const bug = await prisma.bug.findUnique({
    where: { id: bugId },
    select: BUG_VISIBILITY_SELECT,
  });
  if (!bug) return false;
  let viewer: Viewer | null = null;
  if (viewerUserId !== undefined) {
    viewer =
      viewerEmail !== undefined
        ? { id: viewerUserId, email: viewerEmail }
        : await getViewer(viewerUserId);
    if (viewer === null) return false;
  }
  return canViewBugRow(bug, viewer);
}

/**
 * Prisma filter keeping only bugs the viewer may see: a bug in any mandatory
 * BugGroup is dropped unless the viewer is a member of the group, or the
 * bug's own per-bug reporter / cclist accessibility flags grant the reporter /
 * CC'd viewer access. Anonymous viewers (and unknown user ids) see no
 * group-restricted bugs at all.
 */
export function bugGroupVisibilityCondition(
  viewer: Viewer | null,
  options: { orGroups?: boolean } = {},
): Prisma.BugWhereInput {
  if (viewer === null) return { groups: { none: {} } };
  const allGroups = bugGroupAllCondition(viewer);
  if (!options.orGroups) return allGroups;
  return {
    OR: [
      allGroups,
      { groups: { some: { group: { members: { some: { userId: viewer.id } } } } } },
    ],
  };
}

function bugGroupAllCondition(viewer: Viewer): Prisma.BugWhereInput {
  return {
    groups: {
      none: {
        AND: [
          { group: { members: { none: { userId: viewer.id } } } },
          {
            OR: [
              { bug: { reporterAccessible: false } },
              { bug: { reporterEmail: { not: viewer.email } } },
            ],
          },
          {
            OR: [
              { bug: { cclistAccessible: false } },
              { bug: { ccs: { none: { email: viewer.email } } } },
            ],
          },
        ],
      },
    },
  };
}

/** A private attachment is visible only to members of the `insider` group. */
export async function isInsider(userId: number): Promise<boolean> {
  const row = await prisma.groupMember.findFirst({
    where: { userId, group: { name: await insiderGroupName() } },
  });
  return row !== null;
}

export async function isEditbugsMember(userId: number): Promise<boolean> {
  const row = await prisma.groupMember.findFirst({
    where: { userId, group: { name: "editbugs" } },
  });
  return row !== null;
}
