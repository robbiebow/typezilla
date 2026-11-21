import { prisma } from '../db';
import { ConflictError, NotFoundError } from '../errors';
import { prismaCode } from './prismaErrors';

/** Lists classifications with their products, ordered by sort key then id. */
export function listClassifications() {
  return prisma.classification.findMany({
    include: { products: { orderBy: { id: 'asc' } } },
    orderBy: [{ sortKey: 'asc' }, { id: 'asc' }],
  });
}

export async function createClassification(name: string, sortKey = 0) {
  try {
    return await prisma.classification.create({ data: { name, sortKey } });
  } catch (err) {
    if (prismaCode(err) === 'P2002') throw new ConflictError('classification name already exists');
    throw err;
  }
}

export async function updateClassification(id: number, name: string, sortKey: number) {
  if (!(await prisma.classification.findUnique({ where: { id } }))) {
    throw new NotFoundError('classification not found');
  }
  try {
    return await prisma.classification.update({ where: { id }, data: { name, sortKey } });
  } catch (err) {
    if (prismaCode(err) === 'P2002') throw new ConflictError('classification name already exists');
    throw err;
  }
}

/** Deletes an empty classification; one that still has products conflicts (409). */
export async function deleteClassification(id: number) {
  const classification = await prisma.classification.findUnique({
    where: { id },
    include: { _count: { select: { products: true } } },
  });
  if (!classification) throw new NotFoundError('classification not found');
  if (classification._count.products > 0) {
    throw new ConflictError('classification still has products');
  }
  await prisma.classification.delete({ where: { id } });
}
