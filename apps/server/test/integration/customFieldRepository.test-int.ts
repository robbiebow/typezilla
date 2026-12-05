/**
 * M3 Wave A tasks 4-7. Contract for the builder: `src/repositories/customFieldRepository.ts` exports
 *
 *   type CustomFieldOptionView = { id: number; fieldId: number; value: string; sortkey: number; isActive: boolean };
 *   type CustomFieldView = { id; name; label; description: string | null; type: 'TEXT'|'SELECT'|'MULTI_SELECT'|'DATE'|'BOOLEAN';
 *     sortkey: number; isRequired: boolean; isActive: boolean; productIds: number[] /* sorted asc *\/;
 *     options: CustomFieldOptionView[] /* ordered by sortkey, id; [] for non-select *\/ }
 *
 *   createCustomField(input: CustomFieldInput): Promise<CustomFieldView>
 *   updateCustomField(id: number, patch: { label?, description?: string|null, sortkey?, isRequired?, isActive?,
 *                     productIds?: number[]; name?; type? }): Promise<CustomFieldView>
 *   removeCustomField(id: number): Promise<void>
 *   addCustomFieldOption(fieldId: number, input: { value: string; sortkey?: number }): Promise<CustomFieldOptionView>
 *   updateCustomFieldOption(fieldId, optionId, patch: { isActive?, sortkey?, value? }): Promise<CustomFieldOptionView>
 *   removeCustomFieldOption(fieldId, optionId): Promise<void>
 *   listCustomFields(opts?: { includeInactive?: boolean }): Promise<CustomFieldView[]>   // ordered sortkey, id; active only by default
 *   listApplicableCustomFields(productId: number): Promise<CustomFieldView[]>             // active; global + scoped to product
 *   loadDefinitions(): Promise<CustomFieldView[]>   // ALL fields (incl. inactive), module-level cache (30s TTL)
 *   invalidate(): void                              // clears the cache; also called after every admin write above
 *
 * Errors: ValidationError (400) bad name/unknown product/immutable name or type change/option on non-select/
 * unknown key; ConflictError (409) duplicate name/option value, in-use delete; NotFoundError (404) unknown ids
 * (including an option that belongs to another field).
 *
 * Cache testability: the cache is observed behaviourally, by writing to the DB directly through Prisma
 * (bypassing the repository, so no invalidate) and checking whether `loadDefinitions()` sees it.
 * The 30s TTL is tested the same way with `vi.useFakeTimers({ toFake: ['Date'] })`.
 * Tests call `invalidate()` in beforeEach because truncateAll() does not know about the cache.
 */
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { prisma } from '../../src/db';
import { ConflictError, NotFoundError, ValidationError } from '../../src/errors';
import {
  addCustomFieldOption,
  createCustomField,
  invalidate,
  listApplicableCustomFields,
  listCustomFields,
  loadDefinitions,
  removeCustomField,
  removeCustomFieldOption,
  updateCustomField,
  updateCustomFieldOption,
} from '../../src/repositories/customFieldRepository';
import { createProduct, createTaxonomy, insertBug } from '../helpers/fixtures';

beforeEach(() => {
  invalidate();
});

const select = (over: Record<string, unknown> = {}) => ({
  name: 'cf_team',
  label: 'Team',
  type: 'SELECT' as const,
  options: [{ value: 'A' }, { value: 'B', sortkey: 5 }],
  ...over,
});
const text = (over: Record<string, unknown> = {}) => ({
  name: 'cf_note',
  label: 'Note',
  type: 'TEXT' as const,
  ...over,
});

async function useValue(fieldId: number, optionId?: number) {
  const bug = await insertBug(await createTaxonomy());
  await prisma.bugCustomValue.create({
    data: { bugId: bug.id, fieldId, optionId, valueText: optionId ? null : 'x' },
  });
}

describe('createCustomField', () => {
  it('creates a global field with defaults and no scope rows', async () => {
    const f = await createCustomField(text());

    expect(f).toMatchObject({
      name: 'cf_note',
      label: 'Note',
      type: 'TEXT',
      description: null,
      sortkey: 0,
      isRequired: false,
      isActive: true,
      productIds: [],
      options: [],
    });
    expect(await prisma.customFieldProduct.count({ where: { fieldId: f.id } })).toBe(0);
  });

  it('persists description, sortkey and isRequired', async () => {
    const f = await createCustomField(text({ description: 'help', sortkey: 7, isRequired: true }));

    const row = await prisma.customField.findUniqueOrThrow({ where: { id: f.id } });
    expect([row.description, row.sortkey, row.isRequired]).toEqual(['help', 7, true]);
  });

  it('creates a product-scoped field with one join row per product', async () => {
    const p1 = await createProduct('P1');
    const p2 = await createProduct('P2');

    const f = await createCustomField(text({ productIds: [p2.id, p1.id] }));

    const rows = await prisma.customFieldProduct.findMany({
      where: { fieldId: f.id },
      orderBy: { productId: 'asc' },
    });
    expect(rows.map((r) => r.productId)).toEqual([p1.id, p2.id]);
    expect(f.productIds).toEqual([p1.id, p2.id]);
  });

  it('creates a select field with its options', async () => {
    const f = await createCustomField(select());

    const rows = await prisma.customFieldOption.findMany({
      where: { fieldId: f.id },
      orderBy: { value: 'asc' },
    });
    expect(rows.map((o) => [o.value, o.sortkey, o.isActive])).toEqual([
      ['A', 0, true],
      ['B', 5, true],
    ]);
    expect(f.options.map((o) => o.value)).toEqual(['A', 'B']);
  });

  it('creates a multi-select field with options', async () => {
    const f = await createCustomField(select({ type: 'MULTI_SELECT' }));

    expect([f.type, f.options.length]).toEqual(['MULTI_SELECT', 2]);
  });

  it('rejects a duplicate name with ConflictError', async () => {
    await createCustomField(text());

    await expect(createCustomField(text({ label: 'Again' }))).rejects.toBeInstanceOf(ConflictError);
  });

  it('maps a concurrent duplicate name to ConflictError (409, P2002), keeping exactly one field', async () => {
    const results = await Promise.allSettled([
      createCustomField(text({ name: 'cf_race' })),
      createCustomField(text({ name: 'cf_race' })),
    ]);

    const fulfilled = results.filter((r) => r.status === 'fulfilled');
    const rejected = results.filter((r) => r.status === 'rejected') as PromiseRejectedResult[];
    expect(fulfilled).toHaveLength(1);
    expect(rejected).toHaveLength(1);
    expect(rejected[0]!.reason).toBeInstanceOf(ConflictError);
    expect(await prisma.customField.count()).toBe(1);
  });

  it('maps a Prisma P2034 deadlock to ConflictError with a retry hint, writing no row', async () => {
    const spy = vi
      .spyOn(prisma, '$transaction')
      .mockRejectedValueOnce(Object.assign(new Error('deadlock'), { code: 'P2034' }));
    try {
      await expect(createCustomField(text({ name: 'cf_deadlock' }))).rejects.toMatchObject({
        name: 'ConflictError',
        message: 'concurrent modification — please retry',
      });
    } finally {
      spy.mockRestore();
    }

    expect(await prisma.customField.count({ where: { name: 'cf_deadlock' } })).toBe(0);
  });

  it.each(['Team', 'cf_', 'note', 'cf_has space'])(
    'rejects the bad name %j with ValidationError',
    async (name) => {
      await expect(createCustomField(text({ name }))).rejects.toBeInstanceOf(ValidationError);
    },
  );

  it('rejects an unknown productId with ValidationError and creates nothing', async () => {
    await expect(createCustomField(text({ productIds: [999999] }))).rejects.toBeInstanceOf(
      ValidationError,
    );

    expect(await prisma.customField.count()).toBe(0);
  });

  it('rejects a select field without options with ValidationError', async () => {
    await expect(createCustomField(select({ options: undefined }))).rejects.toBeInstanceOf(
      ValidationError,
    );
  });

  it('rejects options on a TEXT field with ValidationError', async () => {
    await expect(createCustomField(text({ options: [{ value: 'A' }] }))).rejects.toBeInstanceOf(
      ValidationError,
    );
  });

  it('rejects duplicate option values in the input and creates nothing', async () => {
    await expect(
      createCustomField(select({ options: [{ value: 'A' }, { value: 'A' }] })),
    ).rejects.toSatisfy((e) => e instanceof ValidationError || e instanceof ConflictError);

    expect(await prisma.customField.count()).toBe(0);
  });
});

describe('updateCustomField', () => {
  it('changes label, description, sortkey, isRequired and isActive', async () => {
    const f = await createCustomField(text());

    const u = await updateCustomField(f.id, {
      label: 'New',
      description: 'd',
      sortkey: 9,
      isRequired: true,
      isActive: false,
    });

    const row = await prisma.customField.findUniqueOrThrow({ where: { id: f.id } });
    expect([row.label, row.description, row.sortkey, row.isRequired, row.isActive]).toEqual([
      'New',
      'd',
      9,
      true,
      false,
    ]);
    expect([u.label, u.isActive]).toEqual(['New', false]);
  });

  it('leaves unspecified attributes untouched', async () => {
    const f = await createCustomField(text({ description: 'keep', sortkey: 4 }));

    await updateCustomField(f.id, { label: 'New' });

    const row = await prisma.customField.findUniqueOrThrow({ where: { id: f.id } });
    expect([row.description, row.sortkey, row.isRequired, row.isActive]).toEqual([
      'keep',
      4,
      false,
      true,
    ]);
  });

  it('clears the description when set to null', async () => {
    const f = await createCustomField(text({ description: 'x' }));

    const u = await updateCustomField(f.id, { description: null });

    expect(u.description).toBeNull();
  });

  it('replaces the product scope', async () => {
    const p1 = await createProduct('P1');
    const p2 = await createProduct('P2');
    const f = await createCustomField(text({ productIds: [p1.id] }));

    const u = await updateCustomField(f.id, { productIds: [p2.id] });

    expect(u.productIds).toEqual([p2.id]);
    expect(
      (await prisma.customFieldProduct.findMany({ where: { fieldId: f.id } })).map(
        (r) => r.productId,
      ),
    ).toEqual([p2.id]);
  });

  it('makes a scoped field global with an empty productIds', async () => {
    const p1 = await createProduct('P1');
    const f = await createCustomField(text({ productIds: [p1.id] }));

    await updateCustomField(f.id, { productIds: [] });

    expect(await prisma.customFieldProduct.count({ where: { fieldId: f.id } })).toBe(0);
  });

  it('leaves the scope alone when productIds is omitted', async () => {
    const p1 = await createProduct('P1');
    const f = await createCustomField(text({ productIds: [p1.id] }));

    await updateCustomField(f.id, { label: 'New' });

    expect(await prisma.customFieldProduct.count({ where: { fieldId: f.id } })).toBe(1);
  });

  it('rejects an unknown productId with ValidationError and keeps the old scope', async () => {
    const p1 = await createProduct('P1');
    const f = await createCustomField(text({ productIds: [p1.id] }));

    await expect(updateCustomField(f.id, { productIds: [999999] })).rejects.toBeInstanceOf(
      ValidationError,
    );

    expect(
      (await prisma.customFieldProduct.findMany({ where: { fieldId: f.id } })).map(
        (r) => r.productId,
      ),
    ).toEqual([p1.id]);
  });

  it('rejects a name change with ValidationError and keeps the name', async () => {
    const f = await createCustomField(text());

    await expect(updateCustomField(f.id, { name: 'cf_other' } as never)).rejects.toBeInstanceOf(
      ValidationError,
    );

    expect((await prisma.customField.findUniqueOrThrow({ where: { id: f.id } })).name).toBe(
      'cf_note',
    );
  });

  it('rejects a type change with ValidationError and keeps the type', async () => {
    const f = await createCustomField(text());

    await expect(updateCustomField(f.id, { type: 'DATE' } as never)).rejects.toBeInstanceOf(
      ValidationError,
    );

    expect((await prisma.customField.findUniqueOrThrow({ where: { id: f.id } })).type).toBe('TEXT');
  });

  it('rejects a label over 100 chars with ValidationError', async () => {
    const f = await createCustomField(text());

    await expect(updateCustomField(f.id, { label: 'x'.repeat(101) })).rejects.toBeInstanceOf(
      ValidationError,
    );
  });

  it('throws NotFoundError for an unknown id', async () => {
    await expect(updateCustomField(999999, { label: 'x' })).rejects.toBeInstanceOf(NotFoundError);
  });
});

describe('option management', () => {
  it('adds an option with value and sortkey', async () => {
    const f = await createCustomField(select());

    const o = await addCustomFieldOption(f.id, { value: 'C', sortkey: 9 });

    expect(o).toMatchObject({ fieldId: f.id, value: 'C', sortkey: 9, isActive: true });
    expect(await prisma.customFieldOption.count({ where: { fieldId: f.id } })).toBe(3);
  });

  it('defaults a new option sortkey to 0', async () => {
    const f = await createCustomField(select());

    expect((await addCustomFieldOption(f.id, { value: 'C' })).sortkey).toBe(0);
  });

  it('rejects a duplicate option value with ConflictError', async () => {
    const f = await createCustomField(select());

    await expect(addCustomFieldOption(f.id, { value: 'A' })).rejects.toBeInstanceOf(ConflictError);
  });

  it('rejects an empty option value with ValidationError', async () => {
    const f = await createCustomField(select());

    await expect(addCustomFieldOption(f.id, { value: '' })).rejects.toBeInstanceOf(ValidationError);
  });

  it.each(['TEXT', 'DATE', 'BOOLEAN'] as const)(
    'rejects adding an option to a %s field with ValidationError',
    async (type) => {
      const f = await createCustomField(text({ type }));

      await expect(addCustomFieldOption(f.id, { value: 'A' })).rejects.toBeInstanceOf(
        ValidationError,
      );
      expect(await prisma.customFieldOption.count()).toBe(0);
    },
  );

  it('throws NotFoundError when adding an option to an unknown field', async () => {
    await expect(addCustomFieldOption(999999, { value: 'A' })).rejects.toBeInstanceOf(
      NotFoundError,
    );
  });

  it('deactivates an option without deleting it', async () => {
    const f = await createCustomField(select());

    const o = await updateCustomFieldOption(f.id, f.options[0]!.id, { isActive: false });

    expect(o.isActive).toBe(false);
    expect(
      (await prisma.customFieldOption.findUniqueOrThrow({ where: { id: f.options[0]!.id } }))
        .isActive,
    ).toBe(false);
  });

  it('changes an option sortkey', async () => {
    const f = await createCustomField(select());

    await updateCustomFieldOption(f.id, f.options[0]!.id, { sortkey: 42 });

    expect(
      (await prisma.customFieldOption.findUniqueOrThrow({ where: { id: f.options[0]!.id } }))
        .sortkey,
    ).toBe(42);
  });

  it('rejects renaming an option value with ValidationError', async () => {
    const f = await createCustomField(select());

    await expect(
      updateCustomFieldOption(f.id, f.options[0]!.id, { value: 'Z' }),
    ).rejects.toBeInstanceOf(ValidationError);

    expect(
      (await prisma.customFieldOption.findUniqueOrThrow({ where: { id: f.options[0]!.id } })).value,
    ).toBe('A');
  });

  it('throws NotFoundError when updating an option that belongs to another field', async () => {
    const f = await createCustomField(select());
    const g = await createCustomField(select({ name: 'cf_other' }));

    await expect(
      updateCustomFieldOption(g.id, f.options[0]!.id, { isActive: false }),
    ).rejects.toBeInstanceOf(NotFoundError);
  });

  it('deletes an unused option', async () => {
    const f = await createCustomField(select());

    await removeCustomFieldOption(f.id, f.options[0]!.id);

    expect(await prisma.customFieldOption.count({ where: { fieldId: f.id } })).toBe(1);
  });

  it('rejects deleting an in-use option with ConflictError and keeps it', async () => {
    const f = await createCustomField(select());
    await useValue(f.id, f.options[0]!.id);

    await expect(removeCustomFieldOption(f.id, f.options[0]!.id)).rejects.toBeInstanceOf(
      ConflictError,
    );

    expect(await prisma.customFieldOption.count({ where: { fieldId: f.id } })).toBe(2);
  });

  it('throws NotFoundError when deleting an unknown option', async () => {
    const f = await createCustomField(select());

    await expect(removeCustomFieldOption(f.id, 999999)).rejects.toBeInstanceOf(NotFoundError);
  });
});

describe('removeCustomField', () => {
  it('deletes an unused field together with its options and scope rows', async () => {
    const p1 = await createProduct('P1');
    const f = await createCustomField(select({ productIds: [p1.id] }));

    await removeCustomField(f.id);

    expect(await prisma.customField.count()).toBe(0);
    expect(await prisma.customFieldOption.count()).toBe(0);
    expect(await prisma.customFieldProduct.count()).toBe(0);
  });

  it('rejects deleting a field that has values with ConflictError and keeps everything', async () => {
    const f = await createCustomField(select());
    await useValue(f.id, f.options[0]!.id);

    await expect(removeCustomField(f.id)).rejects.toBeInstanceOf(ConflictError);

    expect(await prisma.customField.count()).toBe(1);
    expect(await prisma.customFieldOption.count()).toBe(2);
  });

  it('rejects deleting a TEXT field that has a value with ConflictError', async () => {
    const f = await createCustomField(text());
    await useValue(f.id);

    await expect(removeCustomField(f.id)).rejects.toBeInstanceOf(ConflictError);
  });

  it('throws NotFoundError for an unknown id', async () => {
    await expect(removeCustomField(999999)).rejects.toBeInstanceOf(NotFoundError);
  });
});

describe('listCustomFields and listApplicableCustomFields', () => {
  it('lists only active fields by default, ordered by sortkey then id', async () => {
    await createCustomField(text({ name: 'cf_b', sortkey: 2 }));
    await createCustomField(text({ name: 'cf_a', sortkey: 1 }));
    const off = await createCustomField(text({ name: 'cf_off2' }));
    await updateCustomField(off.id, { isActive: false });

    expect((await listCustomFields()).map((f) => f.name)).toEqual(['cf_a', 'cf_b']);
  });

  it('includes inactive fields with includeInactive', async () => {
    const f = await createCustomField(text({ name: 'cf_off' }));
    await updateCustomField(f.id, { isActive: false });

    expect((await listCustomFields({ includeInactive: true })).map((x) => x.name)).toEqual([
      'cf_off',
    ]);
  });

  it('returns options and productIds on each listed field', async () => {
    const p1 = await createProduct('P1');
    await createCustomField(select({ productIds: [p1.id] }));

    const [f] = await listCustomFields();

    expect(f!.productIds).toEqual([p1.id]);
    expect(f!.options.map((o) => o.value)).toEqual(['A', 'B']);
  });

  it('applicable: returns global and matching scoped fields, excludes other products and inactive', async () => {
    const p1 = await createProduct('P1');
    const p2 = await createProduct('P2');
    await createCustomField(text({ name: 'cf_global' }));
    await createCustomField(text({ name: 'cf_p1', productIds: [p1.id] }));
    await createCustomField(text({ name: 'cf_p2', productIds: [p2.id] }));
    const off = await createCustomField(text({ name: 'cf_off' }));
    await updateCustomField(off.id, { isActive: false });

    const names = (await listApplicableCustomFields(p1.id)).map((f) => f.name).sort();

    expect(names).toEqual(['cf_global', 'cf_p1']);
  });
});

describe('definition cache', () => {
  it('returns every field including inactive ones, with options and productIds', async () => {
    const p1 = await createProduct('P1');
    const f = await createCustomField(select({ productIds: [p1.id] }));
    await updateCustomField(f.id, { isActive: false });

    const defs = await loadDefinitions();

    expect(defs).toHaveLength(1);
    expect(defs[0]).toMatchObject({ name: 'cf_team', isActive: false, productIds: [p1.id] });
    expect(defs[0]!.options.map((o) => o.value)).toEqual(['A', 'B']);
  });

  it('serves a second loadDefinitions() from the cache (a direct DB write is not seen)', async () => {
    await loadDefinitions();
    await prisma.customField.create({ data: { name: 'cf_sneaky', label: 'S', type: 'TEXT' } });

    expect(await loadDefinitions()).toHaveLength(0);
  });

  it('reloads from the DB after the 30s TTL even without invalidate()', async () => {
    await loadDefinitions();
    await prisma.customField.create({ data: { name: 'cf_late', label: 'L', type: 'TEXT' } });

    vi.useFakeTimers({ toFake: ['Date'] });
    try {
      // Within the TTL the cache is still served.
      vi.setSystemTime(Date.now() + 29_000);
      expect((await loadDefinitions()).map((f) => f.name)).not.toContain('cf_late');

      // Past the TTL the definitions reload from the DB without invalidate().
      vi.setSystemTime(Date.now() + 2_000);
      expect((await loadDefinitions()).map((f) => f.name)).toContain('cf_late');
    } finally {
      vi.useRealTimers();
    }
  });

  it('returns fresh state after invalidate()', async () => {
    await loadDefinitions();
    await prisma.customField.create({ data: { name: 'cf_sneaky', label: 'S', type: 'TEXT' } });

    invalidate();

    expect((await loadDefinitions()).map((f) => f.name)).toEqual(['cf_sneaky']);
  });

  it('invalidates after createCustomField', async () => {
    await loadDefinitions();

    await createCustomField(text());

    expect((await loadDefinitions()).map((f) => f.name)).toEqual(['cf_note']);
  });

  it('invalidates after updateCustomField', async () => {
    const f = await createCustomField(text());
    await loadDefinitions();

    await updateCustomField(f.id, { label: 'Renamed' });

    expect((await loadDefinitions())[0]!.label).toBe('Renamed');
  });

  it('invalidates after addCustomFieldOption', async () => {
    const f = await createCustomField(select());
    await loadDefinitions();

    await addCustomFieldOption(f.id, { value: 'C' });

    expect((await loadDefinitions())[0]!.options.map((o) => o.value)).toContain('C');
  });

  it('invalidates after updateCustomFieldOption', async () => {
    const f = await createCustomField(select());
    await loadDefinitions();

    await updateCustomFieldOption(f.id, f.options[0]!.id, { isActive: false });

    expect((await loadDefinitions())[0]!.options.find((o) => o.value === 'A')!.isActive).toBe(
      false,
    );
  });

  it('invalidates after removeCustomFieldOption', async () => {
    const f = await createCustomField(select());
    await loadDefinitions();

    await removeCustomFieldOption(f.id, f.options[0]!.id);

    expect((await loadDefinitions())[0]!.options.map((o) => o.value)).toEqual(['B']);
  });

  it('invalidates after removeCustomField', async () => {
    const f = await createCustomField(text());
    await loadDefinitions();

    await removeCustomField(f.id);

    expect(await loadDefinitions()).toEqual([]);
  });

  it('does not leave a stale cache when a write fails validation but a later one succeeds', async () => {
    await loadDefinitions();
    await expect(createCustomField(text({ name: 'BAD' }))).rejects.toBeInstanceOf(ValidationError);

    await createCustomField(text());

    expect((await loadDefinitions()).map((f) => f.name)).toEqual(['cf_note']);
  });
});
