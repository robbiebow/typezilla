import {
  BugStatus,
  EMAIL_EVENT,
  canConfirmBug,
  canEditBug,
  canEnterBug,
  canSeeProduct,
  isReopen,
  RESOLVED_STATUSES,
} from '@typezilla/shared';
import { prisma } from '../db';
import { ForbiddenError, NotFoundError, ValidationError, WorkflowError } from '../errors';
import { sendBugMail } from '../notifications/bugmail';
import type { BugForRecipients } from '../notifications/recipients';
import { recordActivity, type ActivityChange } from '../repositories/activity';
import {
  canViewBug,
  canViewBugRow,
  getProductControls,
  getUserGroupIds,
  isInsider,
} from '../repositories/permissionRepository';
import { prismaCode } from '../repositories/prismaErrors';
import { getSystemParameterValuesFresh } from '../repositories/systemParameterRepository';
import { resolveUserEmail } from '../repositories/userMatchRepository';
import { findTransition } from '../repositories/workflowRepository';
import { parseEmailMessage } from './parse';

export interface EmailActor {
  id: number;
  email: string;
}

export interface EmailInResult {
  id: number;
  created: boolean;
  duplicate: boolean;
}

/** The interactive-transaction client type from `prisma.$transaction`. */
type TxClient = Parameters<Parameters<typeof prisma.$transaction>[0]>[0];

const KNOWN_FIELDS = new Set([
  'product',
  'component',
  'version',
  'status',
  'assigned_to',
  'cc',
  'removecc',
  'bug_id',
  'attachment_is_private',
]);

/** `maxattachmentsize` (KB) as a byte limit, or null when unset or invalid. */
async function sizeLimitBytes(): Promise<number | null> {
  const { maxattachmentsize } = await getSystemParameterValuesFresh(['maxattachmentsize']);
  const kb = Number(maxattachmentsize);
  return Number.isFinite(kb) && kb > 0 ? kb * 1024 : null;
}

function parsePrivateFlag(value: string | undefined): boolean {
  if (value === undefined) return false;
  if (value === '1') return true;
  if (value === '0') return false;
  throw new ValidationError(`invalid @attachment_is_private: ${value}`);
}

function bugIdFromField(value: string | undefined): number | null {
  if (value === undefined) return null;
  const n = Number(value);
  if (!Number.isInteger(n) || n <= 0) throw new ValidationError(`invalid @bug_id: ${value}`);
  return n;
}

/** Resolves `@assigned_to` to a registered user's email, else 400. */
async function resolveAssignee(
  tx: TxClient,
  value: string | undefined,
): Promise<string | undefined> {
  if (value === undefined) return undefined;
  const email = await resolveUserEmail(value);
  if (!email.includes('@')) throw new ValidationError('invalid @assigned_to: not an email address');
  const user = await tx.user.findUnique({ where: { email } });
  if (!user) throw new ValidationError(`unknown user: ${email}`);
  return email;
}

/**
 * Validates the workflow move implied by `@status` (permissions, transition
 * matrix, comment requirement) and returns the target status; `from` is
 * unchanged when the field is absent. Email cannot carry a resolution, so a
 * move into a resolved status is refused, and a bug sitting in a resolved
 * status may only be reopened (Bugzilla's email_in semantics).
 */
async function resolveStatus(
  tx: TxClient,
  from: string,
  value: string | undefined,
  comment: string | null,
  actorId: number,
  productId: number,
): Promise<string> {
  const current = from as (typeof BugStatus)[keyof typeof BugStatus];
  let to = current;
  if (value !== undefined) {
    if (!Object.values(BugStatus).includes(value as BugStatus))
      throw new ValidationError(`unknown status: ${value}`);
    to = value as (typeof BugStatus)[keyof typeof BugStatus];
  }
  if (to !== current && RESOLVED_STATUSES.includes(to))
    throw new WorkflowError(`moving to ${to} requires a resolution, which email cannot supply`);
  if (RESOLVED_STATUSES.includes(current) && !isReopen(current, to))
    throw new WorkflowError(`bug is ${current}; reopen it before updating`);
  if (to === current) return to;
  const [groupIds, controls] = await Promise.all([
    getUserGroupIds(actorId),
    getProductControls(productId),
  ]);
  if (to === BugStatus.CONFIRMED && !canConfirmBug(groupIds, controls))
    throw new ForbiddenError('not allowed to confirm this bug');
  const transition = await findTransition(tx, from, to);
  if (!transition) throw new WorkflowError(`invalid status transition: ${from} -> ${to}`);
  if (transition.commentRequired && !comment)
    throw new WorkflowError(`transition ${from} -> ${to} requires a comment`);
  return to;
}

/** Applies `@cc`/`@removecc` with history rows, like the CC REST routes.
 * Returns the recorded changes so the caller can mail them with the update. */
async function applyCcs(
  tx: TxClient,
  bugId: number,
  actorEmail: string,
  cc: string[] | undefined,
  removeCc: string[] | undefined,
): Promise<ActivityChange[]> {
  const changes: ActivityChange[] = [];
  for (const typed of cc ?? []) {
    const email = await resolveUserEmail(typed);
    if (!email.includes('@')) throw new ValidationError(`invalid @cc: ${typed}`);
    const existing = await tx.bugCc.findUnique({ where: { bugId_email: { bugId, email } } });
    if (!existing) {
      await tx.bugCc.create({ data: { bugId, email } });
      changes.push(await recordActivity(tx, bugId, actorEmail, 'cc', null, email));
    }
  }
  for (const typed of removeCc ?? []) {
    const email = await resolveUserEmail(typed);
    const { count } = await tx.bugCc.deleteMany({ where: { bugId, email } });
    if (count > 0) changes.push(await recordActivity(tx, bugId, actorEmail, 'cc', email, null));
  }
  return changes;
}

/** The committed half of a processed email: everything bugmail needs. */
interface CommittedEmailIn {
  id: number;
  created: boolean;
  changes: ActivityChange[];
  comment: string | null;
  attachments: { filename: string; isPrivate: boolean }[];
  /** Pre-update snapshot, so a reassignment mails the previous assignee. */
  oldBug?: BugForRecipients;
}

/**
 * Processes one inbound email (Bugzilla email_in semantics) as `actor`:
 * creation or `[Bug <id>]` update via the `@field` block, with the body as a
 * comment and MIME parts as attachments. Everything is one transaction, and
 * the Message-ID is recorded per actor, so a retry over HTTP or the CLI
 * returns the original bug without repeating writes. After the commit the
 * change is bugmailed like any other (new-bug / field-change / comment /
 * attachment through `sendBugMail`); a duplicate or a rollback mails nothing.
 * The bug id is never
 * returned before the actor's visibility of it is confirmed (a duplicate the
 * actor can no longer see reads as a plain 404, and a Message-ID reused by a
 * different actor is a new message for that actor).
 */
export async function processEmailMessage(input: {
  raw: Buffer;
  actor: EmailActor;
}): Promise<EmailInResult> {
  const msg = parseEmailMessage(input.raw);
  const { actor } = input;
  const messageId = msg.messageId;
  if (!messageId) throw new ValidationError('missing Message-ID');

  const firstSeen = await prisma.emailMessageId.findUnique({
    where: { messageId_userId: { messageId, userId: actor.id } },
  });
  if (firstSeen) {
    if (!(await canViewBug(firstSeen.bugId, actor.id, actor.email)))
      throw new NotFoundError('bug not found');
    return { id: firstSeen.bugId, created: false, duplicate: true };
  }

  // `maxattachmentsize` (KB) bounds the message body and every attachment.
  const limit = await sizeLimitBytes();
  if (limit !== null) {
    if (msg.bodyLength > limit)
      throw new ValidationError(`message body exceeds the limit of ${Math.floor(limit / 1024)} KB`);
    for (const att of msg.attachments)
      if (att.content.length > limit)
        throw new ValidationError(
          `attachment size exceeds the limit of ${Math.floor(limit / 1024)} KB`,
        );
  }

  for (const name of Object.keys(msg.fields)) {
    if (!KNOWN_FIELDS.has(name)) throw new ValidationError(`unknown field: @${name}`);
  }
  const fieldId = bugIdFromField(msg.fields.bug_id?.[0]);
  if (msg.bugId !== null && fieldId !== null && msg.bugId !== fieldId)
    throw new ValidationError('conflicting bug id in subject and @bug_id');
  const privateAttachments =
    parsePrivateFlag(msg.fields.attachment_is_private?.[0]) && msg.attachments.length > 0;

  let result: CommittedEmailIn;
  try {
    result = await prisma.$transaction(async (tx): Promise<CommittedEmailIn> => {
      if (privateAttachments && !(await isInsider(actor.id)))
        throw new ForbiddenError('only insiders may attach private attachments');
      const isPrivate = privateAttachments;

      const bugRef = msg.bugId ?? fieldId;
      let bugId: number;
      let created = false;
      const changes: ActivityChange[] = [];
      let oldBug: BugForRecipients | undefined;

      if (bugRef === null) {
        const productName = msg.fields.product?.[0];
        const componentName = msg.fields.component?.[0];
        const versionName = msg.fields.version?.[0];
        if (!productName || !componentName || !versionName)
          throw new ValidationError('creation requires @product, @component and @version');
        const product = await tx.product.findUnique({ where: { name: productName } });
        if (!product) throw new ValidationError(`unknown product: ${productName}`);
        // A product the actor may not see reads as unknown: no existence leak.
        const [groupIds, controls] = await Promise.all([
          getUserGroupIds(actor.id),
          getProductControls(product.id),
        ]);
        if (!canSeeProduct(groupIds, controls))
          throw new ValidationError(`unknown product: ${productName}`);
        if (!canEnterBug(groupIds, controls))
          throw new ForbiddenError('not allowed to enter bugs in this product');
        const component = await tx.component.findUnique({
          where: { productId_name: { productId: product.id, name: componentName } },
        });
        if (!component) throw new ValidationError(`unknown component: ${componentName}`);
        const version = await tx.version.findUnique({
          where: { productId_name: { productId: product.id, name: versionName } },
        });
        if (!version) throw new ValidationError(`unknown version: ${versionName}`);

        const assignee = await resolveAssignee(tx, msg.fields.assigned_to?.[0]);
        const status = await resolveStatus(
          tx,
          BugStatus.UNCONFIRMED,
          msg.fields.status?.[0],
          msg.comment,
          actor.id,
          product.id,
        );
        const bug = await tx.bug.create({
          data: {
            productId: product.id,
            componentId: component.id,
            versionId: version.id,
            summary: msg.subject,
            status,
            reporterEmail: actor.email,
            assigneeEmail: assignee ?? component.defaultAssignee,
            everconfirmed: status !== BugStatus.UNCONFIRMED,
          },
        });
        bugId = bug.id;
        created = true;
        changes.push(
          ...(await applyCcs(tx, bugId, actor.email, msg.fields.cc, msg.fields.removecc)),
        );
      } else {
        const bug = await tx.bug.findUnique({
          where: { id: bugRef },
          include: {
            ccs: { select: { email: true } },
            groups: { select: { group: { select: { id: true } } } },
          },
        });
        // A bug the actor may not see reads exactly like an unknown id.
        if (!bug || !(await canViewBugRow(bug, { id: actor.id, email: actor.email })))
          throw new NotFoundError('bug not found');
        bugId = bug.id;
        const [groupIds, controls] = await Promise.all([
          getUserGroupIds(actor.id),
          getProductControls(bug.productId),
        ]);
        if (!canEditBug(groupIds, controls))
          throw new ForbiddenError('not allowed to edit this bug');
        if (msg.fields.product !== undefined)
          throw new ValidationError('product cannot be changed by email');

        // Pre-change snapshot (component with its CCs) so a reassignment or
        // component move mails the previous recipients.
        const oldComponent = await tx.component.findUnique({
          where: { id: bug.componentId },
          include: { ccs: { select: { email: true } } },
        });
        oldBug = {
          reporterEmail: bug.reporterEmail,
          assigneeEmail: bug.assigneeEmail,
          qaContactEmail: bug.qaContactEmail,
          ccs: bug.ccs,
          component: {
            defaultAssignee: oldComponent?.defaultAssignee ?? '',
            ccs: oldComponent?.ccs ?? [],
          },
        };

        const currentStatus = bug.status as (typeof BugStatus)[keyof typeof BugStatus];
        const data: Record<string, unknown> = {};
        const status = await resolveStatus(
          tx,
          bug.status,
          msg.fields.status?.[0],
          msg.comment,
          actor.id,
          bug.productId,
        );
        if (status !== bug.status) {
          data.status = status;
          if (status === BugStatus.CONFIRMED && !bug.everconfirmed) data.everconfirmed = true;
          if (isReopen(currentStatus, status as (typeof BugStatus)[keyof typeof BugStatus])) {
            data.resolution = null;
            data.duplicateOfId = null;
          }
          changes.push(await recordActivity(tx, bugId, actor.email, 'status', bug.status, status));
        }
        const assignee = await resolveAssignee(tx, msg.fields.assigned_to?.[0]);
        if (assignee !== undefined && assignee !== bug.assigneeEmail) {
          data.assigneeEmail = assignee;
          changes.push(
            await recordActivity(
              tx,
              bugId,
              actor.email,
              'assigned_to',
              bug.assigneeEmail,
              assignee,
            ),
          );
        }
        if (msg.fields.component?.[0] !== undefined) {
          const component = await tx.component.findUnique({
            where: { productId_name: { productId: bug.productId, name: msg.fields.component[0] } },
          });
          if (!component)
            throw new ValidationError(`unknown component: ${msg.fields.component[0]}`);
          if (component.id !== bug.componentId) {
            data.componentId = component.id;
            changes.push(
              await recordActivity(
                tx,
                bugId,
                actor.email,
                'component',
                oldComponent?.name,
                component.name,
              ),
            );
          }
        }
        const oldVersion = await tx.version.findUnique({ where: { id: bug.versionId } });
        if (msg.fields.version?.[0] !== undefined) {
          const version = await tx.version.findUnique({
            where: { productId_name: { productId: bug.productId, name: msg.fields.version[0] } },
          });
          if (!version) throw new ValidationError(`unknown version: ${msg.fields.version[0]}`);
          if (version.id !== bug.versionId) {
            data.versionId = version.id;
            changes.push(
              await recordActivity(
                tx,
                bugId,
                actor.email,
                'version',
                oldVersion?.name,
                version.name,
              ),
            );
          }
        }
        if (Object.keys(data).length > 0) await tx.bug.update({ where: { id: bugId }, data });
        changes.push(
          ...(await applyCcs(tx, bugId, actor.email, msg.fields.cc, msg.fields.removecc)),
        );
      }

      if (msg.comment) {
        await tx.bugComment.create({
          data: { bugId, authorEmail: actor.email, text: msg.comment },
        });
      }
      for (const att of msg.attachments) {
        const created = await tx.attachment.create({
          data: {
            bugId,
            authorEmail: actor.email,
            filename: att.filename,
            description: att.filename,
            mimeType: att.contentType,
            size: att.content.length,
            content: new Uint8Array(att.content),
            isPrivate,
            isPatch: false,
          },
        });
        await recordActivity(
          tx,
          bugId,
          actor.email,
          'attachment',
          null,
          att.filename,
          created.id,
          isPrivate,
        );
        // Bugzilla-style creation comment, private iff the attachment is private,
        // explicitly linked to the attachment it announces.
        await tx.bugComment.create({
          data: {
            bugId,
            authorEmail: actor.email,
            isPrivate,
            attachId: created.id,
            text: `Created attachment ${created.id}\n${att.filename}\n${att.filename}`,
          },
        });
      }

      await tx.emailMessageId.create({ data: { messageId, userId: actor.id, bugId } });
      return {
        id: bugId,
        created,
        changes,
        comment: msg.comment,
        attachments: msg.attachments.map((a) => ({ filename: a.filename, isPrivate })),
        oldBug,
      };
    });
  } catch (err) {
    // Lost the Message-ID race: this transaction rolled back; report the winner.
    if (prismaCode(err) === 'P2002') {
      const existing = await prisma.emailMessageId.findUnique({
        where: { messageId_userId: { messageId, userId: actor.id } },
      });
      if (existing) {
        if (!(await canViewBug(existing.bugId, actor.id, actor.email)))
          throw new NotFoundError('bug not found');
        return { id: existing.bugId, created: false, duplicate: true };
      }
    }
    throw err;
  }

  // Bugmail goes out only after the commit: a rolled-back or duplicate message
  // never mails. Recipient resolution (preference matrix, visibility, component
  // watch, actor exclusion) is sendBugMail's, like every other call site.
  if (result.created) {
    // The new-bug mail carries the message body as its comment text.
    await sendBugMail(
      result.id,
      actor.email,
      [],
      EMAIL_EVENT.BUG_CREATED,
      result.comment ?? undefined,
    ).catch((err: unknown) =>
      console.error('[bugmail] failed to send new-bug notification for bug %d: %s', result.id, err),
    );
  } else {
    if (result.changes.length > 0) {
      await sendBugMail(
        result.id,
        actor.email,
        result.changes,
        'FIELD_CHANGE',
        undefined,
        result.oldBug,
      ).catch((err: unknown) =>
        console.error(
          '[bugmail] failed to send field-change notification for bug %d: %s',
          result.id,
          err,
        ),
      );
    }
    if (result.comment !== null) {
      await sendBugMail(result.id, actor.email, [], 'COMMENT', result.comment).catch(
        (err: unknown) =>
          console.error(
            '[bugmail] failed to send comment notification for bug %d: %s',
            result.id,
            err,
          ),
      );
    }
  }
  for (const att of result.attachments) {
    // The attachment-creation comment rides in this mail, never as its own.
    await sendBugMail(
      result.id,
      actor.email,
      [{ field: 'attachment', oldValue: null, newValue: att.filename, isPrivate: att.isPrivate }],
      'ATTACHMENT',
    ).catch((err: unknown) =>
      console.error(
        '[bugmail] failed to send attachment notification for bug %d: %s',
        result.id,
        err,
      ),
    );
  }
  return { id: result.id, created: result.created, duplicate: false };
}
