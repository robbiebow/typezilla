import { randomBytes } from 'node:crypto';
import { z } from 'zod';
import { prisma } from '../../db';
import { MfaRequiredError, UnauthorizedError, ValidationError } from '../../errors';
import { isMfaRequiredByPolicy, requireMfaChallenge } from '../../repositories/mfaRepository';
import type { AuthUser } from '../../repositories/authRepository';
import { AUTH_PROVIDER_LDAP, logout, resolveSessionUser } from '../../repositories/authRepository';
import { bind, search } from '../ldapClient';

/** LDAP provider configuration (validated by {@link ldapConfigSchema}). */
export interface LdapProviderConfig {
  url: string;
  bindDnTemplate: string;
  emailAttribute?: string;
  groupAttribute?: string;
  roleMap?: Record<string, string>;
}

export const ldapConfigSchema = z.object({
  url: z.string().min(1),
  bindDnTemplate: z
    .string()
    .refine((template) => template.includes('{email}'), 'bind DN template must contain an {email} placeholder'),
  emailAttribute: z.string().min(1).default('mail'),
  groupAttribute: z.string().min(1).default('memberOf'),
  roleMap: z.record(z.string(), z.string()).default({}),
});

/** Same message as local login: failures never reveal whether the account exists. */
const INVALID_CREDENTIALS = 'invalid credentials';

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

const DEFAULT_ROLE = 'USER';
const SESSION_TTL_MS = 7 * 24 * 3_600_000;

/**
 * A directory entry must never claim an account that owns local credentials.
 * Provenance is explicit (`User.authProvider`); rows that predate the column are
 * local when they carry a local bcrypt password hash.
 */
function isLocalAccount(user: { authProvider?: string | null; passwordHash: string }): boolean {
  if (user.authProvider) return user.authProvider !== AUTH_PROVIDER_LDAP;
  return /^\$2[aby]\$\d{2}\$/.test(user.passwordHash);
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
        parsed.error.issues.map((issue) => `${issue.path.join('.') || 'config'}: ${issue.message}`).join('; '),
      );
    }
    this.config = parsed.data;
  }

  async authenticate(input: {
    email: string;
    password: string;
  }): Promise<{ user: AuthUser; session: { id: string; expiresAt: Date } }> {
    const { url, bindDnTemplate, emailAttribute, groupAttribute, roleMap } = this.config;
    const { email, password } = input;
    // Unauthenticated binds (empty password) succeed on many LDAP servers, so
    // reject them up front with the same generic error as any other failure.
    if (!password) throw new UnauthorizedError(INVALID_CREDENTIALS);
    const dn = bindDnTemplate.replaceAll('{email}', escapeDnValue(email));
    let entries: Array<Record<string, unknown>>;
    try {
      await bind(url, dn, password);
      entries = await search(url, dn, [emailAttribute, groupAttribute]);
    } catch {
      throw new UnauthorizedError(INVALID_CREDENTIALS);
    }
    const entry = entries[0] ?? {};
    const accountEmail = attribute(entry, emailAttribute);
    if (!accountEmail) throw new UnauthorizedError(INVALID_CREDENTIALS);

    const groups = attributeList(entry, groupAttribute);
    const role =
      Object.entries(roleMap).find(([group]) => groups.includes(group))?.[1] ?? DEFAULT_ROLE;

    const existing = await prisma.user.findUnique({ where: { email: accountEmail } });
    if (existing && (isLocalAccount(existing) || !existing.isActive)) {
      // Never take over (or re-role) an existing local account, and never
      // resurrect an account an admin has deactivated. Same generic error as
      // any other failure: no account-existence leak.
      throw new UnauthorizedError(INVALID_CREDENTIALS);
    }

    const user = await prisma.user.upsert({
      where: { email: accountEmail },
      create: {
        email: accountEmail,
        role,
        isActive: true,
        // Directory-provisioned accounts carry explicit LDAP provenance.
        authProvider: AUTH_PROVIDER_LDAP,
        // Directory accounts have no local password; store an unusable hash.
        passwordHash: randomBytes(32).toString('hex'),
      },
      update: { role, authProvider: AUTH_PROVIDER_LDAP },
    });

    // Directory logins enforce the same MFA policy as local ones: an enrolled
    // account gets a login challenge, and a member of an MFA-required group
    // that has not enrolled gets an enrollment-required challenge. In neither
    // case may the password step create a session directly.
    if (user.mfaSecret) {
      throw new MfaRequiredError('mfa verification required', { mfaToken: await requireMfaChallenge(user.id) });
    }
    if (await isMfaRequiredByPolicy(user.id)) {
      throw new MfaRequiredError('mfa enrollment required', {
        mfaToken: await requireMfaChallenge(user.id),
        enrollmentRequired: true,
      });
    }

    const session = await prisma.session.create({
      data: {
        id: randomBytes(32).toString('hex'),
        expiresAt: new Date(Date.now() + SESSION_TTL_MS),
        userId: user.id,
      },
    });
    return {
      user: { id: user.id, email: user.email },
      session: { id: session.id, expiresAt: session.expiresAt },
    };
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
