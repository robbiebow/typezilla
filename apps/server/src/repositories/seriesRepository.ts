/**
 * M4 charts/series repository. Series visibility mirrors the rest of the app:
 * private series belong to their owner (admins see everything). Public series
 * are readable (404 otherwise) by signed-in viewers, but their chart data is
 * served fail-closed: non-owner reads are limited to viewers whose visibility
 * fully covers the owner's — in practice the owner themselves and admins. An
 * ordinary non-owner is denied even when their products/groups merely match,
 * because stored historical counts were computed at collection time under the
 * owner's visibility and cannot be recomputed for the viewer: per-bug reporter
 * and CC accessibility overrides, and mandatory bug groups, cannot be checked
 * against a viewer's visibility at read time. Hidden scope never leaks through
 * a public series. Collection is explicit and request-scoped.
 */
import { buildChartData } from '@typezilla/shared';
import { isRealCalendarDate } from '../charts/collectstats';
import { prisma } from '../db';
import { NotFoundError, ValidationError, ForbiddenError } from '../errors';
import {
  getUserGroupIds,
  getVisibleProductIds,
  isEditbugsMember,
  type Viewer,
} from './permissionRepository';


const MAX_LINES = 10;
const MAX_DATASETS = 20;

export interface SeriesInput {
  name: string;
  category: string;
  subcategory: string;
  quicksearch: string;
  frequency: number;
  public?: boolean;
}

export interface SerializedSeries {
  id: number;
  name: string;
  category: string;
  subcategory: string;
  quicksearch: string;
  frequency: number;
  ownerId: number;
  isPublic: boolean;
  subscribed: boolean;
  createdAt: string;
}

async function isAdmin(userId: number): Promise<boolean> {
  const admin = await prisma.group.findUnique({ where: { name: 'admin' } });
  return admin !== null && (await getUserGroupIds(userId)).includes(admin.id);
}

function serialize(series: {
  id: number; name: string; frequency: number; ownerId: number; isPublic: boolean;
  createdAt: Date; subcategory: string; quicksearch: string;
  category: { name: string };
}, subscribed: boolean): SerializedSeries {
  return {
    id: series.id,
    name: series.name,
    category: series.category.name,
    subcategory: series.subcategory,
    quicksearch: series.quicksearch,
    frequency: series.frequency,
    ownerId: series.ownerId,
    isPublic: series.isPublic,
    subscribed,
    createdAt: series.createdAt.toISOString(),
  };
}

/** Fetch a series and check the viewer may see it, or throw 404. */
export async function loadVisibleSeries(id: number, viewerId: number) {
  const series = await prisma.series.findUnique({
    where: { id },
    include: { category: true },
  });
  if (!series) throw new NotFoundError('series not found');
  const owner = series.ownerId === viewerId;
  if (!owner && !series.isPublic && !(await isAdmin(viewerId))) {
    throw new NotFoundError('series not found');
  }
  return series;
}

export async function getSeries(id: number, viewer: Viewer): Promise<SerializedSeries> {
  const series = await loadVisibleSeries(id, viewer.id);
  return serialize(series, await isSubscribed(series.id, viewer.id));
}

async function isSubscribed(seriesId: number, userId: number): Promise<boolean> {
  return (await prisma.seriesSubscription.findUnique({
    where: { seriesId_userId: { seriesId, userId } },
  })) !== null;
}

export async function listSeries(viewer: Viewer): Promise<SerializedSeries[]> {
  const admin = await isAdmin(viewer.id);
  const rows = await prisma.series.findMany({
    where: admin ? {} : { OR: [{ ownerId: viewer.id }, { isPublic: true }] },
    include: { category: true },
    orderBy: { id: 'asc' },
  });
  const subscriptions = await prisma.seriesSubscription.findMany({
    where: { userId: viewer.id, seriesId: { in: rows.map((row) => row.id) } },
    select: { seriesId: true },
  });
  const subscribedIds = new Set(subscriptions.map((row) => row.seriesId));
  return rows.map((s) => serialize(s, subscribedIds.has(s.id)));
}

/** Validate and normalize the create payload; 400s are ValidationErrors. */
export function validateSeriesInput(input: {
  name?: unknown; category?: unknown; subcategory?: unknown; quicksearch?: unknown;
  frequency?: unknown; public?: unknown;
}): SeriesInput {
  for (const field of ['name', 'category', 'subcategory', 'quicksearch'] as const) {
    if (typeof input[field] !== 'string' || (input[field] as string).trim() === '') {
      throw new ValidationError(`${field} is required`);
    }
  }
  for (const field of ['name', 'quicksearch'] as const) {
    const value = (input[field] as string).trim();
    if (value.length > 191) throw new ValidationError(`${field} must be at most 191 characters`);
  }
  const frequency = input.frequency;
  // Daily (1) is admin-only; weekly and multi-week cadences are weekly multiples.
  const validCadence =
    typeof frequency === 'number' &&
    Number.isInteger(frequency) &&
    (frequency === 1 || (frequency >= 7 && frequency % 7 === 0));
  if (!validCadence) {
    throw new ValidationError('frequency must be 1 (daily) or a positive multiple of 7 (weekly)');
  }
  return {
    name: (input.name as string).trim(),
    category: (input.category as string).trim(),
    subcategory: (input.subcategory as string).trim(),
    quicksearch: (input.quicksearch as string).trim(),
    frequency,
    public: input.public === true,
  };
}

export async function createSeries(viewer: Viewer, input: SeriesInput): Promise<SerializedSeries> {
  const [admin, editors] = await Promise.all([isAdmin(viewer.id), isEditbugsMember(viewer.id)]);
  if (!admin && !editors) {
    throw new ForbiddenError('series creation requires editbugs or admin');
  }
  // Admin-only capabilities: public series and sub-weekly (daily) cadence.
  const publicSeries = input.public && admin;
  if (input.frequency === 1 && !admin) {
    throw new ForbiddenError('daily cadence requires admin');
  }
  const category = await prisma.seriesCategory.upsert({
    where: { name: input.category },
    create: { name: input.category },
    update: {},
  });
  const series = await prisma.series.create({
    data: {
      name: input.name,
      categoryId: category.id,
      subcategory: input.subcategory,
      quicksearch: input.quicksearch,
      frequency: input.frequency,
      ownerId: viewer.id,
      isPublic: publicSeries,
    },
    include: { category: true },
  });
  return serialize(series, await isSubscribed(series.id, viewer.id));
}

export async function updateSeries(
  id: number, viewer: Viewer, patch: { name?: string; frequency?: number },
): Promise<SerializedSeries> {
  const series = await loadVisibleSeries(id, viewer.id);
  const owner = series.ownerId === viewer.id;
  if (!owner && !(await isAdmin(viewer.id))) {
    throw new ForbiddenError('not owner');
  }
  if (patch.frequency !== undefined) {
    const f = patch.frequency;
    const valid = Number.isInteger(f) && (f === 1 || (f >= 7 && f % 7 === 0));
    if (!valid) throw new ValidationError('frequency must be 1 (daily) or a positive multiple of 7 (weekly)');
  }
  if (patch.frequency === 1 && !(await isAdmin(viewer.id))) {
    throw new ForbiddenError('daily cadence requires admin');
  }
  if (patch.name !== undefined) {
    if (patch.name.trim() === '') throw new ValidationError('name is required');
    if (patch.name.trim().length > 191) throw new ValidationError('name must be at most 191 characters');
  }
  const updated = await prisma.series.update({
    where: { id: series.id },
    data: {
      ...(patch.name !== undefined ? { name: patch.name.trim() } : {}),
      ...(patch.frequency !== undefined ? { frequency: patch.frequency } : {}),
    },
    include: { category: true },
  });
  return serialize(updated, await isSubscribed(updated.id, viewer.id));
}

export async function deleteSeries(id: number, viewer: Viewer): Promise<void> {
  const series = await loadVisibleSeries(id, viewer.id);
  const owner = series.ownerId === viewer.id;
  if (!owner && !(await isAdmin(viewer.id))) {
    throw new ForbiddenError('not owner');
  }
  await prisma.series.delete({ where: { id: series.id } });
  // Prune only the deleted series' own category when it is now empty; other
  // orphaned categories belong to nobody here and stay untouched.
  const remaining = await prisma.series.count({ where: { categoryId: series.categoryId } });
  if (remaining === 0) {
    await prisma.seriesCategory.delete({ where: { id: series.categoryId } }).catch(() => {});
  }
}

export async function listCategories(viewer: Viewer): Promise<{ id: number; name: string; subcategories: { name: string }[] }[]> {
  const admin = await isAdmin(viewer.id);
  const categories = await prisma.seriesCategory.findMany({
    orderBy: { id: 'asc' },
    include: {
      series: {
        where: admin ? {} : { OR: [{ ownerId: viewer.id }, { isPublic: true }] },
        select: { subcategory: true },
      },
    },
  });
  return categories
    .filter((c) => c.series.length > 0)
    .map((c) => {
      const names = [...new Set(c.series.map((s) => s.subcategory))].sort();
      return { id: c.id, name: c.name, subcategories: names.map((name) => ({ name })) };
    });
}

// ── chart data / old chart ──────────────────────────────────────────────────

export async function chartData(
  viewer: Viewer,
  opts: { lineIds: number[]; label: string; dateFrom?: string; dateTo?: string },
) {
  const { label, dateFrom, dateTo } = opts;
  const lineIds = [...new Set(opts.lineIds)];
  if (dateFrom && !isRealCalendarDate(dateFrom)) throw new ValidationError('dateFrom must be a real ISO YYYY-MM-DD calendar day');
  if (dateTo && !isRealCalendarDate(dateTo)) throw new ValidationError('dateTo must be a real ISO YYYY-MM-DD calendar day');
  if (dateFrom && dateTo && dateFrom > dateTo) throw new ValidationError('dateFrom must be on or before dateTo');
  if (lineIds.length === 0) throw new ValidationError('line is required');
  if (lineIds.length > MAX_LINES) throw new ValidationError(`line must name at most ${MAX_LINES} series`);
  if (lineIds.some((id) => !Number.isInteger(id) || id <= 0)) throw new ValidationError('line ids must be positive integers');

  const series = await Promise.all(lineIds.map((id) => loadVisibleSeries(id, viewer.id)));
  // Fail closed for non-owner reads: stored counts were computed at collection
  // time under the owner's visibility and cannot be recomputed for the viewer,
  // so only the owner and admins may read chart data.
  const admin = await isAdmin(viewer.id);
  for (const s of series) {
    if (s.ownerId === viewer.id) continue;
    if (!admin) throw new NotFoundError('series not found');
  }
  const data = await prisma.seriesData.findMany({
    where: { seriesId: { in: lineIds } },
  });
  const pointsBySeries = new Map<number, { date: string; value: number }[]>();
  for (const d of data) {
    const arr = pointsBySeries.get(d.seriesId) ?? [];
    arr.push({ date: d.date, value: d.value });
    pointsBySeries.set(d.seriesId, arr);
  }
  const output = buildChartData({
    series: series.map((s) => ({ id: s.id, name: s.name, points: pointsBySeries.get(s.id) ?? [] })),
    lines: [{ label, seriesIds: lineIds }],
    dateFrom,
    dateTo,
  });
  return output;
}

export async function oldChart(
  viewer: Viewer,
  opts: { productId: number; datasets: string[] },
) {
  const { productId } = opts;
  const datasets = [...new Set(opts.datasets)];
  if (datasets.length === 0) throw new ValidationError('datasets is required');
  if (datasets.length > MAX_DATASETS) throw new ValidationError(`datasets must name at most ${MAX_DATASETS} datasets`);
  if (datasets.some((d) => d.length === 0 || d.length > 50)) throw new ValidationError('datasets must be at most 50 characters each');
  const visible = await getVisibleProductIds(viewer.id);
  if (productId > 0) {
    const product = await prisma.product.findUnique({ where: { id: productId } });
    if (!product || !visible.includes(product.id)) throw new NotFoundError('product not found');
  }
  const ids = productId === 0 ? visible : [productId];
  const snapshots = await prisma.oldChartData.findMany({
    where: { productId: { in: ids }, dataset: { in: datasets } },
  });
  const byDataset = new Map<string, Map<string, number>>();
  for (const s of snapshots) {
    const byDate = byDataset.get(s.dataset) ?? new Map<string, number>();
    byDate.set(s.date, (byDate.get(s.date) ?? 0) + s.value);
    byDataset.set(s.dataset, byDate);
  }
  const out = datasets.map((name) => {
    const byDate = byDataset.get(name) ?? new Map();
    const points = [...byDate.entries()].sort(([a], [b]) => (a < b ? -1 : 1)).map(([date, value]) => ({ date, value }));
    return { name, points };
  });
  return { productId, datasets: out };
}

// ── subscriptions ───────────────────────────────────────────────────────────

/** Returns 'created' on a new subscription, 'existing' when already present. */
export async function subscribe(id: number, viewer: Viewer): Promise<'created' | 'existing'> {
  await loadVisibleSeries(id, viewer.id);
  const existing = await prisma.seriesSubscription.findUnique({
    where: { seriesId_userId: { seriesId: id, userId: viewer.id } },
  });
  if (existing) return 'existing';
  await prisma.seriesSubscription.create({ data: { seriesId: id, userId: viewer.id } });
  return 'created';
}

export async function unsubscribe(id: number, viewer: Viewer): Promise<void> {
  await loadVisibleSeries(id, viewer.id);
  const existing = await prisma.seriesSubscription.findUnique({
    where: { seriesId_userId: { seriesId: id, userId: viewer.id } },
  });
  if (!existing) throw new NotFoundError('subscription not found');
  await prisma.seriesSubscription.delete({ where: { id: existing.id } });
}
