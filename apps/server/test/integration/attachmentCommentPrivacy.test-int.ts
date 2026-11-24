/**
 * M1 gate 4, tester B (RED step): a privacy flip must retarget exactly the
 * attachment's OWN creation comment — not any comment that merely happens to
 * begin with the same "Created attachment <id>" text.
 *
 * Contract for the builder:
 *
 * 1. Flipping an attachment's privacy via `updateAttachment(id, editorId,
 *    { isPrivate })` must flip only the creation comment that was written by
 *    `createAttachment` for THAT attachment. An unrelated user comment that
 *    quotes the same "Created attachment <id>\n..." prefix must be left
 *    untouched, in both flip directions (public → private and private →
 *    public).
 * 2. The association between a creation comment and its attachment must be an
 *    EXPLICIT relation (BugComment.attachId), not a text-prefix match: the
 *    creation comment row carries the id of the attachment it announces.
 */
import { describe, expect, it } from 'vitest';
import { prisma } from '../../src/db';
import {
  createAttachment,
  updateAttachment,
} from '../../src/repositories/attachmentRepository';
import { addComment } from '../../src/repositories/commentRepository';
import {
  addToGroup,
  createGroupRow,
  createTaxonomy,
  createUser,
  insertBug,
} from '../helpers/fixtures';

const file = (filename: string, over: Record<string, unknown> = {}) => ({
  filename,
  mimeType: 'text/plain',
  content: Buffer.from(`content of ${filename}`),
  ...over,
});

/**
 * A bug with one attachment (`flipId`) whose creation comment exists, plus a
 * second unrelated attachment and a non-insider `commenter` who leaves a
 * comment that QUOTES the flip attachment's creation-comment prefix text.
 * `author` is an insider so privacy flips are authorized.
 */
async function decoyFixture(marker: string) {
  const taxonomy = await createTaxonomy(marker);
  const insiderGroup = await createGroupRow('insider');
  const author = await createUser({ email: `acp-author-${marker}@x.io` });
  await addToGroup(author.id, insiderGroup.id);
  const commenter = await createUser({ email: `acp-commenter-${marker}@x.io` });
  const bug = await insertBug(taxonomy, { summary: `${marker} comment privacy` });
  const flipId = await createAttachment(bug.id, author.email, {
    ...file(`flip-${marker}.bin`),
    description: `${marker} first take`,
  });
  const otherId = await createAttachment(bug.id, author.email, file(`other-${marker}.txt`));
  // An unrelated user comment that happens to start with the same
  // "Created attachment <flipId>" text as the real creation comment.
  await addComment(
    bug.id,
    commenter.email,
    `Created attachment ${flipId}\nflip-${marker}.bin\n${marker} quoted prefix, not a creation comment`,
  );
  return { bug, author, commenter, flipId, otherId };
}

describe('attachment privacy flip: creation comment targeting', () => {
  it('flips only the attachment’s own creation comment private, not an unrelated comment quoting the same prefix text', async () => {
    const { bug, author, commenter, flipId, otherId } = await decoyFixture('acp1');

    await updateAttachment(flipId, author.id, { isPrivate: true });

    // The attachment's own creation comment (authored by the attachment
    // author) follows the attachment private.
    const creation = await prisma.bugComment.findFirstOrThrow({
      where: {
        bugId: bug.id,
        authorEmail: author.email,
        text: { startsWith: `Created attachment ${flipId}\n` },
      },
    });
    expect(creation.isPrivate).toBe(true);

    // The unrelated user comment that merely quotes the same prefix text
    // stays public: the flip must not be a text match.
    const decoy = await prisma.bugComment.findFirstOrThrow({
      where: { bugId: bug.id, authorEmail: commenter.email },
    });
    expect(decoy.isPrivate).toBe(false);

    // The other attachment's creation comment is untouched (no over-reach).
    const otherCreation = await prisma.bugComment.findFirstOrThrow({
      where: { bugId: bug.id, text: { startsWith: `Created attachment ${otherId}\n` } },
    });
    expect(otherCreation.isPrivate).toBe(false);
  });

  it('records an explicit attachment relation on the creation comment row', async () => {
    const { bug, author, flipId } = await decoyFixture('acp2');

    const creation = await prisma.bugComment.findFirstOrThrow({
      where: { bugId: bug.id, text: { startsWith: `Created attachment ${flipId}\n` } },
    });

    // The creation comment must be tied to its attachment by an explicit
    // relation (BugComment.attachId), not by its text.
    expect((creation as { attachId?: number | null }).attachId).toBe(flipId);
  });

  it('flips only the attachment’s own creation comment public, not an unrelated private comment quoting the same prefix text', async () => {
    const taxonomy = await createTaxonomy('acp3');
    const insiderGroup = await createGroupRow('insider');
    const author = await createUser({ email: 'acp-author-acp3@x.io' });
    await addToGroup(author.id, insiderGroup.id);
    const commenter = await createUser({ email: 'acp-commenter-acp3@x.io' });
    await addToGroup(commenter.id, insiderGroup.id);
    const bug = await insertBug(taxonomy, { summary: 'acp3 comment privacy restore' });
    // A private attachment from birth; its creation comment starts private.
    const flipId = await createAttachment(bug.id, author.email, {
      ...file('flip-acp3.bin', { isPrivate: true }),
    });
    // An unrelated PRIVATE comment (by an insider) quoting the same creation-comment prefix.
    await addComment(
      bug.id,
      commenter.email,
      `Created attachment ${flipId}\nflip-acp3.bin\nacp3 quoted prefix, not a creation comment`,
      true,
      undefined,
      commenter.id,
    );

    await updateAttachment(flipId, author.id, { isPrivate: false });

    const creation = await prisma.bugComment.findFirstOrThrow({
      where: {
        bugId: bug.id,
        authorEmail: author.email,
        text: { startsWith: `Created attachment ${flipId}\n` },
      },
    });
    expect(creation.isPrivate).toBe(false);

    // The unrelated private comment keeps its own privacy: the restore flip
    // must not make someone else's private comment public.
    const decoy = await prisma.bugComment.findFirstOrThrow({
      where: { bugId: bug.id, authorEmail: commenter.email },
    });
    expect(decoy.isPrivate).toBe(true);
  });
});
