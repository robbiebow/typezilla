import { prisma } from '../db';
import { canViewBugRow } from './permissionRepository';
import { NotFoundError, ForbiddenError, ValidationError } from '../errors';

/** Bug shape the visibility gate needs. */
const BUG_SELECT = {
  id: true,
  productId: true,
  reporterEmail: true,
  reporterAccessible: true,
  cclistAccessible: true,
  assigneeEmail: true,
  qaContactEmail: true,
  ccs: { select: { email: true } },
  groups: { select: { group: { select: { id: true } } } },
} as const;

const insiderEmails = (bug: {
  reporterEmail: string;
  assigneeEmail: string | null;
  qaContactEmail: string | null;
  ccs: { email: string }[];
}) => [bug.reporterEmail, bug.assigneeEmail, bug.qaContactEmail, ...bug.ccs.map((cc) => cc.email)];

/** The bug the caller may read/write, or throws 404/403. */
async function visibleBugOr404(bugId: number, viewer: { id: number; email: string }) {
  const bug = await prisma.bug.findUnique({ where: { id: bugId }, select: BUG_SELECT });
  if (!bug || !(await canViewBugRow(bug, viewer))) throw new NotFoundError('bug not found');
  return bug;
}

async function assertInvolved(bugId: number, viewer: { id: number; email: string }) {
  const bug = await visibleBugOr404(bugId, viewer);
  const emails = insiderEmails(bug).filter((e): e is string => Boolean(e));
  const isInvolved = emails.some((e) => e.toLowerCase() === viewer.email.toLowerCase());
  if (!isInvolved) throw new ForbiddenError('not involved in this bug');
  return bug;
}

export interface BugUserLastVisitRow {
  id: number;
  last_visit_ts: string | null;
}

const serialize = (bugId: number, ts: Date | null): BugUserLastVisitRow => ({
  id: bugId,
  last_visit_ts: ts ? ts.toISOString() : null,
});

/** The caller's row for one bug (null timestamp when absent), visibility-gated. */
export async function getLastVisit(
  bugId: number,
  viewer: { id: number; email: string },
): Promise<BugUserLastVisitRow[]> {
  await visibleBugOr404(bugId, viewer);
  const row = await prisma.bugUserLastVisit.findUnique({
    where: { userId_bugId: { userId: viewer.id, bugId } },
  });
  return [serialize(bugId, row?.lastVisitTs ?? null)];
}

/** Rows in the requested id order; absent rows carry a null timestamp. */
export async function getLastVisits(
  ids: number[],
  viewer: { id: number; email: string },
): Promise<BugUserLastVisitRow[]> {
  const unique = [...new Set(ids)];
  await Promise.all(unique.map((id) => visibleBugOr404(id, viewer)));
  const rows = await prisma.bugUserLastVisit.findMany({
    where: { userId: viewer.id, bugId: { in: unique } },
  });
  const byId = new Map(rows.map((row) => [row.bugId, row.lastVisitTs]));
  return ids.map((id) => serialize(id, byId.get(id) ?? null));
}

/** All of the caller's last-visit rows (ordered by bug id). */
export async function listLastVisits(viewer: {
  id: number;
  email: string;
}): Promise<BugUserLastVisitRow[]> {
  const rows = await prisma.bugUserLastVisit.findMany({
    where: { userId: viewer.id },
    orderBy: { bugId: 'asc' },
  });
  return rows.map((row) => serialize(row.bugId, row.lastVisitTs));
}

/** Creates or refreshes the caller's row for one bug (single timestamp). */
export async function recordLastVisit(
  bugId: number,
  viewer: { id: number; email: string },
): Promise<BugUserLastVisitRow[]> {
  await assertInvolved(bugId, viewer);
  const now = new Date();
  await prisma.bugUserLastVisit.upsert({
    where: { userId_bugId: { userId: viewer.id, bugId } },
    update: { lastVisitTs: now },
    create: { userId: viewer.id, bugId, lastVisitTs: now },
  });
  return [serialize(bugId, now)];
}

/** Creates or refreshes the caller's rows for many bugs, sharing one timestamp. */
export async function recordLastVisits(
  ids: number[],
  viewer: { id: number; email: string },
): Promise<BugUserLastVisitRow[]> {
  if (ids.length === 0) throw new ValidationError('ids must not be empty');
  await Promise.all(ids.map((id) => assertInvolved(id, viewer)));
  const now = new Date();
  await prisma.$transaction(
    ids.map((id) =>
      prisma.bugUserLastVisit.upsert({
        where: { userId_bugId: { userId: viewer.id, bugId: id } },
        update: { lastVisitTs: now },
        create: { userId: viewer.id, bugId: id, lastVisitTs: now },
      }),
    ),
  );
  return ids.map((id) => serialize(id, now));
}

/** Removes the caller's rows older than `cutoff` (retention during login). */
export async function pruneLastVisits(userId: number, cutoff: Date): Promise<number> {
  const result = await prisma.bugUserLastVisit.deleteMany({
    where: { userId, lastVisitTs: { lt: cutoff } },
  });
  return result.count;
}
