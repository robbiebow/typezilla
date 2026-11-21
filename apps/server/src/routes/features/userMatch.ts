import type { FastifyPluginAsync } from 'fastify';
import { z } from 'zod';
import { requireAuth } from '../../middleware/auth';
import { listUsersForPicker, matchUsers } from '../../repositories/userMatchRepository';
import { HIDDEN } from '../adminGuard';

const matchQuery = z.object({ prefix: z.string().default('') });

/** UserMatch panel: user picker list and autocomplete matching. */
const userMatchRoutes: FastifyPluginAsync = async (app) => {
  app.addHook('onRequest', requireAuth);

  app.get('/rest/user', HIDDEN, async (request) => ({
    data: await listUsersForPicker(request.user!.id),
  }));

  app.get('/rest/user/match', HIDDEN, async (request) => ({
    data: await matchUsers(matchQuery.parse(request.query).prefix),
  }));
};

export default userMatchRoutes;
