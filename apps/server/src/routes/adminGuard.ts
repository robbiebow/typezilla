import { prisma } from '../db';
import { ForbiddenError } from '../errors';
import { getUserGroupIds } from '../repositories/permissionRepository';

/** Admin UI endpoints are kept out of the public OpenAPI document. */
export const HIDDEN = { schema: { hide: true } };

/** Throws `ForbiddenError` unless the user belongs to the `admin` group. */
export async function requireAdmin(userId: number): Promise<void> {
  const admin = await prisma.group.findUnique({ where: { name: 'admin' } });
  if (!admin || !(await getUserGroupIds(userId)).includes(admin.id))
    throw new ForbiddenError('admin only');
}
