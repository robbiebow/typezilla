import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { buildApp } from '../../src/app';
import { prisma } from '../../src/db';
import { clearSentMails, getSentMails } from '../../src/notifications/transport';
import { createTaxonomy, createUser, insertBug, loginAs, type Taxonomy } from '../helpers/fixtures';

/**
 * M1 gate tester D (red step): an email change is an identity migration, not
 * just a login rename.
 *
 * Contract for the builder (`confirmEmailChange` in
 * `src/repositories/authRepository.ts`, or a service it delegates to):
 *
 *   - Confirming the token moves the account to the new email AND atomically
 *     rewrites every email-keyed reference to the account, so history and
 *     visibility stay attached to the person:
 *       Bug.reporterEmail / assigneeEmail / qaContactEmail,
 *       BugCc.email, BugComment.authorEmail, BugActivity.actorEmail,
 *       Attachment.authorEmail.
 *     Either all of them move or none do (one transaction).
 *   - The old email is reserved after the change: neither self-registration
 *     (POST /auth/register) nor another account's email change
 *     (POST /auth/email/change) may claim it (409, envelope as usual).
 *
 * RED state: `confirmEmailChange` today only updates `User.email`, so the
 * reference rewrites and the reservation fail below. The failure IS the
 * specified missing behavior; no workaround is attempted here.
 */

const HEX64 = /^[0-9a-f]{64}$/;
const OLD = 'moving@x.io';
const NEW = 'arrived@x.io';

let app: ReturnType<typeof buildApp>;
let taxonomy: Taxonomy;

beforeEach(async () => {
  clearSentMails();
  app = buildApp();
  taxonomy = await createTaxonomy('ec');
});

afterEach(async () => {
  await app.close();
});

/** Every email-keyed row pointing at `email` for one bug, inserted directly. */
async function seedReferences(bugId: number, email: string) {
  await prisma.bugCc.create({ data: { bugId, email } });
  await prisma.bugComment.create({
    data: { bugId, authorEmail: email, text: 'from the reporter', isPrivate: false },
  });
  await prisma.bugActivity.create({
    data: { bugId, actorEmail: email, field: 'status', oldValue: null, newValue: 'NEW' },
  });
  await prisma.attachment.create({
    data: {
      bugId,
      authorEmail: email,
      filename: 'log.txt',
      description: 'attached by the reporter',
      mimeType: 'text/plain',
      size: 3,
      content: Buffer.from('abc'),
      isObsolete: false,
      isPrivate: false,
      isPatch: false,
    },
  });
}

interface ReferenceSnapshot {
  bug: { reporterEmail: string; assigneeEmail: string | null; qaContactEmail: string | null };
  cc: string[];
  comments: string[];
  activity: string[];
  attachments: string[];
}

/** The email-keyed references exactly as they stand now (no shared state between assertions). */
async function references(bugId: number): Promise<ReferenceSnapshot> {
  const [bug, cc, comments, activity, attachments] = await Promise.all([
    prisma.bug.findUniqueOrThrow({
      where: { id: bugId },
      select: { reporterEmail: true, assigneeEmail: true, qaContactEmail: true },
    }),
    prisma.bugCc.findMany({ where: { bugId }, select: { email: true } }),
    prisma.bugComment.findMany({ where: { bugId }, select: { authorEmail: true } }),
    prisma.bugActivity.findMany({ where: { bugId }, select: { actorEmail: true } }),
    prisma.attachment.findMany({ where: { bugId }, select: { authorEmail: true } }),
  ]);
  return {
    bug,
    cc: cc.map((c) => c.email),
    comments: comments.map((c) => c.authorEmail),
    activity: activity.map((a) => a.actorEmail),
    attachments: attachments.map((a) => a.authorEmail),
  };
}

/** All-moved expectation: every reference keyed to the account now uses `email`. */
function expectAllAt(snapshot: ReferenceSnapshot, email: string) {
  expect(snapshot.bug.reporterEmail).toBe(email);
  expect(snapshot.bug.assigneeEmail).toBe(email);
  expect(snapshot.bug.qaContactEmail).toBe(email);
  expect(snapshot.cc).toEqual([email]);
  expect(snapshot.comments).toEqual([email]);
  expect(snapshot.activity).toEqual([email]);
  expect(snapshot.attachments).toEqual([email]);
}

/** Requests and confirms an email change for `user` via the public routes. */
async function changeEmail(user: { email: string; password: string }, from: string, to: string) {
  const cookie = await loginAs(app, user);
  const request = await app.inject({
    method: 'POST',
    url: '/auth/email/change',
    headers: { cookie },
    payload: { password: user.password, newEmail: to },
  });
  expect(request.statusCode).toBe(202);
  const mail = getSentMails().find((m) => String(m.to) === to);
  const token = `${mail?.text ?? ''}${mail?.html ?? ''}`.match(HEX64)?.[0];
  if (!token) throw new Error(`no confirmation token mailed to ${to}`);
  return app.inject({ method: 'POST', url: '/auth/email/confirm', payload: { token } });
}

describe('POST /auth/email/confirm — identity migration', () => {
  it('moves every email-keyed reference of the account to the new email', async () => {
    const user = await createUser({ email: OLD });
    const bug = await insertBug(taxonomy, {
      reporterEmail: OLD,
      assigneeEmail: OLD,
      qaContactEmail: OLD,
    });
    await seedReferences(bug.id, OLD);

    const res = await changeEmail(user, OLD, NEW);
    expect(res.statusCode).toBe(200);

    expect((await prisma.user.findUniqueOrThrow({ where: { id: user.id } })).email).toBe(NEW);
    expectAllAt(await references(bug.id), NEW);
  });

  it('leaves no reference on the old email after the change', async () => {
    const user = await createUser({ email: OLD });
    const bug = await insertBug(taxonomy, {
      reporterEmail: OLD,
      assigneeEmail: OLD,
      qaContactEmail: OLD,
    });
    await seedReferences(bug.id, OLD);

    await changeEmail(user, OLD, NEW);

    const snapshot = await references(bug.id);
    expect(snapshot.bug.reporterEmail).not.toBe(OLD);
    expect(snapshot.bug.assigneeEmail).not.toBe(OLD);
    expect(snapshot.bug.qaContactEmail).not.toBe(OLD);
    expect(snapshot.cc).not.toContain(OLD);
    expect(snapshot.comments).not.toContain(OLD);
    expect(snapshot.activity).not.toContain(OLD);
    expect(snapshot.attachments).not.toContain(OLD);
  });

  it('keeps every reference on the old email while the change is only requested, not confirmed', async () => {
    const user = await createUser({ email: OLD });
    const bug = await insertBug(taxonomy, {
      reporterEmail: OLD,
      assigneeEmail: OLD,
      qaContactEmail: OLD,
    });
    await seedReferences(bug.id, OLD);

    const cookie = await loginAs(app, user);
    const res = await app.inject({
      method: 'POST',
      url: '/auth/email/change',
      headers: { cookie },
      payload: { password: user.password, newEmail: NEW },
    });
    expect(res.statusCode).toBe(202);
    expectAllAt(await references(bug.id), OLD);
  });
});

describe('POST /auth/email/confirm — old email reservation', () => {
  it('rejects self-registration with the retired email (409)', async () => {
    const user = await createUser({ email: OLD });
    await changeEmail(user, OLD, NEW);

    const res = await app.inject({
      method: 'POST',
      url: '/auth/register',
      payload: { email: OLD, password: 'reclaim-1a' },
    });
    expect(res.statusCode).toBe(409);
  });

  it('rejects another account changing onto the retired email (409)', async () => {
    const user = await createUser({ email: OLD });
    await changeEmail(user, OLD, NEW);
    const other = await createUser({ email: 'other@x.io' });

    const cookie = await loginAs(app, other);
    const res = await app.inject({
      method: 'POST',
      url: '/auth/email/change',
      headers: { cookie },
      payload: { password: other.password, newEmail: OLD },
    });
    expect(res.statusCode).toBe(409);
  });
});
