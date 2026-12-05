import { htmlEscape } from './escape';

export type LongBugComment = {
  authorEmail: string;
  text: string;
};

export type LongBugAttachment = {
  filename: string;
  description: string;
  authorEmail: string;
  mimeType: string;
  size: number;
  isPatch: boolean;
  isObsolete: boolean;
};

export type LongBug = {
  id: number;
  summary: string;
  product: string;
  component: string;
  version: string;
  status: string;
  resolution: string | null;
  priority: string;
  severity: string;
  alias: string | null;
  hardware: string | null;
  os: string | null;
  reporterEmail: string | null;
  assigneeEmail: string | null;
  qaContactEmail: string | null;
  comments: LongBugComment[];
  attachments: LongBugAttachment[];
};

function fieldRow(label: string, value: string | null): string {
  if (value === null || value === '') return '';
  return `<tr><th>${htmlEscape(label)}</th><td>${htmlEscape(value)}</td></tr>`;
}

/**
 * Bugzilla's `buglist.cgi?format=long` as HTML: every visible field, comment,
 * and attachment's metadata for each bug (attachment bytes are never
 * rendered). All text is escaped; visibility filtering happens upstream.
 * Pass `truncatedTotal` (the pre-cap match count) when the list was capped so
 * the page says it shows a prefix, never the full set.
 */
export function buglistLongHtml(bugs: LongBug[], truncatedTotal?: number): string {
  const sections = bugs
    .map((bug) => {
      const rows = [
        fieldRow('Product', bug.product),
        fieldRow('Component', bug.component),
        fieldRow('Version', bug.version),
        fieldRow('Status', bug.status),
        fieldRow('Resolution', bug.resolution),
        fieldRow('Severity', bug.severity),
        fieldRow('Priority', bug.priority),
        fieldRow('Alias', bug.alias),
        fieldRow('Hardware', bug.hardware),
        fieldRow('OS', bug.os),
        fieldRow('Reporter', bug.reporterEmail),
        fieldRow('Assignee', bug.assigneeEmail),
        fieldRow('QA Contact', bug.qaContactEmail),
      ].join('');
      const comments = bug.comments
        .map(
          (comment) =>
            `<li><span class="author">${htmlEscape(comment.authorEmail)}</span> ${htmlEscape(comment.text)}</li>`,
        )
        .join('');
      const attachments = bug.attachments
        .map((attachment) => {
          const flags = [
            attachment.isPatch ? 'patch' : null,
            attachment.isObsolete ? 'obsolete' : null,
          ]
            .filter((flag): flag is string => flag !== null)
            .map((flag) => `<span class="flag">${htmlEscape(flag)}</span>`)
            .join(' ');
          const description =
            attachment.description === ''
              ? ''
              : ` <span class="description">${htmlEscape(attachment.description)}</span>`;
          return (
            `<li><span class="filename">${htmlEscape(attachment.filename)}</span> ` +
            `<span class="meta">${htmlEscape(attachment.mimeType)}, ${attachment.size}</span> ` +
            `<span class="author">${htmlEscape(attachment.authorEmail)}</span>${description}${flags ? ` ${flags}` : ''}</li>`
          );
        })
        .join('');
      return [
        '<section class="bug">',
        `<h2>Bug ${bug.id}</h2>`,
        `<p class="summary">${htmlEscape(bug.summary)}</p>`,
        `<table>${rows}</table>`,
        comments ? `<ul class="comments">${comments}</ul>` : '',
        attachments ? `<ul class="attachments">${attachments}</ul>` : '',
        '</section>',
      ].join('\n');
    })
    .join('\n');
  return [
    '<!doctype html>',
    '<html>',
    '<head><meta charset="utf-8"><title>Bug List</title></head>',
    '<body>',
    '<h1>Bug List</h1>',
    truncationNote(bugs.length, truncatedTotal),
    sections,
    '</body>',
    '</html>',
  ].join('\n');
}

/** Explicit indicator for a cap-truncated list; empty for a complete set. */
function truncationNote(shown: number, truncatedTotal: number | undefined): string {
  if (truncatedTotal === undefined || truncatedTotal <= shown) return '';
  return `<p class="truncated">Showing the first ${shown} of ${truncatedTotal} matching bugs (truncated at the max_search_results cap).</p>`;
}
