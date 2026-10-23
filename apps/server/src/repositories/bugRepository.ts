import {
  canConfirmBug,
  canEditBug,
  BugStatus,
  canEnterBug,
  createBugSchema,
  isReopen,
  validateResolution,
  validateTransition,
  type CreateBugInput,
  type Resolution,
  type ValidationResult,
} from "@bugzilla/shared";
import { prisma } from "../db";
import {
  ForbiddenError,
  InvalidReferenceError,
  NotFoundError,
  WorkflowError,
} from "../errors";
import {
  getProductControls,
  getUserGroupIds,
  getVisibleProductIds,
} from "./permissionRepository";

type BugReferences = Pick<
  CreateBugInput,
  "productId" | "componentId" | "versionId"
>;

/** Ensures the product exists and the component and version both belong to it. */
async function assertReferencesExist({
  productId,
  componentId,
  versionId,
}: BugReferences) {
  const product = await prisma.product.findUnique({ where: { id: productId } });
  if (!product) throw new InvalidReferenceError("product not found");

  const component = await prisma.component.findUnique({
    where: { id: componentId },
  });
  if (component?.productId !== productId)
    throw new InvalidReferenceError("component not found");

  const version = await prisma.version.findUnique({ where: { id: versionId } });
  if (version?.productId !== productId)
    throw new InvalidReferenceError("version not found");
}

export async function createBug(input: CreateBugInput, actorUserId?: number) {
  const { description, ...data } = createBugSchema.parse(input);

  await assertReferencesExist(data);
  if (actorUserId !== undefined) {
    const [groupIds, controls] = await Promise.all([
      getUserGroupIds(actorUserId),
      getProductControls(data.productId),
    ]);
    if (!canEnterBug(groupIds, controls))
      throw new ForbiddenError("not allowed to enter bugs");
  }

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

const UPDATABLE_FIELDS = [
  "summary",
  "status",
  "resolution",
  "duplicateOfId",
  "severity",
  "priority",
] as const;
export type BugPatch = Partial<
  Record<"summary" | "severity" | "priority", string | null>
> & {
  status?: BugStatus;
  resolution?: Resolution | null;
  duplicateOfId?: number | null;
};

function assertOk(result: ValidationResult) {
  if (!result.ok) throw new WorkflowError(result.message);
}

export async function updateBug(
  id: number,
  patch: BugPatch,
  actorEmail: string,
  actorUserId?: number,
) {
  return prisma.$transaction(async (tx) => {
    const current = await tx.bug.findUnique({ where: { id } });
    if (!current) throw new NotFoundError("bug not found");

    const currentStatus = current.status as BugStatus;
    const status = patch.status ?? currentStatus;
    const statusChanged = status !== currentStatus;

    if (actorUserId !== undefined) {
      const [groupIds, controls] = await Promise.all([
        getUserGroupIds(actorUserId),
        getProductControls(current.productId),
      ]);
      if (!canEditBug(groupIds, controls))
        throw new ForbiddenError("not allowed to edit this bug");
      if (
        statusChanged &&
        status === BugStatus.CONFIRMED &&
        !canConfirmBug(groupIds, controls)
      ) {
        throw new ForbiddenError("not allowed to confirm this bug");
      }
    }

    if (statusChanged) assertOk(validateTransition(currentStatus, status));

    const reopen = isReopen(currentStatus, status);
    const resolution =
      patch.resolution !== undefined
        ? patch.resolution
        : reopen
          ? null
          : (current.resolution as Resolution | null);
    const duplicateOfId =
      patch.duplicateOfId !== undefined
        ? patch.duplicateOfId
        : reopen
          ? null
          : current.duplicateOfId;

    if (
      statusChanged ||
      patch.resolution !== undefined ||
      patch.duplicateOfId !== undefined
    ) {
      assertOk(validateResolution(status, resolution, duplicateOfId));
    }

    if (patch.duplicateOfId != null) {
      if (patch.duplicateOfId === id)
        throw new WorkflowError("a bug cannot duplicate itself");
      const target = await tx.bug.findUnique({
        where: { id: patch.duplicateOfId },
      });
      if (!target) throw new NotFoundError("duplicate target not found");
    }

    const next = { ...patch, status, resolution, duplicateOfId };
    const changes = UPDATABLE_FIELDS.filter(
      (field) => next[field] !== undefined && next[field] !== current[field],
    );

    for (const field of changes) {
      const oldValue = current[field];
      const newValue = next[field];
      await tx.bugActivity.create({
        data: {
          bugId: id,
          actorEmail,
          field,
          oldValue: oldValue === null ? null : String(oldValue),
          newValue: newValue === null ? null : String(newValue),
        },
      });
    }

    const data = Object.fromEntries(
      changes.map((field) => [field, next[field]]),
    );
    return tx.bug.update({ where: { id }, data });
  });
}

export function listActivity(bugId: number) {
  return prisma.bugActivity.findMany({
    where: { bugId },
    orderBy: { id: "asc" },
  });
}

export async function getBug(id: number, viewerUserId: number) {
  const bug = await prisma.bug.findUnique({ where: { id } });
  const visible = bug ? await getVisibleProductIds(viewerUserId) : [];
  if (!bug || !visible.includes(bug.productId))
    throw new NotFoundError("bug not found");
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
      orderBy: { id: "asc" },
      take: query.limit,
      skip: query.offset,
    }),
    prisma.bug.count({ where }),
  ]);
  return { bugs, total };
}
