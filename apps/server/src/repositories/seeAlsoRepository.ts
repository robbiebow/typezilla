import { canEditBug } from '@typezilla/shared';
import {
  localBugIdFromUrl,
  localBugUrl,
  normalizeSeeAlsoUrl,
  SeeAlsoUrlError,
} from '@typezilla/shared/seeAlso';
import { prisma } from '../db';
import { ConflictError, ForbiddenError, NotFoundError, ValidationError } from '../errors';
import { prismaCode } from './prismaErrors';
import { recordActivity, type ActivityChange } from './activity';
import { paramFlag, paramText } from './paramEffects';
import { getProductControls, getUserGroupIds } from './permissionRepository';

/** Minimal duck type for the parts of the transaction client that this repository reaches. */
type TX = Pick<typeof prisma, 'bug' | 'bugSeeAlso' | 'bugActivity' | '$queryRaw'>;

type BugLock = { id: number; productId: number };

function isAppError(err: unknown): boolean {
  return (
    err instanceof NotFoundError ||
    err instanceof ForbiddenError ||
    err instanceof ValidationError ||
    err instanceof ConflictError
  );
}

/**
 * Write-path normalization: the shared rule is the single rule, including the
 * `http://` default for a schemeless value (Bugzilla 5.2 `BugUrl.pm`).
 */
function normalizeOrThrow(raw: string): string {
  try {
    return normalizeSeeAlsoUrl(raw).url;
  } catch (err) {
    if (err instanceof SeeAlsoUrlError) throw new ValidationError(err.message);
    throw err;
  }
}

async function urlbase(): Promise<string> {
  return (await paramText('urlbase')) ?? '';
}

/** Normalizes and dedupes a raw see-also list, returning the canonical sorted set. */
export function normalizeSeeAlsoList(rawUrls: string[]): string[] {
  const seen = new Set<string>();
  for (const raw of rawUrls) seen.add(normalizeOrThrow(raw));
  return [...seen].sort();
}

/** Stored canonical URLs for a bug, in ascending order. */
export async function listSeeAlso(bugId: number): Promise<string[]> {
  const rows = await prisma.bugSeeAlso.findMany({
    where: { bugId },
    select: { url: true },
    orderBy: { url: 'asc' },
  });
  return rows.map((row) => row.url);
}

async function listInTx(tx: TX, bugId: number): Promise<string[]> {
  const rows = await tx.bugSeeAlso.findMany({
    where: { bugId },
    select: { url: true },
    orderBy: { url: 'asc' },
  });
  return rows.map((row) => row.url);
}

/**
 * Locks the given bug rows in ascending id order (deterministic, so A->B and B->A
 * see-also writes cannot deadlock) and returns the rows that exist. A missing id
 * in `required` is a 404.
 */
async function lockBugs(
  tx: TX,
  ids: number[],
  required: number[],
): Promise<Map<number, BugLock>> {
  const found = new Map<number, BugLock>();
  for (const id of [...ids].sort((a, b) => a - b)) {
    await tx.$queryRaw`SELECT id FROM Bug WHERE id = ${id} FOR UPDATE`;
    const row = await tx.bug.findUnique({
      where: { id },
      select: { id: true, productId: true },
    });
    if (row === null) {
      if (required.includes(id)) throw new NotFoundError('bug not found');
      continue;
    }
    found.set(id, row);
  }
  return found;
}

/** Edit permission for a local bug a see-also link touches: the same rule as
 * `updateBug` (`canEditBug`: no edit restriction on the product means anyone may edit).
 */
async function canEditLocalBug(userId: number, productId: number): Promise<boolean> {
  const [groupIds, controls] = await Promise.all([
    getUserGroupIds(userId),
    getProductControls(productId),
  ]);
  return canEditBug(groupIds, controls);
}

async function assertCanEditAll(bugs: Map<number, BugLock>, userId: number): Promise<void> {
  for (const { id, productId } of bugs.values()) {
    if (!(await canEditLocalBug(userId, productId)))
      throw new ForbiddenError('not allowed to edit this bug');
  }
}

/**
 * Writes a new bug's see-also set inside the caller's create transaction,
 * including reciprocal local rows. The new bug itself gets no activity (create
 * is not a field change), but each target that gains the link records one
 * `see_also` row, and a target the creator cannot edit refuses the whole
 * create. Targets that do not exist are skipped: create must not fail because
 * an old link went stale.
 */
export async function applyCreateSeeAlso(
  tx: TX,
  bugId: number,
  urls: string[],
  actor: { userId?: number; email: string },
): Promise<void> {
  const base = await urlbase();
  const targets = new Set<number>();
  for (const url of urls) {
    const target = localBugIdFromUrl(url, base);
    if (target !== null && target !== bugId) targets.add(target);
  }
  if (targets.size === 0) return;
  // Ascending bug-id locking, like every other see-also write path.
  const bugs = await lockBugs(tx, [...targets], []);
  if (actor.userId !== undefined) await assertCanEditAll(bugs, actor.userId);
  const reciprocal = localBugUrl(base, bugId);
  for (const target of [...targets].sort((a, b) => a - b)) {
    if (!bugs.has(target)) continue;
    if ((await listInTx(tx, target)).includes(reciprocal)) continue;
    await tx.bugSeeAlso.create({ data: { bugId: target, url: reciprocal } });
    await recordActivity(tx, target, actor.email, 'see_also', null, reciprocal);
  }
}

/** Adds a URL to a bug's see-also collection, writing the reciprocal local row. */
export async function addSeeAlsoUrl(
  bugId: number,
  rawUrl: string,
  actorEmail: string,
  actorUserId: number,
): Promise<{ created: boolean; urls: string[] }> {
  if (!(await paramFlag('use_see_also'))) throw new ValidationError('see also is disabled');
  const url = normalizeOrThrow(rawUrl);
  const base = await urlbase();
  const targetId = localBugIdFromUrl(url, base);
  if (targetId === bugId) throw new ValidationError('a bug cannot see also itself');

  try {
    return await prisma.$transaction(async (tx) => {
      const bugs =
        targetId === null
          ? await lockBugs(tx, [bugId], [bugId])
          : await lockBugs(tx, [bugId, targetId], [bugId, targetId]);
      await assertCanEditAll(bugs, actorUserId);

      let created = false;
      if (!(await listInTx(tx, bugId)).includes(url)) {
        await tx.bugSeeAlso.create({ data: { bugId, url } });
        created = true;
      }
      if (targetId !== null) {
        // Reciprocal row: the target bug carries this bug's canonical local URL.
        const reciprocal = localBugUrl(base, bugId);
        if (!(await listInTx(tx, targetId)).includes(reciprocal)) {
          await tx.bugSeeAlso.create({ data: { bugId: targetId, url: reciprocal } });
          await recordActivity(tx, targetId, actorEmail, 'see_also', null, reciprocal);
        }
      }
      if (created) await recordActivity(tx, bugId, actorEmail, 'see_also', null, url);
      return { created, urls: await listInTx(tx, bugId) };
    });
  } catch (err) {
    if (isAppError(err)) throw err;
    const code = prismaCode(err);
    // A lost unique race is an idempotent duplicate; a deadlock is a retryable conflict.
    if (code === 'P2002') return { created: false, urls: await listSeeAlso(bugId) };
    if (code === 'P2034') throw new ConflictError('concurrent modification — please retry');
    throw err;
  }
}

/** Removes a URL from a bug's see-also collection and its reciprocal local row. */
export async function removeSeeAlsoUrl(
  bugId: number,
  rawUrl: string,
  actorEmail: string,
  actorUserId: number,
): Promise<{ urls: string[] }> {
  if (!(await paramFlag('use_see_also'))) throw new ValidationError('see also is disabled');
  const url = normalizeOrThrow(rawUrl);
  const base = await urlbase();
  const targetId = localBugIdFromUrl(url, base);

  try {
    return await prisma.$transaction(async (tx) => {
      const bugs =
        targetId === null
          ? await lockBugs(tx, [bugId], [bugId])
          : await lockBugs(tx, [bugId, targetId], [bugId]);
      await assertCanEditAll(bugs, actorUserId);

      const current = await listInTx(tx, bugId);
      if (!current.includes(url)) return { urls: current }; // idempotent
      await tx.bugSeeAlso.delete({ where: { bugId_url: { bugId, url } } });
      const target = targetId === null ? undefined : bugs.get(targetId);
      if (target !== undefined) {
        const reciprocal = localBugUrl(base, bugId);
        if ((await listInTx(tx, target.id)).includes(reciprocal)) {
          await tx.bugSeeAlso.delete({
            where: { bugId_url: { bugId: target.id, url: reciprocal } },
          });
          await recordActivity(tx, target.id, actorEmail, 'see_also', reciprocal, null);
        }
      }
      await recordActivity(tx, bugId, actorEmail, 'see_also', url, null);
      return { urls: await listInTx(tx, bugId) };
    });
  } catch (err) {
    if (isAppError(err)) throw err;
    const code = prismaCode(err);
    if (code === 'P2002') return { urls: await listSeeAlso(bugId) };
    if (code === 'P2034') throw new ConflictError('concurrent modification — please retry');
    throw err;
  }
}

/**
 * Replaces a bug's whole see-also set inside the caller's transaction (the PUT
 * path): validation failures here roll the entire update back. Removed URLs are
 * reported in stored (insertion) order, added ones in canonical order; one
 * aggregated `see_also` activity row is written per affected bug, only where
 * something changed.
 */
export async function replaceSeeAlsoInTx(
  tx: TX,
  bugId: number,
  rawUrls: string[],
  actorEmail: string,
  actorUserId: number,
): Promise<{ urls: string[]; activity: ActivityChange[] }> {
  try {
    if (!(await paramFlag('use_see_also')))
      throw new ValidationError('see also is disabled');
    const base = await urlbase();

    const wanted = new Map<string, number | null>();
    for (const raw of rawUrls) {
      const url = normalizeOrThrow(raw);
      if (wanted.has(url)) continue;
      const targetId = localBugIdFromUrl(url, base);
      if (targetId === bugId)
        throw new ValidationError('a bug cannot see also itself');
      wanted.set(url, targetId);
    }

    const targetIds = [...wanted.values()].filter((v): v is number => v !== null);
    const bugs = await lockBugs(tx, [bugId, ...targetIds], [bugId, ...targetIds]);
    await assertCanEditAll(bugs, actorUserId);

    const currentRows = await tx.bugSeeAlso.findMany({
      where: { bugId },
      select: { url: true },
      orderBy: { id: 'asc' },
    });
    const currentSet = new Set(currentRows.map((row) => row.url));
    const removed = currentRows.map((row) => row.url).filter((u) => !wanted.has(u));
    const added = [...wanted.keys()].filter((u) => !currentSet.has(u)).sort();
    if (removed.length === 0 && added.length === 0)
      return { urls: [...wanted.keys()].sort(), activity: [] };

    for (const u of removed)
      await tx.bugSeeAlso.delete({ where: { bugId_url: { bugId, url: u } } });
    for (const u of added) await tx.bugSeeAlso.create({ data: { bugId, url: u } });

    // Reciprocal local links: added local URLs place this bug's canonical URL on
    // the target; removed ones take it off again.
    const reciprocal = localBugUrl(base, bugId);
    const targetChanges = new Map<number, { removed: boolean; added: boolean }>();
    for (const u of removed) {
      const t = localBugIdFromUrl(u, base);
      if (t === null) continue;
      if ((await listInTx(tx, t)).includes(reciprocal)) {
        await tx.bugSeeAlso.delete({ where: { bugId_url: { bugId: t, url: reciprocal } } });
        targetChanges.set(t, { removed: true, added: false });
      }
    }
    for (const u of added) {
      const t = wanted.get(u) ?? null;
      if (t === null) continue;
      if (!(await listInTx(tx, t)).includes(reciprocal)) {
        await tx.bugSeeAlso.create({ data: { bugId: t, url: reciprocal } });
        targetChanges.set(t, { removed: false, added: true });
      }
    }

    const activity: ActivityChange[] = [
      await recordActivity(
        tx,
        bugId,
        actorEmail,
        'see_also',
        removed.join(', ') || null,
        added.join(', ') || null,
      ),
    ];
    for (const [t, change] of targetChanges) {
      activity.push(
        await recordActivity(
          tx,
          t,
          actorEmail,
          'see_also',
          change.removed ? reciprocal : null,
          change.added ? reciprocal : null,
        ),
      );
    }
    return { urls: [...wanted.keys()].sort(), activity };
  } catch (err) {
    if (isAppError(err)) throw err;
    const code = prismaCode(err);
    if (code === 'P2002' || code === 'P2034')
      throw new ConflictError('concurrent modification — please retry');
    throw err;
  }
}
