import type { FastifyPluginAsync } from 'fastify';
import { z } from 'zod';
import { requireAuth } from '../../middleware/auth';
import { runSanityChecks } from '../../sanity/checker';
import { runSanityRepair } from '../../sanity/repairs';
import { HIDDEN, requireAdmin } from '../adminGuard';

const repairBody = z.object({ action: z.string().min(1) });

/** Admin-only sanity check report and repair endpoints (Bugzilla sanitycheck.cgi parity). */
const sanityCheckRoutes: FastifyPluginAsync = async (app) => {
  app.addHook('onRequest', requireAuth);

  app.get('/rest/sanity-check', HIDDEN, async (request) => {
    await requireAdmin(request.user!.id);
    const data = await runSanityChecks();
    return { data, total: data.length };
  });

  app.post('/rest/sanity-check/repair', HIDDEN, async (request) => {
    await requireAdmin(request.user!.id);
    const { action } = repairBody.parse(request.body ?? {});
    return { action, repaired: await runSanityRepair(action) };
  });
};

export default sanityCheckRoutes;
