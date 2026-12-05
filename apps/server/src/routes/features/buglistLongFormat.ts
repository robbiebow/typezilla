import type { FastifyPluginAsync } from 'fastify';
import { z } from 'zod';
import { booleanChartSchema, type BooleanChart } from '@typezilla/shared';
import { ValidationError } from '../../errors';
import { resolveUser } from '../../middleware/auth';
import { listAllBugs } from '../../repositories/bugRepository';
import { isInsider } from '../../repositories/permissionRepository';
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
  if (!result.success)
    throw new ValidationError(result.error.issues[0]?.message ?? 'invalid chart');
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
    // Bulk-load comments and attachment metadata for the whole page in two
    // queries instead of two round trips per bug. Privacy matches the single-bug
    // repositories: private rows are insider-only. The long format does not use
    // comment work time or tag state, so no per-comment redaction is needed here.
    const ids = all.bugs.map((row) => row.id);
    const insider = viewerId !== 0 && (await isInsider(viewerId));
    const privateFilter = insider ? {} : { isPrivate: false };
    // Chunk the id list so very large pages stay well inside MySQL's packet and
    // placeholder limits while keeping the query count negligible.
    const CHUNK = 1_000;
    const [commentRows, attachmentRows] = await Promise.all([
      (async () => {
        const rows: { bugId: number; authorEmail: string; text: string }[] = [];
        for (let i = 0; i < ids.length; i += CHUNK) {
          rows.push(
            ...(await prisma.bugComment.findMany({
              where: { bugId: { in: ids.slice(i, i + CHUNK) }, ...privateFilter },
              select: { bugId: true, authorEmail: true, text: true },
              orderBy: { id: 'asc' },
            })),
          );
        }
        return rows;
      })(),
      (async () => {
        const rows: {
          bugId: number;
          filename: string;
          description: string;
          authorEmail: string;
          mimeType: string;
          size: number;
          isPatch: boolean;
          isObsolete: boolean;
        }[] = [];
        for (let i = 0; i < ids.length; i += CHUNK) {
          rows.push(
            ...(await prisma.attachment.findMany({
              where: { bugId: { in: ids.slice(i, i + CHUNK) }, ...privateFilter },
              select: {
                bugId: true,
                filename: true,
                description: true,
                authorEmail: true,
                mimeType: true,
                size: true,
                isPatch: true,
                isObsolete: true,
              },
              orderBy: { id: 'asc' },
            })),
          );
        }
        return rows;
      })(),
    ]);
    const commentsByBug = new Map<number, { authorEmail: string; text: string }[]>();
    for (const row of commentRows) {
      const list = commentsByBug.get(row.bugId) ?? [];
      list.push({ authorEmail: row.authorEmail, text: row.text });
      commentsByBug.set(row.bugId, list);
    }
    const attachmentsByBug = new Map<number, typeof attachmentRows>();
    for (const row of attachmentRows) {
      const list = attachmentsByBug.get(row.bugId) ?? [];
      list.push(row);
      attachmentsByBug.set(row.bugId, list);
    }

    const bugs: LongBug[] = [];
    for (const row of all.bugs) {
      const bug = details.get(row.id);
      if (!bug) continue;
      const comments = commentsByBug.get(bug.id) ?? [];
      const attachments = attachmentsByBug.get(bug.id) ?? [];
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
    return reply
      .type('text/html; charset=utf-8')
      .send(buglistLongHtml(bugs, all.truncated ? all.total : undefined));
  });
};

export default buglistLongFormatRoutes;
