import type { FastifyPluginAsync } from 'fastify';
import { z } from 'zod';
import { booleanChartSchema, type BooleanChart } from '@typezilla/shared';
import { ValidationError } from '../../errors';
import { resolveUser } from '../../middleware/auth';
import { listAllBugs } from '../../repositories/bugRepository';
import { listComments } from '../../repositories/commentRepository';
import { listAttachments } from '../../repositories/attachmentRepository';
import { prisma } from '../../db';
import { buglistLongHtml, type LongBug } from '../../serializers/buglistLong';

const longFormatQuery = z.object({
  quicksearch: z.string().optional(),
  chart: z.string().optional(),
});

function parseLongFormatChart(raw: string | undefined): BooleanChart | undefined {
  if (raw === undefined) return undefined;
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    throw new ValidationError('chart must be valid JSON');
  }
  const result = booleanChartSchema.safeParse(parsed);
  if (!result.success) throw new ValidationError(result.error.issues[0]?.message ?? 'invalid chart');
  return result.data;
}

/**
 * Bug list long format (`buglist.cgi?format=long`):
 *   GET /rest/buglist/long with the normal bug-list query (`quicksearch`,
 *   `chart`). Runs the same `listBugs` path as the JSON list, so query
 *   defaults and per-bug visibility are identical; private comments and
 *   private attachment metadata are insider-only, and attachment bytes are
 *   never rendered.
 */
const buglistLongFormatRoutes: FastifyPluginAsync = async (app) => {
  app.get('/rest/buglist/long', { schema: { hide: true } }, async (request, reply) => {
    const query = longFormatQuery.parse(request.query);
    const user = await resolveUser(request);
    const viewerId = user?.id ?? 0;
    const all = await listAllBugs(viewerId, {
      quickSearch: query.quicksearch,
      chart: parseLongFormatChart(query.chart),
    });
    const details = new Map(
      (
        await prisma.bug.findMany({
          where: { id: { in: all.bugs.map((bug) => bug.id) } },
          select: {
            id: true,
            summary: true,
            status: true,
            resolution: true,
            priority: true,
            severity: true,
            alias: true,
            hardware: true,
            os: true,
            reporterEmail: true,
            assigneeEmail: true,
            qaContactEmail: true,
            product: { select: { name: true } },
            component: { select: { name: true } },
            version: { select: { name: true } },
          },
        })
      ).map((bug) => [bug.id, bug]),
    );
    const bugs: LongBug[] = [];
    for (const row of all.bugs) {
      const bug = details.get(row.id);
      if (!bug) continue;
      const [comments, attachments] = await Promise.all([
        (async () => {
          const all = [];
          let offset = 0;
          let total = 0;
          do {
            const page = await listComments(bug.id, { limit: 100, offset }, viewerId);
            all.push(...page.comments);
            total = page.total;
            offset += page.comments.length;
            if (page.comments.length === 0) break;
          } while (offset < total);
          return all;
        })(),
        listAttachments(bug.id, { viewerId }),
      ]);
      bugs.push({
        id: bug.id,
        summary: bug.summary,
        product: bug.product.name,
        component: bug.component.name,
        version: bug.version.name,
        status: bug.status,
        resolution: bug.resolution,
        priority: bug.priority,
        severity: bug.severity,
        alias: bug.alias,
        hardware: bug.hardware,
        os: bug.os,
        reporterEmail: bug.reporterEmail,
        assigneeEmail: bug.assigneeEmail,
        qaContactEmail: bug.qaContactEmail,
        comments: comments.map((comment) => ({
          authorEmail: comment.authorEmail,
          text: comment.text,
        })),
        attachments: attachments.map((attachment) => ({
          filename: attachment.filename,
          description: attachment.description,
          authorEmail: attachment.authorEmail,
          mimeType: attachment.mimeType,
          size: attachment.size,
          isPatch: attachment.isPatch,
          isObsolete: attachment.isObsolete,
        })),
      });
    }
    return reply.type('text/html; charset=utf-8').send(buglistLongHtml(bugs, all.truncated ? all.total : undefined));
  });
};

export default buglistLongFormatRoutes;
