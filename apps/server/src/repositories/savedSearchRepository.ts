import { booleanChartSchema, type BooleanChart } from '@bugzilla/shared';
import { prisma } from '../db';
import { NotFoundError, ValidationError } from '../errors';
import { listBugs } from './bugRepository';

export async function createSavedSearch(
  userId: number,
  name: string,
  chart: BooleanChart,
  isShared = false,
) {
  if (!booleanChartSchema.safeParse(chart).success) throw new ValidationError('invalid chart');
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
  pagination: { limit?: number; offset?: number } = {},
) {
  const search = await getSavedSearch(id, requestingUserId);
  return listBugs(requestingUserId, { chart: search.chart as BooleanChart, ...pagination });
}
