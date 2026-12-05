/**
 * M3 Wave B task 17 (integration): custom-field changes ride the existing FIELD_CHANGE bugmail
 * path (no implementation expected beyond the Wave B write path feeding activity into
 * `sendBugMail`). Contract:
 * - A custom-field change mails the bug's assignee with the `cf_` field name and the old/new values
 *   in the diff (one line per changed field, `cf_x: old → new`), with the "(changed)" subject.
 * - An assignee opted out of FIELD_CHANGE through EmailPreference receives no mail.
 */
import { beforeEach, describe, expect, it } from 'vitest';
import { prisma } from '../../src/db';
import { clearSentMails, getSentMails } from '../../src/notifications/transport';
import { updateBug } from '../../src/repositories/bugRepository';
import { createCustomField, invalidate } from '../../src/repositories/customFieldRepository';
import { setPreference } from '../../src/repositories/emailPreferenceRepository';
import { createTaxonomy, createUser } from '../helpers/fixtures';

const ACTOR = 'actor@x.io';
const ASSIGNEE = 'assignee-cf@x.io';
const QA = 'qa-cf@x.io';

beforeEach(() => {
  invalidate();
  clearSentMails();
});

async function seed() {
  const tax = await createTaxonomy('1');
  const bug = await prisma.bug.create({
    data: {
      productId: tax.product.id,
      componentId: tax.component.id,
      versionId: tax.version.id,
      summary: 'Custom field change',
      status: 'UNCONFIRMED',
      reporterEmail: 'reporter@x.io',
      assigneeEmail: ASSIGNEE,
      qaContactEmail: QA,
    },
  });
  await createUser({ email: ACTOR });
  await createUser({ email: ASSIGNEE });
  await createUser({ email: QA });
  await createCustomField({
    name: 'cf_n_team',
    label: 'Team',
    type: 'SELECT',
    options: [{ value: 'A' }, { value: 'B' }],
  });
  return bug;
}

describe('task 17: custom-field change notifications', () => {
  it('mails the assignee a FIELD_CHANGE with the cf_ name and old/new values in the diff', async () => {
    const bug = await seed();
    await updateBug(bug.id, { customFields: { cf_n_team: 'A' } }, ACTOR);
    clearSentMails();

    await updateBug(bug.id, { customFields: { cf_n_team: 'B' } }, ACTOR);

    const mails = getSentMails().filter((m) => String(m.to) === ASSIGNEE);
    expect(mails).toHaveLength(1);
    expect(mails[0].subject).toContain('(changed)');
    expect(mails[0].text).toContain('cf_n_team: A → B');
  });

  it('does not mail an assignee who opted out of FIELD_CHANGE (QA still mailed)', async () => {
    const bug = await seed();
    const assignee = await prisma.user.findUniqueOrThrow({ where: { email: ASSIGNEE } });
    await setPreference(assignee.id, 'FIELD_CHANGE', false);

    await updateBug(bug.id, { customFields: { cf_n_team: 'B' } }, ACTOR);

    const recipients = getSentMails().map((m) => String(m.to));
    expect(recipients).not.toContain(ASSIGNEE);
    expect(recipients).toContain(QA);
  });
});
