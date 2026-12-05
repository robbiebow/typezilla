/**
 * M5 gate: production bugmail header shapes.
 *
 * The unit mocks previously pinned the wrong shape (a string `classification`
 * on the bug, a string `keywords` field, and flat `flags`). Against the real
 * schema the headers derive from relations:
 * - `X-Bugzilla-Classification` is `product.classification.name`,
 * - `X-Bugzilla-Keywords` joins `keyword.name`,
 * - `X-Bugzilla-Flags` uses `flagType.name` plus status and lists bug-level
 *   flags only — a flag set on an attachment (here a private one) must not
 *   leak to recipients who cannot see the attachment.
 */
import { beforeEach, describe, expect, it } from 'vitest';
import { prisma } from '../../src/db';
import { clearSentMails, getSentMails } from '../../src/notifications/transport';
import { sendBugMail } from '../../src/notifications/bugmail';
import { createTaxonomy, createUser, insertBug } from '../helpers/fixtures';

const REPORTER = 'header-rep@x.io';
const ACTOR = 'header-actor@x.io';

const sentTo = (email: string) =>
  getSentMails().find((m) => String(m.to).toLowerCase() === email.toLowerCase()) as any;
const header = (message: any, name: string) =>
  Object.entries(message?.headers ?? {}).find(
    ([key]) => key.toLowerCase() === name.toLowerCase(),
  )?.[1];

beforeEach(() => {
  clearSentMails();
});

describe('production bugmail header shapes', () => {
  it('derives classification, keywords and flags from the real relations', async () => {
    const t = await createTaxonomy('hdr');
    // createProduct names the classification `C-<product name>`.
    expect(t.product.name).toBe('Phdr');
    const bug = await insertBug(t, { reporterEmail: REPORTER, summary: 'header bug' });
    await createUser({ email: REPORTER });
    await createUser({ email: ACTOR });

    // A keyword through the BugKeyword join.
    const keyword = await prisma.keyword.create({ data: { name: 'regression' } });
    await prisma.bugKeyword.create({ data: { bugId: bug.id, keywordId: keyword.id } });

    // A bug-level flag.
    const approved = await prisma.flagType.create({ data: { name: 'approved' } });
    await prisma.flag.create({
      data: { flagTypeId: approved.id, bugId: bug.id, status: '+', setterEmail: ACTOR },
    });

    // A flag on a private attachment: its very existence is sensitive, so it
    // must not appear in bugmail for a recipient who cannot see the attachment.
    const secret = Buffer.from('TOP-SECRET');
    const attachment = await prisma.attachment.create({
      data: {
        bugId: bug.id,
        authorEmail: ACTOR,
        filename: 'secret.txt',
        mimeType: 'text/plain',
        size: secret.length,
        content: secret,
        isPrivate: true,
      },
    });
    const review = await prisma.flagType.create({ data: { name: 'review' } });
    await prisma.flag.create({
      data: {
        flagTypeId: review.id,
        bugId: bug.id,
        attachmentId: attachment.id,
        status: '?',
        setterEmail: ACTOR,
      },
    });

    await sendBugMail(
      bug.id,
      ACTOR,
      [{ field: 'priority', oldValue: 'P3', newValue: 'P2' }],
      'FIELD_CHANGE',
    );

    const message = sentTo(REPORTER);
    expect(message).toBeDefined();
    expect(header(message, 'X-Bugzilla-Product')).toBe('Phdr');
    expect(header(message, 'X-Bugzilla-Classification')).toBe('C-Phdr');
    expect(header(message, 'X-Bugzilla-Keywords')).toBe('regression');
    // Only the bug-level flag: flagType name plus status, no attachment flag.
    expect(header(message, 'X-Bugzilla-Flags')).toBe(' approved+');
    expect(header(message, 'X-Bugzilla-Flags')).not.toContain('review');
  });
});
