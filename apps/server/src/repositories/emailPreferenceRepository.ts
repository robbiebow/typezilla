import {
  EMAIL_RELATIONSHIP,
  GLOBAL_EVENTS,
  isDefaultEnabled,
  MATRIX_EVENTS,
  MATRIX_RELATIONSHIPS,
  NOTIFICATION_EVENTS,
  type NotificationEvent,
} from '@typezilla/shared';
import { ValidationError } from '../errors';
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
 * Returns the set of userIds that will NOT receive mail for the given event.
 * Use this instead of per-user getPreferences() calls to avoid N+1 queries.
 *
 * Two addressing forms share this entry point:
 * - a legacy `NotificationEvent` name ('WHINE', the settings surface) — rows keyed
 *   by the stored event name, unchanged; an explicit `enabled: false` row
 *   suppresses, absent rows do not.
 * - a Bugzilla 5.2 `(relationship, event)` matrix cell, where `eventType` is the
 *   numeric event code and `relationship` is the numeric relationship code. The
 *   cell is persisted in the legacy `event` column as a composite
 *   `"${relationship}:${eventType}"` key so the existing `(userId, event)` primary
 *   key holds per-relationship rows without a schema change; the numeric form
 *   never collides with the five named events.
 *
 * Matrix-cell suppression resolves the stored cell against the canonical 5.2
 * default matrix (`isDefaultEnabled`): an explicit row wins, and a cell with
 * no row falls back to the matrix default — disabled where the default is off
 * (changed-by-me 51 everywhere, CC 8 except for the reporter, non-flag events
 * under REL_ANY). A legacy named opt-out (FIELD_CHANGE etc.) still suppresses
 * the corresponding numeric events as before.
 *
 * `eventType` may be a single numeric event or a SET of them (a Bugzilla
 * change can trigger several — one per changed field). As in 5.2
 * `wants_bug_mail`, a user is suppressed only when EVERY event in the set is
 * disabled; any enabled event mails.
 */
export async function getPreferencesForUsers(
  userIds: number[],
  eventType: NotificationEvent | number | readonly number[],
  relationship?: number,
): Promise<Set<number>> {
  if (userIds.length === 0) return new Set();
  if (typeof eventType === 'string' || relationship === undefined) {
    const event = String(eventType);
    const rows = await prisma.emailPreference.findMany({
      where: { userId: { in: userIds }, event, enabled: false },
    });
    return new Set(rows.map((r) => r.userId));
  }
  const events = (Array.isArray(eventType) ? eventType : [eventType]) as number[];
  const compositeKeys = events.map((event) => `${relationship}:${event}`);
  const legacyEvents = [...new Set(events.map(legacyEventName))];
  const rows = await prisma.emailPreference.findMany({
    where: {
      userId: { in: userIds },
      event: { in: [...compositeKeys, ...legacyEvents] },
    },
  });
  const out = new Set<number>();
  for (const userId of userIds) {
    const userRows = rows.filter((r) => r.userId === userId);
    // Any enabled event in the set mails the user (5.2 wants_bug_mail).
    const allDisabled = events.every((event) => {
      const composite = userRows.find((r) => r.event === `${relationship}:${event}`);
      const legacyDisabled = userRows.some((r) => r.event === legacyEventName(event) && !r.enabled);
      return (
        legacyDisabled || (composite ? !composite.enabled : !isDefaultEnabled(relationship, event))
      );
    });
    if (allDisabled) out.add(userId);
  }
  return out;
}

/** The legacy named event a numeric Bugzilla event belongs to (the settings-surface opt-out). */
function legacyEventName(event: number): NotificationEvent {
  if (event === 2) return 'COMMENT';
  if (event === 3 || event === 4) return 'ATTACHMENT';
  if (event === 100 || event === 101) return 'FLAG';
  return 'FIELD_CHANGE';
}

/**
 * Matrix-cell management surface (profile email page): the four role
 * relationships x the role-matrix events, plus the two global flag cells
 * under REL_ANY. Composite keys ("${relationship}:${event}") are the same
 * storage form the importer and the runtime use.
 */
const MATRIX_CELLS: readonly { relationship: number; event: number }[] = [
  ...MATRIX_RELATIONSHIPS.flatMap((relationship) =>
    MATRIX_EVENTS.map((event) => ({ relationship, event })),
  ),
  ...GLOBAL_EVENTS.map((event) => ({ relationship: EMAIL_RELATIONSHIP.ANY, event })),
];

const matrixCellKey = (relationship: number, event: number) => `${relationship}:${event}`;

const CELL_KEY = /^(\d+):(\d+)$/;
const isMatrixEvent = (event: number) => (MATRIX_EVENTS as readonly number[]).includes(event);
const isGlobalEvent = (event: number) => (GLOBAL_EVENTS as readonly number[]).includes(event);

/** Throws ValidationError for a key outside the management surface above. */
function assertMatrixCellKey(cellKey: string): void {
  const match = CELL_KEY.exec(cellKey);
  if (!match) throw new ValidationError(`unknown matrix cell ${cellKey}`);
  const relationship = Number(match[1]);
  const event = Number(match[2]);
  const roleCell =
    (MATRIX_RELATIONSHIPS as readonly number[]).includes(relationship) && isMatrixEvent(event);
  const globalCell = relationship === EMAIL_RELATIONSHIP.ANY && isGlobalEvent(event);
  if (!roleCell && !globalCell) throw new ValidationError(`unknown matrix cell ${cellKey}`);
}

/**
 * The effective state of every matrix cell for the settings surface. An
 * explicit composite row wins; otherwise a disabled legacy named opt-out
 * (FIELD_CHANGE, COMMENT, ATTACHMENT, FLAG) suppresses the numeric events it
 * owns in every relationship; otherwise the canonical 5.2 default applies.
 * This is exactly how getPreferencesForUsers() would resolve each cell, so
 * the page shows the state the bugmail runtime enforces.
 */
export async function getMatrixPreference(userId: number): Promise<Record<string, boolean>> {
  const rows = await prisma.emailPreference.findMany({ where: { userId } });
  const composite = new Map(
    rows.filter((r) => r.event.includes(':')).map((r) => [r.event, r.enabled]),
  );
  const named = new Map(
    rows.filter((r) => !r.event.includes(':')).map((r) => [r.event, r.enabled]),
  );
  const out: Record<string, boolean> = {};
  for (const { relationship, event } of MATRIX_CELLS) {
    const cellKey = matrixCellKey(relationship, event);
    const explicit = composite.get(cellKey);
    out[cellKey] =
      explicit !== undefined
        ? explicit
        : named.get(legacyEventName(event)) === false
          ? false
          : isDefaultEnabled(relationship, event);
  }
  return out;
}

/**
 * Persists a batch of matrix cells atomically (the settings surface; the
 * importer is not required). Every key is validated before anything is
 * written, then all upserts run in one transaction, so an invalid cell
 * rejects the whole batch. Returns the effective matrix after the save.
 */
export async function saveMatrixPreference(
  userId: number,
  cells: Record<string, boolean>,
): Promise<Record<string, boolean>> {
  for (const cellKey of Object.keys(cells)) assertMatrixCellKey(cellKey);
  if (Object.keys(cells).length > 0) {
    await prisma.$transaction(
      Object.entries(cells).map(([cellKey, enabled]) =>
        prisma.emailPreference.upsert({
          where: { userId_event: { userId, event: cellKey } },
          create: { userId, event: cellKey, enabled },
          update: { enabled },
        }),
      ),
    );
  }
  return getMatrixPreference(userId);
}
