import { prisma } from '../db';
import { NotFoundError } from '../errors';
import {
  canViewBug,
  getInsiderGroupId,
  getVisibleProductIds,
} from './permissionRepository';
import { isTimeActivityField, redactTimeActivity } from './timeTrackingRepository';
import type {
  XmlExportActivity,
  XmlExportAttachment,
  XmlExportComment,
  XmlExportData,
} from '../serializers/xmlExport';

/**
 * Row shapes mirror the Prisma models (`BugComment.text`, `BugActivity.oldValue`
 * / `newValue`) exactly, so production and the mocked-db unit tests read the
 * same field names.
 */
type CommentRow = {
  id: number;
  authorEmail: string;
  createdAt: Date;
  isPrivate: boolean;
  text: string;
};

type AttachmentRow = {
  id: number;
  filename: string;
  mimeType: string;
  size: number;
  isObsolete: boolean;
  isPrivate: boolean;
  authorEmail: string;
  createdAt: Date;
};

type ActivityRow = {
  id: number;
  actorEmail: string;
  createdAt: Date;
  field: string;
  oldValue: string | null;
  newValue: string | null;
  /** Durable insider-only marker (private-attachment history). */
  isPrivate: boolean;
};

/**
 * Resolves a numeric id or an alias and returns the row only when it really is
 * the requested bug, so an unknown id can never surface as another bug's export.
 * Aliases match case-insensitively, mirroring `getBug`'s MySQL collation note.
 */
async function findBug(idOrAlias: number | string) {
  const bug = await prisma.bug.findFirst({
    where: typeof idOrAlias === 'number' ? { id: idOrAlias } : { alias: idOrAlias },
  });
  if (!bug) return null;
  const matches =
    typeof idOrAlias === 'number'
      ? bug.id === idOrAlias
      : typeof bug.alias === 'string' && bug.alias.toLowerCase() === idOrAlias.toLowerCase();
  return matches ? bug : null;
}

/** Private comments are visible only to members of the `insider` group. */
async function isInsider(userId: number): Promise<boolean> {
  const insiderGroupId = await getInsiderGroupId();
  if (insiderGroupId === null) return false;
  const membership = await prisma.group.findUnique({
    where: { id: insiderGroupId, members: { some: { userId } } },
  });
  return membership !== null;
}

/**
 * Loads everything the XML export needs; throws the standard 404 for unknown
 * bugs and for bugs in products the viewer may not see.
 */
export async function loadBugExport(
  idOrAlias: number | string,
  viewerUserId?: number,
): Promise<XmlExportData> {
  const bug = await findBug(idOrAlias);
  if (!bug) throw new NotFoundError('bug not found');
  // Product visibility: a bug in a product the viewer may not see must not
  // even leak its existence (same rule as `getBug`).
  const visible = await getVisibleProductIds(viewerUserId);
  if (!visible.includes(bug.productId)) throw new NotFoundError('bug not found');
  // Per-bug group restriction: same 404, existence not leaked.
  if (!(await canViewBug(bug.id, viewerUserId))) throw new NotFoundError('bug not found');
  const insider = viewerUserId === undefined ? false : await isInsider(viewerUserId);
  const [comments, attachments, activity]: [CommentRow[], AttachmentRow[], ActivityRow[]] =
    await Promise.all([
      prisma.bugComment.findMany({ where: { bugId: bug.id }, orderBy: { id: 'asc' } }),
      prisma.attachment.findMany({ where: { bugId: bug.id }, orderBy: { id: 'asc' } }),
      prisma.bugActivity.findMany({ where: { bugId: bug.id }, orderBy: { id: 'asc' } }),
    ]);
  // Time activity is timetrackinggroup-only, via the same centralized redaction
  // as the REST history. An anonymous viewer is not a member.
  const visibleActivity = viewerUserId === undefined
    ? activity.filter((h) => !isTimeActivityField(h.field))
    : await redactTimeActivity(activity, viewerUserId);

  return {
    bug: {
      id: bug.id,
      shortDesc: bug.summary,
      status: bug.status,
      resolution: bug.resolution ?? null,
      priority: bug.priority ?? '',
      severity: bug.severity ?? '',
      reporter: bug.reporterEmail,
      assignedTo: bug.assigneeEmail ?? '',
      creationTs: bug.createdAt.toISOString(),
    },
    comments: comments
      .filter((c) => insider || !c.isPrivate)
      .map(
        (c): XmlExportComment => ({
          id: c.id,
          who: c.authorEmail,
          when: c.createdAt.toISOString(),
          text: c.text,
          isPrivate: c.isPrivate,
        }),
      ),
    attachments: attachments
      // A private attachment is omitted entirely for non-insiders.
      .filter((a) => insider || !a.isPrivate)
      .map(
        (a): XmlExportAttachment => ({
          id: a.id,
          filename: a.filename,
          mimeType: a.mimeType,
          size: a.size,
          isObsolete: a.isObsolete,
          isPrivate: a.isPrivate,
          attacher: a.authorEmail,
          when: a.createdAt.toISOString(),
        }),
      ),
    activity: visibleActivity
      // Private activity rows (e.g. a private attachment's history) stay
      // insider-only in the export, like the attachment element itself.
      .filter((h) => insider || !h.isPrivate)
      .map(
      (h): XmlExportActivity => ({
        id: h.id,
        who: h.actorEmail,
        when: h.createdAt.toISOString(),
        field: h.field,
        removed: h.oldValue ?? '',
        added: h.newValue ?? '',
      }),
    ),
  };
}
