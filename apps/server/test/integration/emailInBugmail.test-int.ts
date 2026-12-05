/**
 * M5 email-in bugmail: committed email-in writes send bugmail through the
 * existing preference/visibility/component-watch matrix.
 *
 * Contract for the builder:
 * - A committed creation sends the new-bug mail (X-Bugzilla-Type: new) with the
 *   message body as its comment text.
 * - A committed update sends one field-change mail carrying the recorded
 *   changes (the old-bug snapshot notifies the previous assignee on
 *   reassignment), one comment mail for the body, and one attachment mail per
 *   attachment (the attachment-creation comment is not a separate comment mail).
 * - The actor is excluded by sendBugMail's own rules: a plain event never
 *   mails the sender, including a sender holding a role with the
 *   CHANGED_BY_ME (51) cell enabled — 51 gates only changed-by-me
 *   notifications, and email-in sends the plain events.
 * - A Message-ID duplicate and a rolled-back message (400/403/409) send no mail.
 * - Recipients resolve like any other bugmail: only registered users, subject
 *   to the email_setting matrix (opt-outs suppress) and per-bug visibility.
 */
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { buildApp } from '../../src/app';
import { prisma } from '../../src/db';
import {
  createApiKeyFor,
  createGroupRow,
  createTaxonomy,
  createUser,
  insertBug,
  setControl,
} from '../helpers/fixtures';
import { clearSentMails, getSentMails } from '../../src/notifications/transport';
import { addComponentWatch } from '../../src/repositories/componentWatchRepository';
import { addWatch } from '../../src/repositories/watchUserRepository';
import { setPreference } from '../../src/repositories/emailPreferenceRepository';

const BINARY = Buffer.from([0, 255, 1, 2, 10, 13, 127, 128]);

type MailOptions = {
  from: string;
  subject: string;
  messageId: string;
  fields?: string[];
  body?: string;
  attachment?: { filename: string; contentType: string; content: Buffer };
};

/** Minimal deterministic RFC 2822/MIME fixture; binary parts use base64. */
function mail({
  from,
  subject,
  messageId,
  fields = [],
  body = '',
  attachment,
}: MailOptions): Buffer {
  const headers = [
    `From: ${from}`,
    `Subject: ${subject}`,
    `Message-ID: <${messageId}>`,
    'MIME-Version: 1.0',
  ];
  const text = [...fields, '', body].join('\r\n');
  if (!attachment) {
    return Buffer.from(
      `${headers.join('\r\n')}\r\nContent-Type: text/plain; charset=utf-8\r\n\r\n${text}`,
    );
  }
  const boundary = '----typezilla-email-in';
  return Buffer.from(
    [
      ...headers,
      `Content-Type: multipart/mixed; boundary="${boundary}"`,
      '',
      `--${boundary}`,
      'Content-Type: text/plain; charset=utf-8',
      '',
      text,
      `--${boundary}`,
      `Content-Type: ${attachment.contentType}; name="${attachment.filename}"`,
      'Content-Transfer-Encoding: base64',
      `Content-Disposition: attachment; filename="${attachment.filename}"`,
      '',
      attachment.content.toString('base64'),
      `--${boundary}--`,
      '',
    ].join('\r\n'),
  );
}

let app: ReturnType<typeof buildApp>;
beforeEach(() => {
  app = buildApp();
  clearSentMails();
});
afterEach(async () => {
  await app.close();
});

async function apiUser(email: string) {
  const user = await createUser({ email });
  const { key } = await createApiKeyFor(user);
  return { user, headers: { authorization: `ApiKey ${key}` } };
}

function postEmail(raw: Buffer, headers: Record<string, string> = {}) {
  return app.inject({
    method: 'POST',
    url: '/email_in',
    headers: { ...headers, 'content-type': 'message/rfc822' },
    payload: raw,
  });
}

const recipients = () => [...new Set(getSentMails().map((m) => String(m.to)))].sort();
const mailsTo = (email: string) => getSentMails().filter((m) => String(m.to) === email);
const headersOf = (m: { headers?: unknown }) => (m.headers ?? {}) as Record<string, string>;
const envelope = (code: number) => ({ error: true, code, message: expect.any(String) });

describe('email-in bugmail: creation', () => {
  it('mails the new bug (with the description) to registered assignee, CC, component and user watchers, excluding the actor', async () => {
    const tax = await createTaxonomy('mbe1');
    const assignee = await createUser({ email: 'mbe1-assignee@x.io' });
    await prisma.component.update({
      where: { id: tax.component.id },
      data: { defaultAssignee: assignee.email },
    });
    const cc = await createUser({ email: 'mbe1-cc@x.io' });
    const compWatcher = await createUser({ email: 'mbe1-compwatcher@x.io' });
    await addComponentWatch(compWatcher.id, tax.component.id, false);
    const userWatcher = await createUser({ email: 'mbe1-userwatcher@x.io' });
    const { user: actor, headers } = await apiUser('mbe1-actor@x.io');
    await addWatch(userWatcher.id, actor.id);
    const raw = mail({
      from: actor.email,
      subject: 'Email-in new bug',
      messageId: 'mbe1-create@example.com',
      fields: [
        `@product = ${tax.product.name}`,
        `@component = ${tax.component.name}`,
        `@version = ${tax.version.name}`,
        `@cc = ${cc.email}`,
      ],
      body: 'The description.',
    });

    const res = await postEmail(raw, headers);

    expect(res.statusCode).toBe(201);
    const bugId = res.json().id;
    expect(recipients()).toEqual([
      'mbe1-assignee@x.io',
      'mbe1-cc@x.io',
      'mbe1-compwatcher@x.io',
      'mbe1-userwatcher@x.io',
    ]);
    // One new-bug mail per recipient, carrying the description.
    const mailToAssignee = mailsTo('mbe1-assignee@x.io');
    expect(mailToAssignee).toHaveLength(1);
    expect(headersOf(mailToAssignee[0])['X-Bugzilla-Type']).toBe('new');
    expect(String(mailToAssignee[0].subject)).toBe(`[Bug ${bugId}] Email-in new bug (changed)`);
    expect(String(mailToAssignee[0].text)).toContain('The description.');
  });

  it('sends no further mail on a duplicate Message-ID replay', async () => {
    const tax = await createTaxonomy('mbe2');
    const assignee = await createUser({ email: 'mbe2-assignee@x.io' });
    await prisma.component.update({
      where: { id: tax.component.id },
      data: { defaultAssignee: assignee.email },
    });
    const { user: actor, headers } = await apiUser('mbe2-actor@x.io');
    const raw = mail({
      from: actor.email,
      subject: 'Deliver mail exactly once',
      messageId: 'mbe2-stable@example.com',
      fields: [
        `@product = ${tax.product.name}`,
        `@component = ${tax.component.name}`,
        `@version = ${tax.version.name}`,
      ],
      body: 'Only one copy.',
      attachment: {
        filename: 'once.bin',
        contentType: 'application/octet-stream',
        content: BINARY,
      },
    });

    const first = await postEmail(raw, headers);
    expect(first.statusCode).toBe(201);
    const afterFirst = getSentMails().length;
    expect(afterFirst).toBeGreaterThan(0);

    const retry = await postEmail(raw, headers);

    expect(retry.statusCode).toBe(200);
    expect(retry.json()).toMatchObject({ duplicate: true });
    expect(getSentMails().length).toBe(afterFirst);
  });

  it('sends no mail when creation validation fails and rolls back', async () => {
    const tax = await createTaxonomy('mbe3');
    const { user: actor, headers } = await apiUser('mbe3-actor@x.io');
    const raw = mail({
      from: actor.email,
      subject: 'Bad creation',
      messageId: 'mbe3-create@example.com',
      fields: [
        `@product = ${tax.product.name}`,
        '@component = No Such Component',
        `@version = ${tax.version.name}`,
      ],
      body: 'Rolled back.',
    });

    const res = await postEmail(raw, headers);

    expect(res.statusCode).toBe(400);
    expect(res.json()).toEqual(envelope(400));
    expect(getSentMails()).toEqual([]);
    expect(await prisma.bug.count()).toBe(0);
  });
});

describe('email-in bugmail: updates', () => {
  it('mails the field change (with the diff) to reporter, CC, watchers and the old and new assignee, excluding the actor', async () => {
    const tax = await createTaxonomy('mbe4');
    const reporter = await createUser({ email: 'mbe4-reporter@x.io' });
    const oldOwner = await createUser({ email: 'mbe4-old@x.io' });
    const newOwner = await createUser({ email: 'mbe4-new@x.io' });
    const cc = await createUser({ email: 'mbe4-cc@x.io' });
    const bug = await insertBug(tax, {
      reporterEmail: reporter.email,
      assigneeEmail: oldOwner.email,
    });
    await prisma.bugCc.create({ data: { bugId: bug.id, email: cc.email } });
    const { user: actor, headers } = await apiUser('mbe4-actor@x.io');
    const watcher = await createUser({ email: 'mbe4-watcher@x.io' });
    await addWatch(watcher.id, actor.id);
    const raw = mail({
      from: actor.email,
      subject: `[Bug ${bug.id}] reassign`,
      messageId: 'mbe4-update@example.com',
      fields: [`@assigned_to = ${newOwner.email}`],
    });

    const res = await postEmail(raw, headers);

    expect(res.statusCode).toBe(200);
    expect((await prisma.bug.findUniqueOrThrow({ where: { id: bug.id } })).assigneeEmail).toBe(
      newOwner.email,
    );
    expect(recipients()).toEqual([
      'mbe4-cc@x.io',
      'mbe4-new@x.io',
      'mbe4-old@x.io',
      'mbe4-reporter@x.io',
      'mbe4-watcher@x.io',
    ]);
    const mailToCc = mailsTo('mbe4-cc@x.io');
    expect(mailToCc).toHaveLength(1);
    expect(String(mailToCc[0].text)).toContain(
      `assigned_to: ${oldOwner.email} → ${newOwner.email}`,
    );
  });

  it('mails a comment-only message with a (comment) subject and the comment text', async () => {
    const tax = await createTaxonomy('mbe5');
    const reporter = await createUser({ email: 'mbe5-reporter@x.io' });
    const cc = await createUser({ email: 'mbe5-cc@x.io' });
    const bug = await insertBug(tax, { reporterEmail: reporter.email });
    await prisma.bugCc.create({ data: { bugId: bug.id, email: cc.email } });
    const { user: actor, headers } = await apiUser('mbe5-actor@x.io');
    const raw = mail({
      from: actor.email,
      subject: `[Bug ${bug.id}] ping`,
      messageId: 'mbe5-comment@example.com',
      body: 'ping by email',
    });

    const res = await postEmail(raw, headers);

    expect(res.statusCode).toBe(200);
    expect(recipients()).toEqual(['mbe5-cc@x.io', 'mbe5-reporter@x.io']);
    const mailToCc = mailsTo('mbe5-cc@x.io');
    expect(mailToCc).toHaveLength(1);
    expect(String(mailToCc[0].subject)).toBe(`[Bug ${bug.id}] s (comment)`);
    expect(String(mailToCc[0].text)).toContain('ping by email');
  });

  it('mails one comment mail and one attachment mail per attachment, without a separate mail for the creation comment', async () => {
    const tax = await createTaxonomy('mbe6');
    const reporter = await createUser({ email: 'mbe6-reporter@x.io' });
    const cc = await createUser({ email: 'mbe6-cc@x.io' });
    const bug = await insertBug(tax, { reporterEmail: reporter.email });
    await prisma.bugCc.create({ data: { bugId: bug.id, email: cc.email } });
    const { user: actor, headers } = await apiUser('mbe6-actor@x.io');
    const raw = mail({
      from: actor.email,
      subject: `[Bug ${bug.id}] attach`,
      messageId: 'mbe6-attach@example.com',
      body: 'Body comment.',
      attachment: {
        filename: 'file.bin',
        contentType: 'application/octet-stream',
        content: BINARY,
      },
    });

    const res = await postEmail(raw, headers);

    expect(res.statusCode).toBe(200);
    // Two recipients x (comment + attachment) — the "Created attachment"
    // comment rides in the attachment mail, never as its own comment mail.
    expect(getSentMails()).toHaveLength(4);
    expect(recipients()).toEqual(['mbe6-cc@x.io', 'mbe6-reporter@x.io']);
    const toCc = mailsTo('mbe6-cc@x.io');
    expect(toCc).toHaveLength(2);
    const commentMail = toCc.find((m) => String(m.subject).endsWith('(comment)'));
    expect(commentMail).toBeDefined();
    expect(String(commentMail!.text)).toContain('Body comment.');
    const attachmentMail = toCc.find(
      (m) => String(headersOf(m)['X-Bugzilla-Changed-Fields']) === 'attachment',
    );
    expect(attachmentMail).toBeDefined();
  });

  it('sends no mail when the update changes nothing', async () => {
    const tax = await createTaxonomy('mbe7');
    const reporter = await createUser({ email: 'mbe7-reporter@x.io' });
    const bug = await insertBug(tax, { reporterEmail: reporter.email });
    const { user: actor, headers } = await apiUser('mbe7-actor@x.io');
    const raw = mail({
      from: actor.email,
      subject: `[Bug ${bug.id}] no-op`,
      messageId: 'mbe7-noop@example.com',
      fields: ['@status = UNCONFIRMED'],
    });

    const res = await postEmail(raw, headers);

    expect(res.statusCode).toBe(200);
    expect(getSentMails()).toEqual([]);
  });

  it('sends no mail and changes nothing when the update is rolled back (403)', async () => {
    const tax = await createTaxonomy('mbe8');
    const editors = await createGroupRow('mbe8-editors');
    await setControl(tax.product.id, editors.id, { editBugs: true });
    const reporter = await createUser({ email: 'mbe8-reporter@x.io' });
    const bug = await insertBug(tax, { reporterEmail: reporter.email });
    const { user: actor, headers } = await apiUser('mbe8-actor@x.io');
    const raw = mail({
      from: actor.email,
      subject: `[Bug ${bug.id}] forbidden`,
      messageId: 'mbe8-forbidden@example.com',
      fields: ['@status = CONFIRMED'],
      body: 'Must not land, must not mail.',
    });

    const res = await postEmail(raw, headers);

    expect(res.statusCode).toBe(403);
    expect(res.json()).toEqual(envelope(403));
    expect(getSentMails()).toEqual([]);
    expect((await prisma.bug.findUniqueOrThrow({ where: { id: bug.id } })).status).toBe(
      'UNCONFIRMED',
    );
    expect(await prisma.bugComment.count()).toBe(0);
  });
});

describe('email-in bugmail: preferences and visibility', () => {
  it('does not mail a CC who opted out of FIELD_CHANGE, but still mails the assignee', async () => {
    const tax = await createTaxonomy('mbe9');
    const assignee = await createUser({ email: 'mbe9-assignee@x.io' });
    await prisma.component.update({
      where: { id: tax.component.id },
      data: { defaultAssignee: assignee.email },
    });
    const optout = await createUser({ email: 'mbe9-cc@x.io' });
    await setPreference(optout.id, 'FIELD_CHANGE', false);
    const cc = await createUser({ email: 'mbe9-cc2@x.io' });
    const bug = await insertBug(tax);
    await prisma.bugCc.createMany({
      data: [
        { bugId: bug.id, email: optout.email },
        { bugId: bug.id, email: cc.email },
      ],
    });
    const { user: actor, headers } = await apiUser('mbe9-actor@x.io');
    const raw = mail({
      from: actor.email,
      subject: `[Bug ${bug.id}] status`,
      messageId: 'mbe9-status@example.com',
      fields: ['@status = CONFIRMED'],
    });

    const res = await postEmail(raw, headers);

    expect(res.statusCode).toBe(200);
    expect(recipients()).toContain('mbe9-assignee@x.io');
    expect(recipients()).toContain('mbe9-cc2@x.io');
    expect(recipients()).not.toContain('mbe9-cc@x.io');
  });

  it('does not mail a CC who opted out of COMMENT on a comment-only update', async () => {
    const tax = await createTaxonomy('mbe10');
    const reporter = await createUser({ email: 'mbe10-reporter@x.io' });
    const bug = await insertBug(tax, { reporterEmail: reporter.email });
    const optout = await createUser({ email: 'mbe10-cc@x.io' });
    await setPreference(optout.id, 'COMMENT', false);
    await prisma.bugCc.create({ data: { bugId: bug.id, email: optout.email } });
    const { user: actor, headers } = await apiUser('mbe10-actor@x.io');
    const raw = mail({
      from: actor.email,
      subject: `[Bug ${bug.id}] ping`,
      messageId: 'mbe10-comment@example.com',
      body: 'ping',
    });

    const res = await postEmail(raw, headers);

    expect(res.statusCode).toBe(200);
    expect(recipients()).toEqual(['mbe10-reporter@x.io']);
  });

  it('does not mail the actor their own change even with the CHANGED_BY_ME (51) cell enabled for their role', async () => {
    const tax = await createTaxonomy('mbe11');
    const reporter = await createUser({ email: 'mbe11-reporter@x.io' });
    // The actor is the assignee and has opt-ed IN to changed-by-me for the
    // assignee relationship — plain email-in events still exclude them.
    const { user: actor, headers } = await apiUser('mbe11-actor@x.io');
    await setPreference(actor.id, '0:51' as 'FIELD_CHANGE', true);
    const bug = await insertBug(tax, {
      reporterEmail: reporter.email,
      assigneeEmail: actor.email,
    });
    const raw = mail({
      from: actor.email,
      subject: `[Bug ${bug.id}] self change`,
      messageId: 'mbe11-self@example.com',
      fields: ['@status = CONFIRMED'],
    });

    const res = await postEmail(raw, headers);

    expect(res.statusCode).toBe(200);
    expect(recipients()).toEqual(['mbe11-reporter@x.io']);
  });

  it('does not mail a recipient who can no longer see a group-restricted bug', async () => {
    const tax = await createTaxonomy('mbe12');
    const secret = await createGroupRow('mbe12-secret');
    const bug = await insertBug(tax);
    await prisma.bugGroup.create({ data: { bugId: bug.id, groupId: secret.id } });
    // The assignee is not a member, reporter, or CC: group-restricted bugs
    // are invisible to them, so they get no mail. (CCs stay visible by the
    // default cclist_accessible, like in Bugzilla.)
    const assignee = await createUser({ email: 'mbe12-assignee@x.io' });
    await prisma.component.update({
      where: { id: tax.component.id },
      data: { defaultAssignee: assignee.email },
    });
    const member = await createUser({ email: 'mbe12-member@x.io' });
    const outsider = await createUser({ email: 'mbe12-outsider@x.io' });
    await prisma.bugCc.createMany({
      data: [
        { bugId: bug.id, email: member.email },
        { bugId: bug.id, email: outsider.email },
      ],
    });
    const { user: actor, headers } = await apiUser('mbe12-actor@x.io');
    await prisma.groupMember.create({ data: { userId: actor.id, groupId: secret.id } });
    const raw = mail({
      from: actor.email,
      subject: `[Bug ${bug.id}] ping`,
      messageId: 'mbe12-comment@example.com',
      body: 'restricted ping',
    });

    const res = await postEmail(raw, headers);

    expect(res.statusCode).toBe(200);
    expect(recipients()).toEqual(['mbe12-member@x.io', 'mbe12-outsider@x.io']);
    expect(recipients()).not.toContain('mbe12-assignee@x.io');
  });
});
