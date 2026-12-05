import type { FastifyPluginAsync } from 'fastify';
import { z } from 'zod';
import { requireAuth } from '../../middleware/auth';
import { getSetting, listSettings, setSettingDefault } from '../../repositories/settingRepository';
import { deleteUser, searchUsers, updateUser } from '../../repositories/userAdminRepository';
import {
  adminDeleteWhine,
  adminUpdateWhine,
  listAllWhines,
} from '../../repositories/whineRepository';
import { parseId } from '../auth';
import { HIDDEN, requireAdmin } from '../adminGuard';

const patchUserBody = z.object({
  email: z.email().optional(),
  isActive: z.boolean().optional(),
  realname: z.string().max(191).optional(),
});
const putSettingBody = z.object({ defaultValue: z.string().min(1).max(255) });
const patchWhineBody = z.object({
  isActive: z.boolean().optional(),
  hourUtc: z.number().int().min(0).max(23).optional(),
});

/** M2 task 36: editusers, editsettings and editwhines admin REST surface. */
const usersAdminRoutes: FastifyPluginAsync = async (app) => {
  app.addHook('onRequest', requireAuth);
  app.addHook('preHandler', async (request) => requireAdmin(request.user!.id));

  app.get('/rest/user-admin', HIDDEN, async (request) => {
    const { search } = z.object({ search: z.string().optional() }).parse(request.query);
    const data = await searchUsers(search);
    return { data, total: data.length };
  });
  app.patch<{ Params: { id: string } }>('/rest/user-admin/:id', HIDDEN, async (request) =>
    updateUser(parseId(request.params.id), patchUserBody.parse(request.body)),
  );
  app.delete<{ Params: { id: string } }>('/rest/user-admin/:id', HIDDEN, async (request, reply) => {
    await deleteUser(parseId(request.params.id));
    return reply.code(204).send();
  });

  app.get('/rest/setting', HIDDEN, async () => {
    const data = await listSettings();
    return { data, total: data.length };
  });
  app.get<{ Params: { name: string } }>('/rest/setting/:name', HIDDEN, async (request) => ({
    data: await getSetting(request.params.name),
  }));
  app.put<{ Params: { name: string } }>('/rest/setting/:name', HIDDEN, async (request) => ({
    data: await setSettingDefault(
      request.params.name,
      putSettingBody.parse(request.body).defaultValue,
    ),
  }));

  app.get('/rest/whine-admin', HIDDEN, async () => {
    const data = await listAllWhines();
    return { data, total: data.length };
  });
  app.patch<{ Params: { id: string } }>('/rest/whine-admin/:id', HIDDEN, async (request) =>
    adminUpdateWhine(parseId(request.params.id), patchWhineBody.parse(request.body)),
  );
  app.delete<{ Params: { id: string } }>(
    '/rest/whine-admin/:id',
    HIDDEN,
    async (request, reply) => {
      await adminDeleteWhine(parseId(request.params.id));
      return reply.code(204).send();
    },
  );
};

export default usersAdminRoutes;
