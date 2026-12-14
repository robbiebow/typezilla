import { booleanChartSchema, type BooleanChart } from '@typezilla/shared';
import { prisma } from '../db';
import { ForbiddenError, NotFoundError, ValidationError } from '../errors';
import { passesGroupParam } from './paramEffects';
import { getUserGroupIds } from './permissionRepository';
import { listBugs, type BugListQuery, type ListBugsOptions } from './bugRepository';

export async function createSavedSearch(
  userId: number,
  name: string,
  chart: BooleanChart,
  isShared = false,
) {
  // The ValidationError names the first chart issue (not a generic 'invalid
  // chart') so the API and UI can explain what was wrong.
  const parsedChart = booleanChartSchema.safeParse(chart);
  if (!parsedChart.success)
    throw new ValidationError(parsedChart.error.issues[0]?.message ?? 'invalid chart');
  if (isShared && !(await passesGroupParam('querysharegroup', await getUserGroupIds(userId))))
    throw new ForbiddenError('not allowed to share saved searches');
  return prisma.savedSearch.create({ data: { userId, name, chart, isShared } });
}

export async function getSavedSearch(id: number, requestingUserId: number) {
  const search = await prisma.savedSearch.findUnique({ where: { id } });
  if (
    !search ||
    (search.userId !== requestingUserId &&
      !search.isShared &&
      !(await isGroupSharedToUser(id, requestingUserId, search.userId)))
  )
    throw new NotFoundError('saved search not found');
  return search;
}

/** True when at least one of the search's group shares is visible to the user. */
async function isGroupSharedToUser(
  searchId: number,
  userId: number,
  ownerId?: number,
): Promise<boolean> {
  const owner =
    ownerId === undefined
      ? await prisma.savedSearch.findUnique({ where: { id: searchId }, select: { userId: true } })
      : { userId: ownerId };
  if (!owner) return false;
  const [shares, groupIds, ownerGroupIds] = await Promise.all([
    prisma.savedSearchShare.findMany({
      where: { savedSearchId: searchId },
      select: { groupId: true },
    }),
    getUserGroupIds(userId),
    getUserGroupIds(owner.userId),
  ]);
  // Leaving the group revokes the owner's ability to grant access through it.
  return shares.some((s) => groupIds.includes(s.groupId) && ownerGroupIds.includes(s.groupId));
}

/**
 * Shares a saved search with a group. Owner only, and the owner must belong to
 * the target group; the share is idempotent.
 */
export async function shareSavedSearchWithGroup(
  searchId: number,
  userId: number,
  groupId: number,
): Promise<void> {
  const search = await prisma.savedSearch.findUnique({ where: { id: searchId } });
  if (!search) throw new NotFoundError('saved search not found');
  if (search.userId !== userId) throw new ForbiddenError('only the owner may share a saved search');
  if (!(await getUserGroupIds(userId)).includes(groupId))
    throw new ForbiddenError('not a member of the target group');
  await prisma.savedSearchShare.upsert({
    where: { savedSearchId_groupId: { savedSearchId: searchId, groupId } },
    create: { savedSearchId: searchId, groupId },
    update: {},
  });
}

/** Removes a group share. Owner only; removing a non-existent share is a no-op. */
export async function unshareSavedSearchFromGroup(
  searchId: number,
  userId: number,
  groupId: number,
): Promise<void> {
  const search = await prisma.savedSearch.findUnique({ where: { id: searchId } });
  if (!search) throw new NotFoundError('saved search not found');
  if (search.userId !== userId)
    throw new ForbiddenError('only the owner may change saved search sharing');
  await prisma.savedSearchShare.deleteMany({ where: { savedSearchId: searchId, groupId } });
}

export async function runSavedSearch(
  id: number,
  requestingUserId: number,
  query: Omit<BugListQuery, 'chart' | 'quickSearch'> = {},
  options: ListBugsOptions = {},
) {
  const search = await getSavedSearch(id, requestingUserId);
  return listBugs(requestingUserId, { ...query, chart: search.chart as BooleanChart }, options);
}

/**
 * Visibility clause shared by saved-search listings: a search is visible when
 * it is the user's own (private), shared with everyone (global), or shared
 * with one of the user's groups (group). Exported so documentation invariants
 * can enumerate the visibility modes from the real runtime structure.
 */
export function savedSearchVisibilityWhere(userId: number, groupIds: number[]) {
  return {
    OR: [{ userId }, { isShared: true }, { shares: { some: { groupId: { in: groupIds } } } }],
  };
}

/**
 * Footer listing: the user's own searches plus globally shared searches and
 * searches shared with any of the user's groups (direct or inherited),
 * deduplicated and ordered by id.
 */
export async function listSavedSearches(userId: number) {
  const groupIds = await getUserGroupIds(userId);
  const searches = await prisma.savedSearch.findMany({
    where: savedSearchVisibilityWhere(userId, groupIds),
    orderBy: { id: 'asc' },
  });
  const visible = await Promise.all(
    searches.map(
      async (search) =>
        search.userId === userId ||
        search.isShared ||
        (await isGroupSharedToUser(search.id, userId, search.userId)),
    ),
  );
  return searches.filter((_, index) => visible[index]);
}

export async function deleteSavedSearch(id: number, userId: number): Promise<void> {
  const s = await getSavedSearch(id, userId);
  if (s.userId !== userId) throw new ForbiddenError('only the owner may delete a saved search');
  await prisma.savedSearch.delete({ where: { id } });
}
