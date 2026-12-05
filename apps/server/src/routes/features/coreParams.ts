import type { FastifyPluginAsync } from 'fastify';
import { z } from 'zod';
import { ForbiddenError, NotFoundError } from '../../errors';
import { requireAuth } from '../../middleware/auth';
import { prisma } from '../../db';
import { deleteBug } from '../../repositories/bugDeletionRepository';
import { getSystemParameterValues, isParamOn } from '../../repositories/systemParameterRepository';
import { deleteUser } from '../../repositories/userAdminRepository';
import { requireAdmin } from '../adminGuard';

const BUGZILLA_VERSION = '5.2';

/**
 * Parameter-gated routes: `GET /rest/version` (`upgrade_notification`),
 * bug deletion (`allowbugdeletion`) and user deletion (`allowuserdeletion`).
 */
const coreParamRoutes: FastifyPluginAsync = async (app) => {
  app.get('/rest/version', { schema: { hide: true } }, async () => {
    const { upgrade_notification: notification } = await getSystemParameterValues([
      'upgrade_notification',
    ]);
    return {
      version: BUGZILLA_VERSION,
      // 5.2: only `disabled` suppresses the notice (the registry rejects any other value).
      ...(notification !== 'disabled' ? { upgrade_notification: notification } : {}),
    };
  });

  app.delete<{ Params: { id: string } }>(
    '/rest/bug/:id',
    { schema: { hide: true }, preHandler: requireAuth },
    async (request, reply) => {
      await requireAdmin(request.user!.id);
      const { allowbugdeletion } = await getSystemParameterValues(['allowbugdeletion']);
      if (!isParamOn(allowbugdeletion)) throw new ForbiddenError('bug deletion is disabled');
      await deleteBug(z.coerce.number().int().positive().parse(request.params.id));
      return reply.code(204).send();
    },
  );

  app.delete<{ Params: { email: string } }>(
    '/rest/user/:email',
    { schema: { hide: true }, preHandler: requireAuth },
    async (request, reply) => {
      await requireAdmin(request.user!.id);
      const { allowuserdeletion } = await getSystemParameterValues(['allowuserdeletion']);
      if (!isParamOn(allowuserdeletion)) throw new ForbiddenError('user deletion is disabled');
      const user = await prisma.user.findUnique({
        where: { email: decodeURIComponent(request.params.email) },
        select: { id: true },
      });
      if (!user) throw new NotFoundError('user not found');
      await deleteUser(user.id);
      return reply.code(204).send();
    },
  );
};

export default coreParamRoutes;
