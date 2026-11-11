import { NOTIFICATION_EVENTS, type NotificationEvent } from '@typezilla/shared';
import { prisma } from '../db';

export async function setPreference(userId: number, event: NotificationEvent, enabled: boolean) {
  await prisma.emailPreference.upsert({
    where: { userId_event: { userId, event } },
    create: { userId, event, enabled },
    update: { enabled },
  });
}

export async function getPreferences(userId: number): Promise<Record<NotificationEvent, boolean>> {
  const rows = await prisma.emailPreference.findMany({ where: { userId } });
  const prefs = Object.fromEntries(NOTIFICATION_EVENTS.map((e) => [e, true])) as Record<
    NotificationEvent,
    boolean
  >;
  for (const r of rows) prefs[r.event as NotificationEvent] = r.enabled;
  return prefs;
}

/**
 * Returns the set of userIds that have DISABLED the given event type.
 * Use this instead of per-user getPreferences() calls to avoid N+1 queries.
 */
export async function getPreferencesForUsers(
  userIds: number[],
  eventType: NotificationEvent,
): Promise<Set<number>> {
  if (userIds.length === 0) return new Set();
  const rows = await prisma.emailPreference.findMany({
    where: { userId: { in: userIds }, event: eventType, enabled: false },
  });
  return new Set(rows.map((r) => r.userId));
}
