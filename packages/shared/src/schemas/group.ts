import { z } from 'zod';

export const createGroupSchema = z.object({ name: z.string().min(1) });

export const addMemberSchema = z.object({ userId: z.number().int() });
