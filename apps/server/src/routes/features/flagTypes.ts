import type { FastifyPluginAsync } from 'fastify';
import { z } from 'zod';
import { requireAuth } from '../../middleware/auth';
import {
  addFlagExclusion,
  addFlagInclusion,
  removeFlagExclusion,
  removeFlagInclusion,
  updateFlagType,
} from '../../repositories/flagRepository';
import { HIDDEN, requireAdmin } from '../adminGuard';

const idParams = z.object({ id: z.coerce.number().int().positive() });
const targetBody = z.object({ target: z.string().min(1).max(255) });
const targetQuery = targetBody;
const patchBody = z
  .object({
    sortkey: z.number().int(),
    ccList: z.string().max(255),
    grantGroupId: z.number().int().positive().nullable(),
    requestGroupId: z.number().int().positive().nullable(),
    isRequesteeEnabled: z.boolean(),
    isRequestable: z.boolean(),
  })
  .partial()
  .strict();

/** M2 task 37: admin-only flag-type configuration (sort key, groups, CC list, inclusions/exclusions). */
const flagTypeFeatureRoutes: FastifyPluginAsync = async (app) => {
  app.addHook('onRequest', requireAuth);

  app.patch('/rest/flag-type/:id', HIDDEN, async (request) => {
    await requireAdmin(request.user!.id);
    const { id } = idParams.parse(request.params);
    return updateFlagType(id, patchBody.parse(request.body ?? {}));
  });

  const lists = [
    ['inclusions', addFlagInclusion, removeFlagInclusion],
    ['exclusions', addFlagExclusion, removeFlagExclusion],
  ] as const;
  for (const [name, add, remove] of lists) {
    app.post(`/rest/flag-type/:id/${name}`, HIDDEN, async (request, reply) => {
      await requireAdmin(request.user!.id);
      const { id } = idParams.parse(request.params);
      const { target } = targetBody.parse(request.body ?? {});
      return reply.code(201).send(await add(id, target));
    });
    app.delete(`/rest/flag-type/:id/${name}`, HIDDEN, async (request, reply) => {
      await requireAdmin(request.user!.id);
      const { id } = idParams.parse(request.params);
      const { target } = targetQuery.parse(request.query);
      await remove(id, target);
      return reply.code(204).send();
    });
  }
};

export default flagTypeFeatureRoutes;
