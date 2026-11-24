import { t, type NotificationEvent } from "@typezilla/shared";
import { prisma } from "../db";
import { runMailBeforeSendHooks, HookVetoError } from "../extensions/registry";
import { getPreferencesForUsers } from "../repositories/emailPreferenceRepository";
import { getWatchers } from "../repositories/watchUserRepository";
import { getSystemParameter } from "../repositories/systemParameterRepository";
import { loadDefinitions } from "../repositories/customFieldRepository";
import { resolveRecipients, type BugForRecipients } from "./recipients";
import {
  canViewBugRow,
  isInsider,
  type Viewer,
} from "../repositories/permissionRepository";
import {
  isTimeActivityField,
  isTimeTrackingMember,
} from "../repositories/timeTrackingRepository";

export interface BugChange {
  field: string;
  oldValue: string | null;
  newValue: string | null;
  /** When true the change is private (e.g. a private attachment): only insider recipients see the line. */
  isPrivate?: boolean;
}

export { resolveRecipients };

export async function sendBugMail(
  bugId: number,
  actorEmail: string,
  changes: BugChange[],
  eventType: NotificationEvent | "changed",
  commentText?: string,
  oldBug?: BugForRecipients,
  extraRecipients: string[] = [],
): Promise<void> {
  const bug = await prisma.bug.findUnique({
    where: { id: bugId },
    include: {
      // Component CCs ride along for old/new-component recipient resolution on moves.
      component: { include: { ccs: true } },
      product: true,
      ccs: true,
      groups: { include: { group: true } },
    },
  });
  if (!bug) return;

  // Legacy alias: callers written against the Bugzilla-style label pass 'changed'.
  const event: NotificationEvent =
    eventType === "changed" ? "FIELD_CHANGE" : eventType;

  const actor = await prisma.user.findUnique({ where: { email: actorEmail } });
  const watchers = actor ? await getWatchers(actor.id) : [];
  const actorKey = actorEmail.toLowerCase();
  const candidates = resolveRecipients(
    bug,
    actorEmail,
    watchers,
    oldBug,
  ).filter((e) => e.toLowerCase() !== actorKey);
  const known = new Set(candidates.map((e) => e.toLowerCase()));
  for (const extra of extraRecipients) {
    if (extra.toLowerCase() !== actorKey && !known.has(extra.toLowerCase())) candidates.push(extra);
  }
  // MTA `globalwatchers`: copied on every bug mail (still subject to the filters below).
  const globalWatchers = (
    (await getSystemParameter("globalwatchers").catch(() => null)) ?? ""
  )
    .split(/[\s,]+/)
    .filter(Boolean);
  for (const watcher of globalWatchers) {
    const key = watcher.toLowerCase();
    if (key !== actorKey && !candidates.some((e) => e.toLowerCase() === key)) candidates.push(watcher);
  }
  // A MIXED change set is not a reason to self-mail: own-change suppression
  // stays consistent whether the actor is an insider or not — the public
  // lines go to the other recipients, the private lines to insider ones.
  // A change set that is ENTIRELY private keeps the author's own copy
  // (gate 3): the author still receives the private change they made.
  const hasPrivateChanges = changes.some((c) => c.isPrivate === true);
  if (changes.length > 0 && changes.every((c) => c.isPrivate === true))
    candidates.push(actorEmail);
  if (candidates.length === 0) return;

  const users = await prisma.user.findMany({
    where: { email: { in: candidates } },
  });
  const userByEmail = new Map(users.map((u) => [u.email.toLowerCase(), u]));
  const optedOut = await getPreferencesForUsers(
    users.map((u) => u.id),
    event,
  );
  const recipients: string[] = [];
  // A bug restricted by a BugGroup is only mailed to verifiable recipients.
  // When no candidate resolves to a registered user there is nothing left to
  // verify, so a restricted bug sends no mail at all (fail closed).
  const groupRestricted = bug.groups.length > 0;
  if (groupRestricted && users.length === 0) return;
  for (const email of candidates) {
    const user = userByEmail.get(email.toLowerCase());
    // A disabled account (disabledText set) receives no bugmail (Bugzilla behavior).
    if (user?.disabledText) continue;
    if (user && optedOut.has(user.id)) continue;
    // A recipient who cannot see the bug (per-bug group restriction) gets no
    // mail about it.
    if (user) {
      const viewer: Viewer = { id: user.id, email: user.email };
      if (!(await canViewBugRow(bug, viewer))) continue;
    } else if (groupRestricted) {
      // Every unregistered address is dropped for a group-restricted bug:
      // being named on the bug (reporter, CC, assignee, QA, default assignee)
      // is not authorization — only a registered user who can see the
      // restricted bug receives mail about it.
      continue;
    }
    recipients.push(email);
  }
  // Private change lines are only visible to insiders (checked lazily: no
  // insider lookups happen for ordinary, non-private changes).
  const insiderRecipients = hasPrivateChanges
    ? new Set(
        (
          await Promise.all(
            recipients.map(async (email) => {
              const user = userByEmail.get(email.toLowerCase());
              // Stored case-normalized: the membership check below compares
              // against the lowercased recipient, so mixed-case addresses
              // (imported or hand-entered) still match.
              return user && (await isInsider(user.id))
                ? email.toLowerCase()
                : null;
            }),
          )
        ).filter((e): e is string => e !== null),
      )
    : new Set<string>();

  // Time lines are visible only to timetrackinggroup members (checked lazily:
  // no membership lookups happen for change sets without time lines).
  const timeRecipients = changes.some((c) => isTimeActivityField(c.field))
    ? new Set(
        (
          await Promise.all(
            recipients.map(async (email) => {
              const user = userByEmail.get(email.toLowerCase());
              return user && (await isTimeTrackingMember(user.id))
                ? email.toLowerCase()
                : null;
            }),
          )
        ).filter((e): e is string => e !== null),
      )
    : null;

  // Resolved lazily so a per-file transport mock applies even when this module is cached.
  const { getTransport } = await import("./transport");
  const transport = getTransport();

  // Only custom-field changes can be mailhead, so other change sets skip the lookup.
  const mailheadFields = new Set(
    changes.some((c) => c.field.startsWith("cf_"))
      ? (await loadDefinitions()).filter((d) => d.isMailhead).map((d) => d.name)
      : [],
  );
  for (const to of recipients) {
    // Localized per recipient: User.locale, defaulting to 'en' for a missing user.
    const locale = userByEmail.get(to.toLowerCase())?.locale ?? "en";
    const subject = t(
      "mail.bugmail.subject",
      {
        bugId: String(bugId),
        summary: bug.summary,
        event: t(`mail.bugmail.event.${event}`, undefined, locale),
      },
      locale,
    );
    const nonPrivateChanges = hasPrivateChanges
      ? changes.filter(
          (c) =>
            c.isPrivate !== true || insiderRecipients.has(to.toLowerCase()),
        )
      : changes;
    // Time lines are redacted for recipients outside timetrackinggroup.
    const visibleChanges =
      timeRecipients === null || timeRecipients.has(to.toLowerCase())
        ? nonPrivateChanges
        : nonPrivateChanges.filter((c) => !isTimeActivityField(c.field));
    const lines = [...visibleChanges]
      .sort((a, b) => Number(mailheadFields.has(b.field)) - Number(mailheadFields.has(a.field)))
      .map((c) =>
      mailheadFields.has(c.field)
        ? `${c.field}: ${c.newValue ?? ""}`
        : t(
        "mail.bugmail.changeLine",
        {
          field: c.field,
          oldValue: c.oldValue ?? "",
          newValue: c.newValue ?? "",
        },
        locale,
      ),
    );
    // A non-insider whose entire change set is private (nothing visible
    // left, the comment included) receives no message at all: no empty
    // bugmail. A merely empty change set with a comment still mails.
    if (hasPrivateChanges && visibleChanges.length === 0) continue;
    // Time redaction that empties a previously non-empty change set (with no
    // comment) likewise yields no empty bugmail.
    if (
      visibleChanges.length === 0 &&
      commentText === undefined &&
      timeRecipients !== null &&
      !timeRecipients.has(to.toLowerCase())
    )
      continue;
    if (commentText !== undefined)
      lines.push(
        "",
        t("mail.bugmail.comment", { comment: commentText }, locale),
      );
    const message = { to, subject, text: lines.join("\n") };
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
