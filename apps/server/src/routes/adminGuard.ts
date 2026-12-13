import { prisma } from '../db';
import { ForbiddenError } from '../errors';
import { getUserGroupIds } from '../repositories/permissionRepository';

/** Admin UI endpoints are kept out of the public OpenAPI document. */
export const HIDDEN = { schema: { hide: true } };

/** True when the user belongs to the `admin` group. */
export async function isAdminUser(userId: number): Promise<boolean> {
  const admin = await prisma.group.findUnique({ where: { name: 'admin' } });
  if (!admin) return false;
  return (await getUserGroupIds(userId)).includes(admin.id);
}

/** Throws `ForbiddenError` unless the user belongs to the `admin` group. */
export async function requireAdmin(userId: number): Promise<void> {
  if (!(await isAdminUser(userId))) throw new ForbiddenError('admin only');
}
