/**
 * Bugzilla 5.2 DTD XML export serializer (`show.xml.tmpl`). Pure: it only
 * formats the rows handed to it. No `<activity>` is emitted: Bugzilla 5.2
 * exports comments and attachments, but not bug-history entries.
 */

export interface XmlExportFlag {
  id: number;
  typeId: number;
  name: string;
  status: string;
  setter: string;
  requestee: string | null;
}

export interface XmlExportBug {
  id: number;
  alias: string[];
  creationTs: string;
  shortDesc: string;
  deltaTs: string;
  reporterAccessible: boolean;
  cclistAccessible: boolean;
  classificationId: number;
  classification: string;
  product: string;
  component: string;
  version: string;
  platform: string;
  os: string;
  status: string;
  resolution: string | null;
  dupId: number | null;
  seeAlso: string[];
  bugFileLoc: string | null;
  whiteboard: string | null;
  keywords: string[];
  priority: string;
  severity: string;
  targetMilestone: string | null;
  dependsOn: number[];
  blocks: number[];
  everconfirmed: boolean;
  reporter: string;
  reporterName: string;
  assignedTo: string;
  assignedToName: string;
  cc: string[];
  estimatedTime: number | null;
  remainingTime: number | null;
  actualTime: number | null;
  deadline: string | null;
  qaContact: string | null;
  qaContactName: string;
  votes: number | null;
  groups: Array<{ id: number; name: string }>;
  flags: XmlExportFlag[];
  commentSortOrder: string | null;
}

export interface XmlExportComment {
  id: number;
  count: number;
  attachId: number | null;
  who: string;
  whoName: string;
  /** ISO-8601 timestamp. */
  when: string;
  workTime: number | null;
  text: string;
  isPrivate: boolean;
}

export interface XmlExportAttachment {
  id: number;
  isObsolete: boolean;
  isPatch: boolean;
  isPrivate: boolean;
  /** ISO-8601 timestamp. */
  when: string;
  /** ISO-8601 timestamp. */
  deltaTs: string;
  desc: string;
  filename: string;
  mimeType: string;
  size: number;
  attacher: string;
  attacherName: string;
  content: Buffer | null;
  flags: XmlExportFlag[];
}

export interface XmlExportData {
  urlbase: string;
  maintainer: string;
  exporter: string | null;
  bug: XmlExportBug;
  comments: XmlExportComment[];
  attachments: XmlExportAttachment[];
  customFields: Array<{ name: string; value: string }>;
}

/**
 * Escapes the XML text-node metacharacters in user-controlled data, dropping
 * the control characters that are invalid in XML 1.0 (tab, LF and CR survive).
 */
export function escapeXml(value: string): string {
  return (
    value
      // biome-ignore lint/suspicious/noControlCharactersInRegex: XML 1.0 forbids control chars; strip them from exported text
      .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
  );
}

/** Escapes user-controlled data for use inside a double-quoted XML attribute. */
function escapeAttribute(value: string): string {
  return escapeXml(value).replace(/"/g, '&quot;');
}

const el = (name: string, value: string) => `<${name}>${escapeXml(value)}</${name}>`;

const boolAttr = (v: boolean) => (v ? '1' : '0');

function formatTimestamp(ts: string): string {
  const d = new Date(ts);
  const p = (n: number) => String(n).padStart(2, '0');
  const yyyy = d.getUTCFullYear();
  const mm = p(d.getUTCMonth() + 1);
  const dd = p(d.getUTCDate());
  const hh = p(d.getUTCHours());
  const mi = p(d.getUTCMinutes());
  const ss = p(d.getUTCSeconds());
  return `${yyyy}-${mm}-${dd} ${hh}:${mi}:${ss} +0000`;
}

function formatTime(n: number): string {
  return n.toFixed(2);
}

function formatDate(value: string): string {
  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) return value;
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return value;
  return d.toISOString().slice(0, 10);
}

function personTag(name: string, email: string, personName: string): string {
  const attr = personName ? ` name="${escapeAttribute(personName)}"` : '';
  return `<${name}${attr}>${escapeXml(email)}</${name}>`;
}

function flagTag(flag: XmlExportFlag): string {
  const requestee =
    flag.status === '?' && flag.requestee ? ` requestee="${escapeAttribute(flag.requestee)}"` : '';
  return `<flag name="${escapeAttribute(flag.name)}" id="${flag.id}" type_id="${flag.typeId}" status="${escapeAttribute(flag.status)}" setter="${escapeAttribute(flag.setter)}"${requestee} />`;
}

/** Serializes one bug export as a complete XML document (prologue included). */
export function serializeBugExport(data: XmlExportData): string {
  const { bug, comments, attachments, customFields } = data;
  const out: string[] = [
    '<?xml version="1.0" encoding="UTF-8" standalone="yes" ?>',
    `<!DOCTYPE bugzilla SYSTEM "${escapeAttribute(data.urlbase)}page.cgi?id=bugzilla.dtd">`,
  ];
  const exporter = data.exporter ? ` exporter="${escapeAttribute(data.exporter)}"` : '';
  out.push(
    `<bugzilla version="5.2" urlbase="${escapeAttribute(data.urlbase)}" maintainer="${escapeAttribute(data.maintainer)}"${exporter}>`,
  );
  out.push('  <bug>');
  out.push('    ' + el('bug_id', String(bug.id)));
  for (const alias of bug.alias) out.push('    ' + el('alias', alias));
  out.push('    ' + el('creation_ts', formatTimestamp(bug.creationTs)));
  out.push('    ' + el('short_desc', bug.shortDesc));
  out.push('    ' + el('delta_ts', formatTimestamp(bug.deltaTs)));
  out.push('    ' + el('reporter_accessible', bug.reporterAccessible ? '1' : '0'));
  out.push('    ' + el('cclist_accessible', bug.cclistAccessible ? '1' : '0'));
  out.push('    ' + el('classification_id', String(bug.classificationId)));
  out.push('    ' + el('classification', bug.classification));
  out.push('    ' + el('product', bug.product));
  out.push('    ' + el('component', bug.component));
  out.push('    ' + el('version', bug.version));
  out.push('    ' + el('rep_platform', bug.platform));
  out.push('    ' + el('op_sys', bug.os));
  out.push('    ' + el('bug_status', bug.status));
  if (bug.resolution) out.push('    ' + el('resolution', bug.resolution));
  if (bug.dupId !== null && bug.dupId !== undefined)
    out.push('    ' + el('dup_id', String(bug.dupId)));
  for (const see of bug.seeAlso) out.push('    ' + el('see_also', see));
  if (bug.bugFileLoc) out.push('    ' + el('bug_file_loc', bug.bugFileLoc));
  if (bug.whiteboard) out.push('    ' + el('status_whiteboard', bug.whiteboard));
  for (const kw of bug.keywords) out.push('    ' + el('keywords', kw));
  out.push('    ' + el('priority', bug.priority));
  out.push('    ' + el('bug_severity', bug.severity));
  if (bug.targetMilestone) out.push('    ' + el('target_milestone', bug.targetMilestone));
  for (const id of bug.dependsOn) out.push('    ' + el('dependson', String(id)));
  for (const id of bug.blocks) out.push('    ' + el('blocked', String(id)));
  out.push('    ' + el('everconfirmed', bug.everconfirmed ? '1' : '0'));
  out.push('    ' + personTag('reporter', bug.reporter, bug.reporterName));
  out.push('    ' + personTag('assigned_to', bug.assignedTo, bug.assignedToName));
  for (const cc of bug.cc) out.push('    ' + el('cc', cc));
  if (bug.estimatedTime !== null && bug.estimatedTime !== undefined)
    out.push('    ' + el('estimated_time', formatTime(bug.estimatedTime)));
  if (bug.remainingTime !== null && bug.remainingTime !== undefined)
    out.push('    ' + el('remaining_time', formatTime(bug.remainingTime)));
  if (bug.actualTime !== null && bug.actualTime !== undefined)
    out.push('    ' + el('actual_time', formatTime(bug.actualTime)));
  if (bug.deadline) out.push('    ' + el('deadline', formatDate(bug.deadline)));
  if (bug.qaContact) out.push('    ' + personTag('qa_contact', bug.qaContact, bug.qaContactName));
  for (const cf of customFields) {
    if (!cf.value) continue;
    out.push('    ' + el(cf.name, cf.value));
  }
  if (bug.votes !== null && bug.votes !== undefined)
    out.push('    ' + el('votes', String(bug.votes)));
  for (const g of bug.groups) out.push(`    <group id="${g.id}">${escapeXml(g.name)}</group>`);
  for (const flag of bug.flags) out.push('    ' + flagTag(flag));
  if (bug.commentSortOrder) out.push('    ' + el('comment_sort_order', bug.commentSortOrder));
  for (const c of comments) {
    out.push(`    <long_desc isprivate="${boolAttr(c.isPrivate)}">`);
    out.push('      ' + el('commentid', String(c.id)));
    out.push('      ' + el('comment_count', String(c.count)));
    if (c.attachId !== null && c.attachId !== undefined && c.attachId !== 0) {
      out.push('      ' + el('attachid', String(c.attachId)));
    }
    out.push('      ' + personTag('who', c.who, c.whoName));
    out.push('      ' + el('bug_when', formatTimestamp(c.when)));
    if (c.workTime !== null && c.workTime !== undefined && c.workTime !== 0) {
      out.push('      ' + el('work_time', formatTime(c.workTime)));
    }
    out.push('      ' + el('thetext', c.text));
    out.push('    </long_desc>');
  }
  for (const a of attachments) {
    out.push(
      `    <attachment isobsolete="${boolAttr(a.isObsolete)}" ispatch="${boolAttr(a.isPatch)}" isprivate="${boolAttr(a.isPrivate)}">`,
    );
    out.push('      ' + el('attachid', String(a.id)));
    out.push('      ' + el('date', formatTimestamp(a.when)));
    out.push('      ' + el('delta_ts', formatTimestamp(a.deltaTs)));
    out.push('      ' + el('desc', a.desc));
    out.push('      ' + el('filename', a.filename));
    out.push('      ' + el('type', a.mimeType));
    out.push('      ' + el('size', String(a.size)));
    out.push('      ' + personTag('attacher', a.attacher, a.attacherName));
    if (a.content) out.push(`      <data encoding="base64">${a.content.toString('base64')}</data>`);
    for (const flag of a.flags) out.push('      ' + flagTag(flag));
    out.push('    </attachment>');
  }
  out.push('  </bug>');
  out.push('</bugzilla>');
  return out.join('\n');
}
