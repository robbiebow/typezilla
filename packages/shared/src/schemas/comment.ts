import { z } from 'zod';

export const listCommentsQuerySchema = z.object({
  limit: z.number().int().min(0).max(250).default(50),
  offset: z.number().int().min(0).default(0),
});

export type ListCommentsQuery = z.input<typeof listCommentsQuerySchema>;

export const editCommentSchema = z.object({
  text: z.string().min(1).optional(),
  isPrivate: z.boolean().optional(),
  isMarkdown: z.boolean().optional(),
  tags: z.array(z.string().trim().min(1).max(64)).max(32).optional(),
});

export type EditCommentInput = z.input<typeof editCommentSchema>;
