/**
 * M3 Wave B task 13 (integration): the read path. Contract for the builder:
 *
 * - `getBug` returns `customFields: Record<cfName, value>`: every applicable field with a value or
 *   `null` (unset single-valued fields, including BOOLEAN — `false` is never inferred for unset),
 *   `[]` for an unset multi-select, a sorted array for a set multi-select, `YYYY-MM-DD` for dates,
 *   `true`/`false` for booleans, and the option VALUE for selects. Inactive fields that hold stored
 *   values are still returned.
 * - `listBugs` accepts `cf_*` names in `columns` after validating them against the definitions:
 *   an undefined `cf_*` column is a ValidationError; the returned cells use the same value shapes
 *   as `getBug` (null / [] for unset).
 */
import { beforeEach, describe, expect, it } from 'vitest';
import { prisma } from '../../src/db';
import { ValidationError } from '../../src/errors';
import { getBug, listBugs, updateBug } from '../../src/repositories/bugRepository';
import { createCustomField, invalidate } from '../../src/repositories/customFieldRepository';
import { createTaxonomy, createUser, insertBug } from '../helpers/fixtures';

beforeEach(() => {
  invalidate();
});

const ACTOR = 'editor@x.io';

const mkFields = async () => {
  await createCustomField({ name: 'cf_text', label: 'Text', type: 'TEXT' });
  await createCustomField({
    name: 'cf_team',
    label: 'Team',
    type: 'SELECT',
    options: [{ value: 'A' }, { value: 'B' }],
  });
  await createCustomField({
    name: 'cf_tags',
    label: 'Tags',
    type: 'MULTI_SELECT',
    options: [{ value: 'X' }, { value: 'Y' }, { value: 'Z' }],
  });
  await createCustomField({ name: 'cf_due', label: 'Due', type: 'DATE' });
  await createCustomField({ name: 'cf_flag', label: 'Flag', type: 'BOOLEAN' });
};

describe('task 13: getBug returns customFields', () => {
  it('returns the set values for every type', async () => {
    const t = await createTaxonomy();
    await mkFields();
    const bug = await insertBug(t);
    await updateBug(
      bug.id,
      {
        customFields: {
          cf_text: 'hello',
          cf_team: 'B',
          cf_tags: ['Z', 'X'],
          cf_due: '2024-06-15',
          cf_flag: false,
        },
      },
      ACTOR,
    );
    const user = await createUser();

    const result = await getBug(bug.id, user.id);

    expect(result.customFields).toEqual({
      cf_text: 'hello',
      cf_team: 'B',
      cf_tags: ['X', 'Z'],
      cf_due: '2024-06-15',
      cf_flag: false,
    });
  });

  it('returns null for unset single-valued fields and [] for an unset multi-select', async () => {
    const t = await createTaxonomy();
    await mkFields();
    const bug = await insertBug(t);
    const user = await createUser();

    const result = await getBug(bug.id, user.id);

    expect(result.customFields).toEqual({
      cf_text: null,
      cf_team: null,
      cf_tags: [],
      cf_due: null,
      cf_flag: null,
    });
  });

  it('still returns values for an inactive field that holds them', async () => {
    const t = await createTaxonomy();
    const off = await createCustomField({ name: 'cf_off', label: 'Off', type: 'TEXT' });
    const bug = await insertBug(t);
    await updateBug(bug.id, { customFields: { cf_off: 'stored' } }, ACTOR);
    await prisma.customField.update({ where: { id: off.id }, data: { isActive: false } });
    invalidate();
    const user = await createUser();

    const result = await getBug(bug.id, user.id);

    expect(result.customFields).toEqual({ cf_off: 'stored' });
  });
});

describe('task 13: listBugs cf_* columns', () => {
  it('returns cf_* cells with the same value shapes as getBug', async () => {
    const t = await createTaxonomy();
    await mkFields();
    const hit = await insertBug(t);
    const miss = await insertBug(t);
    await updateBug(hit.id, { customFields: { cf_text: 'hello', cf_tags: ['X', 'Y'] } }, ACTOR);
    const user = await createUser();

    const r = await listBugs(user.id, { columns: ['id', 'cf_text', 'cf_tags'], limit: 10 });

    expect(r.total).toBe(2);
    const byId = Object.fromEntries(r.bugs.map((b) => [b.id, b]));
    expect(byId[hit.id]).toEqual({ id: hit.id, cf_text: 'hello', cf_tags: ['X', 'Y'] });
    expect(byId[miss.id]).toEqual({ id: miss.id, cf_text: null, cf_tags: [] });
  });

  it('validates cf_* columns against the definitions (undefined name is a ValidationError)', async () => {
    await createTaxonomy();
    await mkFields();
    await insertBug(await createTaxonomy('b'));
    const user = await createUser();

    await expect(listBugs(user.id, { columns: ['id', 'cf_text'] })).resolves.toBeTruthy();
    await expect(
      listBugs(user.id, { columns: ['id', 'cf_undefined_name'] }),
    ).rejects.toBeInstanceOf(ValidationError);
  });
});
