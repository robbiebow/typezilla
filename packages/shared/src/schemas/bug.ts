import { z } from 'zod';

const token = (label: string) =>
  z
    .string()
    .min(1, `${label} must not be empty`)
    .max(40, `${label} must be at most 40 characters`)
    .refine((v) => !/\s/.test(v), `${label} must not contain a space`)
    .refine((v) => !v.includes(','), `${label} must not contain a comma`);

const alias = token('Alias').refine((v) => !/^\d+$/.test(v), 'Alias must not be purely numeric');

// Bugzilla hours: non-negative, at most two decimals (decimal(7,2) storage), 99999.99 max.
export const timeInputSchema = z
  .number()
  .min(0, 'time must not be negative')
  .max(99999.99, 'time must be at most 99999.99')
  .refine((v) => Math.round(v * 100) / 100 === v, 'time must have at most two decimals');

const isoDate = z.string().refine((v) => {
  const m = /^(\d{4})-(\d{2})-(\d{2})(?:T.*)?$/.exec(v);
  if (!m) return false;
  const d = new Date(`${m[1]}-${m[2]}-${m[3]}T00:00:00.000Z`);
  return (
    !Number.isNaN(d.getTime()) &&
    d.toISOString().startsWith(`${m[1]}-${m[2]}-${m[3]}`) &&
    !Number.isNaN(new Date(v).getTime())
  );
}, 'Deadline must be a valid ISO date');

export const createBugSchema = z.object({
  summary: z.string().min(1),
  description: z.string().optional(),
  productId: z.number().int(),
  componentId: z.number().int(),
  versionId: z.number().int(),
  reporterEmail: z.string().min(1),
  severity: z.string().default('normal'),
  priority: z.string().default('P3'),
  status: z.string().default('UNCONFIRMED'),
  alias: alias.nullable().optional(),
  whiteboard: z.string().max(255).optional(),
  keywords: z.array(token('Keyword')).optional(),
  // Loosely validated: the create path normalizes (scheme-less, untrimmed
  // entries allowed) once the `use_see_also` parameter is on.
  seeAlso: z.array(z.string().min(1).max(255)).optional(),
  customFields: z.record(z.string(), z.unknown()).optional(),
  deadline: isoDate.nullable().optional(),
  assigneeEmail: z.string().email().nullable().optional(),
  qaContactEmail: z.string().email().nullable().optional(),
  targetMilestoneId: z.number().int().nullable().optional(),
  estimatedTime: timeInputSchema.nullable().optional(),
  remainingTime: timeInputSchema.nullable().optional(),
  hardware: z.string().max(40).optional(),
  os: z.string().max(40).optional(),
  /** Direct CC list applied at creation; each entry must be a valid email. */
  cc: z.array(z.string().min(1)).optional(),
  /** Bug ids this bug depends on (blockers) and blocks, applied at creation. */
  dependsOn: z.array(z.number().int().positive()).optional(),
  blocks: z.array(z.number().int().positive()).optional(),
  /** Marks the first (description) comment private. */
  commentIsPrivate: z.boolean().optional(),
  /** Description format: `default` keeps the raw description, `guided` renders the sections. */
  format: z.enum(['default', 'guided']).optional(),
  stepsToReproduce: z.string().optional(),
  actualResults: z.string().optional(),
  expectedResults: z.string().optional(),
  additionalInformation: z.string().optional(),
});

export type CreateBugInput = z.input<typeof createBugSchema>;
