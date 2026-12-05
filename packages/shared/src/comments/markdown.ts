/**
 * Renders a comment's Markdown body as display HTML.
 *
 * Raw HTML is never passed through: executable blocks (`<script>`, `<style>`,
 * `<iframe>`, …) are removed with their contents, void tags (`<img>`, `<base>`,
 * …) and raw anchor markup are dropped as elements, and every remaining
 * character of raw markup is entity-escaped before a small allowlisted Markdown
 * grammar — headings, bold/emphasis, inline code, bullet lists, blockquotes
 * and http(s) links — is rendered. Link destinations that are not `http:`/
 * `https:` are rendered as plain text without a link.
 *
 * Link syntax is matched by a linear-time scanner (not a backtracking regex)
 * so that long malformed or unterminated destinations cannot degrade to
 * quadratic runtime (ReDoS).
 */

const STRIPPED_BLOCKS = [
  'script',
  'style',
  'iframe',
  'object',
  'embed',
  'form',
  'svg',
  'math',
  'template',
  'video',
  'audio',
] as const;

const STRIPPED_VOID = ['img', 'base', 'link', 'meta', 'input'] as const;

function stripDangerousMarkup(text: string): string {
  let out = text;
  for (const tag of STRIPPED_BLOCKS) {
    out = out.replace(new RegExp(`<${tag}\\b[\\s\\S]*?</${tag}>`, 'gi'), '');
  }
  for (const tag of STRIPPED_VOID) {
    out = out.replace(new RegExp(`<${tag}\\b[^>]*?>`, 'gi'), '');
  }
  // Raw anchor markup is dropped as an element; the enclosed text is kept.
  return out.replace(/<\/?a\b[^>]*>/gi, '');
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

const SAFE_HREF = /^(https?:\/\/\S+)$/i;

/** One inline span protected from later emphasis/bold passes. */
const codeToken = (index: number) => `\u0000${index}\u0000`;

/**
 * Replaces `[label](href)` links in a single left-to-right pass.
 *
 * Destination grammar (same language the previous regex expressed): a run of
 * non-parenthesis characters, optionally one balanced `(…)` group whose
 * content has no parentheses, then a run of non-parenthesis characters, then
 * the closing `)`. The previous regex form of this grammar backtracked
 * quadratically on long unterminated destinations (ReDoS); this scanner is
 * linear. Unsafe destinations render as their label only, exactly as before.
 *
 * Each `[` also resolves its matching `]` from a backward-pass cache of the
 * next `]` at/after every position, instead of a fresh `indexOf(']')` — the
 * per-bracket lookup is quadratic on long runs of `[`. The whole function is
 * O(n) time and memory.
 */
function renderLinks(text: string): string {
  const nextClose = new Int32Array(text.length + 1);
  nextClose[text.length] = -1;
  for (let j = text.length - 1; j >= 0; j--) {
    nextClose[j] = text[j] === ']' ? j : nextClose[j + 1];
  }
  let out = '';
  let i = 0;
  while (i < text.length) {
    const open = text.indexOf('[', i);
    if (open === -1) {
      out += text.slice(i);
      break;
    }
    const closeBracket = nextClose[open + 1];
    let close = -1;
    let href = '';
    if (closeBracket !== -1 && text[closeBracket + 1] === '(') {
      const destStart = closeBracket + 2;
      let s = destStart;
      while (s < text.length && text[s] !== '(' && text[s] !== ')') s++;
      if (text[s] === '(') {
        let t = s + 1;
        while (t < text.length && text[t] !== '(' && text[t] !== ')') t++;
        if (text[t] === ')') {
          s = t + 1;
          while (s < text.length && text[s] !== '(' && text[s] !== ')') s++;
        }
      }
      if (text[s] === ')') {
        close = s;
        href = text.slice(destStart, s);
      }
    }
    if (close === -1) {
      out += text.slice(i, open + 1);
      i = open + 1;
    } else {
      const label = text.slice(open + 1, closeBracket);
      out +=
        text.slice(i, open) + (SAFE_HREF.test(href) ? `<a href="${href}">${label}</a>` : label);
      i = close + 1;
    }
  }
  return out;
}

function renderInline(text: string): string {
  const codes: string[] = [];
  let out = text.replace(/`([^`]+)`/g, (_match, code: string) => {
    codes.push(code);
    return codeToken(codes.length - 1);
  });
  // escapeHtml above already neutralizes raw quotes — do not reorder these passes.
  out = renderLinks(out);
  out = out.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
  out = out.replace(/(^|[^*])\*([^*]+)\*/g, '$1<em>$2</em>');
  return out.replace(
    // biome-ignore lint/suspicious/noControlCharactersInRegex: NUL-delimited token sentinel for code spans; not user content
    /\u0000(\d+)\u0000/g,
    (_match, index: string) => `<code>${codes[Number(index)]}</code>`,
  );
}

const LIST_LINE = /^[-*]\s+/;
const QUOTE_LINE = /^&gt;/;

function isBlockStart(line: string): boolean {
  return /^(#{1,6})\s+/.test(line) || LIST_LINE.test(line) || QUOTE_LINE.test(line);
}

function renderBlocks(escaped: string): string {
  const lines = escaped.split('\n');
  const out: string[] = [];
  let i = 0;
  while (i < lines.length) {
    const line = lines[i];
    if (line === undefined || line.trim() === '') {
      i++;
      continue;
    }
    const heading = line.match(/^(#{1,6})\s+(.*)$/);
    if (heading) {
      const level = heading[1]!.length;
      out.push(`<h${level}>${renderInline(heading[2]!)}</h${level}>`);
      i++;
      continue;
    }
    if (LIST_LINE.test(line)) {
      const items: string[] = [];
      while (i < lines.length && LIST_LINE.test(lines[i]!)) {
        items.push(`<li>${renderInline(lines[i]!.replace(LIST_LINE, ''))}</li>`);
        i++;
      }
      out.push(`<ul>${items.join('')}</ul>`);
      continue;
    }
    if (QUOTE_LINE.test(line)) {
      const quoted: string[] = [];
      while (i < lines.length && QUOTE_LINE.test(lines[i]!)) {
        quoted.push(lines[i]!.replace(/^&gt;\s?/, ''));
        i++;
      }
      out.push(`<blockquote><p>${renderInline(quoted.join(' '))}</p></blockquote>`);
      continue;
    }
    const paragraph: string[] = [line];
    i++;
    while (i < lines.length && lines[i]!.trim() !== '' && !isBlockStart(lines[i]!)) {
      paragraph.push(lines[i]!);
      i++;
    }
    out.push(`<p>${renderInline(paragraph.join(' '))}</p>`);
  }
  return out.join('');
}

/** Renders a comment Markdown body to sanitized display HTML (never throws). */
export function renderCommentMarkdown(text: string): string {
  return renderBlocks(escapeHtml(stripDangerousMarkup(text)));
}
