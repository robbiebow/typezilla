import { z } from 'zod';

export const createAttachmentSchema = z.object({
  filename: z.string().min(1),
  mimeType: z.string().min(1),
  content: z.instanceof(Uint8Array),
  description: z.string().max(255).default(''),
  isPrivate: z.boolean().default(false),
  isPatch: z.boolean().default(false),
});
export type CreateAttachmentInput = z.input<typeof createAttachmentSchema>;
