import { prisma } from '../db';

/** A component watcher as resolved for bugmail: the user's email and whether
 * the subscription is restricted to flag-request events (100/101). Structurally
 * the same shape as `notifications/recipients`' `ComponentWatcher`. */
export interface ComponentWatcherRef {
  email: string;
  flagRequestsOnly: boolean;
}

/** Upserts the user's watch on a component; re-adding updates the preference. */
export async function addComponentWatch(
  userId: number,
  componentId: number,
  flagRequestsOnly: boolean,
): Promise<void> {
  await prisma.componentWatch.upsert({
    where: { userId_componentId: { userId, componentId } },
    create: { userId, componentId, flagRequestsOnly },
    update: { flagRequestsOnly },
  });
}

/** Removes the user's watch on a component (idempotent). */
export async function removeComponentWatch(userId: number, componentId: number): Promise<void> {
  await prisma.componentWatch.deleteMany({ where: { userId, componentId } });
}

/** One row of a user's watch listing (profile/watch UI). */
export interface ComponentWatchListRow {
  componentId: number;
  flagRequestsOnly: boolean;
  component: { id: number; name: string };
  product: { id: number; name: string };
}

/** The user's component watches, ordered by component id. */
export async function listComponentWatches(userId: number): Promise<ComponentWatchListRow[]> {
  const rows = await prisma.componentWatch.findMany({
    where: { userId },
    include: { component: { include: { product: true } } },
    orderBy: { componentId: 'asc' },
  });
  return rows.map((r) => ({
    componentId: r.componentId,
    flagRequestsOnly: r.flagRequestsOnly,
    component: { id: r.component.id, name: r.component.name },
    product: { id: r.component.product.id, name: r.component.product.name },
  }));
}

/**
 * Bugmail watchers for the given components: each watcher's email with its
 * flag-requests-only preference. De-duplicated case-insensitively by email
 * (first occurrence wins, in component-id order), so a user watching several of
 * the requested components appears exactly once.
 */
export async function getComponentWatchers(componentIds: number[]): Promise<ComponentWatcherRef[]> {
  const rows = await prisma.componentWatch.findMany({
    where: { componentId: { in: componentIds } },
    include: { user: { select: { email: true } } },
    orderBy: [{ componentId: 'asc' }, { userId: 'asc' }],
  });
  const seen = new Map<string, ComponentWatcherRef>();
  for (const row of rows) {
    const key = row.user.email.toLowerCase();
    if (!seen.has(key))
      seen.set(key, { email: row.user.email, flagRequestsOnly: row.flagRequestsOnly });
  }
  return [...seen.values()];
}
