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
