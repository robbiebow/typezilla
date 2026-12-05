/**
 * Unit tests for the pure form helper `apps/web/src/lib/customFields.ts`.
 * (M3 review MAJOR 4: the edit path must be able to clear values and set boolean false.)
 *
 * Contract for `customFieldsFromForm(form, defs, opts?)`:
 * - `opts.mode` is `'create'` (default) or `'update'`.
 * - Create mode (unchanged): only set values are sent — empty inputs and unchecked
 *   checkboxes are omitted.
 * - Update mode: a cleared text/date/select/multi input is sent as `null` (clear), while a
 *   field absent from the form is left untouched; an unchecked boolean is sent as `false`
 *   when it was previously set (its value appears in `opts.current`) or is marked present in
 *   the form (a hidden `cf_x__present` marker); otherwise the boolean is omitted (stays
 *   "never set").
 * - Multi-select inputs are comma-separated; values are trimmed.
 */
import { describe, expect, it } from 'vitest';
import { customFieldsFromForm, type CustomFieldDef } from '../src/lib/customFields';

const defs: CustomFieldDef[] = [
  {
    id: 1,
    name: 'cf_text',
    label: 'Text',
    type: 'TEXT',
    isRequired: false,
    isActive: true,
    productIds: [],
    options: [],
  },
  {
    id: 2,
    name: 'cf_due',
    label: 'Due',
    type: 'DATE',
    isRequired: false,
    isActive: true,
    productIds: [],
    options: [],
  },
  {
    id: 3,
    name: 'cf_team',
    label: 'Team',
    type: 'SELECT',
    isRequired: false,
    isActive: true,
    productIds: [],
    options: [{ id: 31, value: 'A', isActive: true }],
  },
  {
    id: 4,
    name: 'cf_tags',
    label: 'Tags',
    type: 'MULTI_SELECT',
    isRequired: false,
    isActive: true,
    productIds: [],
    options: [
      { id: 41, value: 'X', isActive: true },
      { id: 42, value: 'Y', isActive: true },
    ],
  },
  {
    id: 5,
    name: 'cf_flag',
    label: 'Flag',
    type: 'BOOLEAN',
    isRequired: false,
    isActive: true,
    productIds: [],
    options: [],
  },
];

const form = (entries: Record<string, string>) => {
  const fd = new FormData();
  for (const [name, value] of Object.entries(entries)) fd.append(name, value);
  return fd;
};

describe('customFieldsFromForm: create mode (default, unchanged)', () => {
  it('sends only set values and omits empty inputs', () => {
    expect(
      customFieldsFromForm(form({ cf_text: '', cf_due: '', cf_team: '', cf_tags: '' }), defs),
    ).toEqual({});
  });

  it('sends a checked boolean as true and omits an unchecked one', () => {
    expect(customFieldsFromForm(form({ cf_flag: '1' }), defs)).toEqual({ cf_flag: true });
    expect(customFieldsFromForm(form({}), defs)).toEqual({});
  });

  it('splits multi-select values and trims them', () => {
    expect(customFieldsFromForm(form({ cf_tags: 'X, Y' }), defs)).toEqual({ cf_tags: ['X', 'Y'] });
  });
});

describe('customFieldsFromForm: update mode sends null for cleared inputs', () => {
  const update = (fd: FormData, current?: Record<string, unknown>) =>
    customFieldsFromForm(fd, defs, { mode: 'update', current });

  it('sends null for a cleared text input', () => {
    expect(update(form({ cf_text: '' }))).toEqual({ cf_text: null });
  });

  it('sends null for a cleared date input', () => {
    expect(update(form({ cf_due: '  ' }))).toEqual({ cf_due: null });
  });

  it('sends null for a cleared select input', () => {
    expect(update(form({ cf_team: '' }))).toEqual({ cf_team: null });
  });

  it('sends null for a cleared multi-select input', () => {
    expect(update(form({ cf_tags: '' }))).toEqual({ cf_tags: null });
  });

  it('still sends the set values', () => {
    expect(
      update(form({ cf_text: 'hi', cf_due: '2024-06-15', cf_team: 'A', cf_tags: 'X,Y' })),
    ).toEqual({
      cf_text: 'hi',
      cf_due: '2024-06-15',
      cf_team: 'A',
      cf_tags: ['X', 'Y'],
    });
  });
});

describe('customFieldsFromForm: update mode booleans', () => {
  const update = (fd: FormData, current?: Record<string, unknown>) =>
    customFieldsFromForm(fd, defs, { mode: 'update', current });

  it('sends true for a checked boolean', () => {
    expect(update(form({ cf_flag: '1' }))).toEqual({ cf_flag: true });
  });

  it('sends false for an unchecked boolean that is present in the form (presence marker)', () => {
    expect(update(form({ cf_flag__present: '1' }))).toEqual({ cf_flag: false });
  });

  it('sends false for an unchecked boolean that was previously set (current value)', () => {
    expect(update(form({}), { cf_flag: true })).toEqual({ cf_flag: false });
    expect(update(form({}), { cf_flag: false })).toEqual({ cf_flag: false });
  });

  it('omits an unchecked boolean that was never set and is not present in the form', () => {
    expect(update(form({}), { cf_flag: null })).toEqual({});
    expect(update(form({}))).toEqual({});
  });
});
