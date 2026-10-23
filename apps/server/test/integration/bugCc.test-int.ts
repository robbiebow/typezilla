import { describe, expect, it } from 'vitest';
import { prisma } from '../../src/db';
import { addCc, listCc, removeCc } from '../../src/repositories/bugCcRepository';
import { createTaxonomy, insertBug } from '../helpers/fixtures';

const makeBug = () => createTaxonomy('1').then(insertBug);

describe('bugCcRepository', () => {
  it('lists an added CC email', async () => {
    const bug = await makeBug();

    await addCc(bug.id, 'c@x.io');

    expect(await listCc(bug.id)).toEqual(['c@x.io']);
  });

  it('is idempotent for a duplicate addCc', async () => {
    const bug = await makeBug();
    await addCc(bug.id, 'c@x.io');

    await expect(addCc(bug.id, 'c@x.io')).resolves.not.toThrow();

    expect(await prisma.bugCc.count({ where: { bugId: bug.id } })).toBe(1);
  });

  it('removes a CC row', async () => {
    const bug = await makeBug();
    await addCc(bug.id, 'c@x.io');
    await addCc(bug.id, 'd@x.io');

    await removeCc(bug.id, 'c@x.io');

    expect(await listCc(bug.id)).toEqual(['d@x.io']);
  });

  it('returns [] for a bug with no CCs', async () => {
    const bug = await makeBug();

    expect(await listCc(bug.id)).toEqual([]);
  });
});
