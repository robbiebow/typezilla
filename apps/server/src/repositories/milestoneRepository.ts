import { prisma } from '../db';
import { ConflictError, NotFoundError } from '../errors';
import { prismaCode } from './prismaErrors';

export interface MilestoneInput {
  name: string;
  sortKey: number;
  isActive: boolean;
}

async function assertProduct(productId: number) {
  if (!(await prisma.product.findUnique({ where: { id: productId } }))) {
    throw new NotFoundError('product not found');
  }
}

export async function createMilestone(productId: number, input: MilestoneInput) {
  await assertProduct(productId);
  try {
    return await prisma.milestone.create({ data: { productId, ...input } });
  } catch (err) {
    if (prismaCode(err) === 'P2002') throw new ConflictError('milestone name already exists');
    throw err;
  }
}

export async function updateMilestone(
  productId: number,
  milestoneId: number,
  input: Partial<MilestoneInput>,
) {
  if (!(await prisma.milestone.findUnique({ where: { id: milestoneId, productId } }))) {
    await assertProduct(productId);
    throw new NotFoundError('milestone not found');
  }
  return prisma.milestone.update({
    where: { id: milestoneId },
    data: {
      ...(input.name !== undefined && { name: input.name }),
      ...(input.sortKey !== undefined && { sortKey: input.sortKey }),
      ...(input.isActive !== undefined && { isActive: input.isActive }),
    },
  });
}

export async function deleteMilestone(productId: number, milestoneId: number) {
  if (!(await prisma.milestone.findUnique({ where: { id: milestoneId, productId } }))) {
    await assertProduct(productId);
    throw new NotFoundError('milestone not found');
  }
  await prisma.milestone.delete({ where: { id: milestoneId } });
}
