import type { FastifyPluginAsync } from 'fastify';
import { z } from 'zod';
import { booleanChartSchema, type BooleanChart } from '@typezilla/shared';
import { requireAuth } from '../../middleware/auth';
import { ValidationError } from '../../errors';
import { runTabularReport } from '../../repositories/reportRepository';
import {
  renderTabularPNG,
  renderTabularSVG,
  tabularToCSV,
} from '@typezilla/shared/charts/tabularReport';

const tabularQuery = z.object({
  row: z.string().min(1),
  column: z
    .string()
    .optional()
    .transform((v) => (v === '' ? undefined : v)),
  page: z
    .string()
    .optional()
    .transform((v) => (v === '' ? undefined : v)),
  format: z.enum(['json', 'csv', 'svg', 'png']).default('json'),
  plot: z.enum(['bar', 'line', 'pie']).optional(),
  chart: z.string().optional(),
  savedSearchId: z
    .string()
    .optional()
    .transform((v) => (v === '' || v === undefined ? undefined : Number(v)))
    .pipe(z.number().int().positive().optional()),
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

/**
 * Tabular reports (`report.cgi` mapping): GET /rest/report/table over the same
 * one-query-source contract as `/rest/report` (chart | savedSearchId | quicksearch).
 * Required `row`, optional `column`/`page`; `format=json|csv|svg|png`;
 * `plot=bar|line|pie` required for svg/png.
 */
const tabularReportRoutes: FastifyPluginAsync = async (app) => {
  app.addHook('onRequest', requireAuth);

  app.get('/rest/report/table', { schema: { hide: true } }, async (request, reply) => {
    const query = tabularQuery.parse(request.query);
    if ((query.format === 'svg' || query.format === 'png') && !query.plot)
      throw new ValidationError('plot is required for svg and png output');

    const table = await runTabularReport(request.user!.id, {
      row: query.row,
      column: query.column,
      page: query.page,
      chart: query.chart === undefined ? undefined : parseChart(query.chart),
      savedSearchId: query.savedSearchId,
      quicksearch: query.quicksearch,
    });

    switch (query.format) {
      case 'csv':
        return reply
          .header('Content-Type', 'text/csv; charset=utf-8')
          .header('Content-Disposition', 'attachment; filename="report.csv"')
          .send(tabularToCSV(table));
      case 'svg':
        return reply
          .type('image/svg+xml; charset=utf-8')
          .header('Content-Disposition', 'attachment; filename="report.svg"')
          .send(renderTabularSVG(table, { plot: query.plot! }));
      case 'png':
        return reply
          .type('image/png')
          .header('Content-Disposition', 'attachment; filename="report.png"')
          .send(Buffer.from(renderTabularPNG(table, { plot: query.plot! })));
      default:
        return table;
    }
  });
};

export default tabularReportRoutes;
