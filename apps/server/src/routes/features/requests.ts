import type { FastifyPluginAsync } from 'fastify';
import { z } from 'zod';
import { requireAuth } from '../../middleware/auth';
import { listRequests } from '../../repositories/requestQueueRepository';

/** `request.cgi` status/group values; anything else is a validation error (400). */
const requestQueueQuery = z.object({
  status: z.enum(['?', '+', '-', '+-', 'all']).optional(),
  group: z.enum(['requester', 'requestee', 'category', 'type']).optional(),
  requester: z.string().optional(),
  requestee: z.string().optional(),
  product: z.string().optional(),
  component: z.string().optional(),
  type: z.string().optional(),
  do_union: z.enum(['0', '1']).optional(),
});

/**
 * Flag request queue: GET /rest/request — pending requests by default, filtered
 * like request.cgi and gated by the same per-bug visibility. `do_union=1` ORs the
 * requester/requestee filters. The web `/requests` page renders this response.
 */
const requestRoutes: FastifyPluginAsync = async (app) => {
  app.addHook('onRequest', requireAuth);

  app.get('/rest/request', { schema: { hide: true } }, async (request) => {
    const query = requestQueueQuery.parse(request.query);
    const queue = await listRequests(request.user!, {
      ...query,
      doUnion: query.do_union === '1',
    });
    return {
      data: queue.requests,
      group: queue.group,
      total: queue.requests.length,
      types: queue.types,
    };
  });
};

export default requestRoutes;
