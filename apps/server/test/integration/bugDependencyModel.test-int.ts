/**
 * Contract for the builder (M4 task 5):
 * `BugDependency { blockerId Int, blocksId Int }` with composite PK `@@id([blockerId, blocksId])`,
 * FKs to `Bug` for both columns, added by migration `20260101000013_bug_dependency`.
 */
import { describe, expect, it } from 'vitest';
import { prisma } from '../../src/db';
import { createTaxonomy, insertBug } from '../helpers/fixtures';

async function twoBugs() {
  const t = await createTaxonomy();
  return [await insertBug(t), await insertBug(t)] as const;
}

describe('BugDependency model', () => {
  it('creates a row and finds it by the composite key', async () => {
    const [a, b] = await twoBugs();

    await prisma.bugDependency.create({ data: { blockerId: a.id, blocksId: b.id } });

    const found = await prisma.bugDependency.findUnique({
      where: { blockerId_blocksId: { blockerId: a.id, blocksId: b.id } },
    });
    expect(found).toEqual({ blockerId: a.id, blocksId: b.id });
  });

  it('throws P2002 for a duplicate pair', async () => {
    const [a, b] = await twoBugs();
    await prisma.bugDependency.create({ data: { blockerId: a.id, blocksId: b.id } });

    await expect(
      prisma.bugDependency.create({ data: { blockerId: a.id, blocksId: b.id } }),
    ).rejects.toMatchObject({ code: 'P2002' });
  });

  it('throws when the blocker bug does not exist (FK)', async () => {
    const [, b] = await twoBugs();

    await expect(
      prisma.bugDependency.create({ data: { blockerId: 999_999, blocksId: b.id } }),
    ).rejects.toThrow();
  });

  it('throws when the blocked bug does not exist (FK)', async () => {
    const [a] = await twoBugs();

    await expect(
      prisma.bugDependency.create({ data: { blockerId: a.id, blocksId: 999_999 } }),
    ).rejects.toThrow();
  });
});
