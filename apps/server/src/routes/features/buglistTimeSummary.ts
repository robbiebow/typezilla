import type { FastifyPluginAsync } from 'fastify';
import { z } from 'zod';
import { booleanChartSchema, type BooleanChart } from '@typezilla/shared';
import { ForbiddenError, ValidationError } from '../../errors';
import { requireAuth } from '../../middleware/auth';
import { listAllBugs } from '../../repositories/bugRepository';
import { isTimeTrackingMember } from '../../repositories/timeTrackingRepository';
import { buglistTimeSummaryHtml, type TimeSummaryBug } from '../../serializers/buglistTimeSummary';

const timeSummaryQuery = z.object({
  quicksearch: z.string().optional(),
  chart: z.string().optional(),
});

function parseTimeSummaryChart(raw: string | undefined): BooleanChart | undefined {
  if (raw === undefined) return undefined;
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

/**
 * Bug list time summary (`buglist.cgi?timesummary=1`):
 *   GET /rest/buglist/timesummary with the normal bug-list query
 *   (`quicksearch`, `chart`). Sums estimated/remaining/actual time over
 *   exactly the visible matching bugs. Requires authentication and strict
 *   `timetrackinggroup` membership (the same gate as the time columns and
 *   the grouped time report); unauthorized responses leak no time data.
 */
const buglistTimeSummaryRoutes: FastifyPluginAsync = async (app) => {
  app.addHook('onRequest', requireAuth);

  app.get('/rest/buglist/timesummary', { schema: { hide: true } }, async (request, reply) => {
    const query = timeSummaryQuery.parse(request.query);
    const userId = request.user!.id;
    if (!(await isTimeTrackingMember(userId))) {
      throw new ForbiddenError('not allowed to view time data');
    }
    const all = await listAllBugs(userId, {
      quickSearch: query.quicksearch,
      chart: parseTimeSummaryChart(query.chart),
      columns: ['id', 'summary', 'estimatedTime', 'remainingTime', 'actualTime'],
    });
    const bugs: TimeSummaryBug[] = all.bugs.map((row) => ({
      id: row.id,
      summary: row.summary as string,
      estimatedTime: row.estimatedTime as number | null,
      remainingTime: row.remainingTime as number | null,
      actualTime: (row.actualTime as number | null) ?? 0,
    }));
    return reply
      .type('text/html; charset=utf-8')
      .send(buglistTimeSummaryHtml(bugs, all.truncated ? all.total : undefined));
  });
};

export default buglistTimeSummaryRoutes;
