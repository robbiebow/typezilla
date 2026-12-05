import { prisma } from '../db';
import { WatchError } from '../errors';

export async function addWatch(watcherId: number, watchedId: number) {
  if (watcherId === watchedId) throw new WatchError('cannot watch yourself');
  await prisma.watchUser.upsert({
    where: { watcherId_watchedId: { watcherId, watchedId } },
    create: { watcherId, watchedId },
    update: {},
  });
}

export async function removeWatch(watcherId: number, watchedId: number) {
  await prisma.watchUser.deleteMany({ where: { watcherId, watchedId } });
}

/** Emails of users watching `userId`. */
export async function getWatchers(userId: number): Promise<string[]> {
  const rows = await prisma.watchUser.findMany({
    where: { watchedId: userId },
    include: { watcher: true },
  });
  return rows.map((r) => r.watcher.email);
}

export async function getWatching(watcherId: number): Promise<number[]> {
  const rows = await prisma.watchUser.findMany({
    where: { watcherId },
    orderBy: { watchedId: 'asc' },
  });
  return rows.map((r) => r.watchedId);
}
