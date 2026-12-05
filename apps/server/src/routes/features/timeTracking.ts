import type { FastifyPluginAsync } from 'fastify';
import type { ZodTypeProvider } from 'fastify-type-provider-zod';
import { booleanChartSchema, type BooleanChart } from '@typezilla/shared';
import { z } from 'zod';
import { requireAuth } from '../../middleware/auth';
import { runTimeReport } from '../../repositories/timeTrackingRepository';
import { reportTimeSchema } from '../schemas';
import { ValidationError } from '../../errors';

const id = z.string().regex(/^\d+$/, 'id must be a positive integer').transform(Number);

/** Same source rule as the grouped-count report: exactly one of the three. */
const timeReportQuery = z.object({
  groupBy: z.string().min(1),
  chart: z.string().optional(),
  savedSearchId: id.optional(),
  quicksearch: z.string().optional(),
});

function parseChart(raw: string): BooleanChart {
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    throw new ValidationError('chart must be valid JSON');
  }
  const result = booleanChartSchema.safeParse(parsed);
  if (!result.success)
    throw new ValidationError(result.error.issues[0]?.message ?? 'invalid chart');
  return result.data;
}

/** Time-summary report (Bugzilla summarize_time.cgi parity): grouped counts plus summed time columns. */
const timeTrackingRoutes: FastifyPluginAsync = async (fastify) => {
  const app = fastify.withTypeProvider<ZodTypeProvider>();
  app.addHook('onRequest', requireAuth);

  app.get(
    '/rest/report/time',
    {
      schema: { tags: ['bugs'], querystring: timeReportQuery, response: { 200: reportTimeSchema } },
    },
    async (request) => {
      const { groupBy, chart, savedSearchId, quicksearch } = request.query;
      return runTimeReport(request.user!.id, {
        groupBy,
        chart: chart === undefined ? undefined : parseChart(chart),
        savedSearchId,
        quicksearch,
      });
    },
  );
};

export default timeTrackingRoutes;
