import {
  compileChart,
  parseQuickSearch,
  COLUMNS,
  DEFAULT_COLUMNS,
  TIME_CHART_FIELDS,
  type BooleanChart,
  type Condition,
  type SearchClause,
  canConfirmBug,
  canEditBug,
  BugStatus,
  canEnterBug,
  createBugSchema,
  isReopen,
  RESOLVED_STATUSES,
  validateResolution,
  type CreateBugInput,
  type Resolution,
  type ValidationResult,
} from "@typezilla/shared";
import type { Prisma } from "../generated/prisma/client";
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
  NotFoundError,
  ValidationError,
  WorkflowError,
} from "../errors";
import {
  bugGroupVisibilityCondition,
  canViewBug,
  getProductControls,
  getUserGroupIds,
  getViewer,
  getVisibleProductIds,
  isInsider,
} from "./permissionRepository";
import {
  isTimeTrackingMember,
  sumBugCommentWorkTimes,
  timeMatchingIds,
  timePredicatesFromChart,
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
    ...rest
  } = await applyCreateParams(input, createBugSchema.parse(input));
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
      if (description) {
        await tx.bugComment.create({
          data: {
            bugId: bug.id,
            authorEmail: data.reporterEmail,
            text: description,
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
  "estimatedTime",
  "remainingTime",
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

export async function updateBug(
  id: number,
  patch: BugPatch,
  actorEmail: string,
  actorUserId?: number,
) {
  let result;
  try {
    result = await prisma.$transaction(async (tx) => {
      // Snapshot of the pre-update bug (with component/CCs) so old recipients
      // can be notified on reassignment.
      const current = await tx.bug.findUnique({
        where: { id },
        include: { component: true, ccs: true },
      });
      if (!current) throw new NotFoundError("bug not found");

      if (patch.whiteboard !== undefined && (await getSystemParameter("usestatuswhiteboard")) === "0")
        patch = { ...patch, whiteboard: undefined };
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
      if (patch.comment?.trim()) {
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

      if (patch.duplicateOfId != null) {
        if (patch.duplicateOfId === id)
          throw new WorkflowError("a bug cannot duplicate itself");
        const target = await tx.bug.findUnique({
          where: { id: patch.duplicateOfId },
        });
        if (!target) throw new NotFoundError("duplicate target not found");
      }

      if (patch.targetMilestoneId != null)
        await assertMilestoneInProduct(
          patch.targetMilestoneId,
          current.productId,
        );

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
      for (const field of changes) {
        activity.push(
          await recordActivity(
            tx,
            id,
            actorEmail,
            field,
            current[field],
            // Canonicalize time newValues to the stored two-decimal form so
            // history old/new values match the column representation.
            isTimeField(field)
              ? toTimeStorage(next[field] as number | null)
              : next[field],
          ),
        );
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
        const cfChanges = await setBugCustomValues(
          tx,
          id,
          current.productId,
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

      return {
        bug: await tx.bug.update({ where: { id }, data }),
        activity,
        oldBug: current,
      };
    });
  } catch (err) {
    throw mapAliasConflict(err);
  }
  const { bug, activity, oldBug } = result;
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
  return toApiBug(bug);
}

/**
 * A bug's activity history. Rows belonging to a private attachment are hidden
 * from viewers who are not members of the `insider` group (their existence
 * must not leak through history).
 */
export async function listActivity(bugId: number, viewerId?: number) {
  const rows = await prisma.bugActivity.findMany({
    where: { bugId },
    orderBy: { id: "asc" },
  });
  // Private rows (durable isPrivate marker, e.g. private-attachment history)
  // are insider-only. An undefined viewer (compat callers) fails closed:
  // anonymous is not insider.
  if (viewerId !== undefined && (await isInsider(viewerId))) return rows;
  return rows.filter((row) => !row.isPrivate);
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
  sort?: string;
  dir?: "asc" | "desc";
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

/** Maps a quicksearch clause to a chart condition. */
function clauseToCondition({ field, value }: SearchClause): Condition {
  return {
    field,
    operator: field === "summary" ? "contains" : "equals",
    value,
  };
}

/**
 * Compiles a quicksearch/chart query into a where input scoped to the viewer's
 * visible products. Shared by `listBugs` and `runReport` (M4).
 *
 * Time predicates are handled specially: they are refused to non-members of
 * `timetrackinggroup` (403). The time columns are strings (and `actualTime` is
 * a derived sum, not a column), so a time condition never becomes a Prisma
 * leaf; all of them compile to an id sub-filter instead.
 */
export async function compileBugWhere(
  viewerUserId: number,
  query: Pick<BugListQuery, "quickSearch" | "chart">,
): Promise<Prisma.BugWhereInput> {
  const cfDefs = new Map((await loadDefinitions()).map((d) => [d.name, d]));
  const timePredicate = (c: Condition) =>
    (TIME_CHART_FIELDS as readonly string[]).includes(c.field);
  const predicates = timePredicatesFromChart(query.chart);
  const timeFieldsInChart = (query.chart ?? []).some((group) =>
    group.some(timePredicate),
  );
  if (timeFieldsInChart && !(await isTimeTrackingMember(viewerUserId))) {
    throw new ForbiddenError("not allowed to search time fields");
  }
  // Strip the time conditions: they become the id sub-filter below.
  const chartGroups = (query.chart ?? []).map((group) =>
    group.filter((c) => !timePredicate(c)),
  );
  const groups: BooleanChart = [
    ...parseQuickSearch(query.quickSearch ?? "").map((c) => [
      clauseToCondition(c),
    ]),
    ...chartGroups,
  ];
  let compiled;
  try {
    // Definitions reach the pure compiler as plain data; unknown cf_ names throw there.
    compiled = compileChart(groups, {
      customFields: Object.fromEntries(cfDefs),
    });
  } catch (err) {
    throw new ValidationError(
      err instanceof Error ? err.message : "invalid chart",
    );
  }
  const and: Prisma.BugWhereInput[] = [
    { productId: { in: await getVisibleProductIds(viewerUserId) } },
    bugGroupVisibilityCondition(await getViewer(viewerUserId), {
      orGroups: await paramFlag("or_groups"),
    }),
    compiled.where,
  ];
  if (predicates.length > 0) {
    and.push({ id: { in: await timeMatchingIds(predicates) } });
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
  // Opt-in sort (M5): default remains id asc; ties on any other key fall back to id asc.
  const sort = query.sort ?? "id";
  const dir = query.sort === undefined ? "asc" : (query.dir ?? "asc");
  const isTimeColumn = (c: string) => (TIME_CHART_FIELDS as readonly string[]).includes(c);
  const canSeeTime = await isTimeTrackingMember(viewerUserId);
  // Sorting a time column leaks time ordering even when the values are redacted.
  if (!canSeeTime && isTimeColumn(sort)) {
    throw new ForbiddenError("not allowed to sort by time columns");
  }
  const orderBy: Prisma.BugOrderByWithRelationInput[] = [
    orderByInput(sort, dir),
  ];
  if (sort !== "id") orderBy.push({ id: "asc" });
  const total = await prisma.bug.count({ where });
  let rows: any[];
  if (isTimeColumn(sort)) {
    // Time ordering is numeric over a stored two-decimal string (or the derived
    // comment-work sum for actualTime), never lexicographic. Order the full
    // matching set in JS (paging after sorting), then fetch the page in that
    // order, so page boundaries are the global top-N.
    const offset = query.offset ?? 0;
    const timeSelect: Record<string, boolean> = { id: true };
    if (sort !== "actualTime") timeSelect[sort] = true;
    const candidates = (await prisma.bug.findMany({
      where,
      select: timeSelect,
    })) as unknown as { id: number; estimatedTime?: string | null; remainingTime?: string | null }[];
    const candidateIds = candidates.map((row) => row.id);
    const workSums =
      sort === "actualTime" ? await sumBugCommentWorkTimes(candidateIds) : null;
    const candidateById = new Map(candidates.map((row) => [row.id, row]));
    const timeOf = (bugId: number): number | null => {
      if (sort === "actualTime") return workSums!.get(bugId) ?? 0;
      const v = (sort === "estimatedTime" ? candidateById.get(bugId)?.estimatedTime : candidateById.get(bugId)?.remainingTime) ?? null;
      return v == null ? null : Number(v);
    };
    // Match SQL NULL ordering: unset times sort first ascending, last descending.
    const nullRank = (v: number | null) => (v == null ? -Infinity : v);
    const ordered = [...candidateIds].sort((a, b) => {
      const ta = nullRank(timeOf(a));
      const tb = nullRank(timeOf(b));
      return dir === "desc" ? tb - ta || a - b : ta - tb || a - b;
    });
    const pageIds = ordered.slice(offset, offset + limit);
    const pageRows = await prisma.bug.findMany({
      where: { ...where, id: { in: pageIds } },
      select,
      orderBy: { id: "asc" },
    });
    const rowById = new Map(pageRows.map((row: any) => [row.id, row]));
    rows = pageIds.map((id) => rowById.get(id)).filter((row) => row !== undefined);
  } else {
    rows = await prisma.bug.findMany({
      where,
      select,
      orderBy,
      take: limit,
      skip: query.offset,
    });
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
