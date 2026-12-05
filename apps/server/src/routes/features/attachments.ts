import type { FastifyPluginAsync } from 'fastify';
import type { ZodTypeProvider } from 'fastify-type-provider-zod';
import { z } from 'zod';
import { requireAuth } from '../../middleware/auth';
import {
  authorizeAttachmentEdit,
  deleteAttachment,
  updateAttachment,
} from '../../repositories/attachmentRepository';

/** Attachment metadata without content bytes. */
const attachmentMetaSchema = z.object({
  id: z.number().int(),
  bugId: z.number().int(),
  filename: z.string(),
  description: z.string(),
  mimeType: z.string(),
  size: z.number().int(),
  isObsolete: z.boolean(),
  isPrivate: z.boolean(),
  isPatch: z.boolean(),
});

const idParams = z.object({ id: z.coerce.number().int() });

const updatePatchSchema = z.object({
  description: z.string().max(255).optional(),
  mimeType: z.string().min(1).optional(),
  filename: z.string().min(1).optional(),
  isObsolete: z.boolean().optional(),
  isPrivate: z.boolean().optional(),
  isPatch: z.boolean().optional(),
});

/**
 * Attachment detail routes: field edits (each changed field recorded as a
 * per-field activity history row) and deletion gated by the
 * `allow_attachment_deletion` system parameter.
 */
const attachmentFeatureRoutes: FastifyPluginAsync = async (fastify) => {
  const app = fastify.withTypeProvider<ZodTypeProvider>();
  app.addHook('onRequest', requireAuth);

  app.patch(
    '/rest/attachment/:id',
    {
      schema: {
        tags: ['attachments'],
        params: idParams,
        body: updatePatchSchema,
        response: { 200: attachmentMetaSchema },
      },
    },
    async (request) => {
      await authorizeAttachmentEdit(request.params.id, request.user!.id, request.body);
      return updateAttachment(request.params.id, request.user!.id, request.body);
    },
  );

  app.delete(
    '/rest/attachment/:id',
    { schema: { tags: ['attachments'], params: idParams } },
    async (request, reply) => {
      await deleteAttachment(request.params.id, request.user!.id);
      return reply.code(204).send();
    },
  );
};

export default attachmentFeatureRoutes;
