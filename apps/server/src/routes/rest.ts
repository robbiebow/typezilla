import {
  BugStatus,
  createBugSchema,
  paginated,
  paginationSchema,
  Resolution,
  setFlagSchema,
  type BooleanChart,
} from '@bugzilla/shared';
import multipart from '@fastify/multipart';
import type { FastifyInstance } from 'fastify';
import type { ZodTypeProvider } from 'fastify-type-provider-zod';
import { z } from 'zod';
import { NotFoundError, ValidationError } from '../errors';
import { requireAuth } from '../middleware/auth';
import { createAttachment, getAttachment, listAttachments } from '../repositories/attachmentRepository';
import { createBug, getBug, listBugs, updateBug } from '../repositories/bugRepository';
import { addComment, listComments } from '../repositories/commentRepository';
import { clearFlag, listFlags, setFlag } from '../repositories/flagRepository';
import { prisma } from '../db';
import {
  attachmentCreatedSchema,
  attachmentMetaSchema,
  bugRowSchema,
  bugSchema,
  commentSchema,
  flagSchema,
  paginatedResponseSchema,
} from './schemas';

const id = z.string().regex(/^\d+$/, 'id must be a positive integer').transform(Number);
const idParams = z.object({ id });
const listBugsQuery = paginationSchema.extend({
  quicksearch: z.string().optional(),
  columns: z.string().optional(),
  chart: z.string().optional(),
});

const updateBugBody = z.object({
  summary: z.string().min(1).optional(),
  status: z.enum(Object.values(BugStatus) as [string, ...string[]]).optional(),
  resolution: z.enum(Object.values(Resolution) as [string, ...string[]]).nullable().optional(),
  duplicateOfId: z.number().int().nullable().optional(),
  severity: z.string().optional(),
  priority: z.string().optional(),
});

const addCommentBody = z.object({
  text: z.string().min(1),
  isPrivate: z.boolean().optional(),
});

const setFlagBody = setFlagSchema.omit({ requesteeEmail: true }).extend({
  attachmentId: z.number().int().nullable().optional(),
  flagTypeId: z.number().int(),
  requestee: z.email().optional(),
});

function parseChart(raw: string): BooleanChart {
  try {
    return JSON.parse(raw) as BooleanChart;
  } catch {
    throw new ValidationError('chart must be valid JSON');
  }
}

function page<T>(items: T[], { limit, offset }: { limit: number; offset: number }) {
  return paginated(items.slice(offset, offset + limit), items.length, { limit, offset });
}

export async function restRoutes(fastify: FastifyInstance) {
  const app = fastify.withTypeProvider<ZodTypeProvider>();
  await app.register(multipart, { limits: { fileSize: 10 * 1024 * 1024 } });
  app.addHook('onRequest', requireAuth);

  const user = (request: { user?: { id: number; email: string } }) => request.user!;
  /** Returns the caller after checking they can see the bug (404 otherwise). */
  const authorizeBug = async (request: { params: { id: number }; user?: { id: number; email: string } }) => {
    const u = user(request);
    await getBug(request.params.id, u.id);
    return u;
  };

  app.get('/rest/bug', { schema: { tags: ['bugs'], querystring: listBugsQuery, response: { 200: paginatedResponseSchema(bugRowSchema) } } }, async (request) => {
    const { quicksearch, columns, chart, limit, offset } = request.query;
    const { bugs, total } = await listBugs(user(request).id, {
      quickSearch: quicksearch,
      columns: columns?.split(','),
      chart: chart === undefined ? undefined : parseChart(chart),
      limit,
      offset,
    });
    return paginated(bugs, total, { limit, offset });
  });

  app.get('/rest/bug/:id', { schema: { tags: ['bugs'], params: idParams, response: { 200: bugSchema } } }, (request) =>
    getBug(request.params.id, user(request).id),
  );

  app.post('/rest/bug', { schema: { tags: ['bugs'], body: createBugSchema, response: { 201: bugSchema } } }, async (request, reply) =>
    reply.code(201).send(await createBug(request.body, user(request).id)),
  );

  app.put(
    '/rest/bug/:id',
    { schema: { tags: ['bugs'], params: idParams, body: updateBugBody, response: { 200: bugSchema } } },
    (request) => {
      const u = user(request);
      return updateBug(request.params.id, request.body as Parameters<typeof updateBug>[1], u.email, u.id);
    },
  );

  app.get(
    '/rest/bug/:id/comment',
    { schema: { tags: ['comments'], params: idParams, querystring: paginationSchema, response: { 200: paginatedResponseSchema(commentSchema) } } },
    async (request) => {
      const u = await authorizeBug(request);
      const { comments, total } = await listComments(request.params.id, request.query, u.id);
      return paginated(comments, total, request.query);
    },
  );

  app.post(
    '/rest/bug/:id/comment',
    { schema: { tags: ['comments'], params: idParams, body: addCommentBody, response: { 201: commentSchema } } },
    async (request, reply) => {
      const u = await authorizeBug(request);
      const { text, isPrivate } = request.body;
      return reply.code(201).send(await addComment(request.params.id, u.email, text, isPrivate));
    },
  );

  app.get(
    '/rest/bug/:id/attachment',
    { schema: { tags: ['attachments'], params: idParams, querystring: paginationSchema, response: { 200: paginatedResponseSchema(attachmentMetaSchema) } } },
    async (request) => {
      await authorizeBug(request);
      return page(await listAttachments(request.params.id), request.query);
    },
  );

  app.post(
    '/rest/bug/:id/attachment',
    { schema: { tags: ['attachments'], consumes: ['multipart/form-data'], params: idParams, response: { 201: attachmentCreatedSchema } } },
    async (request, reply) => {
      const u = await authorizeBug(request);
      const file = await request.file();
      if (!file) throw new ValidationError('file part is required');
      const content = await file.toBuffer();
      const attachmentId = await createAttachment(request.params.id, u.email, {
        filename: file.filename,
        mimeType: file.mimetype,
        content: new Uint8Array(content),
      });
      return reply.code(201).send({ id: attachmentId });
    },
  );

  app.get('/rest/attachment/:id', { schema: { tags: ['attachments'], params: idParams } }, async (request, reply) => {
    const attachment = await getAttachment(request.params.id);
    await getBug(attachment.bugId, user(request).id);
    const filename = attachment.filename.replace(/["\\\r\n]/g, '_');
    return reply
      .header('content-type', attachment.mimeType)
      .header('content-disposition', `attachment; filename="${filename}"`)
      .send(Buffer.from(attachment.content));
  });

  app.get(
    '/rest/bug/:id/flag',
    { schema: { tags: ['flags'], params: idParams, querystring: paginationSchema, response: { 200: paginatedResponseSchema(flagSchema) } } },
    async (request) => {
      await authorizeBug(request);
      return page(await listFlags(request.params.id), request.query);
    },
  );

  app.post(
    '/rest/bug/:id/flag',
    { schema: { tags: ['flags'], params: idParams, body: setFlagBody, response: { 201: flagSchema } } },
    async (request, reply) => {
      const u = await authorizeBug(request);
      const { attachmentId, flagTypeId, status, requestee } = request.body;
      return reply
        .code(201)
        .send(await setFlag(request.params.id, attachmentId ?? null, flagTypeId, status, u.email, requestee));
    },
  );

  app.delete(
    '/rest/bug/:id/flag/:flagId',
    {
      schema: {
        tags: ['flags'],
        params: z.object({ id, flagId: id }),
        response: { 204: z.null() },
      },
    },
    async (request, reply) => {
      const u = await authorizeBug(request);
      const flag = await prisma.flag.findUnique({ where: { id: request.params.flagId } });
      if (flag?.bugId !== request.params.id) throw new NotFoundError('flag not found');
      await clearFlag(flag.id, u.email);
      return reply.code(204).send(null);
    },
  );
}
