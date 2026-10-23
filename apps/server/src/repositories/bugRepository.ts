import { canEditBug, createBugSchema, type CreateBugInput } from '@bugzilla/shared';
import { prisma } from '../db';
import { ForbiddenError, InvalidReferenceError, NotFoundError } from '../errors';
import { getProductControls, getUserGroupIds, getVisibleProductIds } from './permissionRepository';

type BugReferences = Pick<CreateBugInput, 'productId' | 'componentId' | 'versionId'>;

/** Ensures the product exists and the component and version both belong to it. */
async function assertReferencesExist({ productId, componentId, versionId }: BugReferences) {
  const product = await prisma.product.findUnique({ where: { id: productId } });
  if (!product) throw new InvalidReferenceError('product not found');

  const component = await prisma.component.findUnique({
    where: { id: componentId },
  });
  if (component?.productId !== productId) throw new InvalidReferenceError('component not found');

  const version = await prisma.version.findUnique({ where: { id: versionId } });
  if (version?.productId !== productId) throw new InvalidReferenceError('version not found');
}

export async function createBug(input: CreateBugInput) {
  const { description, ...data } = createBugSchema.parse(input);

  await assertReferencesExist(data);

  return prisma.$transaction(async (tx) => {
    const bug = await tx.bug.create({ data });
    if (description) {
      await tx.bugComment.create({
        data: {
          bugId: bug.id,
          authorEmail: data.reporterEmail,
          text: description,
        },
      });
    }
    return bug;
  });
}

const UPDATABLE_FIELDS = ['summary', 'status', 'resolution', 'severity', 'priority'] as const;
type UpdatableField = (typeof UPDATABLE_FIELDS)[number];
export type BugPatch = Partial<Record<UpdatableField, string | null>>;

export async function updateBug(
  id: number,
  patch: BugPatch,
  actorEmail: string,
  actorUserId?: number,
) {
  return prisma.$transaction(async (tx) => {
    const current = await tx.bug.findUnique({ where: { id } });
    if (!current) throw new NotFoundError('bug not found');
    if (actorUserId !== undefined) {
      const [groupIds, controls] = await Promise.all([
        getUserGroupIds(actorUserId),
        getProductControls(current.productId),
      ]);
      if (!canEditBug(groupIds, controls)) throw new ForbiddenError('not allowed to edit this bug');
    }
    const changes = UPDATABLE_FIELDS.filter(
      (field) => patch[field] !== undefined && patch[field] !== current[field],
    );

    for (const field of changes) {
      await tx.bugActivity.create({
        data: {
          bugId: id,
          actorEmail,
          field,
          oldValue: current[field],
          newValue: patch[field],
        },
      });
    }

    const data = Object.fromEntries(changes.map((field) => [field, patch[field]]));
    return tx.bug.update({ where: { id }, data });
  });
}

export function listActivity(bugId: number) {
  return prisma.bugActivity.findMany({
    where: { bugId },
    orderBy: { id: 'asc' },
  });
}

export async function getBug(id: number, viewerUserId: number) {
  const bug = await prisma.bug.findUnique({ where: { id } });
  const visible = bug ? await getVisibleProductIds(viewerUserId) : [];
  if (!bug || !visible.includes(bug.productId)) throw new NotFoundError('bug not found');
  return bug;
}

export async function listBugs(
  viewerUserId: number,
  query: { limit?: number; offset?: number } = {},
) {
  const where = { productId: { in: await getVisibleProductIds(viewerUserId) } };
  const [bugs, total] = await prisma.$transaction([
    prisma.bug.findMany({
      where,
      orderBy: { id: 'asc' },
      take: query.limit,
      skip: query.offset,
    }),
    prisma.bug.count({ where }),
  ]);
  return { bugs, total };
}
