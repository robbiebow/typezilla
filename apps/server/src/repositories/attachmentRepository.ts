import {
  createAttachmentSchema,
  type CreateAttachmentInput,
} from "@typezilla/shared";
import { prisma } from "../db";
import { ForbiddenError, NotFoundError, ValidationError } from "../errors";
import { sendBugMail } from "../notifications/bugmail";
import { recordActivity } from "./activity";
import {
  canViewBug,
  isEditbugsMember,
  isInsider,
} from "./permissionRepository";
import { getSystemParameter, getSystemParameterValues } from "./systemParameterRepository";

/**
 * Enforces the attachment size parameters: `maxattachmentsize` (KB, uploads
 * over it are refused) and `maxlocalattachment` (KB of locally stored content;
 * 0 means no local allowance limit).
 */
async function assertAttachmentSize(bytes: number): Promise<void> {
  const p = await getSystemParameterValues(["maxattachmentsize", "maxlocalattachment"]);
  const maxKb = Number(p.maxattachmentsize);
  const localKb = Number(p.maxlocalattachment);
  if (Number.isFinite(maxKb) && maxKb > 0 && bytes > maxKb * 1024) {
    throw new ValidationError(`attachment size exceeds the limit of ${maxKb} KB`);
  }
  if (Number.isFinite(localKb) && localKb > 0 && bytes > localKb * 1024) {
    throw new ValidationError(`attachment is too large for local storage (limit ${localKb} KB)`);
  }
}

// Moved to permissionRepository (shared with bugmail); kept exported here for
// existing callers.
export { isInsider };

export async function createAttachment(
  bugId: number,
  authorEmail: string,
  file: CreateAttachmentInput,
): Promise<number> {
  const { filename, mimeType, content, description, isPrivate, isPatch } =
    createAttachmentSchema.parse(file);
  const bug = await prisma.bug.findUnique({ where: { id: bugId } });
  if (!bug) throw new NotFoundError("bug not found");
  const buf = Buffer.from(content);
  await assertAttachmentSize(buf.length);
  const row = await prisma.$transaction(async (tx) => {
    const created = await tx.attachment.create({
      data: {
        bugId,
        authorEmail,
        filename,
        description,
        mimeType,
        size: buf.length,
        content: buf,
        isPrivate,
        isPatch,
      },
    });
    await recordActivity(
      tx,
      bugId,
      authorEmail,
      "attachment",
      null,
      filename,
      created.id,
      isPrivate,
    );
    // Bugzilla-style creation comment, private iff the attachment is private,
    // explicitly linked to the attachment it announces (privacy flips retarget
    // this comment via the relation, never via text matching).
    await tx.bugComment.create({
      data: {
        bugId,
        authorEmail,
        isPrivate,
        attachId: created.id,
        text: `Created attachment ${created.id}\n${filename}\n${description}`,
      },
    });
    return created;
  });
  await sendBugMail(
    bugId,
    authorEmail,
    [
      { field: "attachment", oldValue: null, newValue: filename, isPrivate },
      ...(description
        ? [
            {
              field: "attachment.description",
              oldValue: null,
              newValue: description,
              isPrivate,
            },
          ]
        : []),
    ],
    "ATTACHMENT",
  );
  return row.id;
}

export async function getAttachment(id: number) {
  const row = await prisma.attachment.findUnique({ where: { id } });
  if (!row) throw new NotFoundError("attachment not found");
  return row;
}

/**
 * Lists a bug's attachment metadata. Private attachments are visible only to
 * members of the `insider` group; other viewers never see even their metadata.
 * `includeContent` keeps the (otherwise-omitted) content bytes so callers can
 * emit Bugzilla's base64 `data` field.
 */
export async function listAttachments(
  bugId: number,
  opts: { viewerId?: number; includeContent?: boolean } = {},
) {
  const insider =
    opts.viewerId === undefined ? false : await isInsider(opts.viewerId);
  return prisma.attachment.findMany({
    where: { bugId, ...(insider ? {} : { isPrivate: false }) },
    orderBy: [{ isPrivate: "asc" }, { id: "asc" }],
    ...(opts.includeContent ? {} : { omit: { content: true } }),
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
  if (!user)
    throw new ForbiddenError("not allowed to obsolete this attachment");
  await assertAttachmentVisible(attachment, userId);
  if (
    user.email !== attachment.authorEmail &&
    !(await isEditbugsMember(userId))
  ) {
    throw new ForbiddenError("not allowed to obsolete this attachment");
  }
  return setObsolete(
    attachment.id,
    attachment.bugId,
    user.email,
    true,
    attachment.isPrivate,
  );
}

/** Reverses markObsolete; same permission rule. */
export async function unmarkObsolete(id: number, userId: number) {
  const attachment = await prisma.attachment.findUnique({
    where: { id },
    omit: { content: true },
  });
  if (!attachment) throw new NotFoundError("attachment not found");
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) throw new ForbiddenError("not allowed to restore this attachment");
  await assertAttachmentVisible(attachment, userId);
  if (
    user.email !== attachment.authorEmail &&
    !(await isEditbugsMember(userId))
  ) {
    throw new ForbiddenError("not allowed to restore this attachment");
  }
  return setObsolete(
    attachment.id,
    attachment.bugId,
    user.email,
    false,
    attachment.isPrivate,
  );
}

/**
 * The viewer must be able to see the attachment's bug (404, existence not
 * leaked) and must be an insider for a private attachment (404 as well).
 */
async function assertAttachmentVisible(
  attachment: { bugId: number; isPrivate: boolean },
  userId: number,
) {
  if (!(await canViewBug(attachment.bugId, userId)))
    throw new NotFoundError("attachment not found");
  if (attachment.isPrivate && !(await isInsider(userId)))
    throw new NotFoundError("attachment not found");
}

/** Updates isObsolete and records the change in one transaction. */
function setObsolete(
  id: number,
  bugId: number,
  actorEmail: string,
  isObsolete: boolean,
  attachmentIsPrivate = false,
) {
  return prisma.$transaction(async (tx) => {
    const updated = await tx.attachment.update({
      where: { id },
      data: { isObsolete },
      omit: { content: true },
    });
    await recordActivity(
      tx,
      bugId,
      actorEmail,
      "attachment.isobsolete",
      isObsolete ? 0 : 1,
      isObsolete ? 1 : 0,
      id,
      attachmentIsPrivate,
    );
    return updated;
  });
}

/** Editable attachment fields (detail updates with per-field activity history). */
export interface UpdateAttachmentPatch {
  description?: string;
  mimeType?: string;
  filename?: string;
  isObsolete?: boolean;
  isPrivate?: boolean;
  isPatch?: boolean;
}

/** History field name for each editable attachment field. */
const FIELD_NAMES = {
  description: "attachment.description",
  mimeType: "attachment.mimetype",
  filename: "attachment.filename",
  isObsolete: "attachment.isobsolete",
  isPrivate: "attachment.isprivate",
  isPatch: "attachment.ispatch",
} as const;

/**
 * Edits an attachment's details. Each changed field writes one `BugActivity`
 * row (field `attachment.<name>`, old and new value, `attachId` set, the
 * editor as actor); unchanged fields write nothing.
 */
/**
 * PATCH-route authorization for attachment edits: the caller must see the
 * bug (404, existence not leaked), see a private attachment (insiders only,
 * also 404), be the author / an editbugs member / an admin (403), and only an
 * insider may change `isPrivate` (403).
 */
export async function authorizeAttachmentEdit(
  id: number,
  editorId: number,
  patch: UpdateAttachmentPatch,
) {
  const current = await prisma.attachment.findUnique({ where: { id } });
  if (!current) throw new NotFoundError("attachment not found");
  const editor = await prisma.user.findUnique({ where: { id: editorId } });
  if (!editor) throw new NotFoundError("user not found");
  await assertAttachmentVisible(current, editorId);
  const allowed =
    editor.email === current.authorEmail ||
    (await isEditbugsMember(editorId)) ||
    (await isAdminMember(editorId));
  if (!allowed) throw new ForbiddenError("not allowed to edit this attachment");
  if (
    patch.isPrivate !== undefined &&
    patch.isPrivate !== current.isPrivate &&
    !(await isInsider(editorId))
  ) {
    throw new ForbiddenError("not allowed to change attachment privacy");
  }
}

export async function updateAttachment(
  id: number,
  editorId: number,
  patch: UpdateAttachmentPatch,
) {
  const editor = await prisma.user.findUnique({ where: { id: editorId } });
  if (!editor) throw new NotFoundError("user not found");
  return prisma.$transaction(async (tx) => {
    const current = await tx.attachment.findUnique({ where: { id } });
    if (!current) throw new NotFoundError("attachment not found");
    // Re-validate against the state read inside this transaction: an edit
    // authorized against stale state must not be applied after a concurrent
    // visibility or privacy change landed between the checks and this update.
    await assertAttachmentVisible(current, editorId);
    const data: Record<string, unknown> = {};
    for (const key of Object.keys(
      FIELD_NAMES,
    ) as (keyof typeof FIELD_NAMES)[]) {
      if (
        patch[key] !== undefined &&
        patch[key] !== (current[key] as unknown)
      ) {
        data[key] = patch[key];
        const value = (v: unknown) =>
          typeof v === "boolean" ? String(Number(v)) : String(v);
        await recordActivity(
          tx,
          current.bugId,
          editor.email,
          FIELD_NAMES[key],
          value(current[key]),
          value(patch[key]),
          id,
          patch.isPrivate !== undefined ? patch.isPrivate : current.isPrivate,
        );
      }
    }
    // A privacy flip is retroactive: every historical BugActivity row for
    // this attachment (creation, description, obsolete, ...) follows the
    // attachment's current privacy, in the same transaction as the flip.
    if (
      patch.isPrivate !== undefined &&
      patch.isPrivate !== current.isPrivate
    ) {
      await tx.bugActivity.updateMany({
        where: { attachId: id },
        data: { isPrivate: patch.isPrivate },
      });
      // The attachment's creation comment follows the attachment's privacy
      // as well — retargeted via the explicit BugComment.attachId relation,
      // never via text matching (an unrelated comment quoting the same
      // "Created attachment <id>" prefix must not be flipped).
      await tx.bugComment.updateMany({
        where: { attachId: id },
        data: { isPrivate: patch.isPrivate },
      });
    }
    return tx.attachment.update({
      where: { id },
      data,
      omit: { content: true },
    });
  });
}

async function isAdminMember(userId: number): Promise<boolean> {
  const row = await prisma.groupMember.findFirst({
    where: { userId, group: { name: "admin" } },
  });
  return row !== null;
}

/**
 * Deletes an attachment. Forbidden unless the `allow_attachment_deletion`
 * system parameter is enabled ('1'); when enabled, the attachment author, an
 * editbugs member or an admin may delete. A successful deletion writes an
 * audit `BugActivity` row for the bug.
 */
export async function deleteAttachment(id: number, userId: number) {
  const attachment = await prisma.attachment.findUnique({
    where: { id },
    omit: { content: true },
  });
  if (!attachment) throw new NotFoundError("attachment not found");
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) throw new NotFoundError("user not found");
  // Bug visibility first (404, existence not leaked), then the deletion gate.
  await assertAttachmentVisible(attachment, userId);
  const enabled =
    (await getSystemParameter("allow_attachment_deletion")) === "1";
  if (!enabled) throw new ForbiddenError("attachment deletion is disabled");
  const allowed =
    user.email === attachment.authorEmail ||
    (await isEditbugsMember(userId)) ||
    (await isAdminMember(userId));
  if (!allowed)
    throw new ForbiddenError("not allowed to delete this attachment");
  await prisma.$transaction(async (tx) => {
    await recordActivity(
      tx,
      attachment.bugId,
      user.email,
      "attachment",
      attachment.filename,
      null,
      id,
      attachment.isPrivate,
    );
    await tx.attachment.delete({ where: { id } });
  });
}
