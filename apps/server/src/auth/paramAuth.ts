import { MfaRequiredError, UnauthorizedError } from '../errors';
import type { AuthUser } from '../repositories/authRepository';
import { getStoredSystemParameters, isParamOn } from '../repositories/systemParameterRepository';
import { ldapEnvConfig, type AuthProvider } from './index';
import { LdapAuthProvider, type LdapOverrides } from './providers/ldap';
import { localAuthProvider } from './providers/local';
import { authenticateRadius } from './providers/radius';

type Session = { user: AuthUser; session: { id: string; expiresAt: Date } };

const LDAP_PARAMS = [
  'LDAPserver',
  'LDAPstarttls',
  'LDAPbinddn',
  'LDAPBaseDN',
  'LDAPuidattribute',
  'LDAPmailattribute',
  'LDAPfilter',
] as const;
const RADIUS_PARAMS = ['RADIUS_server', 'RADIUS_secret', 'RADIUS_NAS_IP', 'RADIUS_email_suffix'] as const;

/** LDAP settings from system parameters; unset parameters fall back to the env-derived config. */
async function ldapOverrides(): Promise<LdapOverrides> {
  const p = await getStoredSystemParameters(LDAP_PARAMS);
  return {
    url: p.LDAPserver,
    startTls: isParamOn(p.LDAPstarttls),
    bindDn: p.LDAPbinddn,
    // Service-account password is an operator secret, never a stored parameter.
    bindPassword: process.env.LDAP_BIND_PASSWORD,
    baseDn: p.LDAPBaseDN,
    uidAttribute: p.LDAPuidattribute,
    mailAttribute: p.LDAPmailattribute,
    filter: p.LDAPfilter,
  };
}

/**
 * Wraps the boot-selected provider with the `user_verify_class` parameter: an
 * ordered, comma-separated list of verify classes (DB, LDAP, RADIUS) tried in
 * turn. A class that does not verify the password hands over to the next; a
 * class absent from the list is never consulted (no implicit DB fallback).
 * With the parameter unset the boot provider handles the login, with the LDAP
 * parameters applied when it is the LDAP provider.
 */
export function withVerifyClasses(base: AuthProvider): AuthProvider {
  const runClass = async (verifyClass: string, input: unknown): Promise<Session> => {
    switch (verifyClass) {
      case 'DB':
        return localAuthProvider.authenticate(input) as Promise<Session>;
      case 'LDAP': {
        const provider = base instanceof LdapAuthProvider ? base : new LdapAuthProvider(ldapEnvConfig());
        return provider.authenticate(input as { email: string; password: string }, await ldapOverrides());
      }
      case 'RADIUS': {
        const p = await getStoredSystemParameters(RADIUS_PARAMS);
        return authenticateRadius(input, {
          server: p.RADIUS_server,
          secret: p.RADIUS_secret,
          nasIp: p.RADIUS_NAS_IP,
          emailSuffix: p.RADIUS_email_suffix,
        });
      }
      default:
        throw new UnauthorizedError('invalid credentials');
    }
  };

  return {
    register: (input, options) => base.register(input, options),
    logout: (sessionId) => base.logout(sessionId),
    resolveSessionUser: (sessionId) => base.resolveSessionUser(sessionId),
    async authenticate(input) {
      const { user_verify_class: configured } = await getStoredSystemParameters(['user_verify_class']);
      if (configured === undefined) {
        return base instanceof LdapAuthProvider
          ? base.authenticate(input as { email: string; password: string }, await ldapOverrides())
          : base.authenticate(input);
      }
      const classes = configured.split(',').map((name) => name.trim()).filter(Boolean);
      for (const verifyClass of classes) {
        try {
          return await runClass(verifyClass, input);
        } catch (err) {
          if (err instanceof MfaRequiredError) throw err;
          // Anything else (bad credentials, unreachable or misconfigured class) falls through to the next class.
        }
      }
      throw new UnauthorizedError('invalid credentials');
    },
  };
}
