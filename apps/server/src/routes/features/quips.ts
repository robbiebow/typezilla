import type { FastifyPluginAsync } from 'fastify';
import { z } from 'zod';
import { prisma } from '../../db';
import { ForbiddenError } from '../../errors';
import { requireAuth } from '../../middleware/auth';
import { getSystemParameterValue } from '../../repositories/systemParameterRepository';
import { HIDDEN } from '../adminGuard';

const quipBody = z.object({ text: z.string().trim().min(1).max(65_535) });

const quipRoutes: FastifyPluginAsync = async (app) => {
  app.addHook('onRequest', requireAuth);

  app.post('/rest/quip', HIDDEN, async (request, reply) => {
    if ((await getSystemParameterValue('quip_list_entry_control')) !== 'open') {
      throw new ForbiddenError('quip entry is closed');
    }
    const { text } = quipBody.parse(request.body);
    const quip = await prisma.quip.create({
      data: { text, authorEmail: request.user!.email },
    });
    return reply.code(201).send(quip);
  });
};

export default quipRoutes;
