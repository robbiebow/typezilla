/**
 * M1 gate 2, tester F (RED step): private activity security.
 *
 * Contract for the builder:
 *
 * 1. Bugmail for a group-restricted bug drops EVERY unregistered recipient,
 *    including the bug's assignee and QA contact (and the component's default
 *    assignee). Being named on the bug is not authorization: only a registered
 *    user who can actually see the restricted bug receives mail about it.
 *    (Gate-2 correction of the earlier, contradictory expectation that kept
 *    mailing unregistered assignees once any registered candidate existed.)
 *
 * 2. `GET /bug/:idOrAlias/export.xml` filters private attachment ACTIVITY as
 *    well as private attachment elements: the history rows belonging to a
 *    private attachment (e.g. its creation entry, whose `added` value is the
 *    private filename) must not leak to non-insiders through the export while
 *    the attachment's element is already omitted.
 *
 * 3. BugActivity rows belonging to a private attachment carry a durable
 *    privacy marker (schema + write path are the builder's deliverable), so
 *    the creation/deletion history of a private attachment REMAINS hidden
 *    after the attachment row itself is deleted — the marker must not depend
 *    on the Attachment row still existing. `listActivity(bugId)` with an
 *    undefined viewer FAILS CLOSED for private rows (compat callers pass no
 *    viewer; anonymous is not insider). Insiders keep seeing everything.
 *
 * 4. Per-group authorization on bug-group changes: only a user authorized for
 *    a group (a member of it) may add or remove that group on a bug. An
 *    editBugs-authorized user who is not a member of the restriction group
 *    cannot strip it (or add it), so a user who cannot even see the restricted
 *    bug must not be able to lift its restrictions; a reporter-only user is
 *    already blocked by the existing canEditBug gate (already covered green
 *    in bugGroupAdmin — no new test needed there).
 */
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { buildApp } from '../../src/app';
import { prisma } from '../../src/db';
import { sendBugMail } from '../../src/notifications/bugmail';
import { clearSentMails, getSentMails } from '../../src/notifications/transport';
import { listActivity } from '../../src/repositories/bugRepository';
import { createAttachment, deleteAttachment } from '../../src/repositories/attachmentRepository';
import { setSystemParameter } from '../../src/repositories/systemParameterRepository';
import {
  addToGroup,
  createGroupRow,
  createTaxonomy,
  createUser,
  insertBug,
  loginAs,
  setControl,
} from '../helpers/fixtures';

let app: ReturnType<typeof buildApp>;
beforeEach(() => {
  app = buildApp();
});
afterEach(async () => {
  await app.close();
});

const file = (filename: string, over: Record<string, unknown> = {}) => ({
  filename,
  mimeType: 'application/octet-stream',
  content: Buffer.from(`content of ${filename}`),
  ...over,
});

/* --------- 1. Restricted-bug bugmail drops unregistered recipients -------- */

describe('bugmail: restricted bugs drop every unregistered recipient', () => {
  beforeEach(() => {
    clearSentMails();
  });

  /** A restricted bug whose only registered candidate is a CC'd group member. */
  async function restrictedBugWithGhosts(marker: string, withMemberCc: boolean) {
    const taxonomy = await createTaxonomy(marker);
    const group = await createGroupRow(`pas-sec-${marker}`);
    const member = await createUser({ email: `pas-member-${marker}@x.io` });
    await addToGroup(member.id, group.id);
    const actor = await createUser({ email: `pas-actor-${marker}@x.io` });
    const bug = await insertBug(taxonomy, {
      summary: `${marker} restricted`,
      reporterEmail: 'ghost-reporter@x.io',
      assigneeEmail: 'ghost-assignee@x.io',
      qaContactEmail: 'ghost-qa@x.io',
    });
    await prisma.bug.update({
      where: { id: bug.id },
      data: { reporterAccessible: false, cclistAccessible: false },
    });
    await prisma.bugGroup.create({ data: { bugId: bug.id, groupId: group.id } });
    if (withMemberCc) {
      await prisma.bugCc.create({ data: { bugId: bug.id, email: member.email } });
    }
    return { bug, member, actor };
  }

  it('drops the unregistered reporter, default assignee, assignee and QA contact; only the registered member is mailed', async () => {
    const { bug, member, actor } = await restrictedBugWithGhosts('pasa1', true);

    await sendBugMail(
      bug.id,
      actor.email,
      [{ field: 'status', oldValue: 'UNCONFIRMED', newValue: 'NEW' }],
      'changed',
    );

    const tos = getSentMails().map((m) => String(m.to));
    expect(tos).toEqual([member.email]);
  });

  it('sends no mail at all when every candidate recipient is unregistered (fail closed)', async () => {
    const { bug, actor } = await restrictedBugWithGhosts('pasa2', false);

    await sendBugMail(
      bug.id,
      actor.email,
      [{ field: 'status', oldValue: 'UNCONFIRMED', newValue: 'NEW' }],
      'changed',
    );

    expect(getSentMails()).toHaveLength(0);
  });
});

/* ---------- 2. XML export filters private attachment activity rows --------- */

describe('XML export: private attachment activity', () => {
  /** An unrestricted bug with one private and one public attachment (both through the real write path, so history rows exist). */
  async function exportFixture(marker: string) {
    const taxonomy = await createTaxonomy(marker);
    const insiderGroup = await createGroupRow('insider');
    const insider = await createUser({ email: `pas-insider-${marker}@x.io` });
    await addToGroup(insider.id, insiderGroup.id);
    const outsider = await createUser({ email: `pas-outsider-${marker}@x.io` });
    const bug = await insertBug(taxonomy, { summary: `${marker} export` });
    const privateId = await createAttachment(
      bug.id,
      insider.email,
      file('hush-secret.bin', { isPrivate: true }),
    );
    const publicId = await createAttachment(
      bug.id,
      insider.email,
      file('pub-note.txt'),
    );
    return { bug, insider, outsider, privateId, publicId };
  }

  it('omits the private attachment’s activity for a non-insider while keeping the public attachment’s', async () => {
    const { bug, outsider } = await exportFixture('pasb1');
    const cookie = await loginAs(app, outsider);

    const res = await app.inject({
      method: 'GET',
      url: `/bug/${bug.id}/export.xml`,
      headers: { cookie },
    });

    expect(res.statusCode).toBe(200);
    // The public attachment's element and history stay visible...
    expect(res.body).toContain('pub-note.txt');
    // ...but the private attachment must be absent entirely: its element AND
    // its activity row (whose added value is the private filename).
    expect(res.body).not.toContain('hush-secret.bin');
    expect(res.body).not.toContain('content of hush-secret.bin');
  });

  it('keeps the private attachment and its activity for an insider (no over-filtering)', async () => {
    const { bug, insider } = await exportFixture('pasb2');
    const cookie = await loginAs(app, insider);

    const res = await app.inject({
      method: 'GET',
      url: `/bug/${bug.id}/export.xml`,
      headers: { cookie },
    });

    expect(res.statusCode).toBe(200);
    expect(res.body).toContain('hush-secret.bin');
    // 5.2 DTD attachment carries isobsolete/ispatch/isprivate, so match the
    // private attribute independent of attribute order.
    expect(res.body).toMatch(/<attachment\b[^>]*\bisprivate="1"[^>]*>/);
    expect(res.body).toContain('pub-note.txt');
  });
});

/* --- 3/4. listActivity: durable privacy, fail-closed anonymous, insiders -- */

describe('listActivity: deleted private attachment history stays hidden', () => {
  /**
   * A bug with a deleted private attachment (creation + deletion history rows
   * survive it) and a live public attachment, plus an insider author and a
   * non-insider viewer.
   */
  async function deletedPrivateFixture(marker: string) {
    const taxonomy = await createTaxonomy(marker);
    const insiderGroup = await createGroupRow('insider');
    const author = await createUser({ email: `pas-author-${marker}@x.io` });
    await addToGroup(author.id, insiderGroup.id);
    const outsider = await createUser({ email: `pas-viewer-${marker}@x.io` });
    const bug = await insertBug(taxonomy, { summary: `${marker} history` });
    await setSystemParameter('allow_attachment_deletion', '1');
    const privateId = await createAttachment(
      bug.id,
      author.email,
      file('gone-secret.bin', { isPrivate: true }),
    );
    const publicId = await createAttachment(bug.id, author.email, file('gone-public.txt'));
    await deleteAttachment(privateId, author.id);
    return { bug, author, outsider, privateId, publicId };
  }

  it('hides the creation and deletion history of a deleted private attachment from a non-insider', async () => {
    const { bug, outsider, privateId } = await deletedPrivateFixture('pasc1');

    const rows = await listActivity(bug.id, outsider.id);

    expect(rows.filter((r) => r.attachId === privateId)).toEqual([]);
  });

  it('keeps the public attachment activity visible to the non-insider (no over-filtering)', async () => {
    const { bug, outsider, publicId } = await deletedPrivateFixture('pasc2');

    const rows = await listActivity(bug.id, outsider.id);

    expect(rows.some((r) => r.attachId === publicId)).toBe(true);
  });

  it('still shows an insider the deleted private attachment history (no over-filtering)', async () => {
    const { bug, author, privateId } = await deletedPrivateFixture('pasc3');

    const rows = await listActivity(bug.id, author.id);

    expect(rows.filter((r) => r.attachId === privateId).length).toBeGreaterThanOrEqual(2);
  });
});

describe('listActivity: an undefined viewer fails closed for private rows', () => {
  it('hides private-attachment rows from an undefined viewer while public rows remain', async () => {
    const taxonomy = await createTaxonomy('pasd1');
    const insiderGroup = await createGroupRow('insider');
    const author = await createUser({ email: 'pas-author-pasd1@x.io' });
    await addToGroup(author.id, insiderGroup.id);
    const bug = await insertBug(taxonomy, { summary: 'pasd1 anonymous history' });
    const privateId = await createAttachment(
      bug.id,
      author.email,
      file('anon-hush.bin', { isPrivate: true }),
    );
    const publicId = await createAttachment(bug.id, author.email, file('anon-pub.txt'));

    const rows = await listActivity(bug.id);

    expect(rows.filter((r) => r.attachId === privateId)).toEqual([]);
    expect(rows.some((r) => r.attachId === publicId)).toBe(true);
  });
});

/* ------------- 4. Per-group authorization on bug-group changes ------------ */

describe('bug group changes: only users authorized for a group may add or remove it', () => {
  /**
   * A product whose editBugs is held by `editors`; SEC is a restriction group.
   * `editor` has editBugs but is NOT a member of SEC; `secMember` has both.
   */
  async function groupAuthFixture(marker: string) {
    const taxonomy = await createTaxonomy(marker);
    const sec = await createGroupRow(`pas-sec-${marker}`);
    const editors = await createGroupRow(`pas-editors-${marker}`);
    await setControl(taxonomy.product.id, editors.id, { editBugs: true });
    const editor = await createUser({ email: `pas-editor-${marker}@x.io` });
    await addToGroup(editor.id, editors.id);
    const secMember = await createUser({ email: `pas-secmember-${marker}@x.io` });
    await addToGroup(secMember.id, editors.id);
    await addToGroup(secMember.id, sec.id);
    const bug = await insertBug(taxonomy, { summary: `${marker} group target` });
    return { bug, sec, editor, secMember };
  }

  const putGroups = (bugId: number, groups: string[], cookie: string) =>
    app.inject({
      method: 'PUT',
      url: `/rest/bug/${bugId}`,
      headers: { cookie },
      payload: { groups },
    });

  const groupRows = (bugId: number) =>
    prisma.bugGroup.findMany({ where: { bugId }, select: { groupId: true } });

  const groupActivityRows = (bugId: number) =>
    prisma.bugActivity.findMany({
      where: { bugId, field: 'bug_group' },
      select: { actorEmail: true, oldValue: true, newValue: true },
      orderBy: { id: 'asc' },
    });

  it('rejects an editBugs-only user stripping a restriction group they are not a member of', async () => {
    const { bug, sec, editor } = await groupAuthFixture('pase1');
    await prisma.bugGroup.create({ data: { bugId: bug.id, groupId: sec.id } });
    const cookie = await loginAs(app, editor);

    const res = await putGroups(bug.id, [], cookie);

    // The bug is restricted to a group the editor is not in, so the write path
    // fails closed as 404 (existence is never leaked) — the same visibility the
    // read paths enforce. The intent of the test is unchanged: the restriction
    // stays and no activity is written.
    expect(res.statusCode).toBe(404);
    expect(await groupRows(bug.id)).toEqual([{ groupId: sec.id }]);
    expect(await groupActivityRows(bug.id)).toEqual([]);
  });

  it('rejects an editBugs-only user adding a restriction group they are not a member of', async () => {
    const { bug, sec, editor } = await groupAuthFixture('pase2');
    const cookie = await loginAs(app, editor);

    const res = await putGroups(bug.id, [sec.name], cookie);

    expect(res.statusCode).toBe(403);
    expect(await groupRows(bug.id)).toEqual([]);
    expect(await groupActivityRows(bug.id)).toEqual([]);
  });

  it('allows a group member with editBugs to add the group (no over-blocking)', async () => {
    const { bug, sec, secMember } = await groupAuthFixture('pase3');
    const cookie = await loginAs(app, secMember);

    const res = await putGroups(bug.id, [sec.name], cookie);

    expect(res.statusCode).toBe(200);
    expect(await groupRows(bug.id)).toEqual([{ groupId: sec.id }]);
    expect(await groupActivityRows(bug.id)).toEqual([
      { actorEmail: secMember.email, oldValue: '', newValue: sec.name },
    ]);
  });

  it('allows a group member with editBugs to remove the group (no over-blocking)', async () => {
    const { bug, sec, secMember } = await groupAuthFixture('pase4');
    await prisma.bugGroup.create({ data: { bugId: bug.id, groupId: sec.id } });
    const cookie = await loginAs(app, secMember);

    const res = await putGroups(bug.id, [], cookie);

    expect(res.statusCode).toBe(200);
    expect(await groupRows(bug.id)).toEqual([]);
    expect(await groupActivityRows(bug.id)).toEqual([
      { actorEmail: secMember.email, oldValue: sec.name, newValue: '' },
    ]);
  });
});
