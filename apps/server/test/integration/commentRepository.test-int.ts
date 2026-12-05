/**
 * Contract for the builder (tasks 16-17):
 * `src/repositories/commentRepository.ts` exports
 * `listComments(bugId, query?)` -> `{ comments: BugComment[]; total: number }`.
 * `query` is `{ limit?, offset? }`, validated with `listCommentsQuerySchema`
 * (defaults limit=50, offset=0). Comments are ordered by id ascending;
 * `total` counts all comments on the bug regardless of paging.
 *
 * M4 tasks 13-14: `editComment(commentId, userId, patch: { text?, isPrivate? })` is also exported.
 * - Patch is validated with `editCommentSchema` (shared): `text` non-empty when present
 *   (Zod error or `ValidationError` on failure).
 * - Missing comment -> `NotFoundError`.
 * - Only the author may edit: the user's email must equal the comment's `authorEmail`,
 *   otherwise `ForbiddenError`.
 * - `isPrivate: true` additionally requires `canSeeComment(groupIds, true, insiderId)`
 *   (membership of the `insider` group), otherwise `ForbiddenError` and the row is unchanged.
 *   `isPrivate: false` and text-only edits need no insider membership.
 */
import { describe, expect, it } from 'vitest';
import { prisma } from '../../src/db';
import { ForbiddenError, NotFoundError, ValidationError } from '../../src/errors';
import { addComment, editComment, listComments } from '../../src/repositories/commentRepository';
import {
  addToGroup,
  createGroupRow,
  createTaxonomy,
  createUser,
  insertBug,
} from '../helpers/fixtures';

function makeBug(suffix: string) {
  return createTaxonomy(suffix).then(insertBug);
}

async function addComments(bugId: number, texts: string[]) {
  // Sequential on purpose: ids must follow insertion order.
  for (const text of texts) {
    await prisma.bugComment.create({ data: { bugId, authorEmail: 'r@x.io', text } });
  }
}

describe('listComments ordering and isolation (task 16)', () => {
  it('returns the bug comments in insertion order (ascending id)', async () => {
    const bug = await makeBug('1');
    await addComments(bug.id, ['one', 'two', 'three']);

    const { comments } = await listComments(bug.id);

    expect(comments.map((c) => c.text)).toEqual(['one', 'two', 'three']);
    expect(comments.map((c) => c.id)).toEqual([...comments.map((c) => c.id)].sort((a, b) => a - b));
  });

  it("does not return another bug's comments", async () => {
    const bug = await makeBug('1');
    const other = await makeBug('2');
    await addComments(bug.id, ['one', 'two']);
    await addComments(other.id, ['other']);
    await addComments(bug.id, ['three']);

    const { comments, total } = await listComments(bug.id);

    expect(comments.map((c) => c.text)).toEqual(['one', 'two', 'three']);
    expect(total).toBe(3);
  });

  it('returns an empty page and total 0 for a bug without comments', async () => {
    const bug = await makeBug('1');

    const result = await listComments(bug.id);

    expect(result).toEqual({ comments: [], total: 0 });
  });
});

describe('listComments pagination (task 17)', () => {
  it('returns comments 3 and 4 and total 5 for limit=2, offset=2', async () => {
    const bug = await makeBug('1');
    await addComments(bug.id, ['c1', 'c2', 'c3', 'c4', 'c5']);

    const { comments, total } = await listComments(bug.id, { limit: 2, offset: 2 });

    expect(comments.map((c) => c.text)).toEqual(['c3', 'c4']);
    expect(total).toBe(5);
  });

  it('returns the remaining comments when the page runs past the end', async () => {
    const bug = await makeBug('1');
    await addComments(bug.id, ['c1', 'c2', 'c3', 'c4', 'c5']);

    const { comments, total } = await listComments(bug.id, { limit: 2, offset: 4 });

    expect(comments.map((c) => c.text)).toEqual(['c5']);
    expect(total).toBe(5);
  });

  it('returns an empty page but the full total when offset is beyond the end', async () => {
    const bug = await makeBug('1');
    await addComments(bug.id, ['c1', 'c2', 'c3']);

    const { comments, total } = await listComments(bug.id, { limit: 2, offset: 10 });

    expect(comments).toEqual([]);
    expect(total).toBe(3);
  });

  it('applies the defaults (limit 50, offset 0) when no query is given', async () => {
    const bug = await makeBug('1');
    await addComments(
      bug.id,
      Array.from({ length: 51 }, (_, i) => `c${i + 1}`),
    );

    const { comments, total } = await listComments(bug.id);

    expect(comments).toHaveLength(50);
    expect(comments[0]!.text).toBe('c1');
    expect(total).toBe(51);
  });

  it('rejects an invalid query (limit over 250)', async () => {
    const bug = await makeBug('1');

    await expect(listComments(bug.id, { limit: 251 })).rejects.toThrow();
  });

  it('rejects a negative offset', async () => {
    const bug = await makeBug('1');

    await expect(listComments(bug.id, { offset: -1 })).rejects.toThrow();
  });
});

async function commentBy(email: string, over: { isPrivate?: boolean } = {}) {
  const bug = await makeBug('1');
  const comment = await prisma.bugComment.create({
    data: { bugId: bug.id, authorEmail: email, text: 'original', ...over },
  });
  return comment;
}

const reload = (id: number) => prisma.bugComment.findUniqueOrThrow({ where: { id } });

describe('editComment author check (task 13)', () => {
  it('lets the author edit the text and persists it', async () => {
    const author = await createUser();
    const comment = await commentBy(author.email);

    await editComment(comment.id, author.id, { text: 'edited' });

    expect((await reload(comment.id)).text).toBe('edited');
  });

  it('throws ForbiddenError for a user who is not the author and leaves the text unchanged', async () => {
    const author = await createUser();
    const other = await createUser();
    const comment = await commentBy(author.email);

    await expect(editComment(comment.id, other.id, { text: 'hijack' })).rejects.toBeInstanceOf(
      ForbiddenError,
    );
    expect((await reload(comment.id)).text).toBe('original');
  });

  it('throws NotFoundError for a missing comment', async () => {
    const author = await createUser();

    await expect(editComment(999_999, author.id, { text: 'x' })).rejects.toBeInstanceOf(
      NotFoundError,
    );
  });

  it('rejects an empty text and leaves the row unchanged', async () => {
    const author = await createUser();
    const comment = await commentBy(author.email);

    await expect(editComment(comment.id, author.id, { text: '' })).rejects.toThrow();
    expect((await reload(comment.id)).text).toBe('original');
  });
});

describe('editComment isPrivate permission (task 14)', () => {
  it('throws ForbiddenError when an author outside the insider group sets isPrivate true; row unchanged', async () => {
    await createGroupRow('insider');
    const author = await createUser();
    const comment = await commentBy(author.email);

    await expect(editComment(comment.id, author.id, { isPrivate: true })).rejects.toBeInstanceOf(
      ForbiddenError,
    );
    expect((await reload(comment.id)).isPrivate).toBe(false);
  });

  it('throws ForbiddenError for isPrivate true when no insider group exists', async () => {
    const author = await createUser();
    const comment = await commentBy(author.email);

    await expect(editComment(comment.id, author.id, { isPrivate: true })).rejects.toBeInstanceOf(
      ForbiddenError,
    );
  });

  it('lets an insider author set isPrivate true', async () => {
    const insider = await createGroupRow('insider');
    const author = await createUser();
    await addToGroup(author.id, insider.id);
    const comment = await commentBy(author.email);

    await editComment(comment.id, author.id, { isPrivate: true });

    expect((await reload(comment.id)).isPrivate).toBe(true);
  });

  it('lets an insider author set isPrivate false', async () => {
    const insider = await createGroupRow('insider');
    const author = await createUser();
    await addToGroup(author.id, insider.id);
    const comment = await commentBy(author.email, { isPrivate: true });

    await editComment(comment.id, author.id, { isPrivate: false });

    expect((await reload(comment.id)).isPrivate).toBe(false);
  });

  it('lets a non-insider author edit only the text', async () => {
    await createGroupRow('insider');
    const author = await createUser();
    const comment = await commentBy(author.email);

    await editComment(comment.id, author.id, { text: 'edited' });

    expect((await reload(comment.id)).text).toBe('edited');
  });

  it('lets an insider author edit text and isPrivate together', async () => {
    const insider = await createGroupRow('insider');
    const author = await createUser();
    await addToGroup(author.id, insider.id);
    const comment = await commentBy(author.email);

    await editComment(comment.id, author.id, { text: 'edited', isPrivate: true });

    expect(await reload(comment.id)).toMatchObject({ text: 'edited', isPrivate: true });
  });
});

describe('editComment empty patch', () => {
  it('throws ValidationError and leaves the comment unchanged', async () => {
    const author = await createUser();
    const comment = await commentBy(author.email);

    await expect(editComment(comment.id, author.id, {})).rejects.toBeInstanceOf(ValidationError);

    expect((await reload(comment.id)).text).toBe(comment.text);
  });
});

describe('addComment (M7 task 13)', () => {
  it('persists the comment and returns it', async () => {
    const bug = await makeBug('1');

    const c = await addComment(bug.id, 'me@x.io', 'hello');

    expect(c).toMatchObject({
      bugId: bug.id,
      authorEmail: 'me@x.io',
      text: 'hello',
      isPrivate: false,
    });
    expect(await prisma.bugComment.findUnique({ where: { id: c.id } })).not.toBeNull();
  });

  it('stores the isPrivate flag when an insider requests it', async () => {
    const bug = await makeBug('1');
    const insider = await createUser({ email: 'insider-cf@x.io' });
    const insiderGroup = await prisma.group.findFirst({ where: { name: 'insider' } });
    await addToGroup(insider.id, (insiderGroup ?? (await createGroupRow('insider'))).id);

    const c = await addComment(bug.id, insider.email, 'secret', true, undefined, insider.id);

    expect(c.isPrivate).toBe(true);
  });

  it('ignores isPrivate for non-insider and unknown callers', async () => {
    const bug = await makeBug('1');
    const outsider = await createUser({ email: 'outsider-cf@x.io' });

    const byOutsider = await addComment(
      bug.id,
      outsider.email,
      'secret2',
      true,
      undefined,
      outsider.id,
    );
    expect(byOutsider.isPrivate).toBe(false);

    const byUnknown = await addComment(bug.id, 'ghost@x.io', 'secret3', true);
    expect(byUnknown.isPrivate).toBe(false);
  });

  it('throws NotFoundError for a missing bug', async () => {
    await expect(addComment(9999, 'me@x.io', 'hi')).rejects.toBeInstanceOf(NotFoundError);
  });

  it('shows the new comment in listComments', async () => {
    const bug = await makeBug('1');

    await addComment(bug.id, 'me@x.io', 'hello');

    const { comments } = await listComments(bug.id);
    expect(comments.map((c) => c.text)).toEqual(['hello']);
  });
});
