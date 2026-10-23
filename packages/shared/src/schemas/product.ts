import { z } from 'zod';

export const createProductSchema = z.object({ name: z.string().min(1) });

export const GROUP_CONTROLS = ['NA', 'Open', 'Shown', 'Mandatory'] as const;
export const groupControlSchema = z.enum(GROUP_CONTROLS);

export const productGroupControlSchema = z.object({
  memberControl: groupControlSchema,
  otherControl: groupControlSchema,
  entry: z.boolean(),
  canConfirm: z.boolean(),
  editBugs: z.boolean(),
});
