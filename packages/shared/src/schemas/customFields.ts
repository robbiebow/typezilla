import { z } from 'zod';

/** Bugzilla-style custom field name: `cf_` plus 1-60 lowercase letters, digits or underscores. */
export const customFieldNameSchema = z
  .string()
  .regex(
    /^cf_[a-z0-9_]{1,60}$/,
    'name must be cf_ followed by 1-60 lowercase letters, digits or underscores',
  );

export const CUSTOM_FIELD_TYPES = [
  'TEXT',
  'LARGE_TEXT',
  'SELECT',
  'MULTI_SELECT',
  'DATE',
  'BOOLEAN',
  'BUG_ID',
  'BUG_URLS',
] as const;
export const customFieldTypeSchema = z.enum(CUSTOM_FIELD_TYPES);
export type CustomFieldType = z.infer<typeof customFieldTypeSchema>;

const SELECT_TYPES: readonly CustomFieldType[] = ['SELECT', 'MULTI_SELECT'];

export const customFieldOptionInputSchema = z
  .object({
    value: z.string().min(1).max(100),
    sortkey: z.number().int().optional(),
  })
  .strict();

export type CustomFieldOptionInput = z.input<typeof customFieldOptionInputSchema>;

/** Admin input for a custom field: options are required for select types and forbidden otherwise. */
export const customFieldInputSchema = z
  .object({
    name: customFieldNameSchema,
    label: z.string().min(1).max(100),
    type: customFieldTypeSchema,
    description: z.string().max(255).optional(),
    sortkey: z.number().int().optional(),
    isRequired: z.boolean().optional(),
    enterBug: z.boolean().optional(),
    isMailhead: z.boolean().optional(),
    isBuglist: z.boolean().optional(),
    visibilityFieldId: z.number().int().nullable().optional(),
    // Bugzilla 5.2: fielddefs.value_field_id references fielddefs(id) — a select FIELD.
    valueFieldId: z.number().int().nullable().optional(),
    // Controller option ids that show this field (5.2 fielddefs_visibility_values).
    visibilityValues: z.array(z.number().int()).optional(),
    productIds: z.array(z.number().int()).optional(),
    options: z.array(customFieldOptionInputSchema).optional(),
  })
  .strict()
  .refine(
    (v) => !SELECT_TYPES.includes(v.type) || (v.options !== undefined && v.options.length > 0),
    {
      message: 'options are required for select types',
    },
  )
  .refine((v) => SELECT_TYPES.includes(v.type) || v.options === undefined, {
    message: 'options are not allowed for this type',
  });

export type CustomFieldInput = z.input<typeof customFieldInputSchema>;

// ── runtime schema builder (M3 Wave B) ───────────────────────────────────────

/** Plain-data field definition, so the builder is unit-testable without a database. */
export type FieldDef = {
  id: number;
  name: string;
  type: CustomFieldType;
  isRequired: boolean;
  isActive: boolean;
  /** Shown on the bug entry form (fielddefs.enter_bug); absent means true. */
  enterBug?: boolean;
  productIds: number[];
  options: { value: string; isActive: boolean }[];
};

/** A `YYYY-MM-DD` string that names a real calendar date. */
const isoDay = z.string().refine((v) => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(v)) return false;
  const d = new Date(`${v}T00:00:00.000Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().startsWith(v);
}, 'must be a YYYY-MM-DD date');

/** Enum of the ACTIVE option values plus any values already stored on the bug; a field with none rejects every value. */
function optionValueSchema(def: FieldDef, extraAllowed: string[] = []) {
  const values = [
    ...new Set([...def.options.filter((o) => o.isActive).map((o) => o.value), ...extraAllowed]),
  ];
  if (values.length === 0) return z.string().refine(() => false, 'no active options');
  return z.enum(values as [string, ...string[]]);
}

/** An absolute http(s) URL. */
const httpUrl = z.string().refine((v) => {
  try {
    return ['http:', 'https:'].includes(new URL(v).protocol);
  } catch {
    return false;
  }
}, 'must be an http(s) URL');

/**
 * Bound for TEXT values: `valueText` is a MySQL TEXT column (65,535 bytes), so 65,535
 * characters is the documented bound (slightly conservative for multi-byte text, whose
 * byte length can exceed the column sooner).
 */
const TEXT_MAX = 65535;

function fieldValueSchema(
  def: FieldDef,
  opts: { nonEmpty: boolean; extraOptions: string[] },
): z.ZodType {
  switch (def.type) {
    case 'TEXT': {
      const s = z.string().max(TEXT_MAX);
      return opts.nonEmpty ? s.min(1) : s;
    }
    case 'LARGE_TEXT':
      return opts.nonEmpty ? z.string().min(1) : z.string();
    case 'DATE':
      return isoDay;
    case 'BOOLEAN':
      return z.boolean();
    case 'BUG_ID':
      return z.number().int().positive();
    case 'BUG_URLS': {
      const list = z.array(httpUrl);
      return opts.nonEmpty ? list.min(1) : list;
    }
    case 'SELECT':
      return optionValueSchema(def, opts.extraOptions);
    case 'MULTI_SELECT': {
      const list = z.array(optionValueSchema(def, opts.extraOptions));
      return opts.nonEmpty ? list.min(1) : list;
    }
  }
}

/** True when a parsed update value explicitly clears the field (deletes its rows). */
function isClear(def: FieldDef, value: unknown): boolean {
  if (value === null) return true;
  if (def.type === 'TEXT' || def.type === 'LARGE_TEXT') return value === '';
  if (def.type === 'MULTI_SELECT' || def.type === 'BUG_URLS')
    return Array.isArray(value) && value.length === 0;
  return false;
}

/**
 * Builds the strict per-request Zod object for a bug's `customFields` input.
 * Only fields applicable to `productId` appear; anything else is an unknown key.
 * Create mode requires the required fields (with a non-empty value); update mode makes
 * everything optional, with `null` (or `''`/`[]`) clearing. A required field may not be
 * explicitly cleared in update mode — omitting it stays fine. An inactive field is absent
 * in create mode and accepts only `null` in update mode (clearable, not settable).
 * `opts.stored` (update mode only) carries the values currently stored on the bug, so a
 * save that keeps a stored-but-deactivated option value works while newly setting one fails.
 */
export function buildCustomFieldsSchema(
  defs: FieldDef[],
  opts: { productId: number; mode: 'create' | 'update'; stored?: Record<string, unknown> },
): z.ZodObject<z.ZodRawShape> {
  const shape: Record<string, z.ZodType> = {};
  // Option values already stored on the bug stay acceptable in update mode even when
  // the option has since been deactivated (keeps and clears work; new sets do not).
  const storedOptions = (name: string): string[] => {
    if (opts.mode !== 'update') return [];
    const v = opts.stored?.[name];
    return (Array.isArray(v) ? v : v == null ? [] : [v]).filter(
      (x): x is string => typeof x === 'string',
    );
  };
  for (const def of defs) {
    const applicable = def.productIds.length === 0 || def.productIds.includes(opts.productId);
    if (!applicable) continue;
    // Fields off the entry form (enter_bug=false) are settable only after the bug exists.
    if (opts.mode === 'create' && def.enterBug === false) continue;
    if (!def.isActive) {
      if (opts.mode === 'update') shape[def.name] = z.null().optional();
      continue;
    }
    const required = opts.mode === 'create' && def.isRequired;
    const value = fieldValueSchema(def, {
      nonEmpty: required,
      extraOptions: storedOptions(def.name),
    });
    shape[def.name] = required
      ? value
      : def.isRequired
        ? value
            .nullable()
            .refine((v) => !isClear(def, v), 'a required field cannot be cleared')
            .optional()
        : value.nullable().optional();
  }
  return z.object(shape).strict();
}
