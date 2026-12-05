import { randomBytes } from 'node:crypto';
import type { FastifyRequest } from 'fastify';
import { z } from 'zod';
import { prisma } from '../db';
import { AUTH_PROVIDER_ENV, type AuthUser } from '../repositories/authRepository';
import { getSystemParameterValues } from '../repositories/systemParameterRepository';

/** `HTTP_X_USER_EMAIL` (CGI env name) -> the `x-user-email` request header; other names are not headers. */
function headerName(envName: string): string | null {
  const match = /^HTTP_([A-Z0-9_]+)$/.exec(envName.trim());
  return match ? match[1]!.toLowerCase().replaceAll('_', '-') : null;
}

function headerValue(request: FastifyRequest, envName: string): string | undefined {
  const name = envName ? headerName(envName) : null;
  const raw = name ? request.headers[name] : undefined;
  const value = Array.isArray(raw) ? raw[0] : raw;
  return value?.trim() ? value.trim() : undefined;
}

const USER_SELECT = {
  id: true,
  email: true,
  realName: true,
  isActive: true,
  disabledText: true,
} as const;

/**
 * Environment (trusted front-end) authentication. Active only when the
 * `user_info_class` parameter is explicitly `Env`; the user is identified by
 * the headers named in `auth_env_id` / `auth_env_email`, and an unknown email
 * is provisioned with the `auth_env_realname` header as its real name.
 * Deploy only behind a proxy that strips these headers from client requests.
 */
export async function resolveEnvUser(request: FastifyRequest): Promise<AuthUser | null> {
  const p = await getSystemParameterValues([
    'user_info_class',
    'auth_env_id',
    'auth_env_email',
    'auth_env_realname',
  ]);
  if (p.user_info_class !== 'Env') return null;

  const id = headerValue(request, p.auth_env_id);
  const email = headerValue(request, p.auth_env_email);
  let user = null;
  if (id !== undefined) {
    if (!/^\d+$/.test(id)) return null;
    user = await prisma.user.findUnique({ where: { id: Number(id) }, select: USER_SELECT });
  } else if (email !== undefined) {
    if (!z.email().safeParse(email).success) return null;
    user = await prisma.user.findUnique({ where: { email }, select: USER_SELECT });
    if (!user) {
      const realName = headerValue(request, p.auth_env_realname)?.slice(0, 191);
      user = await prisma.user.create({
        data: {
          email,
          realName: realName ?? null,
          isActive: true,
          authProvider: AUTH_PROVIDER_ENV,
          passwordHash: randomBytes(32).toString('hex'),
        },
        select: USER_SELECT,
      });
    }
  }
  if (!user || !user.isActive || user.disabledText) return null;
  return { id: user.id, email: user.email, realName: user.realName };
}
