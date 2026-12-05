/**
 * M3 Wave B task 9. Contract for the builder: `packages/shared/src/schemas/customFields.ts` exports
 *
 *   type FieldDef = { id: number; name: string; type: CustomFieldType; isRequired: boolean; isActive: boolean;
 *                     productIds: number[]; options: { value: string; isActive: boolean }[] };
 *   buildCustomFieldsSchema(defs: FieldDef[], opts: { productId: number; mode: 'create' | 'update';
 *     stored?: Record<string, unknown> }) -> z.ZodObject (`.strict()`), pure and database-free.
 *
 * Semantics specified here:
 * - Only fields applicable to `opts.productId` (global or scoped to it) appear in the object; a value
 *   for any other name is an unknown key and rejected (`.strict()`).
 * - Values: TEXT string (max 65,535 chars, the `valueText` column bound), SELECT/MULTI_SELECT option
 *   values from ACTIVE options only, DATE `YYYY-MM-DD`, BOOLEAN boolean. `null` means "clear"
 *   (update mode; in create mode an optional field may be null).
 * - Create mode: fields with `isRequired` and applicable must be present AND non-empty ('' for TEXT
 *   and [] for MULTI_SELECT are rejected). Inactive fields are absent (a value for them is rejected
 *   as unknown).
 * - Update mode: everything optional; `null` (or `''`/`[]`) clears. A required field may not be
 *   explicitly cleared (the failure names the field via the issue path); omitting it is fine.
 *   An inactive field accepts only `null` (clearable, not settable).
 * - `opts.stored` (update mode only) carries the values currently stored on the bug: option values
 *   in it stay acceptable even when the option is now deactivated (keeps and clears work; newly
 *   setting a deactivated option fails). Ignored in create mode.
 */
import { describe, expect, it } from 'vitest';
import { buildCustomFieldsSchema, type FieldDef } from '@typezilla/shared';

const field = (over: Partial<FieldDef> = {}): FieldDef => ({
  id: 1,
  name: 'cf_x',
  type: 'TEXT',
  isRequired: false,
  isActive: true,
  productIds: [],
  options: [],
  ...over,
});

const text = field({ id: 1, name: 'cf_text' });
const team = field({
  id: 2,
  name: 'cf_team',
  type: 'SELECT',
  options: [
    { value: 'A', isActive: true },
    { value: 'B', isActive: true },
    { value: 'C', isActive: false },
  ],
});
const tags = field({
  id: 3,
  name: 'cf_tags',
  type: 'MULTI_SELECT',
  options: [
    { value: 'X', isActive: true },
    { value: 'Y', isActive: true },
  ],
});
const due = field({ id: 4, name: 'cf_due', type: 'DATE' });
const flag = field({ id: 5, name: 'cf_flag', type: 'BOOLEAN' });
const all = [text, team, tags, due, flag];

const create = (defs: FieldDef[] = all, productId = 1) =>
  buildCustomFieldsSchema(defs, { productId, mode: 'create' });
const update = (defs: FieldDef[] = all, productId = 1) =>
  buildCustomFieldsSchema(defs, { productId, mode: 'update' });

describe('buildCustomFieldsSchema: per-type acceptance', () => {
  it('accepts a string for TEXT', () => {
    expect(create().safeParse({ cf_text: 'hello' }).success).toBe(true);
  });

  it('rejects a non-string for TEXT', () => {
    expect(create().safeParse({ cf_text: 42 }).success).toBe(false);
  });

  it('accepts an active option value for SELECT', () => {
    expect(create().safeParse({ cf_team: 'B' }).success).toBe(true);
  });

  it('rejects a SELECT value that is not one of the options', () => {
    expect(create().safeParse({ cf_team: 'Z' }).success).toBe(false);
  });

  it('rejects an inactive option value for SELECT', () => {
    expect(create().safeParse({ cf_team: 'C' }).success).toBe(false);
  });

  it('accepts an array of active option values for MULTI_SELECT', () => {
    expect(create().safeParse({ cf_tags: ['X', 'Y'] }).success).toBe(true);
  });

  it('accepts an empty array for MULTI_SELECT', () => {
    expect(create().safeParse({ cf_tags: [] }).success).toBe(true);
  });

  it('rejects a MULTI_SELECT array containing an unknown option value', () => {
    expect(create().safeParse({ cf_tags: ['X', 'Z'] }).success).toBe(false);
  });

  it('rejects a bare string for MULTI_SELECT', () => {
    expect(create().safeParse({ cf_tags: 'X' }).success).toBe(false);
  });

  it('accepts a YYYY-MM-DD string for DATE', () => {
    expect(create().safeParse({ cf_due: '2024-06-15' }).success).toBe(true);
  });

  it('rejects an impossible calendar date for DATE', () => {
    expect(create().safeParse({ cf_due: '2024-13-01' }).success).toBe(false);
  });

  it('rejects a non-ISO date format for DATE', () => {
    expect(create().safeParse({ cf_due: '06/15/2024' }).success).toBe(false);
  });

  it('accepts true and false for BOOLEAN', () => {
    expect(create().safeParse({ cf_flag: true }).success).toBe(true);
    expect(create().safeParse({ cf_flag: false }).success).toBe(true);
  });

  it('rejects a non-boolean for BOOLEAN', () => {
    expect(create().safeParse({ cf_flag: 'yes' }).success).toBe(false);
    expect(create().safeParse({ cf_flag: 1 }).success).toBe(false);
  });
});

describe('buildCustomFieldsSchema: TEXT length bound', () => {
  it('accepts a 65535-character TEXT value (the valueText column bound)', () => {
    expect(create().safeParse({ cf_text: 'a'.repeat(65535) }).success).toBe(true);
  });

  it('rejects a longer TEXT value', () => {
    expect(create().safeParse({ cf_text: 'a'.repeat(65536) }).success).toBe(false);
    expect(update().safeParse({ cf_text: 'a'.repeat(65536) }).success).toBe(false);
  });
});

describe('buildCustomFieldsSchema: .strict()', () => {
  it('rejects an unknown field name in create mode', () => {
    expect(create().safeParse({ cf_bogus: 'x' }).success).toBe(false);
  });

  it('rejects an unknown field name in update mode', () => {
    expect(update().safeParse({ cf_bogus: 'x' }).success).toBe(false);
  });

  it('rejects a non-custom key that collides with a built-in name', () => {
    expect(create().safeParse({ summary: 'x' }).success).toBe(false);
  });

  it('accepts an empty object in create mode when nothing is required', () => {
    expect(create().safeParse({}).success).toBe(true);
  });
});

describe('buildCustomFieldsSchema: required in create mode only', () => {
  const required = field({ id: 6, name: 'cf_req', isRequired: true });

  it('rejects create input that omits a required applicable field', () => {
    expect(create([...all, required]).safeParse({ cf_text: 'x' }).success).toBe(false);
  });

  it('accepts create input that provides the required field', () => {
    const r = create([...all, required]).safeParse({ cf_req: 'x' });
    expect(r.success).toBe(true);
  });

  it('accepts update input that omits the required field', () => {
    expect(update([...all, required]).safeParse({}).success).toBe(true);
  });

  it('accepts a value for the required field in update mode', () => {
    expect(update([...all, required]).safeParse({ cf_req: 'x' }).success).toBe(true);
  });

  it('does not require a field scoped away from the product', () => {
    const away = field({ id: 7, name: 'cf_away', isRequired: true, productIds: [2] });
    expect(create([...all, away]).safeParse({}).success).toBe(true);
  });
});

describe('buildCustomFieldsSchema: required fields reject empty clears in create mode', () => {
  const reqText = field({ id: 20, name: 'cf_req_text', isRequired: true });
  const reqMulti = field({
    id: 21,
    name: 'cf_req_multi',
    type: 'MULTI_SELECT',
    isRequired: true,
    options: [{ value: 'X', isActive: true }],
  });

  it('rejects an empty string for a required TEXT in create mode', () => {
    expect(create([reqText]).safeParse({ cf_req_text: '' }).success).toBe(false);
  });

  it('rejects an empty array for a required MULTI_SELECT in create mode', () => {
    expect(create([reqMulti]).safeParse({ cf_req_multi: [] }).success).toBe(false);
  });

  it('still accepts an empty string as a clear for an optional TEXT in update mode', () => {
    expect(update([text]).safeParse({ cf_text: '' }).success).toBe(true);
  });

  it('still accepts an empty array as a clear for an optional MULTI_SELECT in update mode', () => {
    expect(update([tags]).safeParse({ cf_tags: [] }).success).toBe(true);
  });
});

describe('buildCustomFieldsSchema: required fields cannot be cleared in update mode', () => {
  const reqText = field({ id: 30, name: 'cf_req_text', isRequired: true });
  const reqMulti = field({
    id: 31,
    name: 'cf_req_multi',
    type: 'MULTI_SELECT',
    isRequired: true,
    options: [{ value: 'X', isActive: true }],
  });
  const reqDate = field({ id: 32, name: 'cf_req_due', type: 'DATE', isRequired: true });
  const defs = [reqText, reqMulti, reqDate];

  const cleared = (input: Record<string, unknown>, name: string) => {
    const r = update(defs).safeParse(input);
    expect(r.success).toBe(false);
    // The failure names the offending field, so the repository can map it to a ValidationError.
    expect(r.error!.issues[0].path[0]).toBe(name);
  };

  it('rejects null for a required single-valued field, naming the field', () => {
    cleared({ cf_req_text: null }, 'cf_req_text');
  });

  it('rejects an empty string for a required TEXT (an explicit clear), naming the field', () => {
    cleared({ cf_req_text: '' }, 'cf_req_text');
  });

  it('rejects null for a required DATE, naming the field', () => {
    cleared({ cf_req_due: null }, 'cf_req_due');
  });

  it('rejects null for a required MULTI_SELECT, naming the field', () => {
    cleared({ cf_req_multi: null }, 'cf_req_multi');
  });

  it('rejects an empty array for a required MULTI_SELECT, naming the field', () => {
    cleared({ cf_req_multi: [] }, 'cf_req_multi');
  });

  it('accepts update input that omits the required fields', () => {
    expect(update(defs).safeParse({}).success).toBe(true);
  });

  it('accepts update input that sets the required fields', () => {
    expect(
      update(defs).safeParse({ cf_req_text: 'x', cf_req_multi: ['X'], cf_req_due: '2024-06-15' })
        .success,
    ).toBe(true);
  });
});

describe('buildCustomFieldsSchema: null clears in update mode', () => {
  it.each(['cf_text', 'cf_team', 'cf_due', 'cf_flag'] as const)('accepts null for %s', (name) => {
    expect(update().safeParse({ [name]: null }).success).toBe(true);
  });

  it('accepts null for MULTI_SELECT', () => {
    expect(update().safeParse({ cf_tags: null }).success).toBe(true);
  });

  it('accepts null for an optional TEXT field in create mode (treated as unset)', () => {
    expect(create().safeParse({ cf_text: null }).success).toBe(true);
  });
});

describe('buildCustomFieldsSchema: product scoping', () => {
  const scoped = field({ id: 8, name: 'cf_scoped', productIds: [2] });

  it('accepts a field scoped to the schema product', () => {
    const defs = [field({ id: 8, name: 'cf_scoped', productIds: [1, 2] })];
    expect(create(defs).safeParse({ cf_scoped: 'x' }).success).toBe(true);
  });

  it('rejects a value for a field scoped away from the schema product', () => {
    expect(create([scoped]).safeParse({ cf_scoped: 'x' }).success).toBe(false);
  });

  it('rejects a value for a field scoped away from the schema product in update mode', () => {
    expect(update([scoped]).safeParse({ cf_scoped: 'x' }).success).toBe(false);
  });
});

describe('buildCustomFieldsSchema: stored option values in update mode (deactivated options)', () => {
  const team = field({
    id: 40,
    name: 'cf_team',
    type: 'SELECT',
    options: [
      { value: 'A', isActive: true },
      { value: 'C', isActive: false },
    ],
  });
  const tags = field({
    id: 41,
    name: 'cf_tags',
    type: 'MULTI_SELECT',
    options: [
      { value: 'X', isActive: true },
      { value: 'Z', isActive: false },
    ],
  });
  const defs = [team, tags];
  const updateWith = (stored: Record<string, unknown>) =>
    buildCustomFieldsSchema(defs, { productId: 1, mode: 'update', stored });

  it('accepts keeping a stored inactive SELECT value in update mode', () => {
    expect(updateWith({ cf_team: 'C' }).safeParse({ cf_team: 'C' }).success).toBe(true);
  });

  it('accepts a stored inactive value kept in a MULTI_SELECT list', () => {
    expect(updateWith({ cf_tags: ['X', 'Z'] }).safeParse({ cf_tags: ['X', 'Z'] }).success).toBe(
      true,
    );
  });

  it('accepts clearing a stored inactive value', () => {
    expect(updateWith({ cf_team: 'C' }).safeParse({ cf_team: null }).success).toBe(true);
    expect(updateWith({ cf_tags: ['Z'] }).safeParse({ cf_tags: [] }).success).toBe(true);
  });

  it('rejects newly setting an inactive option that is not stored', () => {
    expect(updateWith({ cf_team: 'A' }).safeParse({ cf_team: 'C' }).success).toBe(false);
    expect(updateWith({ cf_tags: ['X'] }).safeParse({ cf_tags: ['Z'] }).success).toBe(false);
  });

  it('ignores stored values in create mode (inactive options stay rejected)', () => {
    const create = buildCustomFieldsSchema(defs, {
      productId: 1,
      mode: 'create',
      stored: { cf_team: 'C' },
    });
    expect(create.safeParse({ cf_team: 'C' }).success).toBe(false);
  });
});

describe('buildCustomFieldsSchema: inactive fields', () => {
  const off = field({ id: 9, name: 'cf_off', isActive: false });

  it('rejects a value for an inactive field in create mode', () => {
    expect(create([off]).safeParse({ cf_off: 'x' }).success).toBe(false);
  });

  it('accepts null for an inactive field in update mode (clearable)', () => {
    expect(update([off]).safeParse({ cf_off: null }).success).toBe(true);
  });

  it('rejects a non-null value for an inactive field in update mode (not settable)', () => {
    expect(update([off]).safeParse({ cf_off: 'x' }).success).toBe(false);
  });
});
