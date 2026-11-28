import { randomUUID } from "node:crypto";
import {
  NOTIFICATION_EVENTS,
  t,
  type NotificationEvent,
} from "@typezilla/shared";
import type { Prisma } from "../generated/prisma/client";
import { prisma } from "../db";
import { runMailBeforeSendHooks, HookVetoError } from "../extensions/registry";
import { getPreferencesForUsers } from "../repositories/emailPreferenceRepository";
import { getComponentWatchers } from "../repositories/componentWatchRepository";
import { getWatchers } from "../repositories/watchUserRepository";
import { getSystemParameter } from "../repositories/systemParameterRepository";
import { loadDefinitions } from "../repositories/customFieldRepository";
import {
  resolveRecipients,
  type BugForRecipients,
  type ComponentWatcher,
  type RecipientOptions,
} from "./recipients";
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
  /** The activity instant; used for the RFC Date header and the localized body timestamp. */
  createdAt?: Date;
}

export { resolveRecipients };

/**
 * Stale-claim TTL for the per-user digest claim (the multi-instance token).
 * A claimed set younger than this belongs to a flush that may still be
 * sending; an older one is a crashed flush's leftover and is reclaimed, so a
 * crash never wedges a user's digest. Same horizon as the MTA mail queue.
 */
const DIGEST_CLAIM_STALE_MS = 10 * 60_000;

/** Entries a flush may pick up for a user: undelivered and unclaimed or
 * claimed by a dead flush. */
function claimableDigest(userId: number, staleBefore: Date) {
  return {
    userId,
    deliveredAt: null,
    OR: [{ claimedAt: null }, { claimedAt: { lt: staleBefore } }],
  };
}

/**
 * Sends every queued per-user bug digest as a single mail, with entries ordered
 * by activity time. Entries are durable (`PendingDigestEntry` rows): a restart
 * loses nothing, and the per-user claim is a single atomic `updateMany`, so two
 * instances (or two overlapping flushes) hand one user's entries to exactly
 * one sender. A send failure on one user releases that user's claim — the
 * entries are pending again for the next flush (reported via console.error) —
 * and does not hold the others back. Visibility is re-checked per entry at
 * flush time (see `flushOneDigest`).
 */
export async function flushBugDigests(): Promise<void> {
  const { getTransport } = await import("./transport");
  const transport = getTransport();
  const staleBefore = new Date(Date.now() - DIGEST_CLAIM_STALE_MS);
  const groups = await prisma.pendingDigestEntry.groupBy({
    by: ["userId"],
    where: {
      deliveredAt: null,
      OR: [{ claimedAt: null }, { claimedAt: { lt: staleBefore } }],
    },
  });
  for (const { userId } of groups) {
    // Atomic per-user claim: exactly one flush wins the user's claimable
    // entries; a competing flush sees count 0 and skips the user.
    const claimToken = randomUUID();
    const now = new Date();
    const claimed = await prisma.pendingDigestEntry.updateMany({
      where: claimableDigest(userId, new Date(now.getTime() - DIGEST_CLAIM_STALE_MS)),
      data: { claimToken, claimedAt: now },
    });
    if (claimed.count === 0) continue;
    const rows = await prisma.pendingDigestEntry.findMany({
      where: { userId, claimToken },
      orderBy: { id: "asc" },
    });
    // The JSON column round-trips Dates as ISO strings; restore the instant.
    const entries: DigestEntry[] = rows.map((row) => {
      const entry = row.entry as unknown as DigestEntry;
      return { ...entry, createdAt: new Date(entry.createdAt) };
    });
    try {
      await flushOneDigest(userId, entries, transport);
      // Delivered — or deliberately sent nothing (deleted user, entries no
      // longer visible): the entries are terminal either way.
      await prisma.pendingDigestEntry.updateMany({
        where: { userId, claimToken },
        data: { deliveredAt: new Date() },
      });
    } catch (err) {
      // Isolate per-user failures: release the claim so the next flush retries
      // this user, and keep flushing the remaining users.
      await prisma.pendingDigestEntry
        .updateMany({
          where: { userId, claimToken },
          data: { claimedAt: null, claimToken: null },
        })
        .catch(() => undefined);
      console.error(`bugmail digest flush failed for user ${userId}:`, err);
    }
  }
}

/**
 * `DIGEST_ENABLED` '1'/'0' is explicit; unset turns the scheduler on only in
 * production. `NODE_ENV=test` is a hard off switch, even with `DIGEST_ENABLED=1`.
 */
export function digestSchedulerEnabled(): boolean {
  if (process.env.NODE_ENV === "test") return false;
  const explicit = process.env.DIGEST_ENABLED;
  if (explicit === "1") return true;
  if (explicit === "0") return false;
  return process.env.NODE_ENV === "production";
}

const DEFAULT_DIGEST_INTERVAL_MS = 5 * 60_000;

/** Call from `server.ts` after `listen`, never from `buildApp()`. No import
 * side effects: the timer starts only when this is explicitly called and the
 * scheduler is enabled (unref'd, so it never holds the process open). */
export function startBugDigestScheduler(): void {
  if (!digestSchedulerEnabled()) return;
  const intervalMs = Number(process.env.DIGEST_INTERVAL_MS) || DEFAULT_DIGEST_INTERVAL_MS;
  const timer = setInterval(() => {
    void flushBugDigests().catch((err) => console.error("bug digest flush failed:", err));
  }, intervalMs);
  timer.unref();
}

/** Composes and sends one user's digest, re-checking entry visibility at flush time. */
async function flushOneDigest(
  userId: number,
  entries: DigestEntry[],
  transport: { sendMail: (message: { to: string; subject: string; text: string; html?: string; headers: Record<string, string> }) => Promise<unknown> },
): Promise<void> {
  // A user deleted (or disabled) while entries were queued gets no digest.
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user || user.disabledText) return;
  const viewer: Viewer = { id: user.id, email: user.email };
  const locale = user.locale ?? "en";
  const changedWord = t("mail.bugmail.event.FIELD_CHANGE", undefined, locale);

  // Visibility was checked at queue time, but the world may have moved: a bug
  // can become group-restricted or be deleted, and an insider can lose access
  // before the digest is sent. Re-check every entry now so a recipient no
  // longer entitled to an update gets no summary or change lines for it.
  const hasPrivateContent = entries.some(
    (e) => e.privateComment === true || e.changes.some((c) => c.isPrivate === true),
  );
  // A failed insider lookup fails closed (private lines stay redacted).
  const stillInsider = hasPrivateContent ? await isInsider(userId).catch(() => false) : true;
  // Time lines are re-checked the same way: a recipient who leaves the
  // timetracking group before the flush must not get their queued times.
  const hasTimeContent = entries.some((e) =>
    e.changes.some((c) => isTimeActivityField(c.field)),
  );
  const stillTimeMember = hasTimeContent
    ? await isTimeTrackingMember(userId).catch(() => false)
    : true;

  const ordered = [...entries].sort(
    (a, b) => a.createdAt.getTime() - b.createdAt.getTime(),
  );
  const sections: string[] = [];
  const kept: { bugId: number; actorEmail: string; changes: BugChange[] }[] = [];
  let latestInstant: Date | undefined;
  for (const entry of ordered) {
    const bug = await prisma.bug.findUnique({
      where: { id: entry.bugId },
      include: { groups: { include: { group: { select: { id: true } } } }, ccs: true },
    });
    if (!bug || !(await canViewBugRow(bug, viewer))) continue;
    let changes = entry.changes;
    let commentText = entry.commentText;
    if (!stillInsider) {
      if (changes.some((c) => c.isPrivate === true)) {
        changes = changes.filter((c) => c.isPrivate !== true);
      }
      if (entry.privateComment) commentText = undefined;
    }
    if (!stillTimeMember) {
      changes = changes.filter((c) => !isTimeActivityField(c.field));
    }
    if (changes.length === 0 && commentText === undefined) continue;
    const lines = [
      t(
        "mail.bugmail.subject",
        { bugId: String(entry.bugId), summary: bug.summary, event: changedWord },
        locale,
      ),
      ...changes.map(
        (c) =>
          t(
            "mail.bugmail.changeLine",
            { field: c.field, oldValue: c.oldValue ?? "", newValue: c.newValue ?? "" },
            locale,
          ),
      ),
    ];
    if (commentText !== undefined) {
      lines.push("", t("mail.bugmail.comment", { comment: commentText }, locale));
    }
    sections.push(lines.join("\n"));
    kept.push({ bugId: entry.bugId, actorEmail: entry.actorEmail, changes });
    if (!latestInstant || entry.createdAt > latestInstant) latestInstant = entry.createdAt;
  }
  if (sections.length === 0) return;

  const updatesWord =
    sections.length === 1
      ? t("mail.bugmail.digestUpdate", undefined, locale)
      : t("mail.bugmail.digestUpdates", undefined, locale);
  const subject = t(
    "mail.bugmail.digestSubject",
    { updates: `${sections.length} ${updatesWord}` },
    locale,
  );

  const emailFormat = await getPrefValue(user.id, "email_format", "html");
  // A digest may cover several bugs; per-bug headers only make sense for a
  // single-bug digest (shared actor for X-Bugzilla-Who).
  const singleBug =
    kept.length > 0 && kept.every((k) => k.bugId === kept[0].bugId) ? kept[0].bugId : null;
  const headers: Record<string, string> = {
    "Auto-Submitted": "auto-generated",
    Date: rfcDate(latestInstant ?? ordered[ordered.length - 1].createdAt),
  };
  if (singleBug !== null) {
    headers["X-Bugzilla-ID"] = String(singleBug);
    if (kept.every((k) => k.actorEmail === kept[0].actorEmail)) {
      headers["X-Bugzilla-Who"] = kept[0].actorEmail;
    }
    const changedFields = [...new Set(kept.flatMap((k) => k.changes.map((c) => c.field)))];
    if (changedFields.length > 0) {
      headers["X-Bugzilla-Changed-Fields"] = changedFields.join(" ");
    }
  }

  const message: { to: string; subject: string; text: string; html?: string; headers: Record<string, string> } = {
    to: user.email,
    subject,
    text: sections.join("\n\n"),
    headers,
  };
  if (emailFormat !== "text_only") {
    message.html = `<html><body><h1>${escapeHtml(subject)}</h1>${sections
      .map((section) => `<p>${escapeHtml(section).replace(/\n/g, "<br>")}</p>`)
      .join("")}</body></html>`;
  }
  try {
    await runMailBeforeSendHooks(message);
  } catch (err) {
    if (err instanceof HookVetoError) return;
    throw err;
  }
  await transport.sendMail(message);
}

type EventType = NotificationEvent | "changed" | number;

/** A buffered digest entry: one visible bug update queued for a digest user. */
interface DigestEntry {
  bugId: number;
  /** Changes already filtered for this recipient (time lines removed; private
   * lines kept only while the recipient is an insider — re-checked at flush). */
  changes: BugChange[];
  commentText?: string;
  /** True when commentText is a private comment shown because the recipient was
   * an insider at queue time; re-checked (and withheld) at flush. */
  privateComment?: boolean;
  /** The actor of the update, for the digest's X-Bugzilla-Who header. */
  actorEmail: string;
  /** The activity instant, used to order entries in the flushed digest.
   * Stored as an ISO string in the JSON column; restored on flush. */
  createdAt: Date;
}

/** Bugzilla 5.2 email_setting event codes (positive 0..11, negative 50/51, flag 100/101). */
const EVT = {
  OTHER: 0,
  ADDED_REMOVED: 1,
  COMMENT: 2,
  ATTACHMENT: 3,
  ATTACHMENT_DATA: 4,
  PROJ_MANAGEMENT: 5,
  OPENED_CLOSED: 6,
  KEYWORD: 7,
  CC: 8,
  DEPEND_BLOCK: 9,
  BUG_CREATED: 10,
  COMPONENT: 11,
  UNCONFIRMED: 50,
  CHANGED_BY_ME: 51,
  FLAG_REQUESTED: 100,
  REQUESTED_FLAG: 101,
} as const;

/** Bugzilla 5.2 email_setting relationship codes. */
const REL = {
  ASSIGNEE: 0,
  QA: 1,
  REPORTER: 2,
  CC: 3,
  GLOBAL_WATCHER: 5,
  ANY: 100,
} as const;
type RelCode = (typeof REL)[keyof typeof REL];

/** Bugzilla field -> email event. Unlisted fields fall back to EVT.OTHER. */
const FIELD_TO_EVENT: Record<string, number> = {
  summary: EVT.OTHER,
  assigned_to: EVT.OTHER,
  assignee: EVT.OTHER,
  qa_contact: EVT.OTHER,
  "attachments.description": EVT.ATTACHMENT_DATA,
  "attachments.mimetype": EVT.ATTACHMENT_DATA,
  "attachments.ispatch": EVT.ATTACHMENT_DATA,
  priority: EVT.PROJ_MANAGEMENT,
  bug_severity: EVT.PROJ_MANAGEMENT,
  severity: EVT.PROJ_MANAGEMENT,
  bug_status: EVT.PROJ_MANAGEMENT,
  status: EVT.PROJ_MANAGEMENT,
  target_milestone: EVT.PROJ_MANAGEMENT,
  targetMilestone: EVT.PROJ_MANAGEMENT,
  resolution: EVT.OPENED_CLOSED,
  keywords: EVT.KEYWORD,
  cc: EVT.CC,
  dependson: EVT.DEPEND_BLOCK,
  blocked: EVT.DEPEND_BLOCK,
  product: EVT.COMPONENT,
  component: EVT.COMPONENT,
};

/** The `X-Bugzilla-Reason` label for a recipient relationship. */
const REASON_LABEL: Record<number, string> = {
  [REL.ASSIGNEE]: "AssignedTo",
  [REL.QA]: "QAcontact",
  [REL.REPORTER]: "Reporter",
  [REL.CC]: "CC",
  [REL.GLOBAL_WATCHER]: "GlobalWatcher",
};

function fieldToEvent(field: string): number {
  return FIELD_TO_EVENT[field] ?? EVT.OTHER;
}

/** The numeric email events for a notification: a code passed directly, a
 * mapped NotificationEvent, or the events of the changed fields for
 * FIELD_CHANGE. Bugzilla 5.2 (`wants_bug_mail`) mails when ANY of the
 * triggered events is enabled, so every changed field contributes its event
 * — not just the first one. */
function determineEvents(eventType: EventType, changes: BugChange[]): number[] {
  if (typeof eventType === "number") return [eventType];
  switch (eventType) {
    case "COMMENT":
      return [EVT.COMMENT];
    case "ATTACHMENT":
      return [EVT.ATTACHMENT];
    case "FLAG":
      return [EVT.FLAG_REQUESTED];
    case "FIELD_CHANGE":
    case "changed":
      return changes.length > 0
        ? [...new Set(changes.map((c) => fieldToEvent(c.field)))]
        : [EVT.OTHER];
    default:
      return [EVT.OTHER];
  }
}

/** The NotificationEvent used to translate the subject's "(…)" word. */
function subjectEvent(eventType: EventType): NotificationEvent {
  if (
    typeof eventType === "string" &&
    (NOTIFICATION_EVENTS as readonly string[]).includes(eventType)
  ) {
    return eventType as NotificationEvent;
  }
  return "FIELD_CHANGE";
}

/** The recipient's relationship to the bug, in Bugzilla's priority order. */
function relationshipFor(
  email: string,
  bug: Record<string, any>,
  globalWatchers: string[],
): RelCode {
  const e = email.toLowerCase();
  const eq = (v: string | null | undefined) => (v ?? "").toLowerCase() === e;
  if (eq(bug.assigneeEmail) || eq(bug.component?.defaultAssignee)) return REL.ASSIGNEE;
  if (eq(bug.qaContactEmail)) return REL.QA;
  if (eq(bug.reporterEmail)) return REL.REPORTER;
  if ((bug.ccs ?? []).some((c: any) => (c.email ?? "").toLowerCase() === e))
    return REL.CC;
  if (globalWatchers.some((g: string) => g.toLowerCase() === e))
    return REL.GLOBAL_WATCHER;
  return REL.ANY;
}

/** HTML-escape a value for the HTML alternative (text stays literal). */
function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

/** `YYYY-MM-DD HH:MM:SS <TimeZone>` in the recipient's IANA timezone. */
function formatInstant(instant: Date, timeZone: string): string {
  const parts: Record<string, string> = {};
  const options = {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hourCycle: "h23",
  } as const;
  try {
    for (const { type, value } of new Intl.DateTimeFormat("en-US", {
      ...options,
      timeZone,
    }).formatToParts(instant)) {
      parts[type] = value;
    }
  } catch {
    for (const { type, value } of new Intl.DateTimeFormat("en-US", {
      ...options,
      timeZone: "UTC",
    }).formatToParts(instant)) {
      parts[type] = value;
    }
  }
  return `${parts.year}-${parts.month}-${parts.day} ${parts.hour}:${parts.minute}:${parts.second} ${timeZone}`;
}

/** RFC 5322 Date header at the same UTC instant for every recipient. */
function rfcDate(instant: Date): string {
  const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const p = (n: number) => String(n).padStart(2, "0");
  return `${days[instant.getUTCDay()]}, ${p(instant.getUTCDate())} ${months[instant.getUTCMonth()]} ${instant.getUTCFullYear()} ${p(
    instant.getUTCHours(),
  )}:${p(instant.getUTCMinutes())}:${p(instant.getUTCSeconds())} +0000`;
}

/** The Message-ID domain derived from the urlbase scheme and host. */
function siteDomain(urlbase: string): string {
  const m = /^([a-zA-Z][a-zA-Z0-9+.-]*):\/\/([^/]+)/.exec(urlbase);
  if (!m) return "localhost/";
  return `${m[1]}.${m[2]}/`;
}

/** The most recent activity instant, or undefined when no change carries one. */
function mostRecentCreatedAt(changes: BugChange[]): Date | undefined {
  let latest: Date | undefined;
  for (const c of changes) {
    if (c.createdAt && (!latest || c.createdAt > latest)) latest = c.createdAt;
  }
  return latest;
}

/** A stored user preference value, or `fallback` when the lookup is unavailable.
 * Resolved lazily (dynamic import) so a per-test module mock applies even when
 * this module is already cached, matching the transport seam. */
async function getPrefValue(
  userId: number,
  name: string,
  fallback: string,
): Promise<string> {
  try {
    const { getUserPreference } = await import(
      "../repositories/userPreferenceRepository"
    );
    return (await getUserPreference(userId, name)).value;
  } catch {
    return fallback;
  }
}

/** A relation or scalar: its string form, or the related object's name. */
function relationString(value: unknown): string {
  if (value === null || value === undefined) return "";
  if (typeof value === "string") return value;
  return (value as { name?: string }).name ?? "";
}

export async function sendBugMail(
  bugId: number,
  actorEmail: string,
  changes: BugChange[],
  eventType: EventType,
  commentText?: string,
  oldBug?: BugForRecipients,
  extraRecipients: string[] = [],
  componentWatchers: ComponentWatcher[] = [],
): Promise<void> {
  const bug = await prisma.bug.findUnique({
    where: { id: bugId },
    include: {
      // Component CCs ride along for old/new-component recipient resolution on moves.
      component: { include: { ccs: true } },
      // The headers read the classification through the product relation.
      product: { include: { classification: { select: { name: true } } } },
      ccs: true,
      groups: { include: { group: true } },
      // Bug-level and attachment flags both hang off the bug; the header lists
      // bug-level ones only, and needs the flag type's name.
      flags: { include: { flagType: { select: { name: true } } } },
      version: true,
      targetMilestone: true,
      keywords: { include: { keyword: { select: { name: true } } } },
    },
  });
  if (!bug) return;

  const events = determineEvents(eventType, changes);
  // The first triggered event stands in for single-event uses (subject, flags,
  // digest routing); suppression consults the whole set.
  const event = events[0];
  const isFlagEvent =
    event === EVT.FLAG_REQUESTED || event === EVT.REQUESTED_FLAG;
  // A "changed by me" notification (EVT.CHANGED_BY_ME) mails the actor their own
  // change when they hold a role, so the actor is not excluded in that case.
  const excludeActor = event !== EVT.CHANGED_BY_ME;

  const actor = await prisma.user.findUnique({ where: { email: actorEmail } });
  const watchers = actor ? await getWatchers(actor.id) : [];
  // Component watchers (ComponentWatch rows) join like any other recipient;
  // flag-requests-only subscriptions filter to flag events inside resolveRecipients.
  const allComponentWatchers = [
    ...(await getComponentWatchers([bug.componentId])),
    ...componentWatchers,
  ];
  const actorKey = actorEmail.toLowerCase();
  // Component watchers only branch on flag events (100/101); every other
  // notification type is a plain bug change for them.
  const watcherEventType: RecipientOptions["eventType"] =
    event === EVT.FLAG_REQUESTED || event === EVT.REQUESTED_FLAG
      ? (event as 100 | 101)
      : "FIELD_CHANGE";
  const candidates = resolveRecipients(
    bug,
    actorEmail,
    watchers,
    oldBug,
    undefined,
    excludeActor,
    { eventType: watcherEventType, componentWatchers: allComponentWatchers },
  );
  const known = new Set(candidates.map((e) => e.toLowerCase()));
  for (const extra of extraRecipients) {
    if (extra.toLowerCase() !== actorKey && !known.has(extra.toLowerCase()))
      candidates.push(extra);
  }
  // MTA `globalwatchers`: copied on every bug mail (still subject to the filters below).
  const globalWatchers = (
    (await getSystemParameter("globalwatchers").catch(() => null)) ?? ""
  )
    .split(/[\s,]+/)
    .filter(Boolean);
  for (const watcher of globalWatchers) {
    const key = watcher.toLowerCase();
    if (key !== actorKey && !candidates.some((e) => e.toLowerCase() === key))
      candidates.push(watcher);
  }
  // A change set that is ENTIRELY private keeps the author's own copy (gate 3):
  // the author still receives the private change they made.
  const hasPrivateChanges = changes.some((c) => c.isPrivate === true);
  // A private comment (a private longdesc change, e.g. longdescs.isprivate 0→1)
  // hides its text from non-insiders; insiders still see it.
  const privateComment =
    hasPrivateChanges &&
    changes.some((c) => c.isPrivate === true && c.field.startsWith("longdescs."));
  if (changes.length > 0 && changes.every((c) => c.isPrivate === true))
    candidates.push(actorEmail);
  if (candidates.length === 0) return;

  const users = await prisma.user.findMany({
    where: { email: { in: candidates } },
  });
  const userByEmail = new Map(users.map((u) => [u.email.toLowerCase(), u]));

  const urlbase = (await getSystemParameter("urlbase").catch(() => null)) ?? "";
  const domain = siteDomain(urlbase);

  // The flag events (100/101) are global rows under REL_ANY, regardless of the
  // recipient's role (Bugzilla 5.2); everything else uses the recipient's role.
  const relFor = (email: string): RelCode =>
    event === EVT.FLAG_REQUESTED || event === EVT.REQUESTED_FLAG
      ? REL.ANY
      : relationshipFor(email, bug, globalWatchers);

  const recipients: string[] = [];
  // A bug restricted by a BugGroup is only mailed to verifiable recipients.
  // When no candidate resolves to a registered user there is nothing left to
  // verify, so a restricted bug sends no mail at all (fail closed).
  const groupRestricted = bug.groups.length > 0;
  if (groupRestricted && users.length === 0) return;
  for (const email of candidates) {
    const user = userByEmail.get(email.toLowerCase());
    // Unknown-recipient suppression: only a registered user receives bugmail.
    // Being named on the bug (reporter, CC, assignee, QA, default assignee) is
    // not authorization — an address with no User row is dropped.
    if (!user) continue;
    // A disabled account (disabledText set) receives no bugmail (Bugzilla behavior).
    if (user.disabledText) continue;
    const relationship = relFor(email);
    // Global watchers bypass the email_setting matrix (Bugzilla 5.2): they are
    // never opted out per cell. So do role-less recipients (actor watchers,
    // component watchers, cc-list extras) for non-flag events: 5.2 has no
    // role-less recipients, so only the REL_ANY flag rows (100/101) apply.
    if (
      relationship !== REL.GLOBAL_WATCHER &&
      !(relationship === REL.ANY && !isFlagEvent)
    ) {
      // Bugzilla 5.2: any enabled event in the change set mails the user.
      const disabled = await getPreferencesForUsers([user.id], events, relationship);
      if (disabled.has(user.id)) continue;
      // Inverse-sense negative event (wants_bug_mail): a change on an
      // UNCONFIRMED bug is additionally suppressed when the user's
      // unconfirmed (50) cell is off. Flag events (REL_ANY) are not gated.
      if (relationship !== REL.ANY && bug.status === "UNCONFIRMED") {
        const gated = await getPreferencesForUsers([user.id], [EVT.UNCONFIRMED], relationship);
        if (gated.has(user.id)) continue;
      }
    }
    // A recipient who cannot see the bug (per-bug group restriction) gets no mail.
    const viewer: Viewer = { id: user.id, email: user.email };
    if (!(await canViewBugRow(bug, viewer))) continue;
    recipients.push(email);
  }

  // Private change lines are only visible to insiders (checked lazily: no
  // insider lookups happen for ordinary, non-private changes). A lookup that
  // fails is treated as non-insider (fail closed): the line stays redacted.
  const insiderRecipients = hasPrivateChanges
    ? new Set(
        (
          await Promise.all(
            recipients.map(async (email) => {
              const user = userByEmail.get(email.toLowerCase());
              if (!user) return null;
              let insider = false;
              try {
                insider = await isInsider(user.id);
              } catch {
                insider = false;
              }
              return insider ? email.toLowerCase() : null;
            }),
          )
        ).filter((e): e is string => e !== null),
      )
    : new Set<string>();

  // Time lines are visible only to timetrackinggroup members (checked lazily).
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

  const instant = mostRecentCreatedAt(changes) ?? new Date();
  const dateHeader = rfcDate(instant);
  const isBugCreated = event === EVT.BUG_CREATED;
  const bugType = isBugCreated ? "new" : "changed";

  for (const to of recipients) {
    const user = userByEmail.get(to.toLowerCase())!;
    // Localized per recipient: User.locale, defaulting to 'en' for a missing user.
    const locale = user.locale ?? "en";
    const emailFormat = await getPrefValue(user.id, "email_format", "html");
    const timezone = await getPrefValue(user.id, "timezone", "UTC");
    const relationship = relFor(to);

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

    const commentVisible =
      commentText !== undefined &&
      !(privateComment && !insiderRecipients.has(to.toLowerCase()));

    // Per-user delivery: 'digest' recipients buffer (visibility already
    // filtered above); flag events (100/101) are always immediate.
    const delivery = await getPrefValue(user.id, "bugmail_delivery", "immediate");
    if (!isFlagEvent && delivery === "digest") {
      if (visibleChanges.length > 0 || commentVisible) {
        const entry: DigestEntry = {
          bugId,
          changes: visibleChanges,
          commentText: commentVisible ? commentText : undefined,
          privateComment: commentVisible && privateComment ? true : undefined,
          actorEmail,
          createdAt: instant,
        };
        // Durable queue (M5): a restart must not lose a queued digest. The JSON
        // round-trip normalizes Dates to ISO strings for the Json column.
        await prisma.pendingDigestEntry.create({
          data: {
            userId: user.id,
            entry: JSON.parse(JSON.stringify(entry)) as Prisma.InputJsonValue,
          },
        });
      }
      continue;
    }

    const sortedChanges = [...visibleChanges].sort(
      (a, b) =>
        Number(mailheadFields.has(b.field)) - Number(mailheadFields.has(a.field)),
    );
    const changeLines = sortedChanges.map(
      (c) =>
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
    const timestampLine = formatInstant(instant, timezone);
    const commentLine = commentVisible
      ? t("mail.bugmail.comment", { comment: commentText }, locale)
      : undefined;

    const subject = t(
      "mail.bugmail.subject",
      {
        bugId: String(bugId),
        summary: bug.summary,
        event: t(
          `mail.bugmail.event.${subjectEvent(eventType)}`,
          undefined,
          locale,
        ),
      },
      locale,
    );

    const textLines = [
      timestampLine,
      ...changeLines,
      ...(commentLine !== undefined ? ["", commentLine] : []),
    ];
    const text = textLines.join("\n");

    const htmlParts = [
      `<h1>${escapeHtml(subject)}</h1>`,
      `<p>${escapeHtml(bug.summary)}</p>`,
      `<p>${escapeHtml(timestampLine)}</p>`,
      ...changeLines.map((line) => `<p>${escapeHtml(line)}</p>`),
      ...(commentLine !== undefined
        ? [`<p>${escapeHtml(commentLine)}</p>`]
        : []),
    ];
    const html = `<html><body>${htmlParts.join("")}</body></html>`;

    const rootMessageId = `<bug-${bugId}-${user.id}@${domain}>`;
    const messageId = isBugCreated
      ? rootMessageId
      : `<bug-${bugId}-${user.id}-${randomUUID().slice(0, 8)}@${domain}>`;
    const headers: Record<string, string> = {
      "X-Bugzilla-Classification": relationString(bug.product.classification),
      "X-Bugzilla-Product": relationString(bug.product),
      "X-Bugzilla-Component": relationString(bug.component),
      "X-Bugzilla-Version": relationString(bug.version),
      "X-Bugzilla-Keywords": (bug.keywords ?? [])
        .map((k: any) => relationString(k.keyword))
        .join(", "),
      "X-Bugzilla-Severity": relationString(bug.severity),
      "X-Bugzilla-ID": String(bugId),
      "X-Bugzilla-Who": actorEmail,
      "X-Bugzilla-Status": relationString(bug.status),
      "X-Bugzilla-Resolution": relationString(bug.resolution),
      "X-Bugzilla-Priority": relationString(bug.priority),
      "X-Bugzilla-Assigned-To": relationString(bug.assigneeEmail),
      "X-Bugzilla-Target-Milestone": relationString(bug.targetMilestone),
      // Bug-level flags only (attachmentId null): a flag on an attachment —
      // e.g. a private one — would leak that attachment's existence.
      "X-Bugzilla-Flags": (bug.flags ?? [])
        .filter((f: any) => f.attachmentId === null)
        .map((f: any) => ` ${relationString(f.flagType)}${f.status}`)
        .join(""),
      "X-Bugzilla-URL": urlbase,
      "Auto-Submitted": "auto-generated",
      "X-Bugzilla-Reason": REASON_LABEL[relationship] ?? "Watch",
      "X-Bugzilla-Watch-Reason": "None",
      "X-Bugzilla-Type": bugType,
      "X-Bugzilla-Changed-Fields": sortedChanges.map((c) => c.field).join(" "),
      Date: dateHeader,
      "Message-ID": messageId,
    };
    if (bugType === "changed") {
      headers["In-Reply-To"] = rootMessageId;
      headers["References"] = rootMessageId;
    }

    const message: {
      to: string;
      subject: string;
      text: string;
      html?: string;
      headers: Record<string, string>;
    } = { to, subject, text, headers };
    if (emailFormat !== "text_only") message.html = html;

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
