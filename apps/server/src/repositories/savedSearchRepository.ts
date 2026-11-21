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
  if (!search || (search.userId !== requestingUserId && !search.isShared))
    throw new NotFoundError('saved search not found');
  return search;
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

export function listSavedSearches(userId: number) {
  return prisma.savedSearch.findMany({
    where: { OR: [{ userId }, { isShared: true }] },
    orderBy: { id: 'asc' },
  });
}

export async function deleteSavedSearch(id: number, userId: number): Promise<void> {
  const s = await getSavedSearch(id, userId);
  if (s.userId !== userId) throw new ForbiddenError('only the owner may delete a saved search');
  await prisma.savedSearch.delete({ where: { id } });
}
