import { z } from 'zod';

/** One user's vote count on one bug (composite key `(bugId, email)`). */
export type BugVoteCount = { bugId: number; email: string; count: number };

/** Upper bound for vote counts and policy fields (Prisma `Int` is 32-bit). */
export const INT32_MAX = 2147483647;

/** `POST /rest/bug/:id/vote` body: a positive integer count, no unknown keys. */
export const castVoteSchema = z
  .object({ count: z.number().int().positive().max(INT32_MAX) })
  .strict();
