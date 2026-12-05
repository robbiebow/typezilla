import { prisma } from '../db';
import type { Viewer } from './permissionRepository';
import { canViewBugRow, isInsider } from './permissionRepository';

export type RequestGroup = 'requester' | 'requestee' | 'category' | 'type';
export type RequestStatus = '?' | '+' | '-' | '+-' | 'all';

export interface RequestQueueQuery {
  /** Default `?` (pending), matching request.cgi. */
  status?: RequestStatus;
  /** Default `requestee`, matching request.cgi. */
  group?: RequestGroup;
  requester?: string;
  /** Exact email, or `-` for "no requestee". */
  requestee?: string;
  product?: string;
  component?: string;
  type?: string;
  /** OR the requester and requestee filters instead of ANDing them. */
  doUnion?: boolean;
}

export interface RequestRow {
  id: number;
  type: string;
  status: string;
  bugId: number;
  bugSummary: string;
  category: string;
  attachmentId: number | null;
  attachmentSummary: string | null;
  requester: string;
  requestee: string | null;
  restricted: boolean;
  created: Date;
}

export interface RequestQueue {
  group: RequestGroup;
  types: string[];
  requests: RequestRow[];
}

const GROUP_KEYS: RequestGroup[] = ['requester', 'requestee', 'category', 'type'];
const STATUSES: RequestStatus[] = ['?', '+', '-', '+-', 'all'];

export const isRequestGroup = (value: string): value is RequestGroup =>
  (GROUP_KEYS as string[]).includes(value);
export const isRequestStatus = (value: string): value is RequestStatus =>
  (STATUSES as string[]).includes(value);

const statusWhere = (status: RequestStatus) => {
  if (status === 'all') return {};
  if (status === '+-') return { status: { in: ['+', '-'] } };
  return { status };
};

/** The key a row is grouped and sorted by (case-insensitive, like Bugzilla's sort). */
function groupKey(row: RequestRow, group: RequestGroup): string {
  if (group === 'requester') return row.requester.toLowerCase();
  if (group === 'requestee') return (row.requestee ?? '').toLowerCase();
  if (group === 'category') return row.category.toLowerCase();
  return row.type.toLowerCase();
}

/**
 * The request queue (`request.cgi?action=queue`): pending flag requests by default,
 * filtered by the same criteria, visible only through the normal per-bug gate.
 * Rows are ordered by the grouping key then creation time, so a client renders one
 * table per group without re-sorting.
 */
export async function listRequests(
  viewer: Viewer,
  query: RequestQueueQuery,
): Promise<RequestQueue> {
  const group = query.group ?? 'requestee';
  const status = query.status ?? '?';
  if (!isRequestGroup(group) || !isRequestStatus(status)) {
    throw new Error('invalid request queue filter');
  }

  const and: Record<string, unknown>[] = [statusWhere(status)];
  if (query.product || query.component) {
    and.push({
      bug: {
        ...(query.product && { product: { name: query.product } }),
        ...(query.component && { component: { name: query.component } }),
      },
    });
  }
  if (query.type) and.push({ flagType: { name: query.type } });

  const requesterWhere = query.requester ? { setterEmail: query.requester } : null;
  const requesteeWhere =
    query.requestee === '-'
      ? { requesteeEmail: null }
      : query.requestee
        ? { requesteeEmail: query.requestee }
        : null;
  if (query.doUnion && requesterWhere && requesteeWhere) {
    and.push({ OR: [requesterWhere, requesteeWhere] });
  } else {
    if (requesterWhere) and.push(requesterWhere);
    if (requesteeWhere) and.push(requesteeWhere);
  }

  const [flags, typeRows] = await Promise.all([
    prisma.flag.findMany({
      where: { AND: and },
      include: {
        flagType: { select: { name: true } },
        attachment: { select: { id: true, description: true, isPrivate: true, authorEmail: true } },
        bug: {
          select: {
            id: true,
            summary: true,
            productId: true,
            reporterEmail: true,
            reporterAccessible: true,
            cclistAccessible: true,
            ccs: { select: { email: true } },
            groups: { select: { group: { select: { id: true } } } },
            product: { select: { name: true } },
            component: { select: { name: true } },
          },
        },
      },
      orderBy: [{ updatedAt: 'asc' }, { id: 'asc' }],
    }),
    prisma.flagType.findMany({
      where: { flags: { some: {} } },
      select: { name: true },
      orderBy: { name: 'asc' },
    }),
  ]);

  const insider = await isInsider(viewer.id);
  const rows: RequestRow[] = [];
  for (const flag of flags) {
    const { bug, attachment } = flag;
    // request.cgi hides a private attachment from everyone but insiders and its author.
    if (attachment?.isPrivate && !insider && attachment.authorEmail !== viewer.email) continue;
    if (!(await canViewBugRow(bug, viewer))) continue;
    rows.push({
      id: flag.id,
      type: flag.flagType.name,
      status: flag.status,
      bugId: flag.bugId,
      bugSummary: bug.summary,
      category: `${bug.product.name}: ${bug.component.name}`,
      attachmentId: attachment?.id ?? null,
      attachmentSummary: attachment?.description ?? null,
      requester: flag.setterEmail,
      requestee: flag.requesteeEmail,
      restricted: bug.groups.length > 0,
      created: flag.updatedAt,
    });
  }

  rows.sort((a, b) => {
    const key = groupKey(a, group).localeCompare(groupKey(b, group));
    return key !== 0 ? key : a.created.getTime() - b.created.getTime() || a.id - b.id;
  });

  return { group, types: typeRows.map((t) => t.name), requests: rows };
}
