import type { FastifyPluginAsync } from 'fastify';
import { z } from 'zod';
import { requireAuth } from '../../middleware/auth';
import { HIDDEN } from '../adminGuard';
import { ValidationError } from '../../errors';
import {
  getLastVisit,
  getLastVisits,
  listLastVisits,
  recordLastVisit,
  recordLastVisits,
} from '../../repositories/bugUserLastVisitRepository';

const idParams = z.object({ id: z.coerce.number().int().positive() });
const idsQuery = z.object({
  ids: z
    .string()
    .regex(/^\d+(,\d+)*$/, 'ids must be a comma-separated list of positive integers')
    .optional(),
});
const MAX_IDS = 100;
const bulkBody = z.object({ ids: z.array(z.number().int().positive()).min(1).max(MAX_IDS) });

/** Bugzilla 5.2 BugUserLastVisit parity: per-user, per-bug last-visit timestamps. */
const bugUserLastVisitRoutes: FastifyPluginAsync = async (app) => {
  app.addHook('onRequest', requireAuth);

  app.get('/rest/bug_user_last_visit', HIDDEN, async (request) => {
    const { ids } = idsQuery.parse(request.query);
    if (ids === undefined) return listLastVisits(request.user!);
    const parsed = ids.split(',').map(Number);
    if (parsed.length > MAX_IDS) throw new ValidationError('at most 100 ids per request');
    return getLastVisits(parsed, request.user!);
  });

  app.get<{ Params: { id: string } }>('/rest/bug_user_last_visit/:id', HIDDEN, async (request) => {
    const { id } = idParams.parse({ id: request.params.id });
    return getLastVisit(id, request.user!);
  });

  app.post<{ Params: { id: string } }>('/rest/bug_user_last_visit/:id', HIDDEN, async (request) => {
    const { id } = idParams.parse({ id: request.params.id });
    return recordLastVisit(id, request.user!);
  });

  app.post('/rest/bug_user_last_visit', HIDDEN, async (request) => {
    const { ids } = bulkBody.parse(request.body);
    return recordLastVisits(ids, request.user!);
  });
};

export default bugUserLastVisitRoutes;
