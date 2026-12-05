import { ValidationError } from '../errors';

export interface EmailAttachment {
  filename: string;
  contentType: string;
  content: Buffer;
}

export interface ParsedEmail {
  /** Lower-cased From address, or null when the header is absent or empty. */
  from: string | null;
  subject: string;
  /** Message-ID without the surrounding angle brackets, or null. */
  messageId: string | null;
  /** Bug id from a `[Bug <id>]` subject prefix, or null. */
  bugId: number | null;
  /** `@field` name to the values supplied in order (a field may repeat). */
  fields: Record<string, string[]>;
  /**
   * Comment text: the body after the `@field` block, CRLF-normalized to LF
   * with a single trailing newline, or null when the body is empty.
   */
  comment: string | null;
  attachments: EmailAttachment[];
  /** Byte length of the message body text (the non-attachment text part). */
  bodyLength: number;
}

const FIELD_LINE = /^@([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)$/;
const CR = 0x0d;
const LF = 0x0a;

/** Value of `key=` in a media-type/parameter header, quotes handled. */
function headerParam(header: string | undefined, key: string): string | null {
  if (!header) return null;
  const m = new RegExp(`${key}=(?:"([^"]*)"|'([^']*)'|([^\\s;]+))`, 'i').exec(header);
  return m ? (m[1] ?? m[2] ?? m[3] ?? null) : null;
}

/** Byte offset and length of the first `\r\n\r\n` or `\n\n` separator, or null. */
function findHeaderBodySep(buf: Buffer): { start: number; len: number } | null {
  const crlf = buf.indexOf('\r\n\r\n');
  const lf = buf.indexOf('\n\n');
  if (crlf === -1 && lf === -1) return null;
  if (crlf === -1) return { start: lf, len: 2 };
  if (lf === -1) return { start: crlf, len: 4 };
  return crlf <= lf ? { start: crlf, len: 4 } : { start: lf, len: 2 };
}

/** Unfolds RFC 5322 header continuations and keeps the first value of each name. */
function parseHeaderBlock(headerBuf: Buffer): Record<string, string> {
  const lines = headerBuf.toString('latin1').split(/\r?\n/);
  const unfolded: string[] = [];
  for (const line of lines) {
    if ((line.startsWith(' ') || line.startsWith('\t')) && unfolded.length > 0)
      unfolded[unfolded.length - 1] += line;
    else unfolded.push(line);
  }
  const headers: Record<string, string> = {};
  for (const line of unfolded) {
    const i = line.indexOf(':');
    if (i === -1) continue;
    const name = line.slice(0, i).trim().toLowerCase();
    if (!(name in headers)) headers[name] = line.slice(i + 1).trim();
  }
  return headers;
}

/** Raw body bytes of each part of a multipart body; the closing delimiter stops it. */
function splitMultipartBytes(body: Buffer, boundary: string): Buffer[] {
  const delim = `--${boundary}`;
  const starts: number[] = [];
  let idx = body.indexOf(delim);
  while (idx !== -1) {
    if (idx === 0 || body[idx - 1] === LF) starts.push(idx);
    idx = body.indexOf(delim, idx + delim.length);
  }
  const parts: Buffer[] = [];
  for (let k = 0; k < starts.length; k++) {
    const end = starts[k] + delim.length;
    if (body[end] === 0x2d && body[end + 1] === 0x2d) break;
    let lineEnd = end;
    while (lineEnd < body.length && body[lineEnd] !== LF) lineEnd++;
    const contentStart = lineEnd + 1;
    const contentEnd = k + 1 < starts.length ? starts[k + 1] : body.length;
    parts.push(body.subarray(contentStart, contentEnd));
  }
  return parts;
}

function splitPart(part: Buffer): { headers: Record<string, string>; body: Buffer } {
  const sep = findHeaderBodySep(part);
  if (sep === null) return { headers: parseHeaderBlock(part), body: Buffer.alloc(0) };
  return {
    headers: parseHeaderBlock(part.subarray(0, sep.start)),
    body: part.subarray(sep.start + sep.len),
  };
}

function utf8RoundsTrip(buf: Buffer): boolean {
  return Buffer.byteLength(buf.toString('utf8'), 'utf8') === buf.length;
}

/**
 * Decodes message text honoring the part's charset; unmarked text is UTF-8
 * when valid and Latin-1 otherwise (8-bit mail must not be corrupted).
 */
function decodeText(buf: Buffer, contentType: string): string {
  const charset = (headerParam(contentType, 'charset') ?? '').toLowerCase();
  if (charset.startsWith('utf-8')) return buf.toString('utf8');
  if (charset.startsWith('iso-8859-1') || charset.startsWith('latin'))
    return buf.toString('latin1');
  return utf8RoundsTrip(buf) ? buf.toString('utf8') : buf.toString('latin1');
}

const QP_HEX: Record<number, number> = {};
for (const c of '0123456789abcdefABCDEF') QP_HEX[c.charCodeAt(0)] = parseInt(c, 16);

/** Byte-level quoted-printable decode: `=XX` escapes and soft line breaks. */
function decodeQuotedPrintable(buf: Buffer): Buffer {
  const out = Buffer.allocUnsafe(buf.length);
  let n = 0;
  for (let i = 0; i < buf.length; i++) {
    if (buf[i] !== 0x3d) {
      out[n++] = buf[i];
      continue;
    }
    if (buf[i + 1] === CR && buf[i + 2] === LF) {
      i += 2;
      continue;
    }
    if (buf[i + 1] === LF) {
      i += 1;
      continue;
    }
    const hi = QP_HEX[buf[i + 1]];
    const lo = QP_HEX[buf[i + 2]];
    if (hi !== undefined && lo !== undefined) {
      out[n++] = hi * 16 + lo;
      i += 2;
      continue;
    }
    out[n++] = 0x3d;
  }
  return out.subarray(0, n);
}

/** Drops the single line terminator that frames the last content line. */
function stripLineTerminator(buf: Buffer): Buffer {
  if (buf.length >= 2 && buf[buf.length - 2] === CR && buf[buf.length - 1] === LF)
    return buf.subarray(0, buf.length - 2);
  if (buf.length >= 1 && buf[buf.length - 1] === LF) return buf.subarray(0, buf.length - 1);
  return buf;
}

/** Decodes an attachment part body per its content-transfer-encoding. */
function decodeAttachmentBody(partBody: Buffer, cte: string): Buffer {
  // The CRLF/LF framing the final content line is dropped before decoding.
  const framed = stripLineTerminator(partBody);
  if (cte === 'base64') return Buffer.from(framed.toString('latin1').replace(/\s+/g, ''), 'base64');
  if (cte === 'quoted-printable') return decodeQuotedPrintable(framed);
  // 7bit / 8bit / binary / unmarked: the bytes are exact.
  return framed;
}

/**
 * Recursively collects a part's attachments and (nested) message text;
 * multipart parts are descended into, so multipart-in-multipart mail works.
 */
function collectParts(
  part: Buffer,
  textRef: { value: string | null; len: number },
  attachments: EmailAttachment[],
): void {
  const { headers, body } = splitPart(part);
  const partType = headers['content-type'] ?? '';
  const innerBoundary = headerParam(partType, 'boundary');
  if (partType.toLowerCase().startsWith('multipart/') && innerBoundary) {
    for (const sub of splitMultipartBytes(body, innerBoundary))
      collectParts(sub, textRef, attachments);
    return;
  }
  const disposition = headers['content-disposition'] ?? '';
  const isAttachment =
    /attachment/i.test(disposition) ||
    headerParam(partType, 'name') !== null ||
    headerParam(disposition, 'filename') !== null;
  if (isAttachment) {
    const filename =
      headerParam(disposition, 'filename') ?? headerParam(partType, 'name') ?? 'attachment';
    const cte = (headers['content-transfer-encoding'] ?? '').trim().toLowerCase();
    attachments.push({
      filename,
      contentType: partType.split(';')[0].trim(),
      content: decodeAttachmentBody(body, cte),
    });
  } else if (textRef.value === null) {
    const cte = (headers['content-transfer-encoding'] ?? '').trim().toLowerCase();
    textRef.value = decodeText(
      cte === 'quoted-printable' ? decodeQuotedPrintable(body) : body,
      partType,
    );
    textRef.len = body.length;
  }
}

/**
 * Parses a Bugzilla-style inbound email from raw bytes. The body opens with a
 * block of `@field = value` lines; the first line that is not a field line (or
 * the first blank line) ends the block, and the remainder is the comment text.
 * Multipart bodies carry the text in the first non-attachment part and the
 * attachments in their own parts (base64, quoted-printable, or exact raw
 * bytes for 7bit/8bit/binary). Headers may be folded; multipart parts may be
 * nested; text is decoded by charset (UTF-8 default, Latin-1 for 8-bit mail).
 */
export function parseEmailMessage(raw: Buffer): ParsedEmail {
  const sep = findHeaderBodySep(raw);
  if (sep === null) throw new ValidationError('malformed email: no header/body separator');
  const headers = parseHeaderBlock(raw.subarray(0, sep.start));
  const body = raw.subarray(sep.start + sep.len);

  const contentType = headers['content-type'] ?? '';
  const boundary = headerParam(contentType, 'boundary');
  const textRef: { value: string | null; len: number } = { value: null, len: 0 };
  const attachments: EmailAttachment[] = [];
  if (contentType.toLowerCase().startsWith('multipart/') && boundary) {
    for (const part of splitMultipartBytes(body, boundary))
      collectParts(part, textRef, attachments);
  } else {
    textRef.value = decodeText(body, contentType);
    textRef.len = body.length;
  }

  const normalized = (textRef.value ?? '').replace(/\r\n/g, '\n').replace(/\r/g, '\n');
  const lines = normalized.split('\n');
  const fields: Record<string, string[]> = {};
  let i = 0;
  while (i < lines.length) {
    const m = FIELD_LINE.exec(lines[i]);
    if (!m) break;
    const key = m[1];
    const arr = fields[key] ?? [];
    arr.push(m[2]);
    fields[key] = arr;
    i++;
  }
  // A single blank line is the field-block separator; extra blank lines stay
  // with the comment.
  if (lines[i] === '') i++;
  const comment = lines.slice(i).join('\n').replace(/\n+$/, '');
  const subject = headers['subject'] ?? '';
  const bugMatch = /^\[bug\s+(\d+)\]/i.exec(subject);
  const fromHeader = headers['from'] ?? '';
  const fromAngled = /<([^>]+)>/.exec(fromHeader);

  return {
    from: (fromAngled ? fromAngled[1] : fromHeader).trim().toLowerCase() || null,
    subject,
    messageId: (headers['message-id'] ?? '').replace(/^<|>$/g, '').trim() || null,
    bugId: bugMatch ? Number(bugMatch[1]) : null,
    fields,
    comment: comment.length > 0 ? `${comment}\n` : null,
    attachments,
    bodyLength: textRef.len,
  };
}
