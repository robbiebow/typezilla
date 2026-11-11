import { createAttachmentSchema, type CreateAttachmentInput } from "@typezilla/shared";
import { prisma } from "../db";
import { ForbiddenError, NotFoundError } from "../errors";
import { sendBugMail } from "../notifications/bugmail";
import { recordActivity } from "./activity";
import { isEditbugsMember } from "./permissionRepository";

export async function createAttachment(
  bugId: number,
  authorEmail: string,
  file: CreateAttachmentInput,
): Promise<number> {
  const { filename, mimeType, content } = createAttachmentSchema.parse(file);
  const bug = await prisma.bug.findUnique({ where: { id: bugId } });
  if (!bug) throw new NotFoundError("bug not found");
  const buf = Buffer.from(content);
  const row = await prisma.$transaction(async (tx) => {
    const created = await tx.attachment.create({
      data: { bugId, authorEmail, filename, mimeType, size: buf.length, content: buf },
    });
    await recordActivity(tx, bugId, authorEmail, "attachment", null, filename, created.id);
    return created;
  });
  await sendBugMail(
    bugId,
    authorEmail,
    [{ field: "attachment", oldValue: null, newValue: filename }],
    "ATTACHMENT",
  );
  return row.id;
}

export async function getAttachment(id: number) {
  const row = await prisma.attachment.findUnique({ where: { id } });
  if (!row) throw new NotFoundError("attachment not found");
  return row;
}

export function listAttachments(bugId: number) {
  return prisma.attachment.findMany({
    where: { bugId },
    orderBy: { id: "asc" },
    omit: { content: true },
  });
}

/** Only the author or an editbugs member may obsolete an attachment. */
export async function markObsolete(id: number, userId: number) {
  const attachment = await prisma.attachment.findUnique({
    where: { id },
    omit: { content: true },
  });
  if (!attachment) throw new NotFoundError("attachment not found");
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (
    !user ||
    (user.email !== attachment.authorEmail && !(await isEditbugsMember(userId)))
  ) {
    throw new ForbiddenError("not allowed to obsolete this attachment");
  }
  return setObsolete(attachment.id, attachment.bugId, user.email, true);
}

/** Reverses markObsolete; same permission rule. */
export async function unmarkObsolete(id: number, userId: number) {
  const attachment = await prisma.attachment.findUnique({
    where: { id },
    omit: { content: true },
  });
  if (!attachment) throw new NotFoundError("attachment not found");
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (
    !user ||
    (user.email !== attachment.authorEmail && !(await isEditbugsMember(userId)))
  ) {
    throw new ForbiddenError("not allowed to restore this attachment");
  }
  return setObsolete(attachment.id, attachment.bugId, user.email, false);
}

/** Updates isObsolete and records the change in one transaction. */
function setObsolete(id: number, bugId: number, actorEmail: string, isObsolete: boolean) {
  return prisma.$transaction(async (tx) => {
    const updated = await tx.attachment.update({
      where: { id },
      data: { isObsolete },
      omit: { content: true },
    });
    await recordActivity(
      tx, bugId, actorEmail, "attachment.isobsolete", isObsolete ? 0 : 1, isObsolete ? 1 : 0, id,
    );
    return updated;
  });
}
