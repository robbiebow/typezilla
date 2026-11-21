/**
 * Whine schedules (M4 Wave C, see docs/plans/pv1-014-m4-brief.md §2 decisions 9-11).
 * Permission checks live here, not in the routes (project convention).
 */
import { prisma } from '../db';
import { ForbiddenError, NotFoundError, ValidationError } from '../errors';
import { getUserGroupIds } from './permissionRepository';
import { getSavedSearch } from './savedSearchRepository';

export interface CreateWhineInput {
  savedSearchId: number;
  /**
   * Email addresses, validated at create against `User.email` (case-insensitive).
   * De-duplicated case-insensitively: the PK is (scheduleId, email) on a
   * case-insensitive collation, so the first occurrence's given form is kept.
   */
  recipients: string[];
  cadence: 'daily' | 'weekly';
  /** ISO day of week 1=Mon … 7=Sun; required iff `cadence` is weekly. */
  dayOfWeek?: number | null;
  /** 0-23, default 9 (UTC). */
  hourUtc?: number;
}

export async function createWhine(userId: number, input: CreateWhineInput) {
  await getSavedSearch(input.savedSearchId, userId);

  const dayOfWeek = input.dayOfWeek ?? null;
  if (input.cadence === 'weekly' && dayOfWeek === null)
    throw new ValidationError('a weekly whine requires dayOfWeek');
  if (input.cadence === 'daily' && dayOfWeek !== null)
    throw new ValidationError('a daily whine must not set dayOfWeek');
  if (dayOfWeek !== null && (!Number.isInteger(dayOfWeek) || dayOfWeek < 1 || dayOfWeek > 7))
    throw new ValidationError('dayOfWeek must be an ISO day between 1 (Mon) and 7 (Sun)');

  const hourUtc = input.hourUtc ?? 9;
  if (!Number.isInteger(hourUtc) || hourUtc < 0 || hourUtc > 23)
    throw new ValidationError('hourUtc must be between 0 and 23');

  const recipients = dedupeRecipients(input.recipients);
  await assertKnownRecipients(recipients);

  const schedule = await prisma.whineSchedule.create({
    data: {
      savedSearchId: input.savedSearchId,
      createdByUserId: userId,
      cadence: input.cadence,
      dayOfWeek,
      hourUtc,
      recipients: { create: recipients.map((email) => ({ email })) },
    },
    include: { recipients: { orderBy: { email: 'asc' } } },
  });
  return { ...schedule, recipients: schedule.recipients.map((r) => r.email) };
}

export async function listWhines(userId: number) {
  const schedules = await prisma.whineSchedule.findMany({
    where: { createdByUserId: userId },
    orderBy: { id: 'asc' },
    include: { recipients: { orderBy: { email: 'asc' } } },
  });
  return schedules.map((s) => ({ ...s, recipients: s.recipients.map((r) => r.email) }));
}

export async function deleteWhine(id: number, userId: number): Promise<void> {
  const schedule = await prisma.whineSchedule.findUnique({ where: { id } });
  if (!schedule) throw new NotFoundError('whine not found');
  if (schedule.createdByUserId !== userId && !(await isAdmin(userId)))
    throw new ForbiddenError('only the owner or an admin may delete a whine');
  await prisma.whineSchedule.delete({ where: { id } });
}

/**
 * De-duplicates addresses case-insensitively (the recipient PK collides on case),
 * keeping the first occurrence's given form.
 */
function dedupeRecipients(recipients: string[]): string[] {
  const seen = new Set<string>();
  return recipients.filter((email) => {
    const key = email.toLowerCase();
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

/** Throws when a recipient address does not belong to any user (case-insensitive match). */
async function assertKnownRecipients(recipients: string[]): Promise<void> {
  const users = await prisma.user.findMany({
    where: { email: { in: recipients } },
    select: { email: true },
  });
  const known = new Set(users.map((u) => u.email.toLowerCase()));
  const unknown = recipients.filter((e) => !known.has(e.toLowerCase()));
  if (unknown.length > 0)
    throw new ValidationError(`unknown recipient address(es): ${unknown.join(', ')}`);
}

/** Same rule as `requireAdmin`: membership in the `admin` group. */
async function isAdmin(userId: number): Promise<boolean> {
  const admin = await prisma.group.findUnique({ where: { name: 'admin' } });
  return admin !== null && (await getUserGroupIds(userId)).includes(admin.id);
}

/** editwhines: every user's schedules (callers enforce admin). */
export async function listAllWhines() {
  const schedules = await prisma.whineSchedule.findMany({
    orderBy: { id: 'asc' },
    include: { recipients: { orderBy: { email: 'asc' } } },
  });
  return schedules.map((s) => ({ ...s, recipients: s.recipients.map((r) => r.email) }));
}

/** editwhines: patches any owner's schedule (callers enforce admin). */
export async function adminUpdateWhine(id: number, input: { isActive?: boolean; hourUtc?: number }) {
  if (!(await prisma.whineSchedule.findUnique({ where: { id }, select: { id: true } })))
    throw new NotFoundError('whine not found');
  const schedule = await prisma.whineSchedule.update({
    where: { id },
    data: input,
    include: { recipients: { orderBy: { email: 'asc' } } },
  });
  return { ...schedule, recipients: schedule.recipients.map((r) => r.email) };
}

/** editwhines: deletes any owner's schedule (callers enforce admin). */
export async function adminDeleteWhine(id: number): Promise<void> {
  if (!(await prisma.whineSchedule.findUnique({ where: { id }, select: { id: true } })))
    throw new NotFoundError('whine not found');
  await prisma.whineSchedule.delete({ where: { id } });
}
