/**
 * Contract for the builder (tasks 16-17):
 * `src/repositories/commentRepository.ts` exports
 * `listComments(bugId, query?)` -> `{ comments: BugComment[]; total: number }`.
 * `query` is `{ limit?, offset? }`, validated with `listCommentsQuerySchema`
 * (defaults limit=50, offset=0). Comments are ordered by id ascending;
 * `total` counts all comments on the bug regardless of paging.
 */
import { describe, expect, it } from 'vitest';
import { prisma } from '../../src/db';
import { listComments } from '../../src/repositories/commentRepository';

async function makeBug(suffix: string) {
  const classification = await prisma.classification.create({ data: { name: `C${suffix}` } });
  const product = await prisma.product.create({
    data: { name: `P${suffix}`, classificationId: classification.id },
  });
  const component = await prisma.component.create({
    data: { name: `Comp${suffix}`, productId: product.id, defaultAssignee: 'a@x.io' },
  });
  const version = await prisma.version.create({
    data: { name: `v${suffix}`, productId: product.id },
  });
  return prisma.bug.create({
    data: {
      productId: product.id,
      componentId: component.id,
      versionId: version.id,
      summary: 's',
      status: 'UNCONFIRMED',
      reporterEmail: 'r@x.io',
    },
  });
}

async function addComments(bugId: number, texts: string[]) {
  // Sequential on purpose: ids must follow insertion order.
  for (const text of texts) {
    await prisma.bugComment.create({ data: { bugId, authorEmail: 'r@x.io', text } });
  }
}

describe('listComments ordering and isolation (task 16)', () => {
  it('returns the bug comments in insertion order (ascending id)', async () => {
    const bug = await makeBug('1');
    await addComments(bug.id, ['one', 'two', 'three']);

    const { comments } = await listComments(bug.id);

    expect(comments.map((c) => c.text)).toEqual(['one', 'two', 'three']);
    expect(comments.map((c) => c.id)).toEqual([...comments.map((c) => c.id)].sort((a, b) => a - b));
  });

  it("does not return another bug's comments", async () => {
    const bug = await makeBug('1');
    const other = await makeBug('2');
    await addComments(bug.id, ['one', 'two']);
    await addComments(other.id, ['other']);
    await addComments(bug.id, ['three']);

    const { comments, total } = await listComments(bug.id);

    expect(comments.map((c) => c.text)).toEqual(['one', 'two', 'three']);
    expect(total).toBe(3);
  });

  it('returns an empty page and total 0 for a bug without comments', async () => {
    const bug = await makeBug('1');

    const result = await listComments(bug.id);

    expect(result).toEqual({ comments: [], total: 0 });
  });
});

describe('listComments pagination (task 17)', () => {
  it('returns comments 3 and 4 and total 5 for limit=2, offset=2', async () => {
    const bug = await makeBug('1');
    await addComments(bug.id, ['c1', 'c2', 'c3', 'c4', 'c5']);

    const { comments, total } = await listComments(bug.id, { limit: 2, offset: 2 });

    expect(comments.map((c) => c.text)).toEqual(['c3', 'c4']);
    expect(total).toBe(5);
  });

  it('returns the remaining comments when the page runs past the end', async () => {
    const bug = await makeBug('1');
    await addComments(bug.id, ['c1', 'c2', 'c3', 'c4', 'c5']);

    const { comments, total } = await listComments(bug.id, { limit: 2, offset: 4 });

    expect(comments.map((c) => c.text)).toEqual(['c5']);
    expect(total).toBe(5);
  });

  it('returns an empty page but the full total when offset is beyond the end', async () => {
    const bug = await makeBug('1');
    await addComments(bug.id, ['c1', 'c2', 'c3']);

    const { comments, total } = await listComments(bug.id, { limit: 2, offset: 10 });

    expect(comments).toEqual([]);
    expect(total).toBe(3);
  });

  it('applies the defaults (limit 50, offset 0) when no query is given', async () => {
    const bug = await makeBug('1');
    await addComments(bug.id, Array.from({ length: 51 }, (_, i) => `c${i + 1}`));

    const { comments, total } = await listComments(bug.id);

    expect(comments).toHaveLength(50);
    expect(comments[0]!.text).toBe('c1');
    expect(total).toBe(51);
  });

  it('rejects an invalid query (limit over 100)', async () => {
    const bug = await makeBug('1');

    await expect(listComments(bug.id, { limit: 101 })).rejects.toThrow();
  });

  it('rejects a negative offset', async () => {
    const bug = await makeBug('1');

    await expect(listComments(bug.id, { offset: -1 })).rejects.toThrow();
  });
});
