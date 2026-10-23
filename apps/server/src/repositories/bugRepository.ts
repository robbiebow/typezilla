import { createBugSchema, type CreateBugInput } from '@bugzilla/shared';
import { prisma } from '../db';
import { InvalidReferenceError } from '../errors';

export async function createBug(input: CreateBugInput) {
  const { description, ...data } = createBugSchema.parse(input);

  const product = await prisma.product.findUnique({ where: { id: data.productId } });
  if (!product) throw new InvalidReferenceError('product not found');

  const component = await prisma.component.findUnique({ where: { id: data.componentId } });
  if (!component || component.productId !== data.productId) {
    throw new InvalidReferenceError('component not found');
  }

  const version = await prisma.version.findUnique({ where: { id: data.versionId } });
  if (!version || version.productId !== data.productId) {
    throw new InvalidReferenceError('version not found');
  }

  return prisma.$transaction(async (tx) => {
    const bug = await tx.bug.create({ data });
    if (description) {
      await tx.bugComment.create({
        data: { bugId: bug.id, authorEmail: data.reporterEmail, text: description },
      });
    }
    return bug;
  });
}

const UPDATABLE_FIELDS = ['summary', 'status', 'resolution', 'severity', 'priority'] as const;
type UpdatableField = (typeof UPDATABLE_FIELDS)[number];
export type BugPatch = Partial<Record<UpdatableField, string | null>>;

export async function updateBug(id: number, patch: BugPatch, actorEmail: string) {
  return prisma.$transaction(async (tx) => {
    const current = await tx.bug.findUniqueOrThrow({ where: { id } });
    const changes = UPDATABLE_FIELDS.filter(
      (field) => patch[field] !== undefined && patch[field] !== current[field],
    );

    for (const field of changes) {
      await tx.bugActivity.create({
        data: { bugId: id, actorEmail, field, oldValue: current[field], newValue: patch[field] },
      });
    }

    const data = Object.fromEntries(changes.map((field) => [field, patch[field]]));
    return tx.bug.update({ where: { id }, data });
  });
}

export function listActivity(bugId: number) {
  return prisma.bugActivity.findMany({ where: { bugId }, orderBy: { id: 'asc' } });
}
