import { z } from 'zod';

/** Bugzilla-style custom field name: `cf_` plus 1-60 lowercase letters, digits or underscores. */
export const customFieldNameSchema = z
  .string()
  .regex(/^cf_[a-z0-9_]{1,60}$/, 'name must be cf_ followed by 1-60 lowercase letters, digits or underscores');

export const CUSTOM_FIELD_TYPES = ['TEXT', 'SELECT', 'MULTI_SELECT', 'DATE', 'BOOLEAN'] as const;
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
    productIds: z.array(z.number().int()).optional(),
    options: z.array(customFieldOptionInputSchema).optional(),
  })
  .strict()
  .refine((v) => !SELECT_TYPES.includes(v.type) || (v.options !== undefined && v.options.length > 0), {
    message: 'options are required for select types',
  })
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
  productIds: number[];
  options: { value: string; isActive: boolean }[];
};

/** A `YYYY-MM-DD` string that names a real calendar date. */
const isoDay = z.string().refine((v) => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(v)) return false;
  const d = new Date(`${v}T00:00:00.000Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().startsWith(v);
}, 'must be a YYYY-MM-DD date');

/** Enum of the ACTIVE option values; a field with none rejects every value. */
function optionValueSchema(def: FieldDef) {
  const values = def.options.filter((o) => o.isActive).map((o) => o.value);
  if (values.length === 0) return z.string().refine(() => false, 'no active options');
  return z.enum(values as [string, ...string[]]);
}

function fieldValueSchema(def: FieldDef): z.ZodType {
  switch (def.type) {
    case 'TEXT':
      return z.string();
    case 'DATE':
      return isoDay;
    case 'BOOLEAN':
      return z.boolean();
    case 'SELECT':
      return optionValueSchema(def);
    case 'MULTI_SELECT':
      return z.array(optionValueSchema(def));
  }
}

/**
 * Builds the strict per-request Zod object for a bug's `customFields` input.
 * Only fields applicable to `productId` appear; anything else is an unknown key.
 * Create mode requires the required fields; update mode makes everything optional,
 * with `null` clearing. An inactive field is absent in create mode and accepts only
 * `null` in update mode (clearable, not settable).
 */
export function buildCustomFieldsSchema(
  defs: FieldDef[],
  opts: { productId: number; mode: 'create' | 'update' },
): z.ZodObject<z.ZodRawShape> {
  const shape: Record<string, z.ZodType> = {};
  for (const def of defs) {
    const applicable = def.productIds.length === 0 || def.productIds.includes(opts.productId);
    if (!applicable) continue;
    if (!def.isActive) {
      if (opts.mode === 'update') shape[def.name] = z.null().optional();
      continue;
    }
    const value = fieldValueSchema(def);
    shape[def.name] =
      opts.mode === 'create' && def.isRequired ? value : value.nullable().optional();
  }
  return z.object(shape).strict();
}
