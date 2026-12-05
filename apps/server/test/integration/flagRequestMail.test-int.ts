/**
 * M4 task 69 — flag request mail.
 *
 * Setting a flag to `?` notifies the requestee (Bugzilla's flag request mail); resolving
 * a requested flag to `+`/`-` notifies the original requester even when someone else
 * grants it. Both ride the existing FLAG bugmail, so per-user FLAG preferences and bug
 * visibility still apply (an opted-out or unauthorized recipient gets nothing).
 */
import { beforeEach, describe, expect, it } from 'vitest';
import { prisma } from '../../src/db';
import { clearSentMails, getSentMails } from '../../src/notifications/transport';
import { setPreference } from '../../src/repositories/emailPreferenceRepository';
import { setFlag } from '../../src/repositories/flagRepository';
import { createTaxonomy, createUser, insertBug } from '../helpers/fixtures';

const mailsTo = (email: string) =>
  getSentMails().filter((m) => String(m.to).toLowerCase() === email.toLowerCase());

async function makeType(name = 'review') {
  return prisma.flagType.create({
    data: { name, isRequestable: true, isRequesteeEnabled: true },
  });
}

beforeEach(() => {
  clearSentMails();
});

describe('flag request mail', () => {
  it("mails the requestee when a request ('?') is created", async () => {
    const t = await createTaxonomy('frq');
    const bug = await insertBug(t, { summary: 'needs review' });
    const type = await makeType();
    await createUser({ email: 'requestee@x.io' }); // unknown-recipient suppression: registered only

    await setFlag(bug.id, null, type.id, '?', 'asker@x.io', 'requestee@x.io');

    const mails = mailsTo('requestee@x.io');
    expect(mails).toHaveLength(1);
    expect(mails[0].subject).toContain('needs review');
    expect(mails[0].text).toContain('flag:review');
    expect(mails[0].text).toContain('?');
  });

  it('mails the original requester when someone else grants the request', async () => {
    const t = await createTaxonomy('frq2');
    const bug = await insertBug(t);
    const type = await makeType();
    await createUser({ email: 'asker@x.io' }); // unknown-recipient suppression: registered only
    const pending = await setFlag(bug.id, null, type.id, '?', 'asker@x.io', 'requestee@x.io');
    clearSentMails();

    await setFlag(bug.id, null, type.id, '+', 'grantor@x.io');

    const mails = mailsTo('asker@x.io');
    expect(mails).toHaveLength(1);
    expect(mails[0].text).toContain('flag:review');
    expect(await prisma.flag.findUnique({ where: { id: pending.id } })).toMatchObject({
      status: '+',
    });
  });

  it('does not re-mail the requestee when the request is granted', async () => {
    const t = await createTaxonomy('frq3');
    const bug = await insertBug(t);
    const type = await makeType();
    await setFlag(bug.id, null, type.id, '?', 'asker@x.io', 'requestee@x.io');
    clearSentMails();

    await setFlag(bug.id, null, type.id, '+', 'grantor@x.io');

    expect(mailsTo('requestee@x.io')).toEqual([]);
  });

  it('honours the recipient’s FLAG email preference', async () => {
    const requestee = await createUser({ email: 'no-flag-mail@x.io' });
    await setPreference(requestee.id, 'FLAG', false);
    const t = await createTaxonomy('frq4');
    const bug = await insertBug(t);
    const type = await makeType();

    await setFlag(bug.id, null, type.id, '?', 'asker@x.io', requestee.email);

    expect(mailsTo(requestee.email)).toEqual([]);
  });
});
