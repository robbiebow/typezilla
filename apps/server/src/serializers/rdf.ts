import { utcTimestamp, xmlEscape } from './escape';

export interface RdfFeedInput {
  bugs: Record<string, unknown>[];
  /** Columns to expose as `bz:<column>` elements, in display order. */
  columns: string[];
  baseUrl: string;
  queryUrl: string;
  now?: Date;
}

/** A column name is only usable as an XML element name if it is simple. */
function elementName(column: string): boolean {
  return /^[a-zA-Z][a-zA-Z0-9_-]*$/.test(column);
}

/**
 * RDF feed for a bug list (`buglist.cgi?ctype=rdf`): one `bz:bug` per result with
 * `bz:id` and one `bz:<column>` element per displayed column, matching
 * `list.rdf.tmpl`. Non-element-safe column names (custom fields are safe) are skipped.
 */
export function rdfFeed({ bugs, columns, baseUrl, queryUrl, now }: RdfFeedInput): string {
  const root = baseUrl.replace(/\/$/, '');
  const entries = bugs
    .map((bug) => {
      const id = String(bug.id);
      const fields = columns
        .filter(elementName)
        .map((column) => {
          const value = bug[column];
          const text = Array.isArray(value) ? value.join(', ') : value;
          return `          <bz:${column}>${xmlEscape(text)}</bz:${column}>`;
        })
        .filter(Boolean)
        .join('\n');
      return [
        '      <li>',
        `        <bz:bug rdf:about="${xmlEscape(`${root}/bug/${id}`)}">`,
        `          <bz:id nc:parseType="Integer">${xmlEscape(id)}</bz:id>`,
        fields,
        '        </bz:bug>',
        '      </li>',
      ]
        .filter(Boolean)
        .join('\n');
    })
    .join('\n');

  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<RDF xmlns="http://www.w3.org/1999/02/22-rdf-syntax-ns#"',
    '     xmlns:rdf="http://www.w3.org/1999/02/22-rdf-syntax-ns#"',
    '     xmlns:bz="http://www.bugzilla.org/rdf#"',
    '     xmlns:nc="http://home.netscape.com/NC-rdf#">',
    `<bz:result rdf:about="${xmlEscape(queryUrl)}">`,
    `  <bz:installation rdf:resource="${xmlEscape(root)}/" />`,
    `  <bz:query_timestamp>${xmlEscape(utcTimestamp(now ?? new Date()))}</bz:query_timestamp>`,
    '  <bz:bugs>',
    '    <Seq>',
    entries,
    '    </Seq>',
    '  </bz:bugs>',
    '</bz:result>',
    '</RDF>',
  ]
    .filter(Boolean)
    .join('\n');
}
