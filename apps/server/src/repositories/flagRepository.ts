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
import { isEditbugsMember } from "./permissionRepository";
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
  } else if (input.requesteeEmail) {
    throw new ValidationError("requestee only allowed with '?'");
  }

  // Atomicity-tested via controlled throw of the second write (bugActivity.create).
  const flag = await prisma.$transaction(async (tx) => {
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
    return flag;
  });
  await sendBugMail(
    bugId,
    setterEmail,
    [{ field: `flag:${flagType.name}`, oldValue: null, newValue: status }],
    "FLAG",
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
  return prisma.flagType.findMany({ orderBy: { id: "asc" } });
}
