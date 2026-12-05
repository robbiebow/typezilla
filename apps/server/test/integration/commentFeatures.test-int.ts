import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { buildApp } from '../../src/app';
import { prisma } from '../../src/db';
import { setSystemParameter } from '../../src/repositories/systemParameterRepository';
import {
  addToGroup,
  createApiKeyFor,
  createGroupRow,
  createTaxonomy,
  createUser,
  insertBug,
  type TestUser,
} from '../helpers/fixtures';

let app: ReturnType<typeof buildApp>;

beforeEach(() => {
  app = buildApp();
});

afterEach(async () => {
  await app.close();
});

type Actor = { user: TestUser; headers: { authorization: string } };

const envelope = (code: number) => ({ error: true, code, message: expect.any(String) });

async function actor(email?: string): Promise<Actor> {
  const user = await createUser(email ? { email } : {});
  const { key } = await createApiKeyFor(user);
  return { user, headers: { authorization: `ApiKey ${key}` } };
}

async function makeBug(suffix = 'comment-features') {
  return insertBug(await createTaxonomy(suffix));
}

function request(
  method: 'GET' | 'POST' | 'PUT',
  url: string,
  headers: Record<string, string>,
  payload?: object,
) {
  return app.inject({ method, url, headers, payload });
}

async function enableTagging(...members: TestUser[]) {
  const group = await createGroupRow('taggers');
  await setSystemParameter('comment_taggers_group', group.name);
  for (const member of members) await addToGroup(member.id, group.id);
  return group;
}

async function createComment(
  bugId: number,
  authorEmail: string,
  overrides: { text?: string; isPrivate?: boolean; workTime?: string } = {},
) {
  return prisma.bugComment.create({
    data: { bugId, authorEmail, text: 'original', ...overrides },
  });
}

const tagsFor = (commentId: number) =>
  prisma.bugCommentTag.findMany({ where: { commentId }, orderBy: { tag: 'asc' } });

describe('native Markdown comment contract', () => {
  it('defaults omitted isMarkdown to false on create and list responses', async () => {
    const author = await actor('markdown-default@example.com');
    const bug = await makeBug();

    const created = await request('POST', `/rest/bug/${bug.id}/comment`, author.headers, {
      text: 'plain',
    });
    const listed = await request('GET', `/rest/bug/${bug.id}/comment`, author.headers);

    expect(created.statusCode).toBe(201);
    expect(created.json()).toMatchObject({
      authorEmail: author.user.email,
      text: 'plain',
      isMarkdown: false,
    });
    expect(listed.json().data[0]).toMatchObject({ id: created.json().id, isMarkdown: false });
  });

  it('persists explicit isMarkdown=true and round-trips it through create and list', async () => {
    const author = await actor('markdown-create@example.com');
    const bug = await makeBug();

    const created = await request('POST', `/rest/bug/${bug.id}/comment`, author.headers, {
      text: '# Markdown',
      isMarkdown: true,
    });
    const listed = await request('GET', `/rest/bug/${bug.id}/comment`, author.headers);

    expect(created.statusCode).toBe(201);
    expect(created.json()).toMatchObject({ text: '# Markdown', isMarkdown: true });
    expect(listed.json().data[0]).toMatchObject({ id: created.json().id, isMarkdown: true });
  });

  it.each(['true', 1, null])(
    'rejects invalid create isMarkdown value %j without writing a comment',
    async (value) => {
      const author = await actor();
      const bug = await makeBug();

      const response = await request('POST', `/rest/bug/${bug.id}/comment`, author.headers, {
        text: 'must not persist',
        isMarkdown: value,
      });

      expect(response.statusCode).toBe(400);
      expect(response.json()).toEqual(envelope(400));
      expect(await prisma.bugComment.count({ where: { bugId: bug.id } })).toBe(0);
    },
  );

  it('adds a backward-compatible default-false column for existing rows', async () => {
    const bug = await makeBug();
    const existing = await createComment(bug.id, 'existing@example.com');

    const rows = await prisma.$queryRaw<Array<{ isMarkdown: boolean | number }>>`
      SELECT isMarkdown FROM BugComment WHERE id = ${existing.id}
    `;

    expect(rows).toHaveLength(1);
    expect(Number(rows[0]!.isMarkdown)).toBe(0);
  });

  it('lets the author toggle only isMarkdown and returns the persisted flag', async () => {
    const author = await actor('markdown-editor@example.com');
    const bug = await makeBug();
    const original = await createComment(bug.id, author.user.email);

    const edited = await request(
      'PUT',
      `/rest/bug/${bug.id}/comment/${original.id}`,
      author.headers,
      { isMarkdown: true },
    );
    const listed = await request('GET', `/rest/bug/${bug.id}/comment`, author.headers);

    expect(edited.statusCode).toBe(200);
    expect(edited.json()).toMatchObject({ id: original.id, text: 'original', isMarkdown: true });
    expect(listed.json().data[0]).toMatchObject({ id: original.id, isMarkdown: true });
  });

  it('rejects another user’s Markdown-only edit with 403 and leaves the row unchanged', async () => {
    const author = await actor('markdown-owner@example.com');
    const other = await actor('markdown-other@example.com');
    const bug = await makeBug();
    const original = await createComment(bug.id, author.user.email);

    const response = await request(
      'PUT',
      `/rest/bug/${bug.id}/comment/${original.id}`,
      other.headers,
      { isMarkdown: true },
    );
    const listed = await request('GET', `/rest/bug/${bug.id}/comment`, author.headers);

    expect(response.statusCode).toBe(403);
    expect(response.json()).toEqual(envelope(403));
    expect(listed.json().data[0]).toMatchObject({ text: 'original', isMarkdown: false });
  });

  it('rejects invalid edit isMarkdown before applying other scalar changes', async () => {
    const author = await actor('markdown-invalid-edit@example.com');
    const bug = await makeBug();
    const original = await createComment(bug.id, author.user.email);

    const response = await request(
      'PUT',
      `/rest/bug/${bug.id}/comment/${original.id}`,
      author.headers,
      { text: 'must not persist', isMarkdown: 'yes' },
    );

    expect(response.statusCode).toBe(400);
    expect(response.json()).toEqual(envelope(400));
    expect((await prisma.bugComment.findUniqueOrThrow({ where: { id: original.id } })).text).toBe(
      'original',
    );
  });

  it('preserves member-visible workTime on a Markdown edit response', async () => {
    const author = await actor('markdown-timer@example.com');
    const timers = await createGroupRow('timers');
    await setSystemParameter('timetrackinggroup', timers.name);
    await addToGroup(author.user.id, timers.id);
    const bug = await makeBug();
    const original = await createComment(bug.id, author.user.email, { workTime: '2.50' });

    const response = await request(
      'PUT',
      `/rest/bug/${bug.id}/comment/${original.id}`,
      author.headers,
      { isMarkdown: true },
    );

    expect(response.statusCode).toBe(200);
    expect(response.json()).toMatchObject({ isMarkdown: true, workTime: 2.5 });
  });

  it('keeps workTime redacted for a non-member on a Markdown edit response', async () => {
    const author = await actor('markdown-non-timer@example.com');
    await setSystemParameter('timetrackinggroup', 'timers');
    await createGroupRow('timers');
    const bug = await makeBug();
    const original = await createComment(bug.id, author.user.email, { workTime: '2.50' });

    const response = await request(
      'PUT',
      `/rest/bug/${bug.id}/comment/${original.id}`,
      author.headers,
      { isMarkdown: true },
    );

    expect(response.statusCode).toBe(200);
    expect(response.json()).toMatchObject({ isMarkdown: true, workTime: null });
  });
});

describe('tag moderation, authorization, and activity', () => {
  it('omits tag read-model fields while disabled and returns empty enabled state with collapsed=false', async () => {
    const viewer = await actor();
    const bug = await makeBug();
    const original = await createComment(bug.id, viewer.user.email);
    await prisma.bugCommentTag.create({ data: { commentId: original.id, tag: 'spam' } });
    await setSystemParameter('comment_taggers_group', '');

    const disabled = await request('GET', `/rest/bug/${bug.id}/comment`, viewer.headers);
    await enableTagging();
    const enabled = await request('GET', `/rest/bug/${bug.id}/comment`, viewer.headers);

    expect(disabled.json().data[0]).not.toHaveProperty('tags');
    expect(disabled.json().data[0]).not.toHaveProperty('collapsed');
    expect(disabled.json().data[0]).not.toHaveProperty('canTag');
    expect(enabled.json().data[0]).toMatchObject({ tags: ['spam'], canTag: false });

    const untagged = await createComment(bug.id, viewer.user.email, { text: 'no tags' });
    const withEmpty = await request('GET', `/rest/bug/${bug.id}/comment`, viewer.headers);
    expect(
      withEmpty.json().data.find((row: { id: number }) => row.id === untagged.id),
    ).toMatchObject({
      tags: [],
      collapsed: false,
      canTag: false,
    });
  });

  it('returns sorted tags to non-taggers without granting canTag', async () => {
    const viewer = await actor();
    await enableTagging();
    const bug = await makeBug();
    const original = await createComment(bug.id, viewer.user.email);
    await prisma.bugCommentTag.createMany({
      data: [
        { commentId: original.id, tag: 'zeta' },
        { commentId: original.id, tag: 'alpha' },
      ],
    });

    const response = await request('GET', `/rest/bug/${bug.id}/comment`, viewer.headers);

    expect(response.json().data[0]).toMatchObject({
      tags: ['alpha', 'zeta'],
      collapsed: false,
      canTag: false,
    });
  });

  it('grants canTag only to members of the configured tagger group', async () => {
    const viewer = await actor();
    await enableTagging(viewer.user);
    const bug = await makeBug();
    await createComment(bug.id, viewer.user.email);

    const response = await request('GET', `/rest/bug/${bug.id}/comment`, viewer.headers);

    expect(response.json().data[0]).toMatchObject({ tags: [], canTag: true });
  });

  it.each(['spam', 'obsolete'])(
    'matches configured collapse tag %s case-insensitively',
    async (tag) => {
      const viewer = await actor();
      await enableTagging();
      await setSystemParameter('collapsed_comment_tags', ' SpAm , ObSoLeTe ');
      const bug = await makeBug();
      const original = await createComment(bug.id, viewer.user.email);
      await prisma.bugCommentTag.create({
        data: { commentId: original.id, tag: tag.toUpperCase() },
      });

      const response = await request('GET', `/rest/bug/${bug.id}/comment`, viewer.headers);

      expect(response.json().data[0]).toMatchObject({ tags: [tag.toUpperCase()], collapsed: true });
    },
  );

  it.each([
    { patch: { text: 'cross-bug edit' }, initialTags: [] as string[] },
    { patch: { tags: ['spam'] }, initialTags: ['keep'] },
  ])(
    'returns 404 for a comment from another bug and changes nothing: $patch',
    async ({ patch, initialTags }) => {
      const editor = await actor('cross-bug-editor@example.com');
      await enableTagging(editor.user);
      const visibleBug = await makeBug('visible-bug');
      const otherBug = await makeBug('other-bug');
      const foreignComment = await createComment(otherBug.id, editor.user.email);
      for (const tag of initialTags) {
        await prisma.bugCommentTag.create({ data: { commentId: foreignComment.id, tag } });
      }

      const response = await request(
        'PUT',
        `/rest/bug/${visibleBug.id}/comment/${foreignComment.id}`,
        editor.headers,
        patch,
      );

      expect(response.statusCode).toBe(404);
      expect(response.json()).toEqual(envelope(404));
      expect(
        (await prisma.bugComment.findUniqueOrThrow({ where: { id: foreignComment.id } })).text,
      ).toBe('original');
      expect((await tagsFor(foreignComment.id)).map((row) => row.tag)).toEqual(initialTags);
      expect(
        await prisma.bugActivity.count({ where: { bugId: otherBug.id, field: 'comment_tag' } }),
      ).toBe(0);
    },
  );

  it('returns 404 instead of letting a non-insider tagger modify a private comment', async () => {
    const tagger = await actor('non-insider-tagger@example.com');
    await enableTagging(tagger.user);
    await createGroupRow('insider');
    const bug = await makeBug();
    const privateComment = await createComment(bug.id, 'private-author@example.com', {
      isPrivate: true,
    });
    await prisma.bugCommentTag.create({ data: { commentId: privateComment.id, tag: 'keep' } });

    const response = await request(
      'PUT',
      `/rest/bug/${bug.id}/comment/${privateComment.id}`,
      tagger.headers,
      { tags: ['spam'] },
    );

    expect(response.statusCode).toBe(404);
    expect(response.json()).toEqual(envelope(404));
    expect((await tagsFor(privateComment.id)).map((row) => row.tag)).toEqual(['keep']);
    expect(await prisma.bugActivity.count({ where: { bugId: bug.id, field: 'comment_tag' } })).toBe(
      0,
    );
  });

  it('records only actual additions and removals when a tagger retags another author’s public comment', async () => {
    const tagger = await actor('activity-tagger@example.com');
    await enableTagging(tagger.user);
    const bug = await makeBug();
    const original = await createComment(bug.id, 'different-author@example.com');
    await prisma.bugCommentTag.createMany({
      data: [
        { commentId: original.id, tag: 'keep' },
        { commentId: original.id, tag: 'remove' },
      ],
    });

    const response = await request(
      'PUT',
      `/rest/bug/${bug.id}/comment/${original.id}`,
      tagger.headers,
      { tags: ['keep', 'add'] },
    );
    await request('PUT', `/rest/bug/${bug.id}/comment/${original.id}`, tagger.headers, {
      tags: ['keep', 'add'],
    });
    const activity = await prisma.bugActivity.findMany({
      where: { bugId: bug.id, field: 'comment_tag' },
      select: { actorEmail: true, oldValue: true, newValue: true, isPrivate: true },
    });

    expect(response.statusCode).toBe(200);
    expect(response.json()).toMatchObject({ tags: ['keep', 'add'] });
    expect(activity).toHaveLength(2);
    expect(activity).toEqual(
      expect.arrayContaining([
        { actorEmail: tagger.user.email, oldValue: 'remove', newValue: null, isPrivate: false },
        { actorEmail: tagger.user.email, oldValue: null, newValue: 'add', isPrivate: false },
      ]),
    );
  });

  it('marks private-comment tag activity private so history is insider-only', async () => {
    const insider = await actor('insider-tagger@example.com');
    const outsider = await actor('history-outsider@example.com');
    await enableTagging(insider.user);
    const insiderGroup = await createGroupRow('insider');
    await addToGroup(insider.user.id, insiderGroup.id);
    const bug = await makeBug();
    const privateComment = await createComment(bug.id, 'private-author@example.com', {
      isPrivate: true,
    });

    const edited = await request(
      'PUT',
      `/rest/bug/${bug.id}/comment/${privateComment.id}`,
      insider.headers,
      { tags: ['obsolete'] },
    );
    const outsiderHistory = await request('GET', `/rest/bug/${bug.id}/history`, outsider.headers);
    const insiderHistory = await request('GET', `/rest/bug/${bug.id}/history`, insider.headers);

    expect(edited.statusCode).toBe(200);
    expect(
      outsiderHistory.json().data.filter((row: { field: string }) => row.field === 'comment_tag'),
    ).toEqual([]);
    expect(insiderHistory.json().data).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ field: 'comment_tag', oldValue: null, newValue: 'obsolete' }),
      ]),
    );
  });
});

describe('Bugzilla compatibility comment output', () => {
  it('adds only enabled tags to visible /rest/v1 comments while preserving private filtering', async () => {
    const viewer = await actor('compat-viewer@example.com');
    await setSystemParameter('comment_taggers_group', '');
    const bug = await makeBug();
    const publicComment = await createComment(bug.id, viewer.user.email, { text: 'public' });
    const privateComment = await createComment(bug.id, viewer.user.email, {
      text: 'private',
      isPrivate: true,
    });
    await prisma.bugCommentTag.createMany({
      data: [
        { commentId: publicComment.id, tag: 'spam' },
        { commentId: privateComment.id, tag: 'obsolete' },
      ],
    });

    const disabled = await request('GET', `/rest/v1/bug/${bug.id}/comment`, viewer.headers);
    await enableTagging();
    const response = await request('GET', `/rest/v1/bug/${bug.id}/comment`, viewer.headers);
    const comments = response.json().bugs[String(bug.id)].comments;

    const disabledComments = disabled.json().bugs[String(bug.id)].comments;
    expect(disabledComments).toHaveLength(1);
    expect(disabledComments[0]).not.toHaveProperty('tags');
    expect(response.statusCode).toBe(200);
    expect(comments).toHaveLength(1);
    expect(comments[0]).toMatchObject({ id: publicComment.id, text: 'public', tags: ['spam'] });
    expect(comments[0]).not.toHaveProperty('raw_text');
    expect(comments[0]).not.toHaveProperty('collapsed');
    expect(comments[0]).not.toHaveProperty('is_markdown');
  });
});

/**
 * M3 gate security warning: a non-insider could set isPrivate on a comment
 * (added or the first comment at bug creation). Bugzilla 5.2 ignores the flag
 * for users who cannot see private comments (can_user_see_private_comments):
 * the private action is never granted, so the author's own comment is stored
 * public and stays visible to them. Insiders are unchanged.
 */
describe('isPrivate is honored only for insiders (create and add)', () => {
  async function ensureInsiderGroup(): Promise<number> {
    const existing = await prisma.group.findFirst({ where: { name: 'insider' } });
    return (existing ?? (await createGroupRow('insider'))).id;
  }

  it('stores a non-insider added comment as public when isPrivate is requested', async () => {
    const author = await actor('nonins-add@example.com');
    const bug = await makeBug('nonins-add');
    await ensureInsiderGroup();

    const created = await request('POST', `/rest/bug/${bug.id}/comment`, author.headers, {
      text: 'secret?',
      isPrivate: true,
    });

    expect(created.statusCode).toBe(201);
    expect(created.json()).toMatchObject({ text: 'secret?', isPrivate: false });
    const stored = await prisma.bugComment.findFirst({ where: { bugId: bug.id } });
    expect(stored?.isPrivate).toBe(false);
    // The author's own comment must not be hidden from them.
    const listed = await request('GET', `/rest/bug/${bug.id}/comment`, author.headers);
    expect(listed.json().data).toHaveLength(1);
    expect(listed.json().data[0]).toMatchObject({ text: 'secret?' });
  });

  it('stores a non-insider created-bug first comment as public when commentIsPrivate is requested', async () => {
    const reporter = await actor('nonins-create@example.com');
    const t = await createTaxonomy('nonins-create');
    await ensureInsiderGroup();

    const res = await request('POST', '/rest/bug', reporter.headers, {
      summary: 'nonins create',
      productId: t.product.id,
      componentId: t.component.id,
      versionId: t.version.id,
      reporterEmail: reporter.user.email,
      description: 'desc',
      commentIsPrivate: true,
    });

    expect(res.statusCode).toBe(201);
    const stored = await prisma.bugComment.findFirst({ where: { bugId: res.json().id } });
    expect(stored).not.toBeNull();
    expect(stored?.isPrivate).toBe(false);
  });

  it('still stores an insider added comment as private', async () => {
    const insider = await actor('ins-add@example.com');
    await addToGroup(insider.user.id, await ensureInsiderGroup());
    const bug = await makeBug('ins-add');

    const created = await request('POST', `/rest/bug/${bug.id}/comment`, insider.headers, {
      text: 'insider secret',
      isPrivate: true,
    });

    expect(created.statusCode).toBe(201);
    expect(created.json()).toMatchObject({ isPrivate: true });
    const stored = await prisma.bugComment.findFirst({ where: { bugId: bug.id } });
    expect(stored?.isPrivate).toBe(true);
  });

  it('still stores an insider created-bug first comment as private', async () => {
    const insider = await actor('ins-create@example.com');
    await addToGroup(insider.user.id, await ensureInsiderGroup());
    const t = await createTaxonomy('ins-create');

    const res = await request('POST', '/rest/bug', insider.headers, {
      summary: 'insider create',
      productId: t.product.id,
      componentId: t.component.id,
      versionId: t.version.id,
      reporterEmail: insider.user.email,
      description: 'desc',
      commentIsPrivate: true,
    });

    expect(res.statusCode).toBe(201);
    const stored = await prisma.bugComment.findFirst({ where: { bugId: res.json().id } });
    expect(stored?.isPrivate).toBe(true);
  });
});
