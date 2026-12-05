import type { FastifyReply, FastifyRequest } from 'fastify';
import { resolveEnvUser } from '../auth/envAuth';
import { UnauthorizedError } from '../errors';
import { resolveApiKeyUser, type AuthUser } from '../repositories/authRepository';
import { runWithActor } from './actorContext';

declare module 'fastify' {
  interface FastifyRequest {
    user?: AuthUser;
  }
}

/**
 * Resolves the caller from, in order: `Authorization: ApiKey <key>`, the
 * `X-Bugzilla-API-Key` header, the `Bugzilla_api_key`/`Bugzilla_token` query params
 * (Bugzilla REST v1 compat), or the `sid` session cookie. Session cookies resolve
 * through the auth provider selected at boot (`getAuthProvider` in src/auth).
 */
export async function resolveUser(request: FastifyRequest): Promise<AuthUser | null> {
  const header = request.headers.authorization;
  if (header !== undefined) {
    const match = /^ApiKey (\S+)$/.exec(header);
    return match?.[1] ? resolveApiKeyUser(match[1]) : null;
  }
  const query = request.query as Record<string, unknown> | undefined;
  const bugzillaKey =
    request.headers['x-bugzilla-api-key'] ?? query?.Bugzilla_api_key ?? query?.Bugzilla_token;
  if (typeof bugzillaKey === 'string' && bugzillaKey.length > 0)
    return resolveApiKeyUser(bugzillaKey);
  const sid = request.cookies?.sid;
  const sessionUser = sid ? await request.server.authProvider.resolveSessionUser(sid) : null;
  // Env auth is a no-op unless user_info_class is explicitly set to Env.
  return sessionUser ?? (await resolveEnvUser(request));
}

/**
 * preHandler/onRequest hook: resolves the user from an `ApiKey` header or the `sid`
 * cookie, else fails with 401. The rest of the request lifecycle runs inside the
 * actor context (so mutations can be stamped with the acting admin when the
 * session is an impersonation).
 */
export function requireAuth(
  request: FastifyRequest,
  _reply: FastifyReply,
  done?: (err?: Error) => void,
): Promise<void> | void {
  const authenticate = async (): Promise<AuthUser> => {
    const user = request.user ?? (await resolveUser(request));
    if (!user) throw new UnauthorizedError('authentication required');
    request.user = user;
    return user;
  };
  if (done) {
    // Callback style (Fastify hooks): call `done` inside the actor context so the
    // handler inherits it through async propagation.
    authenticate().then(
      (user) => runWithActor({ impersonatedBy: user.impersonatedBy }, done),
      done,
    );
    return;
  }
  return authenticate().then(() => undefined);
}
