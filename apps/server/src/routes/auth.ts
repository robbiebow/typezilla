import { activateSchema } from '@typezilla/shared';
import type { FastifyInstance, FastifyReply } from 'fastify';
import {
  applyRegistrationPolicy,
  loginPasswordNeedsChange,
  sessionCookieSettings,
} from '../auth/accountPolicy';
import { ForbiddenError, ValidationError } from '../errors';
import { requireAuth } from '../middleware/auth';
import {
  activateUser,
  confirmEmailChange,
  createApiKey,
  forgotPassword,
  impersonate,
  listApiKeys,
  listUsers,
  requestEmailChange,
  resetPassword,
  revokeApiKey,
  stopImpersonation,
  unlockAccount,
} from '../repositories/authRepository';
import { getSystemParameterValues, isParamOn } from '../repositories/systemParameterRepository';
import { HIDDEN, isAdminUser } from './adminGuard';

export function parseId(value: string): number {
  if (!/^\d+$/.test(value)) throw new ValidationError('id must be a positive integer');
  return Number(value);
}

/** Sets the session cookie: scoped to `cookiepath`, persistent unless `rememberlogin` says otherwise. */
export async function setSidCookie(
  reply: FastifyReply,
  session: { id: string; expiresAt: Date },
  remember?: boolean,
): Promise<void> {
  const { path, domain, persistent } = await sessionCookieSettings(remember);
  reply.setCookie('sid', session.id, {
    httpOnly: true,
    sameSite: 'strict',
    secure: process.env.NODE_ENV === 'production',
    path,
    ...(domain ? { domain } : {}),
    ...(persistent ? { expires: session.expiresAt } : {}),
  });
}

export async function authRoutes(app: FastifyInstance) {
  app.post('/auth/register', async (request, reply) => {
    const { input, passwordChecked } = await applyRegistrationPolicy(request.body);
    const result = await request.server.authProvider.register(input, { passwordChecked });
    return reply.code(201).send(result);
  });

  app.post('/auth/activate', async (request, reply) => {
    const { token } = activateSchema.parse(request.body);
    await activateUser(token);
    return reply.send({ ok: true });
  });

  app.post('/auth/login', async (request, reply) => {
    const { user, session } = await request.server.authProvider.authenticate(request.body);
    const body = request.body as { password?: unknown; remember?: unknown } | null;
    await setSidCookie(
      reply,
      session,
      typeof body?.remember === 'boolean' ? body.remember : undefined,
    );
    const mustChangePassword =
      typeof body?.password === 'string' &&
      (await loginPasswordNeedsChange(user.id, body.password));
    return reply.send({ user, ...(mustChangePassword ? { mustChangePassword } : {}) });
  });

  // Admin-only: clears a login lockout for an account.
  app.post('/auth/unlock', { preHandler: requireAuth, ...HIDDEN }, async (request) => {
    await unlockAccount(request.user!.id, request.body);
    return { ok: true };
  });

  // Account recovery: email change, forgotten and reset password.
  app.post('/auth/email/change', { preHandler: requireAuth }, async (request, reply) => {
    const { allowemailchange } = await getSystemParameterValues(['allowemailchange']);
    if (!isParamOn(allowemailchange)) throw new ForbiddenError('email changes are disabled');
    await requestEmailChange(request.user!, request.body);
    return reply.code(202).send({ ok: true });
  });

  app.post('/auth/email/confirm', async (request) => {
    const { token } = activateSchema.parse(request.body);
    await confirmEmailChange(token);
    return { ok: true };
  });

  app.post('/auth/forgot-password', async (request, reply) => {
    // Identical 202 body whether or not the account exists (no enumeration).
    await forgotPassword(request.body);
    return reply.code(202).send({ ok: true });
  });

  app.post('/auth/reset-password', async (request) => {
    await resetPassword(request.body);
    return { ok: true };
  });

  app.post('/auth/impersonate', { preHandler: requireAuth }, async (request, reply) => {
    const actor = request.user!;
    const { user, session } = await impersonate(actor, request.body, request.cookies.sid);
    await setSidCookie(reply, session);
    return reply.send({ user, impersonatedBy: actor.email });
  });

  app.post(
    '/auth/impersonate/stop',
    { preHandler: requireAuth, ...HIDDEN },
    async (request, reply) => {
      const { user, session } = await stopImpersonation(request.cookies.sid ?? '');
      await setSidCookie(reply, session);
      return reply.send({ user });
    },
  );

  app.get('/admin/users', { preHandler: requireAuth, ...HIDDEN }, async (request) =>
    listUsers(request.user!.id),
  );

  app.post('/auth/logout', async (request, reply) => {
    const sid = request.cookies.sid;
    if (sid) await request.server.authProvider.logout(sid);
    reply.clearCookie('sid', { path: (await sessionCookieSettings(undefined)).path });
    return reply.code(204).send();
  });

  app.get('/auth/me', { preHandler: requireAuth }, async (request) => ({
    ...request.user,
    isAdmin: await isAdminUser(request.user!.id),
  }));

  app.get('/auth/api-keys', { preHandler: requireAuth }, async (request) =>
    listApiKeys(request.user!.id),
  );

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
