import {
  compileChart,
  parseQuickSearch,
  type BooleanChart,
  type Condition,
  type SearchClause,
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
import type { Prisma } from "../generated/prisma/client";
import { prisma } from "../db";
import { recordActivity, type ActivityChange } from "./activity";
import { bugKeywordNames, setBugKeywords } from "./keywordRepository";
import { prismaCode } from "./prismaErrors";
import { sendBugMail } from "../notifications/bugmail";
import {
  ConflictError,
  ForbiddenError,
  InvalidReferenceError,
  NotFoundError,
  ValidationError,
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
  const { description, keywords, deadline, targetMilestoneId, ...rest } = createBugSchema.parse(input);
  const data = { ...rest, deadline: deadline ? new Date(deadline) : deadline };

  await assertReferencesExist(data);
  if (actorUserId !== undefined) {
    const [groupIds, controls] = await Promise.all([
      getUserGroupIds(actorUserId),
      getProductControls(data.productId),
    ]);
    if (!canEnterBug(groupIds, controls))
      throw new ForbiddenError("not allowed to enter bugs");
  }

  if (targetMilestoneId != null) await assertMilestoneInProduct(targetMilestoneId, data.productId);
  const component = await prisma.component.findUniqueOrThrow({ where: { id: data.componentId } });

  try {
    return await prisma.$transaction(async (tx) => {
    const bug = await tx.bug.create({
      data: {
        ...data,
        assigneeEmail: data.assigneeEmail === undefined ? component.defaultAssignee : data.assigneeEmail,
        everconfirmed: data.status !== BugStatus.UNCONFIRMED,
        ...(targetMilestoneId != null && { targetMilestoneId }),
      },
    });
    if (keywords?.length) await setBugKeywords(tx, bug.id, keywords);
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
  } catch (err) {
    throw mapAliasConflict(err);
  }
}

/** Maps a unique-constraint violation (alias) to a 409. */
function mapAliasConflict(err: unknown): unknown {
  return prismaCode(err) === "P2002" ? new ConflictError("alias already in use") : err;
}

async function assertMilestoneInProduct(milestoneId: number, productId: number) {
  const milestone = await prisma.milestone.findUnique({ where: { id: milestoneId } });
  if (milestone?.productId !== productId)
    throw new ValidationError("target milestone does not belong to the bug's product");
}

/**
 * "Add a bug field" checklist (generalised in M3): schema.prisma + migration;
 * `createBugSchema` (shared); UPDATABLE_FIELDS (here); `updateBugBody` (routes/rest.ts);
 * `bugSchema`/`bugRowSchema` (routes/schemas.ts); SCALAR_COLUMNS/COLUMNS (here);
 * CHART_FIELDS (shared search). Write history through recordActivity.
 */
const UPDATABLE_FIELDS = [
  "summary",
  "status",
  "resolution",
  "duplicateOfId",
  "severity",
  "priority",
  "assigneeEmail",
  "qaContactEmail",
  "alias",
  "whiteboard",
  "targetMilestoneId",
  "deadline",
] as const;
export type BugPatch = Partial<
  Record<"summary" | "severity" | "priority", string | null>
> & {
  status?: BugStatus;
  resolution?: Resolution | null;
  duplicateOfId?: number | null;
  assigneeEmail?: string | null;
  qaContactEmail?: string | null;
  alias?: string | null;
  whiteboard?: string | null;
  targetMilestoneId?: number | null;
  deadline?: string | Date | null;
  keywords?: string[];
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
  let result;
  try {
    result = await prisma.$transaction(async (tx) => {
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

    if (patch.targetMilestoneId != null)
      await assertMilestoneInProduct(patch.targetMilestoneId, current.productId);

    const deadline =
      patch.deadline == null ? patch.deadline : new Date(patch.deadline);
    const next = { ...patch, status, resolution, duplicateOfId, deadline };
    const norm = (v: unknown) => (v instanceof Date ? v.toISOString() : v);
    const changes = UPDATABLE_FIELDS.filter(
      (field) => next[field] !== undefined && norm(next[field]) !== norm(current[field]),
    );

    const data: Record<string, unknown> = Object.fromEntries(
      changes.map((field) => [field, next[field]]),
    );
    const everconfirmed =
      statusChanged && status === BugStatus.CONFIRMED && !current.everconfirmed;
    if (everconfirmed) data.everconfirmed = true;

    const activity: ActivityChange[] = [];
    for (const field of changes) {
      activity.push(await recordActivity(tx, id, actorEmail, field, current[field], next[field]));
    }
    if (everconfirmed)
      activity.push(await recordActivity(tx, id, actorEmail, "everconfirmed", false, true));
    if (patch.keywords !== undefined) {
      const { before, after } = await setBugKeywords(tx, id, patch.keywords);
      if (before.join(",") !== after.join(","))
        activity.push(
          await recordActivity(tx, id, actorEmail, "keywords", before.join(",") || null, after.join(",") || null),
        );
    }

    return { bug: await tx.bug.update({ where: { id }, data }), activity };
    });
  } catch (err) {
    throw mapAliasConflict(err);
  }
  const { bug, activity } = result;
  if (activity.length > 0) {
    await sendBugMail(id, actorEmail, activity, "FIELD_CHANGE").catch((err: unknown) => {
      console.error('[bugmail] failed to send field-change notification for bug %d: %s', id, err);
    });
  }
  return bug;
}

export function listActivity(bugId: number) {
  return prisma.bugActivity.findMany({
    where: { bugId },
    orderBy: { id: "asc" },
  });
}

/** Fetches a bug by numeric id or (case-insensitive) alias; keywords is a sorted array of names. */
export async function getBug(idOrAlias: number | string, viewerUserId: number) {
  const where =
    typeof idOrAlias === "number"
      ? { id: idOrAlias }
      : { alias: idOrAlias }; // MySQL default collation is case-insensitive
  const found = await prisma.bug.findFirst({
    where,
    include: { keywords: { select: { keyword: { select: { name: true } } } } },
  });
  const visible = found ? await getVisibleProductIds(viewerUserId) : [];
  if (!found || !visible.includes(found.productId))
    throw new NotFoundError("bug not found");
  const { keywords, ...bug } = found;
  return { ...bug, keywords: keywordNames(keywords) };
}

/** Adds the sorted keyword names to a bug row (for API responses). */
export async function withKeywords<T extends { id: number }>(bug: T) {
  const rows = await prisma.bugKeyword.findMany({
    where: { bugId: bug.id },
    select: { keyword: { select: { name: true } } },
  });
  return { ...bug, keywords: keywordNames(rows) };
}

function keywordNames(rows: { keyword: { name: string } }[]): string[] {
  return rows.map((r) => r.keyword.name).sort();
}

const SCALAR_COLUMNS = [
  "id", "summary", "status", "priority", "severity", "resolution", "createdAt", "updatedAt",
  "assigneeEmail", "qaContactEmail", "alias", "whiteboard", "targetMilestoneId", "deadline", "everconfirmed",
];
const COLUMNS = [...SCALAR_COLUMNS, "assignee", "product", "component", "keywords"];
const DEFAULT_COLUMNS = ["id", "summary", "status", "priority", "assignee", "product"];
const DEFAULT_LIMIT = 50;
const MAX_LIMIT = 250;

export type BugRow = { id: number } & Record<string, any>;

export type BugListQuery = {
  quickSearch?: string;
  chart?: BooleanChart;
  columns?: string[];
  limit?: number;
  offset?: number;
};

/** Maps a quicksearch clause to a chart condition. */
function clauseToCondition({ field, value }: SearchClause): Condition {
  return { field, operator: field === "summary" ? "contains" : "equals", value };
}

export async function listBugs(viewerUserId: number, query: BugListQuery = {}) {
  const columns = query.columns ?? DEFAULT_COLUMNS;
  const unknown = columns.find((c) => !COLUMNS.includes(c));
  if (unknown) throw new ValidationError(`unknown column: ${unknown}`);

  const groups: BooleanChart = [
    ...parseQuickSearch(query.quickSearch ?? "").map((c) => [clauseToCondition(c)]),
    ...(query.chart ?? []),
  ];
  const where = {
    AND: [
      { productId: { in: await getVisibleProductIds(viewerUserId) } },
      compileChart(groups).where,
    ],
  } as Prisma.BugWhereInput;

  const select: Prisma.BugSelect = {};
  for (const c of columns) {
    if (SCALAR_COLUMNS.includes(c)) (select as Record<string, boolean>)[c] = true;
  }
  if (columns.includes("product")) select.product = { select: { name: true } };
  if (columns.includes("assignee") || columns.includes("component")) {
    select.component = { select: { name: true, defaultAssignee: true } };
  }

  if (columns.includes("keywords")) {
    select.keywords = { select: { keyword: { select: { name: true } } } };
  }

  const limit = Math.min(query.limit ?? DEFAULT_LIMIT, MAX_LIMIT);
  const [rows, total] = await prisma.$transaction([
    prisma.bug.findMany({ where, select, orderBy: { id: "asc" }, take: limit, skip: query.offset }),
    prisma.bug.count({ where }),
  ]);
  const bugs = rows.map((row: any) =>
    Object.fromEntries(
      columns.map((c) => [
        c,
        c === "assignee" ? row.component.defaultAssignee
        : c === "component" ? row.component.name
        : c === "product" ? row.product.name
        : c === "keywords" ? keywordNames(row.keywords)
        : row[c],
      ]),
    ),
  );
  return { bugs: bugs as BugRow[], total };
}
