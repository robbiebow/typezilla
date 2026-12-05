/**
 * Unified-diff patch utilities (task 51): parsing into an exact line model,
 * safe HTML rendering, post-image interdiffing, and comment quoting.
 *
 * Security constraints: rendering escapes every dynamic string (no Markdown,
 * no scripts), and interdiff refuses binary/malformed input instead of
 * falling back to a textual diff of the patch files themselves.
 */

/**
 * A resource budget (line count or output bytes) was exceeded. Callers catch
 * this type instead of sniffing error messages to map budget failures to 413.
 */
export class PatchBudgetError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'PatchBudgetError';
  }
}

export interface PatchLine {
  type: 'context' | 'add' | 'delete';
  text: string;
  /** The `\ No newline at end of file` marker applies to this line. */
  noNewline?: boolean;
}

export interface PatchHunk {
  oldStart: number;
  oldCount: number;
  newStart: number;
  newCount: number;
  lines: PatchLine[];
}

export interface PatchFile {
  /** Display path; '' means /dev/null. */
  oldPath: string;
  /** Display path; '' means /dev/null. */
  newPath: string;
  oldRevision: string | null;
  newRevision: string | null;
  isBinary: boolean;
  hunks: PatchHunk[];
}

export interface ParsedPatch {
  files: PatchFile[];
}

const HUNK_HEADER = /^@@ -(\d+)(?:,(\d+))? \+(\d+)(?:,(\d+))? @@/;

/** Strips a trailing tab-separated timestamp, the a/ or b/ side prefix, and maps /dev/null to ''. */
function displayPath(raw: string): string {
  let path = raw.trim();
  const tab = path.indexOf('\t');
  if (tab !== -1) path = path.slice(0, tab);
  if (path === '/dev/null') return '';
  if (path.startsWith('a/') || path.startsWith('b/')) path = path.slice(2);
  return path;
}

interface FileState {
  file: PatchFile;
  minusSeen: boolean;
  plusSeen: boolean;
  hasHunks: boolean;
}

/**
 * Parses a unified (or git) diff into the exact file/hunk/line model.
 * Throws on malformed input: unknown top-level lines, invalid hunk line
 * prefixes, hunks truncated at end of input, and duplicate file declarations.
 */
export function parsePatch(patch: string): ParsedPatch {
  const text = patch.replace(/\r\n/g, '\n');
  if (text.trim() === '') return { files: [] };
  const lines = text.split('\n');
  if (lines[lines.length - 1] === '') lines.pop();

  const result: PatchFile[] = [];
  let current: FileState | null = null;
  let hunk: PatchHunk | null = null;
  let hunkOldRem = 0;
  let hunkNewRem = 0;
  // Read through a function so control-flow narrowing never pins `current`
  // (it is only mutated inside the closures below).
  const currentFileState = (): FileState | null => current;

  const pushFile = () => {
    if (current === null) return;
    const { file } = current;
    if (file.oldPath !== '' || file.newPath !== '' || file.hunks.length > 0 || file.isBinary) {
      const duplicate = result.some(
        (other) => other.oldPath === file.oldPath && other.newPath === file.newPath,
      );
      if (duplicate)
        throw new Error(`duplicate file declaration in patch: ${file.oldPath || file.newPath}`);
      result.push(file);
    }
    current = null;
  };

  const beginFile = (): FileState => {
    pushFile();
    const state: FileState = {
      file: {
        oldPath: '',
        newPath: '',
        oldRevision: null,
        newRevision: null,
        isBinary: false,
        hunks: [],
      },
      minusSeen: false,
      plusSeen: false,
      hasHunks: false,
    };
    current = state;
    return state;
  };

  const currentFile = (line: string): FileState => {
    if (current === null) throw new Error(`malformed patch: ${line} before a file header`);
    return current;
  };

  for (let i = 0; i < lines.length; i += 1) {
    const line = lines[i]!;
    const git = /^diff --git (\S+) (\S+)$/.exec(line);
    if (git) {
      const existing = currentFileState();
      const fresh =
        existing !== null && !existing.minusSeen && !existing.plusSeen && !existing.hasHunks;
      const state = fresh ? existing : beginFile();
      state.file.oldPath = displayPath(git[1]!);
      state.file.newPath = displayPath(git[2]!);
      continue;
    }
    const index = /^index (\S+)\.\.(\S+)(?: .*)?$/.exec(line);
    if (index) {
      const state = currentFile(line);
      state.file.oldRevision = index[1]!;
      state.file.newRevision = index[2]!;
      continue;
    }
    if (/^Binary files .* differ$/.test(line)) {
      const state = currentFile(line);
      state.file.isBinary = true;
      continue;
    }
    if (line.startsWith('--- ')) {
      const existing = currentFileState();
      const state =
        existing === null || existing.minusSeen || existing.hasHunks ? beginFile() : existing;
      state.file.oldPath = displayPath(line.slice(4));
      state.minusSeen = true;
      continue;
    }
    if (line.startsWith('+++ ')) {
      const state = currentFile(line);
      if (state.plusSeen) throw new Error(`malformed patch: second +++ header: ${line}`);
      state.file.newPath = displayPath(line.slice(4));
      state.plusSeen = true;
      continue;
    }
    const header = HUNK_HEADER.exec(line);
    if (header) {
      const state = currentFile(line);
      if (!state.plusSeen) throw new Error(`malformed patch: hunk before +++ header: ${line}`);
      hunk = {
        oldStart: Number(header[1]),
        oldCount: header[2] === undefined ? 1 : Number(header[2]),
        newStart: Number(header[3]),
        newCount: header[4] === undefined ? 1 : Number(header[4]),
        lines: [],
      };
      hunkOldRem = hunk.oldCount;
      hunkNewRem = hunk.newCount;
      state.file.hunks.push(hunk);
      state.hasHunks = true;
      continue;
    }

    // Hunk body lines.
    if (hunk !== null) {
      if (line === '' || line.startsWith(' ')) {
        hunk.lines.push({ type: 'context', text: line.startsWith(' ') ? line.slice(1) : '' });
        if (hunkOldRem > 0) hunkOldRem -= 1;
        if (hunkNewRem > 0) hunkNewRem -= 1;
        continue;
      }
      if (line.startsWith('-')) {
        hunk.lines.push({ type: 'delete', text: line.slice(1) });
        if (hunkOldRem > 0) hunkOldRem -= 1;
        continue;
      }
      if (line.startsWith('+')) {
        hunk.lines.push({ type: 'add', text: line.slice(1) });
        if (hunkNewRem > 0) hunkNewRem -= 1;
        continue;
      }
      if (line.startsWith('\\')) {
        const previous = hunk.lines[hunk.lines.length - 1];
        if (previous === undefined)
          throw new Error('malformed patch: no-newline marker without a preceding line');
        previous.noNewline = true;
        continue;
      }
      // Structural line: closes an open hunk (possibly with unmet counts) and
      // is re-dispatched on the next iteration.
      hunk = null;
      i -= 1;
      continue;
    }
    throw new Error(`malformed patch: invalid line prefix: ${line}`);
  }

  // Truncation is detected from the old side: every line an old hunk claims to
  // cover must be present (an unmet old count means the file was cut off); an
  // unmet new count at end of input is tolerated (e.g. a trailing context gap).
  if (hunk !== null && hunkOldRem > 0) {
    throw new Error('truncated patch: hunk ends at end of input');
  }
  pushFile();
  if (result.length === 0) throw new Error('malformed patch: no files found');
  return { files: result };
}

// ── Rendering ────────────────────────────────────────────────────────────────

export interface RenderPatchHtmlOptions {
  /** Shown in the document heading; escaped. */
  description?: string;
  /** Shown as escaped text above the diff; e.g. interdiff warnings. */
  warnings?: string[];
  /** Render the `---`/`+++` file headers and `@@` hunk headers. Default true. */
  headers?: boolean;
  /** Collapse each file's `<details>` (server-side, no scripts). Default false. */
  collapsed?: boolean;
}

export interface RenderedPatch {
  html: string;
  /** Response headers that must accompany the HTML (CSP, nosniff). */
  headers: Record<string, string>;
}

export const PATCH_CONTENT_SECURITY_POLICY =
  "default-src 'none'; style-src 'unsafe-inline'; form-action 'self'; base-uri 'none'; frame-ancestors 'none'";

/** Escapes every HTML special character; Markdown is never interpreted. */
export function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

const PATCH_CSS = `
body { font-family: -apple-system, "Segoe UI", sans-serif; margin: 2rem auto; max-width: 72rem; padding: 0 1rem; color: #1f2328; }
pre { background: #f6f8fa; padding: 1rem; overflow-x: auto; white-space: pre-wrap; word-break: break-word; }
summary { font-weight: 600; cursor: pointer; }
details { margin: 0.75rem 0; }
.hdr { color: #57606a; }
.del { background: #ffebe9; }
.add { background: #dafbe1; }
.warnings p { color: #9a6700; }
`;

/**
 * Renders a patch as a complete, script-free HTML document. Every dynamic
 * string (description, paths, revisions, hunk lines, warnings) is escaped;
 * empty patch content renders as an empty diff.
 */
export function renderPatchHtml(
  patch: string,
  options: RenderPatchHtmlOptions = {},
): RenderedPatch {
  const parsed = patch === '' ? { files: [] } : parsePatch(patch);
  const showHeaders = options.headers !== false;
  const detailsTag = options.collapsed ? '<details>' : '<details open>';

  const parts: string[] = [];
  if (options.description !== undefined) parts.push(`<h1>${escapeHtml(options.description)}</h1>`);
  if (options.warnings && options.warnings.length > 0) {
    parts.push(
      `<div class="warnings">${options.warnings.map((warning) => `<p>${escapeHtml(warning)}</p>`).join('')}</div>`,
    );
  }
  parts.push('<div class="diff">');
  for (const file of parsed.files) {
    const oldDisplay = file.oldPath || file.newPath;
    const newDisplay = file.newPath || file.oldPath;
    const body: string[] = [];
    if (showHeaders) {
      const indexLine =
        file.oldRevision !== null && file.newRevision !== null
          ? `\nindex ${escapeHtml(file.oldRevision)}..${escapeHtml(file.newRevision)}`
          : '';
      body.push(
        `<pre class="hdr">--- a/${escapeHtml(oldDisplay)}\n+++ b/${escapeHtml(newDisplay)}${indexLine}</pre>`,
      );
    }
    for (const hunk of file.hunks) {
      if (showHeaders) {
        body.push(
          `<pre class="hdr">${escapeHtml(hunkHeader(hunk.oldStart, hunk.oldCount, hunk.newStart, hunk.newCount))}</pre>`,
        );
      }
      const lineHtml = hunk.lines
        .map((line) => {
          const cls = line.type === 'context' ? 'ctx' : line.type;
          const prefix = line.type === 'context' ? ' ' : line.type === 'add' ? '+' : '-';
          return `<span class="${cls}">${prefix}${escapeHtml(line.text)}</span>`;
        })
        .join('\n');
      body.push(`<pre class="hunk">${lineHtml}</pre>`);
    }
    parts.push(
      `${detailsTag}<summary>${escapeHtml(newDisplay)}</summary>\n${body.join('\n')}\n</details>`,
    );
  }
  parts.push('</div>');

  const html = [
    '<!doctype html>',
    '<html lang="en">',
    '<head>',
    '<meta charset="utf-8">',
    '<meta name="viewport" content="width=device-width, initial-scale=1">',
    '<title>Patch</title>',
    `<style>${PATCH_CSS}</style>`,
    '</head>',
    '<body>',
    ...parts,
    '</body>',
    '</html>',
  ].join('\n');

  return {
    html,
    headers: {
      'content-security-policy': PATCH_CONTENT_SECURITY_POLICY,
      'x-content-type-options': 'nosniff',
    },
  };
}

function hunkHeader(
  oldStart: number,
  oldCount: number,
  newStart: number,
  newCount: number,
): string {
  const range = (start: number, count: number) => (count === 1 ? `${start}` : `${start},${count}`);
  return `@@ -${range(oldStart, oldCount)} +${range(newStart, newCount)} @@`;
}

// ── Interdiff ────────────────────────────────────────────────────────────────

export interface InterdiffResult {
  /** Unified diff of the two patches' post-images; '' when there is no change. */
  diff: string;
  /** 'interdiff1' (file lists differ) or 'interdiff2' (old revisions differ). */
  warnings: string[];
}

export interface InterdiffOptions {
  /** Maximum number of lines per input patch. */
  maxLines?: number;
  /** Maximum size of the generated diff in bytes. */
  maxOutputBytes?: number;
}

interface PostImage {
  /** New-file line number -> content, from the hunk context and add lines. */
  lines: Map<number, string>;
  /** Context lines of the patch, with their post-image (new-file) position. */
  context: { pos: number; text: string }[];
}

function postImage(file: PatchFile): PostImage {
  const lines = new Map<number, string>();
  const context: { pos: number; text: string }[] = [];
  for (const hunk of file.hunks) {
    let oldPos = hunk.oldStart;
    let newPos = hunk.newStart;
    for (const line of hunk.lines) {
      if (line.type === 'context') {
        // Recorded in post-image (new-file) coordinates: that is where the
        // text must exist in the other patch's post-image.
        context.push({ pos: newPos, text: line.text });
        if (newPos > 0) lines.set(newPos, line.text);
      } else if (line.type === 'add') {
        if (newPos > 0) lines.set(newPos, line.text);
      }
      if (line.type !== 'add') oldPos += 1;
      if (line.type !== 'delete') newPos += 1;
    }
  }
  return { lines, context };
}

const fileKey = (file: PatchFile) => `${file.oldPath}\u0000${file.newPath}`;
const byteLength = (text: string) => new TextEncoder().encode(text).length;
const lineCount = (text: string) => text.split('\n').length;

/**
 * Interdiffs two patches by diffing their post-images (the file state each
 * patch produces). Never falls back to diffing the patch text: malformed or
 * binary input throws, and a new-patch context that cannot be applied
 * unambiguously to the old post-image throws `interdiff3`.
 */
export function interdiffPatches(
  oldPatchText: string,
  newPatchText: string,
  options: InterdiffOptions = {},
): InterdiffResult {
  const maxLines = options.maxLines ?? Infinity;
  const maxOutputBytes = options.maxOutputBytes ?? Infinity;
  if (lineCount(oldPatchText) > maxLines) {
    throw new PatchBudgetError(`patch exceeds the line budget of ${maxLines} lines`);
  }
  if (lineCount(newPatchText) > maxLines) {
    throw new PatchBudgetError(`patch exceeds the line budget of ${maxLines} lines`);
  }

  const oldParsed = parsePatch(oldPatchText);
  const newParsed = parsePatch(newPatchText);
  if (oldParsed.files.some((f) => f.isBinary) || newParsed.files.some((f) => f.isBinary)) {
    throw new Error('interdiff3: binary patches cannot be interdiffed');
  }

  const oldByFile = new Map(oldParsed.files.map((file) => [fileKey(file), file]));
  const newByFile = new Map(newParsed.files.map((file) => [fileKey(file), file]));
  const oldKeys = new Set(oldByFile.keys());
  const filesDiffer =
    oldKeys.size !== newByFile.size || [...oldKeys].some((key) => !newByFile.has(key));
  if (filesDiffer) return { diff: '', warnings: ['interdiff1'] };

  const warnings: string[] = [];
  for (const [key, oldFile] of oldByFile) {
    const newFile = newByFile.get(key)!;
    if (
      oldFile.oldRevision !== null &&
      newFile.oldRevision !== null &&
      oldFile.oldRevision !== newFile.oldRevision
    ) {
      warnings.push('interdiff2');
      break;
    }
  }

  const chunks: string[] = [];
  for (const [key, oldFile] of oldByFile) {
    const newFile = newByFile.get(key)!;
    const oldPost = postImage(oldFile);
    const newPost = postImage(newFile);

    // The new patch's context must apply to the old patch's post-image, and it
    // must apply unambiguously (the context text must not occur twice there).
    for (const { pos, text } of newPost.context) {
      if (oldPost.lines.get(pos) !== text) {
        throw new Error(`interdiff3: new patch context cannot be applied at line ${pos}`);
      }
      let occurrences = 0;
      for (const value of oldPost.lines.values()) if (value === text) occurrences += 1;
      if (occurrences > 1) {
        throw new Error('interdiff3: new patch context cannot be applied unambiguously');
      }
    }

    const body = diffPostImages(oldPost.lines, newPost.lines);
    if (body.length === 0) continue;
    const oldDisplay = oldFile.oldPath || oldFile.newPath;
    const newDisplay = oldFile.newPath || oldFile.oldPath;
    chunks.push(`--- a/${oldDisplay}\n+++ b/${newDisplay}\n${body.join('\n')}\n`);
  }

  const diff = chunks.join('');
  if (byteLength(diff) > maxOutputBytes) {
    throw new PatchBudgetError(
      `interdiff output exceeds the byte budget of ${maxOutputBytes} bytes`,
    );
  }
  return { diff, warnings };
}

/**
 * Line-number-anchored unified diff of two post-images: each line number
 * present in either image yields context (equal), a deletion (old only), an
 * addition (new only), or a paired deletion+addition (differing).
 */
function diffPostImages(oldLines: Map<number, string>, newLines: Map<number, string>): string[] {
  interface Op {
    kind: 'ctx' | 'del' | 'add';
    text: string;
    num: number;
  }
  const ops: Op[] = [];
  const nums = [...new Set([...oldLines.keys(), ...newLines.keys()])].sort((a, b) => a - b);
  for (const num of nums) {
    const oldText = oldLines.get(num);
    const newText = newLines.get(num);
    if (oldText !== undefined && newText !== undefined) {
      if (oldText === newText) ops.push({ kind: 'ctx', text: oldText, num });
      else {
        ops.push({ kind: 'del', text: oldText, num });
        ops.push({ kind: 'add', text: newText, num });
      }
    } else if (oldText !== undefined) {
      ops.push({ kind: 'del', text: oldText, num });
    } else {
      ops.push({ kind: 'add', text: newText!, num });
    }
  }
  if (ops.every((op) => op.kind === 'ctx')) return [];

  const CONTEXT = 3;
  const ranges: Array<[number, number]> = [];
  ops.forEach((op, index) => {
    if (op.kind === 'ctx') return;
    const start = Math.max(0, index - CONTEXT);
    const end = Math.min(ops.length - 1, index + CONTEXT);
    const last = ranges[ranges.length - 1];
    if (last !== undefined && start <= last[1] + 1) last[1] = Math.max(last[1], end);
    else ranges.push([start, end]);
  });

  const out: string[] = [];
  for (const [start, end] of ranges) {
    const slice = ops.slice(start, end + 1);
    const oldOps = slice.filter((op) => op.kind !== 'add');
    const newOps = slice.filter((op) => op.kind !== 'del');
    const oldStart = oldOps[0]?.num ?? slice[0]!.num;
    const newStart = newOps[0]?.num ?? slice[0]!.num;
    out.push(hunkHeader(oldStart, oldOps.length, newStart, newOps.length));
    for (const op of slice) {
      out.push(
        op.kind === 'ctx' ? ` ${op.text}` : op.kind === 'add' ? `+${op.text}` : `-${op.text}`,
      );
    }
  }
  return out;
}

// ── Comment quoting ──────────────────────────────────────────────────────────

/**
 * Quotes a patch for inclusion in a comment: every line (including blank
 * lines) gets a `> ` prefix. CRLF is normalized to LF, and a trailing newline
 * in the input yields exactly one quoted trailing newline (no extra line).
 */
export function quotePatchAsComment(patch: string): string {
  if (patch === '') return '';
  const normalized = patch.replace(/\r\n/g, '\n');
  const endsWithNewline = normalized.endsWith('\n');
  const body = endsWithNewline ? normalized.slice(0, -1) : normalized;
  const quoted = body
    .split('\n')
    .map((line) => `> ${line}`)
    .join('\n');
  return endsWithNewline ? `${quoted}\n` : quoted;
}
