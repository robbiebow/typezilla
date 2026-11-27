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
 * Returns the set of userIds that have DISABLED the given event.
 * Use this instead of per-user getPreferences() calls to avoid N+1 queries.
 *
 * Two addressing forms share this entry point:
 * - a legacy `NotificationEvent` name ('WHINE', the settings surface) — rows keyed
 *   by the stored event name, unchanged;
 * - a Bugzilla 5.2 `(relationship, event)` matrix cell, where `eventType` is the
 *   numeric event code and `relationship` is the numeric relationship code. The
 *   cell is persisted in the legacy `event` column as a composite
 *   `"${relationship}:${eventType}"` key so the existing `(userId, event)` primary
 *   key holds per-relationship rows without a schema change; the numeric form
 *   never collides with the five named events.
 */
export async function getPreferencesForUsers(
  userIds: number[],
  eventType: NotificationEvent | number,
  relationship?: number,
): Promise<Set<number>> {
  if (userIds.length === 0) return new Set();
  const event =
    typeof eventType === 'number' && relationship !== undefined
      ? `${relationship}:${eventType}`
      : (eventType as string);
  const legacyEvent = typeof eventType === 'number'
    ? eventType === 2
      ? 'COMMENT'
      : eventType === 3 || eventType === 4
        ? 'ATTACHMENT'
        : eventType === 100 || eventType === 101
          ? 'FLAG'
          : 'FIELD_CHANGE'
    : undefined;
  const rows = await prisma.emailPreference.findMany({
    where: {
      userId: { in: userIds },
      event: legacyEvent === undefined ? event : { in: [event, legacyEvent] },
      enabled: false,
    },
  });
  return new Set(rows.map((r) => r.userId));
}
