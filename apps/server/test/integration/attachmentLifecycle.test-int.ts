/**
 * M1 task 12b. Attachment lifecycle: creation comment, editing with history,
 * and deletion gated by the `allow_attachment_deletion` system parameter.
 *
 * Contract for the builder (all in `src/repositories/attachmentRepository.ts`
 * and the new `src/repositories/systemParameterRepository.ts`):
 *
 * 1. `createAttachment(bugId, authorEmail, file)` atomically adds the
 *    Bugzilla-style "Created attachment N" comment in the same transaction:
 *    exactly one comment authored by `authorEmail`, private iff the attachment
 *    is private, whose text mentions the attachment id, filename and
 *    description. No comment when the attachment fails validation or the bug
 *    is missing (atomicity: nothing is half-written).
 * 2. `updateAttachment(id, editorId, patch)` edits description, mimeType,
 *    filename, isObsolete, isPrivate and isPatch. Each changed field writes a
 *    `BugActivity` history row (field `attachment.<name>`, old and new value,
 *    `attachId` set, `actorEmail` = the editor's email). Unchanged fields
 *    write nothing. Missing attachment -> `NotFoundError`.
 * 3. System parameter seam, `src/repositories/systemParameterRepository.ts`
 *    (minimal registry, builder to implement):
 *    - `getSystemParameter(name)` -> the stored string value or null.
 *    - `setSystemParameter(name, value)` -> upserts and returns the row.
 *    Persistence survives across calls (a `SystemParameter` table).
 * 4. `deleteAttachment(id, userId)`:
 *    - Forbidden (`ForbiddenError`, row untouched) unless the
 *      `allow_attachment_deletion` parameter is truthy ('1').
 *    - When enabled: the attachment author, an editbugs member or an admin
 *      may delete; anyone else -> `ForbiddenError`.
 *    - A successful deletion removes the attachment row entirely
 *      (`getAttachment` then throws `NotFoundError`) and writes the audit
 *      result: a `BugActivity` row for the bug with `attachId` = the deleted
 *      id, `field` 'attachment', `oldValue` = the filename, `newValue` null,
 *      `actorEmail` = the deleting user's email.
 *    - Missing attachment -> `NotFoundError`.
 */
import { describe, expect, it } from 'vitest';
import { prisma } from '../../src/db';
import { ForbiddenError, NotFoundError } from '../../src/errors';
import {
  createAttachment,
  getAttachment,
  listAttachments,
  updateAttachment,
  deleteAttachment,
} from '../../src/repositories/attachmentRepository';
import {
  getSystemParameter,
  setSystemParameter,
} from '../../src/repositories/systemParameterRepository';
import type { CreateAttachmentInput } from '@typezilla/shared';
import {
  addToGroup,
  createGroupRow,
  createTaxonomy,
  createUser,
  insertBug,
} from '../helpers/fixtures';

const makeBug = (suffix = '1') => createTaxonomy(suffix).then(insertBug);
const file = (over: Partial<CreateAttachmentInput> = {}): CreateAttachmentInput =>
  ({
    filename: 'lifecycle.txt',
    mimeType: 'text/plain',
    content: Buffer.from('attachment body'),
    ...over,
  }) as CreateAttachmentInput;

const adminGroup = async () =>
  (await prisma.group.findUnique({ where: { name: 'admin' } })) ?? (await createGroupRow('admin'));
const editbugsGroup = async () =>
  (await prisma.group.findUnique({ where: { name: 'editbugs' } })) ??
  (await createGroupRow('editbugs'));

async function makeAuthorAndBug(suffix: string) {
  const bug = await makeBug(suffix);
  const author = await createUser({ email: `author-${suffix}@x.io` });
  return { bug, author };
}

describe('attachment creation comment (task 12b, group 1)', () => {
  it('adds exactly one comment authored by the attachment author when an attachment is created', async () => {
    const { bug, author } = await makeAuthorAndBug('cc1');

    const id = await createAttachment(
      bug.id,
      author.email,
      file({ description: 'the patch that fixes everything' }),
    );

    const comments = await prisma.bugComment.findMany({ where: { bugId: bug.id } });
    expect(comments).toHaveLength(1);
    expect(comments[0]).toMatchObject({ authorEmail: author.email, isPrivate: false });
  });

  it('records the attachment id, filename and description in the comment text', async () => {
    const { bug, author } = await makeAuthorAndBug('cc2');

    const id = await createAttachment(
      bug.id,
      author.email,
      file({ filename: 'fix.patch', description: 'the patch that fixes everything' }),
    );

    const comment = await prisma.bugComment.findFirstOrThrow({ where: { bugId: bug.id } });
    expect(comment.text).toContain(`Created attachment ${id}`);
    expect(comment.text).toContain('fix.patch');
    expect(comment.text).toContain('the patch that fixes everything');
  });

  it('makes the creation comment private when the attachment is private', async () => {
    const { bug, author } = await makeAuthorAndBug('cc3');

    await createAttachment(bug.id, author.email, file({ isPrivate: true }));

    const comment = await prisma.bugComment.findFirstOrThrow({ where: { bugId: bug.id } });
    expect(comment.isPrivate).toBe(true);
  });

  it('writes no comment when creation fails (atomic: no half-written state)', async () => {
    const { author } = await makeAuthorAndBug('cc4');
    const beforeComments = await prisma.bugComment.count();

    await expect(
      createAttachment(999999, author.email, file({ filename: '' })),
    ).rejects.toBeTruthy();

    expect(await prisma.bugComment.count()).toBe(beforeComments);
    expect(await prisma.attachment.count({ where: { authorEmail: author.email } })).toBe(0);
  });
});

describe('attachment editing with history (task 12b, group 2)', () => {
  async function setup(suffix: string) {
    const { bug, author } = await makeAuthorAndBug(suffix);
    const editor = await createUser({ email: `editor-${suffix}@x.io` });
    const id = await createAttachment(
      bug.id,
      author.email,
      file({ description: 'original description' }),
    );
    return { bug, author, editor, id };
  }

  const historyFor = (attachId: number) =>
    prisma.bugActivity.findMany({ where: { attachId }, orderBy: { id: 'asc' } });

  it('updates description, mimeType and filename and returns the updated row', async () => {
    const { editor, id } = await setup('ed1');

    const row = await updateAttachment(id, editor.id, {
      description: 'new description',
      mimeType: 'application/octet-stream',
      filename: 'renamed.bin',
    });

    expect(row).toMatchObject({
      id,
      description: 'new description',
      mimeType: 'application/octet-stream',
      filename: 'renamed.bin',
    });
    expect(await getAttachment(id)).toMatchObject({ description: 'new description' });
  });

  it('updates the obsolete, private and patch state', async () => {
    const { editor, id } = await setup('ed2');

    await updateAttachment(id, editor.id, { isObsolete: true, isPrivate: true, isPatch: true });

    expect(await getAttachment(id)).toMatchObject({
      isObsolete: true,
      isPrivate: true,
      isPatch: true,
    });
  });

  it('writes one history row per changed field with old and new values and the editor as actor', async () => {
    const { bug, author, editor, id } = await setup('ed3');

    await updateAttachment(id, editor.id, {
      description: 'new description',
      isObsolete: true,
    });

    // Creation writes one `attachment` row; per-field edits write the rest.
    const all = await historyFor(id);
    const creation = all.find((r) => r.field === 'attachment')!;
    expect(creation).toMatchObject({
      bugId: bug.id,
      actorEmail: author.email,
      oldValue: null,
      newValue: 'lifecycle.txt',
      attachId: id,
    });
    const rows = all.filter((r) => r.field !== 'attachment');
    expect(rows).toHaveLength(2);
    expect(rows.map((r) => r.field).sort()).toEqual([
      'attachment.description',
      'attachment.isobsolete',
    ]);
    const desc = rows.find((r) => r.field === 'attachment.description')!;
    expect(desc).toMatchObject({
      bugId: bug.id,
      actorEmail: editor.email,
      oldValue: 'original description',
      newValue: 'new description',
      attachId: id,
    });
    const obs = rows.find((r) => r.field === 'attachment.isobsolete')!;
    expect(obs).toMatchObject({ oldValue: '0', newValue: '1' });
  });

  it('writes no history for fields left unchanged', async () => {
    const { editor, id } = await setup('ed4');

    await updateAttachment(id, editor.id, { description: 'original description' });

    expect((await historyFor(id)).filter((r) => r.field !== 'attachment')).toHaveLength(0);
  });

  it('throws NotFoundError when editing a missing attachment', async () => {
    const editor = await createUser({ email: 'editor-miss@x.io' });
    await expect(updateAttachment(999999, editor.id, { description: 'x' })).rejects.toBeInstanceOf(
      NotFoundError,
    );
  });
});

describe('system parameter seam (task 12b, group 3)', () => {
  it('stores and reads back allow_attachment_deletion', async () => {
    await setSystemParameter('allow_attachment_deletion', '1');
    expect(await getSystemParameter('allow_attachment_deletion')).toBe('1');

    await setSystemParameter('allow_attachment_deletion', '0');
    expect(await getSystemParameter('allow_attachment_deletion')).toBe('0');
  });

  it('returns null for an unset parameter', async () => {
    expect(await getSystemParameter('never_set_parameter_xyz')).toBeNull();
  });
});

describe('attachment deletion gated by allow_attachment_deletion (task 12b, group 3)', () => {
  async function setup(suffix: string, opts: { enable?: boolean } = {}) {
    if (opts.enable) await setSystemParameter('allow_attachment_deletion', '1');
    else await setSystemParameter('allow_attachment_deletion', '0');
    const { bug, author } = await makeAuthorAndBug(suffix);
    const id = await createAttachment(bug.id, author.email, file());
    return { bug, author, id };
  }

  it('is forbidden while the parameter is disabled, and the row is untouched', async () => {
    const { bug, author, id } = await setup('del1');
    const admin = await createUser({ email: 'admin-del1@x.io' });
    await addToGroup(admin.id, (await adminGroup()).id);

    await expect(deleteAttachment(id, admin.id)).rejects.toBeInstanceOf(ForbiddenError);

    const rows = await listAttachments(bug.id);
    expect(rows.map((r: { id: number }) => r.id)).toEqual([id]);
    await expect(getAttachment(id)).resolves.toBeTruthy();
  });

  it('allows the author to delete once the parameter is enabled, removing content and auditing', async () => {
    const { bug, author, id } = await setup('del2', { enable: true });

    await deleteAttachment(id, author.id);

    await expect(getAttachment(id)).rejects.toBeInstanceOf(NotFoundError);
    expect(await listAttachments(bug.id)).toEqual([]);
    // Creation also writes an `attachment` row; the audit row is the deletion one.
    const audit = (await prisma.bugActivity.findMany({ where: { attachId: id } })).filter(
      (r) => r.field === 'attachment' && r.newValue === null,
    );
    expect(audit).toHaveLength(1);
    expect(audit[0]).toMatchObject({
      bugId: bug.id,
      actorEmail: author.email,
      field: 'attachment',
      oldValue: 'lifecycle.txt',
      newValue: null,
      attachId: id,
    });
  });

  it('allows an admin to delete someone else’s attachment when enabled', async () => {
    const { id } = await setup('del3', { enable: true });
    const admin = await createUser({ email: 'admin-del3@x.io' });
    await addToGroup(admin.id, (await adminGroup()).id);

    await deleteAttachment(id, admin.id);

    await expect(getAttachment(id)).rejects.toBeInstanceOf(NotFoundError);
  });

  it('allows an editbugs member to delete when enabled', async () => {
    const { id } = await setup('del4', { enable: true });
    const editor = await createUser({ email: 'editbugs-del4@x.io' });
    await addToGroup(editor.id, (await editbugsGroup()).id);

    await deleteAttachment(id, editor.id);

    await expect(getAttachment(id)).rejects.toBeInstanceOf(NotFoundError);
  });

  it('rejects an unauthorized user even when the parameter is enabled', async () => {
    const { id } = await setup('del5', { enable: true });
    const nobody = await createUser({ email: 'nobody-del5@x.io' });

    await expect(deleteAttachment(id, nobody.id)).rejects.toBeInstanceOf(ForbiddenError);
    await expect(getAttachment(id)).resolves.toBeTruthy();
  });

  it('throws NotFoundError when deleting a missing attachment', async () => {
    await setSystemParameter('allow_attachment_deletion', '1');
    const admin = await createUser({ email: 'admin-del6@x.io' });
    await addToGroup(admin.id, (await adminGroup()).id);

    await expect(deleteAttachment(999999, admin.id)).rejects.toBeInstanceOf(NotFoundError);
  });
});
