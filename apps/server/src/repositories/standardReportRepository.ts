import { prisma } from '../db';
import { NotFoundError } from '../errors';
import { OPEN_DATASETS, RESOLVED_DATASETS } from '../charts/collectstats';
import { getVisibleProductIds } from './permissionRepository';
import { canViewBugRow, type Viewer } from './permissionRepository';

const DAY_MS = 86_400_000;
/** Bugzilla's MOST_FREQUENT_THRESHOLD: a target needs at least this many duplicates. */
const MOST_FREQUENT_THRESHOLD = 2;
/** Statuses duplicates.cgi excludes by default. */
const FULLY_EXCLUDED_STATUSES = new Set(['CLOSED']);
const PARTLY_EXCLUDED_STATUSES = new Set(['VERIFIED']);
const EXCEPT_RESOLUTIONS = new Set(['INVALID', 'WONTFIX']);
const RESOLVED_STATUSES = new Set(['RESOLVED', 'VERIFIED', 'CLOSED']);

export type DuplicateSort = 'count' | 'delta' | 'id';

export interface DuplicateReportQuery {
  /** Days counted for `delta`, default 7. */
  changedsince?: number;
  /** Maximum rows, default 20. */
  maxrows?: number;
  openonly?: boolean;
  sortby?: DuplicateSort;
  /** Exact product name. */
  product?: string;
}

export interface DuplicateRow {
  bugId: number;
  summary: string;
  status: string;
  resolution: string | null;
  product: string;
  component: string;
  count: number;
  delta: number;
}

export interface DuplicateReport {
  changedsince: number;
  sortby: DuplicateSort;
  rows: DuplicateRow[];
}

/** Walks a duplicate chain to its ultimate target, tolerating a corrupt cycle. */
function ultimateTarget(id: number, parent: Map<number, number>): number {
  const seen = new Set<number>();
  let current = id;
  while (parent.has(current)) {
    if (seen.has(current)) break;
    seen.add(current);
    current = parent.get(current)!;
  }
  return current;
}

/**
 * Most-frequently-reported bugs (`duplicates.cgi`): counts whole duplicate chains
 * under their ultimate target, adds the recent-duplicate delta, applies Bugzilla's
 * default status filters, and returns only targets the viewer can see.
 */
export async function duplicateReport(
  viewer: Viewer,
  query: DuplicateReportQuery = {},
): Promise<DuplicateReport> {
  const changedsince = query.changedsince ?? 7;
  const maxrows = query.maxrows ?? 20;
  const sortby = query.sortby ?? 'count';

  const [edges, recent] = await Promise.all([
    prisma.bug.findMany({
      where: { duplicateOfId: { not: null } },
      select: { id: true, duplicateOfId: true },
    }),
    prisma.bugActivity.findMany({
      where: {
        field: 'resolution',
        newValue: 'DUPLICATE',
        createdAt: { gte: new Date(Date.now() - changedsince * DAY_MS) },
      },
      select: { bugId: true },
      distinct: ['bugId'],
    }),
  ]);

  const parent = new Map(edges.map((e) => [e.id, e.duplicateOfId!]));
  const counts = new Map<number, number>();
  for (const edge of edges) {
    const target = ultimateTarget(edge.id, parent);
    counts.set(target, (counts.get(target) ?? 0) + 1);
  }
  const deltas = new Map<number, number>();
  for (const row of recent) {
    const target = ultimateTarget(row.bugId, parent);
    deltas.set(target, (deltas.get(target) ?? 0) + 1);
  }

  const targetIds = [...counts.entries()]
    .filter(([, count]) => count >= MOST_FREQUENT_THRESHOLD)
    .map(([id]) => id);
  if (targetIds.length === 0) return { changedsince, sortby, rows: [] };

  const bugs = await prisma.bug.findMany({
    where: {
      id: { in: targetIds },
      ...(query.product && { product: { name: query.product } }),
    },
    select: {
      id: true,
      summary: true,
      status: true,
      resolution: true,
      productId: true,
      reporterEmail: true,
      reporterAccessible: true,
      cclistAccessible: true,
      ccs: { select: { email: true } },
      groups: { select: { group: { select: { id: true } } } },
      product: { select: { name: true } },
      component: { select: { name: true } },
    },
  });

  const rows: DuplicateRow[] = [];
  for (const bug of bugs) {
    if (FULLY_EXCLUDED_STATUSES.has(bug.status)) continue;
    if (
      PARTLY_EXCLUDED_STATUSES.has(bug.status) &&
      !EXCEPT_RESOLUTIONS.has(bug.resolution ?? '')
    ) {
      continue;
    }
    if (query.openonly && RESOLVED_STATUSES.has(bug.status)) continue;
    if (!(await canViewBugRow(bug, viewer))) continue;
    rows.push({
      bugId: bug.id,
      summary: bug.summary,
      status: bug.status,
      resolution: bug.resolution,
      product: bug.product.name,
      component: bug.component.name,
      count: counts.get(bug.id) ?? 0,
      delta: deltas.get(bug.id) ?? 0,
    });
  }

  rows.sort((a, b) => {
    if (sortby === 'id') return a.bugId - b.bugId;
    const key = sortby;
    return b[key] - a[key] || b.count - a.count || a.bugId - b.bugId;
  });
  return { changedsince, sortby, rows: rows.slice(0, maxrows) };
}


// ── Weekly standard report (charts/series slice) ────────────────────────────

export interface WeeklyRow {
  weekEnding: string;
  open: number;
  resolved: number;
  total: number;
}

export interface WeeklyReport {
  productId: number;
  data: WeeklyRow[];
  total: number;
}

/** Shift an ISO YYYY-MM-DD UTC date by a number of days. */
function shiftIsoDate(date: string, days: number): string {
  return new Date(Date.parse(`${date}T00:00:00Z`) + days * DAY_MS).toISOString().slice(0, 10);
}

/**
 * Weekly summary from old collectstats snapshots (immutable at read time; live
 * bugs never recompute collected weeks). Rows are seven-day windows ending at
 * `end` (then end-7, end-14, …), each reporting the latest snapshot inside its
 * window, so daily snapshots do not become daily rows labelled weekEnding.
 * Product 0 aggregates only products visible to the viewer; an
 * inaccessible/unknown product 404s.
 */
export async function weeklyReport(
  viewer: Viewer,
  query: { productId?: number; weeks?: number; end?: string } = {},
): Promise<WeeklyReport> {
  const productId = query.productId ?? 0;
  const weeks = query.weeks ?? 8;

  const visible = await getVisibleProductIds(viewer.id);
  let ids: number[];
  if (productId === 0) {
    ids = visible;
  } else {
    const product = await prisma.product.findUnique({ where: { id: productId } });
    if (!product || !visible.includes(productId)) {
      throw new NotFoundError('product not found');
    }
    ids = [productId];
  }

  let end = query.end;
  if (end === undefined) {
    const latest = await prisma.oldChartData.findFirst({
      where: { productId: { in: ids } },
      orderBy: { date: 'desc' },
      select: { date: true },
    });
    end = latest?.date;
  }
  if (end === undefined) return { productId, data: [], total: 0 };

  const rows = await prisma.oldChartData.findMany({
    where: {
      productId: { in: ids },
      date: { lte: end },
    },
  });

  const byDate = new Map<string, { open: number; resolved: number }>();
  for (const row of rows) {
    const entry = byDate.get(row.date) ?? { open: 0, resolved: 0 };
    if ((OPEN_DATASETS as readonly string[]).includes(row.dataset)) entry.open += row.value;
    else if ((RESOLVED_DATASETS as readonly string[]).includes(row.dataset)) entry.resolved += row.value;
    byDate.set(row.date, entry);
  }
  const sortedDates = [...byDate.keys()].sort();

  // Seven-day windows, chronological: [end-7*(weeks-1)-6 .. end-7*(weeks-1)] …
  // [end-6 .. end]. A window with no snapshots is omitted; a window's values
  // come from its latest snapshot, so collection frequency never changes the
  // rows or the (immutable) snapshot counts.
  const data: WeeklyRow[] = [];
  for (let k = weeks - 1; k >= 0; k--) {
    const weekEnding = shiftIsoDate(end, -7 * k);
    const windowStart = shiftIsoDate(weekEnding, -6);
    let latest: string | undefined;
    for (const date of sortedDates) {
      if (date > weekEnding) break;
      if (date >= windowStart) latest = date;
    }
    if (latest === undefined) continue;
    const { open, resolved } = byDate.get(latest)!;
    data.push({ weekEnding, open, resolved, total: open + resolved });
  }
  const total = data.reduce((sum, row) => sum + row.total, 0);
  return { productId, data, total };
}
