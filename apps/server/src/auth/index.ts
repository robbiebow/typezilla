import { ValidationError } from '../errors';
import type { AuthUser } from '../repositories/authRepository';
import { LdapAuthProvider } from './providers/ldap';
import { localAuthProvider } from './providers/local';

export interface AuthProvider {
  register(input: unknown): Promise<{ userId: number; activationToken: string }>;
  authenticate(input: unknown): Promise<{
    user: AuthUser;
    session: { id: string; expiresAt: Date };
  }>;
  logout(sessionId: string): Promise<void>;
  resolveSessionUser(sessionId: string): Promise<AuthUser | null>;
}

declare module 'fastify' {
  interface FastifyInstance {
    /** Auth provider selected once at app boot via {@link getAuthProvider}. */
    authProvider: AuthProvider;
  }
}

/** Parses the JSON group-DN-to-role mapping from `LDAP_ROLE_MAP`. */
function parseRoleMap(raw: string | undefined): Record<string, string> | undefined {
  if (raw === undefined || raw === '') return undefined;
  try {
    return JSON.parse(raw) as Record<string, string>;
  } catch {
    throw new ValidationError('LDAP_ROLE_MAP must be a JSON object mapping group DNs to roles');
  }
}

/**
 * Resolves the configured auth provider from AUTH_PROVIDER (default: local).
 * Unknown names fail config validation with a ValidationError.
 */
export function getAuthProvider(): AuthProvider {
  const name = process.env.AUTH_PROVIDER ?? 'local';
  switch (name) {
    case 'local':
      return localAuthProvider;
    case 'ldap':
      // Invalid LDAP_* configuration fails here with a ValidationError at boot.
      return new LdapAuthProvider({
        url: process.env.LDAP_URL,
        bindDnTemplate: process.env.LDAP_BIND_DN_TEMPLATE,
        emailAttribute: process.env.LDAP_EMAIL_ATTRIBUTE || undefined,
        groupAttribute: process.env.LDAP_GROUP_ATTRIBUTE || undefined,
        roleMap: parseRoleMap(process.env.LDAP_ROLE_MAP),
      });
    default:
      throw new ValidationError(`unknown auth provider: ${name}`);
  }
}
