import type { FastifyPluginAsync } from 'fastify';
import { z } from 'zod';
import { requireAuth } from '../../middleware/auth';
import { duplicateReport, weeklyReport } from '../../repositories/standardReportRepository';

const duplicatesQuery = z.object({
  changedsince: z.coerce.number().int().positive().optional(),
  maxrows: z.coerce.number().int().positive().max(500).optional(),
  openonly: z.enum(['0', '1']).optional(),
  sortby: z.enum(['count', 'delta', 'id']).optional(),
  product: z.string().optional(),
});

const weeklyQuery = z.object({
  productId: z.coerce.number().int().min(0).optional(),
  weeks: z.coerce.number().int().min(1).max(52).optional(),
  end: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'end must be ISO YYYY-MM-DD')
    .optional(),
});

/**
 * Most-frequently-reported report (`duplicates.cgi`): GET /rest/report/duplicates.
 * Defaults match Bugzilla: 7-day delta, 20 rows, count order, closed/verified
 * targets excluded. The web `/reports/duplicates` page renders this response.
 */
const standardReportRoutes: FastifyPluginAsync = async (app) => {
  app.addHook('onRequest', requireAuth);

  app.get('/rest/report/duplicates', { schema: { hide: true } }, async (request) => {
    const query = duplicatesQuery.parse(request.query);
    const report = await duplicateReport(request.user!, {
      ...query,
      openonly: query.openonly === '1',
    });
    return { ...report, data: report.rows, total: report.rows.length };
  });

  app.get('/rest/report/weekly', { schema: { hide: true } }, async (request) => {
    const query = weeklyQuery.parse(request.query);
    const report = await weeklyReport(request.user!, query);
    return report;
  });
};

export default standardReportRoutes;
