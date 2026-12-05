/**
 * Contract for the builder (M5 tasks 3-5, 7):
 * `src/repositories/attachmentRepository.ts` exports:
 * - `createAttachment(bugId, authorEmail, file: { filename, mimeType, content: Buffer })`
 *   -> `number` (the new attachment id). Input is validated with `createAttachmentSchema`
 *   (Zod error on failure, before any lookup). Missing bug -> `NotFoundError`.
 *   `size` is stored as `content.length`.
 * - `getAttachment(id)` -> full row including `content` (Buffer). Missing -> `NotFoundError`.
 * - `listAttachments(bugId)` -> metadata rows ordered by id ascending, with NO `content` key.
 *   Other bugs' attachments are excluded; no attachments -> `[]`.
 * - `markObsolete(id, userId)` -> updated row with `isObsolete=true`. Allowed when the user's
 *   email equals the attachment's `authorEmail`, or the user is an editbugs member
 *   (`isEditbugsMember`). Otherwise (or when the user does not exist) `ForbiddenError` and the
 *   row is unchanged. Missing attachment -> `NotFoundError`.
 */
import { describe, expect, it } from 'vitest';
import { prisma } from '../../src/db';
import { clearSentMails, getSentMails } from '../../src/notifications/transport';
import { addCc } from '../../src/repositories/bugCcRepository';
import { ForbiddenError, NotFoundError } from '../../src/errors';
import {
  createAttachment,
  getAttachment,
  listAttachments,
  markObsolete,
} from '../../src/repositories/attachmentRepository';
import {
  addToGroup,
  createGroupRow,
  createTaxonomy,
  createUser,
  insertBug,
} from '../helpers/fixtures';

const makeBug = (suffix = '1') => createTaxonomy(suffix).then(insertBug);
const file = (content = Buffer.from('hello')) => ({
  filename: 'a.txt',
  mimeType: 'text/plain',
  content,
});

describe('createAttachment (task 3)', () => {
  it('returns an id and stores size equal to content.length', async () => {
    const bug = await makeBug();
    const content = Buffer.from([1, 2, 3, 4, 5, 6, 7]);

    const id = await createAttachment(bug.id, 'a@x.io', file(content));

    expect(typeof id).toBe('number');
    const row = await prisma.attachment.findUniqueOrThrow({ where: { id } });
    expect(row.size).toBe(7);
    expect(row).toMatchObject({
      bugId: bug.id,
      authorEmail: 'a@x.io',
      filename: 'a.txt',
      mimeType: 'text/plain',
    });
  });

  it('throws NotFoundError for a missing bug and creates nothing', async () => {
    await expect(createAttachment(999999, 'a@x.io', file())).rejects.toBeInstanceOf(NotFoundError);
    expect(await prisma.attachment.count()).toBe(0);
  });

  it('throws a Zod error for an empty filename', async () => {
    const bug = await makeBug();

    await expect(
      createAttachment(bug.id, 'a@x.io', { ...file(), filename: '' }),
    ).rejects.toMatchObject({ name: 'ZodError' });
    expect(await prisma.attachment.count()).toBe(0);
  });
});

describe('getAttachment (task 4)', () => {
  it('returns the full row with content equal to the original Buffer', async () => {
    const bug = await makeBug();
    const content = Buffer.from([0, 255, 1, 254, 0]);
    const id = await createAttachment(bug.id, 'a@x.io', file(content));

    const row = await getAttachment(id);

    expect(row).toMatchObject({ id, bugId: bug.id, filename: 'a.txt', size: 5, isObsolete: false });
    expect(Buffer.isBuffer(row.content)).toBe(true);
    expect(Buffer.compare(row.content, content)).toBe(0);
  });

  it('throws NotFoundError for a missing id', async () => {
    await expect(getAttachment(999999)).rejects.toBeInstanceOf(NotFoundError);
  });
});

describe('listAttachments (task 5)', () => {
  it('returns every attachment for the bug ordered by id', async () => {
    const bug = await makeBug();
    const a = await createAttachment(bug.id, 'a@x.io', file());
    const b = await createAttachment(bug.id, 'a@x.io', file());
    const c = await createAttachment(bug.id, 'a@x.io', file());

    const rows = await listAttachments(bug.id);

    expect(rows.map((r: { id: number }) => r.id)).toEqual([a, b, c]);
  });

  it('omits the content key from every row but keeps metadata', async () => {
    const bug = await makeBug();
    await createAttachment(bug.id, 'a@x.io', file());

    const rows = await listAttachments(bug.id);

    expect(rows).toHaveLength(1);
    for (const row of rows) expect('content' in row).toBe(false);
    expect(rows[0]).toMatchObject({
      filename: 'a.txt',
      mimeType: 'text/plain',
      size: 5,
      isObsolete: false,
      authorEmail: 'a@x.io',
    });
  });

  it("excludes other bugs' attachments", async () => {
    const bug = await makeBug('1');
    const other = await makeBug('2');
    const mine = await createAttachment(bug.id, 'a@x.io', file());
    await createAttachment(other.id, 'a@x.io', file());

    const rows = await listAttachments(bug.id);

    expect(rows.map((r: { id: number }) => r.id)).toEqual([mine]);
  });

  it('returns [] for a bug without attachments', async () => {
    const bug = await makeBug();

    expect(await listAttachments(bug.id)).toEqual([]);
  });
});

describe('markObsolete (task 7)', () => {
  async function setup() {
    const bug = await makeBug();
    const author = await createUser({ email: 'author@x.io' });
    const id = await createAttachment(bug.id, author.email, file());
    return { id, author };
  }

  it('lets the author mark the attachment obsolete', async () => {
    const { id, author } = await setup();

    await markObsolete(id, author.id);

    expect((await prisma.attachment.findUniqueOrThrow({ where: { id } })).isObsolete).toBe(true);
  });

  it('lets an editbugs member who is not the author mark it obsolete', async () => {
    const { id } = await setup();
    const admin = await createUser();
    const g = await createGroupRow('editbugs');
    await addToGroup(admin.id, g.id);

    await markObsolete(id, admin.id);

    expect((await prisma.attachment.findUniqueOrThrow({ where: { id } })).isObsolete).toBe(true);
  });

  it('throws ForbiddenError for another user and leaves the row unchanged', async () => {
    const { id } = await setup();
    const other = await createUser();
    await createGroupRow('editbugs');

    await expect(markObsolete(id, other.id)).rejects.toBeInstanceOf(ForbiddenError);
    expect((await prisma.attachment.findUniqueOrThrow({ where: { id } })).isObsolete).toBe(false);
  });

  it('throws NotFoundError for a missing attachment', async () => {
    const user = await createUser();

    await expect(markObsolete(999999, user.id)).rejects.toBeInstanceOf(NotFoundError);
  });

  it('throws ForbiddenError for a missing user and leaves the row unchanged', async () => {
    const { id } = await setup();

    await expect(markObsolete(id, 999999)).rejects.toBeInstanceOf(ForbiddenError);
    expect((await prisma.attachment.findUniqueOrThrow({ where: { id } })).isObsolete).toBe(false);
  });
});

describe('createAttachment notification (M10b)', () => {
  it('mails CCs with the bug summary and changed subject', async () => {
    const tax = await createTaxonomy('1');
    const bug = await insertBug(tax, { summary: 'Attach me' });
    await addCc(bug.id, 'cc@x.io');
    await createUser({ email: 'cc@x.io' }); // unknown-recipient suppression: registered only
    clearSentMails();

    await createAttachment(bug.id, 'a@x.io', file());

    const mail = getSentMails().find((m) => String(m.to) === 'cc@x.io');
    expect(mail?.subject).toContain('Attach me');
    expect(mail?.subject).toContain('changed');
    expect(mail?.text).toContain('a.txt');
  });
});
