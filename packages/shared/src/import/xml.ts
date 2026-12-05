import { ZodError } from 'zod';

/**
 * Bugzilla XML export parser for the M2 importer (pure: XML string in, raw source rows out).
 *
 * `parseBugzillaXml` returns flat collections in the M2 raw source shapes the importer's
 * `MysqlSourceReader` serves and the `transform/map*` functions consume: `BugRow`, `CommentRow`,
 * `AttachmentRow` and `FlagRow` mirror `apps/server/src/import/transform/{bug,comment,attachment,flag}.ts`;
 * `cc` rows are `{ bug_id, who }`, `keywords` rows are `{ bug_id, keywordid }`.
 *
 * Datetimes are parsed as **literal UTC** (the M2 fixture convention, see
 * `apps/server/test/fixtures/bugzilla5/README.md`): `2020-06-17 12:00:00` becomes
 * `2020-06-17T12:00:00.000Z` on every host. A `T` separator is also accepted.
 *
 * **Keyword adapter.** Bugzilla XML names its keywords; the M2 `keywords` table stores numeric
 * `keywordid`s resolved against `keyworddefs`. The mapping is the small deterministic catalog
 * {@link DEFAULT_KEYWORD_IDS}, mirroring the `keyworddefs` rows of
 * `apps/server/test/fixtures/bugzilla5/data.sql` that the golden import snapshot is built from
 * (`1 = regression`, `2 = crash`). An unknown keyword is an error — ids are never invented
 * silently. The importer's XML source (`apps/server/src/import/source/xmlReader.ts`) synthesizes
 * `keyworddefs` rows from this catalog so the existing taxonomy writer and ImportMap remap the
 * ids exactly as for a MySQL source.
 *
 * **Dependencies.** A `<dependson>n</dependson>` / `<blocked>m</blocked>` element yields a half
 * row `{ blocked: null, dependson: n }` / `{ blocked: m, dependson: null }`; the null side is the
 * owning bug (in Bugzilla's `dependencies(blocked, dependson)` table the owning bug fills it).
 * {@link parseBugzillaXmlByBug} keeps that association per bug and is what the importer's XML
 * source uses to serve complete `dependencies` table rows.
 *
 * Malformed XML, unknown elements and missing required fields throw a `ZodError` whose `issues`
 * carry `{ path, message }` — every missing required field is reported, not just the first.
 */

/** Mirrors `apps/server/src/import/transform/bug.ts` `BugRow`. */
export type BugRow = {
  bug_id: number;
  assigned_to: number;
  bug_status: string;
  resolution: string | null;
  short_desc: string;
  op_sys: string;
  rep_platform: string;
  priority: string;
  bug_severity: string;
  product_id: number;
  component_id: number;
  version: string;
  target_milestone: string;
  reporter: number;
  qa_contact: number | null;
  status_whiteboard: string | null;
  everconfirmed: number;
  deadline: Date | null;
  alias: string | null;
  creation_ts: Date;
  delta_ts: Date;
};

/** Mirrors `apps/server/src/import/transform/comment.ts` `CommentRow`. */
export type CommentRow = {
  comment_id: number;
  bug_id: number;
  who: number;
  bug_when: Date;
  thetext: string;
  isprivate: number;
  type: number;
};

/** Mirrors `apps/server/src/import/transform/attachment.ts` `AttachmentRow`. */
export type AttachmentRow = {
  attach_id: number;
  bug_id: number;
  description: string;
  mimetype: string;
  filename: string;
  submitter_id: number;
  creation_ts: Date;
  isobsolete: number;
  isprivate: number;
};

/** Mirrors `apps/server/src/import/transform/flag.ts` `FlagRow`. */
export type FlagRow = {
  id: number;
  type_id: number;
  status: string;
  bug_id: number;
  attach_id: number | null;
  creation_date: Date;
  modification_date: Date;
  setter_id: number;
  requestee_id: number | null;
};

export type CcRow = { bug_id: number; who: number };
/** Half row: the null side is the owning bug (see module docs). */
export type DependencyRow = { blocked: number | null; dependson: number | null };
export type KeywordRow = { bug_id: number; keywordid: number };

/** Deterministic XML-keyword-name -> source-keywordid catalog (mirrors the fixture `keyworddefs`). */
export const DEFAULT_KEYWORD_IDS: Readonly<Record<string, number>> = Object.freeze({
  regression: 1,
  crash: 2,
});

/** The document grouped per `<bug>` element; dependencies keep their owning bug. */
export type ParsedBug = {
  bug: BugRow;
  comments: CommentRow[];
  attachments: AttachmentRow[];
  flags: FlagRow[];
  cc: CcRow[];
  dependencies: DependencyRow[];
  keywords: KeywordRow[];
};

export type ParsedBugzillaXml = {
  bugs: BugRow[];
  comments: CommentRow[];
  attachments: AttachmentRow[];
  flags: FlagRow[];
  cc: CcRow[];
  dependencies: DependencyRow[];
  keywords: KeywordRow[];
};

type Issue = { code: 'custom'; path: (string | number)[]; message: string };
type Path = (string | number)[];

const issue = (path: Path, message: string): Issue => ({ code: 'custom', path, message });

// ---------------------------------------------------------------------------------------------
// Minimal XML tokenizer (elements, attributes, text, comments, CDATA, processing instructions).
// ---------------------------------------------------------------------------------------------

type El = { name: string; attrs: Record<string, string>; children: (El | string)[] };

const ENTITIES: Record<string, string> = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'" };

function decode(value: string): string {
  return value.replace(
    /&(?:#(\d+)|#x([0-9a-fA-F]+)|(amp|lt|gt|quot|apos));/g,
    (m, dec, hex, name) => {
      if (dec !== undefined) return String.fromCodePoint(Number(dec));
      if (hex !== undefined) return String.fromCodePoint(parseInt(hex, 16));
      return ENTITIES[name as string] ?? m;
    },
  );
}

/** Index of the `>` that closes the tag opened at `lt`, honouring quoted attribute values. */
function findTagEnd(src: string, lt: number): number {
  let quote = '';
  for (let j = lt + 1; j < src.length; j++) {
    const c = src[j]!;
    if (quote) {
      if (c === quote) quote = '';
    } else if (c === '"' || c === "'") quote = c;
    else if (c === '>') return j;
  }
  return -1;
}

function parseAttrs(raw: string): Record<string, string> {
  const attrs: Record<string, string> = {};
  const re = /([A-Za-z_][\w.:-]*)\s*=\s*(?:"([^"]*)"|'([^']*)')/g;
  let m: RegExpExecArray | null = re.exec(raw);
  while (m !== null) {
    attrs[m[1]!] = decode(m[2] ?? m[3] ?? '');
    m = re.exec(raw);
  }
  return attrs;
}

/** Builds an element tree; structural problems are collected (and abort the walk) as issues. */
function buildTree(src: string): { root: El | null; issues: Issue[] } {
  const issues: Issue[] = [];
  const stack: El[] = [];
  let root: El | null = null;
  const openPath = (): Path => stack.map((e) => e.name);
  const addText = (raw: string) => {
    if (stack.length > 0) stack[stack.length - 1]!.children.push(decode(raw));
    else if (raw.trim()) issues.push(issue([], `unexpected text outside the root element`));
  };
  let i = 0;
  while (i < src.length) {
    const lt = src.indexOf('<', i);
    if (lt === -1) {
      addText(src.slice(i));
      break;
    }
    if (lt > i) addText(src.slice(i, lt));
    if (src.startsWith('<?', lt)) {
      const end = src.indexOf('?>', lt + 2);
      if (end === -1) {
        issues.push(issue(openPath(), 'unterminated processing instruction'));
        return { root, issues };
      }
      i = end + 2;
    } else if (src.startsWith('<!--', lt)) {
      const end = src.indexOf('-->', lt + 4);
      if (end === -1) {
        issues.push(issue(openPath(), 'unterminated comment'));
        return { root, issues };
      }
      i = end + 3;
    } else if (src.startsWith('<![CDATA[', lt)) {
      const end = src.indexOf(']]>', lt + 9);
      if (end === -1) {
        issues.push(issue(openPath(), 'unterminated CDATA section'));
        return { root, issues };
      }
      addText(src.slice(lt + 9, end));
      i = end + 3;
    } else if (src.startsWith('<!', lt)) {
      const end = src.indexOf('>', lt + 2);
      if (end === -1) {
        issues.push(issue(openPath(), 'unterminated declaration'));
        return { root, issues };
      }
      i = end + 1;
    } else if (src.startsWith('</', lt)) {
      const end = src.indexOf('>', lt + 2);
      const name = end === -1 ? src.slice(lt + 2).trim() : src.slice(lt + 2, end).trim();
      const open = stack[stack.length - 1];
      if (open === undefined || open.name !== name) {
        issues.push(
          issue(
            openPath(),
            `unexpected closing tag </${name}>${open ? `, expected </${open.name}>` : ''}`,
          ),
        );
        return { root, issues };
      }
      stack.pop();
      if (end === -1) {
        issues.push(issue(openPath(), 'unterminated closing tag'));
        return { root, issues };
      }
      i = end + 1;
    } else {
      const end = findTagEnd(src, lt);
      if (end === -1) {
        issues.push(issue(openPath(), 'unterminated start tag'));
        return { root, issues };
      }
      const raw = src.slice(lt + 1, end);
      const selfClosing = raw.trimEnd().endsWith('/');
      const body = selfClosing ? raw.trimEnd().slice(0, -1) : raw;
      const name = /^([A-Za-z_][\w.:-]*)/.exec(body);
      if (name === null) {
        issues.push(issue(openPath(), `invalid start tag <${raw}>`));
        return { root, issues };
      }
      const el: El = {
        name: name[1]!,
        attrs: parseAttrs(body.slice(name[0].length)),
        children: [],
      };
      if (stack.length === 0) {
        if (root === null) root = el;
        else issues.push(issue([el.name], `unexpected top-level element <${el.name}>`));
      } else {
        stack[stack.length - 1]!.children.push(el);
      }
      if (!selfClosing) stack.push(el);
      i = end + 1;
    }
  }
  if (stack.length > 0)
    issues.push(issue(openPath(), `unclosed element <${stack[stack.length - 1]!.name}>`));
  return { root, issues };
}

// ---------------------------------------------------------------------------------------------
// Interpretation: element tree -> raw source rows.
// ---------------------------------------------------------------------------------------------

/** A field bag for one element: scalar children by name, plus the children in document order. */
type Fields = { scalars: Map<string, string>; order: El[] };

function fields(
  el: El,
  base: Path,
  issues: Issue[],
  scalars: ReadonlySet<string>,
  containers: ReadonlySet<string>,
): Fields {
  const values = new Map<string, string>();
  const order: El[] = [];
  for (const child of el.children) {
    if (typeof child === 'string') continue;
    if (scalars.has(child.name)) {
      const inner = child.children.filter((c): c is string => typeof c === 'string').join('');
      if (child.children.some((c) => typeof c !== 'string'))
        issues.push(issue(base.concat(child.name), `unexpected element inside <${child.name}>`));
      values.set(child.name, inner.trim());
    } else if (!containers.has(child.name)) {
      issues.push(issue(base.concat(child.name), `unknown element <${child.name}>`));
    }
    order.push(child);
  }
  return { scalars: values, order };
}

function literalUtc(value: string): Date | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})[T ](\d{2}):(\d{2}):(\d{2})$/.exec(value);
  if (m === null) return null;
  return new Date(
    Date.UTC(
      Number(m[1]),
      Number(m[2]) - 1,
      Number(m[3]),
      Number(m[4]),
      Number(m[5]),
      Number(m[6]),
    ),
  );
}

function makeAccessors(f: Fields, base: Path, issues: Issue[]) {
  const missing = (name: string) =>
    issues.push(issue(base.concat(name), `missing required field <${name}>`));
  const invalid = (name: string, value: string, want: string) =>
    issues.push(issue(base.concat(name), `invalid ${want} for <${name}>: "${value}"`));
  return {
    reqStr(name: string): string {
      const v = f.scalars.get(name);
      if (v === undefined || v === '') {
        missing(name);
        return '';
      }
      return v;
    },
    optStr(name: string): string | null {
      const v = f.scalars.get(name);
      return v === undefined || v === '' ? null : v;
    },
    reqInt(name: string): number {
      const v = f.scalars.get(name);
      if (v === undefined || v === '') {
        missing(name);
        return 0;
      }
      if (!/^-?\d+$/.test(v)) {
        invalid(name, v, 'integer');
        return 0;
      }
      return Number(v);
    },
    optInt(name: string): number | null {
      const v = f.scalars.get(name);
      if (v === undefined || v === '') return null;
      if (!/^-?\d+$/.test(v)) {
        invalid(name, v, 'integer');
        return null;
      }
      return Number(v);
    },
    reqDate(name: string): Date {
      const v = f.scalars.get(name);
      const d = v === undefined ? null : literalUtc(v);
      if (v === undefined || v === '') {
        missing(name);
        return new Date(0);
      }
      if (d === null) {
        invalid(name, v, 'datetime (expected "YYYY-MM-DD HH:MM:SS")');
        return new Date(0);
      }
      return d;
    },
    optDate(name: string): Date | null {
      const v = f.scalars.get(name);
      if (v === undefined || v === '') return null;
      const d = literalUtc(v);
      if (d === null) {
        invalid(name, v, 'datetime (expected "YYYY-MM-DD HH:MM:SS")');
        return null;
      }
      return d;
    },
  };
}

const BUG_SCALARS = new Set([
  'bug_id',
  'assigned_to',
  'bug_status',
  'resolution',
  'short_desc',
  'op_sys',
  'rep_platform',
  'priority',
  'bug_severity',
  'product_id',
  'component_id',
  'version',
  'target_milestone',
  'reporter',
  'qa_contact',
  'status_whiteboard',
  'everconfirmed',
  'deadline',
  'alias',
  'creation_ts',
  'delta_ts',
  'cc',
  'dependson',
  'blocked',
  'keywords',
]);
const COMMENT_SCALARS = new Set(['comment_id', 'who', 'bug_when', 'thetext', 'type']);
const ATTACHMENT_SCALARS = new Set([
  'attach_id',
  'description',
  'mimetype',
  'filename',
  'submitter_id',
  'creation_ts',
  'isobsolete',
  'isprivate',
]);
const FLAG_SCALARS = new Set([
  'type_id',
  'status',
  'creation_date',
  'modification_date',
  'setter_id',
  'requestee_id',
]);

const BUG_CONTAINERS = new Set(['long_desc', 'attachment', 'flag']);
const COMMENT_CONTAINERS = new Set<string>();
const ATTACHMENT_CONTAINERS = new Set(['flag']);
const FLAG_CONTAINERS = new Set<string>();

function parseComment(el: El, bugId: number, base: Path, issues: Issue[]): CommentRow {
  const f = fields(el, base, issues, COMMENT_SCALARS, COMMENT_CONTAINERS);
  const a = makeAccessors(f, base, issues);
  // `isprivate` is an attribute on <long_desc>; 0 matches the Bugzilla column default.
  const isprivate = el.attrs.isprivate;
  if (isprivate !== undefined && !/^\d+$/.test(isprivate))
    issues.push(
      issue(base.concat('isprivate'), `invalid integer for isprivate attribute: "${isprivate}"`),
    );
  return {
    comment_id: a.reqInt('comment_id'),
    bug_id: bugId,
    who: a.reqInt('who'),
    bug_when: a.reqDate('bug_when'),
    thetext: a.reqStr('thetext'),
    isprivate: isprivate !== undefined && /^\d+$/.test(isprivate) ? Number(isprivate) : 0,
    type: f.scalars.has('type') ? (a.optInt('type') ?? 0) : 0,
  };
}

function parseFlag(
  el: El,
  bugId: number,
  attachId: number | null,
  base: Path,
  issues: Issue[],
): FlagRow {
  const f = fields(el, base, issues, FLAG_SCALARS, FLAG_CONTAINERS);
  const a = makeAccessors(f, base, issues);
  const rawId = el.attrs.id;
  let id = 0;
  if (rawId === undefined || rawId === '')
    issues.push(issue(base.concat('id'), `missing required attribute id on <flag>`));
  else if (!/^\d+$/.test(rawId))
    issues.push(issue(base.concat('id'), `invalid integer for flag id: "${rawId}"`));
  else id = Number(rawId);
  return {
    id,
    type_id: a.reqInt('type_id'),
    status: a.reqStr('status'),
    bug_id: bugId,
    attach_id: attachId,
    creation_date: a.reqDate('creation_date'),
    modification_date: a.reqDate('modification_date'),
    setter_id: a.reqInt('setter_id'),
    requestee_id: a.optInt('requestee_id'),
  };
}

function parseAttachment(
  el: El,
  bugId: number,
  base: Path,
  issues: Issue[],
  flags: FlagRow[],
): AttachmentRow {
  const f = fields(el, base, issues, ATTACHMENT_SCALARS, ATTACHMENT_CONTAINERS);
  const a = makeAccessors(f, base, issues);
  const attachId = a.reqInt('attach_id');
  for (const child of f.order)
    if (child.name === 'flag')
      flags.push(parseFlag(child, bugId, attachId, base.concat('flag'), issues));
  return {
    attach_id: attachId,
    bug_id: bugId,
    description: a.reqStr('description'),
    mimetype: a.reqStr('mimetype'),
    filename: a.reqStr('filename'),
    submitter_id: a.reqInt('submitter_id'),
    creation_ts: a.reqDate('creation_ts'),
    // 0 matches the Bugzilla column defaults when the elements are absent.
    isobsolete: f.scalars.has('isobsolete') ? (a.optInt('isobsolete') ?? 0) : 0,
    isprivate: f.scalars.has('isprivate') ? (a.optInt('isprivate') ?? 0) : 0,
  };
}

function parseBug(el: El, index: number, issues: Issue[]): ParsedBug {
  const base: Path = ['bugzilla', index];
  const f = fields(el, base, issues, BUG_SCALARS, BUG_CONTAINERS);
  const a = makeAccessors(f, base, issues);
  const bugId = a.reqInt('bug_id');
  const comments: CommentRow[] = [];
  const attachments: AttachmentRow[] = [];
  const flags: FlagRow[] = [];
  const cc: CcRow[] = [];
  const dependencies: DependencyRow[] = [];
  const keywords: KeywordRow[] = [];
  for (const child of f.order) {
    const childBase = base.concat(child.name);
    switch (child.name) {
      case 'long_desc':
        comments.push(parseComment(child, bugId, childBase, issues));
        break;
      case 'attachment':
        attachments.push(parseAttachment(child, bugId, childBase, issues, flags));
        break;
      case 'flag':
        flags.push(parseFlag(child, bugId, null, childBase, issues));
        break;
      case 'cc': {
        const who = literalInt(
          child.children
            .filter((c): c is string => typeof c === 'string')
            .join('')
            .trim(),
        );
        if (who === null) issues.push(issue(childBase, 'invalid integer for <cc>'));
        else cc.push({ bug_id: bugId, who });
        break;
      }
      case 'dependson':
      case 'blocked': {
        const value = literalInt(
          child.children
            .filter((c): c is string => typeof c === 'string')
            .join('')
            .trim(),
        );
        if (value === null) issues.push(issue(childBase, `invalid integer for <${child.name}>`));
        else if (child.name === 'dependson') dependencies.push({ blocked: null, dependson: value });
        else dependencies.push({ blocked: value, dependson: null });
        break;
      }
      case 'keywords': {
        const name = child.children
          .filter((c): c is string => typeof c === 'string')
          .join('')
          .trim();
        const keywordid = DEFAULT_KEYWORD_IDS[name];
        if (keywordid === undefined)
          issues.push(
            issue(
              childBase,
              `unknown keyword "${name}" (known: ${Object.keys(DEFAULT_KEYWORD_IDS).join(', ')})`,
            ),
          );
        else keywords.push({ bug_id: bugId, keywordid });
        break;
      }
      default:
        break;
    }
  }
  return {
    bug: {
      bug_id: bugId,
      assigned_to: a.reqInt('assigned_to'),
      bug_status: a.reqStr('bug_status'),
      resolution: a.optStr('resolution'),
      short_desc: a.reqStr('short_desc'),
      op_sys: a.reqStr('op_sys'),
      rep_platform: a.reqStr('rep_platform'),
      priority: a.reqStr('priority'),
      bug_severity: a.reqStr('bug_severity'),
      product_id: a.reqInt('product_id'),
      component_id: a.reqInt('component_id'),
      version: a.reqStr('version'),
      target_milestone: a.reqStr('target_milestone'),
      reporter: a.reqInt('reporter'),
      qa_contact: a.optInt('qa_contact'),
      status_whiteboard: a.optStr('status_whiteboard'),
      everconfirmed: a.reqInt('everconfirmed'),
      deadline: a.optDate('deadline'),
      alias: a.optStr('alias'),
      creation_ts: a.reqDate('creation_ts'),
      delta_ts: a.reqDate('delta_ts'),
    },
    comments,
    attachments,
    flags,
    cc,
    dependencies,
    keywords,
  };
}

function literalInt(value: string): number | null {
  return /^-?\d+$/.test(value) ? Number(value) : null;
}

/**
 * Parses a Bugzilla XML export into the rows of one `<bug>` element each. Throws a `ZodError`
 * listing every problem (malformed XML, unknown elements, missing required fields).
 */
export function parseBugzillaXmlByBug(xml: string): ParsedBug[] {
  const { root, issues } = buildTree(xml);
  const bugs: ParsedBug[] = [];
  if (root === null) issues.push(issue([], 'no root element'));
  else if (root.name !== 'bugzilla')
    issues.push(issue([root.name], `expected <bugzilla> as root element, got <${root.name}>`));
  else {
    for (const child of root.children) {
      if (typeof child === 'string') {
        if (child.trim()) issues.push(issue(['bugzilla'], 'unexpected text inside <bugzilla>'));
        continue;
      }
      if (child.name !== 'bug') {
        issues.push(issue(['bugzilla', child.name], `unknown element <${child.name}>`));
        continue;
      }
      bugs.push(parseBug(child, bugs.length, issues));
    }
  }
  if (issues.length > 0) throw new ZodError(issues);
  return bugs;
}

/** Parses a Bugzilla XML export into flat M2 raw source rows (see the module docs). */
export function parseBugzillaXml(xml: string): ParsedBugzillaXml {
  const out: ParsedBugzillaXml = {
    bugs: [],
    comments: [],
    attachments: [],
    flags: [],
    cc: [],
    dependencies: [],
    keywords: [],
  };
  for (const b of parseBugzillaXmlByBug(xml)) {
    out.bugs.push(b.bug);
    out.comments.push(...b.comments);
    out.attachments.push(...b.attachments);
    out.flags.push(...b.flags);
    out.cc.push(...b.cc);
    out.dependencies.push(...b.dependencies);
    out.keywords.push(...b.keywords);
  }
  return out;
}

// ---------------------------------------------------------------------------------------------
// Bugzilla 5.2 show_bug.cgi XML (DTD) parser.
// ---------------------------------------------------------------------------------------------

export type BugzillaDtdPerson = { email: string; name: string | null };

export type BugzillaDtdFlag = {
  id: string;
  name: string;
  typeId: string;
  status: string;
  setter: BugzillaDtdPerson;
  requestee: BugzillaDtdPerson | null;
};

export type BugzillaDtdComment = {
  id: number;
  count: number;
  attachId: number | null;
  author: BugzillaDtdPerson;
  when: Date;
  workTime: string | null;
  isPrivate: boolean;
  text: string;
};

export type BugzillaDtdAttachment = {
  id: number;
  date: Date;
  deltaTs: Date;
  description: string;
  filename: string;
  mimeType: string;
  size: number;
  attacher: BugzillaDtdPerson;
  isPatch: boolean;
  isObsolete: boolean;
  isPrivate: boolean;
  data: Buffer | null;
  flags: BugzillaDtdFlag[];
};

export type BugzillaDtdGroup = { id: string; name: string };

export type BugzillaDtdCustomField = { name: string; value: string };

export type BugzillaDtdFullBug = {
  bugId: number;
  error: string | null;
  alias: string[];
  creationTs: Date;
  shortDesc: string;
  deltaTs: Date;
  product: string;
  component: string;
  version: string;
  platform: string;
  os: string;
  status: string;
  resolution: string | null;
  duplicateOfId: number | null;
  seeAlso: string[];
  bugFileLoc: string | null;
  statusWhiteboard: string | null;
  keywords: string[];
  priority: string;
  severity: string;
  targetMilestone: string | null;
  dependsOn: number[];
  blocks: number[];
  everconfirmed: number;
  reporter: BugzillaDtdPerson;
  assignedTo: BugzillaDtdPerson;
  cc: BugzillaDtdPerson[];
  estimatedTime: string | null;
  remainingTime: string | null;
  actualTime: string | null;
  deadline: Date | null;
  qaContact: BugzillaDtdPerson | null;
  reporterAccessible: boolean;
  cclistAccessible: boolean;
  classificationId: number | null;
  classification: string | null;
  customFields: BugzillaDtdCustomField[];
  votes: number | null;
  groups: BugzillaDtdGroup[];
  flags: BugzillaDtdFlag[];
  comments: BugzillaDtdComment[];
  attachments: BugzillaDtdAttachment[];
};

export type BugzillaDtdErrorBug = { bugId: number; error: string };

export type BugzillaDtdBug = BugzillaDtdFullBug;

export type BugzillaDtdDocument = {
  version: string;
  urlbase: string;
  maintainer: string;
  exporter: string | null;
  bugs: BugzillaDtdBug[];
};

function dtdText(el: El): string {
  return el.children
    .filter((c): c is string => typeof c === 'string')
    .join('')
    .trim();
}

/** Parses a DTD timestamp: zone-less as literal UTC, `+HHMM`/`+HH:MM` offsets honoured. */
export function parseDtdDate(value: string): Date | null {
  const dateOnly = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (dateOnly !== null)
    return new Date(Date.UTC(Number(dateOnly[1]), Number(dateOnly[2]) - 1, Number(dateOnly[3])));
  const m =
    /^(\d{4})-(\d{2})-(\d{2})[T ](\d{2}):(\d{2}):(\d{2})(?:\s*([+-])(\d{2}):?(\d{2}))?$/.exec(
      value,
    );
  if (m === null) return null;
  const utc = Date.UTC(
    Number(m[1]),
    Number(m[2]) - 1,
    Number(m[3]),
    Number(m[4]),
    Number(m[5]),
    Number(m[6]),
  );
  if (m[7] === undefined) return new Date(utc);
  const offset = (Number(m[8]) * 60 + Number(m[9])) * 60000 * (m[7] === '+' ? 1 : -1);
  return new Date(utc - offset);
}

function dtdChild(parent: El, name: string): El | null {
  for (const child of parent.children)
    if (typeof child !== 'string' && child.name === name) return child;
  return null;
}

function dtdReqStr(parent: El, name: string, base: Path, issues: Issue[]): string {
  const el = dtdChild(parent, name);
  const v = el === null ? '' : dtdText(el);
  if (v === '') {
    issues.push(issue(base.concat(name), `missing required field <${name}>`));
    return '';
  }
  return v;
}

function dtdOptStr(parent: El, name: string): string | null {
  const el = dtdChild(parent, name);
  if (el === null) return null;
  const v = dtdText(el);
  return v === '' ? null : v;
}

function dtdInt(value: string, base: Path, name: string, issues: Issue[]): number | null {
  const parsed = literalInt(value);
  if (parsed !== null) return parsed;
  issues.push(issue(base.concat(name), `invalid integer for <${name}>: "${value}"`));
  return null;
}

function parseAccessibleAttr(value: string, path: Path, issues: Issue[]): boolean {
  const trimmed = value.trim();
  if (trimmed === '1' || trimmed.toLowerCase() === 'true' || trimmed.toLowerCase() === 'yes')
    return true;
  if (trimmed === '0' || trimmed.toLowerCase() === 'false' || trimmed.toLowerCase() === 'no')
    return false;
  if (trimmed === '') return true;
  issues.push(issue(path, `invalid boolean for <accessor>: "${value}"`));
  return true;
}

function dtdReqInt(parent: El, name: string, base: Path, issues: Issue[]): number {
  const el = dtdChild(parent, name);
  if (el === null) {
    issues.push(issue(base.concat(name), `missing required field <${name}>`));
    return 0;
  }
  const v = dtdText(el);
  const n = dtdInt(v, base, name, issues);
  return n ?? 0;
}

function dtdOptInt(parent: El, name: string, base: Path, issues: Issue[]): number | null {
  const el = dtdChild(parent, name);
  if (el === null) return null;
  const v = dtdText(el);
  if (v === '') return null;
  return dtdInt(v, base, name, issues);
}

function dtdReqDate(parent: El, name: string, base: Path, issues: Issue[]): Date {
  const el = dtdChild(parent, name);
  if (el === null) {
    issues.push(issue(base.concat(name), `missing required field <${name}>`));
    return new Date(0);
  }
  const v = dtdText(el);
  const d = parseDtdDate(v);
  if (d === null) {
    issues.push(issue(base.concat(name), `invalid datetime for <${name}>: "${v}"`));
    return new Date(0);
  }
  return d;
}

function dtdOptDate(parent: El, name: string, base: Path, issues: Issue[]): Date | null {
  const el = dtdChild(parent, name);
  if (el === null) return null;
  const v = dtdText(el);
  if (v === '') return null;
  const d = parseDtdDate(v);
  if (d === null) {
    issues.push(issue(base.concat(name), `invalid datetime for <${name}>: "${v}"`));
    return null;
  }
  return d;
}

function dtdPerson(
  el: El | null,
  base: Path,
  issues: Issue[],
  name: string,
): BugzillaDtdPerson | null {
  if (el === null) return null;
  const email = dtdText(el);
  if (email === '') {
    issues.push(issue(base.concat(name), `missing required field <${name}>`));
    return null;
  }
  const attr = el.attrs.name;
  const personName = attr === undefined ? null : attr.trim();
  return { email, name: personName === '' ? null : personName };
}

function dtdReqPerson(el: El | null, base: Path, issues: Issue[], name: string): BugzillaDtdPerson {
  const p = dtdPerson(el, base, issues, name);
  return p ?? { email: '', name: null };
}

function parseDtdFlag(el: El, base: Path, issues: Issue[]): BugzillaDtdFlag {
  const missing = (attr: string) =>
    issues.push(issue(base.concat(attr), `missing required attribute ${attr} on <flag>`));
  const name = el.attrs.name?.trim() ?? '';
  if (name === '') missing('name');
  const id = el.attrs.id?.trim() ?? '';
  if (id === '') missing('id');
  const typeId = el.attrs.type_id?.trim() ?? '';
  if (typeId === '') missing('type_id');
  const status = el.attrs.status?.trim() ?? '';
  if (status === '') missing('status');
  const setter = el.attrs.setter?.trim() ?? '';
  if (setter === '') missing('setter');
  const requestee = el.attrs.requestee?.trim() ?? null;
  return {
    id,
    name,
    typeId,
    status,
    setter: { email: setter, name: null },
    requestee: requestee === null || requestee === '' ? null : { email: requestee, name: null },
  };
}

function parseDtdAttachment(el: El, base: Path, issues: Issue[]): BugzillaDtdAttachment {
  const id = dtdReqInt(el, 'attachid', base, issues);
  const date = dtdReqDate(el, 'date', base, issues);
  const deltaTs = dtdReqDate(el, 'delta_ts', base, issues);
  const description = dtdReqStr(el, 'desc', base, issues);
  const filename = dtdReqStr(el, 'filename', base, issues);
  const mimeType = dtdReqStr(el, 'type', base, issues);
  const size = dtdReqInt(el, 'size', base, issues);
  const attacherEl = dtdChild(el, 'attacher');
  const attacher = dtdReqPerson(attacherEl, base, issues, 'attacher');
  const isPatch = (el.attrs.ispatch ?? '0').trim() === '1';
  const isObsolete = (el.attrs.isobsolete ?? '0').trim() === '1';
  const isPrivate = (el.attrs.isprivate ?? '0').trim() === '1';
  const dataEl = dtdChild(el, 'data');
  let data: Buffer | null = null;
  if (dataEl !== null) {
    const raw = dataEl.children.filter((c): c is string => typeof c === 'string').join('');
    const compact = raw.replace(/\s+/g, '');
    if (compact !== '') data = Buffer.from(compact, 'base64');
    else data = Buffer.from('');
  }
  const flags: BugzillaDtdFlag[] = [];
  for (const child of el.children) {
    if (typeof child === 'string') continue;
    if (child.name === 'flag') flags.push(parseDtdFlag(child, base.concat('flag'), issues));
    else if (child.name === 'token') continue;
    else if (
      [
        'attachid',
        'date',
        'delta_ts',
        'desc',
        'filename',
        'type',
        'size',
        'attacher',
        'data',
      ].includes(child.name)
    )
      continue;
    else issues.push(issue(base.concat(child.name), `unknown element <${child.name}>`));
  }
  return {
    id,
    date,
    deltaTs,
    description,
    filename,
    mimeType,
    size,
    attacher,
    isPatch,
    isObsolete,
    isPrivate,
    data,
    flags,
  };
}

function parseDtdComment(el: El, base: Path, issues: Issue[]): BugzillaDtdComment {
  const id = dtdReqInt(el, 'commentid', base, issues);
  const count = dtdOptInt(el, 'comment_count', base, issues) ?? 0;
  const attachId = dtdOptInt(el, 'attachid', base, issues);
  const authorEl = dtdChild(el, 'who');
  const author = dtdReqPerson(authorEl, base, issues, 'who');
  const when = dtdReqDate(el, 'bug_when', base, issues);
  const workTime = dtdOptStr(el, 'work_time');
  const textEl = dtdChild(el, 'thetext');
  const text =
    textEl === null
      ? ''
      : textEl.children.filter((c): c is string => typeof c === 'string').join('');
  if (textEl === null)
    issues.push(issue(base.concat('thetext'), `missing required field <thetext>`));
  const isprivate = (el.attrs.isprivate ?? '').trim();
  const isPrivate = isprivate === '1';
  // Unknown elements inside a long_desc are rejected.
  for (const child of el.children) {
    if (typeof child === 'string') continue;
    if (
      child.name !== 'commentid' &&
      child.name !== 'comment_count' &&
      child.name !== 'attachid' &&
      child.name !== 'who' &&
      child.name !== 'bug_when' &&
      child.name !== 'work_time' &&
      child.name !== 'thetext'
    )
      issues.push(issue(base.concat(child.name), `unknown element <${child.name}>`));
  }
  return { id, count, attachId, author, when, workTime, isPrivate, text };
}

function parseDtdBug(el: El, index: number, issues: Issue[]): BugzillaDtdBug {
  const base: Path = ['bugzilla', index];
  const error = (el.attrs.error ?? '').trim();
  if (error !== '') {
    const idEl = dtdChild(el, 'bug_id');
    const id = idEl === null ? NaN : dtdInt(dtdText(idEl), base, 'bug_id', issues);
    return { bugId: Number(id) || 0, error } as BugzillaDtdBug;
  }
  const bugId = dtdReqInt(el, 'bug_id', base, issues);
  const creationTs = dtdReqDate(el, 'creation_ts', base, issues);
  const shortDesc = dtdReqStr(el, 'short_desc', base, issues);
  const deltaTs = dtdReqDate(el, 'delta_ts', base, issues);
  const product = dtdReqStr(el, 'product', base, issues);
  const component = dtdReqStr(el, 'component', base, issues);
  const version = dtdReqStr(el, 'version', base, issues);
  const platform = dtdReqStr(el, 'rep_platform', base, issues);
  const os = dtdReqStr(el, 'op_sys', base, issues);
  const status = dtdReqStr(el, 'bug_status', base, issues);
  const priority = dtdReqStr(el, 'priority', base, issues);
  const severity = dtdReqStr(el, 'bug_severity', base, issues);
  const everconfirmed = dtdReqInt(el, 'everconfirmed', base, issues);
  const reporter = dtdReqPerson(dtdChild(el, 'reporter'), base, issues, 'reporter');
  const assignedTo = dtdReqPerson(dtdChild(el, 'assigned_to'), base, issues, 'assigned_to');

  let reporterAccessible = true;
  let cclistAccessible = true;
  let classificationId: number | null = null;
  let classification: string | null = null;
  const alias: string[] = [];
  const seeAlso: string[] = [];
  const keywords: string[] = [];
  const dependsOn: number[] = [];
  const blocks: number[] = [];
  const groups: BugzillaDtdGroup[] = [];
  const flags: BugzillaDtdFlag[] = [];
  const comments: BugzillaDtdComment[] = [];
  const attachments: BugzillaDtdAttachment[] = [];
  const cc: BugzillaDtdPerson[] = [];
  const customFields: BugzillaDtdCustomField[] = [];

  for (const child of el.children) {
    if (typeof child === 'string') continue;
    const childBase = base.concat(child.name);
    switch (child.name) {
      case 'alias':
        alias.push(dtdText(child));
        break;
      case 'see_also':
        seeAlso.push(dtdText(child));
        break;
      case 'keywords':
        keywords.push(dtdText(child));
        break;
      case 'dependson': {
        const v = dtdText(child);
        const n = dtdInt(v, childBase, 'dependson', issues);
        if (n !== null) dependsOn.push(n);
        break;
      }
      case 'blocked': {
        const v = dtdText(child);
        const n = dtdInt(v, childBase, 'blocked', issues);
        if (n !== null) blocks.push(n);
        break;
      }
      case 'cc': {
        const p = dtdPerson(child, childBase, issues, 'cc');
        if (p !== null) cc.push(p);
        break;
      }
      case 'group': {
        const gid = (child.attrs.id ?? '').trim();
        if (gid === '')
          issues.push(issue(childBase.concat('id'), `missing required attribute id on <group>`));
        groups.push({ id: gid, name: dtdText(child) });
        break;
      }
      case 'flag':
        flags.push(parseDtdFlag(child, childBase, issues));
        break;
      case 'long_desc':
        comments.push(parseDtdComment(child, childBase, issues));
        break;
      case 'attachment':
        attachments.push(parseDtdAttachment(child, childBase, issues));
        break;
      case 'reporter_accessible':
        reporterAccessible = parseAccessibleAttr(
          dtdText(child),
          childBase.concat('reporter_accessible'),
          issues,
        );
        break;
      case 'cclist_accessible':
        cclistAccessible = parseAccessibleAttr(
          dtdText(child),
          childBase.concat('cclist_accessible'),
          issues,
        );
        break;
      case 'classification_id':
        classificationId = dtdInt(
          dtdText(child),
          childBase.concat('classification_id'),
          'classification_id',
          issues,
        );
        break;
      case 'classification':
        classification = dtdText(child);
        break;
      case 'comment_sort_order':
      case 'token':
        break;
      default:
        if (child.name.startsWith('cf_'))
          customFields.push({ name: child.name, value: dtdText(child) });
        else if (
          [
            'bug_id',
            'creation_ts',
            'short_desc',
            'delta_ts',
            'product',
            'component',
            'version',
            'rep_platform',
            'op_sys',
            'bug_status',
            'resolution',
            'dup_id',
            'bug_file_loc',
            'status_whiteboard',
            'priority',
            'bug_severity',
            'target_milestone',
            'everconfirmed',
            'reporter',
            'assigned_to',
            'qa_contact',
            'estimated_time',
            'remaining_time',
            'actual_time',
            'deadline',
            'votes',
          ].includes(child.name)
        )
          break;
        else issues.push(issue(childBase, `unknown element <${child.name}>`));
        break;
    }
  }

  const resolution = dtdOptStr(el, 'resolution');
  const dupId = dtdOptInt(el, 'dup_id', base, issues);
  const bugFileLoc = dtdOptStr(el, 'bug_file_loc');
  const statusWhiteboard = dtdOptStr(el, 'status_whiteboard');
  const targetMilestone = dtdOptStr(el, 'target_milestone');
  const estimatedTime = dtdOptStr(el, 'estimated_time');
  const remainingTime = dtdOptStr(el, 'remaining_time');
  const actualTime = dtdOptStr(el, 'actual_time');
  const deadline = dtdOptDate(el, 'deadline', base, issues);
  const qaContact = dtdPerson(dtdChild(el, 'qa_contact'), base, issues, 'qa_contact');
  const votes = dtdOptInt(el, 'votes', base, issues);

  return {
    bugId,
    error: null,
    alias,
    creationTs,
    shortDesc,
    deltaTs,
    product,
    component,
    version,
    platform,
    os,
    status,
    resolution,
    duplicateOfId: dupId,
    seeAlso,
    bugFileLoc,
    statusWhiteboard,
    keywords,
    priority,
    severity,
    targetMilestone,
    dependsOn,
    blocks,
    everconfirmed,
    reporter,
    assignedTo,
    cc,
    estimatedTime,
    remainingTime,
    actualTime,
    deadline,
    qaContact,
    reporterAccessible,
    cclistAccessible,
    classificationId,
    classification,
    customFields,
    votes,
    groups,
    flags,
    comments,
    attachments,
  };
}

/**
 * Parses a Bugzilla 5.2 show_bug.cgi XML export into structured documents.
 * Throws a `ZodError` listing every problem (malformed XML, unknown elements, missing fields).
 */
export function parseBugzillaDtdXml(xml: string): BugzillaDtdDocument {
  const issues: Issue[] = [];
  const { root, issues: treeIssues } = buildTree(xml);
  issues.push(...treeIssues);
  if (root === null) {
    issues.push(issue([], 'no root element'));
  } else if (root.name !== 'bugzilla') {
    issues.push(issue([root.name], `expected <bugzilla> as root element, got <${root.name}>`));
  }
  const bugs: BugzillaDtdBug[] = [];
  let version = '';
  let urlbase = '';
  let maintainer = '';
  let exporter: string | null = null;
  if (root !== null && root.name === 'bugzilla') {
    version = (root.attrs.version ?? '').trim();
    urlbase = (root.attrs.urlbase ?? '').trim();
    maintainer = (root.attrs.maintainer ?? '').trim();
    exporter = root.attrs.exporter === undefined ? null : root.attrs.exporter.trim();
    if (version === '')
      issues.push(
        issue(['bugzilla', 'version'], `missing required attribute version on <bugzilla>`),
      );
    if (urlbase === '')
      issues.push(
        issue(['bugzilla', 'urlbase'], `missing required attribute urlbase on <bugzilla>`),
      );
    if (maintainer === '')
      issues.push(
        issue(['bugzilla', 'maintainer'], `missing required attribute maintainer on <bugzilla>`),
      );
    for (const child of root.children) {
      if (typeof child === 'string') continue;
      if (child.name !== 'bug') {
        issues.push(issue(['bugzilla', child.name], `unknown element <${child.name}>`));
        continue;
      }
      bugs.push(parseDtdBug(child, bugs.length, issues));
    }
  }
  if (issues.length > 0) throw new ZodError(issues);
  return { version, urlbase, maintainer, exporter, bugs };
}
