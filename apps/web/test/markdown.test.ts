import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import {
  appendQuotedReply,
  quoteCommentReply,
  renderCommentMarkdown,
} from '../../../packages/shared/src/comments';
import { Comment, CommentBody } from '../src/app/bugs/[id]/Comment';

const t = (key: string) => key;

function comment(overrides: Record<string, unknown> = {}) {
  return {
    id: 9,
    authorEmail: 'author@example.com',
    text: 'comment body',
    createdAt: '2026-01-01T00:00:00.000Z',
    isMarkdown: false,
    tags: [],
    collapsed: false,
    canTag: false,
    ...overrides,
  };
}

describe('sanitized Markdown rendering', () => {
  it('renders headings, emphasis, code, lists, and blockquotes as formatting', () => {
    const html = renderCommentMarkdown(
      '# Heading\n\n**bold** and *emphasis* with `code`\n\n- one\n- two\n\n> quoted',
    );

    expect(html).toContain('<h1>Heading</h1>');
    expect(html).toContain('<strong>bold</strong>');
    expect(html).toContain('<em>emphasis</em>');
    expect(html).toContain('<code>code</code>');
    expect(html).toContain('<ul>');
    expect(html).toContain('<li>one</li>');
    expect(html).toContain('<blockquote>');
  });

  it.each(['http://example.com/docs', 'https://example.com/docs'])(
    'keeps safe HTTP(S) link destinations: %s',
    (href) => {
      const html = renderCommentMarkdown(`[documentation](${href})`);

      expect(html).toContain(`<a href="${href}">documentation</a>`);
    },
  );

  it('escapes raw HTML instead of treating it as an allowed element', () => {
    const html = renderCommentMarkdown('<span class="raw">raw HTML</span>');

    expect(html).not.toContain('<span');
    expect(html).toContain('&lt;span class=&quot;raw&quot;&gt;raw HTML&lt;/span&gt;');
  });

  it('removes scripts and their executable contents', () => {
    const html = renderCommentMarkdown('safe\n\n<script>alert("xss")</script>');

    expect(html).toContain('safe');
    expect(html).not.toContain('<script');
    expect(html).not.toContain('alert("xss")');
  });

  it('strips event handlers and non-allowlisted element attributes', () => {
    const html = renderCommentMarkdown(
      '<img src="https://example.com/x.png" onerror="alert(1)" style="position:fixed">',
    );

    expect(html).not.toContain('<img');
    expect(html).not.toContain('onerror');
    expect(html).not.toContain('style=');
    expect(html).not.toContain('alert(1)');
  });

  it.each(['javascript:alert(1)', 'data:text/html,<script>alert(1)</script>'])(
    'does not emit a dangerous link destination: %s',
    (href) => {
      const html = renderCommentMarkdown(`[click](${href})`);

      expect(html).not.toContain('javascript:');
      expect(html).not.toContain('data:text/html');
      expect(html).not.toContain('<script');
      expect(html).toContain('click');
    },
  );

  it('strips DOM-clobbering id and name attributes from generated links', () => {
    const html = renderCommentMarkdown(
      '<a id="location" name="location" href="https://example.com">safe</a>',
    );

    expect(html).not.toContain('id=');
    expect(html).not.toContain('name=');
    expect(html).not.toContain('<a href="https://example.com">safe</a>');
    expect(html).toContain('safe');
  });
});

describe('link parser ReDoS resistance', () => {
  it('renders a 64k long unterminated link destination as plain text in bounded time', () => {
    const body = '[](' + 'a'.repeat(64 * 1024);

    expect(renderCommentMarkdown(body)).toBe(`<p>${body}</p>`);
  }, 2000);

  it('renders a 128k nested malformed destination (unterminated group) as plain text in bounded time', () => {
    const body = '[x](' + 'a'.repeat(64 * 1024) + '(' + 'a'.repeat(64 * 1024);

    expect(renderCommentMarkdown(body)).toBe(`<p>${body}</p>`);
  }, 2000);

  it('renders a 2MB run of opening brackets as plain text in bounded time', () => {
    const body = '['.repeat(2_000_000);

    expect(renderCommentMarkdown(body)).toBe(`<p>${body}</p>`);
  }, 2000);

  it('renders 1MB of malformed link input within a generous bound (linear, not quadratic)', () => {
    const body = '[](' + 'a'.repeat(1024 * 1024);

    expect(renderCommentMarkdown(body)).toBe(`<p>${body}</p>`);
  }, 60_000);

  it('still links a safe destination containing one level of nested parentheses', () => {
    const html = renderCommentMarkdown('[docs](http://example.com/a(b)/c)');

    expect(html).toContain('<a href="http://example.com/a(b)/c">docs</a>');
  });

  it('leaves a candidate with a dangling inner paren literal instead of linking', () => {
    const body = '[x](http://example.com/a(b)';

    expect(renderCommentMarkdown(body)).toBe(`<p>${body}</p>`);
  });
});

describe('Bugzilla-style quoted replies', () => {
  it('quotes every raw text line beneath the reply attribution', () => {
    const reply = quoteCommentReply('author@example.com', 7, 'first line\nsecond line');

    expect(reply).toBe(
      '(In reply to author@example.com from comment #7)\n> first line\n> second line',
    );
  });

  it('preserves blank lines in multiline comments', () => {
    const reply = quoteCommentReply('author@example.com', 2, 'first\n\nthird');

    expect(reply).toBe('(In reply to author@example.com from comment #2)\n> first\n> \n> third');
  });

  it('quotes an empty comment as one empty quote line', () => {
    const reply = quoteCommentReply('author@example.com', 1, '');

    expect(reply).toBe('(In reply to author@example.com from comment #1)\n> ');
  });

  it('appends a reply after existing composer text without discarding the draft', () => {
    const reply = quoteCommentReply('author@example.com', 3, 'original');

    expect(appendQuotedReply('draft in progress', reply)).toBe(
      'draft in progress\n\n(In reply to author@example.com from comment #3)\n> original',
    );
  });

  it('does not add leading blank lines to an empty composer', () => {
    const reply = quoteCommentReply('author@example.com', 3, 'original');

    expect(appendQuotedReply('', reply)).toBe(reply);
  });
});

describe('static comment presentation', () => {
  it('keeps plain comments in escaped preformatted text', () => {
    const html = renderToStaticMarkup(
      createElement(CommentBody, { text: '<img src=x onerror="alert(1)">', isMarkdown: false }),
    );

    expect(html).toBe('<pre>&lt;img src=x onerror=&quot;alert(1)&quot;&gt;</pre>');
  });

  it('renders sanitized formatting for Markdown comments without injected HTML', () => {
    const html = renderToStaticMarkup(
      createElement(CommentBody, {
        text: '## Heading\n\n**safe**\n\n<script>alert(1)</script>',
        isMarkdown: true,
      }),
    );

    expect(html).toContain('<h2>Heading</h2>');
    expect(html).toContain('<strong>safe</strong>');
    expect(html).not.toContain('<pre>');
    expect(html).not.toContain('<script');
    expect(html).not.toContain('alert(1)');
  });

  it('shows tag chips and a full-replacement tag editor to an authorized tagger', () => {
    const html = renderToStaticMarkup(
      createElement(Comment, {
        bugId: 4,
        index: 0,
        canEdit: false,
        comment: comment({ tags: ['obsolete', 'spam'], canTag: true }),
        t,
      }),
    );

    expect(html).toContain('>obsolete<');
    expect(html).toContain('>spam<');
    expect(html).toContain('name="tags"');
    expect(html).toContain('value="obsolete, spam"');
  });

  it('shows tags but no tag editor to a non-tagger', () => {
    const html = renderToStaticMarkup(
      createElement(Comment, {
        bugId: 4,
        index: 0,
        canEdit: false,
        comment: comment({ tags: ['spam'], canTag: false }),
        t,
      }),
    );

    expect(html).toContain('>spam<');
    expect(html).not.toContain('name="tags"');
  });

  it('uses native details markup that starts collapsed for a configured tag', () => {
    const html = renderToStaticMarkup(
      createElement(Comment, {
        bugId: 4,
        index: 0,
        canEdit: false,
        comment: comment({ tags: ['SPAM'], collapsed: true }),
        t,
      }),
    );

    expect(html).toContain('<details>');
    expect(html).toContain('<summary>');
    expect(html).not.toContain('<details open');
  });

  it('starts non-collapsed comments expanded while retaining native disclosure controls', () => {
    const html = renderToStaticMarkup(
      createElement(Comment, { bugId: 4, index: 0, canEdit: false, comment: comment(), t }),
    );

    expect(html).toContain('<details open="">');
    expect(html).toContain('<summary>');
  });
});
