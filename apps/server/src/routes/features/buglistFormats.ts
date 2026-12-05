import type { FastifyPluginAsync } from 'fastify';
import { z } from 'zod';
import {
  booleanChartSchema,
  DEFAULT_COLUMNS,
  MAX_PAGE_SIZE,
  sortColumnsQuerySchema,
  sortDirectionsQuerySchema,
  type BooleanChart,
} from '@typezilla/shared';
import { ValidationError } from '../../errors';
import { resolveUser } from '../../middleware/auth';
import { listBugs } from '../../repositories/bugRepository';
import { runSavedSearch } from '../../repositories/savedSearchRepository';
import { getSystemParameterValue } from '../../repositories/systemParameterRepository';
import { prisma } from '../../db';
import { atomFeed } from '../../serializers/atom';
import { icalFeed } from '../../serializers/ical';
import { rdfFeed } from '../../serializers/rdf';

const FORMATS = ['atom', 'ics', 'rdf'] as const;
type Format = (typeof FORMATS)[number];

const formatQuery = z.object({
  quicksearch: z.string().optional(),
  chart: z.string().optional(),
  savedSearchId: z.coerce.number().int().positive().optional(),
  columns: z.string().optional(),
  sort: sortColumnsQuerySchema,
  dir: sortDirectionsQuerySchema,
  limit: z.coerce.number().int().min(0).max(MAX_PAGE_SIZE).optional(),
  offset: z.coerce.number().int().min(0).optional(),
  title: z.string().optional(),
});

/** Columns each feed needs even when the caller selected a narrower list. */
const REQUIRED_COLUMNS: Record<Format, string[]> = {
  atom: [
    'id',
    'summary',
    'status',
    'resolution',
    'priority',
    'severity',
    'assignee',
    'assigneeEmail',
    'product',
    'component',
    'createdAt',
    'updatedAt',
  ],
  ics: [
    'id',
    'summary',
    'status',
    'priority',
    'product',
    'component',
    'keywords',
    'createdAt',
    'updatedAt',
    'deadline',
  ],
  rdf: [],
};

function parseChart(raw: string | undefined): BooleanChart | undefined {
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

/** Absolute site root for feed links: `urlbase` when configured, else the request host. */
async function baseUrlFor(request: {
  protocol: string;
  headers: { host?: string };
}): Promise<string> {
  const configured = await getSystemParameterValue('urlbase').catch(() => '');
  if (configured) return configured.replace(/\/$/, '');
  return `${request.protocol}://${request.headers.host ?? 'localhost'}`;
}

function contentType(format: Format): string {
  if (format === 'atom') return 'application/atom+xml; charset=utf-8';
  if (format === 'ics') return 'text/calendar; charset=utf-8';
  return 'application/rdf+xml; charset=utf-8';
}

/**
 * Bug list feeds (`buglist.cgi?ctype=atom|ical|rdf`):
 *   GET /rest/buglist/atom|ics|rdf with the same query as `/rest/bug`
 *   (`quicksearch`, `chart`, `savedSearchId`, `columns`, `sort`, `dir`,
 *   `limit`, `offset`). Visibility, query defaults and saved-search ownership
 *   are exactly the JSON list's, because the same `listBugs` path runs.
 */
const buglistFormatRoutes: FastifyPluginAsync = async (app) => {
  for (const format of FORMATS) {
    app.get(`/rest/buglist/${format}`, { schema: { hide: true } }, async (request, reply) => {
      const parsedFormat = format;
      const query = formatQuery.parse(request.query);
      const user = await resolveUser(request);
      const viewerId = user?.id ?? 0;
      const requested = query.columns ? query.columns.split(',') : undefined;
      const columns = [...new Set([...(requested ?? []), ...REQUIRED_COLUMNS[parsedFormat]])];
      const listQuery = {
        quickSearch: query.quicksearch,
        chart: parseChart(query.chart),
        ...(columns.length > 0 && { columns }),
        sort: query.sort,
        dir: query.dir,
        limit: query.limit,
        offset: query.offset,
      };
      const result = query.savedSearchId
        ? await runSavedSearch(query.savedSearchId, viewerId, listQuery)
        : await listBugs(viewerId, listQuery);
      const baseUrl = await baseUrlFor(request);
      const selfUrl = `${baseUrl}${request.url}`;
      const alternateUrl = `${baseUrl}/bugs`;

      if (parsedFormat === 'atom') {
        // The list row schema intentionally does not expose a reporter column; the
        // Atom author is resolved with one extra query for the page.
        const reporters = new Map(
          (
            await prisma.bug.findMany({
              where: { id: { in: result.bugs.map((bug) => bug.id) } },
              select: { id: true, reporterEmail: true },
            })
          ).map((bug) => [bug.id, bug.reporterEmail]),
        );
        const bugs = result.bugs.map((bug) => ({ ...bug, reporterEmail: reporters.get(bug.id) }));
        const body = atomFeed({
          bugs: bugs as Record<string, unknown>[],
          title: query.title ?? 'Bugs',
          alternateUrl,
          selfUrl,
          baseUrl,
        });
        return reply.type(contentType(parsedFormat)).send(body);
      }
      if (parsedFormat === 'ics') {
        const body = icalFeed({ bugs: result.bugs as Record<string, unknown>[], baseUrl });
        return reply.type(contentType(parsedFormat)).send(body);
      }
      const body = rdfFeed({
        bugs: result.bugs as Record<string, unknown>[],
        columns: requested ?? DEFAULT_COLUMNS,
        baseUrl,
        queryUrl: selfUrl,
      });
      return reply.type(contentType(parsedFormat)).send(body);
    });
  }
};

export default buglistFormatRoutes;
