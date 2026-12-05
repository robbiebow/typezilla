import { z } from 'zod';
import { UnauthorizedError, ValidationError } from '../../errors';
import type { AuthUser } from '../../repositories/authRepository';
import { AUTH_PROVIDER_LDAP, logout, resolveSessionUser } from '../../repositories/authRepository';
import { INVALID_CREDENTIALS, signInDirectoryAccount } from '../directoryAccount';
import { bind, search, unbind } from '../ldapClient';
import { filterAttributes, matchesFilter, parseLdapFilter } from '../ldapFilter';

/** LDAP provider configuration (validated by {@link ldapConfigSchema}). */
export interface LdapProviderConfig {
  url: string;
  bindDnTemplate: string;
  emailAttribute?: string;
  groupAttribute?: string;
  roleMap?: Record<string, string>;
}

/** Per-login settings from the LDAP system parameters; each overrides the env-derived config. */
export interface LdapOverrides {
  url?: string;
  startTls?: boolean;
  bindDn?: string;
  bindPassword?: string;
  baseDn?: string;
  uidAttribute?: string;
  mailAttribute?: string;
  filter?: string;
}

export const ldapConfigSchema = z.object({
  url: z.string().min(1),
  bindDnTemplate: z
    .string()
    .refine(
      (template) => template.includes('{email}'),
      'bind DN template must contain an {email} placeholder',
    ),
  emailAttribute: z.string().min(1).default('mail'),
  groupAttribute: z.string().min(1).default('memberOf'),
  roleMap: z.record(z.string(), z.string()).default({}),
});

/** Characters RFC 4514 requires escaped inside an attribute value. */
const DN_SPECIALS = new Set([',', '+', '"', '\\', '<', '>', ';']);

/**
 * RFC 4514 string encoding of one attribute value, applied to the submitted
 * email before it is substituted into the bind DN template. Without this, DN
 * metacharacters in the email (e.g. a comma) inject extra RDNs into the bind DN.
 */
function escapeDnValue(value: string): string {
  const leadingSpaces = value.length - value.replace(/^ +/, '').length;
  const trailingFrom = value.replace(/ +$/, '').length;
  let escaped = '';
  for (let i = 0; i < value.length; i += 1) {
    const ch = value[i]!;
    const code = ch.charCodeAt(0);
    if (code < 0x20 || code === 0x7f) {
      escaped += `\\${code.toString(16).toUpperCase().padStart(2, '0')}`;
    } else if (ch === ' ' && (i < leadingSpaces || i >= trailingFrom)) {
      escaped += '\\ ';
    } else if (ch === '#' && i <= leadingSpaces) {
      escaped += '\\#';
    } else if (DN_SPECIALS.has(ch)) {
      escaped += `\\${ch}`;
    } else {
      escaped += ch;
    }
  }
  return escaped;
}

/** One attribute value from an LDAP entry: entries carry single values as strings. */
function attribute(entry: Record<string, unknown>, name: string): string | undefined {
  const raw = entry[name];
  const value = Array.isArray(raw) ? raw[0] : raw;
  return typeof value === 'string' && value !== '' ? value : undefined;
}

/** All values of an attribute (group lists such as `memberOf`). */
function attributeList(entry: Record<string, unknown>, name: string): string[] {
  const raw = entry[name];
  const values = Array.isArray(raw) ? raw : raw === undefined || raw === null ? [] : [raw];
  return values.filter((value): value is string => typeof value === 'string');
}

/**
 * LDAP auth provider: verifies credentials by binding with a DN template, reads
 * the account email and group memberships from the directory, maps the first
 * matching role-map group to a role, and upserts the account and a session.
 */
export class LdapAuthProvider {
  private readonly config: z.infer<typeof ldapConfigSchema>;

  /** Takes a raw config object; invalid configs fail with ValidationError. */
  constructor(config: unknown) {
    const parsed = ldapConfigSchema.safeParse(config);
    if (!parsed.success) {
      throw new ValidationError(
        parsed.error.issues
          .map((issue) => `${issue.path.join('.') || 'config'}: ${issue.message}`)
          .join('; '),
      );
    }
    this.config = parsed.data;
  }

  async authenticate(
    input: { email: string; password: string },
    overrides: LdapOverrides = {},
  ): Promise<{ user: AuthUser; session: { id: string; expiresAt: Date } }> {
    const { emailAttribute: defaultEmailAttribute, groupAttribute, roleMap } = this.config;
    const url = overrides.url ?? this.config.url;
    const emailAttribute = overrides.mailAttribute ?? defaultEmailAttribute;
    const { email, password } = input;
    // Unauthenticated binds (empty password) succeed on many LDAP servers, so
    // reject them up front with the same generic error as any other failure.
    if (!password) throw new UnauthorizedError(INVALID_CREDENTIALS);
    const dn = this.userDn(email, overrides);
    let entries: Array<Record<string, unknown>>;
    try {
      const filter = overrides.filter ? parseLdapFilter(overrides.filter) : undefined;
      const bindOptions = overrides.startTls ? { startTls: true } : undefined;
      if (overrides.bindDn) {
        // Service account first; its connection is released, the user bind below is what verifies the password.
        await bind(
          url,
          overrides.bindDn,
          overrides.bindPassword ?? '',
          ...(bindOptions ? [bindOptions] : []),
        );
        unbind(url, overrides.bindDn);
      }
      await bind(url, dn, password, ...(bindOptions ? [bindOptions] : []));
      const attributes = [
        emailAttribute,
        groupAttribute,
        ...(filter ? filterAttributes(filter) : []),
      ];
      entries = await search(url, dn, [...new Set(attributes)]);
      if (filter && !entries.every((entry) => matchesFilter(filter, entry)))
        throw new Error('filtered');
    } catch {
      throw new UnauthorizedError(INVALID_CREDENTIALS);
    }
    const entry = entries[0] ?? {};
    const accountEmail = attribute(entry, emailAttribute);
    if (!accountEmail) throw new UnauthorizedError(INVALID_CREDENTIALS);

    const groups = attributeList(entry, groupAttribute);
    const role = Object.entries(roleMap).find(([group]) => groups.includes(group))?.[1] ?? 'USER';
    return signInDirectoryAccount({ email: accountEmail, provider: AUTH_PROVIDER_LDAP, role });
  }

  /**
   * The user's bind DN: `{uid}={email},{baseDn}` when a base DN parameter is
   * set, else the configured template (its leading RDN attribute replaced by
   * the uid-attribute parameter). The email is DN-escaped either way.
   */
  private userDn(email: string, overrides: LdapOverrides): string {
    const escaped = escapeDnValue(email);
    if (overrides.baseDn)
      return `${overrides.uidAttribute ?? 'uid'}=${escaped},${overrides.baseDn}`;
    const template = overrides.uidAttribute
      ? this.config.bindDnTemplate.replace(/^[^=,]+=/, `${overrides.uidAttribute}=`)
      : this.config.bindDnTemplate;
    return template.replaceAll('{email}', escaped);
  }

  /** Directory accounts are provisioned by login, not self-registration. */
  async register(): Promise<never> {
    throw new ValidationError('self-registration is not supported by the LDAP provider');
  }

  logout(sessionId: string): Promise<void> {
    return logout(sessionId);
  }

  resolveSessionUser(sessionId: string): Promise<AuthUser | null> {
    return resolveSessionUser(sessionId);
  }
}
