/**
 * M2 task 24. Contract for the builder (no implementation exists yet):
 * `packages/shared/src/schemas/fieldValues.ts`, re-exported from the package index, exports:
 * - `EDITABLE_FIELD_NAMES`: the six Bugzilla editvalues.cgi fields typezilla administers:
 *   'status', 'resolution', 'severity', 'priority', 'platform', 'os' (platform maps to Bug.hardware).
 * - `editableFieldNameSchema`: accepts exactly those names.
 * - `fieldValueInputSchema`: { value, sortkey?, isActive?, visibilityValue? } for creating/updating
 *   a field value. `value` is a non-empty string of at most 64 chars; `sortkey` a non-negative
 *   integer; `isActive` a boolean defaulting to true; `visibilityValue` a string or null defaulting
 *   to null (the value is only offered when the controlling value of the same field is selected).
 */
import { describe, expect, it } from 'vitest';
import {
  EDITABLE_FIELD_NAMES,
  editableFieldNameSchema,
  fieldValueInputSchema,
} from '@typezilla/shared';

describe('EDITABLE_FIELD_NAMES', () => {
  it('contains exactly the six administered fields', () => {
    expect([...EDITABLE_FIELD_NAMES].sort()).toEqual(
      ['os', 'platform', 'priority', 'resolution', 'severity', 'status'],
    );
  });
});

describe('editableFieldNameSchema', () => {
  it.each(['status', 'resolution', 'severity', 'priority', 'platform', 'os'])(
    'accepts %s',
    (name) => {
      expect(editableFieldNameSchema.safeParse(name).success).toBe(true);
    },
  );

  it.each(['summary', 'keywords', 'bug_status', 'platforms', 'OS', ''])('rejects %s', (name) => {
    expect(editableFieldNameSchema.safeParse(name).success).toBe(false);
  });
});

describe('fieldValueInputSchema', () => {
  it('accepts a minimal input and applies the defaults', () => {
    const parsed = fieldValueInputSchema.safeParse({ value: 'critical' });
    expect(parsed.success).toBe(true);
    if (parsed.success) {
      expect(parsed.data).toEqual({
        value: 'critical',
        sortkey: 0,
        isActive: true,
        visibilityValue: null,
      });
    }
  });

  it('accepts a fully specified input', () => {
    expect(
      fieldValueInputSchema.safeParse({
        value: 'critical',
        sortkey: 500,
        isActive: false,
        visibilityValue: 'confirmed',
      }).success,
    ).toBe(true);
  });

  it('accepts a visibilityValue of null', () => {
    expect(fieldValueInputSchema.safeParse({ value: 'x', visibilityValue: null }).success).toBe(
      true,
    );
  });

  it('rejects an empty value', () => {
    expect(fieldValueInputSchema.safeParse({ value: '' }).success).toBe(false);
  });

  it('rejects a value longer than 64 chars', () => {
    expect(fieldValueInputSchema.safeParse({ value: 'a'.repeat(65) }).success).toBe(false);
  });

  it('rejects a non-string value', () => {
    expect(fieldValueInputSchema.safeParse({ value: 7 }).success).toBe(false);
  });

  it('rejects a non-integer sortkey', () => {
    expect(fieldValueInputSchema.safeParse({ value: 'x', sortkey: 1.5 }).success).toBe(false);
  });

  it('rejects a negative sortkey', () => {
    expect(fieldValueInputSchema.safeParse({ value: 'x', sortkey: -1 }).success).toBe(false);
  });

  it('rejects a non-boolean isActive', () => {
    expect(fieldValueInputSchema.safeParse({ value: 'x', isActive: 'yes' }).success).toBe(false);
  });

  it('rejects a non-string, non-null visibilityValue', () => {
    expect(fieldValueInputSchema.safeParse({ value: 'x', visibilityValue: 12 }).success).toBe(
      false,
    );
  });
});
