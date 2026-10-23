/**
 * Contract for the builder (M4 tasks 11-12):
 * `src/repositories/dependencyRepository.ts` exports
 * - `addDependency(blockerId, blocksId)`: both bugs must exist (`NotFoundError`); a self-reference
 *   or any cycle (DFS from `blocksId` over its `blocks` edges reaching `blockerId`) throws
 *   `WorkflowError`; a duplicate pair throws `ConflictError` (P2002). Persists a `BugDependency` row.
 * - `removeDependency(blockerId, blocksId)`: deletes the row; a missing pair throws `NotFoundError` (P2025).
 * - `getDependencies(bugId)` -> `{ blocks: number[]; dependsOn: number[] }`, each sorted ascending.
 *   `blocks` = blocksId where blockerId = bugId; `dependsOn` = blockerId where blocksId = bugId.
 * `WorkflowError` lives in `src/errors.ts`.
 */
import { describe, expect, it } from 'vitest';
import { prisma } from '../../src/db';
import { ConflictError, NotFoundError, WorkflowError } from '../../src/errors';
import {
  addDependency,
  getDependencies,
  removeDependency,
} from '../../src/repositories/dependencyRepository';
import { createTaxonomy, insertBug } from '../helpers/fixtures';

async function makeBugs(n: number) {
  const t = await createTaxonomy();
  const ids: number[] = [];
  // Sequential on purpose: ids ascend with insertion order.
  for (let i = 0; i < n; i++) ids.push((await insertBug(t)).id);
  return ids;
}

const rowCount = () => prisma.bugDependency.count();

describe('addDependency', () => {
  it('persists the (blockerId, blocksId) row', async () => {
    const [a, b] = await makeBugs(2);

    await addDependency(a!, b!);

    const found = await prisma.bugDependency.findUnique({
      where: { blockerId_blocksId: { blockerId: a!, blocksId: b! } },
    });
    expect(found).not.toBeNull();
  });

  it('throws WorkflowError for a self-reference and writes nothing', async () => {
    const [a] = await makeBugs(1);

    await expect(addDependency(a!, a!)).rejects.toBeInstanceOf(WorkflowError);
    expect(await rowCount()).toBe(0);
  });

  it('throws WorkflowError for a direct cycle (A->B then B->A)', async () => {
    const [a, b] = await makeBugs(2);
    await addDependency(a!, b!);

    await expect(addDependency(b!, a!)).rejects.toBeInstanceOf(WorkflowError);
    expect(await rowCount()).toBe(1);
  });

  it('throws WorkflowError for a transitive cycle (A->B->C then C->A)', async () => {
    const [a, b, c] = await makeBugs(3);
    await addDependency(a!, b!);
    await addDependency(b!, c!);

    await expect(addDependency(c!, a!)).rejects.toBeInstanceOf(WorkflowError);
    expect(await rowCount()).toBe(2);
  });

  it('allows a diamond (A->B, A->C, B->D, C->D) as it is not a cycle', async () => {
    const [a, b, c, d] = await makeBugs(4);
    await addDependency(a!, b!);
    await addDependency(a!, c!);
    await addDependency(b!, d!);

    await addDependency(c!, d!);

    expect(await rowCount()).toBe(4);
  });

  it('throws ConflictError when the same pair is added twice', async () => {
    const [a, b] = await makeBugs(2);
    await addDependency(a!, b!);

    await expect(addDependency(a!, b!)).rejects.toBeInstanceOf(ConflictError);
  });

  it('throws NotFoundError when the blocker bug does not exist', async () => {
    const [b] = await makeBugs(1);

    await expect(addDependency(999_999, b!)).rejects.toBeInstanceOf(NotFoundError);
  });

  it('throws NotFoundError when the blocked bug does not exist', async () => {
    const [a] = await makeBugs(1);

    await expect(addDependency(a!, 999_999)).rejects.toBeInstanceOf(NotFoundError);
    expect(await rowCount()).toBe(0);
  });
});

describe('removeDependency', () => {
  it('deletes the row', async () => {
    const [a, b] = await makeBugs(2);
    await addDependency(a!, b!);

    await removeDependency(a!, b!);

    expect(await rowCount()).toBe(0);
  });

  it('throws NotFoundError for a pair that does not exist', async () => {
    const [a, b] = await makeBugs(2);

    await expect(removeDependency(a!, b!)).rejects.toBeInstanceOf(NotFoundError);
  });

  it('allows adding the reverse edge after the original is removed', async () => {
    const [a, b] = await makeBugs(2);
    await addDependency(a!, b!);
    await removeDependency(a!, b!);

    await addDependency(b!, a!);

    expect(await rowCount()).toBe(1);
  });
});

  it('prevents a cycle when opposing addDependency calls race', async () => {
    // Before the serializable-transaction fix this test fails: both calls succeed
    // and the DB ends up with A->B and B->A (a cycle). After the fix exactly one
    // call must be rejected and the surviving edge must not form a cycle.
    const [a, b] = await makeBugs(2);

    const [r1, r2] = await Promise.allSettled([
      addDependency(a!, b!),
      addDependency(b!, a!),
    ]);

    const successes = [r1, r2].filter((r) => r.status === 'fulfilled');
    const failures  = [r1, r2].filter((r) => r.status === 'rejected');
    expect(successes, 'exactly one call must succeed').toHaveLength(1);
    expect(failures,  'exactly one call must fail').toHaveLength(1);

    // Verify no cycle exists: if A->B was inserted then B->A must not exist.
    const { blocks: blocksA } = await getDependencies(a!);
    const { blocks: blocksB } = await getDependencies(b!);
    expect(
      blocksA.includes(b!) && blocksB.includes(a!),
      'cycle must not exist in the database',
    ).toBe(false);
  });

describe('getDependencies', () => {
  it('returns blocks and dependsOn, each sorted ascending', async () => {
    const [a, b, c, d, e] = await makeBugs(5);
    // b blocks e, c, d (added out of order); a depends on e and d (added out of order).
    await addDependency(b!, e!);
    await addDependency(b!, c!);
    await addDependency(b!, d!);
    await addDependency(e!, a!);
    await addDependency(d!, a!);

    expect(await getDependencies(b!)).toEqual({ blocks: [c, d, e], dependsOn: [] });
    expect(await getDependencies(a!)).toEqual({ blocks: [], dependsOn: [d, e] });
  });

  it('returns both lists for a bug in the middle of a chain', async () => {
    const [a, b, c] = await makeBugs(3);
    await addDependency(a!, b!);
    await addDependency(b!, c!);

    expect(await getDependencies(b!)).toEqual({ blocks: [c], dependsOn: [a] });
  });

  it('returns empty arrays for a bug with no dependencies', async () => {
    const [a] = await makeBugs(1);

    expect(await getDependencies(a!)).toEqual({ blocks: [], dependsOn: [] });
  });
});
