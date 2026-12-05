/**
 * M5 component watching (runtime): bugmail for a bug includes the watchers of
 * the bug's component (`ComponentWatch` rows, previously import-only and
 * unused at runtime).
 * - A full component watcher receives ordinary bugmail for the component.
 * - A flag-requests-only watcher receives only flag events (100/101).
 * - No duplicate recipients: a watcher who also holds a bug role (CC) receives
 *   exactly one mail, never one per relationship.
 */
import { beforeEach, describe, expect, it } from 'vitest';
import { prisma } from '../../src/db';
import { clearSentMails, getSentMails } from '../../src/notifications/transport';
import { sendBugMail } from '../../src/notifications/bugmail';
import { addComponentWatch } from '../../src/repositories/componentWatchRepository';
import { createTaxonomy, createUser, type Taxonomy } from '../helpers/fixtures';

const ACTOR = 'cw-actor@x.io';
const WATCHER = 'cw-watcher@x.io';
const FLAG_WATCHER = 'cw-flagwatcher@x.io';
const CC_WATCHER = 'cw-ccwatcher@x.io';

interface Seed {
  tax: Taxonomy;
  bug: { id: number };
}

async function seed(): Promise<Seed> {
  const tax = await createTaxonomy('1');
  const actor = await createUser({ email: ACTOR });
  const watcher = await createUser({ email: WATCHER });
  const flagWatcher = await createUser({ email: FLAG_WATCHER });
  const ccWatcher = await createUser({ email: CC_WATCHER });
  await addComponentWatch(watcher.id, tax.component.id, false);
  await addComponentWatch(flagWatcher.id, tax.component.id, true);
  // The CC watcher is both a component watcher and a bug CC: a recipient
  // doubling-up risk.
  await addComponentWatch(ccWatcher.id, tax.component.id, false);
  const bug = await prisma.bug.create({
    data: {
      productId: tax.product.id,
      componentId: tax.component.id,
      versionId: tax.version.id,
      summary: 'Component watch mail',
      status: 'UNCONFIRMED',
      reporterEmail: 'cw-reporter@x.io',
      ccs: { create: [{ email: CC_WATCHER }] },
    },
  });
  void actor;
  return { tax, bug };
}

const recipients = () =>
  getSentMails()
    .map((m) => String(m.to))
    .sort();

const summaryChange = () => [
  {
    field: 'summary',
    oldValue: 'old',
    newValue: 'new',
    createdAt: new Date(Date.UTC(2026, 0, 2, 10)),
  },
];

beforeEach(async () => {
  clearSentMails();
  await prisma.componentWatch.deleteMany();
});

describe('component watch bugmail (M5)', () => {
  it('mails full component watchers on a field change, excluding flag-requests-only watchers', async () => {
    const { bug } = await seed();

    await sendBugMail(bug.id, ACTOR, summaryChange(), 'FIELD_CHANGE');

    expect(recipients()).toEqual([CC_WATCHER, WATCHER]);
    // The CC watcher holds two relationships (CC + component watch): one mail.
    expect(getSentMails().filter((m) => String(m.to) === CC_WATCHER)).toHaveLength(1);
  });

  it('mails a flag-requests-only watcher on a flag event but not on ordinary changes', async () => {
    const { bug } = await seed();

    await sendBugMail(bug.id, ACTOR, [], 100);
    expect(recipients()).toEqual([CC_WATCHER, FLAG_WATCHER, WATCHER]);

    clearSentMails();
    await sendBugMail(bug.id, ACTOR, summaryChange(), 'FIELD_CHANGE');
    expect(recipients()).not.toContain(FLAG_WATCHER);
  });

  it('mails component watchers on a comment', async () => {
    const { bug } = await seed();

    await sendBugMail(bug.id, ACTOR, [], 'COMMENT', 'a note');

    expect(recipients()).toEqual([CC_WATCHER, WATCHER]);
  });
});
