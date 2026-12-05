/** PV1 M1 wave C, task 11: assignee and QA contact receive bugmail; opt-outs respected. */
import { beforeEach, describe, expect, it } from 'vitest';
import { prisma } from '../../src/db';
import { clearSentMails, getSentMails } from '../../src/notifications/transport';
import { updateBug } from '../../src/repositories/bugRepository';
import { addComment } from '../../src/repositories/commentRepository';
import { setPreference } from '../../src/repositories/emailPreferenceRepository';
import { createTaxonomy, createUser } from '../helpers/fixtures';

const ACTOR = 'actor@x.io';
const ASSIGNEE = 'assignee-bug@x.io';
const QA = 'qa@x.io';

/** A bug whose per-bug assignee and QA contact differ from the component default assignee. */
async function seed(overrides: { assigneeEmail?: string; qaContactEmail?: string } = {}) {
  const tax = await createTaxonomy('1');
  await prisma.component.update({
    where: { id: tax.component.id },
    data: { defaultAssignee: 'default@x.io' },
  });
  const bug = await prisma.bug.create({
    data: {
      productId: tax.product.id,
      componentId: tax.component.id,
      versionId: tax.version.id,
      summary: 'Crash on save',
      status: 'UNCONFIRMED',
      reporterEmail: 'reporter@x.io',
      assigneeEmail: ASSIGNEE,
      qaContactEmail: QA,
      ...overrides,
    },
  });
  await createUser({ email: ACTOR });
  await createUser({ email: ASSIGNEE });
  await createUser({ email: QA });
  await createUser({ email: 'new@x.io' });
  return bug;
}

const recipients = () => getSentMails().map((m) => String(m.to));

beforeEach(() => {
  clearSentMails();
});

describe('bugmail to assignee and QA contact', () => {
  it('mails the bug assignee on a field change', async () => {
    const bug = await seed();

    await updateBug(bug.id, { status: 'CONFIRMED' }, ACTOR);

    expect(recipients()).toContain(ASSIGNEE);
  });

  it('mails the QA contact on a field change', async () => {
    const bug = await seed();

    await updateBug(bug.id, { status: 'CONFIRMED' }, ACTOR);

    expect(recipients()).toContain(QA);
  });

  it('mails the assignee and QA contact on a comment', async () => {
    const bug = await seed();

    await addComment(bug.id, ACTOR, 'please retest');

    expect(recipients()).toEqual(expect.arrayContaining([ASSIGNEE, QA]));
  });

  it('mails each address once when the assignee is also the QA contact', async () => {
    const bug = await seed({ qaContactEmail: ASSIGNEE });

    await updateBug(bug.id, { status: 'CONFIRMED' }, ACTOR);

    expect(recipients().filter((e) => e === ASSIGNEE)).toHaveLength(1);
  });

  it('does not mail the actor when the actor is the assignee', async () => {
    const bug = await seed({ assigneeEmail: ACTOR });

    await updateBug(bug.id, { status: 'CONFIRMED' }, ACTOR);

    expect(recipients()).not.toContain(ACTOR);
  });

  it('does not mail an assignee who opted out of FIELD_CHANGE', async () => {
    const bug = await seed();
    const assignee = await prisma.user.findUniqueOrThrow({ where: { email: ASSIGNEE } });
    await setPreference(assignee.id, 'FIELD_CHANGE', false);

    await updateBug(bug.id, { status: 'CONFIRMED' }, ACTOR);

    expect(recipients()).not.toContain(ASSIGNEE);
  });

  it('does not mail a QA contact who opted out of FIELD_CHANGE', async () => {
    const bug = await seed();
    const qa = await prisma.user.findUniqueOrThrow({ where: { email: QA } });
    await setPreference(qa.id, 'FIELD_CHANGE', false);

    await updateBug(bug.id, { status: 'CONFIRMED' }, ACTOR);

    expect(recipients()).not.toContain(QA);
  });

  it('does not mail an assignee who opted out of COMMENT', async () => {
    const bug = await seed();
    const assignee = await prisma.user.findUniqueOrThrow({ where: { email: ASSIGNEE } });
    await setPreference(assignee.id, 'COMMENT', false);

    await addComment(bug.id, ACTOR, 'hello');

    expect(recipients()).not.toContain(ASSIGNEE);
  });

  it('still mails an assignee who opted out of a different event', async () => {
    const bug = await seed();
    const assignee = await prisma.user.findUniqueOrThrow({ where: { email: ASSIGNEE } });
    await setPreference(assignee.id, 'COMMENT', false);

    await updateBug(bug.id, { status: 'CONFIRMED' }, ACTOR);

    expect(recipients()).toContain(ASSIGNEE);
  });
});

describe('FIELD_CHANGE mail for parity fields', () => {
  it('emits a changed mail with the whiteboard diff', async () => {
    const bug = await seed();

    await updateBug(bug.id, { whiteboard: 'needs-triage' }, ACTOR);

    const mail = getSentMails()[0];
    expect(mail.subject).toBe(`[Bug ${bug.id}] Crash on save (changed)`);
    expect(String(mail.text)).toContain('whiteboard:  → needs-triage');
  });

  it('emits a changed mail with the assignee diff when reassigning', async () => {
    const bug = await seed();

    await updateBug(bug.id, { assigneeEmail: 'new@x.io' }, ACTOR);

    expect(String(getSentMails()[0].text)).toContain(`assigneeEmail: ${ASSIGNEE} → new@x.io`);
  });

  it('mails the new assignee after a reassignment', async () => {
    const bug = await seed();

    await updateBug(bug.id, { assigneeEmail: 'new@x.io' }, ACTOR);

    expect(recipients()).toContain('new@x.io');
  });
});
