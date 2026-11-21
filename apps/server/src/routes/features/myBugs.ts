import type { FastifyPluginAsync } from 'fastify';
import { requireAuth } from '../../middleware/auth';
import { getSystemParameterValue } from '../../repositories/systemParameterRepository';
import { HIDDEN } from '../adminGuard';

/** Query panel: redirects to the `mybugstemplate` search with `%userid%` replaced by the caller. */
const myBugsRoutes: FastifyPluginAsync = async (app) => {
  app.addHook('onRequest', requireAuth);

  app.get('/rest/mybugs', HIDDEN, async (request, reply) => {
    const template = await getSystemParameterValue('mybugstemplate');
    return reply.redirect(template.replaceAll('%userid%', request.user!.email), 302);
  });
};

export default myBugsRoutes;
