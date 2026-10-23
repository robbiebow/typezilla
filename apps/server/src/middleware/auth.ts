import type { FastifyReply, FastifyRequest } from 'fastify';
import { UnauthorizedError } from '../errors';
import { resolveApiKeyUser, resolveSessionUser, type AuthUser } from '../repositories/authRepository';

declare module 'fastify' {
  interface FastifyRequest {
    user?: AuthUser;
  }
}

export async function resolveUser(request: FastifyRequest): Promise<AuthUser | null> {
  const header = request.headers.authorization;
  if (header !== undefined) {
    const match = /^ApiKey (\S+)$/.exec(header);
    return match?.[1] ? resolveApiKeyUser(match[1]) : null;
  }
  const sid = request.cookies?.sid;
  return sid ? resolveSessionUser(sid) : null;
}

/** preHandler: resolves the user from an `ApiKey` header or the `sid` cookie, else throws 401. */
export async function requireAuth(request: FastifyRequest, _reply: FastifyReply): Promise<void> {
  const user = request.user ?? (await resolveUser(request));
  if (!user) throw new UnauthorizedError('authentication required');
  request.user = user;
}
