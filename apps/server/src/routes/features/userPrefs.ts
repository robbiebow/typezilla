import type { FastifyPluginAsync } from 'fastify';
import { z } from 'zod';
import { requireAuth } from '../../middleware/auth';
import {
  getMatrixPreference,
  saveMatrixPreference,
} from '../../repositories/emailPreferenceRepository';
import {
  assertKnownSetting,
  getUserPreference,
  listUserPreferences,
  resetUserPreference,
  saveUserPreferences,
  setUserPreference,
} from '../../repositories/userPreferenceRepository';
import {
  listPersonalBugs,
  listPersonalRequests,
  listPersonalVotes,
} from '../../repositories/userListRepository';
import { HIDDEN } from '../adminGuard';

const paginationQuery = z.object({
  limit: z.coerce.number().int().min(1).max(200).default(50),
  offset: z.coerce.number().int().min(0).default(0),
});

const bugsQuery = paginationQuery.extend({
  role: z.enum(['reporter', 'assignee', 'qa', 'cc']).default('reporter'),
});

const requestsQuery = paginationQuery.extend({
  role: z.enum(['requester', 'requestee']).default('requester'),
});

const putValueBody = z.object({ value: z.string().min(1).max(255) });
const bulkValuesBody = z.object({ values: z.record(z.string(), z.string().min(1).max(255)) });
const matrixCellsBody = z.object({ cells: z.record(z.string(), z.boolean()) });

/** Personal bug/vote/request lists and the 5.2 user-settings surface. */
const userPrefsRoutes: FastifyPluginAsync = async (app) => {
  app.addHook('onRequest', requireAuth);

  app.get('/rest/user/bugs', HIDDEN, async (request) => {
    const { role, limit, offset } = bugsQuery.parse(request.query);
    const page = await listPersonalBugs(request.user!, role, limit, offset);
    return page;
  });

  app.get('/rest/user/votes', HIDDEN, async (request) => {
    const { limit, offset } = paginationQuery.parse(request.query);
    return listPersonalVotes(request.user!, limit, offset);
  });

  app.get('/rest/user/requests', HIDDEN, async (request) => {
    const { role, limit, offset } = requestsQuery.parse(request.query);
    return listPersonalRequests(request.user!, role, limit, offset);
  });

  app.post('/rest/setting/preferences', HIDDEN, async (request) => {
    const { values } = bulkValuesBody.parse(request.body);
    const rows = await saveUserPreferences(request.user!.id, values);
    return { data: rows, total: rows.length };
  });

  app.get('/rest/setting/preferences', HIDDEN, async (request) => {
    const data = await listUserPreferences(request.user!.id);
    return { data, total: data.length };
  });

  app.get<{ Params: { name: string } }>('/rest/setting/:name/value', HIDDEN, async (request) => ({
    data: await getUserPreference(request.user!.id, request.params.name),
  }));

  app.put<{ Params: { name: string } }>('/rest/setting/:name/value', HIDDEN, async (request) => {
    // Unknown names 404 before the body is parsed (unknown/illegal write distinction).
    assertKnownSetting(request.params.name);
    const { value } = putValueBody.parse(request.body);
    return { data: await setUserPreference(request.user!.id, request.params.name, value) };
  });

  app.delete<{ Params: { name: string } }>(
    '/rest/setting/:name/value',
    HIDDEN,
    async (request) => ({
      data: await resetUserPreference(request.user!.id, request.params.name),
    }),
  );

  app.get('/rest/user/email-matrix', HIDDEN, async (request) => ({
    data: await getMatrixPreference(request.user!.id),
  }));

  app.put('/rest/user/email-matrix', HIDDEN, async (request) => ({
    data: await saveMatrixPreference(request.user!.id, matrixCellsBody.parse(request.body).cells),
  }));
};

export default userPrefsRoutes;
