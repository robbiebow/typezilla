import { beforeEach, describe, expect, it } from 'vitest';
import { prisma } from '../../src/db';
import { clearSentMails, getSentMails } from '../../src/notifications/transport';
import { updateBug } from '../../src/repositories/bugRepository';
import { addCc } from '../../src/repositories/bugCcRepository';
import { addComment } from '../../src/repositories/commentRepository';
import { setPreference } from '../../src/repositories/emailPreferenceRepository';
import { addWatch } from '../../src/repositories/watchUserRepository';
import { createTaxonomy, createUser, createGroupRow, addToGroup } from '../helpers/fixtures';

const ACTOR = 'actor@x.io';

/** Reporter, assignee (component default), CC, actor watcher, and a CC user with FIELD_CHANGE and COMMENT off. */
async function seed() {
  const tax = await createTaxonomy('1');
  await prisma.component.update({
    where: { id: tax.component.id },
    data: { defaultAssignee: 'assignee@x.io' },
  });
  const bug = await prisma.bug.create({
    data: {
      productId: tax.product.id,
      componentId: tax.component.id,
      versionId: tax.version.id,
      summary: 'Crash on save',
      status: 'UNCONFIRMED',
      reporterEmail: 'reporter@x.io',
    },
  });
  const actor = await createUser({ email: ACTOR });
  const watcher = await createUser({ email: 'watcher@x.io' });
  const optout = await createUser({ email: 'optout@x.io' });
  await createUser({ email: 'reporter@x.io' });
  await createUser({ email: 'assignee@x.io' });
  await createUser({ email: 'cc@x.io' });
  await addWatch(watcher.id, actor.id);
  await addCc(bug.id, 'cc@x.io');
  await addCc(bug.id, 'optout@x.io');
  await addCc(bug.id, ACTOR);
  await setPreference(optout.id, 'FIELD_CHANGE', false);
  await setPreference(optout.id, 'COMMENT', false);
  return { bug, actor, watcher, optout };
}

const recipients = () => getSentMails().map((m) => String(m.to)).sort();
const EXPECTED = ['assignee@x.io', 'cc@x.io', 'reporter@x.io', 'watcher@x.io'];

beforeEach(() => {
  clearSentMails();
});

describe('updateBug mail (M7 task 14)', () => {
  it('mails exactly the expected recipients on a status change', async () => {
    const { bug } = await seed();

    await updateBug(bug.id, { status: 'CONFIRMED' }, ACTOR);

    expect(recipients()).toEqual(EXPECTED);
  });

  it('writes the changed subject and the field diff in the body', async () => {
    const { bug } = await seed();

    await updateBug(bug.id, { status: 'CONFIRMED' }, ACTOR);

    const mail = getSentMails()[0];
    expect(mail.subject).toBe(`[Bug ${bug.id}] Crash on save (changed)`);
    expect(String(mail.text)).toContain('status: UNCONFIRMED → CONFIRMED');
  });

  it('sends nothing when the patch changes nothing', async () => {
    const { bug } = await seed();

    await updateBug(bug.id, { status: 'UNCONFIRMED' }, ACTOR);

    expect(getSentMails()).toEqual([]);
  });

  it('sends nothing when updateBug fails and rolls back', async () => {
    const { bug } = await seed();

    await expect(updateBug(bug.id, { status: 'RESOLVED' }, ACTOR)).rejects.toThrow();

    expect(getSentMails()).toEqual([]);
  });
});

describe('addComment mail (M7 task 15)', () => {
  it('mails reporter, assignee, CC and watchers with a (comment) subject', async () => {
    const { bug } = await seed();

    await addComment(bug.id, ACTOR, 'please retest');

    expect(recipients()).toEqual(EXPECTED);
    expect(getSentMails()[0].subject).toBe(`[Bug ${bug.id}] Crash on save (comment)`);
  });

  it('puts the comment text in the body', async () => {
    const { bug } = await seed();

    await addComment(bug.id, ACTOR, 'please retest');

    expect(String(getSentMails()[0].text)).toContain('please retest');
  });

  it('does not mail the commenter', async () => {
    const { bug } = await seed();

    await addComment(bug.id, ACTOR, 'hello');

    expect(recipients()).not.toContain(ACTOR);
  });

  it('does not mail a user with the COMMENT preference off', async () => {
    const { bug } = await seed();

    await addComment(bug.id, ACTOR, 'hello');

    expect(recipients()).not.toContain('optout@x.io');
  });
});

describe('edge cases (M7 task 16)', () => {
  it('does not mail for a private comment (assumption: confirm with the owner)', async () => {
    const { bug, actor } = await seed();
    // Private comments are only possible for insiders (Bugzilla 5.2 ignores
    // the flag otherwise); the no-mail rule applies to a truly private one.
    const insiderGroup = await prisma.group.findFirst({ where: { name: 'insider' } });
    await addToGroup(actor.id, (insiderGroup ?? (await createGroupRow('insider'))).id);

    await addComment(bug.id, ACTOR, 'secret', true, undefined, actor.id);

    expect(getSentMails()).toEqual([]);
  });

  it('starts each test with an empty mailbox (no leak across tests, part 1)', async () => {
    const { bug } = await seed();
    await updateBug(bug.id, { status: 'CONFIRMED' }, ACTOR);

    expect(getSentMails()).toHaveLength(EXPECTED.length);
  });

  it('starts each test with an empty mailbox (no leak across tests, part 2)', async () => {
    const { bug } = await seed();
    await updateBug(bug.id, { status: 'CONFIRMED' }, ACTOR);

    expect(getSentMails()).toHaveLength(EXPECTED.length);
  });
});
