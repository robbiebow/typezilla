import { prisma } from '../db';
import { NotFoundError } from '../errors';
import { canViewBug, getInsiderGroupId, getVisibleProductIds } from './permissionRepository';
import { isTimeTrackingMember, sumBugCommentWorkTime } from './timeTrackingRepository';
import type {
  XmlExportAttachment,
  XmlExportBug,
  XmlExportComment,
  XmlExportData,
  XmlExportFlag,
} from '../serializers/xmlExport';

/**
 * Row shapes mirror the Prisma models (`BugComment.text`, `Bug.summary`)
 * exactly, so production and the mocked-db unit tests read the same field
 * names.
 */
type CommentRow = {
  id: number;
  authorEmail: string;
  createdAt: Date;
  isPrivate: boolean;
  text: string;
  attachId?: number | null;
  workTime?: string | null;
  count?: number | null;
};

type AttachmentRow = {
  id: number;
  filename: string;
  mimeType: string;
  size: number;
  isObsolete: boolean;
  isPatch?: boolean;
  isPrivate: boolean;
  authorEmail: string;
  description?: string;
  content?: unknown;
  createdAt: Date;
};

type FlagRow = {
  id: number;
  status: string;
  setterEmail: string;
  requesteeEmail: string | null;
  attachmentId?: number | null;
  flagType?: { name: string; id: number } | null;
  flagTypeId?: number;
};

function toBuffer(content: unknown): Buffer | null {
  if (content === null || content === undefined) return null;
  if (content instanceof Buffer) return content;
  if (content instanceof Uint8Array) return Buffer.from(content);
  if (typeof content === 'string') {
    // Mocked rows carry content as a hex string; real rows carry Bytes.
    if (/^[0-9a-fA-F]*$/.test(content) && content.length % 2 === 0) {
      return Buffer.from(content, 'hex');
    }
    return Buffer.from(content);
  }
  return null;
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

async function userNameByEmail(email: string): Promise<string> {
  const row = await prisma.user.findUnique({ where: { email } });
  return row?.realName ?? '';
}

function formatDateOnly(value: Date | string | null | undefined): string | null {
  if (!value) return null;
  const d = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(d.getTime())) return null;
  return d.toISOString().slice(0, 10);
}

function toXmlFlag(flag: FlagRow): XmlExportFlag {
  return {
    id: flag.id,
    typeId: flag.flagType?.id ?? flag.flagTypeId ?? 0,
    name: flag.flagType?.name ?? '',
    status: flag.status,
    setter: flag.setterEmail,
    requestee: flag.requesteeEmail ?? null,
  };
}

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

  const [product, component, version, milestone] = await Promise.all([
    prisma.product.findUnique({
      where: { id: bug.productId },
      select: {
        name: true,
        classificationId: true,
        classification: { select: { id: true, name: true } },
      },
    }),
    prisma.component.findUnique({ where: { id: bug.componentId }, select: { name: true } }),
    prisma.version.findUnique({ where: { id: bug.versionId }, select: { name: true } }),
    bug.targetMilestoneId
      ? prisma.milestone.findUnique({
          where: { id: bug.targetMilestoneId },
          select: { name: true },
        })
      : Promise.resolve(null),
  ]);

  const [
    comments,
    attachments,
    ccs,
    keywords,
    seeAlso,
    dependsonRows,
    blockedRows,
    bugFlags,
    bugGroups,
    bugCustomValues,
  ] = await Promise.all([
    prisma.bugComment.findMany({ where: { bugId: bug.id }, orderBy: { id: 'asc' } }),
    prisma.attachment.findMany({ where: { bugId: bug.id }, orderBy: { id: 'asc' } }),
    prisma.bugCc.findMany({ where: { bugId: bug.id } }),
    prisma.bugKeyword.findMany({ where: { bugId: bug.id }, include: { keyword: true } }),
    prisma.bugSeeAlso.findMany({ where: { bugId: bug.id }, orderBy: { id: 'asc' } }),
    prisma.bugDependency.findMany({ where: { blocksId: bug.id } }),
    prisma.bugDependency.findMany({ where: { blockerId: bug.id } }),
    prisma.flag.findMany({
      where: { bugId: bug.id, attachmentId: null },
      include: { flagType: true },
    }),
    prisma.bugGroup.findMany({ where: { bugId: bug.id }, include: { group: true } }),
    prisma.bugCustomValue.findMany({
      where: { bugId: bug.id },
      include: { field: true, option: true },
    }),
  ]);

  const orderedComments = comments as CommentRow[];
  // Bugzilla numbers comments by their position in the full (unfiltered) list;
  // non-insiders see gaps after private comments are dropped.
  const commentCountById = new Map<number, number>();
  for (const [i, c] of orderedComments.entries()) commentCountById.set(c.id, i);
  const visibleComments = orderedComments.filter((c) => insider || !c.isPrivate);
  const visibleAttachmentRows = (attachments as AttachmentRow[]).filter(
    (a) => insider || !a.isPrivate,
  );
  const timeTrackingMember =
    viewerUserId === undefined ? false : await isTimeTrackingMember(viewerUserId);
  const visibleAttachIds = visibleAttachmentRows.map((a) => a.id);
  const attachmentFlags =
    visibleAttachIds.length === 0
      ? []
      : await prisma.flag.findMany({
          where: { attachmentId: { in: visibleAttachIds } },
          include: { flagType: true },
        });

  const emailsNeeded = [
    bug.reporterEmail,
    bug.assigneeEmail,
    bug.qaContactEmail,
    ...visibleComments.map((c) => c.authorEmail),
    ...visibleAttachmentRows.map((a) => a.authorEmail),
    ...(ccs as { email: string }[]).map((c) => c.email),
    ...attachmentFlags.flatMap((f: FlagRow) => [f.setterEmail, f.requesteeEmail]),
    ...(bugFlags as FlagRow[]).flatMap((f) => [f.setterEmail, f.requesteeEmail]),
  ].filter((e): e is string => !!e);
  const nameByEmail = new Map<string, string>();
  await Promise.all(
    [...new Set(emailsNeeded)].map(async (email) => {
      nameByEmail.set(email, await userNameByEmail(email));
    }),
  );

  const flags = (bugFlags as FlagRow[]).map(toXmlFlag);

  const flagsByAttachment = new Map<number, XmlExportFlag[]>();
  for (const f of attachmentFlags as FlagRow[]) {
    if (f.attachmentId == null) continue;
    const list = flagsByAttachment.get(f.attachmentId) ?? [];
    list.push(toXmlFlag(f));
    flagsByAttachment.set(f.attachmentId, list);
  }

  const namedComment = (c: CommentRow): XmlExportComment => ({
    id: c.id,
    count: commentCountById.get(c.id) ?? 0,
    attachId: c.attachId ?? null,
    who: c.authorEmail,
    whoName: nameByEmail.get(c.authorEmail) ?? '',
    when: c.createdAt.toISOString(),
    workTime:
      timeTrackingMember && c.workTime != null && c.workTime !== '' ? Number(c.workTime) : null,
    text: c.text,
    isPrivate: c.isPrivate,
  });

  const namedAttachment = (a: AttachmentRow): XmlExportAttachment => ({
    id: a.id,
    isObsolete: a.isObsolete,
    isPatch: a.isPatch ?? false,
    isPrivate: a.isPrivate,
    when: a.createdAt.toISOString(),
    // No `updatedAt` column on Attachment exists in the schema (see report).
    deltaTs: a.createdAt.toISOString(),
    desc: a.description ?? '',
    filename: a.filename,
    mimeType: a.mimeType,
    size: a.size,
    attacher: a.authorEmail,
    attacherName: nameByEmail.get(a.authorEmail) ?? '',
    content: toBuffer(a.content),
    flags: flagsByAttachment.get(a.id) ?? [],
  });

  const customFields = (
    bugCustomValues as Array<{
      field: { name: string; sortkey?: number; isActive?: boolean };
      value: string | null;
      valueText: string | null;
      valueDate: Date | null;
      valueInt: number | null;
      option: { value: string } | null;
    }>
  )
    .filter((v) => v.field && v.field.isActive !== false)
    .map((v) => {
      const candidates = [
        v.option?.value,
        v.valueText,
        v.value,
        v.valueInt !== null && v.valueInt !== undefined ? String(v.valueInt) : null,
        v.valueDate
          ? (v.valueDate instanceof Date ? v.valueDate : new Date(v.valueDate))
              .toISOString()
              .slice(0, 10)
          : null,
      ];
      const text = candidates.find((c) => c !== null && c !== undefined && c !== '') ?? '';
      const value = text;
      return {
        name: `cf_${v.field.name}`,
        sortkey: v.field.sortkey ?? 0,
        value,
      };
    })
    .filter((v) => v.value !== '')
    .sort((a, b) => a.sortkey - b.sortkey)
    .map(({ name, value }) => ({ name, value }));

  const actualTime = timeTrackingMember ? await sumBugCommentWorkTime(bug.id) : null;

  const bugData: XmlExportBug = {
    id: bug.id,
    alias: bug.alias ? [bug.alias] : [],
    creationTs: bug.createdAt.toISOString(),
    shortDesc: bug.summary,
    deltaTs: (bug.updatedAt ?? bug.createdAt).toISOString(),
    product: product?.name ?? '',
    component: component?.name ?? '',
    version: version?.name ?? '',
    platform: bug.hardware ?? '',
    os: bug.os ?? '',
    status: bug.status,
    resolution: bug.resolution ?? null,
    dupId: bug.duplicateOfId ?? null,
    seeAlso: (seeAlso as { url: string }[]).map((r) => r.url),
    bugFileLoc: null,
    whiteboard: bug.whiteboard ?? null,
    keywords: (keywords as { keyword: { name: string } }[])
      .map((k) => k.keyword?.name)
      .filter((n): n is string => !!n),
    priority: bug.priority ?? '',
    severity: bug.severity ?? '',
    targetMilestone: milestone?.name ?? null,
    dependsOn: (dependsonRows as { blockerId: number }[]).map((r) => r.blockerId),
    blocks: (blockedRows as { blocksId: number }[]).map((r) => r.blocksId),
    everconfirmed: Boolean(bug.everconfirmed),
    reporterAccessible: bug.reporterAccessible ?? true,
    cclistAccessible: bug.cclistAccessible ?? true,
    classificationId: product?.classification?.id ?? product?.classificationId ?? 0,
    classification: product?.classification?.name ?? '',
    reporter: bug.reporterEmail,
    reporterName: nameByEmail.get(bug.reporterEmail) ?? '',
    assignedTo: bug.assigneeEmail ?? '',
    assignedToName: bug.assigneeEmail ? (nameByEmail.get(bug.assigneeEmail) ?? '') : '',
    cc: (ccs as { email: string }[]).map((c) => c.email),
    estimatedTime: timeTrackingMember
      ? bug.estimatedTime != null
        ? Number(bug.estimatedTime)
        : 0
      : null,
    remainingTime: timeTrackingMember
      ? bug.remainingTime != null
        ? Number(bug.remainingTime)
        : 0
      : null,
    actualTime: timeTrackingMember ? (actualTime ?? 0) : null,
    deadline: formatDateOnly(bug.deadline),
    qaContact: bug.qaContactEmail ?? null,
    qaContactName: bug.qaContactEmail ? (nameByEmail.get(bug.qaContactEmail) ?? '') : '',
    votes: bug.votesTotal ?? null,
    groups: (bugGroups as { group: { id: number; name: string } }[]).map((g) => ({
      id: g.group.id,
      name: g.group.name,
    })),
    flags,
    commentSortOrder: null,
  };

  return {
    urlbase: '',
    maintainer: '',
    exporter: null,
    bug: bugData,
    comments: visibleComments.map(namedComment),
    attachments: visibleAttachmentRows.map(namedAttachment),
    customFields,
  };
}
