import { z } from 'zod';

export const MAX_PAGE_SIZE = 250;

export const paginationSchema = z.object({
  limit: z.coerce.number().int().min(0).max(MAX_PAGE_SIZE).default(50),
  offset: z.coerce.number().int().min(0).default(0),
});

export type Pagination = z.output<typeof paginationSchema>;

export function paginated<T>(data: T[], total: number, { limit, offset }: Pagination) {
  return { data, total, limit, offset };
}
