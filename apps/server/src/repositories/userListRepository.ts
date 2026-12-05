import { prisma } from '../db';
import { canViewBugRow } from './permissionRepository';

export type PersonalBugRole = 'reporter' | 'assignee' | 'qa' | 'cc';

const BUG_SELECT = {
  id: true,
  productId: true,
  summary: true,
  status: true,
  priority: true,
  reporterEmail: true,
  assigneeEmail: true,
  qaContactEmail: true,
  reporterAccessible: true,
  cclistAccessible: true,
  ccs: { select: { email: true } },
  groups: { select: { group: { select: { id: true } } } },
} as const;

export interface PersonalBugRow {
  id: number;
  summary: string;
  status: string;
  priority: string;
  reporterEmail: string;
  assigneeEmail: string | null;
  qaContactEmail: string | null;
}

export interface PersonalVoteRow {
  bugId: number;
  bugSummary: string;
  status: string;
  count: number;
}

export interface PersonalRequestRow {
  id: number;
  type: string;
  status: string;
  bugId: number;
  bugSummary: string;
  requester: string;
  requestee: string | null;
}

export interface Paged<T> {
  data: T[];
  total: number;
  limit: number;
  offset: number;
}

const isEmail = (value: string | null | undefined, email: string): boolean =>
  value !== null && value !== undefined && value.toLowerCase() === email.toLowerCase();

const roleWhere = (role: PersonalBugRole, email: string) => {
  if (role === 'reporter') return { reporterEmail: email };
  if (role === 'assignee') return { assigneeEmail: email };
  if (role === 'qa') return { qaContactEmail: email };
  return { ccs: { some: { email } } };
};

/** Personal bug list, gated before pagination and stably id-ordered. */
export async function listPersonalBugs(
  viewer: { id: number; email: string },
  role: PersonalBugRole,
  limit: number,
  offset: number,
): Promise<Paged<PersonalBugRow>> {
  const bugs = await prisma.bug.findMany({
    where: roleWhere(role, viewer.email),
    select: BUG_SELECT,
    orderBy: { id: 'asc' },
  });
  const visible = [];
  for (const bug of bugs) {
    if (await canViewBugRow(bug, viewer)) visible.push(bug);
  }
  const rows: PersonalBugRow[] = visible.map((bug) => ({
    id: bug.id,
    summary: bug.summary,
    status: bug.status,
    priority: bug.priority,
    reporterEmail: bug.reporterEmail,
    assigneeEmail: bug.assigneeEmail,
    qaContactEmail: bug.qaContactEmail,
  }));
  return { data: rows.slice(offset, offset + limit), total: rows.length, limit, offset };
}

/** The caller's personal votes, visibility-gated and stably id-ordered. */
export async function listPersonalVotes(
  viewer: { id: number; email: string },
  limit: number,
  offset: number,
): Promise<Paged<PersonalVoteRow>> {
  const votes = await prisma.bugVote.findMany({
    where: { email: viewer.email },
    include: { bug: { select: BUG_SELECT } },
    orderBy: { bugId: 'asc' },
  });
  const rows: PersonalVoteRow[] = [];
  for (const vote of votes) {
    if (!(await canViewBugRow(vote.bug, viewer))) continue;
    rows.push({
      bugId: vote.bugId,
      bugSummary: vote.bug.summary,
      status: vote.bug.status,
      count: vote.count,
    });
  }
  return { data: rows.slice(offset, offset + limit), total: rows.length, limit, offset };
}

export type PersonalRequestRole = 'requester' | 'requestee';

/** The caller's personal requests (flag requests they made or received). */
export async function listPersonalRequests(
  viewer: { id: number; email: string },
  role: PersonalRequestRole,
  limit: number,
  offset: number,
): Promise<Paged<PersonalRequestRow>> {
  const flags = await prisma.flag.findMany({
    where: role === 'requester' ? { setterEmail: viewer.email } : { requesteeEmail: viewer.email },
    include: {
      flagType: { select: { name: true } },
      bug: { select: BUG_SELECT },
    },
    orderBy: { id: 'asc' },
  });
  const rows: PersonalRequestRow[] = [];
  for (const flag of flags) {
    if (!(await canViewBugRow(flag.bug, viewer))) continue;
    rows.push({
      id: flag.id,
      type: flag.flagType.name,
      status: flag.status,
      bugId: flag.bugId,
      bugSummary: flag.bug.summary,
      requester: flag.setterEmail,
      requestee: flag.requesteeEmail,
    });
  }
  return { data: rows.slice(offset, offset + limit), total: rows.length, limit, offset };
}
