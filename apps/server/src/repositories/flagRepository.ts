import {
  createFlagTypeSchema,
  setFlagSchema,
  type CreateFlagTypeInput,
} from "@typezilla/shared";
import { prisma } from "../db";
import {
  ConflictError,
  ForbiddenError,
  NotFoundError,
  ValidationError,
} from "../errors";
import { sendBugMail } from "../notifications/bugmail";
import { activityEntry } from "./activity";
import { getUserGroupIds, isEditbugsMember } from "./permissionRepository";
import { prismaCode } from "./prismaErrors";

export async function createFlagType(userId: number, data: CreateFlagTypeInput) {
  if (!(await isEditbugsMember(userId))) {
    throw new ForbiddenError("editbugs membership required");
  }
  const parsed = createFlagTypeSchema.parse(data);
  try {
    return await prisma.flagType.create({ data: parsed });
  } catch (err) {
    if (prismaCode(err) === "P2002") {
      throw new ConflictError("flag type name already exists");
    }
    throw err;
  }
}

export interface FlagTypePatch {
  sortkey?: number;
  ccList?: string;
  grantGroupId?: number | null;
  requestGroupId?: number | null;
  isRequesteeEnabled?: boolean;
  isRequestable?: boolean;
}

export async function updateFlagType(id: number, patch: FlagTypePatch) {
  try {
    return await prisma.flagType.update({ where: { id }, data: patch });
  } catch (err) {
    if (prismaCode(err) === "P2025") throw new NotFoundError("flag type not found");
    throw err;
  }
}

type TargetList = "flagInclusion" | "flagExclusion";

async function addTarget(list: TargetList, flagTypeId: number, target: string) {
  try {
    const data = { flagTypeId, target };
    return await (list === "flagInclusion"
      ? prisma.flagInclusion.create({ data })
      : prisma.flagExclusion.create({ data }));
  } catch (err) {
    const code = prismaCode(err);
    if (code === "P2002") throw new ConflictError("target already listed");
    if (code === "P2003") throw new NotFoundError("flag type not found");
    throw err;
  }
}

async function removeTarget(list: TargetList, flagTypeId: number, target: string) {
  const where = { flagTypeId, target };
  const { count } = await (list === "flagInclusion"
    ? prisma.flagInclusion.deleteMany({ where })
    : prisma.flagExclusion.deleteMany({ where }));
  if (count === 0) throw new NotFoundError("target not found");
}

export const addFlagInclusion = (id: number, target: string) => addTarget("flagInclusion", id, target);
export const addFlagExclusion = (id: number, target: string) => addTarget("flagExclusion", id, target);
export const removeFlagInclusion = (id: number, target: string) => removeTarget("flagInclusion", id, target);
export const removeFlagExclusion = (id: number, target: string) => removeTarget("flagExclusion", id, target);

async function isMemberOf(email: string, groupId: number): Promise<boolean> {
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) return false;
  return (await getUserGroupIds(user.id)).includes(groupId);
}

function ccAddresses(ccList: string): string[] {
  return ccList.split(",").map((e) => e.trim()).filter(Boolean);
}

async function assertApplies(flagTypeId: number, bugId: number) {
  const [inclusions, exclusions] = await Promise.all([
    prisma.flagInclusion.findMany({ where: { flagTypeId } }),
    prisma.flagExclusion.findMany({ where: { flagTypeId } }),
  ]);
  if (inclusions.length === 0 && exclusions.length === 0) return;
  const bug = await prisma.bug.findUniqueOrThrow({
    where: { id: bugId },
    include: { product: true, component: true },
  });
  const targets = [bug.product.name, `${bug.product.name}/${bug.component.name}`];
  const matches = (rows: { target: string }[]) => rows.some((r) => targets.includes(r.target));
  if (matches(exclusions) || (inclusions.length > 0 && !matches(inclusions))) {
    throw new ValidationError("flag type does not apply to this product/component");
  }
}

export async function setFlag(
  bugId: number,
  attachmentId: number | null,
  flagTypeId: number,
  status: string,
  setterEmail: string,
  requesteeEmail?: string,
) {
  const input = setFlagSchema.parse({ status, requesteeEmail });

  const [bug, flagType] = await Promise.all([
    prisma.bug.findUnique({ where: { id: bugId } }),
    prisma.flagType.findUnique({ where: { id: flagTypeId } }),
  ]);
  if (!bug) throw new NotFoundError("bug not found");
  if (!flagType) throw new NotFoundError("flag type not found");
  if (attachmentId !== null) {
    const attachment = await prisma.attachment.findUnique({
      where: { id: attachmentId },
      omit: { content: true },
    });
    if (!attachment) throw new NotFoundError("attachment not found");
    if (attachment.bugId !== bugId) {
      throw new ValidationError("attachment belongs to another bug");
    }
  }

  if (!flagType.isActive) throw new ValidationError("flag type is inactive");
  if (attachmentId === null ? !flagType.targetBugs : !flagType.targetAttachments) {
    throw new ValidationError("flag type does not target this item");
  }
  if (input.status === "?") {
    if (!flagType.isRequestable) throw new ValidationError("flag type is not requestable");
    if (!input.requesteeEmail) throw new ValidationError("requestee required for '?'");
    if (!flagType.isRequesteeEnabled) throw new ValidationError("flag type does not allow a requestee");
  } else if (input.requesteeEmail) {
    throw new ValidationError("requestee only allowed with '?'");
  }

  await assertApplies(flagTypeId, bugId);
  const groupId = input.status === "?" ? flagType.requestGroupId : null;
  if (
    (flagType.grantGroupId !== null && input.status !== "?" && !(await isMemberOf(setterEmail, flagType.grantGroupId))) ||
    (groupId !== null && !(await isMemberOf(setterEmail, groupId)))
  ) {
    throw new ForbiddenError("not allowed to set this flag");
  }

  // Atomicity-tested via controlled throw of the second write (bugActivity.create).
  const { flag, previous } = await prisma.$transaction(async (tx) => {
    const existing = flagType.isMultiplicable
      ? null
      : await tx.flag.findFirst({ where: { bugId, attachmentId, flagTypeId } });
    const data = {
      status: input.status,
      setterEmail,
      requesteeEmail: input.requesteeEmail ?? null,
    };
    const flag = existing
      ? await tx.flag.update({ where: { id: existing.id }, data })
      : await tx.flag.create({ data: { ...data, bugId, attachmentId, flagTypeId } });
    await tx.bugActivity.create({
      data: activityEntry(
        bugId,
        setterEmail,
        `flag:${flagType.name}`,
        existing?.status,
        input.status,
      ),
    });
    return { flag, previous: existing };
  });
  // Flag request mail (request.cgi): the requestee hears about a new request, and the
  // original requester hears when someone else resolves it. Both ride the FLAG mail,
  // so FLAG preferences and per-bug visibility still filter them.
  const extraRecipients = ccAddresses(flagType.ccList);
  if (input.status === "?" && input.requesteeEmail) extraRecipients.push(input.requesteeEmail);
  if (
    (input.status === "+" || input.status === "-") &&
    previous?.status === "?" &&
    previous.setterEmail
  ) {
    extraRecipients.push(previous.setterEmail);
  }
  await sendBugMail(
    bugId,
    setterEmail,
    [{ field: `flag:${flagType.name}`, oldValue: previous?.status ?? null, newValue: status }],
    "FLAG",
    undefined,
    undefined,
    extraRecipients,
  );
  return flag;
}

export async function clearFlag(flagId: number, actorEmail: string) {
  const flag = await prisma.flag.findUnique({
    where: { id: flagId },
    include: { flagType: true },
  });
  if (!flag) throw new NotFoundError("flag not found");
  // Atomicity-tested via controlled throw of the second write (bugActivity.create).
  await prisma.$transaction(async (tx) => {
    await tx.flag.delete({ where: { id: flagId } });
    await tx.bugActivity.create({
      data: activityEntry(
        flag.bugId,
        actorEmail,
        `flag:${flag.flagType.name}`,
        flag.status,
        null,
      ),
    });
  });
  await sendBugMail(
    flag.bugId,
    actorEmail,
    [{ field: `flag:${flag.flagType.name}`, oldValue: flag.status, newValue: null }],
    "FLAG",
    undefined,
    undefined,
    ccAddresses(flag.flagType.ccList),
  );
}

export function listFlags(bugId: number) {
  return prisma.flag.findMany({
    where: { bugId },
    orderBy: { id: "asc" },
    include: { flagType: { select: { name: true } } },
  });
}

export function listFlagTypes() {
  return prisma.flagType.findMany({ orderBy: [{ sortkey: "asc" }, { name: "asc" }] });
}
