import { z } from 'zod';

export const createAttachmentSchema = z.object({
  filename: z.string().min(1),
  mimeType: z.string().min(1),
  content: z.instanceof(Uint8Array),
});
export type CreateAttachmentInput = z.input<typeof createAttachmentSchema>;
