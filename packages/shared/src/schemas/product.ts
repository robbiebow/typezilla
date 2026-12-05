import { z } from 'zod';
import { INT32_MAX } from './vote';

/** Vote policy (M5): non-negative 32-bit integers; omitted fields default to zero on create. */
export const votePolicySchema = z
  .object({
    votesPerUser: z.number().int().min(0).max(INT32_MAX).optional(),
    votesToConfirm: z.number().int().min(0).max(INT32_MAX).optional(),
  })
  .strict()
  .refine(
    ({ votesPerUser, votesToConfirm }) =>
      votesPerUser !== undefined || votesToConfirm !== undefined,
    {
      message: 'at least one vote policy field is required',
    },
  );

export const createProductSchema = z
  .object({ name: z.string().min(1) })
  .extend(votePolicySchema.shape)
  .strict();

export const GROUP_CONTROLS = ['NA', 'Open', 'Shown', 'Mandatory'] as const;
export const groupControlSchema = z.enum(GROUP_CONTROLS);

export const productGroupControlSchema = z.object({
  memberControl: groupControlSchema,
  otherControl: groupControlSchema,
  entry: z.boolean(),
  canConfirm: z.boolean(),
  editBugs: z.boolean(),
});
