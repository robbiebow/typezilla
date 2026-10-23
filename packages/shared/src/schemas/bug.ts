import { z } from 'zod';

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
});

export type CreateBugInput = z.input<typeof createBugSchema>;
