/**
 * M1 gate 3, tester (RED step): attachment privacy flip and group-change
 * refusal parity.
 *
 * Contract for the builder:
 *
 * 1. Flipping an attachment public → private through
 *    `updateAttachment(id, editorId, { isPrivate: true })` must RETROACTIVELY
 *    mark every `BugActivity` row carrying that `attachId` (creation,
 *    description, obsolete, …) as private, inside the SAME transaction as the
 *    `Attachment.isPrivate` update. The hidden history must be enforced across
 *    all read surfaces for non-insiders:
 *      - REST  `GET /rest/bug/:id/history` (`listActivity` with viewer)
 *      - compat `GET /rest/v1/bug/:id/history`
 *      - XML   `GET /bug/:idOrAlias/export.xml`
 *    while insiders keep seeing everything (no over-filtering).
 * 2. Flipping private → public restores visibility consistently: the
 *    historical rows become public again and every surface shows them once
 *    more, for outsiders as well as insiders.
 * 3. A bug-group change naming an UNKNOWN group name by a user not authorized
 *    for group changes must produce the SAME generic refusal (status and
 *    message shape) as the same change naming a known group — the refusal
 *    must not silently succeed (200) and must not leak whether the group
 *    exists.
 */
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { buildApp } from '../../src/app';
import { prisma } from '../../src/db';
import {
  createAttachment,
  markObsolete,
  updateAttachment,
} from '../../src/repositories/attachmentRepository';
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
  mimeType: 'text/plain',
  content: Buffer.from(`content of ${filename}`),
  ...over,
});

/**
 * A bug with one attachment that accumulates creation, description and
 * obsolete history rows (all currently public), plus a second, permanently
 * public attachment to guard against over-filtering. `author` is the
 * insider editor; `outsider` is a plain non-insider viewer.
 */
async function flipFixture(marker: string) {
  const taxonomy = await createTaxonomy(marker);
  const insiderGroup = await createGroupRow('insider');
  const author = await createUser({ email: `apf-author-${marker}@x.io` });
  await addToGroup(author.id, insiderGroup.id);
  const outsider = await createUser({ email: `apf-outsider-${marker}@x.io` });
  const bug = await insertBug(taxonomy, { summary: `${marker} privacy flip` });
  const flipId = await createAttachment(bug.id, author.email, {
    ...file(`flip-${marker}.bin`),
    description: `${marker} first take`,
  });
  // A description edit writes an `attachment.description` history row.
  await updateAttachment(flipId, author.id, { description: `${marker} second take` });
  // Obsoleting writes an `attachment.isobsolete` history row.
  await markObsolete(flipId, author.id);
  const publicId = await createAttachment(bug.id, author.email, file(`pub-${marker}.txt`));
  return { bug, author, outsider, flipId, publicId, flipName: `flip-${marker}.bin` };
}

describe('attachment privacy flip: public → private', () => {
  it('retroactively marks every activity row with that attachId private (same transaction as the flip)', async () => {
    const { author, flipId } = await flipFixture('apf1');

    await updateAttachment(flipId, author.id, { isPrivate: true });

    // The observable of "same transaction": once the flip call resolves, every
    // historical row for that attachment already carries the private marker —
    // creation, description and obsolete alike.
    const rows = await prisma.bugActivity.findMany({ where: { attachId: flipId } });
    expect(rows.length).toBeGreaterThanOrEqual(3);
    expect(rows.map((r) => r.field).sort()).toEqual(
      expect.arrayContaining([
        'attachment',
        'attachment.description',
        'attachment.isobsolete',
      ]),
    );
    expect(rows.every((r) => r.isPrivate === true)).toBe(true);
  });

  it('hides the creation, description and obsolete rows from REST history for a non-insider', async () => {
    const { bug, outsider, flipName } = await flipFixture('apf2');
    await updateAttachment(
      (await prisma.attachment.findFirstOrThrow({ where: { filename: flipName } })).id,
      (await prisma.user.findFirstOrThrow({ where: { email: 'apf-author-apf2@x.io' } })).id,
      { isPrivate: true },
    );
    const cookie = await loginAs(app, outsider);

    const res = await app.inject({
      method: 'GET',
      url: `/rest/bug/${bug.id}/history`,
      headers: { cookie },
    });

    expect(res.statusCode).toBe(200);
    const body = res.json() as { data: { field: string; newValue: string | null }[] };
    // The flip attachment's own history is gone: its creation row (filename),
    // description row and obsolete row all leaked the private attachment.
    expect(body.data.some((r) => r.field === 'attachment' && r.newValue === flipName)).toBe(false);
    expect(JSON.stringify(body.data)).not.toContain('apf2 second take');
    // The public attachment's creation row remains (no over-filtering).
    expect(body.data.some((r) => r.field === 'attachment' && r.newValue === `pub-apf2.txt`)).toBe(
      true,
    );
  });

  it('hides the rows from the compat history endpoint for a non-insider', async () => {
    const { bug, author, outsider, flipId, flipName } = await flipFixture('apf3');
    await updateAttachment(flipId, author.id, { isPrivate: true });
    const cookie = await loginAs(app, outsider);

    const res = await app.inject({
      method: 'GET',
      url: `/rest/v1/bug/${bug.id}/history`,
      headers: { cookie },
    });

    expect(res.statusCode).toBe(200);
    expect(res.body).not.toContain(flipName);
    expect(res.body).not.toContain('apf3 second take');
    expect(res.body).toContain('pub-apf3.txt');
  });

  it('hides the rows and the element from the XML export for a non-insider', async () => {
    const { bug, author, outsider, flipId, flipName } = await flipFixture('apf4');
    await updateAttachment(flipId, author.id, { isPrivate: true });
    const cookie = await loginAs(app, outsider);

    const res = await app.inject({
      method: 'GET',
      url: `/bug/${bug.id}/export.xml`,
      headers: { cookie },
    });

    expect(res.statusCode).toBe(200);
    expect(res.body).not.toContain(flipName);
    expect(res.body).not.toContain('apf4 second take');
    expect(res.body).not.toContain(`content of ${flipName}`);
    expect(res.body).toContain('pub-apf4.txt');
  });

  it('keeps the rows visible to an insider on REST history (no over-filtering)', async () => {
    const { bug, author, flipId, flipName } = await flipFixture('apf5');
    await updateAttachment(flipId, author.id, { isPrivate: true });
    const cookie = await loginAs(app, author);

    const res = await app.inject({
      method: 'GET',
      url: `/rest/bug/${bug.id}/history`,
      headers: { cookie },
    });

    expect(res.statusCode).toBe(200);
    const body = res.json() as { data: { field: string; newValue: string | null }[] };
    expect(body.data.some((r) => r.field === 'attachment' && r.newValue === flipName)).toBe(true);
    expect(JSON.stringify(body.data)).toContain('apf5 second take');
  });

  it('keeps the private attachment and its activity in the XML export for an insider', async () => {
    const { bug, author, flipId, flipName } = await flipFixture('apf6');
    await updateAttachment(flipId, author.id, { isPrivate: true });
    const cookie = await loginAs(app, author);

    const res = await app.inject({
      method: 'GET',
      url: `/bug/${bug.id}/export.xml`,
      headers: { cookie },
    });

    expect(res.statusCode).toBe(200);
    expect(res.body).toContain(flipName);
    // 5.2 DTD attachment carries isobsolete/ispatch/isprivate, so match the
    // private attribute independent of attribute order.
    expect(res.body).toMatch(/<attachment\b[^>]*\bisprivate="1"[^>]*>/);
    expect(res.body).toContain('apf6 second take');
  });
});

describe('attachment privacy flip: private → public restores visibility', () => {
  it('marks the historical rows public again once flipped back', async () => {
    const { author, flipId } = await flipFixture('apf7');

    await updateAttachment(flipId, author.id, { isPrivate: true });
    await updateAttachment(flipId, author.id, { isPrivate: false });

    const rows = await prisma.bugActivity.findMany({ where: { attachId: flipId } });
    expect(rows.length).toBeGreaterThanOrEqual(3);
    expect(rows.every((r) => r.isPrivate === false)).toBe(true);
  });

  it('shows the creation row to a non-insider again on REST, compat and XML', async () => {
    const { bug, author, outsider, flipId, flipName } = await flipFixture('apf8');
    await updateAttachment(flipId, author.id, { isPrivate: true });
    await updateAttachment(flipId, author.id, { isPrivate: false });
    const cookie = await loginAs(app, outsider);

    const rest = await app.inject({
      method: 'GET',
      url: `/rest/bug/${bug.id}/history`,
      headers: { cookie },
    });
    expect(rest.statusCode).toBe(200);
    const body = rest.json() as { data: { field: string; newValue: string | null }[] };
    expect(body.data.some((r) => r.field === 'attachment' && r.newValue === flipName)).toBe(true);

    const compat = await app.inject({
      method: 'GET',
      url: `/rest/v1/bug/${bug.id}/history`,
      headers: { cookie },
    });
    expect(compat.statusCode).toBe(200);
    expect(compat.body).toContain(flipName);

    const xml = await app.inject({
      method: 'GET',
      url: `/bug/${bug.id}/export.xml`,
      headers: { cookie },
    });
    expect(xml.statusCode).toBe(200);
    expect(xml.body).toContain(flipName);
  });

  it('keeps the rows visible to an insider after the round trip (no over-filtering)', async () => {
    const { bug, author, flipId, flipName } = await flipFixture('apf9');
    await updateAttachment(flipId, author.id, { isPrivate: true });
    await updateAttachment(flipId, author.id, { isPrivate: false });
    const cookie = await loginAs(app, author);

    const res = await app.inject({
      method: 'GET',
      url: `/rest/bug/${bug.id}/history`,
      headers: { cookie },
    });

    expect(res.statusCode).toBe(200);
    const body = res.json() as { data: { field: string; newValue: string | null }[] };
    expect(body.data.some((r) => r.field === 'attachment' && r.newValue === flipName)).toBe(true);
  });
});

/* --- 3. Unauthorized group changes: unknown names refuse the same way ------ */

describe('bug group changes: unknown group names refuse like unauthorized known names', () => {
  /**
   * A product whose editBugs is held by `editors`; SEC is a restriction group.
   * `editor` has editBugs but is NOT a member of SEC, so changing SEC is
   * unauthorized for them.
   */
  async function groupRefusalFixture(marker: string) {
    const taxonomy = await createTaxonomy(marker);
    const sec = await createGroupRow(`apf-sec-${marker}`);
    const editors = await createGroupRow(`apf-editors-${marker}`);
    await setControl(taxonomy.product.id, editors.id, { editBugs: true });
    const editor = await createUser({ email: `apf-editor-${marker}@x.io` });
    await addToGroup(editor.id, editors.id);
    const bug = await insertBug(taxonomy, { summary: `${marker} group refusal` });
    return { bug, sec, editor };
  }

  const putGroups = (bugId: number, groups: string[], cookie: string) =>
    app.inject({
      method: 'PUT',
      url: `/rest/bug/${bugId}`,
      headers: { cookie },
      payload: { groups },
    });

  it('answers an unknown group name with the same generic refusal as an unauthorized known name', async () => {
    const { bug, sec, editor } = await groupRefusalFixture('apf10');
    const cookie = await loginAs(app, editor);

    const known = await putGroups(bug.id, [sec.name], cookie);
    const unknown = await putGroups(bug.id, ['apf-no-such-group'], cookie);

    // Both refusals are 403 with the same message shape; only the group name
    // differs, so the response never reveals whether the group exists.
    expect(known.statusCode).toBe(403);
    expect(unknown.statusCode).toBe(403);
    const knownMessage = (known.json() as { message: string }).message;
    const unknownMessage = (unknown.json() as { message: string }).message;
    expect(unknownMessage).toBe(knownMessage.replace(sec.name, 'apf-no-such-group'));
    // Neither change was applied and neither wrote history.
    expect(await prisma.bugGroup.findMany({ where: { bugId: bug.id } })).toEqual([]);
    expect(await prisma.bugActivity.findMany({ where: { bugId: bug.id, field: 'bug_group' } })).toEqual([]);
  });
});
