import { z } from 'zod';

export const FlagStatus = { QUESTION: '?', PLUS: '+', MINUS: '-' } as const;
export type FlagStatus = (typeof FlagStatus)[keyof typeof FlagStatus];

export const flagStatusSchema = z.enum(['?', '+', '-']);

export const setFlagSchema = z.object({
  status: flagStatusSchema,
  requesteeEmail: z.email().optional(),
});

export const createFlagTypeSchema = z.object({
  name: z.string().min(1),
  description: z.string().default(''),
  isActive: z.boolean().default(true),
  isRequestable: z.boolean().default(false),
  isMultiplicable: z.boolean().default(false),
  targetBugs: z.boolean().default(true),
  targetAttachments: z.boolean().default(true),
});
export type CreateFlagTypeInput = z.input<typeof createFlagTypeSchema>;
