import { activateSchema } from '@typezilla/shared';
import type { FastifyInstance, FastifyReply } from 'fastify';
import { ValidationError } from '../errors';
import { requireAuth } from '../middleware/auth';
import {
  activateUser,
  createApiKey,
  impersonate,
  listUsers,
  revokeApiKey,
  stopImpersonation,
} from '../repositories/authRepository';
import { HIDDEN } from './adminGuard';

export function parseId(value: string): number {
  if (!/^\d+$/.test(value)) throw new ValidationError('id must be a positive integer');
  return Number(value);
}

export function setSidCookie(reply: FastifyReply, session: { id: string; expiresAt: Date }): void {
  reply.setCookie('sid', session.id, {
    httpOnly: true,
    sameSite: 'strict',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    expires: session.expiresAt,
  });
}

export async function authRoutes(app: FastifyInstance) {
  app.post('/auth/register', async (request, reply) => {
    const result = await request.server.authProvider.register(request.body);
    return reply.code(201).send(result);
  });

  app.post('/auth/activate', async (request, reply) => {
    const { token } = activateSchema.parse(request.body);
    await activateUser(token);
    return reply.send({ ok: true });
  });

  app.post('/auth/login', async (request, reply) => {
    const { user, session } = await request.server.authProvider.authenticate(request.body);
    setSidCookie(reply, session);
    return reply.send({ user });
  });

  app.post('/auth/impersonate', { preHandler: requireAuth }, async (request, reply) => {
    const actor = request.user!;
    const { user, session } = await impersonate(actor, request.body, request.cookies.sid);
    setSidCookie(reply, session);
    return reply.send({ user, impersonatedBy: actor.email });
  });

  app.post('/auth/impersonate/stop', { preHandler: requireAuth, ...HIDDEN }, async (request, reply) => {
    const { user, session } = await stopImpersonation(request.cookies.sid ?? '');
    setSidCookie(reply, session);
    return reply.send({ user });
  });

  app.get('/admin/users', { preHandler: requireAuth, ...HIDDEN }, async (request) =>
    listUsers(request.user!.id),
  );

  app.post('/auth/logout', async (request, reply) => {
    const sid = request.cookies.sid;
    if (sid) await request.server.authProvider.logout(sid);
    reply.clearCookie('sid', { path: '/' });
    return reply.code(204).send();
  });

  app.get('/auth/me', { preHandler: requireAuth }, async (request) => request.user);

  app.post('/auth/api-keys', { preHandler: requireAuth }, async (request, reply) => {
    const created = await createApiKey(request.user!.id, request.body);
    return reply.code(201).send(created);
  });

  app.delete<{ Params: { id: string } }>(
    '/auth/api-keys/:id',
    { preHandler: requireAuth },
    async (request, reply) => {
      await revokeApiKey(request.user!.id, parseId(request.params.id));
      return reply.code(204).send();
    },
  );
}
