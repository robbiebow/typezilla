import { addMemberSchema, createGroupSchema } from '@typezilla/shared';
import { prisma } from '../db';
import { ConflictError, ForbiddenError, NotFoundError, ValidationError } from '../errors';
import { requireAdmin } from '../routes/adminGuard';
import { prismaCode } from './prismaErrors';

export async function createGroup(input: unknown): Promise<{ id: number; name: string }> {
  const { name } = createGroupSchema.parse(input);
  try {
    return await prisma.group.create({ data: { name } });
  } catch (err) {
    if (prismaCode(err) === 'P2002') throw new ConflictError('group name already exists');
    throw err;
  }
}

/**
 * Admins and members holding a bless row may manage a group's membership.
 *
 * Returns whether the actor is an admin. Bless-grant changes are admin-only
 * (Bugzilla 5.2 manages `isbless` rows through admin/users -> editusers and never
 * lets a blesser create, or revoke, a bless grant), so callers that touch the
 * bless flag must require the admin result rather than bless-holder status.
 */
export async function requireBless(actorId: number, groupId: number): Promise<{ admin: boolean }> {
  if (!(await prisma.group.findUnique({ where: { id: groupId } }))) {
    throw new NotFoundError('group not found');
  }
  const blessed = await prisma.groupMember.findUnique({
    where: { userId_groupId: { userId: actorId, groupId } },
    select: { isBless: true },
  });
  if (blessed?.isBless) return { admin: false };
  await requireAdmin(actorId);
  return { admin: true };
}

export async function addMember(groupId: number, userId: number, bless = false): Promise<void> {
  addMemberSchema.parse({ userId });
  if (!(await prisma.group.findUnique({ where: { id: groupId } }))) {
    throw new NotFoundError('group not found');
  }
  if (!(await prisma.user.findUnique({ where: { id: userId } }))) {
    throw new NotFoundError('user not found');
  }
  try {
    await prisma.groupMember.create({ data: { groupId, userId, isBless: bless } });
  } catch (err) {
    if (prismaCode(err) === 'P2002') throw new ConflictError('user is already a member');
    throw err;
  }
}

/**
 * Sets the bless flag on an existing membership, creating the row when needed.
 *
 * Bless grants are admin-only: Bugzilla 5.2 manages `isbless` rows through
 * admin/users -> editusers (`set_bless_groups` requires `editusers`) and never lets a
 * blesser create another blesser (`can_bless` only widens what an admin may change).
 * A non-admin bless-holder therefore may not grant bless, nor revoke an existing one —
 * including its own. Plain membership changes stay available to them.
 */
export async function grantMembership(
  groupId: number,
  userId: number,
  bless = false,
  options: { admin?: boolean } = {},
): Promise<void> {
  addMemberSchema.parse({ userId });
  // One read answers both questions: does the membership exist, and does the user exist
  // (the membership row carries the user). Callers have already resolved the group.
  const [existing, user] = await Promise.all([
    prisma.groupMember.findUnique({
      where: { userId_groupId: { userId, groupId } },
      select: { userId: true, isBless: true },
    }),
    prisma.user.findUnique({ where: { id: userId }, select: { id: true } }),
  ]);
  if (!user) throw new NotFoundError('user not found');
  if (!options.admin && (bless || existing?.isBless)) {
    throw new ForbiddenError('only an admin may grant or revoke bless rights');
  }
  if (!existing) return addMember(groupId, userId, bless);
  await prisma.groupMember.update({
    where: { userId_groupId: { userId, groupId } },
    data: { isBless: bless },
  });
}

export async function removeMember(groupId: number, userId: number): Promise<void> {
  try {
    await prisma.groupMember.delete({ where: { userId_groupId: { userId, groupId } } });
  } catch (err) {
    if (prismaCode(err) === 'P2025') throw new NotFoundError('membership not found');
    throw err;
  }
}

/**
 * Replaces a bug's group set with the named groups (by name). Unknown names
 * are a 404 and write nothing; the caller records the history. Runs inside the
 * caller's transaction so membership, activity and the bug update commit together.
 */
export async function setBugGroups(
  tx: Pick<typeof prisma, 'bugGroup' | 'group'>,
  bugId: number,
  names: string[],
): Promise<{ before: string[]; after: string[] }> {
  const wanted = [...new Set(names)];
  const before = (
    await tx.bugGroup.findMany({
      where: { bugId },
      include: { group: { select: { name: true } } },
    })
  )
    .map((bg) => bg.group.name)
    .sort();
  const groups = wanted.length
    ? await tx.group.findMany({ where: { name: { in: wanted } }, select: { id: true, name: true } })
    : [];
  const found = new Set(groups.map((g) => g.name));
  const missing = wanted.find((name) => !found.has(name));
  if (missing !== undefined) throw new NotFoundError(`group not found: ${missing}`);
  await tx.bugGroup.deleteMany({ where: { bugId } });
  if (groups.length) {
    await tx.bugGroup.createMany({
      data: groups.map((g) => ({ bugId, groupId: g.id })),
    });
  }
  return { before, after: groups.map((g) => g.name).sort() };
}

/** Admin-only: sets the group's require-MFA policy (members must enroll before login completes). */
export async function setGroupMfaRequirement(
  actorId: number,
  groupId: number,
  requireMfa: boolean,
): Promise<{ id: number; requireMfa: boolean }> {
  await requireAdmin(actorId);
  const group = await prisma.group.findUnique({ where: { id: groupId }, select: { id: true } });
  if (!group) throw new NotFoundError('group not found');
  return prisma.group.update({
    where: { id: groupId },
    data: { requireMfa },
    select: { id: true, requireMfa: true },
  });
}

/** Admin-only: restricts visibility of a group to members of another group. */
export async function setGroupVisibility(
  actorId: number,
  groupId: number,
  visibleToGroupId: number | null,
) {
  await requireAdmin(actorId);
  if (!(await prisma.group.findUnique({ where: { id: groupId }, select: { id: true } }))) {
    throw new NotFoundError('group not found');
  }
  if (
    visibleToGroupId !== null &&
    !(await prisma.group.findUnique({
      where: { id: visibleToGroupId },
      select: { id: true },
    }))
  ) {
    throw new NotFoundError('visibility group not found');
  }
  return prisma.group.update({
    where: { id: groupId },
    data: { visibleToGroupId },
    select: { id: true, name: true, visibleToGroupId: true },
  });
}

/**
 * Reject an inheritance set that would let `groupId` reach itself.
 *
 * Membership flows memberGroup -> group (a member of the member group is also a member of
 * the group), so the edges form a directed graph. `groupId` gaining `memberIds` as
 * parents closes a cycle when any of those parents can already reach `groupId`
 * (A -> B -> A), which would make membership non-terminating in the UI and meaningless
 * in the permission closure. Only the incoming parent set changes, so a reachability
 * walk from each new parent is enough.
 */
async function assertNoInheritanceCycle(
  groupId: number,
  memberIds: readonly number[],
): Promise<void> {
  const edges = await prisma.groupInheritance.findMany({
    select: { groupId: true, memberGroupId: true },
  });
  // parent -> its member groups (the down edges), ignoring the set being replaced.
  // Cycle test: `groupId` inheriting from `m` closes a loop when `groupId` can already
  // reach `m` by descending through member groups (m -> ... -> groupId -> m).
  const membersOf = new Map<number, number[]>();
  for (const edge of edges) {
    if (edge.groupId === groupId) continue; // replaced by this update
    const list = membersOf.get(edge.groupId) ?? [];
    list.push(edge.memberGroupId);
    membersOf.set(edge.groupId, list);
  }
  // Adding `groupId -> m` closes a loop iff `m` can already reach `groupId` by descending
  // through member groups: m -> ... -> groupId -> m.
  const canReach = (from: number, target: number): boolean => {
    const seen = new Set<number>();
    const queue = [from];
    for (let id = queue.pop(); id !== undefined; id = queue.pop()) {
      if (id === target) return true;
      if (seen.has(id)) continue;
      seen.add(id);
      queue.push(...(membersOf.get(id) ?? []));
    }
    return false;
  };
  if (memberIds.some((memberId) => canReach(memberId, groupId))) {
    throw new ValidationError('that inheritance set would create a cycle');
  }
}

export interface UpdateGroupInput {
  description?: string | null;
  userRegexp?: string | null;
  memberGroupIds?: number[];
}

/** Admin-only: edits description/userRegexp and replaces the inheritance set. */
export async function updateGroup(actorId: number, groupId: number, input: UpdateGroupInput) {
  await requireAdmin(actorId);
  if (!(await prisma.group.findUnique({ where: { id: groupId }, select: { id: true } }))) {
    throw new NotFoundError('group not found');
  }
  const { description, userRegexp, memberGroupIds } = input;
  if (userRegexp) {
    try {
      new RegExp(userRegexp, 'i');
    } catch {
      throw new ValidationError('userRegexp is not a valid regular expression');
    }
  }
  const memberIds = memberGroupIds ? [...new Set(memberGroupIds)] : undefined;
  if (memberIds) {
    if (memberIds.includes(groupId))
      throw new ValidationError('a group cannot inherit from itself');
    const found = await prisma.group.count({ where: { id: { in: memberIds } } });
    if (found !== memberIds.length) throw new NotFoundError('member group not found');
    await assertNoInheritanceCycle(groupId, memberIds);
  }
  return prisma.$transaction(async (tx) => {
    if (memberIds) {
      await tx.groupInheritance.deleteMany({ where: { groupId } });
      await tx.groupInheritance.createMany({
        data: memberIds.map((memberGroupId) => ({ groupId, memberGroupId })),
      });
    }
    return tx.group.update({
      where: { id: groupId },
      data: { description, userRegexp },
      select: { id: true, name: true, description: true, userRegexp: true },
    });
  });
}
