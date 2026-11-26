import type { FastifyPluginAsync } from 'fastify';
import { z } from 'zod';
import { requireAuth } from '../../middleware/auth';
import {
  getBuglistPreferences,
  updateBuglistPreferences,
  type BuglistSortKey,
} from '../../repositories/buglistPreferencesRepository';

const sortKeySchema = z.object({ column: z.string(), direction: z.enum(['asc', 'desc']) });

const preferencesResponse = z.object({
  availableColumns: z.array(z.string()),
  defaultColumns: z.array(z.string()),
  selectedColumns: z.array(z.string()),
  sort: z.array(sortKeySchema),
});

/** Partial update: only the provided aspects change; the response is the complete preference. */
const putBodySchema = z.object({
  selectedColumns: z.array(z.string()).optional(),
  sort: z.array(sortKeySchema).optional(),
});

/**
 * Per-user bug-list preferences (M4 column chooser): GET returns the available
 * and default columns plus the user's selected columns and ordered multi-column
 * sort; PUT partially updates and returns the complete preference.
 */
const buglistPreferencesRoutes: FastifyPluginAsync = async (app) => {
  app.addHook('onRequest', requireAuth);

  app.get(
    '/rest/user/buglist-preferences',
    { schema: { hide: true, response: { 200: preferencesResponse } } },
    async (request) => getBuglistPreferences(request.user!.id),
  );

  app.put(
    '/rest/user/buglist-preferences',
    { schema: { hide: true, body: putBodySchema, response: { 200: preferencesResponse } } },
    async (request) => {
      const { selectedColumns, sort } = request.body as {
        selectedColumns?: string[];
        sort?: BuglistSortKey[];
      };
      return updateBuglistPreferences(request.user!.id, { selectedColumns, sort });
    },
  );
};

export default buglistPreferencesRoutes;
