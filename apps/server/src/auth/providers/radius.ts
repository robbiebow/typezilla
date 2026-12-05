import { z } from 'zod';
import { UnauthorizedError, ValidationError } from '../../errors';
import { AUTH_PROVIDER_RADIUS } from '../../repositories/authRepository';
import { INVALID_CREDENTIALS, signInDirectoryAccount } from '../directoryAccount';
import { radiusAuthenticate } from '../radiusClient';

/**
 * RADIUS system-parameter settings (RADIUS_server, _secret, _NAS_IP,
 * _email_suffix). `secret` must be explicit: the 5.2 default is an empty
 * string (responses unauthenticated); omitting it is a configuration error.
 */
export interface RadiusConfig {
  server?: string;
  secret?: string;
  nasIp?: string;
  emailSuffix?: string;
}

const loginInput = z.object({ email: z.string().min(1), password: z.string().min(1) });
const NAS_IP_RE = /^(25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)(\.(25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)){3}$/;

/**
 * RADIUS verify class: the submitted login (a bare user name, or a full email)
 * is verified by an Access-Request; the account email is the login itself, or
 * the user name plus RADIUS_email_suffix when it is bare. Configuration
 * errors (no shared secret, invalid NAS IP) are ValidationErrors before any
 * network access; verification failure is the same generic 401.
 */
export async function authenticateRadius(
  input: unknown,
  config: RadiusConfig,
): Promise<{ user: { id: number; email: string }; session: { id: string; expiresAt: Date } }> {
  const parsed = loginInput.safeParse(input);
  if (!parsed.success || !config.server) throw new UnauthorizedError(INVALID_CREDENTIALS);
  if (config.secret === undefined)
    throw new ValidationError('RADIUS verification requires a shared secret (RADIUS_secret)');
  const nasIp = config.nasIp?.trim();
  if (nasIp && !NAS_IP_RE.test(nasIp)) {
    throw new ValidationError(`invalid RADIUS_NAS_IP: ${config.nasIp}`);
  }
  const { email: login, password } = parsed.data;
  const email = login.includes('@') ? login : `${login}${config.emailSuffix ?? ''}`;
  if (!z.email().safeParse(email).success) throw new UnauthorizedError(INVALID_CREDENTIALS);
  let accepted = false;
  try {
    accepted = await radiusAuthenticate(
      { server: config.server, secret: config.secret ?? '', nasIp: config.nasIp },
      login,
      password,
    );
  } catch {
    accepted = false;
  }
  if (!accepted) throw new UnauthorizedError(INVALID_CREDENTIALS);
  return signInDirectoryAccount({ email, provider: AUTH_PROVIDER_RADIUS });
}
