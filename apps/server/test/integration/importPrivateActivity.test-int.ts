/**
 * M1 gate 4, tester A (RED step): importing a private attachment copies its
 * privacy onto the imported BugActivity rows.
 *
 * Contract for the builder:
 *
 * 1. The bug stage imports bugs_activity BEFORE the attachment stage runs
 *    (stage order is fixed elsewhere), so the attachment stage is where the
 *    copy must happen: importing an attachment whose source `isprivate` is 1
 *    must set `isPrivate = true` on EVERY imported BugActivity row carrying
 *    that attachment's id (attachId), not just one. This marker is the durable
 *    privacy the runtime already honors (see privateActivitySecurity.test-int.ts).
 * 2. Rows without that attachId (public attachments, plain field changes)
 *    must NOT be flagged — no over-flagging.
 * 3. With the marker in place, the existing runtime filtering is the payoff:
 *    `GET /rest/bug/:id/history` shows the private attachment's history to
 *    `insider` group members only. Bugzilla 5.2's XML export carries no bug
 *    activity at all, so the XML assertions only pin that no history leaks
 *    through the DTD document (for insiders or outsiders).
 *
 * Uses the real Bugzilla fixture: attachment 1 belongs to bug 1 (Widgets, the
 * permissive product), and the fixture is mutated through a writable connection
 * to make that attachment private and to attach history rows to it, so "all rows
 * with that attachId" is pinned.
 */
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { buildApp } from '../../src/app';
import { prisma } from '../../src/db';
import { loadBugzillaFixture } from '../helpers/bugzillaFixture';
import { fixtureSql, runFixtureImport } from '../helpers/importRun';
import {
  fetchFixtureBlob,
  importThroughBugs,
  newCtx,
  readSource,
  writer,
} from '../helpers/importWriters';
import { addToGroup, createUser, loginAs } from '../helpers/fixtures';

type Fixture = Awaited<ReturnType<typeof loadBugzillaFixture>>;

/** Distinctive `added` values for the injected private-attachment history rows. */
const SECRET_A = 'SECRET-FLAG-FLIP';
const SECRET_B = 'SECRET-STATUS-FLIP';

// Attachment 1 belongs to bug 1 (Widgets product: permissive group controls, so a
// non-insider can still see the bug itself — only the private history must hide).
const privateAttachmentSql = `
  UPDATE attachments SET isprivate = 1 WHERE attach_id = 1;
  INSERT INTO bugs_activity (id, bug_id, attach_id, who, bug_when, fieldid, added, removed) VALUES
    (8, 1, 1, 2, '2020-06-15 12:21:00', 5, '${SECRET_A}', '0'),
    (9, 1, 1, 1, '2020-06-15 12:22:00', 1, '${SECRET_B}', 'NEW');`;

const attachRows = () => prisma.bugActivity.findMany({ where: { attachId: 1 } });
const otherRows = () => prisma.bugActivity.findMany({ where: { attachId: null } });

/* ---- 1/2. Full import: the copy lands on every attachId-matching row ---- */

describe('import: private attachment privacy lands on its BugActivity rows', () => {
  let fixture: Fixture;
  beforeEach(async () => {
    fixture = await loadBugzillaFixture();
  });
  afterEach(async () => {
    await fixture.drop();
  });

  it('marks every imported history row of the private attachment isPrivate', async () => {
    await fixtureSql(fixture.config, privateAttachmentSql);

    await runFixtureImport(fixture.config);

    const rows = await attachRows();
    // Both injected rows (the fixture itself has no attach_id=1 history):
    // every matching row must carry the marker.
    expect(rows).toHaveLength(2);
    expect(rows.every((r) => r.isPrivate)).toBe(true);
  });

  it('does not flag history rows with no attachment or another attachment', async () => {
    await fixtureSql(fixture.config, privateAttachmentSql);

    await runFixtureImport(fixture.config);

    const rows = await otherRows();
    expect(rows.length).toBeGreaterThan(0);
    expect(rows.every((r) => r.isPrivate)).toBe(false);
  });

  /* --------- 3. REST and XML history are insider-only afterwards --------- */

  let app: ReturnType<typeof buildApp>;
  beforeEach(() => {
    app = buildApp();
  });
  afterEach(async () => {
    await app.close();
  });

  /** A full import of the mutated fixture, plus an insider and an outsider session. */
  async function importedFixture() {
    await fixtureSql(fixture.config, privateAttachmentSql);
    await runFixtureImport(fixture.config);
    const insiderGroup = await prisma.group.findUniqueOrThrow({ where: { name: 'insider' } });
    const insider = await createUser({ email: 'ipa-insider@x.io' });
    await addToGroup(insider.id, insiderGroup.id);
    const outsider = await createUser({ email: 'ipa-outsider@x.io' });
    return { insider, outsider };
  }

  it('omits the private attachment history from REST for a non-insider', async () => {
    const { outsider } = await importedFixture();
    const cookie = await loginAs(app, outsider);

    const res = await app.inject({
      method: 'GET',
      url: '/rest/bug/1/history',
      headers: { cookie },
    });

    expect(res.statusCode).toBe(200);
    const body = res.json() as { data: { newValue: string | null }[] };
    // The public rows (e.g. the status change) survive...
    expect(body.data.some((r) => r.newValue === 'NEW')).toBe(true);
    // ...but every private-attachment row is gone.
    expect(body.data.some((r) => r.newValue === SECRET_A || r.newValue === SECRET_B)).toBe(false);
  });

  it('keeps the private attachment history in REST for an insider', async () => {
    const { insider } = await importedFixture();
    const cookie = await loginAs(app, insider);

    const res = await app.inject({
      method: 'GET',
      url: '/rest/bug/1/history',
      headers: { cookie },
    });

    expect(res.statusCode).toBe(200);
    const body = res.json() as { data: { newValue: string | null }[] };
    expect(body.data.some((r) => r.newValue === SECRET_A)).toBe(true);
    expect(body.data.some((r) => r.newValue === SECRET_B)).toBe(true);
    expect(body.data.some((r) => r.newValue === 'NEW')).toBe(true);
  });

  it('omits the private attachment history from the XML export for a non-insider', async () => {
    const { outsider } = await importedFixture();
    const cookie = await loginAs(app, outsider);

    const res = await app.inject({
      method: 'GET',
      url: '/bug/1/export.xml',
      headers: { cookie },
    });

    expect(res.statusCode).toBe(200);
    expect(res.body).not.toContain(SECRET_A);
    expect(res.body).not.toContain(SECRET_B);
  });

  it('does not export private attachment history in XML for anyone (5.2 DTD has no activity)', async () => {
    const { insider } = await importedFixture();
    const cookie = await loginAs(app, insider);

    const res = await app.inject({
      method: 'GET',
      url: '/bug/1/export.xml',
      headers: { cookie },
    });

    expect(res.statusCode).toBe(200);
    // Bugzilla 5.2's show.xml.tmpl exports bug fields, comments and attachments,
    // never bug activity, so no history (private or public) belongs in this XML
    // for any viewer. The insider-only history contract is pinned on REST above;
    // here we only ensure the removed activity element cannot leak it either way.
    expect(res.body).not.toContain('<activity');
    expect(res.body).not.toContain(SECRET_A);
    expect(res.body).not.toContain(SECRET_B);
  });
});

/* --- 1 (writer level): it is the ATTACHMENT stage that flips the marker --- */

describe('writeAttachment: copies privacy onto already-imported activity rows', () => {
  it('flips isPrivate on every BugActivity row with the attachId, only at the attachment stage', async () => {
    const s = await readSource();
    s.attachments!.find((a) => a.attach_id === 1)!.isprivate = 1;
    s.bugs_activity!.push({
      id: 8,
      bug_id: 1,
      attach_id: 1,
      who: 2,
      bug_when: new Date('2020-06-15T12:21:00Z'),
      fieldid: 5,
      added: 'SECRET-WRITER-FLIP',
      removed: '0',
    });
    const ctx = newCtx();
    await importThroughBugs(ctx, s);
    // The bug stage ran before the attachment: the rows are not yet private.
    expect((await attachRows()).every((r) => r.isPrivate)).toBe(false);

    const { writeAttachment } = await writer('attachments');
    await writeAttachment(ctx, {
      row: s.attachments!.find((a) => a.attach_id === 1)!,
      fetchBlob: fetchFixtureBlob,
      lookups: { userEmail: s.userEmail },
    });

    const rows = await attachRows();
    expect(rows).toHaveLength(1); // the injected row (the fixture has no attach_id=1 activity)
    expect(rows.every((r) => r.isPrivate)).toBe(true);
    expect((await otherRows()).every((r) => r.isPrivate)).toBe(false);
  });
});
