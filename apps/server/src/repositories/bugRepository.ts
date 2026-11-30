import {
  compileChart,
  parseQuickSearch,
  quickSearchToChart,
  resolveDateValue,
  validateDateValue,
  COLUMNS,
  DEFAULT_COLUMNS,
  TIME_CHART_FIELDS,
  type BooleanChart,
  type Condition,
  canConfirmBug,
  canEditBug,
  BugStatus,
  canEnterBug,
  canSeeProduct,
  createBugSchema,
  formatBugDescription,
  isReopen,
  RESOLVED_STATUSES,
  validateResolution,
  type CreateBugInput,
  type Resolution,
  type ValidationResult,
} from "@typezilla/shared";
import { Prisma } from "../generated/prisma/client";
import { findTransition } from "./workflowRepository";
import { prisma } from "../db";
import { recordActivity, type ActivityChange } from "./activity";
import { setBugKeywords } from "./keywordRepository";
import {
  loadDefinitions,
  setBugCustomValues,
  URL_SEPARATOR,
  type CustomFieldView,
} from "./customFieldRepository";
import { prismaCode } from "./prismaErrors";
import { paramFlag, paramInt, paramText } from "./paramEffects";
import { applySearchDefaults } from "./searchParams";
import { resolveUserEmail } from "./userMatchRepository";
import { applyCreateDependencies } from "./dependencyRepository";
import { getSystemParameter } from "./systemParameterRepository";
import { setBugGroups } from "./groupRepository";
import { sendBugMail } from "../notifications/bugmail";
import {
  runBugAfterUpdateHooks,
  runBugBeforeUpdateHooks,
} from "../extensions/registry";
import {
  ConflictError,
  ForbiddenError,
  InvalidReferenceError,
  MidairCollisionError,
  NotFoundError,
  ValidationError,
  WorkflowError,
} from "../errors";
import { issueUpdateToken } from "../bugTokens";
import {
  bugGroupVisibilityCondition,
  canViewBug,
  canViewBugRow,
  getProductControls,
  getUserGroupIds,
  getViewer,
  getVisibleProductIds,
  isInsider,
} from "./permissionRepository";
import {
  isTimeActivityField,
  isTimeTrackingMember,
  redactTimeActivity,
  sumBugCommentWorkTimes,
  timeMatchingIds,
  timePredicateGroupsFromChart,
  toTimeStorage,
} from "./timeTrackingRepository";
import {
  applyCreateSeeAlso,
  normalizeSeeAlsoList,
  replaceSeeAlsoInTx,
} from "./seeAlsoRepository";
import { localBugIdFromUrl, localBugUrl } from "@typezilla/shared/seeAlso";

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

/**
 * Same tuple check as `assertReferencesExist`, but inside the caller's
 * transaction and with a 400: an invalid move must roll back, not 500.
 */
async function assertTupleConsistent(
  db: Pick<typeof prisma, "product" | "component" | "version">,
  { productId, componentId, versionId }: BugReferences,
) {
  const product = await db.product.findUnique({ where: { id: productId } });
  if (!product) throw new ValidationError("product not found");
  const component = await db.component.findUnique({ where: { id: componentId } });
  if (component?.productId !== productId)
    throw new ValidationError("component not found");
  const version = await db.version.findUnique({ where: { id: versionId } });
  if (version?.productId !== productId)
    throw new ValidationError("version not found");
}

/**
 * Product-move gates: the target product must be visible, and the actor must
 * satisfy its entry and edit requirements. The entry check reuses
 * `canEnterBug` (membership in at least one entry-flagged group) so a move is
 * allowed exactly when entering a bug is; stock Bugzilla 5.2 applies the same
 * `can_enter_product` check to moves (Bug.pm `_check_product`) and to bug
 * entry (`enter_bug.cgi`).
 */
async function assertMoveAllowed(actorUserId: number, targetProductId: number) {
  const [groupIds, controls] = await Promise.all([
    getUserGroupIds(actorUserId),
    getProductControls(targetProductId),
  ]);
  if (!canSeeProduct(groupIds, controls))
    throw new ForbiddenError("not allowed to move the bug to that product");
  if (!canEnterBug(groupIds, controls))
    throw new ForbiddenError("not allowed to move the bug to that product");
  if (!canEditBug(groupIds, controls))
    throw new ForbiddenError("not allowed to move the bug to that product");
}

/**
 * Re-validates a bug's groups after a product move: groups the target product
 * does not open (Open/Shown member control) are dropped, target Mandatory
 * groups are added, and the sorted before/after name lists are returned for
 * the history row.
 */
async function reconcileBugGroupsOnMove(
  tx: Pick<typeof prisma, "bugGroup" | "group">,
  bugId: number,
  targetProductId: number,
): Promise<{ before: string[]; after: string[] }> {
  const [current, controls] = await Promise.all([
    tx.bugGroup.findMany({
      where: { bugId },
      include: { group: { select: { id: true, name: true } } },
    }),
    getProductControls(targetProductId),
  ]);
  const retainable = new Set(
    controls
      .filter((c) => c.memberControl === "Open" || c.memberControl === "Shown")
      .map((c) => c.groupId),
  );
  const mandatory = controls.filter((c) => c.memberControl === "Mandatory");
  const before = current.map((bg) => bg.group.name).sort();
  const kept = current.filter((bg) => retainable.has(bg.groupId));
  const added = mandatory.length
    ? (
        await tx.group.findMany({
          where: { id: { in: mandatory.map((c) => c.groupId) } },
          select: { id: true, name: true },
        })
      ).filter((g) => !kept.some((k) => k.groupId === g.id))
    : [];
  if (current.length > 0)
    await tx.bugGroup.deleteMany({
      where: { bugId, groupId: { notIn: kept.map((k) => k.groupId) } },
    });
  if (added.length > 0)
    await tx.bugGroup.createMany({
      data: added.map((g) => ({ bugId, groupId: g.id })),
    });
  return {
    before,
    after: [...kept.map((k) => k.group.name), ...added.map((g) => g.name)].sort(),
  };
}

/** Field defaults and submitter-choice switches driven by the BugFields/BugChange parameters. */
async function applyCreateParams(
  input: CreateBugInput,
  parsed: ReturnType<typeof createBugSchema.parse>,
) {
  const [
    choosePriority,
    chooseMilestone,
    useMilestone,
    useQa,
    defaultPriority,
    defaultSeverity,
    platform,
    opsys,
  ] = await Promise.all([
    paramFlag("letsubmitterchoosepriority"),
    paramFlag("letsubmitterchoosemilestone"),
    getSystemParameter("usetargetmilestone").then((value) => value !== "0"),
    getSystemParameter("useqacontact").then((value) => value !== "0"),
    paramText("defaultpriority"),
    paramText("defaultseverity"),
    paramText("defaultplatform"),
    paramText("defaultopsys"),
  ]);
  const out = { ...parsed } as typeof parsed & {
    hardware?: string;
    os?: string;
  };
  if (input.priority === undefined || !choosePriority)
    out.priority = defaultPriority ?? "P3";
  if (input.severity === undefined && defaultSeverity !== null)
    out.severity = defaultSeverity;
  if (platform !== null) out.hardware = platform;
  if (opsys !== null) out.os = opsys;
  if (!chooseMilestone || !useMilestone) out.targetMilestoneId = undefined;
  if (!useQa) out.qaContactEmail = undefined;
  return out;
}

export async function createBug(input: CreateBugInput, actorUserId?: number) {
  const {
    description,
    keywords,
    seeAlso,
    deadline,
    targetMilestoneId,
    customFields,
    cc,
    dependsOn,
    blocks,
    commentIsPrivate,
    format,
    stepsToReproduce,
    actualResults,
    expectedResults,
    additionalInformation,
    ...rest
  } = await applyCreateParams(input, createBugSchema.parse(input));
  // Guided entry renders the sections into the first comment; default entry
  // keeps the raw description byte-for-byte. The actor's locale decides which
  // untouched form placeholders are omitted from a guided description.
  const actor = actorUserId !== undefined
    ? await prisma.user.findUnique({ where: { id: actorUserId }, select: { locale: true } })
    : null;
  const firstComment = formatBugDescription(
    format === 'guided'
      ? { format, stepsToReproduce, actualResults, expectedResults, additionalInformation }
      : { format: 'default', description },
    actor?.locale,
  );
  const data = {
    ...rest,
    deadline: deadline ? new Date(deadline) : deadline,
    estimatedTime: toTimeStorage(rest.estimatedTime),
    remainingTime: toTimeStorage(rest.remainingTime),
  };

  await assertReferencesExist(data);
  if (actorUserId !== undefined) {
    const [groupIds, controls] = await Promise.all([
      getUserGroupIds(actorUserId),
      getProductControls(data.productId),
    ]);
    if (!canEnterBug(groupIds, controls))
      throw new ForbiddenError("not allowed to enter bugs");
    // Time inputs are refused (before any write) to callers outside the
    // configured time-tracking group.
    if (
      (input.estimatedTime !== undefined || input.remainingTime !== undefined) &&
      !(await isTimeTrackingMember(actorUserId))
    ) {
      throw new ForbiddenError("not allowed to set time tracking fields");
    }
  }

  if (targetMilestoneId != null)
    await assertMilestoneInProduct(targetMilestoneId, data.productId);
  const component = await prisma.component.findUniqueOrThrow({
    where: { id: data.componentId },
  });
  // Bugzilla 5.2 ignores commentIsPrivate for non-insiders: the first comment
  // is stored public, so the private action is never granted. Unknown actors
  // (no user id) fail closed.
  const firstCommentPrivate =
    (commentIsPrivate ?? false) &&
    actorUserId !== undefined &&
    (await isInsider(actorUserId));

  try {
    return await prisma.$transaction(async (tx) => {
      const bug = await tx.bug.create({
        data: {
          ...data,
          assigneeEmail:
            data.assigneeEmail === undefined
              ? component.defaultAssignee
              : data.assigneeEmail,
          everconfirmed: data.status !== BugStatus.UNCONFIRMED,
          ...(targetMilestoneId != null && { targetMilestoneId }),
        },
      });
      if (keywords?.length) await setBugKeywords(tx, bug.id, keywords);
      let seeAlsoNormalized: string[] | null = null;
      if (seeAlso?.length && (await paramFlag("use_see_also"))) {
        // The create gate above: off means the supplied list is ignored.
        seeAlsoNormalized = normalizeSeeAlsoList(seeAlso);
        await tx.bugSeeAlso.createMany({
          data: seeAlsoNormalized.map((url) => ({ bugId: bug.id, url })),
        });
        const actorEmail =
          actorUserId === undefined
            ? data.reporterEmail
            : ((await tx.user.findUnique({
                where: { id: actorUserId },
                select: { email: true },
              }))?.email ?? data.reporterEmail);
        await applyCreateSeeAlso(tx, bug.id, seeAlsoNormalized, {
          userId: actorUserId,
          email: actorEmail,
        });
      }
      await setBugCustomValues(tx, bug.id, data.productId, customFields ?? {}, {
        mode: "create",
      });
      // Clone-style create: dependency edges, written with the related bugs
      // locked and revalidated inside this transaction (see-also pattern):
      // an invisible target rolls the whole create back (404), a target the
      // actor cannot edit refuses it (403), and each related bug records its
      // `blocks`/`dependson` row atomically.
      await applyCreateDependencies(
        tx,
        bug.id,
        dependsOn ?? [],
        blocks ?? [],
        {
          userId: actorUserId,
          email:
            actorUserId === undefined
              ? data.reporterEmail
              : ((await tx.user.findUnique({
                  where: { id: actorUserId },
                  select: { email: true },
                }))?.email ?? data.reporterEmail),
        },
      );
      for (const typed of cc ?? []) {
        const email = await resolveUserEmail(typed);
        const existing = await tx.bugCc.findUnique({
          where: { bugId_email: { bugId: bug.id, email } },
        });
        if (!existing) await tx.bugCc.create({ data: { bugId: bug.id, email } });
      }
      if (firstComment) {
        await tx.bugComment.create({
          data: {
            bugId: bug.id,
            authorEmail: data.reporterEmail,
            text: firstComment,
            isPrivate: firstCommentPrivate,
          },
        });
      }
      return seeAlsoNormalized !== null
        ? toApiBug({ ...bug, seeAlso: seeAlsoNormalized })
        : toApiBug(bug);
    });
  } catch (err) {
    throw mapAliasConflict(err);
  }
}

/** Maps a unique-constraint violation (alias) to a 409. */
function mapAliasConflict(err: unknown): unknown {
  return prismaCode(err) === "P2002"
    ? new ConflictError("alias already in use")
    : err;
}

/**
 * The time-tracking columns store the canonical two-decimal string of a
 * decimal(7,2) value (imported verbatim from Bugzilla); the API contract
 * (bugSchema) expresses them as JSON numbers.
 */
function toApiBug<T extends { estimatedTime: string | null; remainingTime: string | null }>(
  bug: T,
): Omit<T, "estimatedTime" | "remainingTime"> & {
  estimatedTime: number | null;
  remainingTime: number | null;
} {
  return {
    ...bug,
    // `== null` covers both the DB NULL and a row that predates the columns.
    estimatedTime: bug.estimatedTime == null ? null : Number(bug.estimatedTime),
    remainingTime: bug.remainingTime == null ? null : Number(bug.remainingTime),
  };
}

async function assertMilestoneInProduct(
  milestoneId: number,
  productId: number,
) {
  const milestone = await prisma.milestone.findUnique({
    where: { id: milestoneId },
  });
  if (milestone?.productId !== productId)
    throw new ValidationError(
      "target milestone does not belong to the bug's product",
    );
}

/**
 * "Add a bug field" checklist (generalised in M3): schema.prisma + migration;
 * `createBugSchema` (shared); UPDATABLE_FIELDS (here); `updateBugBody` (routes/rest.ts);
 * `bugSchema`/`bugRowSchema` (routes/schemas.ts); SCALAR_COLUMNS/COLUMNS (here);
 * CHART_FIELDS (shared search). Write history through recordActivity.
 */
export const UPDATABLE_FIELDS = [
  "productId",
  "componentId",
  "versionId",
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
  "estimatedTime",
  "remainingTime",
] as const;
export type BugPatch = Partial<
  Record<"summary" | "severity" | "priority", string | null>
> & {
  status?: BugStatus;
  resolution?: Resolution | null;
  duplicateOfId?: number | null;
  /** Taxonomy move: the effective (product, component, version) tuple. */
  productId?: number;
  componentId?: number;
  versionId?: number;
  assigneeEmail?: string | null;
  qaContactEmail?: string | null;
  alias?: string | null;
  whiteboard?: string | null;
  targetMilestoneId?: number | null;
  deadline?: string | Date | null;
  estimatedTime?: number | null;
  remainingTime?: number | null;
  keywords?: string[];
  groups?: string[];
  /** Full replacement of the see-also collection (normalized, deduped). */
  see_also?: string[];
  customFields?: Record<string, unknown>;
  /** Comment stored with the update; required by comment-required transitions. */
  comment?: string;
};

function assertOk(result: ValidationResult) {
  if (!result.ok) throw new WorkflowError(result.message);
}

/** The status/resolution/duplicateOfId a patch implies on top of the current bug. */
function deriveBugState(
  current: {
    status: string;
    resolution: unknown;
    duplicateOfId: number | null;
  },
  patch: BugPatch,
) {
  const status = (patch.status ?? current.status) as BugStatus;
  const reopen = isReopen(current.status as BugStatus, status);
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
  return {
    status,
    statusChanged: status !== current.status,
    resolution,
    duplicateOfId,
  };
}

/**
 * Per-group authorization on bug-group changes: a group may be added or removed
 * only by a user authorized for it — a member of the group, or a member of the
 * global `admin` group (which carries bless rights over every group). An
 * editBugs-only user who is not authorized cannot lift (or apply) a restriction
 * they are bound by, even when the group currently has no members.
 */
async function assertGroupChangeAllowed(
  tx: Pick<typeof prisma, "bugGroup" | "group" | "groupMember">,
  bugId: number,
  wanted: string[],
  actorUserId: number,
): Promise<void> {
  const wantedSet = new Set(wanted);
  const current = await tx.bugGroup.findMany({
    where: { bugId },
    include: { group: { select: { id: true, name: true } } },
  });
  const currentByName = new Map(current.map((bg) => [bg.group.name, bg.group]));
  const found = await tx.group.findMany({ where: { name: { in: wanted } } });
  const foundByName = new Map(found.map((g) => [g.name, g]));
  const added = found.filter((g) => !currentByName.has(g.name));
  const removed = current
    .map((bg) => bg.group)
    .filter((g) => !wantedSet.has(g.name));
  // An unknown wanted name is treated exactly like an unauthorized known
  // one: the same generic refusal, never revealing whether the group exists.
  const unknown = [...wantedSet]
    .filter((name) => !currentByName.has(name) && !foundByName.has(name))
    .map((name) => ({ name }) as { id?: number; name: string });
  const changed: { id?: number; name: string }[] = [...added, ...removed];
  if (changed.length === 0 && unknown.length === 0) return;
  const actorGroupIds = new Set(await getUserGroupIds(actorUserId));
  let actorIsAdmin: boolean | null = null;
  const isAdmin = async () => {
    if (actorIsAdmin === null) {
      const admin = await tx.group.findUnique({ where: { name: "admin" } });
      actorIsAdmin = admin !== null && actorGroupIds.has(admin.id);
    }
    return actorIsAdmin;
  };
  if (unknown.length > 0) {
    // An unknown group name is refused exactly like an unauthorized known
    // one for callers not authorized for group changes (admin, or a member
    // of some group that is not a product permission group): the refusal is
    // generic so it never reveals whether the group exists. Authorized
    // callers fall through to setBugGroups' plain 404.
    const memberOfPlainGroup = await tx.groupMember.findFirst({
      where: { userId: actorUserId, group: { productControls: { none: {} } } },
    });
    if (!(await isAdmin()) && memberOfPlainGroup === null) {
      throw new ForbiddenError(
        `not allowed to change group ${unknown[0].name}`,
      );
    }
  }
  for (const group of changed) {
    if (
      "visibleToGroupId" in group &&
      typeof group.visibleToGroupId === "number" &&
      !actorGroupIds.has(group.visibleToGroupId) &&
      (await paramFlag("usevisibilitygroups")) &&
      !(await isAdmin())
    ) {
      throw new ForbiddenError(`not allowed to change group ${group.name}`);
    }
    if (group.id !== undefined && actorGroupIds.has(group.id)) continue;
    if (await isAdmin()) continue;
    throw new ForbiddenError(`not allowed to change group ${group.name}`);
  }
}

/** BugChange-panel rules: required comments, milestone-on-accept and open-blocker guards. */
async function assertChangeParams(
  tx: Pick<typeof prisma, "bugDependency">,
  current: {
    id: number;
    status: string;
    resolution: string | null;
    targetMilestoneId: number | null;
  },
  patch: BugPatch,
  next: { status: BugStatus; statusChanged: boolean; resolution: unknown },
): Promise<void> {
  const hasComment = !!patch.comment?.trim();
  const resolutionChanged = next.resolution !== current.resolution;
  if (
    next.resolution === "DUPLICATE" &&
    resolutionChanged &&
    !hasComment &&
    (await paramFlag("commentonduplicate"))
  )
    throw new WorkflowError("marking a bug as a duplicate requires a comment");
  if (
    resolutionChanged &&
    next.resolution != null &&
    !hasComment &&
    (await paramFlag("commentonchange_resolution"))
  )
    throw new WorkflowError("changing the resolution requires a comment");
  if (
    next.statusChanged &&
    next.status === BugStatus.IN_PROGRESS &&
    (patch.targetMilestoneId ?? current.targetMilestoneId) == null &&
    (await paramFlag("musthavemilestoneonaccept"))
  )
    throw new WorkflowError("a target milestone is required to accept a bug");
  if (
    next.statusChanged &&
    RESOLVED_STATUSES.includes(next.status) &&
    (await paramFlag("noresolveonopenblockers"))
  ) {
    const open = await tx.bugDependency.count({
      where: {
        blocksId: current.id,
        blocker: { status: { notIn: [...RESOLVED_STATUSES] } },
      },
    });
    if (open > 0)
      throw new WorkflowError("cannot resolve a bug with open blockers");
  }
}

/** The exact interactive-transaction client type from `prisma.$transaction`. */
type TxClient = Parameters<Parameters<typeof prisma.$transaction>[0]>[0];

/**
 * The complete update pipeline for one bug (validation through mutation),
 * run inside the caller's transaction so multi-bug callers (mass change) can
 * commit or roll every bug back as one unit.
 */
export async function applyBugUpdate(
  tx: TxClient,
  { id, patch, actorEmail, actorUserId, expectedVersion }: { id: number; patch: BugPatch; actorEmail: string; actorUserId?: number; expectedVersion?: Pick<BugVersion, "deltaTs" | "activityId" | "commentId"> },
) {
  // Versioned updates lock the bug row before any read: concurrent updates
  // on the same bug serialize here, and under REPEATABLE READ the first
  // consistent read below establishes its snapshot only after the lock, so
  // the re-check sees everything committed before this transaction won the
  // race. (Unversioned callers keep the legacy, lock-free behavior.)
  if (expectedVersion !== undefined)
    await tx.$queryRaw`SELECT id FROM Bug WHERE id = ${id} FOR UPDATE`;
  // Snapshot of the pre-update bug (with component/CCs) so old recipients
  // can be notified on reassignment.
  const current = await tx.bug.findUnique({
    where: { id },
    include: {
      component: { include: { ccs: true } },
      ccs: { select: { email: true } },
      // Per-bug group visibility is an authorization gate for writes too.
      groups: { select: { group: { select: { id: true } } } },
    },
  });
  if (!current) throw new NotFoundError("bug not found");

  // A caller who cannot see the bug must not learn it exists or modify it, even
  // when product controls would allow editing. This mirrors the read paths
  // (404, no existence leak) and closes the write-side group-visibility gap.
  if (actorUserId !== undefined) {
    const visible = await canViewBugRow(current, { id: actorUserId, email: actorEmail });
    if (!visible) throw new NotFoundError("bug not found");
  }

  // Transactional mid-air re-check: a stale version that passed the route
  // pre-check but lost the race is a 409 with no side effects.
  if (expectedVersion !== undefined) {
    const collision = await midairCollision(tx, id, expectedVersion, { actorEmail, actorUserId });
    if (collision) throw collision;
  }

  // MOVED is the product-move marker: a manual MOVED resolution is a 409
  // before any mutation.
  if (patch.resolution === "MOVED")
    throw new WorkflowError("a bug cannot be manually resolved as MOVED");

  if (patch.whiteboard !== undefined && (await getSystemParameter("usestatuswhiteboard")) === "0")
    patch = { ...patch, whiteboard: undefined };
  // The effective taxonomy tuple after the patch; validation and the
  // target-product gates run against it.
  const effective = {
    productId: patch.productId ?? current.productId,
    componentId: patch.componentId ?? current.componentId,
    versionId: patch.versionId ?? current.versionId,
  };
  if (
    patch.productId !== undefined ||
    patch.componentId !== undefined ||
    patch.versionId !== undefined
  )
    await assertTupleConsistent(tx, effective);
  const productMoved = effective.productId !== current.productId;
  // A product move reconciles the bug's groups automatically, so an
  // explicit group list in the same request is refused.
  if (productMoved && patch.groups !== undefined)
    throw new ValidationError(
      "groups cannot be set in the same request as a product move",
    );
  if (productMoved && actorUserId !== undefined)
    await assertMoveAllowed(actorUserId, effective.productId);
  // A retained (not re-supplied) milestone must belong to the new product.
  const effectiveMilestoneId =
    patch.targetMilestoneId !== undefined
      ? patch.targetMilestoneId
      : current.targetMilestoneId;
  if (effectiveMilestoneId != null)
    await assertMilestoneInProduct(effectiveMilestoneId, effective.productId);
  // Marking a still-open bug DUPLICATE moves it to the configured status.
  let duplicateMove = false;
  if (
    patch.resolution === "DUPLICATE" &&
    patch.status === undefined &&
    !RESOLVED_STATUSES.includes(current.status as BugStatus)
  ) {
    patch = {
      ...patch,
      status: (await paramText("duplicate_or_move_bug_status")) as BugStatus,
    };
    duplicateMove = true;
  }

  const currentStatus = current.status as BugStatus;
  let { status, statusChanged, resolution, duplicateOfId } = deriveBugState(
    current,
    patch,
  );

  if (actorUserId !== undefined) {
    const [groupIds, controls] = await Promise.all([
      getUserGroupIds(actorUserId),
      getProductControls(current.productId),
    ]);
    if (!canEditBug(groupIds, controls))
      throw new ForbiddenError("not allowed to edit this bug");
    // Time patches are refused (before any write) to callers outside the
    // configured time-tracking group.
    if (
      (patch.estimatedTime !== undefined || patch.remainingTime !== undefined) &&
      !(await isTimeTrackingMember(actorUserId))
    ) {
      throw new ForbiddenError("not allowed to set time tracking fields");
    }
    if (
      statusChanged &&
      status === BugStatus.CONFIRMED &&
      !canConfirmBug(groupIds, controls)
    ) {
      throw new ForbiddenError("not allowed to confirm this bug");
    }
  }

  if (statusChanged) {
    const transition = duplicateMove
      ? { commentRequired: false }
      : await findTransition(tx, currentStatus, status);
    if (!transition)
      throw new WorkflowError(
        `invalid status transition: ${currentStatus} -> ${status}`,
      );
    if (transition.commentRequired && !patch.comment?.trim())
      throw new WorkflowError(
        `transition ${currentStatus} -> ${status} requires a comment`,
      );
  }
  await assertChangeParams(tx, current, patch, {
    status,
    statusChanged,
    resolution,
  });
  // Duplicate-target safety, before any mutation: a target the actor cannot
  // see is a 404 (existence is never leaked), and a back-reference is a 409.
  let dupTarget: {
    id: number;
    reporterEmail: string;
    productId: number;
    reporterAccessible: boolean;
    cclistAccessible: boolean;
    duplicateOfId: number | null;
    ccs: { email: string }[];
    groups: { group: { id: number } }[];
  } | null = null;
  if (duplicateOfId != null) {
    if (duplicateOfId === id)
      throw new WorkflowError("a bug cannot duplicate itself");
    dupTarget = await tx.bug.findUnique({
      where: { id: duplicateOfId },
      select: {
        id: true,
        reporterEmail: true,
        productId: true,
        reporterAccessible: true,
        cclistAccessible: true,
        duplicateOfId: true,
        ccs: { select: { email: true } },
        groups: { select: { group: { select: { id: true } } } },
      },
    });
    if (
      !dupTarget ||
      (actorUserId !== undefined &&
        !(await canViewBugRow(dupTarget, { id: actorUserId, email: actorEmail })))
    )
      throw new NotFoundError("duplicate target not found");
    let cursor: { duplicateOfId: number | null } | null = dupTarget;
    const seen = new Set<number>([id]);
    while (cursor?.duplicateOfId != null) {
      if (cursor.duplicateOfId === id)
        throw new WorkflowError("duplicate target would create a cycle");
      if (seen.has(cursor.duplicateOfId)) break;
      seen.add(cursor.duplicateOfId);
      cursor = await tx.bug.findUnique({
        where: { id: cursor.duplicateOfId },
        select: { duplicateOfId: true },
      });
    }
  }
  // Re-submitting an unchanged duplicate relationship is a no-op: the
  // supplied comment is not stored and no marker/CC artifacts repeat.
  const duplicateUnchanged =
    patch.duplicateOfId != null && patch.duplicateOfId === current.duplicateOfId;

  if (patch.comment?.trim() && !duplicateUnchanged) {
    await tx.bugComment.create({
      data: { bugId: id, authorEmail: actorEmail, text: patch.comment },
    });
  }

  if (
    statusChanged ||
    patch.resolution !== undefined ||
    patch.duplicateOfId !== undefined
  ) {
    assertOk(validateResolution(status, resolution, duplicateOfId));
  }

  // Extension seam: onBugBeforeUpdate runs after validation, before mutation.
  // Handlers may mutate their patch view (writes persist) or throw HookVetoError
  // to abort the update with no mutation.
  await runBugBeforeUpdateHooks({
    id,
    patch: patch as Record<string, unknown>,
    actorEmail,
  });

  // Recompute so hook mutations to the derived fields persist as well.
  ({ status, statusChanged, resolution, duplicateOfId } = deriveBugState(
    current,
    patch,
  ));

  const deadline =
    patch.deadline == null ? patch.deadline : new Date(patch.deadline);
  const next = { ...patch, status, resolution, duplicateOfId, deadline };
  const norm = (v: unknown) => (v instanceof Date ? v.toISOString() : v);
  // Stored time columns are two-decimal strings; compare numerically so a
  // patch that repeats the stored value is a no-op (no activity row).
  const timeValue = (field: (typeof UPDATABLE_FIELDS)[number]) =>
    (current[field] as string | null) == null
      ? null
      : Number(current[field] as string);
  const isTimeField = (field: string) =>
    field === "estimatedTime" || field === "remainingTime";
  const changes = UPDATABLE_FIELDS.filter((field) => {
    if (next[field] === undefined) return false;
    if (isTimeField(field)) {
      return (next[field] as number | null) !== timeValue(field);
    }
    return norm(next[field]) !== norm(current[field]);
  });

  const data: Record<string, unknown> = Object.fromEntries(
    changes.map((field) => [
      field,
      isTimeField(field)
        ? toTimeStorage(next[field] as number | null)
        : next[field],
    ]),
  );
  const everconfirmed =
    statusChanged &&
    status === BugStatus.CONFIRMED &&
    !current.everconfirmed;
  if (everconfirmed) data.everconfirmed = true;

  const activity: ActivityChange[] = [];
  // Taxonomy history (productId/componentId/versionId) records the human-readable
  // NAME, matching Bugzilla 5.2 bugs_activity and the importer's verbatim names.
  // The REST envelope is unchanged: activity values are strings either way.
  const taxonomyTable = (field: string): "product" | "component" | "version" | null =>
    field === "productId" ? "product" : field === "componentId" ? "component" : field === "versionId" ? "version" : null;
  // Resolve every taxonomy id touched by this update to its name once, so a
  // three-field move issues at most three lookups total.
  const taxonomyNames = new Map<string, string>();
  const addTaxonomyName = async (table: "product" | "component" | "version", value: unknown): Promise<string> => {
    const key = `${table}:${String(value)}`;
    const cached = taxonomyNames.get(key);
    if (cached !== undefined) return cached;
    const id = Number(value);
    const row =
      table === "product"
        ? await tx.product.findUnique({ where: { id }, select: { name: true } })
        : table === "component"
          ? await tx.component.findUnique({ where: { id }, select: { name: true } })
          : await tx.version.findUnique({ where: { id }, select: { name: true } });
    const name = row?.name ?? String(value);
    taxonomyNames.set(key, name);
    return name;
  };
  for (const field of changes) {
    const table = taxonomyTable(field);
    const oldValue = table ? await addTaxonomyName(table, current[field]) : current[field];
    const newValue = table
      ? await addTaxonomyName(table, next[field])
      : isTimeField(field)
        // Canonicalize time newValues to the stored two-decimal form so
        // history old/new values match the column representation.
        ? toTimeStorage(next[field] as number | null)
        : next[field];
    activity.push(await recordActivity(tx, id, actorEmail, field, oldValue, newValue));
  }
  if (everconfirmed)
    activity.push(
      await recordActivity(
        tx,
        id,
        actorEmail,
        "everconfirmed",
        false,
        true,
      ),
    );
  if (patch.keywords !== undefined) {
    const { before, after } = await setBugKeywords(tx, id, patch.keywords);
    if (before.join(",") !== after.join(","))
      activity.push(
        await recordActivity(
          tx,
          id,
          actorEmail,
          "keywords",
          before.join(",") || null,
          after.join(",") || null,
        ),
      );
  }
  if (patch.groups !== undefined) {
    if (actorUserId !== undefined)
      await assertGroupChangeAllowed(tx, id, patch.groups, actorUserId);
    const { before, after } = await setBugGroups(tx, id, patch.groups);
    if (before.join(",") !== after.join(","))
      activity.push(
        await recordActivity(
          tx,
          id,
          actorEmail,
          "bug_group",
          before.join(",") || "",
          after.join(",") || "",
        ),
      );
  }
  // A product move re-validates the bug's groups automatically (one sorted
  // diff row); explicit groups were refused above for the same request.
  if (productMoved) {
    const { before, after } = await reconcileBugGroupsOnMove(
      tx,
      id,
      effective.productId,
    );
    if (before.join(",") !== after.join(","))
      activity.push(
        await recordActivity(
          tx,
          id,
          actorEmail,
          "bug_group",
          before.join(",") || "",
          after.join(",") || "",
        ),
      );
  }
  if (patch.see_also !== undefined) {
    // Inside this transaction, so a see-also failure (disabled parameter,
    // unknown local target, missing edit permission on a reciprocal bug)
    // rolls the whole update back. Permission needs the actor's user id.
    if (actorUserId === undefined)
      throw new ForbiddenError("not allowed to edit this bug");
    const replacement = await replaceSeeAlsoInTx(
      tx,
      id,
      patch.see_also,
      actorEmail,
      actorUserId,
    );
    for (const change of replacement.activity) activity.push(change);
  }
  if (patch.customFields !== undefined) {
    // Lock the bug row first so concurrent custom-value syncs serialise: no deadlock
    // (P2034) and the 'before' values read below are not stale.
    await tx.$queryRaw`SELECT id FROM Bug WHERE id = ${id} FOR UPDATE`;
    // On a product move the values are validated against the product the bug
    // will be in AFTER the move (effective.productId), like Bugzilla — a
    // source-only field is refused and a target-only field is accepted.
    const cfChanges = await setBugCustomValues(
      tx,
      id,
      effective.productId,
      patch.customFields,
      {
        mode: "update",
      },
    );
    for (const change of cfChanges)
      activity.push(
        await recordActivity(
          tx,
          id,
          actorEmail,
          change.name,
          change.before,
          change.after,
        ),
      );
  }

  // Duplicate side effects (marker comments both ways; source reporter CC'd
  // onto the target when registered, unrelated to it, and able to see it)
  // run only when the duplicate relationship actually changes.
  let duplicateTargetId: number | null = null;
  if (duplicateOfId != null && duplicateOfId !== current.duplicateOfId && dupTarget) {
    duplicateTargetId = duplicateOfId;
    await tx.bugComment.create({
      data: {
        bugId: id,
        authorEmail: actorEmail,
        text: `*** This bug has been marked as a duplicate of bug ${duplicateOfId} ***`,
      },
    });
    await tx.bugComment.create({
      data: {
        bugId: duplicateOfId,
        authorEmail: actorEmail,
        text: `*** Bug ${id} has been marked as a duplicate of this bug. ***`,
      },
    });
    const reporter = await tx.user.findFirst({
      where: { email: current.reporterEmail },
      select: { id: true, email: true },
    });
    const reporterKey = (reporter?.email ?? current.reporterEmail).toLowerCase();
    const alreadyRelated =
      dupTarget.reporterEmail.toLowerCase() === reporterKey ||
      dupTarget.ccs.some((c) => c.email.toLowerCase() === reporterKey);
    if (
      reporter &&
      !alreadyRelated &&
      (await canViewBugRow(dupTarget, { id: reporter.id, email: reporter.email }))
    ) {
      await tx.bugCc.create({ data: { bugId: duplicateOfId, email: reporter.email } });
      await recordActivity(tx, duplicateOfId, actorEmail, "cc", null, reporter.email);
    }
  }

  return {
    bug: await tx.bug.update({ where: { id }, data }),
    activity,
    oldBug: current,
    duplicateTargetId,
  };
}

export async function updateBug(
  id: number,
  patch: BugPatch,
  actorEmail: string,
  actorUserId?: number,
  expectedVersion?: Pick<BugVersion, "deltaTs" | "activityId" | "commentId">,
) {
  let result;
  try {
    result = await prisma.$transaction((tx) =>
      applyBugUpdate(tx, { id, patch, actorEmail, actorUserId, expectedVersion }),
    );
  } catch (err) {
    throw mapAliasConflict(err);
  }
  const { bug, activity, oldBug, duplicateTargetId } = result;
  // Extension seam: onBugAfterUpdate runs after the commit, before bugmail.
  await runBugAfterUpdateHooks({ id, bug, activity, oldBug, actorEmail });
  if (activity.length > 0) {
    await sendBugMail(
      id,
      actorEmail,
      activity,
      "FIELD_CHANGE",
      undefined,
      oldBug,
    ).catch((err: unknown) => {
      console.error(
        "[bugmail] failed to send field-change notification for bug %d: %s",
        id,
        err,
      );
    });
  }
  // The target's marker comment mails like an ordinary comment.
  if (duplicateTargetId !== null) {
    await sendBugMail(
      duplicateTargetId,
      actorEmail,
      [],
      "COMMENT",
      `*** Bug ${id} has been marked as a duplicate of this bug. ***`,
    ).catch((err: unknown) => {
      console.error(
        "[bugmail] failed to send duplicate marker notification for bug %d: %s",
        duplicateTargetId,
        err,
      );
    });
  }
  return toApiBug(bug);
}

/** The bug's current version: the newest change timestamp plus high-water
 * activity/comment ids. delta_ts covers comments and CC changes, which do not
 * bump the bug row's updatedAt, so a version is stable until a real change. */
export interface BugVersion {
  deltaTs: string;
  activityId: number;
  commentId: number;
}

export async function getBugVersion(bugId: number): Promise<BugVersion> {
  return bugVersionIn(prisma, bugId);
}

/** Same computation as `getBugVersion`, read through the given client. */
async function bugVersionIn(
  db: Pick<typeof prisma, "bug" | "bugActivity" | "bugComment" | "$transaction">,
  bugId: number,
): Promise<BugVersion> {
  // Single-row aggregates (max id + max createdAt per table) instead of
  // loading every activity/comment row of the bug.
  const [bug, activity, comment] = await db.$transaction([
    db.bug.findUniqueOrThrow({ where: { id: bugId }, select: { updatedAt: true } }),
    db.bugActivity.aggregate({ where: { bugId }, _max: { id: true, createdAt: true } }),
    db.bugComment.aggregate({ where: { bugId }, _max: { id: true, createdAt: true } }),
  ]);
  const newest = [bug.updatedAt, activity._max.createdAt, comment._max.createdAt].filter(
    (d): d is Date => d !== null,
  );
  return {
    deltaTs: newest.reduce((max, d) => (d > max ? d : max)).toISOString(),
    activityId: activity._max.id ?? 0,
    commentId: comment._max.id ?? 0,
  };
}

/**
 * Activity and comment rows written after `version`; same-timestamp rows are
 * ordered by their high-water id, so a change in the very same millisecond is
 * still detected. Rows are raw — the caller filters visibility for the reply.
 */
export async function findMidairChanges(
  bugId: number,
  version: Pick<BugVersion, "deltaTs" | "activityId" | "commentId">,
) {
  return findMidairChangesIn(prisma, bugId, version);
}

async function findMidairChangesIn(
  db: Pick<typeof prisma, "bugActivity" | "bugComment" | "$transaction">,
  bugId: number,
  version: Pick<BugVersion, "deltaTs" | "activityId" | "commentId">,
) {
  const delta = new Date(version.deltaTs);
  const [activity, comments] = await db.$transaction([
    db.bugActivity.findMany({
      where: {
        bugId,
        OR: [{ createdAt: { gt: delta } }, { createdAt: delta, id: { gt: version.activityId } }],
      },
      orderBy: { id: "asc" },
    }),
    db.bugComment.findMany({
      where: {
        bugId,
        OR: [{ createdAt: { gt: delta } }, { createdAt: delta, id: { gt: version.commentId } }],
      },
      orderBy: { id: "asc" },
    }),
  ]);
  return { activity, comments };
}

/**
 * Builds the 409 mid-air collision (or null) for an update based on
 * `version`, visibility-filtering the intervening history for the actor.
 * Shared by the route pre-check and the in-transaction re-check, so both
 * produce the same `{ delta_ts, token, activity, comments }` envelope.
 * Under REPEATABLE READ the caller must have already locked the bug row
 * (the pre-check has no such requirement: it is only an early exit).
 */
export async function midairCollision(
  db: Pick<typeof prisma, "bug" | "bugActivity" | "bugComment" | "$transaction">,
  bugId: number,
  version: Pick<BugVersion, "deltaTs" | "activityId" | "commentId">,
  actor: { actorEmail: string; actorUserId?: number },
): Promise<MidairCollisionError | null> {
  const { activity, comments } = await findMidairChangesIn(db, bugId, version);
  if (activity.length === 0 && comments.length === 0) return null;
  // CC-only changes are merged silently, like the legacy pre-check.
  if (comments.length === 0 && activity.every((row) => row.field === "cc")) return null;
  const insider =
    actor.actorUserId !== undefined && (await isInsider(actor.actorUserId));
  const canSeeTime =
    actor.actorUserId !== undefined && (await isTimeTrackingMember(actor.actorUserId));
  const current = await bugVersionIn(db, bugId);
  return new MidairCollisionError({
    delta_ts: current.deltaTs,
    token: issueUpdateToken({ credential: actor.actorEmail, bugId, ...current }, new Date()),
    activity: (insider ? activity : activity.filter((row) => !row.isPrivate))
      .filter((row) => canSeeTime || !isTimeActivityField(row.field))
      .map((row) => ({
        id: row.id,
        bugId: row.bugId,
        actorEmail: row.actorEmail,
        field: row.field,
        oldValue: row.oldValue,
        newValue: row.newValue,
        createdAt: row.createdAt,
      })),
    comments: (insider ? comments : comments.filter((c) => !c.isPrivate)).map((c) => ({
      id: c.id,
      bugId: c.bugId,
      authorEmail: c.authorEmail,
      text: c.text,
      isPrivate: c.isPrivate,
      createdAt: c.createdAt,
      isMarkdown: c.isMarkdown,
      workTime: canSeeTime && c.workTime != null ? Number(c.workTime) : null,
    })),
  });
}

/**
 * A bug's activity history. Rows belonging to a private attachment are hidden
 * from viewers who are not members of the `insider` group (their existence
 * must not leak through history), and time rows are hidden from viewers who
 * are not members of `timetrackinggroup`.
 */
export async function listActivity(bugId: number, viewerId?: number) {
  const rows = await prisma.bugActivity.findMany({
    where: { bugId },
    orderBy: { id: "asc" },
  });
  // Private rows (durable isPrivate marker, e.g. private-attachment history)
  // are insider-only. An undefined viewer (compat callers) fails closed:
  // anonymous is not insider.
  const visible =
    viewerId !== undefined && (await isInsider(viewerId))
      ? rows
      : rows.filter((row) => !row.isPrivate);
  // Time redaction applies to viewer-scoped reads only: a read with no
  // resolved viewer is returned without time redaction.
  if (viewerId === undefined) return visible;
  return redactTimeActivity(visible, viewerId);
}

/** Fetches a bug by numeric id or (case-insensitive) alias; keywords is a sorted array of names. */
export async function getBug(
  idOrAlias: number | string,
  viewerUserId: number,
  viewerEmail?: string,
) {
  const where =
    typeof idOrAlias === "number" ? { id: idOrAlias } : { alias: idOrAlias }; // MySQL default collation is case-insensitive
  const found = await prisma.bug.findFirst({
    where,
    include: {
      keywords: { select: { keyword: { select: { name: true } } } },
      seeAlso: { select: { url: true }, orderBy: { id: "asc" } },
      customValues: {
        include: { option: { select: { value: true } } },
        orderBy: { id: "asc" },
      },
    },
  });
  const visible = found
    ? await canViewBug(found.id, viewerUserId, viewerEmail)
    : false;
  if (!found || !visible) throw new NotFoundError("bug not found");
  // A restricted duplicate target must not leak through the visible bug.
  if (
    found.duplicateOfId != null &&
    !(await canViewBug(found.duplicateOfId, viewerUserId, viewerEmail))
  )
    found.duplicateOfId = null;
  const { keywords, customValues, seeAlso, ...bug } = found;
  const defs = await loadDefinitions();
  // Callers that already know the viewer's email pass it in; the lookup below
  // is a fallback for direct test callers that only have the user id.
  const me =
    viewerEmail !== undefined
      ? { email: viewerEmail }
      : await prisma.user.findUnique({
          where: { id: viewerUserId },
          select: { email: true },
        });
  const seeAlsoUrls = seeAlso.map((row) => row.url);
  const seeAlsoSorted = [...seeAlsoUrls].sort();
  return withMyVote(
    toApiBug({
      ...bug,
      keywords: keywordNames(keywords),
      ...(seeAlsoSorted.length > 0
        ? { seeAlso: seeAlsoSorted, see_also: seeAlsoSorted }
        : {}),
      customFields: customFieldValues(defs, found.productId, customValues),
    }),
    me?.email,
  );
}

type CustomValueRow = {
  fieldId: number;
  value: string | null;
  valueText: string | null;
  valueDate: Date | null;
  valueInt: number | null;
  option: { value: string } | null;
};

/**
 * Shapes a bug's stored custom values as `Record<cfName, value>`: every
 * applicable field with a value or `null`/`[]` when unset (inactive fields only
 * appear when they hold a value), dates as `YYYY-MM-DD`, selects as option values.
 */
function customFieldValues(
  defs: CustomFieldView[],
  productId: number,
  rows: CustomValueRow[],
): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const def of defs) {
    if (def.productIds.length > 0 && !def.productIds.includes(productId))
      continue;
    const values = rows.filter((r) => r.fieldId === def.id);
    if (!def.isActive && values.length === 0) continue;
    out[def.name] = customFieldValue(def, values);
  }
  return out;
}

function customFieldValue(
  def: CustomFieldView,
  rows: CustomValueRow[],
): unknown {
  switch (def.type) {
    case "MULTI_SELECT":
      return rows
        .map((r) => r.option?.value ?? "")
        .filter(Boolean)
        .sort();
    case "TEXT":
    case "LARGE_TEXT":
      return rows[0]?.valueText ?? null;
    case "BUG_ID":
      return rows[0]?.valueInt ?? null;
    case "BUG_URLS":
      return rows[0]?.valueText ? rows[0].valueText.split(URL_SEPARATOR) : [];
    case "SELECT":
      return rows[0]?.option?.value ?? null;
    case "DATE":
      return rows[0]?.valueDate
        ? rows[0].valueDate.toISOString().slice(0, 10)
        : null;
    case "BOOLEAN":
      return rows[0] ? rows[0].value === "1" : null;
  }
}

/**
 * Clone-draft custom fields: the detail view's mapping, but TEXT/LARGE_TEXT
 * values fall back to the raw `value` column so whatever is stored on the
 * source bug travels into the prefilled form.
 */
export function cloneCustomFieldValues(
  defs: CustomFieldView[],
  productId: number,
  rows: CustomValueRow[],
): Record<string, unknown> {
  return customFieldValues(
    defs,
    productId,
    rows.map((r) => ({ ...r, valueText: r.valueText ?? r.value })),
  );
}

/** Adds the sorted keyword names to a bug row (for API responses). */
export async function withKeywords<T extends { id: number }>(bug: T) {
  const rows = await prisma.bugKeyword.findMany({
    where: { bugId: bug.id },
    select: { keyword: { select: { name: true } } },
  });
  return { ...bug, keywords: keywordNames(rows) };
}

/** Adds the current see-also URL set to a bug row (the PUT response). */
export async function withSeeAlso<T extends { id: number }>(bug: T) {
  // Read through the bug relation rather than a separate table access: unit
  // tests that mock the db with the plain bug row shape keep working (the
  // relation is absent there and reads as an empty set).
  const row = await prisma.bug.findUnique({
    where: { id: bug.id },
    select: { id: true, seeAlso: { select: { url: true }, orderBy: { url: "asc" } } },
  });
  return { ...bug, seeAlso: (row?.seeAlso ?? []).map((r) => r.url) };
}

/** Adds the custom-field values in the same shape getBug produces (for API responses). */
export async function withCustomFields<
  T extends { id: number; productId: number },
>(bug: T) {
  const rows: CustomValueRow[] = await prisma.bugCustomValue.findMany({
    where: { bugId: bug.id },
    include: { option: { select: { value: true } } },
    orderBy: { id: "asc" },
  });
  return {
    ...bug,
    customFields: customFieldValues(
      await loadDefinitions(),
      bug.productId,
      rows,
    ),
  };
}

/**
 * Adds `myVote`, the viewer's own vote count (0 when they have none), to a bug
 * response (M5 follow-up: the detail response folds the viewer's vote state in).
 */
export async function withMyVote<T extends { id: number }>(
  bug: T,
  viewerEmail: string | undefined,
) {
  const mine =
    viewerEmail === undefined
      ? null
      : await prisma.bugVote.findUnique({
          where: { bugId_email: { bugId: bug.id, email: viewerEmail } },
          select: { count: true },
        });
  return { ...bug, myVote: mine?.count ?? 0 };
}

function keywordNames(rows: { keyword: { name: string } }[]): string[] {
  return rows.map((r) => r.keyword.name).sort();
}

/**
 * Public column names whose backing Prisma field differs (M5): `votes` is the
 * API name for the denormalized `Bug.votesTotal`, always kept equal to
 * `SUM(BugVote.count)` by the vote mutations.
 */
const COLUMN_DB_FIELD: Record<string, string> = { votes: "votesTotal" };

const SCALAR_COLUMNS = [
  "id",
  "summary",
  "status",
  "priority",
  "severity",
  "resolution",
  "createdAt",
  "updatedAt",
  "assigneeEmail",
  "qaContactEmail",
  "alias",
  "whiteboard",
  "targetMilestoneId",
  "deadline",
  "everconfirmed",
  "votes",
  "estimatedTime",
  "remainingTime",
];
export { COLUMNS, DEFAULT_COLUMNS };
const DEFAULT_LIMIT = 50;
const MAX_LIMIT = 250;

export type BugRow = { id: number } & Record<string, any>;

export type BugListQuery = {
  quickSearch?: string;
  chart?: BooleanChart;
  columns?: string[];
  /** Comma-separated sortable columns, applied left-to-right. */
  sort?: string;
  /** Comma-separated `asc`/`desc`, one per `sort` key (missing keys default to asc). */
  dir?: string;
  limit?: number;
  offset?: number;
};

/** Maps a public column name to a Prisma orderBy input (`votes` sorts on votesTotal). */
function orderByInput(
  column: string,
  dir: "asc" | "desc",
): Prisma.BugOrderByWithRelationInput {
  switch (column) {
    case "assignee":
      return { assigneeEmail: dir };
    case "product":
      return { product: { name: dir } };
    case "component":
      return { component: { name: dir } };
    default:
      return {
        [COLUMN_DB_FIELD[column] ?? column]: dir,
      } as Prisma.BugOrderByWithRelationInput;
  }
}

/** Raising the 250-row clamp (CSV export caps at CSV_ROW_CAP instead). */
export type ListBugsOptions = { maxLimit?: number };

/** Maps a parsed quicksearch clause set into AND-of-OR-groups (chart layout). */
function quickSearchGroups(quickSearch: string): BooleanChart {
  return quickSearchToChart(parseQuickSearch(quickSearch));
}

/** Chart fields a regex leaf may target (chart field → flat table column). */
const REGEXP_COLUMNS: Record<string, string> = {
  summary: 'summary',
  resolution: 'resolution',
  status: 'status',
  severity: 'severity',
  priority: 'priority',
  platform: 'hardware',
  os: 'os',
  reporter: 'reporterEmail',
  qa_contact: 'qaContactEmail',
  assigned_to: 'assigneeEmail',
  alias: 'alias',
  whiteboard: 'whiteboard',
};

const REGEX_OPERATORS = new Set(['regexp', 'notregexp']);
const HISTORY_OPERATORS = new Set(['changedbefore', 'changedafter', 'changedfrom', 'changedto', 'changedby']);

/** Extracts regexp/history leaves from one OR group. */
function rawSqlLeaves(group: Condition[]): Condition[] {
  return group.filter((c) => REGEX_OPERATORS.has(c.operator) || HISTORY_OPERATORS.has(c.operator));
}

class SearchQueryError extends Error {}

/** Validates a regexp pattern (real regex semantics; invalid patterns map to 400). */
function validateRegexpPattern(pattern: unknown): string {
  if (typeof pattern !== 'string' || pattern === '') {
    throw new SearchQueryError('regexp requires a pattern');
  }
  try {
    // eslint-disable-next-line no-new
    new RegExp(pattern);
  } catch (err) {
    throw new SearchQueryError(`invalid regexp: ${err instanceof Error ? err.message : String(err)}`);
  }
  return pattern;
}

/** Bug ids whose flat column matches the regexp (notregexp is applied by the caller). */
async function regexpMatchingIds(
  field: string,
  pattern: string,
): Promise<number[]> {
  const column = REGEXP_COLUMNS[field];
  if (!column) throw new SearchQueryError(`unsupported regexp field: ${field}`);
  const value = validateRegexpPattern(pattern);
  const columnRef = Prisma.raw(column);
  try {
    const rows = await prisma.$queryRaw<{ id: number }[]>`SELECT id FROM Bug WHERE ${columnRef} REGEXP ${value}`;
    return rows.map((row) => row.id);
  } catch (err) {
    if (prismaCode(err) === 'P2010' && String((err as { message?: unknown })?.message ?? '').includes('3819')) {
      throw new SearchQueryError('invalid regexp for database');
    }
    throw err;
  }
}

/** Bug ids with matching activity on the selected field; private rows are insider-only. */
async function historyMatchingIds(
  leaf: Condition,
  value: string,
  viewerUserId: number,
): Promise<number[]> {
  const where: Prisma.BugActivityWhereInput = {
    field: leaf.field,
    ...((await isInsider(viewerUserId)) ? {} : { isPrivate: false }),
  };
  if (leaf.operator === 'changedfrom') where.oldValue = value;
  else if (leaf.operator === 'changedto') where.newValue = value;
  else if (leaf.operator === 'changedby') where.actorEmail = value;
  else {
    const date = resolveDateValue(value);
    if (Number.isNaN(date.getTime())) throw new SearchQueryError(`invalid date value: ${value}`);
    where.createdAt = leaf.operator === 'changedafter' ? { gt: date } : { lt: date };
  }
  const rows = await prisma.bugActivity.findMany({ where, select: { bugId: true }, distinct: ['bugId'] });
  return rows.map((row) => row.bugId);
}

/**
 * Compiles a quicksearch/chart query into a where input scoped to the viewer's
 * visible products. Shared by `listBugs` and `runReport` (M4).
 *
 * Time predicates are handled specially: they are refused to non-members of
 * `timetrackinggroup` (403). The time columns are strings (and `actualTime` is
 * a derived sum, not a column), so a time condition never becomes a Prisma
 * leaf; each OR group's time conditions compile to an id sub-filter that ORs
 * with the group's other leaves, preserving the chart's AND-of-OR-groups.
 */
export async function compileBugWhere(
  viewerUserId: number,
  query: Pick<BugListQuery, "quickSearch" | "chart">,
): Promise<Prisma.BugWhereInput> {
  const cfDefs = new Map((await loadDefinitions()).map((d) => [d.name, d]));
  const timePredicate = (c: Condition) =>
    (TIME_CHART_FIELDS as readonly string[]).includes(c.field);
  const chart = query.chart ?? [];
  // Each OR group's conditions, kept parallel to the combined groups.
  let quickGroupsRaw: BooleanChart;
  try {
    quickGroupsRaw = quickSearchGroups(query.quickSearch ?? "");
  } catch (err) {
    // Quicksearch parser failures (malformed input) surface as a 400 envelope.
    throw new ValidationError(
      err instanceof Error ? err.message : "invalid quicksearch",
    );
  }
  // Split every group into the pieces that cannot be compiled by compileChart:
  // time predicates (string/derived columns), regexp/history leaves (raw SQL).
  const allGroups: BooleanChart = [...quickGroupsRaw, ...chart];
  const groupParts = allGroups.map((group) => {
    const raw = rawSqlLeaves(group);
    const plain = group.filter((c) => !timePredicate(c) && !raw.includes(c));
    return { plain, time: timePredicateGroupsFromChart([group])[0] ?? [], raw };
  });
  const timeGroupsAll = groupParts.map((p) => p.time);
  if (timeGroupsAll.some((group) => group.length > 0) && !(await isTimeTrackingMember(viewerUserId))) {
    throw new ForbiddenError("not allowed to search time fields");
  }
  let compiled;
  try {
    // Definitions reach the pure compiler as plain data; unknown cf_ names throw there.
    compiled = compileChart(
      groupParts.map((p) => p.plain),
      { customFields: Object.fromEntries(cfDefs) },
    );
  } catch (err) {
    throw new ValidationError(
      err instanceof Error ? err.message : "invalid chart",
    );
  }
  const compiledGroups =
    groupParts.length === 0
      ? []
      : (compiled.where as { AND: Prisma.BugWhereInput[] }).AND;

  // Build each raw-SQL id sub-filter for the group's regexp/history leaves.
  let rawFilters: Prisma.BugWhereInput[][];
  try {
    rawFilters = [];
    for (let i = 0; i < groupParts.length; i++) {
      const filters: Prisma.BugWhereInput[] = [];
      for (const leaf of groupParts[i]!.raw) {
        const value = typeof leaf.value === "boolean" ? String(leaf.value) : leaf.value ?? "";
        if (REGEX_OPERATORS.has(leaf.operator)) {
          const ids = await regexpMatchingIds(leaf.field, value);
          const isNeg = leaf.operator === "notregexp" || leaf.negated === true;
          filters.push(isNeg ? { id: { not: { in: ids } } } : { id: { in: ids } });
          continue;
        }
        const ids = await historyMatchingIds(leaf, value, viewerUserId);
        filters.push(leaf.negated === true ? { id: { not: { in: ids } } } : { id: { in: ids } });
      }
      rawFilters.push(filters);
    }
  } catch (err) {
    if (err instanceof SearchQueryError) throw new ValidationError(err.message);
    throw err;
  }

  const and: Prisma.BugWhereInput[] = [
    { productId: { in: await getVisibleProductIds(viewerUserId) } },
    bugGroupVisibilityCondition(await getViewer(viewerUserId), {
      orGroups: await paramFlag("or_groups"),
    }),
  ];
  for (let i = 0; i < groupParts.length; i++) {
    const parts = groupParts[i]!;
    const leaves = ((compiledGroups[i] as { OR?: Prisma.BugWhereInput[] })?.OR ?? []).slice();
    // A group requiring raw-SQL leaves: every condition in the group — compiled
    // leaves, time predicates and raw-SQL leaves — ORs together.
    if (parts.raw.length === 0 && parts.time.length === 0) {
      if (leaves.length === 0) continue;
      and.push(compiledGroups[i]);
      continue;
    }
    const orLeaves: Prisma.BugWhereInput[] = [...leaves];
    if (parts.time.length > 0) {
      const ids = await timeMatchingIds(parts.time);
      orLeaves.push({ id: { in: ids } });
    }
    for (const filter of rawFilters[i]!) orLeaves.push(filter);
    and.push(orLeaves.length === 1 ? orLeaves[0]! : { OR: orLeaves });
  }
  return { AND: and };
}


export async function listBugs(
  viewerUserId: number,
  query: BugListQuery = {},
  options: ListBugsOptions = {},
) {
  const defs = await loadDefinitions();
  const cfDefs = new Map(defs.map((d) => [d.name, d]));
  // `bug_id` is Bugzilla's name for the `id` column.
  const columns = (query.columns ?? DEFAULT_COLUMNS).map((c) =>
    c === "bug_id" ? "id" : c,
  );
  const unknown = columns.find(
    (c) => !COLUMNS.includes(c) && !cfDefs.get(c)?.isBuglist,
  );
  if (unknown) throw new ValidationError(`unknown column: ${unknown}`);

  // Query-panel rules apply to every surface (/rest/bug, /rest/v1/bug, CSV, saved
  // searches): a criteria-less search is refused unless search_allow_no_criteria is on,
  // and is otherwise narrowed by the defaultquery parameter.
  const effectiveQuery = await applySearchDefaults(query);
  const where = await compileBugWhere(viewerUserId, effectiveQuery);
  const select: Prisma.BugSelect = {};
  for (const c of columns) {
    if (SCALAR_COLUMNS.includes(c))
      (select as Record<string, boolean>)[COLUMN_DB_FIELD[c] ?? c] = true;
  }
  if (columns.includes("product")) select.product = { select: { name: true } };
  if (columns.includes("assignee"))
    (select as Record<string, boolean>).assigneeEmail = true;
  if (columns.includes("assignee") || columns.includes("component")) {
    // defaultAssignee is the display fallback when a bug's assigneeEmail is unset.
    select.component = { select: { name: true, defaultAssignee: true } };
  }

  if (columns.includes("keywords")) {
    select.keywords = { select: { keyword: { select: { name: true } } } };
  }

  const cfColumns = columns.filter((c) => c.startsWith("cf_") && cfDefs.has(c));
  if (cfColumns.length > 0) {
    select.customValues = {
      where: { fieldId: { in: cfColumns.map((c) => cfDefs.get(c)!.id) } },
      select: {
        fieldId: true,
        value: true,
        valueText: true,
        valueDate: true,
        valueInt: true,
        option: { select: { value: true } },
      },
    };
  }

  const [defaultSearchLimit, maxSearchResults] = await Promise.all([
    paramInt("default_search_limit"),
    paramInt("max_search_results"),
  ]);
  const limit = Math.min(
    query.limit ?? defaultSearchLimit ?? DEFAULT_LIMIT,
    options.maxLimit ?? MAX_LIMIT,
    maxSearchResults ?? Infinity,
  );
  // Opt-in sort (M5, multi-column in M4): comma-separated keys apply left-to-right,
  // each with its corresponding `dir` (missing dirs default to asc); ties on every
  // requested key fall back to id asc. The default remains id asc.
  const sortKeys = (query.sort ?? "id").split(",").filter((key) => key !== "");
  const dirKeys = (query.sort === undefined ? "" : (query.dir ?? "")).split(",").filter((dir) => dir !== "");
  const dirOf = (i: number): "asc" | "desc" => (dirKeys[i] ?? "asc") as "asc" | "desc";
  const isTimeColumn = (c: string) => (TIME_CHART_FIELDS as readonly string[]).includes(c);
  const canSeeTime = await isTimeTrackingMember(viewerUserId);
  // Sorting a time column leaks time ordering even when the values are redacted.
  if (!canSeeTime && sortKeys.some(isTimeColumn)) {
    throw new ForbiddenError("not allowed to sort by time columns");
  }
  // The JS time-ordering path handles exactly one time key; mixing time keys with
  // other sort keys is refused rather than approximated lexicographically.
  if (sortKeys.length > 1 && sortKeys.some(isTimeColumn)) {
    throw new ValidationError("time columns cannot be mixed with other sort keys");
  }
  const orderBy: Prisma.BugOrderByWithRelationInput[] = sortKeys.map((key, i) =>
    orderByInput(key, dirOf(i)),
  );
  if (!sortKeys.includes("id")) orderBy.push({ id: "asc" });
  const total = await prisma.bug.count({ where });
  let rows: any[];
  const timeKey = sortKeys.length === 1 && isTimeColumn(sortKeys[0]) ? sortKeys[0] : null;
  if (timeKey) {
    // Time ordering is numeric over a stored two-decimal string (or the derived
    // comment-work sum for actualTime), never lexicographic. Order the full
    // matching set in JS (paging after sorting), then fetch the page in that
    // order, so page boundaries are the global top-N.
    const offset = query.offset ?? 0;
    const timeSelect: Record<string, boolean> = { id: true };
    if (timeKey !== "actualTime") timeSelect[timeKey] = true;
    const candidates = (await prisma.bug.findMany({
      where,
      select: timeSelect,
    })) as unknown as { id: number; estimatedTime?: string | null; remainingTime?: string | null }[];
    const candidateIds = candidates.map((row) => row.id);
    const workSums =
      timeKey === "actualTime" ? await sumBugCommentWorkTimes(candidateIds) : null;
    const candidateById = new Map(candidates.map((row) => [row.id, row]));
    const timeOf = (bugId: number): number | null => {
      if (timeKey === "actualTime") return workSums!.get(bugId) ?? 0;
      const v = (timeKey === "estimatedTime" ? candidateById.get(bugId)?.estimatedTime : candidateById.get(bugId)?.remainingTime) ?? null;
      return v == null ? null : Number(v);
    };
    // Match SQL NULL ordering: unset times sort first ascending, last descending.
    const nullRank = (v: number | null) => (v == null ? -Infinity : v);
    const ordered = [...candidateIds].sort((a, b) => {
      const ta = nullRank(timeOf(a));
      const tb = nullRank(timeOf(b));
      return dirOf(0) === "desc" ? tb - ta || a - b : ta - tb || a - b;
    });
    const pageIds = ordered.slice(offset, offset + limit);
    const pageRows = await prisma.bug.findMany({
      where: { ...where, id: { in: pageIds } },
      select,
      orderBy: { id: "asc" },
    } as never);
    const rowById = new Map(pageRows.map((row: any) => [row.id, row]));
    rows = pageIds.map((id) => rowById.get(id)).filter((row) => row !== undefined);
  } else {
    rows = await prisma.bug.findMany({
      where,
      select,
      orderBy,
      take: limit,
      skip: query.offset,
    } as never);
  }
  const actualSums =
    canSeeTime && columns.includes("actualTime")
      ? await sumBugCommentWorkTimes(rows.map((row: any) => row.id))
      : new Map<number, number>();
  const bugs = rows.map((row: any) =>
    Object.fromEntries(
      columns.map((c) => [
        c,
        c === "assignee"
          ? (row.assigneeEmail ?? row.component.defaultAssignee)
          : c === "component"
            ? row.component.name
            : c === "product"
              ? row.product.name
              : c === "keywords"
                ? keywordNames(row.keywords)
                : c === "estimatedTime" || c === "remainingTime"
                  ? canSeeTime
                    ? row[c] == null
                      ? null
                      : Number(row[c])
                    : null
                  : c === "actualTime"
                    ? canSeeTime
                      ? (actualSums.get(row.id) ?? 0)
                      : null
                    : cfDefs.has(c)
                      ? customFieldValue(
                          cfDefs.get(c)!,
                          (row.customValues ?? []).filter(
                            (v: CustomValueRow) => v.fieldId === cfDefs.get(c)!.id,
                          ),
                        )
                      : row[COLUMN_DB_FIELD[c] ?? c],
      ]),
    ),
  );
  return { bugs: bugs as BugRow[], total, limit };
}

/** Total cap for list-all outputs when max_search_results is unset (registry default). */
const DEFAULT_ALL_BUGS_CAP = 10000;

export type BugListAll = {
  bugs: BugRow[];
  /** Visible matches before the cap was applied. */
  total: number;
  /** True when the cap returned fewer rows than there are visible matches. */
  truncated: boolean;
};

/**
 * Returns every visible match in stable list order, capped by the
 * max_search_results parameter (default 10000). Callers must surface
 * `truncated` so a capped list is never mistaken for the full set.
 */
export async function listAllBugs(viewerUserId: number, query: BugListQuery = {}): Promise<BugListAll> {
  const maxSearchResults = await paramInt("max_search_results");
  const cap = maxSearchResults ?? DEFAULT_ALL_BUGS_CAP;
  const rows: BugRow[] = [];
  let offset = 0;
  let total = 0;
  do {
    const page = await listBugs(viewerUserId, { ...query, limit: 250, offset });
    rows.push(...page.bugs);
    total = page.total;
    offset += page.bugs.length;
    if (page.bugs.length === 0) break;
    if (rows.length >= cap) {
      // listBugs clamps per-page limits to max_search_results too, so the cap is
      // enforced here over the accumulated total, which also stops fetching work.
      rows.length = cap;
      break;
    }
  } while (offset < total);
  return { bugs: rows, total, truncated: rows.length < total };
}
