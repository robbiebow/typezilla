import { t, type NotificationEvent } from '@typezilla/shared';
import { prisma } from '../db';
import { runMailBeforeSendHooks, HookVetoError } from '../extensions/registry';
import { getPreferencesForUsers } from '../repositories/emailPreferenceRepository';
import { getWatchers } from '../repositories/watchUserRepository';
import { resolveRecipients, type BugForRecipients } from './recipients';

export interface BugChange {
  field: string;
  oldValue: string | null;
  newValue: string | null;
}

export { resolveRecipients };

export async function sendBugMail(
  bugId: number,
  actorEmail: string,
  changes: BugChange[],
  eventType: NotificationEvent,
  commentText?: string,
  oldBug?: BugForRecipients,
): Promise<void> {
  const bug = await prisma.bug.findUnique({
    where: { id: bugId },
    include: { component: true, product: true, ccs: true },
  });
  if (!bug) return;

  const actor = await prisma.user.findUnique({ where: { email: actorEmail } });
  const watchers = actor ? await getWatchers(actor.id) : [];
  const actorKey = actorEmail.toLowerCase();
  const candidates = resolveRecipients(bug, actorEmail, watchers, oldBug).filter(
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

  // Resolved lazily so a per-file transport mock applies even when this module is cached.
  const { getTransport } = await import('./transport');
  const transport = getTransport();
  for (const to of recipients) {
    // Localized per recipient: User.locale, defaulting to 'en' for a missing user.
    const locale = userByEmail.get(to.toLowerCase())?.locale ?? 'en';
    const subject = t(
      'mail.bugmail.subject',
      {
        bugId: String(bugId),
        summary: bug.summary,
        event: t(`mail.bugmail.event.${eventType}`, undefined, locale),
      },
      locale,
    );
    const lines = changes.map((c) =>
      t(
        'mail.bugmail.changeLine',
        { field: c.field, oldValue: c.oldValue ?? '', newValue: c.newValue ?? '' },
        locale,
      ),
    );
    if (commentText !== undefined)
      lines.push('', t('mail.bugmail.comment', { comment: commentText }, locale));
    const message = { to, subject, text: lines.join('\n') };
    // Extension seam: onMailBeforeSend runs after body composition, before transport.
    // Mutations apply to this message; a veto skips this recipient only.
    try {
      await runMailBeforeSendHooks(message);
    } catch (err) {
      if (err instanceof HookVetoError) continue;
      throw err;
    }
    await transport.sendMail(message);
  }
}
