/**
 * M1 gate 5, tester (RED step): the import side of the attachment-creation
 * comment link.
 *
 * Contract for the builder:
 *
 * 1. Bugzilla stores attachment-creation comments in `longdescs` with
 *    `type = 5` (attachment created) or `type = 6` (attachment updated) and
 *    the announced attachment id as a plain numeric `extra_data` string.
 * `longdescs` gains the Bugzilla `extra_data` column and the creation
 * comment for attachment 1, plus same-text and duplicate-comment decoys.
 * A comment with no link imports with attachId null even when its text
 * quotes the creation prefix; types 1/2 never create attachment links.
 */
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { prisma } from '../../src/db';
import { updateAttachment } from '../../src/repositories/attachmentRepository';
import { loadBugzillaFixture } from '../helpers/bugzillaFixture';
import { fixtureSql, runFixtureImport } from '../helpers/importRun';
import { addToGroup, createUser } from '../helpers/fixtures';

type Fixture = Awaited<ReturnType<typeof loadBugzillaFixture>>;

/** The creation comment for attachment 1 uses the real type=5/numeric shape. */
const creationCommentSql = `
  ALTER TABLE longdescs ADD COLUMN extra_data TEXT NULL;
  INSERT INTO longdescs (comment_id, bug_id, who, bug_when, thetext, isprivate, type, extra_data) VALUES
    (7, 1, 2, '2020-06-15 12:20:00', 'Created attachment 1\\nlog.txt\\nlog', 0, 5, '1'),
    (8, 1, 2, '2020-06-15 12:25:00', 'Created attachment 1\\nlog.txt\\nlog', 0, 0, NULL),
    (9, 1, 2, '2020-06-15 12:26:00', 'Duplicate comment, not an attachment link', 0, 1, '1');`;

const creationComment = () =>
  prisma.bugComment.findUniqueOrThrow({
    where: { id: 7 },
    select: { bugId: true, attachId: true, isPrivate: true, text: true },
  });
const decoyComment = () =>
  prisma.bugComment.findUniqueOrThrow({
    where: { id: 8 },
    select: { attachId: true, isPrivate: true },
  });

const duplicateComment = () =>
  prisma.bugComment.findUniqueOrThrow({
    where: { id: 9 },
    select: { attachId: true },
  });

describe('import: longdescs.extra_data links attachment-creation comments', () => {
  let fixture: Fixture;
  beforeEach(async () => {
    fixture = await loadBugzillaFixture();
    await fixtureSql(fixture.config, creationCommentSql);
  });
  afterEach(async () => {
    await fixture.drop();
  });

  it('imports type=5 numeric extra_data as BugComment.attachId, and only for that comment', async () => {
    await runFixtureImport(fixture.config);

    // The creation comment announces attachment 1 through the explicit relation.
    expect(await creationComment()).toMatchObject({
      bugId: 1,
      attachId: 1,
      isPrivate: false,
      text: 'Created attachment 1\nlog.txt\nlog',
    });

    // The same-text comment without extra_data gets NO link: the import must
    // never fall back to a text-prefix match.
    expect(await decoyComment()).toMatchObject({ attachId: null, isPrivate: false });
    expect((await duplicateComment()).attachId).toBeNull();
  });

  it('a later privacy flip hides the imported creation comment, not the same-text decoy', async () => {
    await runFixtureImport(fixture.config);

    // A local insider with edit rights flips attachment 1 private.
    const editor = await createUser({ email: 'iacl-editor@x.io' });
    const editbugs = await prisma.group.findUniqueOrThrow({ where: { name: 'editbugs' } });
    const insider = await prisma.group.findUniqueOrThrow({ where: { name: 'insider' } });
    await addToGroup(editor.id, editbugs.id);
    await addToGroup(editor.id, insider.id);

    await updateAttachment(1, editor.id, { isPrivate: true });

    // The creation comment follows its attachment private via the imported
    // BugComment.attachId relation...
    expect((await creationComment()).isPrivate).toBe(true);
    // ...while the decoy quoting the identical text stays public.
    expect((await decoyComment()).isPrivate).toBe(false);
  });

  it('marks a linked creation comment private when the source attachment is private', async () => {
    await fixtureSql(fixture.config, 'UPDATE attachments SET isprivate = 1 WHERE attach_id = 1');
    await runFixtureImport(fixture.config);

    expect(await creationComment()).toMatchObject({ attachId: 1, isPrivate: true });
  });
});
