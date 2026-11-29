import type { AuthProvider } from '../auth';
import { ValidationError } from '../errors';
import { createApiKey, login, logout } from '../repositories/authRepository';

type LoginInput = Record<string, string | undefined>;

/**
 * Authenticates Bugzilla credentials; the transport decides how to persist the session.
 *
 * Callers that have the Fastify app pass its boot-selected provider so the API
 * transports honor the same `user_verify_class` chain (DB/LDAP/RADIUS) as the web
 * login. The provider-less form is the local DB login used by direct callers
 * and older tests.
 */
export async function authenticateCompat(source: LoginInput, provider?: AuthProvider) {
  const email = source.login ?? source.email;
  const password = source.password;
  if (!email || !password) throw new ValidationError('login and password are required');
  return provider ? provider.authenticate({ email, password }) : login({ email, password });
}

export async function createLoginToken(userId: number) {
  const { key } = await createApiKey(userId, { name: 'bugzilla-rest-v1-login' });
  return { id: userId, token: key };
}

export async function logoutCompat(sid: string | undefined) {
  if (sid) await logout(sid);
  return { ok: true };
}
