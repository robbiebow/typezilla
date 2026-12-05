/**
 * M5 gate (imported email preferences): the M5 writer materializes the
 * imported `email_setting` cells against the canonical 5.2 default matrix,
 * and the runtime repository resolves them — so an imported OPT-OUT (a cell
 * absent from the source) suppresses bugmail, and source cells stay enabled.
 *
 * Bugzilla 5.2 stores only ENABLED cells in email_setting; the runtime
 * (emailPreferenceRepository) suppresses on `enabled: false` rows or on the
 * shared matrix default when no row exists. The writer therefore mirrors
 * source cells as `enabled: true` and materializes absent default-enabled
 * cells as `enabled: false` (the user's opt-out of an otherwise-on default).
 */
import { beforeEach, describe, expect, it } from 'vitest';
import { prisma } from '../../src/db';
import { ReportBuilder } from '../../src/import/report';
import { writeM5 } from '../../src/import/writers/m5';
import { defaultEnabledCells } from '@typezilla/shared';
import { clearSentMails, getSentMails } from '../../src/notifications/transport';
import { getPreferencesForUsers } from '../../src/repositories/emailPreferenceRepository';
import { addCc } from '../../src/repositories/bugCcRepository';
import { updateBug } from '../../src/repositories/bugRepository';
import { createTaxonomy, createUser } from '../helpers/fixtures';

const ACTOR = 'actor@x.io';

/** A registered user with an ImportMap row so the M5 writer can resolve them. */
async function importedUser(sourceId: number) {
  const user = await createUser();
  await prisma.importMap.create({ data: { entity: 'user', sourceId, targetId: user.id } });
  return user;
}

const runM5 = (input: Parameters<typeof writeM5>[1]) =>
  writeM5({ prisma, report: new ReportBuilder({ dryRun: false }) } as never, input);

beforeEach(() => {
  clearSentMails();
});

describe('writeM5 email_setting materialization (real repository)', () => {
  it('turns absent default-enabled cells into opt-out rows that the runtime honors', async () => {
    // Carol-like source: only two enabled cells — assignee added/removed (0,1)
    // and QA attachments (1,2).
    const carol = await importedUser(20);
    await importedUser(21); // a source user with NO email_setting rows

    await runM5({
      emailSettings: [
        { user_id: 20, relationship: 0, event: 1 },
        { user_id: 20, relationship: 1, event: 2 },
      ],
    });

    // Source cells are stored enabled...
    const carolCells = await prisma.emailPreference.findMany({ where: { userId: carol.id } });
    const enabled = new Map(carolCells.filter((c) => c.enabled).map((c) => [c.event, true]));
    expect([...enabled.keys()].sort()).toEqual(['0:1', '1:2']);
    // ...and every other default-enabled cell is materialized disabled.
    const expectedOptOuts = defaultEnabledCells()
      .map(({ relationship, event }) => `${relationship}:${event}`)
      .filter((key) => !enabled.has(key))
      .sort();
    expect(
      carolCells
        .filter((c) => !c.enabled)
        .map((c) => c.event)
        .sort(),
    ).toEqual(expectedOptOuts);

    // The runtime suppresses exactly the opted-out cells (and the default-off ones)...
    expect(await getPreferencesForUsers([carol.id], 2, 0)).toEqual(new Set([carol.id]));
    expect(await getPreferencesForUsers([carol.id], 51, 0)).toEqual(new Set([carol.id]));
    // ...and keeps the imported opt-ins deliverable.
    expect(await getPreferencesForUsers([carol.id], 1, 0)).toEqual(new Set());
    expect(await getPreferencesForUsers([carol.id], 2, 1)).toEqual(new Set());
  });

  it('materializes a source user with no email_setting rows as fully opted out', async () => {
    const nobody = await importedUser(21);

    await runM5({ emailSettings: [] });

    const rows = await prisma.emailPreference.findMany({ where: { userId: nobody.id } });
    expect(rows).toHaveLength(defaultEnabledCells().length);
    expect(rows.every((r) => r.enabled === false)).toBe(true);
    // Every role cell and the global flag cells are suppressed.
    expect(await getPreferencesForUsers([nobody.id], 0, 2)).toEqual(new Set([nobody.id]));
    expect(await getPreferencesForUsers([nobody.id], 100, 100)).toEqual(new Set([nobody.id]));
    // ...while a runtime-created user outside the import keeps the matrix default (on).
    const native = await createUser();
    expect(await getPreferencesForUsers([native.id], 0, 2)).toEqual(new Set());
  });
});

describe('imported opt-out end to end', () => {
  it('an imported CC user who opted out of field changes receives no bugmail', async () => {
    const tax = await createTaxonomy('m5mail');
    const bug = await prisma.bug.create({
      data: {
        productId: tax.product.id,
        componentId: tax.component.id,
        versionId: tax.version.id,
        summary: 'Crash on save',
        status: 'CONFIRMED',
        reporterEmail: 'reporter@x.io',
      },
    });
    await createUser({ email: 'reporter@x.io' });
    const optout = await importedUser(20); // carol-like: only (0,1) and (1,2) enabled
    const fullOptout = await importedUser(21); // no email_setting rows at all
    const native = await createUser(); // never imported: matrix defaults
    // The import materializes both users' opt-outs (every default-enabled cell
    // absent from their source email_setting).
    await runM5({
      emailSettings: [
        { user_id: 20, relationship: 0, event: 1 },
        { user_id: 20, relationship: 1, event: 2 },
      ],
    });
    for (const email of [optout.email, fullOptout.email, native.email]) await addCc(bug.id, email);

    await updateBug(bug.id, { summary: 'Crash on save (renamed)' }, ACTOR);

    const to = getSentMails()
      .map((m) => String(m.to))
      .sort();
    expect(to).toEqual(['reporter@x.io', native.email].sort());
  });

  it('an imported unconfirmed (50) opt-out suppresses mail on an UNCONFIRMED bug', async () => {
    const tax = await createTaxonomy('m5unconf');
    const bug = await prisma.bug.create({
      data: {
        productId: tax.product.id,
        componentId: tax.component.id,
        versionId: tax.version.id,
        summary: 'New crash',
        status: 'UNCONFIRMED',
        reporterEmail: 'reporter@x.io',
      },
    });
    await createUser({ email: 'reporter@x.io' });
    const optedOut = await importedUser(20);
    const native = await createUser();
    // Source: the default cells minus (CC, UNCONFIRMED) — the user kept every
    // other default but opted out of unconfirmed-bug mail.
    await runM5({
      emailSettings: defaultEnabledCells()
        .filter(({ relationship, event }) => !(relationship === 3 && event === 50))
        .map(({ relationship, event }) => ({ user_id: 20, relationship, event })),
    });
    for (const email of [optedOut.email, native.email]) await addCc(bug.id, email);

    await updateBug(bug.id, { summary: 'New crash (renamed)' }, ACTOR);

    const to = getSentMails()
      .map((m) => String(m.to))
      .sort();
    expect(to).toEqual(['reporter@x.io', native.email].sort());
  });
});
