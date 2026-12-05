/**
 * Contract for the builder (M4 task 4):
 * `Bug` gains `duplicateOfId Int?`, a self-referencing optional FK (relation "BugDuplicates"),
 * added by migration `20260101000012_bug_duplicate_field`.
 */
import { describe, expect, it } from 'vitest';
import { prisma } from '../../src/db';
import { createTaxonomy, insertBug } from '../helpers/fixtures';

async function insertDuplicate(
  t: Awaited<ReturnType<typeof createTaxonomy>>,
  duplicateOfId: number,
) {
  return prisma.bug.create({
    data: {
      productId: t.product.id,
      componentId: t.component.id,
      versionId: t.version.id,
      summary: 'dup',
      status: 'RESOLVED',
      resolution: 'DUPLICATE',
      reporterEmail: 'r@x.io',
      duplicateOfId,
    },
  });
}

describe('Bug.duplicateOfId', () => {
  it('round-trips a duplicateOfId that points at another bug', async () => {
    const t = await createTaxonomy();
    const original = await insertBug(t);

    const dup = await insertDuplicate(t, original.id);

    const found = await prisma.bug.findUniqueOrThrow({ where: { id: dup.id } });
    expect(found.duplicateOfId).toBe(original.id);
  });

  it('defaults duplicateOfId to null', async () => {
    const bug = await insertBug(await createTaxonomy());

    const found = await prisma.bug.findUniqueOrThrow({ where: { id: bug.id } });
    expect(found.duplicateOfId).toBeNull();
  });

  it('rejects a duplicateOfId that references a nonexistent bug (FK)', async () => {
    const t = await createTaxonomy();

    await expect(insertDuplicate(t, 999_999)).rejects.toThrow();
  });
});
