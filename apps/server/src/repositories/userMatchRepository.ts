import { prisma } from '../db';
import { ForbiddenError, ValidationError } from '../errors';
import { requireAdmin } from '../routes/adminGuard';
import { paramFlag, paramInt } from './paramEffects';

export type UserMatch = { id: number; email: string };

/** Users whose email starts with `prefix`, capped by `maxusermatches` (0/blank: unlimited). */
async function findMatches(prefix: string): Promise<UserMatch[]> {
  const cap = await paramInt('maxusermatches');
  return prisma.user.findMany({
    where: { email: { startsWith: prefix } },
    select: { id: true, email: true },
    orderBy: { email: 'asc' },
    ...(cap ? { take: cap } : {}),
  });
}

/** Autocomplete matches; refused unless `ajax_user_autocompletion` is on. */
export async function matchUsers(prefix: string): Promise<UserMatch[]> {
  if (!(await paramFlag('ajax_user_autocompletion')))
    throw new ForbiddenError('user autocompletion is disabled');
  return findMatches(prefix);
}

/** The user list for pickers: shown to regular users only when `usemenuforusers` is on. */
export async function listUsersForPicker(actorId: number): Promise<UserMatch[]> {
  if (!(await paramFlag('usemenuforusers'))) await requireAdmin(actorId);
  return findMatches('');
}

/**
 * Resolves a typed user reference to an email. Full addresses and unmatched
 * text pass through; a unique partial match is used only when
 * `confirmuniqueusermatch` is off (otherwise the caller must confirm it);
 * an ambiguous partial match is refused.
 */
export async function resolveUserEmail(typed: string): Promise<string> {
  if (typed.includes('@')) return typed;
  const matches = await findMatches(typed);
  if (matches.length === 0) return typed;
  if (matches.length > 1) throw new ValidationError(`"${typed}" matches more than one user`);
  if (await paramFlag('confirmuniqueusermatch'))
    throw new ValidationError(`please confirm user match "${matches[0].email}" for "${typed}"`);
  return matches[0].email;
}
