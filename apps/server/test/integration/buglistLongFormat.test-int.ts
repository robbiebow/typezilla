/**
 * M4 buglist long format (`buglist.cgi?format=long`).
 *
 * Contract: GET /rest/buglist/long accepts the normal bug-list query and emits
 * HTML containing every visible field, comment and attachment's metadata for
 * each matching bug. It uses listBugs filtering/visibility, escapes all text,
 * never renders attachment bytes, and applies insider visibility to private
 * comments and attachments (including their metadata).
 */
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
  setControl,
} from '../helpers/fixtures';

let app: ReturnType<typeof buildApp>;
beforeEach(() => {
  app = buildApp();
});
afterEach(async () => {
  await app.close();
});

async function apiHeaders(user: { id: number }) {
  const { key } = await createApiKeyFor(user);
  return { authorization: `ApiKey ${key}` };
}

describe('GET /rest/buglist/long', () => {
  it('renders complete visible bug details, all comments, and escaped attachment metadata without attachment bytes', async () => {
    const t = await createTaxonomy('long-complete');
    const bug = await insertBug(t, {
      summary: 'Long <script>alert("x")</script> & details',
      status: 'RESOLVED',
      resolution: 'FIXED',
      severity: 'critical',
      priority: 'P1',
      reporterEmail: 'reporter-long@example.com',
      assigneeEmail: 'assignee-long@example.com',
      qaContactEmail: 'qa-long@example.com',
    });
    await prisma.bug.update({
      where: { id: bug.id },
      data: { alias: 'LONG-ALIAS', hardware: 'arm64', os: 'OS <One>' },
    });
    await prisma.bugComment.createMany({
      data: [
        { bugId: bug.id, authorEmail: 'first@example.com', text: 'First visible comment' },
        {
          bugId: bug.id,
          authorEmail: 'second@example.com',
          text: 'Visible <b>comment</b> & notes',
        },
      ],
    });
    await prisma.attachment.create({
      data: {
        bugId: bug.id,
        authorEmail: 'attachment@example.com',
        filename: 'trace<&>.txt',
        description: 'log "raw" & details',
        mimeType: 'text/plain',
        size: 29,
        content: Buffer.from('DO-NOT-RENDER-ATTACHMENT-BYTES'),
        isPatch: true,
        isObsolete: true,
      },
    });

    const res = await app.inject({
      method: 'GET',
      url: '/rest/buglist/long?quicksearch=' + encodeURIComponent('Long <script>'),
    });

    expect(res.statusCode).toBe(200);
    expect(res.headers['content-type']).toContain('text/html');
    expect(res.body).toContain(`Bug ${bug.id}`);
    expect(res.body).toContain(
      'Long &lt;script&gt;alert(&quot;x&quot;)&lt;/script&gt; &amp; details',
    );
    for (const visible of [
      'Plong-complete',
      'Complong-complete',
      'vlong-complete',
      'RESOLVED',
      'FIXED',
      'critical',
      'P1',
      'LONG-ALIAS',
      'arm64',
      'OS &lt;One&gt;',
      'reporter-long@example.com',
      'assignee-long@example.com',
      'qa-long@example.com',
      'first@example.com',
      'First visible comment',
      'second@example.com',
      'Visible &lt;b&gt;comment&lt;/b&gt; &amp; notes',
      'trace&lt;&amp;&gt;.txt',
      'log &quot;raw&quot; &amp; details',
      'attachment@example.com',
      'text/plain',
      '29',
      'patch',
      'obsolete',
    ]) {
      expect(res.body).toContain(visible);
    }
    expect(res.body).not.toContain('<script>alert("x")</script>');
    expect(res.body).not.toContain('Visible <b>comment</b>');
    expect(res.body).not.toContain('DO-NOT-RENDER-ATTACHMENT-BYTES');
  });

  it('applies quicksearch and boolean-chart filters through the normal bug-list query', async () => {
    const t = await createTaxonomy('long-filter');
    const match = await insertBug(t, { summary: 'long filter target', status: 'NEW' });
    const wrongStatus = await insertBug(t, {
      summary: 'long filter wrong status',
      status: 'RESOLVED',
    });
    await insertBug(t, { summary: 'unrelated bug', status: 'NEW' });
    const chart = encodeURIComponent(
      JSON.stringify([[{ field: 'status', operator: 'equals', value: 'NEW' }]]),
    );

    const res = await app.inject({
      method: 'GET',
      url: `/rest/buglist/long?quicksearch=${encodeURIComponent('long filter')}&chart=${chart}`,
    });

    expect(res.statusCode).toBe(200);
    expect(res.body).toContain(`Bug ${match.id}`);
    expect(res.body).toContain('long filter target');
    expect(res.body).not.toContain(`Bug ${wrongStatus.id}`);
    expect(res.body).not.toContain('long filter wrong status');
    expect(res.body).not.toContain('unrelated bug');
  });

  it('omits bugs excluded by product visibility and none of their comments or attachments', async () => {
    const t = await createTaxonomy('long-visible');
    const hiddenTaxonomy = await createTaxonomy('long-hidden');
    const hiddenGroup = await createGroupRow('long-hidden-group');
    await setControl(hiddenTaxonomy.product.id, hiddenGroup.id, {
      memberControl: 'Mandatory',
      otherControl: 'Mandatory',
    });
    const visible = await insertBug(t, { summary: 'long visibility visible' });
    const hidden = await insertBug(hiddenTaxonomy, { summary: 'long visibility hidden' });
    await prisma.bugComment.create({
      data: { bugId: hidden.id, authorEmail: 'hidden@example.com', text: 'HIDDEN-COMMENT-TEXT' },
    });
    await prisma.attachment.create({
      data: {
        bugId: hidden.id,
        authorEmail: 'hidden@example.com',
        filename: 'HIDDEN-ATTACHMENT-NAME.txt',
        description: 'hidden attachment',
        mimeType: 'text/plain',
        size: 6,
        content: Buffer.from('secret'),
      },
    });

    const res = await app.inject({
      method: 'GET',
      url: '/rest/buglist/long?quicksearch=' + encodeURIComponent('long visibility'),
    });

    expect(res.statusCode).toBe(200);
    expect(res.body).toContain(`Bug ${visible.id}`);
    expect(res.body).not.toContain(`Bug ${hidden.id}`);
    expect(res.body).not.toContain('long visibility hidden');
    expect(res.body).not.toContain('HIDDEN-COMMENT-TEXT');
    expect(res.body).not.toContain('HIDDEN-ATTACHMENT-NAME.txt');
  });

  it('renders bugs and comments beyond the default 50-row pages', async () => {
    const t = await createTaxonomy('long-pagination');
    for (let i = 0; i < 51; i += 1) {
      const bug = await insertBug(t, { summary: `long pagination ${i}` });
      if (i === 0) {
        await prisma.bugComment.createMany({
          data: Array.from({ length: 51 }, (_, comment) => ({
            bugId: bug.id,
            authorEmail: 'pages@example.com',
            text: `LONG-COMMENT-${comment}`,
          })),
        });
      }
    }

    const res = await app.inject({
      method: 'GET',
      url: '/rest/buglist/long?quicksearch=long%20pagination',
    });

    expect(res.statusCode).toBe(200);
    expect(res.body.match(/<h2>Bug /g)).toHaveLength(51);
    expect(res.body).toContain('LONG-COMMENT-50');
    // The complete set carries no truncation indicator.
    expect(res.body).not.toContain('truncated at the max_search_results cap');
  });

  it('caps the list at max_search_results and flags the output as truncated', async () => {
    await setSystemParameter('max_search_results', '2');
    const t = await createTaxonomy('long-cap');
    for (let i = 0; i < 4; i += 1) {
      const bug = await insertBug(t, { summary: `cap long ${i}` });
      await prisma.bugComment.create({
        data: { bugId: bug.id, authorEmail: `cap-${i}@example.com`, text: `CAP-COMMENT-${i}` },
      });
    }

    const res = await app.inject({
      method: 'GET',
      url: '/rest/buglist/long?quicksearch=cap%20long',
    });

    expect(res.statusCode).toBe(200);
    expect(res.body.match(/<h2>Bug /g)).toHaveLength(2);
    expect(res.body).toContain('CAP-COMMENT-0');
    expect(res.body).toContain('CAP-COMMENT-1');
    // The cap must stop work, not just trim: capped-out bugs' comments are never fetched.
    expect(res.body).not.toContain('CAP-COMMENT-2');
    expect(res.body).not.toContain('CAP-COMMENT-3');
    // Explicit indicator so the set is never claimed complete.
    expect(res.body).toContain('of 4 matching bugs');
    expect(res.body).toContain('truncated at the max_search_results cap');
  });

  it('hides private comment text and private attachment metadata from non-insiders but shows both to insiders', async () => {
    const t = await createTaxonomy('long-private');
    const bug = await insertBug(t, { summary: 'long private visibility' });
    const insiderGroup = await createGroupRow('insider');
    const insider = await createUser({ email: 'long-insider@example.com' });
    const outsider = await createUser({ email: 'long-outsider@example.com' });
    await addToGroup(insider.id, insiderGroup.id);
    await prisma.bugComment.createMany({
      data: [
        { bugId: bug.id, authorEmail: 'public@example.com', text: 'PUBLIC-COMMENT' },
        {
          bugId: bug.id,
          authorEmail: 'secret@example.com',
          text: 'PRIVATE-COMMENT-SECRET',
          isPrivate: true,
        },
      ],
    });
    await prisma.attachment.create({
      data: {
        bugId: bug.id,
        authorEmail: 'secret@example.com',
        filename: 'PRIVATE-ATTACHMENT-SECRET.txt',
        description: 'PRIVATE-DESCRIPTION-SECRET',
        mimeType: 'application/x-secret',
        size: 21,
        content: Buffer.from('PRIVATE-ATTACHMENT-BYTES'),
        isPrivate: true,
      },
    });

    const outsiderRes = await app.inject({
      method: 'GET',
      url: '/rest/buglist/long?quicksearch=' + encodeURIComponent('long private visibility'),
      headers: await apiHeaders(outsider),
    });
    const insiderRes = await app.inject({
      method: 'GET',
      url: '/rest/buglist/long?quicksearch=' + encodeURIComponent('long private visibility'),
      headers: await apiHeaders(insider),
    });

    expect(outsiderRes.statusCode).toBe(200);
    expect(outsiderRes.body).toContain('PUBLIC-COMMENT');
    for (const secret of [
      'PRIVATE-COMMENT-SECRET',
      'PRIVATE-ATTACHMENT-SECRET.txt',
      'PRIVATE-DESCRIPTION-SECRET',
      'application/x-secret',
      'PRIVATE-ATTACHMENT-BYTES',
    ]) {
      expect(outsiderRes.body).not.toContain(secret);
    }
    expect(insiderRes.statusCode).toBe(200);
    expect(insiderRes.body).toContain('PRIVATE-COMMENT-SECRET');
    expect(insiderRes.body).toContain('PRIVATE-ATTACHMENT-SECRET.txt');
    expect(insiderRes.body).toContain('PRIVATE-DESCRIPTION-SECRET');
    expect(insiderRes.body).not.toContain('PRIVATE-ATTACHMENT-BYTES');
  });
});
