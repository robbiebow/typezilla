/**
 * M5 task 85: Bugzilla-compatible inbound email.
 *
 * Contract for the builder:
 * - POST /email_in accepts an RFC 2822 message as message/rfc822. API-key auth
 *   is required and the authenticated account must match the From address.
 * - Creation resolves @product/@component/@version by name. Updates are selected
 *   by [Bug <id>] in Subject (or @bug_id) and support @status, @assigned_to,
 *   @cc and @removecc. Text after the field header block is the comment.
 * - src/emailIn/cli.ts reads the same format from stdin and authenticates the
 *   existing account named by From, like Bugzilla's email_in.pl.
 * - MIME attachments retain their decoded bytes and metadata. Insiders may use
 *   @attachment_is_private 1; private attachment creation comments stay private.
 * - Message-ID processing is durable and idempotent: retries return the original
 *   bug id without repeating field changes, comments, or attachments.
 */
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { buildApp } from '../../src/app';
import { prisma } from '../../src/db';
import {
  addToGroup,
  createApiKeyFor,
  createComponent,
  createGroupRow,
  createTaxonomy,
  createUser,
  createVersion,
  insertBug,
  setControl,
} from '../helpers/fixtures';
import { setSystemParameter } from '../../src/repositories/systemParameterRepository';

const SERVER_DIR = fileURLToPath(new URL('../../', import.meta.url));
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

/**
 * Multipart fixture whose attachment part carries raw bytes (any CTE), so the
 * parser's byte-level handling can be exercised without base64 round-trips.
 */
function rawMail(opts: {
  from: string;
  subject: string;
  messageId: string;
  fields: string[];
  body: string;
  attachment: { filename: string; contentType: string; cte: string; content: Buffer };
}): Buffer {
  const boundary = '----typezilla-email-in';
  const text = [...opts.fields, '', opts.body].join('\r\n');
  const head = [
    `From: ${opts.from}`,
    `Subject: ${opts.subject}`,
    `Message-ID: <${opts.messageId}>`,
    'MIME-Version: 1.0',
    `Content-Type: multipart/mixed; boundary="${boundary}"`,
    '',
    `--${boundary}`,
    'Content-Type: text/plain; charset=utf-8',
    '',
    text,
    `--${boundary}`,
    `Content-Type: ${opts.attachment.contentType}`,
    `Content-Transfer-Encoding: ${opts.attachment.cte}`,
    `Content-Disposition: attachment; filename="${opts.attachment.filename}"`,
    '',
  ].join('\r\n');
  return Buffer.concat([
    Buffer.from(`${head}\r\n`, 'utf8'),
    opts.attachment.content,
    Buffer.from(`\r\n--${boundary}--\r\n`, 'utf8'),
  ]);
}

/** Minimal QP encoder: escapes non-printable/'='/'\t' bytes, soft-breaks mid-line. */
function qpEncode(buf: Buffer, wrap = 6): string {
  const out: string[] = [];
  buf.forEach((b, i) => {
    if (i > 0 && i % wrap === 0) out.push('=\r\n');
    if ((b === 0x20 || b === 0x09 || (b >= 0x21 && b <= 0x7e)) && b !== 0x3d)
      out.push(String.fromCharCode(b));
    else out.push(`=${b.toString(16).toUpperCase().padStart(2, '0')}`);
  });
  return out.join('');
}

let app: ReturnType<typeof buildApp>;
beforeEach(() => {
  app = buildApp();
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

function runEmailCli(raw: Buffer, args: string[] = []) {
  return spawnSync('corepack', ['pnpm', 'exec', 'tsx', 'src/emailIn/cli.ts', ...args], {
    cwd: SERVER_DIR,
    env: process.env,
    input: raw,
    encoding: 'utf8',
    timeout: 30_000,
    maxBuffer: 1024 * 1024,
  });
}

const envelope = (code: number) => ({ error: true, code, message: expect.any(String) });

describe('POST /email_in authentication', () => {
  it('returns 401 and creates nothing without API credentials', async () => {
    const taxonomy = await createTaxonomy('anon');
    const raw = mail({
      from: 'nobody@example.com',
      subject: 'Anonymous report',
      messageId: 'anon@example.com',
      fields: [
        `@product = ${taxonomy.product.name}`,
        `@component = ${taxonomy.component.name}`,
        `@version = ${taxonomy.version.name}`,
      ],
      body: 'Must not be stored.',
    });

    const res = await postEmail(raw);

    expect(res.statusCode).toBe(401);
    expect(res.json()).toEqual(envelope(401));
    expect(await prisma.bug.count()).toBe(0);
  });

  it('returns 403 and creates nothing when From does not match the authenticated account', async () => {
    const taxonomy = await createTaxonomy('spoof');
    const { headers } = await apiUser('actual@example.com');
    await createUser({ email: 'claimed@example.com' });
    const raw = mail({
      from: 'claimed@example.com',
      subject: 'Spoofed report',
      messageId: 'spoof@example.com',
      fields: [
        `@product = ${taxonomy.product.name}`,
        `@component = ${taxonomy.component.name}`,
        `@version = ${taxonomy.version.name}`,
      ],
    });

    const res = await postEmail(raw, headers);

    expect(res.statusCode).toBe(403);
    expect(res.json()).toEqual(envelope(403));
    expect(await prisma.bug.count()).toBe(0);
  });
});

describe('POST /email_in bug creation', () => {
  it('resolves product-scoped component and version names and stores the sender, summary and comment', async () => {
    const taxonomy = await createTaxonomy('wanted');
    const other = await createTaxonomy('other');
    // The same component/version names exist in another product: product scope matters.
    await createComponent(other.product.id, taxonomy.component.name);
    await createVersion(other.product.id, taxonomy.version.name);
    const assignee = await createUser({ email: 'owner@example.com' });
    const cc = await createUser({ email: 'copy@example.com' });
    const { user, headers } = await apiUser('sender@example.com');
    const raw = mail({
      from: user.email,
      subject: 'Email-created summary',
      messageId: 'create-fields@example.com',
      fields: [
        `@product = ${taxonomy.product.name}`,
        `@component = ${taxonomy.component.name}`,
        `@version = ${taxonomy.version.name}`,
        `@assigned_to = ${assignee.email}`,
        `@cc = ${cc.email}`,
      ],
      body: 'First line.\r\nSecond line.',
    });

    const res = await postEmail(raw, headers);

    expect(res.statusCode).toBe(201);
    expect(res.json()).toMatchObject({ id: expect.any(Number) });
    const bug = await prisma.bug.findUniqueOrThrow({ where: { id: res.json().id } });
    expect(bug).toMatchObject({
      productId: taxonomy.product.id,
      componentId: taxonomy.component.id,
      versionId: taxonomy.version.id,
      reporterEmail: user.email,
      assigneeEmail: assignee.email,
      summary: 'Email-created summary',
    });
    expect(await prisma.bugComment.findMany({ where: { bugId: bug.id } })).toMatchObject([
      { authorEmail: user.email, text: 'First line.\nSecond line.\n' },
    ]);
    expect(await prisma.bugCc.findMany({ where: { bugId: bug.id } })).toMatchObject([
      { email: cc.email },
    ]);
  });
});

describe('POST /email_in bug updates', () => {
  it('updates status, assignee and CCs and appends the body as one comment', async () => {
    const taxonomy = await createTaxonomy('update');
    const { user, headers } = await apiUser('editor@example.com');
    const admin = await createGroupRow('admin');
    await addToGroup(user.id, admin.id);
    const assignee = await createUser({ email: 'new-owner@example.com' });
    const oldCc = await createUser({ email: 'old-copy@example.com' });
    const newCc = await createUser({ email: 'new-copy@example.com' });
    const bug = await insertBug(taxonomy, { reporterEmail: user.email });
    await prisma.bugCc.create({ data: { bugId: bug.id, email: oldCc.email } });
    const raw = mail({
      from: user.email,
      subject: `[Bug ${bug.id}] ignored subject`,
      messageId: 'update-fields@example.com',
      fields: [
        '@status = CONFIRMED',
        `@assigned_to = ${assignee.email}`,
        `@cc = ${newCc.email}`,
        `@removecc = ${oldCc.email}`,
      ],
      body: 'Comment supplied by email.',
    });

    const res = await postEmail(raw, headers);

    expect(res.statusCode).toBe(200);
    expect(res.json()).toMatchObject({ id: bug.id });
    expect(await prisma.bug.findUniqueOrThrow({ where: { id: bug.id } })).toMatchObject({
      status: 'CONFIRMED',
      assigneeEmail: assignee.email,
      summary: 's',
    });
    expect(
      (await prisma.bugCc.findMany({ where: { bugId: bug.id } })).map((row) => row.email),
    ).toEqual([newCc.email]);
    expect(await prisma.bugComment.findMany({ where: { bugId: bug.id } })).toMatchObject([
      { authorEmail: user.email, text: 'Comment supplied by email.\n' },
    ]);
  });
});

describe('POST /email_in validation', () => {
  it.each([
    { name: 'an unknown field', id: 'unknown-field', field: '@not_a_bug_field = value' },
    {
      name: 'an invalid field value',
      id: 'invalid-value',
      field: '@component = No Such Component',
    },
  ])('returns 400 and writes nothing for $name', async ({ id, field }) => {
    const taxonomy = await createTaxonomy('invalid');
    const { user, headers } = await apiUser('invalid@example.com');
    const raw = mail({
      from: user.email,
      subject: 'Invalid email',
      messageId: `${id}@example.com`,
      fields: [
        `@product = ${taxonomy.product.name}`,
        field,
        `@version = ${taxonomy.version.name}`,
        ...(field.startsWith('@component') ? [] : [`@component = ${taxonomy.component.name}`]),
      ],
      body: 'This comment must be rolled back.',
      attachment: {
        filename: 'rollback.bin',
        contentType: 'application/octet-stream',
        content: BINARY,
      },
    });

    const res = await postEmail(raw, headers);

    expect(res.statusCode).toBe(400);
    expect(res.json()).toEqual(envelope(400));
    expect(await prisma.bug.count()).toBe(0);
    expect(await prisma.bugComment.count()).toBe(0);
    expect(await prisma.attachment.count()).toBe(0);
  });
});

describe('POST /email_in MIME attachments', () => {
  it('stores decoded binary bytes and marks the attachment and its creation comment private for an insider', async () => {
    const taxonomy = await createTaxonomy('private');
    const { user, headers } = await apiUser('insider@example.com');
    const insider = await createGroupRow('insider');
    await addToGroup(user.id, insider.id);
    const raw = mail({
      from: user.email,
      subject: 'Private binary attachment',
      messageId: 'private-attachment@example.com',
      fields: [
        `@product = ${taxonomy.product.name}`,
        `@component = ${taxonomy.component.name}`,
        `@version = ${taxonomy.version.name}`,
        '@attachment_is_private = 1',
      ],
      body: 'See the attachment.',
      attachment: {
        filename: 'payload.bin',
        contentType: 'application/octet-stream',
        content: BINARY,
      },
    });

    const res = await postEmail(raw, headers);

    expect(res.statusCode).toBe(201);
    const attachment = await prisma.attachment.findFirstOrThrow({
      where: { bugId: res.json().id },
    });
    expect(attachment).toMatchObject({
      authorEmail: user.email,
      filename: 'payload.bin',
      description: 'payload.bin',
      mimeType: 'application/octet-stream',
      size: BINARY.length,
      isPrivate: true,
    });
    expect(Buffer.from(attachment.content)).toEqual(BINARY);
    expect(await prisma.bugComment.findMany({ where: { attachId: attachment.id } })).toMatchObject([
      { isPrivate: true },
    ]);
  });

  it('returns 403 and rolls back the entire message when a non-insider requests a private attachment', async () => {
    const taxonomy = await createTaxonomy('not-insider');
    const { user, headers } = await apiUser('not-insider@example.com');
    const raw = mail({
      from: user.email,
      subject: 'Forbidden private attachment',
      messageId: 'forbidden-private@example.com',
      fields: [
        `@product = ${taxonomy.product.name}`,
        `@component = ${taxonomy.component.name}`,
        `@version = ${taxonomy.version.name}`,
        '@attachment_is_private = 1',
      ],
      body: 'No partial bug or comment may survive.',
      attachment: {
        filename: 'secret.bin',
        contentType: 'application/octet-stream',
        content: BINARY,
      },
    });

    const res = await postEmail(raw, headers);

    expect(res.statusCode).toBe(403);
    expect(res.json()).toEqual(envelope(403));
    expect(await prisma.bug.count()).toBe(0);
    expect(await prisma.bugComment.count()).toBe(0);
    expect(await prisma.attachment.count()).toBe(0);
  });
});

describe('email-in Message-ID idempotency', () => {
  it('returns the original bug on an HTTP retry without duplicating comments or attachments', async () => {
    const taxonomy = await createTaxonomy('retry');
    const { user, headers } = await apiUser('retry@example.com');
    const raw = mail({
      from: user.email,
      subject: 'Deliver exactly once',
      messageId: 'stable-message-id@example.com',
      fields: [
        `@product = ${taxonomy.product.name}`,
        `@component = ${taxonomy.component.name}`,
        `@version = ${taxonomy.version.name}`,
      ],
      body: 'Only one copy.',
      attachment: {
        filename: 'once.bin',
        contentType: 'application/octet-stream',
        content: BINARY,
      },
    });

    const first = await postEmail(raw, headers);
    const retry = await postEmail(raw, headers);

    expect(first.statusCode).toBe(201);
    expect(retry.statusCode).toBe(200);
    expect(retry.json()).toMatchObject({ id: first.json().id, duplicate: true });
    expect(await prisma.bug.count()).toBe(1);
    // One description plus one attachment-creation comment, never retry copies.
    expect(await prisma.bugComment.count()).toBe(2);
    expect(await prisma.attachment.count()).toBe(1);
  });
});

describe('POST /email_in creation permissions', () => {
  const creationFields = (t: {
    product: { name: string };
    component: { name: string };
    version: { name: string };
  }) => [
    `@product = ${t.product.name}`,
    `@component = ${t.component.name}`,
    `@version = ${t.version.name}`,
  ];

  it('returns 400 and creates nothing when the actor cannot see the product', async () => {
    const taxonomy = await createTaxonomy('invis');
    const { user, headers } = await apiUser('invis@example.com');
    const secret = await createGroupRow('invis-secret');
    await setControl(taxonomy.product.id, secret.id, {
      memberControl: 'Mandatory',
      otherControl: 'Mandatory',
    });
    const raw = mail({
      from: user.email,
      subject: 'Hidden product',
      messageId: 'invis-product@example.com',
      fields: creationFields(taxonomy),
    });

    const res = await postEmail(raw, headers);

    expect(res.statusCode).toBe(400);
    expect(res.json()).toEqual(envelope(400));
    expect(await prisma.bug.count()).toBe(0);
    // No existence leak: an unknown product fails identically.
    const unknown = await postEmail(
      mail({
        from: user.email,
        subject: 'No such product',
        messageId: 'no-product@example.com',
        fields: [
          `@product = No Such Product`,
          `@component = ${taxonomy.component.name}`,
          `@version = ${taxonomy.version.name}`,
        ],
      }),
      headers,
    );
    expect(unknown.statusCode).toBe(400);
    expect(unknown.json()).toEqual(envelope(400));
  });

  it('returns 403 and creates nothing when the actor lacks entry permission for the product', async () => {
    const taxonomy = await createTaxonomy('entry');
    const { user, headers } = await apiUser('entry@example.com');
    const entrants = await createGroupRow('entry-entrants');
    await setControl(taxonomy.product.id, entrants.id, { entry: true });
    const raw = mail({
      from: user.email,
      subject: 'No entry',
      messageId: 'entry-denied@example.com',
      fields: creationFields(taxonomy),
    });

    const res = await postEmail(raw, headers);

    expect(res.statusCode).toBe(403);
    expect(res.json()).toEqual(envelope(403));
    expect(await prisma.bug.count()).toBe(0);
    expect(await prisma.bugComment.count()).toBe(0);
  });
});

describe('POST /email_in update visibility', () => {
  it('returns 404 without writing when the actor cannot see the bug row', async () => {
    const taxonomy = await createTaxonomy('vhide');
    const { user, headers } = await apiUser('vhide@example.com');
    const bug = await insertBug(taxonomy);
    const secret = await createGroupRow('vhide-secret');
    await prisma.bugGroup.create({ data: { bugId: bug.id, groupId: secret.id } });
    const raw = mail({
      from: user.email,
      subject: `[Bug ${bug.id}] update`,
      messageId: 'vhide@example.com',
      body: 'Must not land.',
    });

    const res = await postEmail(raw, headers);

    expect(res.statusCode).toBe(404);
    expect(res.json()).toEqual(envelope(404));
    expect(await prisma.bugComment.count()).toBe(0);
    // No existence leak: an unknown id fails identically.
    const unknown = await postEmail(
      mail({
        from: user.email,
        subject: '[Bug 999999] update',
        messageId: 'vhide-unknown@example.com',
        body: 'x',
      }),
      headers,
    );
    expect(unknown.statusCode).toBe(404);
    expect(unknown.json()).toEqual(envelope(404));
  });

  it('returns 403 without writing when the actor can see the bug but cannot edit it', async () => {
    const taxonomy = await createTaxonomy('vedit');
    const { user, headers } = await apiUser('vedit@example.com');
    const bug = await insertBug(taxonomy);
    const editors = await createGroupRow('vedit-editors');
    await setControl(taxonomy.product.id, editors.id, { editBugs: true });
    const raw = mail({
      from: user.email,
      subject: `[Bug ${bug.id}] update`,
      messageId: 'vedit@example.com',
      fields: ['@status = CONFIRMED'],
      body: 'Must not land.',
    });

    const res = await postEmail(raw, headers);

    expect(res.statusCode).toBe(403);
    expect(res.json()).toEqual(envelope(403));
    expect(await prisma.bugComment.count()).toBe(0);
    expect((await prisma.bug.findUniqueOrThrow({ where: { id: bug.id } })).status).toBe(
      'UNCONFIRMED',
    );
  });
});

describe('email-in Message-ID dedup is actor-scoped', () => {
  it("treats a cross-user Message-ID as a new message without leaking the first user's bug", async () => {
    const taxonomy = await createTaxonomy('scope');
    const a = await apiUser('scope-a@example.com');
    const b = await apiUser('scope-b@example.com');
    const sharedId = 'shared-message-id@example.com';
    const fields = [
      `@product = ${taxonomy.product.name}`,
      `@component = ${taxonomy.component.name}`,
      `@version = ${taxonomy.version.name}`,
    ];
    const first = await postEmail(
      mail({ from: a.user.email, subject: 'A message', messageId: sharedId, fields, body: 'A.' }),
      a.headers,
    );
    expect(first.statusCode).toBe(201);

    const replay = await postEmail(
      mail({ from: b.user.email, subject: 'B message', messageId: sharedId, fields, body: 'B.' }),
      b.headers,
    );

    expect(replay.statusCode).toBe(201);
    expect(replay.json().id).not.toBe(first.json().id);
    expect(await prisma.bug.count()).toBe(2);
    expect(await prisma.bugComment.count()).toBe(2);
  });

  it('returns 404 when a cross-user replay targets a bug the replier cannot see', async () => {
    const taxonomy = await createTaxonomy('scope-hide');
    const a = await apiUser('scope-a2@example.com');
    const b = await apiUser('scope-b2@example.com');
    const gated = await createGroupRow('scope-hide-g');
    await setControl(taxonomy.product.id, gated.id, {
      memberControl: 'Mandatory',
      otherControl: 'Mandatory',
    });
    await addToGroup(a.user.id, gated.id);
    const created = await postEmail(
      mail({
        from: a.user.email,
        subject: 'A private product bug',
        messageId: 'scope-a-message@example.com',
        fields: [
          `@product = ${taxonomy.product.name}`,
          `@component = ${taxonomy.component.name}`,
          `@version = ${taxonomy.version.name}`,
        ],
        body: 'first.',
      }),
      a.headers,
    );
    expect(created.statusCode).toBe(201);

    // B reuses A's Message-ID to update A's bug: no dedup hit for B, and the
    // bug must not leak through as a duplicate.
    const replay = await postEmail(
      mail({
        from: b.user.email,
        subject: `[Bug ${created.json().id}] ping`,
        messageId: 'scope-a-message@example.com',
        body: 'ping',
      }),
      b.headers,
    );

    expect(replay.statusCode).toBe(404);
    expect(replay.json()).toEqual(envelope(404));
    expect(await prisma.bugComment.count()).toBe(1);
  });

  it('returns 404 on a duplicate once the actor can no longer see the bug', async () => {
    const taxonomy = await createTaxonomy('dedup-hide');
    const { user, headers } = await apiUser('dedup-hide@example.com');
    const raw = mail({
      from: user.email,
      subject: 'then hidden',
      messageId: 'dedup-hide@example.com',
      fields: [
        `@product = ${taxonomy.product.name}`,
        `@component = ${taxonomy.component.name}`,
        `@version = ${taxonomy.version.name}`,
      ],
      body: 'first.',
    });
    const created = await postEmail(raw, headers);
    expect(created.statusCode).toBe(201);
    const bugId = created.json().id;
    const secret = await createGroupRow('dedup-hide-g');
    await prisma.bugGroup.create({ data: { bugId, groupId: secret.id } });
    await prisma.bug.update({ where: { id: bugId }, data: { reporterAccessible: false } });

    const retry = await postEmail(raw, headers);

    expect(retry.statusCode).toBe(404);
    expect(retry.json()).toEqual(envelope(404));
    expect(await prisma.bugComment.count()).toBe(1);
  });
});

describe('email-in resolution handling', () => {
  it('refuses to update or comment on a resolved bug without reopening it', async () => {
    const taxonomy = await createTaxonomy('res1');
    const { user, headers } = await apiUser('res1@example.com');
    const bug = await insertBug(taxonomy, {
      status: 'RESOLVED',
      resolution: 'FIXED',
      reporterEmail: user.email,
    });
    const raw = mail({
      from: user.email,
      subject: `[Bug ${bug.id}] ping`,
      messageId: 'res1-comment@example.com',
      body: 'Too late.',
    });

    const res = await postEmail(raw, headers);

    expect(res.statusCode).toBe(409);
    expect(res.json()).toEqual(envelope(409));
    expect(await prisma.bugComment.count()).toBe(0);
  });

  it('reopens a resolved bug with @status = REOPENED and clears the resolution', async () => {
    const taxonomy = await createTaxonomy('res2');
    const { user, headers } = await apiUser('res2@example.com');
    const bug = await insertBug(taxonomy, {
      status: 'RESOLVED',
      resolution: 'FIXED',
      reporterEmail: user.email,
    });
    const raw = mail({
      from: user.email,
      subject: `[Bug ${bug.id}] reopen`,
      messageId: 'res2-reopen@example.com',
      fields: ['@status = REOPENED'],
      body: 'Reopening.',
    });

    const res = await postEmail(raw, headers);

    expect(res.statusCode).toBe(200);
    expect(await prisma.bug.findUniqueOrThrow({ where: { id: bug.id } })).toMatchObject({
      status: 'REOPENED',
      resolution: null,
    });
    expect(await prisma.bugComment.findMany({ where: { bugId: bug.id } })).toMatchObject([
      { authorEmail: user.email, text: 'Reopening.\n' },
    ]);
  });

  it('refuses to move an open bug to a resolved status because email cannot supply a resolution', async () => {
    const taxonomy = await createTaxonomy('res3');
    const { user, headers } = await apiUser('res3@example.com');
    const bug = await insertBug(taxonomy, { reporterEmail: user.email });
    const raw = mail({
      from: user.email,
      subject: `[Bug ${bug.id}] resolve`,
      messageId: 'res3-resolve@example.com',
      fields: ['@status = RESOLVED'],
      body: 'x',
    });

    const res = await postEmail(raw, headers);

    expect(res.statusCode).toBe(409);
    expect(res.json()).toEqual(envelope(409));
    expect((await prisma.bug.findUniqueOrThrow({ where: { id: bug.id } })).status).toBe(
      'UNCONFIRMED',
    );
    expect(await prisma.bugComment.count()).toBe(0);
  });
});

describe('email-in size limits', () => {
  it('rejects an attachment larger than maxattachmentsize and writes nothing', async () => {
    const taxonomy = await createTaxonomy('size1');
    const { user, headers } = await apiUser('size1@example.com');
    await setSystemParameter('maxattachmentsize', '1');
    const raw = mail({
      from: user.email,
      subject: 'too big',
      messageId: 'size-big@example.com',
      fields: [
        `@product = ${taxonomy.product.name}`,
        `@component = ${taxonomy.component.name}`,
        `@version = ${taxonomy.version.name}`,
      ],
      body: 'x',
      attachment: {
        filename: 'big.bin',
        contentType: 'application/octet-stream',
        content: Buffer.alloc(1025, 7),
      },
    });

    const res = await postEmail(raw, headers);

    expect(res.statusCode).toBe(400);
    expect(res.json()).toEqual(envelope(400));
    expect(await prisma.bug.count()).toBe(0);
    expect(await prisma.bugComment.count()).toBe(0);
    expect(await prisma.attachment.count()).toBe(0);
  });

  it('accepts an attachment of exactly maxattachmentsize', async () => {
    const taxonomy = await createTaxonomy('size2');
    const { user, headers } = await apiUser('size2@example.com');
    await setSystemParameter('maxattachmentsize', '1');
    const raw = mail({
      from: user.email,
      subject: 'exactly the limit',
      messageId: 'size-limit@example.com',
      fields: [
        `@product = ${taxonomy.product.name}`,
        `@component = ${taxonomy.component.name}`,
        `@version = ${taxonomy.version.name}`,
      ],
      body: 'x',
      attachment: {
        filename: 'limit.bin',
        contentType: 'application/octet-stream',
        content: Buffer.alloc(1024, 7),
      },
    });

    const res = await postEmail(raw, headers);

    expect(res.statusCode).toBe(201);
    const att = await prisma.attachment.findFirstOrThrow({ where: { bugId: res.json().id } });
    expect(att.size).toBe(1024);
  });

  it('rejects a message body larger than maxattachmentsize', async () => {
    const taxonomy = await createTaxonomy('size3');
    const { user, headers } = await apiUser('size3@example.com');
    await setSystemParameter('maxattachmentsize', '1');
    const raw = mail({
      from: user.email,
      subject: 'big body',
      messageId: 'size-body@example.com',
      fields: [
        `@product = ${taxonomy.product.name}`,
        `@component = ${taxonomy.component.name}`,
        `@version = ${taxonomy.version.name}`,
      ],
      body: 'A'.repeat(1025),
    });

    const res = await postEmail(raw, headers);

    expect(res.statusCode).toBe(400);
    expect(res.json()).toEqual(envelope(400));
    expect(await prisma.bug.count()).toBe(0);
    expect(await prisma.bugComment.count()).toBe(0);
  });
});

describe('email-in raw byte parsing', () => {
  const NON_UTF8 = Buffer.from([0x00, 0xff, 0xc3, 0xa9, 0x80, 0x9f, 0xe9, 0x10]);

  it.each(['7bit', '8bit', 'binary'])(
    'preserves %s attachment bytes exactly for non-ASCII content',
    async (cte) => {
      const taxonomy = await createTaxonomy(`b${cte}`);
      const { user, headers } = await apiUser(`b${cte}@example.com`);
      const raw = rawMail({
        from: user.email,
        subject: `bytes ${cte}`,
        messageId: `b${cte}@example.com`,
        fields: [
          `@product = ${taxonomy.product.name}`,
          `@component = ${taxonomy.component.name}`,
          `@version = ${taxonomy.version.name}`,
        ],
        body: 'see attachment',
        attachment: {
          filename: 'raw.bin',
          contentType: 'application/octet-stream',
          cte,
          content: NON_UTF8,
        },
      });

      const res = await postEmail(raw, headers);

      expect(res.statusCode, res.body).toBe(201);
      const att = await prisma.attachment.findFirstOrThrow({ where: { bugId: res.json().id } });
      expect(Buffer.from(att.content)).toEqual(NON_UTF8);
      const comments = await prisma.bugComment.findMany({ where: { bugId: res.json().id } });
      expect(comments.map((c) => c.text)).toContain('see attachment\n');
    },
  );

  it('decodes a quoted-printable attachment byte-exactly', async () => {
    const taxonomy = await createTaxonomy('qpatt');
    const { user, headers } = await apiUser('qpatt@example.com');
    const original = Buffer.from([0x00, 0x3d, 0xe9, 0x0d, 0x0a, 0xff, 0x21]);
    const raw = rawMail({
      from: user.email,
      subject: 'qp attachment',
      messageId: 'qpatt@example.com',
      fields: [
        `@product = ${taxonomy.product.name}`,
        `@component = ${taxonomy.component.name}`,
        `@version = ${taxonomy.version.name}`,
      ],
      body: 'x',
      attachment: {
        filename: 'qp.bin',
        contentType: 'application/octet-stream',
        cte: 'quoted-printable',
        content: Buffer.from(qpEncode(original), 'latin1'),
      },
    });

    const res = await postEmail(raw, headers);

    expect(res.statusCode, res.body).toBe(201);
    const att = await prisma.attachment.findFirstOrThrow({ where: { bugId: res.json().id } });
    expect(Buffer.from(att.content)).toEqual(original);
  });

  it('decodes a non-UTF-8 (iso-8859-1) text body without corruption', async () => {
    const taxonomy = await createTaxonomy('latin1');
    const { user, headers } = await apiUser('latin1@example.com');
    const text = [
      `@product = ${taxonomy.product.name}`,
      `@component = ${taxonomy.component.name}`,
      `@version = ${taxonomy.version.name}`,
      '',
      'caf\u00e9 report',
    ].join('\r\n');
    const raw = Buffer.from(
      [
        `From: ${user.email}`,
        'Subject: latin body',
        'Message-ID: <latin1@example.com>',
        'MIME-Version: 1.0',
        'Content-Type: text/plain; charset=iso-8859-1',
        '',
        text,
      ].join('\r\n'),
      'latin1',
    );

    const res = await postEmail(raw, headers);

    expect(res.statusCode).toBe(201);
    expect(await prisma.bugComment.findMany({ where: { bugId: res.json().id } })).toMatchObject([
      { text: 'caf\u00e9 report\n' },
    ]);
  });

  it('unfolds folded headers', async () => {
    const taxonomy = await createTaxonomy('fold');
    const { user, headers } = await apiUser('fold@example.com');
    const text = [
      `@product = ${taxonomy.product.name}`,
      `@component = ${taxonomy.component.name}`,
      `@version = ${taxonomy.version.name}`,
      '',
      'body',
    ].join('\r\n');
    const raw = Buffer.from(
      [
        `From: ${user.email}`,
        'Subject: First',
        ' line',
        'Message-ID: <fold@example.com>',
        'MIME-Version: 1.0',
        'Content-Type: text/plain; charset=utf-8',
        '',
        text,
      ].join('\r\n'),
      'utf8',
    );

    const res = await postEmail(raw, headers);

    expect(res.statusCode).toBe(201);
    const bug = await prisma.bug.findUniqueOrThrow({ where: { id: res.json().id } });
    expect(bug.summary).toBe('First line');
  });

  it('decodes quoted-printable message text', async () => {
    const taxonomy = await createTaxonomy('qptext');
    const { user, headers } = await apiUser('qptext@example.com');
    const boundary = '----typezilla-email-in';
    const text = [
      `@product = ${taxonomy.product.name}`,
      `@component = ${taxonomy.component.name}`,
      `@version = ${taxonomy.version.name}`,
      '',
      'caf=E9 qp text',
    ].join('\r\n');
    const raw = Buffer.from(
      [
        `From: ${user.email}`,
        'Subject: qp text',
        'Message-ID: <qptext@example.com>',
        'MIME-Version: 1.0',
        `Content-Type: multipart/mixed; boundary="${boundary}"`,
        '',
        `--${boundary}`,
        'Content-Type: text/plain; charset=iso-8859-1',
        'Content-Transfer-Encoding: quoted-printable',
        '',
        text,
        `--${boundary}--`,
        '',
      ].join('\r\n'),
      'utf8',
    );

    const res = await postEmail(raw, headers);

    expect(res.statusCode).toBe(201);
    expect(await prisma.bugComment.findMany({ where: { bugId: res.json().id } })).toMatchObject([
      { text: 'caf\u00e9 qp text\n' },
    ]);
  });

  it('extracts the comment and attachment from a nested multipart', async () => {
    const taxonomy = await createTaxonomy('nested');
    const { user, headers } = await apiUser('nested@example.com');
    const outer = '----outer-b';
    const inner = '----inner-b';
    const text = [
      `@product = ${taxonomy.product.name}`,
      `@component = ${taxonomy.component.name}`,
      `@version = ${taxonomy.version.name}`,
      '',
      'nested comment.',
    ].join('\r\n');
    const raw = Buffer.from(
      [
        `From: ${user.email}`,
        'Subject: nested multipart',
        'Message-ID: <nested@example.com>',
        'MIME-Version: 1.0',
        `Content-Type: multipart/mixed; boundary="${outer}"`,
        '',
        `--${outer}`,
        `Content-Type: multipart/alternative; boundary="${inner}"`,
        '',
        `--${inner}`,
        'Content-Type: text/plain; charset=utf-8',
        '',
        text,
        `--${inner}--`,
        '',
        `--${outer}`,
        'Content-Type: application/octet-stream; name="nested.bin"',
        'Content-Transfer-Encoding: base64',
        'Content-Disposition: attachment; filename="nested.bin"',
        '',
        BINARY.toString('base64'),
        `--${outer}--`,
        '',
      ].join('\r\n'),
      'utf8',
    );

    const res = await postEmail(raw, headers);

    expect(res.statusCode, res.body).toBe(201);
    const comments = await prisma.bugComment.findMany({ where: { bugId: res.json().id } });
    expect(comments.map((c) => c.text)).toContain('nested comment.\n');
    const att = await prisma.attachment.findFirstOrThrow({ where: { bugId: res.json().id } });
    expect(Buffer.from(att.content)).toEqual(BINARY);
    expect(att.filename).toBe('nested.bin');
  });
});

describe('email_in CLI', () => {
  it('creates and updates bugs from stdin, including exact attachment bytes', async () => {
    const taxonomy = await createTaxonomy('cli');
    const sender = await createUser({ email: 'cli-sender@example.com' });
    const createdMessage = mail({
      from: sender.email,
      subject: 'Created by the CLI',
      messageId: 'cli-create@example.com',
      fields: [
        `@product = ${taxonomy.product.name}`,
        `@component = ${taxonomy.component.name}`,
        `@version = ${taxonomy.version.name}`,
      ],
      body: 'CLI description.',
      attachment: { filename: 'cli.bin', contentType: 'application/octet-stream', content: BINARY },
    });

    const created = runEmailCli(createdMessage);

    expect(created.status, created.stderr).toBe(0);
    const bug = await prisma.bug.findFirstOrThrow({ where: { summary: 'Created by the CLI' } });
    expect(bug.reporterEmail).toBe(sender.email);
    const attachment = await prisma.attachment.findFirstOrThrow({ where: { bugId: bug.id } });
    expect(Buffer.from(attachment.content)).toEqual(BINARY);

    const updatedMessage = mail({
      from: sender.email,
      subject: `[Bug ${bug.id}] reply`,
      messageId: 'cli-update@example.com',
      fields: ['@assigned_to = cli-sender@example.com'],
      body: 'CLI follow-up.',
    });
    const updated = runEmailCli(updatedMessage);

    expect(updated.status, updated.stderr).toBe(0);
    expect((await prisma.bug.findUniqueOrThrow({ where: { id: bug.id } })).assigneeEmail).toBe(
      sender.email,
    );
    expect(
      await prisma.bugComment.findMany({ where: { bugId: bug.id, text: 'CLI follow-up.\n' } }),
    ).toHaveLength(1);
  });

  it('shares Message-ID deduplication with the HTTP endpoint across channels', async () => {
    const taxonomy = await createTaxonomy('cross-channel');
    const { user, headers } = await apiUser('cross-channel@example.com');
    const raw = mail({
      from: user.email,
      subject: 'One message through two transports',
      messageId: 'cross-channel@example.com',
      fields: [
        `@product = ${taxonomy.product.name}`,
        `@component = ${taxonomy.component.name}`,
        `@version = ${taxonomy.version.name}`,
      ],
      body: 'Do not repeat this.',
    });
    const first = await postEmail(raw, headers);
    expect(first.statusCode).toBe(201);

    const retried = runEmailCli(raw);

    expect(retried.status, retried.stderr).toBe(0);
    expect(await prisma.bug.count()).toBe(1);
    expect(await prisma.bugComment.count()).toBe(1);
  });
});
