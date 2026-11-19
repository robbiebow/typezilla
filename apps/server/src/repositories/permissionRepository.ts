import {
  canSeeProduct,
  type ProductGroupControlRecord,
} from "@typezilla/shared";
import { prisma } from "../db";

export async function getUserGroupIds(userId: number): Promise<number[]> {
  const rows = await prisma.groupMember.findMany({ where: { userId } });
  return rows.map((r) => r.groupId);
}

export async function getInsiderGroupId(): Promise<number | null> {
  const group = await prisma.group.findUnique({ where: { name: "insider" } });
  return group?.id ?? null;
}

export function getProductControls(
  productId: number,
): Promise<ProductGroupControlRecord[]> {
  return prisma.productGroupControl.findMany({ where: { productId } });
}

/**
 * Products the viewer may see. An anonymous viewer (`userId` omitted) is
 * treated as a caller with no groups.
 */
export async function getVisibleProductIds(userId?: number): Promise<number[]> {
  const [groupIds, products] = await Promise.all([
    userId === undefined ? Promise.resolve<number[]>([]) : getUserGroupIds(userId),
    prisma.product.findMany({
      include: { groupControls: true },
      orderBy: { id: "asc" },
    }),
  ]);
  return products
    .filter((p) => canSeeProduct(groupIds, p.groupControls))
    .map((p) => p.id);
}

export async function isEditbugsMember(userId: number): Promise<boolean> {
  const row = await prisma.groupMember.findFirst({
    where: { userId, group: { name: "editbugs" } },
  });
  return row !== null;
}
