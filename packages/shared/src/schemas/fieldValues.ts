import { z } from 'zod';

/** The six Bugzilla editvalues.cgi fields typezilla administers (platform maps to Bug.hardware). */
export const EDITABLE_FIELD_NAMES = [
  'status',
  'resolution',
  'severity',
  'priority',
  'platform',
  'os',
] as const;

export type EditableFieldName = (typeof EDITABLE_FIELD_NAMES)[number];

export const editableFieldNameSchema = z.enum(EDITABLE_FIELD_NAMES);

/** Input for creating or updating a field value (editvalues.cgi style). */
export const fieldValueInputSchema = z.object({
  value: z.string().min(1).max(64),
  sortkey: z.number().int().min(0).default(0),
  isActive: z.boolean().default(true),
  visibilityValue: z.string().nullable().default(null),
});

export type FieldValueInput = z.output<typeof fieldValueInputSchema>;
