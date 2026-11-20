/**
 * Bugzilla-5-style XML export serializer (element names follow Bugzilla's
 * `show_bug.cgi?ctype=xml` output). Pure: it only formats the rows handed to it.
 */

export interface XmlExportBug {
  id: number;
  shortDesc: string;
  status: string;
  resolution: string | null;
  priority: string;
  severity: string;
  reporter: string;
  assignedTo: string;
  /** ISO-8601 timestamp. */
  creationTs: string;
}

export interface XmlExportComment {
  id: number;
  who: string;
  /** ISO-8601 timestamp. */
  when: string;
  text: string;
  isPrivate: boolean;
}

export interface XmlExportAttachment {
  id: number;
  filename: string;
  mimeType: string;
  size: number;
  isObsolete: boolean;
  /** Private attachments are insider-only and exported with isprivate="1". */
  isPrivate?: boolean;
  attacher: string;
  /** ISO-8601 timestamp. */
  when: string;
}

export interface XmlExportActivity {
  id: number;
  who: string;
  /** ISO-8601 timestamp. */
  when: string;
  field: string;
  removed: string;
  added: string;
}

export interface XmlExportData {
  bug: XmlExportBug;
  comments: XmlExportComment[];
  attachments: XmlExportAttachment[];
  activity: XmlExportActivity[];
}

/**
 * Escapes the XML text-node metacharacters in user-controlled data, dropping
 * the control characters that are invalid in XML 1.0 (tab, LF and CR survive).
 */
export function escapeXml(value: string): string {
  return value
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

const el = (name: string, value: string) => `<${name}>${escapeXml(value)}</${name}>`;

/** Serializes one bug export as a complete XML document (prologue included). */
export function serializeBugExport(data: XmlExportData): string {
  const { bug, comments, attachments, activity } = data;
  const out: string[] = ['<?xml version="1.0" encoding="UTF-8"?>', '<bug>'];
  out.push('  ' + el('bug_id', String(bug.id)));
  out.push('  ' + el('short_desc', bug.shortDesc));
  out.push('  ' + el('bug_status', bug.status));
  if (bug.resolution !== null && bug.resolution !== '') out.push('  ' + el('resolution', bug.resolution));
  out.push('  ' + el('priority', bug.priority));
  out.push('  ' + el('bug_severity', bug.severity));
  out.push('  ' + el('reporter', bug.reporter));
  out.push('  ' + el('assigned_to', bug.assignedTo));
  out.push('  ' + el('creation_ts', bug.creationTs));
  for (const c of comments) {
    out.push(`  <long_desc isprivate="${c.isPrivate ? 1 : 0}">`);
    out.push('    ' + el('comment_id', String(c.id)));
    out.push('    ' + el('who', c.who));
    out.push('    ' + el('ts', c.when));
    out.push('    ' + el('thetext', c.text));
    out.push('  </long_desc>');
  }
  for (const a of attachments) {
    out.push(`  <attachment isprivate="${a.isPrivate ? 1 : 0}" isobsolete="${a.isObsolete ? 1 : 0}">`);
    out.push('    ' + el('attach_id', String(a.id)));
    out.push('    ' + el('filename', a.filename));
    out.push('    ' + el('mimetype', a.mimeType));
    out.push('    ' + el('size', String(a.size)));
    out.push('    ' + el('attacher', a.attacher));
    out.push('    ' + el('date', a.when));
    out.push('  </attachment>');
  }
  for (const h of activity) {
    out.push('  <activity>');
    out.push('    ' + el('who', h.who));
    out.push('    ' + el('when', h.when));
    out.push('    ' + el('field', h.field));
    out.push('    ' + el('removed', h.removed));
    out.push('    ' + el('added', h.added));
    out.push('  </activity>');
  }
  out.push('</bug>');
  return out.join('\n');
}
