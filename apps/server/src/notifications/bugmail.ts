import type { NotificationEvent } from '@typezilla/shared';
import { prisma } from '../db';
import { getPreferencesForUsers } from '../repositories/emailPreferenceRepository';
import { getWatchers } from '../repositories/watchUserRepository';
import { resolveRecipients } from './recipients';

export interface BugChange {
  field: string;
  oldValue: string | null;
  newValue: string | null;
}

export { resolveRecipients };

const SUBJECT_LABEL: Record<NotificationEvent, string> = {
  COMMENT: 'comment',
  FIELD_CHANGE: 'changed',
  ATTACHMENT: 'changed',
  FLAG: 'changed',
  // WHINE is not change-triggered (M4 decision 12); it never rides bugmail.
  WHINE: 'whine',
};

export async function sendBugMail(
  bugId: number,
  actorEmail: string,
  changes: BugChange[],
  eventType: NotificationEvent,
  commentText?: string,
): Promise<void> {
  const bug = await prisma.bug.findUnique({
    where: { id: bugId },
    include: { component: true, product: true, ccs: true },
  });
  if (!bug) return;

  const actor = await prisma.user.findUnique({ where: { email: actorEmail } });
  const watchers = actor ? await getWatchers(actor.id) : [];
  const actorKey = actorEmail.toLowerCase();
  const candidates = resolveRecipients(bug, actorEmail, watchers).filter(
    (e) => e.toLowerCase() !== actorKey,
  );
  if (candidates.length === 0) return;

  const users = await prisma.user.findMany({ where: { email: { in: candidates } } });
  const userByEmail = new Map(users.map((u) => [u.email.toLowerCase(), u]));
  const optedOut = await getPreferencesForUsers(
    users.map((u) => u.id),
    eventType,
  );
  const recipients: string[] = [];
  for (const email of candidates) {
    const user = userByEmail.get(email.toLowerCase());
    if (user && optedOut.has(user.id)) continue;
    recipients.push(email);
  }

  const subject = `[Bug ${bugId}] ${bug.summary} (${SUBJECT_LABEL[eventType]})`;
  const lines = changes.map((c) => `${c.field}: ${c.oldValue ?? ''} → ${c.newValue ?? ''}`);
  if (commentText !== undefined) lines.push('', commentText);
  const text = lines.join('\n');

  // Resolved lazily so a per-file transport mock applies even when this module is cached.
  const { getTransport } = await import('./transport');
  const transport = getTransport();
  for (const to of recipients) await transport.sendMail({ to, subject, text });
}
