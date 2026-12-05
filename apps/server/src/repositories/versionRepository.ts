import { prisma } from '../db';
import { ConflictError, NotFoundError } from '../errors';
import { prismaCode } from './prismaErrors';

export interface SortableInput {
  name: string;
  sortKey: number;
  isActive: boolean;
}

async function assertProduct(productId: number) {
  if (!(await prisma.product.findUnique({ where: { id: productId } }))) {
    throw new NotFoundError('product not found');
  }
}

export async function createVersion(productId: number, input: SortableInput) {
  await assertProduct(productId);
  try {
    return await prisma.version.create({ data: { productId, ...input } });
  } catch (err) {
    if (prismaCode(err) === 'P2002') throw new ConflictError('version name already exists');
    throw err;
  }
}

export async function updateVersion(
  productId: number,
  versionId: number,
  input: Partial<SortableInput>,
) {
  if (!(await prisma.version.findUnique({ where: { id: versionId, productId } }))) {
    await assertProduct(productId);
    throw new NotFoundError('version not found');
  }
  return prisma.version.update({
    where: { id: versionId },
    data: {
      ...(input.name !== undefined && { name: input.name }),
      ...(input.sortKey !== undefined && { sortKey: input.sortKey }),
      ...(input.isActive !== undefined && { isActive: input.isActive }),
    },
  });
}

export async function deleteVersion(productId: number, versionId: number) {
  if (!(await prisma.version.findUnique({ where: { id: versionId, productId } }))) {
    await assertProduct(productId);
    throw new NotFoundError('version not found');
  }
  await prisma.version.delete({ where: { id: versionId } });
}
