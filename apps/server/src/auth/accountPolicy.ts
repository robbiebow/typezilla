import { prisma } from '../db';
import { ForbiddenError, ValidationError } from '../errors';
import {
  getStoredSystemParameters,
  getSystemParameterValues,
  isParamOn,
} from '../repositories/systemParameterRepository';

/**
 * Parses a Bugzilla regexp parameter. Perl quote-like form `q:...:` (any
 * delimiter) is unwrapped; a plain pattern is used as is. An invalid pattern
 * throws, so callers fail closed.
 */
export function parseRegexpParam(value: string): RegExp {
  const quoted = /^q(.)([\s\S]*)\1$/.exec(value);
  return new RegExp(quoted ? quoted[2]! : value);
}

type Complexity = (password: string) => string | null;

const COMPLEXITY_RULES: Record<string, Complexity> = {
  no_constraints: () => null,
  has_numbers: (pw) => (/\d/.test(pw) ? null : 'password must contain a digit'),
  mixed_letters: (pw) =>
    /[a-z]/.test(pw) && /[A-Z]/.test(pw) ? null : 'password must mix upper and lower case letters',
  letters_numbers: (pw) =>
    /[a-z]/i.test(pw) && /\d/.test(pw) ? null : 'password must mix letters and digits',
  letters_numbers_specialchars: (pw) =>
    /[a-z]/i.test(pw) && /\d/.test(pw) && /[^a-z0-9]/i.test(pw)
      ? null
      : 'password must mix letters, digits and special characters',
};

/** The configured `password_complexity` rule, or null while the parameter is unset (legacy policy applies). */
async function configuredComplexity(): Promise<Complexity | null> {
  const { password_complexity: name } = await getStoredSystemParameters(['password_complexity']);
  return name !== undefined ? (COMPLEXITY_RULES[name] ?? null) : null;
}

const MIN_PASSWORD_LENGTH = 8;

/**
 * Applies the registration parameters (emailsuffix, emailregexp[desc],
 * createemailregexp, password_complexity) to a self-registration body. Returns
 * the body with the normalized email, and whether the password policy was
 * already enforced here (so the caller must not re-apply the legacy one).
 */
export async function applyRegistrationPolicy(
  input: unknown,
): Promise<{ input: unknown; passwordChecked: boolean }> {
  if (typeof input !== 'object' || input === null) return { input, passwordChecked: false };
  const body = { ...(input as Record<string, unknown>) };
  const p = await getSystemParameterValues([
    'emailsuffix',
    'emailregexp',
    'emailregexpdesc',
    'createemailregexp',
  ]);
  if (typeof body.email === 'string') {
    if (p.emailsuffix && !body.email.includes('@')) body.email = `${body.email}${p.emailsuffix}`;
    const email = String(body.email);
    const matches = (pattern: string) => {
      try {
        return parseRegexpParam(pattern).test(email);
      } catch {
        return false;
      }
    };
    if (p.emailregexp && !matches(p.emailregexp)) {
      throw new ValidationError(p.emailregexpdesc || 'email address is not allowed');
    }
    // An empty createemailregexp closes self-registration entirely.
    if (!p.createemailregexp || !matches(p.createemailregexp)) {
      throw new ForbiddenError('self-registration is not permitted for this email address');
    }
  }
  const rule = await configuredComplexity();
  if (rule && typeof body.password === 'string') {
    const password = body.password;
    const message =
      password.length < MIN_PASSWORD_LENGTH
        ? `password must be at least ${MIN_PASSWORD_LENGTH} characters`
        : rule(password);
    if (message) throw new ValidationError(message);
  }
  return { input: body, passwordChecked: rule !== null };
}

/**
 * `password_check_on_login`: true when the just-verified password of a local
 * account no longer meets the configured `password_complexity` rule.
 */
export async function loginPasswordNeedsChange(userId: number, password: string): Promise<boolean> {
  const { password_check_on_login: check } = await getSystemParameterValues([
    'password_check_on_login',
  ]);
  if (!isParamOn(check)) return false;
  const rule = await configuredComplexity();
  if (!rule) return false;
  const row = await prisma.user.findUnique({
    where: { id: userId },
    select: { authProvider: true },
  });
  if (row?.authProvider !== 'local') return false;
  return password.length < MIN_PASSWORD_LENGTH || rule(password) !== null;
}

/** Session cookie settings from `cookiepath`, `cookiedomain` and `rememberlogin`. */
export async function sessionCookieSettings(
  remember: boolean | undefined,
): Promise<{ path: string; domain?: string; persistent: boolean }> {
  const p = await getSystemParameterValues(['cookiepath', 'cookiedomain', 'rememberlogin']);
  const persistent =
    p.rememberlogin === 'off'
      ? false
      : p.rememberlogin === 'defaultoff'
        ? remember === true
        : p.rememberlogin === 'defaulton'
          ? remember !== false
          : true;
  return {
    path: p.cookiepath || '/',
    ...(p.cookiedomain ? { domain: p.cookiedomain } : {}),
    persistent,
  };
}
