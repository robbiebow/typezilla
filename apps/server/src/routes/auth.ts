import { activateSchema } from '@typezilla/shared';
import type { FastifyInstance } from 'fastify';
import { ValidationError } from '../errors';
import { requireAuth } from '../middleware/auth';
import {
  activateUser,
  createApiKey,
  login,
  logout,
  registerUser,
  revokeApiKey,
} from '../repositories/authRepository';

export function parseId(value: string): number {
  if (!/^\d+$/.test(value)) throw new ValidationError('id must be a positive integer');
  return Number(value);
}

export async function authRoutes(app: FastifyInstance) {
  app.post('/auth/register', async (request, reply) => {
    const result = await registerUser(request.body);
    return reply.code(201).send(result);
  });

  app.post('/auth/activate', async (request, reply) => {
    const { token } = activateSchema.parse(request.body);
    await activateUser(token);
    return reply.send({ ok: true });
  });

  app.post('/auth/login', async (request, reply) => {
    const { user, session } = await login(request.body);
    reply.setCookie('sid', session.id, {
      httpOnly: true,
      sameSite: 'strict',
      secure: process.env.NODE_ENV === 'production',
      path: '/',
      expires: session.expiresAt,
    });
    return reply.send({ user });
  });

  app.post('/auth/logout', async (request, reply) => {
    const sid = request.cookies.sid;
    if (sid) await logout(sid);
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
