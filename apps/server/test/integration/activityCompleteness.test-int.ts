/**
 * PV1 M1 wave B, task 8: every mutation path writes BugActivity.
 * Contract for the builder (signatures gain a trailing actor so the row has an actorEmail):
 * - `addCc(bugId, email, actorEmail)` / `removeCc(bugId, email, actorEmail)`: one `cc` row per real change;
 *   add: oldValue null, newValue = email; remove: oldValue = email, newValue null.
 *   A no-op add (already present) or no-op remove (absent) writes nothing.
 * - `addDependency(blockerId, blocksId, actorEmail)` / `removeDependency(blockerId, blocksId, actorEmail)`:
 *   per the plan, rows on BOTH bugs: blocker bug gets field `blocks` (value = blocksId),
 *   blocked bug gets field `dependson` (value = blockerId). Add: old null/new id; remove: old id/new null.
 * - `createAttachment` writes one row: field `attachment`, newValue = filename, `attachId` = new attachment id.
 * - `addComment` writes none.
 * - Not covered here: `setFlag` already writes `flag:<type name>` rows (see flagRepository.test-int.ts).
 */
import { describe, expect, it } from 'vitest';
import { prisma } from '../../src/db';
import {
  createAttachment,
  markObsolete,
  unmarkObsolete,
} from '../../src/repositories/attachmentRepository';
import { addCc, removeCc } from '../../src/repositories/bugCcRepository';
import { addComment } from '../../src/repositories/commentRepository';
import { addDependency, removeDependency } from '../../src/repositories/dependencyRepository';
import { createTaxonomy, createUser, insertBug } from '../helpers/fixtures';

const ACTOR = 'actor@x.io';
const rows = (bugId: number, field?: string) =>
  prisma.bugActivity.findMany({
    where: { bugId, ...(field ? { field } : {}) },
    orderBy: { id: 'asc' },
  });
const count = (bugId: number) => prisma.bugActivity.count({ where: { bugId } });

async function makeBugs(n: number) {
  const t = await createTaxonomy();
  const out = [];
  for (let i = 0; i < n; i++) out.push(await insertBug(t));
  return out;
}

describe('CC activity', () => {
  it('writes a cc row (null -> email) when a CC is added', async () => {
    const [bug] = await makeBugs(1);

    await (addCc as (...a: unknown[]) => Promise<void>)(bug.id, 'c@x.io', ACTOR);

    const r = await rows(bug.id, 'cc');
    expect(r).toHaveLength(1);
    expect(r[0]).toMatchObject({
      actorEmail: ACTOR,
      oldValue: null,
      newValue: 'c@x.io',
      attachId: null,
    });
  });

  it('writes no row when the CC already exists', async () => {
    const [bug] = await makeBugs(1);
    await prisma.bugCc.create({ data: { bugId: bug.id, email: 'c@x.io' } });

    await (addCc as (...a: unknown[]) => Promise<void>)(bug.id, 'c@x.io', ACTOR);

    expect(await count(bug.id)).toBe(0);
  });

  it('writes a cc row (email -> null) when a CC is removed', async () => {
    const [bug] = await makeBugs(1);
    await prisma.bugCc.create({ data: { bugId: bug.id, email: 'c@x.io' } });

    await (removeCc as (...a: unknown[]) => Promise<void>)(bug.id, 'c@x.io', ACTOR);

    const r = await rows(bug.id, 'cc');
    expect(r).toHaveLength(1);
    expect(r[0]).toMatchObject({ actorEmail: ACTOR, oldValue: 'c@x.io', newValue: null });
  });

  it('writes no row when removing a CC that is not present', async () => {
    const [bug] = await makeBugs(1);

    await (removeCc as (...a: unknown[]) => Promise<void>)(bug.id, 'c@x.io', ACTOR);

    expect(await count(bug.id)).toBe(0);
  });
});

describe('dependency activity (both bugs, per plan task 8)', () => {
  const add = addDependency as (...a: unknown[]) => Promise<unknown>;
  const remove = removeDependency as (...a: unknown[]) => Promise<unknown>;

  it("writes a 'blocks' row on the blocker when a dependency is added", async () => {
    const [a, b] = await makeBugs(2);

    await add(a.id, b.id, ACTOR);

    const r = await rows(a.id, 'blocks');
    expect(r).toHaveLength(1);
    expect(r[0]).toMatchObject({ actorEmail: ACTOR, oldValue: null, newValue: String(b.id) });
  });

  it("writes a 'dependson' row on the blocked bug when a dependency is added", async () => {
    const [a, b] = await makeBugs(2);

    await add(a.id, b.id, ACTOR);

    const r = await rows(b.id, 'dependson');
    expect(r).toHaveLength(1);
    expect(r[0]).toMatchObject({ actorEmail: ACTOR, oldValue: null, newValue: String(a.id) });
  });

  it('writes no activity when addDependency fails (cycle)', async () => {
    const [a, b] = await makeBugs(2);
    await prisma.bugDependency.create({ data: { blockerId: a.id, blocksId: b.id } });

    await expect(add(b.id, a.id, ACTOR)).rejects.toThrow();

    expect(await count(a.id)).toBe(0);
    expect(await count(b.id)).toBe(0);
  });

  it("writes a 'blocks' row (id -> null) on the blocker when a dependency is removed", async () => {
    const [a, b] = await makeBugs(2);
    await prisma.bugDependency.create({ data: { blockerId: a.id, blocksId: b.id } });

    await remove(a.id, b.id, ACTOR);

    const r = await rows(a.id, 'blocks');
    expect(r).toHaveLength(1);
    expect(r[0]).toMatchObject({ actorEmail: ACTOR, oldValue: String(b.id), newValue: null });
  });

  it("writes a 'dependson' row (id -> null) on the blocked bug when a dependency is removed", async () => {
    const [a, b] = await makeBugs(2);
    await prisma.bugDependency.create({ data: { blockerId: a.id, blocksId: b.id } });

    await remove(a.id, b.id, ACTOR);

    const r = await rows(b.id, 'dependson');
    expect(r).toHaveLength(1);
    expect(r[0]).toMatchObject({ actorEmail: ACTOR, oldValue: String(a.id), newValue: null });
  });
});

describe('attachment activity', () => {
  it('writes one row carrying the new attachment id as attachId', async () => {
    const [bug] = await makeBugs(1);

    const id = await createAttachment(bug.id, ACTOR, {
      filename: 'trace.txt',
      mimeType: 'text/plain',
      content: Buffer.from('hello'),
    } as Parameters<typeof createAttachment>[2]);

    const r = await rows(bug.id, 'attachment');
    expect(r).toHaveLength(1);
    expect(r[0]).toMatchObject({
      actorEmail: ACTOR,
      oldValue: null,
      newValue: 'trace.txt',
      attachId: id,
    });
  });
});

describe('attachment obsolete activity', () => {
  async function setup() {
    const [bug] = await makeBugs(1);
    const user = await createUser({ email: 'toggler@x.io' });
    const id = await createAttachment(bug.id, user.email, {
      filename: 'a.txt',
      mimeType: 'text/plain',
      content: Buffer.from('x'),
    } as Parameters<typeof createAttachment>[2]);
    return { bug, user, id };
  }

  it("writes an 'attachment.isobsolete' row (0 -> 1) with attachId when marked obsolete", async () => {
    const { bug, user, id } = await setup();

    await markObsolete(id, user.id);

    const r = await rows(bug.id, 'attachment.isobsolete');
    expect(r).toHaveLength(1);
    expect(r[0]).toMatchObject({
      actorEmail: user.email,
      oldValue: '0',
      newValue: '1',
      attachId: id,
    });
  });

  it("writes an 'attachment.isobsolete' row (1 -> 0) with attachId when restored", async () => {
    const { bug, user, id } = await setup();
    await markObsolete(id, user.id);

    await unmarkObsolete(id, user.id);

    const r = await rows(bug.id, 'attachment.isobsolete');
    expect(r).toHaveLength(2);
    expect(r[1]).toMatchObject({
      actorEmail: user.email,
      oldValue: '1',
      newValue: '0',
      attachId: id,
    });
  });
});

describe('comment activity', () => {
  it('writes no BugActivity row when a comment is added (regression guard; already true today)', async () => {
    const [bug] = await makeBugs(1);

    await addComment(bug.id, ACTOR, 'hello');

    expect(await count(bug.id)).toBe(0);
  });
});
