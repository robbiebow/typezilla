import { ValidationError } from '../errors';
import { createApiKey, login, logout } from '../repositories/authRepository';

type LoginInput = Record<string, string | undefined>;

/** Authenticates Bugzilla credentials; the transport decides how to persist the session. */
export async function authenticateCompat(source: LoginInput) {
  const email = source.login ?? source.email;
  const password = source.password;
  if (!email || !password) throw new ValidationError('login and password are required');
  return login({ email, password });
}

export async function createLoginToken(userId: number) {
  const { key } = await createApiKey(userId, { name: 'bugzilla-rest-v1-login' });
  return { id: userId, token: key };
}

export async function logoutCompat(sid: string | undefined) {
  if (sid) await logout(sid);
  return { ok: true };
}
