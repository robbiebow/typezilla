import { utcTimestamp, xmlEscape } from './escape';

export interface AtomFeedInput {
  bugs: Record<string, unknown>[];
  title: string;
  /** Absolute URL of the HTML list this feed represents. */
  alternateUrl: string;
  /** Absolute URL of the feed itself. */
  selfUrl: string;
  /** Absolute site root, used for per-bug links. */
  baseUrl: string;
  now?: Date;
}

/**
 * Atom feed for a bug list (`buglist.cgi?ctype=atom`). Field rows mirror
 * Bugzilla's `list.atom.tmpl` (product, component, assignee, reporter, status,
 * resolution, priority, severity); every value is XML-escaped.
 */
export function atomFeed({
  bugs,
  title,
  alternateUrl,
  selfUrl,
  baseUrl,
  now,
}: AtomFeedInput): string {
  const updated =
    bugs.length > 0
      ? utcTimestamp(
          bugs
            .map((bug) => String(bug.updatedAt ?? ''))
            .sort()
            .at(-1) || (now ?? new Date()).toISOString(),
        )
      : utcTimestamp(now ?? new Date());
  const row = (label: string, value: unknown) =>
    `<tr><th>${xmlEscape(label)}</th><td>${xmlEscape(value)}</td></tr>`;
  const entries = bugs
    .map((bug) => {
      const id = String(bug.id);
      const href = `${baseUrl.replace(/\/$/, '')}/bug/${id}`;
      return [
        '  <entry>',
        `    <title>Bug ${xmlEscape(id)} - ${xmlEscape(bug.summary)}</title>`,
        `    <link rel="alternate" type="text/html" href="${xmlEscape(href)}"/>`,
        `    <id>${xmlEscape(href)}</id>`,
        `    <author><name>${xmlEscape(bug.reporterEmail ?? bug.assignee ?? '')}</name></author>`,
        `    <updated>${utcTimestamp(String(bug.updatedAt ?? now ?? new Date()))}</updated>`,
        '    <summary type="html">',
        `      <table>${row('Product', bug.product)}${row('Component', bug.component)}${row(
          'Assignee',
          bug.assignee,
        )}${row('Reporter', bug.reporterEmail)}${row('Status', bug.status)}${row(
          'Resolution',
          bug.resolution,
        )}${row('Priority', bug.priority)}${row('Severity', bug.severity)}</table>`,
        '    </summary>',
        '  </entry>',
      ].join('\n');
    })
    .join('\n');

  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<feed xmlns="http://www.w3.org/2005/Atom">',
    `  <title>${xmlEscape(title)}</title>`,
    `  <link rel="alternate" type="text/html" href="${xmlEscape(alternateUrl)}"/>`,
    `  <link rel="self" type="application/atom+xml" href="${xmlEscape(selfUrl)}"/>`,
    `  <updated>${updated}</updated>`,
    `  <id>${xmlEscape(selfUrl)}</id>`,
    entries,
    '</feed>',
  ]
    .filter(Boolean)
    .join('\n');
}
