import type { Prisma } from '../generated/prisma/client';
import type { prisma } from '../db';
import { currentActor, currentRequestId } from '../middleware/actorContext';

/** Stringifies an activity value; dates use ISO format, null/undefined stay null. */
function activityValue(value: unknown): string | null {
  if (value == null) return null;
  return value instanceof Date ? value.toISOString() : String(value);
}

/**
 * Builds a `BugActivity` row; non-null values are stringified. Changes made while
 * impersonating are stamped with the acting admin and labelled on the row.
 * `isPrivate` (attachment activities) marks the row insider-only: the marker is
 * durable, so the history stays hidden even after the Attachment row is gone.
 */
export function activityEntry(
  bugId: number,
  actorEmail: string,
  field: string,
  oldValue: unknown,
  newValue: unknown,
  attachId?: number,
  isPrivate?: boolean,
): Prisma.BugActivityUncheckedCreateInput {
  const { impersonatedBy } = currentActor() ?? {};
  const requestId = currentRequestId();
  return {
    bugId,
    actorEmail: impersonatedBy ?? actorEmail,
    field,
    oldValue: activityValue(oldValue),
    newValue: activityValue(newValue),
    ...(attachId !== undefined && { attachId }),
    ...(isPrivate !== undefined && { isPrivate }),
    ...(impersonatedBy !== undefined && { impersonatedBy }),
    ...(requestId !== undefined && { requestId }),
  };
}

export type ActivityChange = {
  field: string;
  oldValue: string | null;
  newValue: string | null;
};

/**
 * The single path for writing a `BugActivity` row. Every mutation writes its
 * history through this helper, inside the mutation's transaction.
 */
export async function recordActivity(
  tx: Pick<typeof prisma, 'bugActivity'>,
  bugId: number,
  actorEmail: string,
  field: string,
  oldValue: unknown,
  newValue: unknown,
  attachId?: number,
  isPrivate?: boolean,
): Promise<ActivityChange> {
  const entry = activityEntry(bugId, actorEmail, field, oldValue, newValue, attachId, isPrivate);
  await tx.bugActivity.create({ data: entry });
  return {
    field,
    oldValue: (entry.oldValue as string | null) ?? null,
    newValue: (entry.newValue as string | null) ?? null,
  };
}
