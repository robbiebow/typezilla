import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { expect, it } from 'vitest';
import { Comment } from '../src/app/bugs/[id]/Comment';

const translations: Record<string, string> = {
  'bug.reply': 'Reply',
  'bug.commentSummary': 'Comment {index} by {author}',
};

function t(key: string, params: Record<string, string | number> = {}) {
  if (key === 'bug.commentMeta') {
    return `Comment ${params.index} by ${params.author} on ${params.date}`;
  }
  return Object.entries(params).reduce(
    (text, [name, value]) => text.replace(`{${name}}`, String(value)),
    translations[key] ?? key,
  );
}

it('structures the comment header while preserving reply and sanitized body markup', () => {
  const html = renderToStaticMarkup(
    createElement(Comment, {
      bugId: 4,
      index: 0,
      canEdit: false,
      comment: {
        id: 9,
        authorEmail: 'author@example.com',
        text: '<img src=x onerror="alert(1)">',
        createdAt: '2026-01-01T00:00:00.000Z',
        isMarkdown: false,
      },
      t,
    }),
  );

  expect(html).toContain('<article class="comment" id="comment-1">');
  expect(html).toContain('<header class="comment-header">');
  expect(html).toContain('<span class="comment-author">author@example.com</span>');
  expect(html).toContain('<time dateTime="2026-01-01T00:00:00.000Z">');
  expect(html).toContain('<a class="comment-permalink" href="#comment-1">');
  expect(html).toContain('<a class="comment-reply" href="?reply=1">Reply</a>');
  expect(html).toContain('<pre>&lt;img src=x onerror=&quot;alert(1)&quot;&gt;</pre>');
});
