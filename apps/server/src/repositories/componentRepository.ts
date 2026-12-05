import type { Prisma } from '../generated/prisma/client';
import { prisma } from '../db';
import { ConflictError, NotFoundError } from '../errors';
import { prismaCode } from './prismaErrors';

export interface ComponentInput {
  name: string;
  defaultAssignee: string;
  defaultQaContact?: string | null;
  ccList: string[];
  sortKey: number;
  isActive: boolean;
}

/** Includes the CC list on every component. */
const componentInclude = { ccs: { orderBy: { email: 'asc' } } } satisfies Prisma.ComponentInclude;

/** Serializes a component row into the admin shape (`ccs` becomes `ccList`). */
export function serializeComponent(
  component: Prisma.ComponentGetPayload<{ include: typeof componentInclude }>,
) {
  return { ...component, ccList: component.ccs.map((cc) => cc.email) };
}

async function assertProduct(productId: number) {
  if (!(await prisma.product.findUnique({ where: { id: productId } }))) {
    throw new NotFoundError('product not found');
  }
}

export async function createComponent(productId: number, input: ComponentInput) {
  await assertProduct(productId);
  try {
    const component = await prisma.component.create({
      data: {
        productId,
        name: input.name,
        defaultAssignee: input.defaultAssignee,
        defaultQaContact: input.defaultQaContact ?? null,
        sortKey: input.sortKey,
        isActive: input.isActive,
        ccs: { create: input.ccList.map((email) => ({ email })) },
      },
      include: componentInclude,
    });
    return serializeComponent(component);
  } catch (err) {
    if (prismaCode(err) === 'P2002') throw new ConflictError('component name already exists');
    throw err;
  }
}

export async function updateComponent(
  productId: number,
  componentId: number,
  input: Partial<ComponentInput>,
) {
  await assertComponent(productId, componentId);
  try {
    const component = await prisma.component.update({
      where: { id: componentId },
      data: {
        ...(input.name !== undefined && { name: input.name }),
        ...(input.defaultAssignee !== undefined && { defaultAssignee: input.defaultAssignee }),
        ...(input.defaultQaContact !== undefined && { defaultQaContact: input.defaultQaContact }),
        ...(input.sortKey !== undefined && { sortKey: input.sortKey }),
        ...(input.isActive !== undefined && { isActive: input.isActive }),
      },
      include: componentInclude,
    });
    if (input.ccList !== undefined) {
      // Replace the CC list wholesale: the update carries the full desired list.
      const withCcs = await prisma.$transaction(async (tx) => {
        await tx.componentCc.deleteMany({ where: { componentId } });
        return tx.component.update({
          where: { id: componentId },
          data: { ccs: { create: input.ccList!.map((email) => ({ email })) } },
          include: componentInclude,
        });
      });
      return serializeComponent(withCcs);
    }
    return serializeComponent(component);
  } catch (err) {
    if (prismaCode(err) === 'P2002') throw new ConflictError('component name already exists');
    throw err;
  }
}

export async function assertComponent(productId: number, componentId: number) {
  await assertProduct(productId);
  if (!(await prisma.component.findUnique({ where: { id: componentId, productId } }))) {
    throw new NotFoundError('component not found');
  }
}

/** Deletes a component together with its CC list. */
export async function deleteComponent(productId: number, componentId: number) {
  await assertComponent(productId, componentId);
  await prisma.$transaction([
    prisma.componentCc.deleteMany({ where: { componentId } }),
    prisma.component.delete({ where: { id: componentId } }),
  ]);
}
