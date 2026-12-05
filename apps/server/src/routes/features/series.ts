import type { FastifyPluginAsync, FastifyReply, FastifyRequest } from 'fastify';
import { z } from 'zod';
import { requireAuth } from '../../middleware/auth';
import { getUserGroupIds, getViewer } from '../../repositories/permissionRepository';
import {
  chartData,
  createSeries,
  deleteSeries,
  getSeries,
  listCategories,
  listSeries,
  oldChart,
  subscribe,
  unsubscribe,
  updateSeries,
  validateSeriesInput,
  type SeriesInput,
} from '../../repositories/seriesRepository';
import { collectStats } from '../../charts/collectstats';
import { prisma } from '../../db';
import { ForbiddenError, ValidationError } from '../../errors';

const seriesBody = z.object({
  name: z.string(),
  category: z.string(),
  subcategory: z.string(),
  quicksearch: z.string(),
  frequency: z.number().int(),
  public: z.boolean().optional(),
});

const seriesPatchBody = z
  .object({
    name: z.string().optional(),
    frequency: z.number().int().optional(),
  })
  .refine((v) => v.name !== undefined || v.frequency !== undefined, { message: 'empty patch' });

const collectBody = z.object({ date: z.string() });

const chartDataQuery = z.object({
  line: z.string(),
  label: z.string().optional(),
  dateFrom: z.string().optional(),
  dateTo: z.string().optional(),
});

const chartOldQuery = z.object({
  productId: z.coerce.number().int().min(0).optional(),
  datasets: z.string().optional(),
});

async function adminOnly(request: FastifyRequest) {
  const admin = await prisma.group.findUnique({ where: { name: 'admin' } });
  if (admin === null) throw new ForbiddenError('admin required');
  if (!(await getUserGroupIds(request.user!.id)).includes(admin.id)) {
    throw new ForbiddenError('admin required');
  }
}

/** M4 charts/series (chart.cgi): /rest/series*, /rest/collectstats, /rest/chart/*. */
const seriesRoutes: FastifyPluginAsync = async (app) => {
  app.addHook('onRequest', requireAuth);

  app.post('/rest/series', { schema: { hide: true } }, async (request, reply) => {
    const viewer = (await getViewer(request.user!.id))!;
    const raw = seriesBody.parse(request.body);
    const input: SeriesInput = validateSeriesInput(raw);
    return reply.code(201).send(await createSeries(viewer, input));
  });

  app.get('/rest/series', { schema: { hide: true } }, async (request) => {
    const viewer = (await getViewer(request.user!.id))!;
    const data = await listSeries(viewer);
    return { data, total: data.length };
  });

  app.get('/rest/series/categories', { schema: { hide: true } }, async (request) => {
    const viewer = (await getViewer(request.user!.id))!;
    return { data: await listCategories(viewer) };
  });

  app.get('/rest/series/:id', { schema: { hide: true } }, async (request) => {
    const viewer = (await getViewer(request.user!.id))!;
    const id = parseId(request.params as { id: string });
    return getSeries(id, viewer);
  });

  app.patch('/rest/series/:id', { schema: { hide: true } }, async (request) => {
    const viewer = (await getViewer(request.user!.id))!;
    const id = parseId(request.params as { id: string });
    const patch = seriesPatchBody.parse(request.body);
    return updateSeries(id, viewer, patch);
  });

  app.delete('/rest/series/:id', { schema: { hide: true } }, async (request, reply) => {
    const viewer = (await getViewer(request.user!.id))!;
    const id = parseId(request.params as { id: string });
    await deleteSeries(id, viewer);
    return reply.code(204).send();
  });

  app.post('/rest/series/:id/subscription', { schema: { hide: true } }, async (request, reply) => {
    const viewer = (await getViewer(request.user!.id))!;
    const id = parseId(request.params as { id: string });
    const result = await subscribe(id, viewer);
    return reply.code(result === 'created' ? 201 : 200).send({ subscribed: true });
  });

  app.delete(
    '/rest/series/:id/subscription',
    { schema: { hide: true } },
    async (request, reply) => {
      const viewer = (await getViewer(request.user!.id))!;
      const id = parseId(request.params as { id: string });
      await unsubscribe(id, viewer);
      return reply.code(204).send();
    },
  );

  app.post('/rest/collectstats', { schema: { hide: true } }, async (request) => {
    await adminOnly(request);
    const { date } = collectBody.parse(request.body);
    return collectStats(date);
  });

  app.get('/rest/chart/data', { schema: { hide: true } }, async (request) => {
    const viewer = (await getViewer(request.user!.id))!;
    const query = chartDataQuery.parse(request.query);
    const lineIds = query.line.split(',').map((v) => Number(v.trim()));
    if (lineIds.some((id) => !Number.isInteger(id)))
      throw new ValidationError('line must be comma-separated ids');
    return chartData(viewer, {
      lineIds,
      label: query.label ?? 'Chart',
      dateFrom: query.dateFrom,
      dateTo: query.dateTo,
    });
  });

  app.get('/rest/chart/old', { schema: { hide: true } }, async (request) => {
    const viewer = (await getViewer(request.user!.id))!;
    const query = chartOldQuery.parse(request.query);
    const datasets = query.datasets
      ? query.datasets
          .split(',')
          .map((d) => d.trim())
          .filter((d) => d.length > 0)
      : ['UNCONFIRMED'];
    return oldChart(viewer, { productId: query.productId ?? 0, datasets });
  });
};

function parseId(params: { id: string }): number {
  if (!/^\d+$/.test(params.id)) throw new ValidationError('bad id');
  return Number(params.id);
}

export default seriesRoutes;
