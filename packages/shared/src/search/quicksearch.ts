import type { BooleanChart, Condition, Operator } from './booleanChart';

export type SearchClause =
  | {
      field: string;
      value: string;
      operator?: string;
      negated?: boolean;
    }
  | { any: SearchClause[] };

type Token = string;

/** Splits whitespace-separated tokens while keeping quoted segments attached to their word. */
function tokenize(input: string): Token[] {
  const tokens: Token[] = [];
  const n = input.length;
  let i = 0;
  let buf = '';
  const flush = () => {
    if (buf) {
      tokens.push(buf);
      buf = '';
    }
  };
  while (i < n) {
    const ch = input[i];
    if (/\s/.test(ch)) {
      flush();
      i++;
      continue;
    }
    // An apostrophe is only a quote when it is NOT immediately preceded by a
    // word character (an ordinary contraction like "don't"); otherwise it is
    // a plain character.
    const isQuoteOpener = ch === '"' || (ch === "'" && !/[A-Za-z0-9_]/.test(input[i - 1] ?? ''));
    if (isQuoteOpener) {
      // Bare quoted phrase (or a quoted segment inside a word).
      const quote = ch;
      let j = i + 1;
      let seg = '';
      while (j < n && input[j] !== quote) {
        if (input[j] === '\\' && j + 1 < n && (input[j + 1] === '"' || input[j + 1] === "'")) {
          seg += input[j] + input[j + 1];
          j += 2;
        } else {
          seg += input[j];
          j++;
        }
      }
      if (j >= n) throw new Error('unbalanced quotes');
      if (buf) {
        buf += quote + seg + quote;
      } else {
        tokens.push(quote + seg + quote);
      }
      i = j + 1;
      continue;
    }
    buf += ch;
    i++;
  }
  flush();
  return tokens;
}

/** Unwraps a quoted segment (outer quotes) and unescapes backslashed quotes inside it. */
function stripQuotes(value: string): string {
  const m = /^(["'])(.*)\1$/s.exec(value);
  if (!m) return value;
  return m[2].replace(/\\(["'])/g, '$1');
}

const DATE_FIELDS = new Set(['creation_ts', 'delta_ts', 'deadline']);
const RELATIVE_DATE_VALUE = /^[+-]?\d{1,6}(m|h|d|w)$/;

/** Relative/ISO validation for date-bearing values; throws Error (mapped to 400). */
function validateDateFieldValue(field: string, value: string): void {
  if (RELATIVE_DATE_VALUE.test(value)) return;
  if (!Number.isNaN(Date.parse(value))) return;
  throw new Error(`invalid date value for ${field}: ${value}`);
}

/** Validates a numeric bug_id; throws Error (mapped to 400). */
function validateBugIdValue(value: string): void {
  if (!/^\d+$/.test(value)) throw new Error(`invalid bug id: ${value}`);
}

/** Splits on a comma outside quotes; each piece is a quote-preserving raw segment. */
function splitQuoted(value: string): string[] {
  const parts: string[] = [];
  let cur = '';
  let quote: string | null = null;
  let i = 0;
  while (i < value.length) {
    const ch = value[i];
    if (quote) {
      if (ch === '\\' && i + 1 < value.length && (value[i + 1] === '"' || value[i + 1] === "'")) {
        cur += ch + value[i + 1];
        i += 2;
        continue;
      }
      if (ch === quote) quote = null;
      cur += ch;
      i++;
      continue;
    }
    const isQuoteOpener = ch === '"' || (ch === "'" && !/[A-Za-z0-9_]/.test(value[i - 1] ?? ''));
    if (isQuoteOpener) {
      quote = ch;
      cur += ch;
      i++;
      continue;
    }
    if (ch === ',') {
      parts.push(cur);
      cur = '';
      i++;
      continue;
    }
    cur += ch;
    i++;
  }
  parts.push(cur);
  return parts;
}

const OPERATOR_SYMBOLS = ['!=', '>=', '<=', '=', '<', '>', ':'];

/** Finds the first (leftmost) operator symbol outside quotes; longest match at each position. */
function splitOperator(
  token: string,
): { symbol: string; fieldPart: string; valuePart: string } | null {
  let quote: string | null = null;
  let i = 0;
  while (i < token.length) {
    const ch = token[i];
    if (quote) {
      if (ch === '\\' && i + 1 < token.length && (token[i + 1] === '"' || token[i + 1] === "'")) {
        i += 2;
        continue;
      }
      if (ch === quote) quote = null;
      i++;
      continue;
    }
    const isQuoteOpener = ch === '"' || (ch === "'" && !/[A-Za-z0-9_]/.test(token[i - 1] ?? ''));
    if (isQuoteOpener) {
      quote = ch;
      i++;
      continue;
    }
    // A field name must precede the operator; an operator at position 0 means
    // a bare word that starts with one (e.g. `<script>`), not field syntax.
    if (i > 0) {
      for (const op of OPERATOR_SYMBOLS) {
        if (token.startsWith(op, i)) {
          return {
            symbol: op,
            fieldPart: token.slice(0, i),
            valuePart: token.slice(i + op.length),
          };
        }
      }
    }
    i++;
  }
  return null;
}

/** Known field names and their aliases, in the 5.2 spellings. */
const FIELD_MAP: Record<string, string> = {
  summary: 'summary',
  description: 'comment',
  comment: 'comment',
  url: 'url',
  product: 'product',
  component: 'component',
  version: 'version',
  status: 'status',
  resolution: 'resolution',
  severity: 'severity',
  priority: 'priority',
  platform: 'platform',
  os: 'os',
  assignee: 'assignee',
  owner: 'assigned_to',
  assigned_to: 'assigned_to',
  reporter: 'reporter',
  qa_contact: 'qa_contact',
  cc: 'cc',
  alias: 'alias',
  whiteboard: 'whiteboard',
  sw: 'whiteboard',
  target_milestone: 'target_milestone',
  milestone: 'target_milestone',
  keywords: 'keywords',
  kw: 'keywords',
  bug_id: 'bug_id',
  creation_ts: 'creation_ts',
  delta_ts: 'delta_ts',
  deadline: 'deadline',
  votes: 'votes',
  estimatedTime: 'estimatedTime',
  remainingTime: 'remainingTime',
  actualTime: 'actualTime',
  flag: 'flag',
  requestee: 'requestee',
  setter: 'setter',
  attachmentDescription: 'attachmentDescription',
  attachmentData: 'attachmentData',
  attachmentMimeType: 'attachmentMimeType',
  attachdesc: 'attachmentDescription',
  attachdata: 'attachmentData',
  attachmimetype: 'attachmentMimeType',
  blocked: 'blocked',
  dependson: 'dependson',
  see_also: 'see_also',
};

/** Resolves a field spelling: canonical name, an array of candidate canonical names when ambiguous, or undefined. */
function translateField(field: string): string | string[] | undefined {
  const key = field.toLowerCase();
  if (FIELD_MAP[key]) return FIELD_MAP[key];
  const matches = [
    ...new Set(
      Object.keys(FIELD_MAP)
        .filter((k) => k.startsWith(key))
        .map((k) => FIELD_MAP[k]),
    ),
  ];
  if (matches.length === 1) return matches[0];
  if (matches.length > 1) return matches;
  return undefined;
}

/** Known live priorities used only for the P1-n range shorthand (any P-number sequence). */
function priorityRange(start: number, end: number | undefined): string {
  const begin = Math.min(start, end ?? start);
  const finish = Math.max(start, end ?? start);
  const parts: string[] = [];
  for (let p = begin; p <= finish; p++) parts.push(`P${p}`);
  return parts.join(',');
}

// URL-ish: a scheme, localhost, an IPv4 address, a mailto: link, or a hostname (with dots) followed by a slash.
const URL_LIKE =
  /^[a-z][a-z0-9+.-]*:\/\/|^localhost(:\d+)?(\/|$)|^\d{1,3}(\.\d{1,3}){3}(:\d+)?(\/|$)|^mailto:|^[a-z0-9-]+(\.[a-z0-9-]+)+(:\d+)?\//i;

function specialFirstChars(ch: string, baseWord: string, negated: boolean): SearchClause | null {
  const value = baseWord.trim();
  if (!value) return null;
  switch (ch) {
    case '#':
      return { field: 'summary', value: baseWord, negated: negated || undefined };
    case ':': {
      const values = baseWord.split(',').filter((v) => v !== '');
      const clauses: SearchClause[] = [];
      for (const v of values) {
        clauses.push({ field: 'product', value: v, negated: negated || undefined });
        clauses.push({ field: 'component', value: v, negated: negated || undefined });
      }
      return clauses.length > 1 ? { any: clauses } : clauses[0];
    }
    case '@':
      return { field: 'assigned_to', value: baseWord, negated: negated || undefined };
    case '[':
      return {
        any: [
          { field: 'summary', value: baseWord, negated: negated || undefined },
          { field: 'whiteboard', value: baseWord, negated: negated || undefined },
        ],
      };
    case '!':
      return {
        field: 'keywords',
        operator: 'anywords',
        value: baseWord,
        negated: negated || undefined,
      };
    default:
      return null;
  }
}

/** The bare-word / special-syntax path (not a field:value or special-first-char form). */
function defaultWords(term: string, negated: boolean): SearchClause[] {
  const clauses: SearchClause[] = [];
  const words = splitQuoted(term);
  for (const raw of words) {
    const word = stripQuotes(raw).trim();
    if (!word) continue;
    const pmatch = /^P(\d+)(?:-(\d+))?$/i.exec(word);
    if (pmatch) {
      clauses.push({
        field: 'priority',
        operator: 'anyexact',
        value: priorityRange(Number(pmatch[1]), pmatch[2] ? Number(pmatch[2]) : undefined),
        negated: negated || undefined,
      });
      continue;
    }
    if (URL_LIKE.test(word)) {
      const summaryClause = { field: 'summary', value: word, negated: negated || undefined };
      const urlClause = { field: 'url', value: word, negated: negated || undefined };
      if (negated) {
        // De Morgan: NOT(summary OR url) = (summary) AND (url)
        clauses.push(summaryClause, urlClause);
      } else {
        clauses.push({ any: [summaryClause, urlClause] });
      }
      continue;
    }
    clauses.push({ field: 'summary', value: word, negated: negated || undefined });
  }
  return clauses;
}

const SYMBOL_TO_OPERATOR: Record<string, string> = {
  '=': 'equals',
  '!=': 'notequals',
  '>=': 'greaterthaneq',
  '<=': 'lessthaneq',
  '>': 'greaterthan',
  '<': 'lessthan',
};

function fieldSyntax(
  term: string,
  _negated: boolean,
): { symbolicOperator: string; fields: string[]; values: string[] } | null {
  const split = splitOperator(term);
  if (!split) return null;
  const fields = splitQuoted(split.fieldPart);
  const values = splitQuoted(split.valuePart).map((v) => stripQuotes(v));
  if (fields.length === 0 || values.length === 0) return null;
  return { symbolicOperator: split.symbol, fields, values };
}

/**
 * Parses one term (a single top-level unit, after negation stripping and
 * separated by | semantics) into one or more clauses.
 */
function parseTerm(term: string): SearchClause[] {
  let negated = false;
  if (term.startsWith('-')) {
    negated = true;
    term = term.slice(1);
  }
  if (!term) return [];

  // Special first-character forms.
  if (term.length > 1 && '#:@[!'.includes(term[0])) {
    const clause = specialFirstChars(term[0], term.slice(1), negated);
    if (!clause) return [];
    if (negated && 'any' in clause) {
      // De Morgan: NOT(a OR b) = NOT a AND NOT b — flush each member as its own clause.
      return clause.any.map((c) => ({ ...c, negated: true }));
    }
    return [clause];
  }

  // Generic field:value / field<op>value / field1,field2:value1,value2.
  const parsed = fieldSyntax(term, negated);
  if (parsed && parsed.symbolicOperator !== undefined) {
    const translated = parsed.fields.map((f) => translateField(f));
    if (translated.some((t) => Array.isArray(t))) {
      const ambiguous = parsed.fields.find((_, i) => Array.isArray(translated[i]))!;
      throw new Error(`ambiguous field: ${ambiguous}`);
    }
    if (translated.every((t) => t !== undefined)) {
      const fields = translated as string[];
      const isQuotedValueForm = parsed.symbolicOperator === ':';
      const rawValues = parsed.values;
      const values: string[] = [];
      for (const rawValue of rawValues) {
        const value = stripQuotes(rawValue);
        values.push(value);
      }
      // Missing value with a comparison operator is an error; a plain `:` with an
      // empty value is dropped silently (existing behavior).
      if (values.some((v) => v === '') && parsed.symbolicOperator !== ':') {
        throw new Error('missing value');
      }
      // Date-bearing and numeric values are validated up front so an invalid
      // one maps to a 400 instead of a Prisma failure at query time.
      const usedFields = [...new Set(fields)];
      for (const field of usedFields) {
        for (const value of values) {
          if (value === '') continue;
          if (DATE_FIELDS.has(field)) validateDateFieldValue(field, value);
          if (field === 'bug_id') validateBugIdValue(value);
        }
      }
      const clauses: SearchClause[] = [];
      for (const field of fields) {
        for (const value of values) {
          if (value === '') continue;
          // Flag and requestee shortcut inside a field:value, mirroring 5.2.
          if (field === 'flag') {
            const flag = /^([^?]+\?)([^?]*)$/.exec(value);
            if (flag) {
              return [
                { field: 'flag', value: flag[1], negated: negated || undefined },
                { field: 'requestee', value: flag[2], negated: negated || undefined },
              ];
            }
          }
          clauses.push({
            field,
            operator: isQuotedValueForm ? undefined : SYMBOL_TO_OPERATOR[parsed.symbolicOperator],
            value,
            negated: negated || undefined,
          });
        }
      }
      if (clauses.length === 0) return [];
      // `!=` with multiple values is De Morgan-expanded into an AND of NOT
      // clauses (NOT(a OR b) = NOT a AND NOT b), and a negated term keeps its
      // members as a flat AND instead of an OR group.
      if (parsed.symbolicOperator === '!=' || negated) return clauses;
      // One field, one value: emit a single clause (or the flag pair).
      if (fields.length === 1 && values.filter((v) => v !== '').length === 1) {
        return [clauses[0]];
      }
      // Multiple fields/values become alternatives.
      return [{ any: clauses }];
    }
    // Some fields unparseable: fall through to the default summary handling.
  }

  // Flag + requestee shorthand (no operator): review?dev@example.com
  if (!term.startsWith('"') && !term.startsWith("'")) {
    const flag = /^([^?]+\?)([^?]*)$/.exec(term);
    if (flag && !term.includes(' ')) {
      return [
        { field: 'flag', value: flag[1], negated: negated || undefined },
        { field: 'requestee', value: flag[2], negated: negated || undefined },
      ];
    }
  }

  // A fully quoted string is a bare phrase (summary).
  return defaultWords(term, negated);
}

/**
 * Status shorthands (Bugzilla 5.2): the first-term shorthand expands into the
 * real status vocabulary of this deployment.
 */
const STATUS_SHORTHANDS: Record<string, string[]> = {
  all: [],
  open: ['UNCONFIRMED', 'CONFIRMED', 'IN_PROGRESS', 'REOPENED'],
  closed: ['CLOSED'],
  resolved: ['RESOLVED', 'VERIFIED', 'CLOSED'],
  new: ['UNCONFIRMED'],
};

/**
 * Expands an OR of terms whose terms may be AND-sets (multi-clause terms such as
 * the flag pair, or multi-word terms) into AND-of-OR top-level clauses. One
 * clause per combination of a clause from each term, emitted as an `any` group
 * (or a single clause when the group collapses to one).
 */
function expandOrTerms(parsedTerms: SearchClause[][]): SearchClause[] {
  let groups: SearchClause[][] = [[]];
  for (const clauses of parsedTerms) {
    const next: SearchClause[][] = [];
    for (const g of groups) {
      for (const c of clauses) next.push([...g, c]);
    }
    groups = next;
  }
  const result: SearchClause[] = [];
  for (const g of groups) {
    if (g.length === 0) continue;
    if (g.length === 1) result.push(g[0]);
    else result.push({ any: g });
  }
  return result;
}

/**
 * Parses Bugzilla-style quicksearch input into top-level AND-combined groups.
 * Each group is either a single clause or `{any: [...]}` for an OR of terms.
 * Comparison symbols map to the 5.2 operator names; the whole-input shape is
 * additive so existing simple `{field, value}` clauses are unchanged.
 */
export function parseQuickSearch(input: string): SearchClause[] {
  // Bug numbers only (comma/whitespace separated).
  const trimmed = input.replace(/^[\s,]+|[\s,]+$/g, '');
  if (!trimmed) return [];
  if (/^[0-9,\s]*$/.test(trimmed)) {
    const ids = trimmed.split(/[\s,]+/).filter(Boolean);
    return [{ field: 'bug_id', operator: 'anyexact', value: ids.join(',') }];
  }

  const tokens = tokenize(trimmed);
  if (tokens.length === 0) return [];

  // Cannot start with AND or OR; cannot end with AND, OR or NOT.
  if (tokens[0] === 'AND' || tokens[0] === 'OR') throw new Error('invalid query');
  const last = tokens[tokens.length - 1];
  if (last === 'AND' || last === 'OR' || last === 'NOT') throw new Error('invalid query');

  // Process NOT into a negation prefix (NOT NOT cancels; NOT before AND/OR is invalid).
  const processed: string[] = [];
  for (let i = 0; i < tokens.length; i++) {
    const t = tokens[i];
    if (t === 'NOT') {
      const next = tokens[i + 1];
      if (next === 'NOT') {
        i++;
        continue;
      }
      if (next === 'AND' || next === 'OR') throw new Error('invalid query');
      if (next === undefined) throw new Error('invalid query');
      processed.push(`-${next}`);
      i++;
      continue;
    }
    processed.push(t);
  }

  // Split into top-level AND groups; within a group, words joined by OR form an OR-set.
  const groups: string[][] = [];
  let cur: string[] = [];
  for (let i = 0; i < processed.length; i++) {
    const t = processed[i];
    if (t === 'AND') {
      if (processed[i + 1] === 'OR') throw new Error('invalid query');
      if (cur.length) groups.push(cur);
      cur = [];
    } else if (t === 'OR') {
      if (processed[i + 1] === 'AND') throw new Error('invalid query');
      cur.push('OR');
    } else {
      if (cur.length === 0) {
        cur = [t];
      } else if (cur[cur.length - 1] === 'OR') {
        cur.push(t);
      } else {
        groups.push(cur);
        cur = [t];
      }
    }
  }
  if (cur.length) groups.push(cur);

  const clauses: SearchClause[] = [];
  let first = true;
  for (const group of groups) {
    // Split a group into OR-terms.
    const terms: string[] = [];
    let curTerm: string[] = [];
    for (const t of group) {
      if (t === 'OR') {
        terms.push(curTerm.join(' '));
        curTerm = [];
      } else {
        curTerm.push(t);
      }
    }
    if (curTerm.length) terms.push(curTerm.join(' '));

    // 5.2's status shorthands only apply to the first group as a single term.
    if (first && terms.length === 1) {
      const shorthand = STATUS_SHORTHANDS[terms[0].toLowerCase()];
      if (shorthand !== undefined) {
        if (shorthand.length > 0) {
          clauses.push({ field: 'status', operator: 'anyexact', value: shorthand.join(',') });
        }
        first = false;
        continue;
      }
    }
    first = false;

    if (terms.length === 1) {
      clauses.push(...parseTerm(terms[0]));
      continue;
    }
    const parsedTerms: SearchClause[][] = terms
      .map((t) => parseTerm(t))
      .filter((parsed) => parsed.length > 0);
    if (parsedTerms.length === 0) continue;
    clauses.push(...expandOrTerms(parsedTerms));
  }

  return clauses;
}

/** 5.2 quicksearch operators translated onto the chart's operator vocabulary. */
const QUICKSEARCH_OPERATORS: Record<string, string> = {
  equals: 'equals',
  notequals: 'notEquals',
  greaterthaneq: 'greaterThanEq',
  greaterthan: 'greaterThan',
  lessthaneq: 'lessThanEq',
  lessthan: 'lessThan',
  substring: 'contains',
  casesubstring: 'contains',
  regexp: 'regexp',
  notregexp: 'notregexp',
  isempty: 'isEmpty',
  isnotempty: 'isNotEmpty',
  changedbefore: 'changedbefore',
  changedafter: 'changedafter',
  changedfrom: 'changedfrom',
  changedto: 'changedto',
  changedby: 'changedby',
};

/** Word operators: the value is a whitespace-separated phrase matched per word. */
const WORD_OPERATORS = new Set([
  'anywords',
  'anywordssubstr',
  'allwords',
  'allwordssubstr',
  'nowords',
  'nowordssubstr',
]);

/** Execution-only field mapping: quicksearch names → chart/Prisma column names. */
const EXEC_FIELD_MAP: Record<string, string> = {
  creation_ts: 'createdAt',
  delta_ts: 'updatedAt',
  bug_id: 'id',
  platform: 'hardware',
};

/** Fields quicksearch can execute; anything else reports unsupported instead of faking. */
const EXECUTABLE_FIELDS = new Set([
  'summary',
  'status',
  'priority',
  'severity',
  'assignee',
  'product',
  'component',
  'resolution',
  'assigned_to',
  'qa_contact',
  'alias',
  'whiteboard',
  'target_milestone',
  'keywords',
  'everconfirmed',
  'deadline',
  'votes',
  'estimatedTime',
  'remainingTime',
  'actualTime',
  'comment',
  'url',
  'bug_id',
  'creation_ts',
  'delta_ts',
  'version',
  'cc',
  'reporter',
  'platform',
  'os',
  'flag',
  'requestee',
  'setter',
  'blocked',
  'dependson',
  'see_also',
  'attachmentDescription',
  'attachmentData',
  'attachmentMimeType',
]);

/** Fields whose default (unspecified operator) form is a substring match. */
const SUBSTRING_FIELDS = new Set(['summary']);

type SimpleClause = { field: string; value: string; operator?: string; negated?: boolean };

/** Compiles one parsed clause (sans any-group wrapper) into one OR group of chart conditions. */
export function clauseToConditions(clause: SimpleClause): Condition[] {
  if (!EXECUTABLE_FIELDS.has(clause.field)) {
    throw new Error(`unsupported quicksearch field: ${clause.field}`);
  }
  const field = EXEC_FIELD_MAP[clause.field] ?? clause.field;
  if (clause.operator === 'anyexact') {
    return clause.value
      .split(',')
      .filter((v) => v !== '')
      .map((value) => ({
        field,
        operator: 'equals' as const,
        value: clause.field === 'bug_id' ? String(Number(value)) : value,
        negated: clause.negated,
      }));
  }
  if (clause.operator === 'notsubstring') {
    // "does not contain the phrase": a negated contains, not an equality test.
    // A programmatic clause-level negation flips it (NOT NOT contains = contains).
    return [
      {
        field,
        operator: 'contains' as const,
        value: clause.value,
        negated: clause.negated ? undefined : true,
      },
    ];
  }
  if (clause.operator !== undefined && WORD_OPERATORS.has(clause.operator)) {
    const noWords = clause.operator === 'nowords' || clause.operator === 'nowordssubstr';
    const negated = noWords !== !!clause.negated;
    return clause.value
      .split(/\s+/)
      .filter(Boolean)
      .map((word) => ({
        field,
        operator: 'contains' as const,
        value: word,
        negated: negated ? true : undefined,
      }));
  }
  const operator: Operator =
    clause.operator === undefined
      ? SUBSTRING_FIELDS.has(clause.field)
        ? 'contains'
        : 'equals'
      : resolveOperator(clause.operator);
  const value = clause.field === 'bug_id' ? String(Number(clause.value)) : clause.value;
  return [{ field, operator, value, negated: clause.negated }];
}

/** Unknown 5.2 operator names are a 400, never a silent equals. */
function resolveOperator(operator: string): Operator {
  const mapped = QUICKSEARCH_OPERATORS[operator];
  if (!mapped) throw new Error(`unknown quicksearch operator: ${operator}`);
  return mapped as Operator;
}

function clausesToConditions(clauses: SearchClause[]): Condition[] {
  const out: Condition[] = [];
  for (const clause of clauses) {
    if ('any' in clause) out.push(...clausesToConditions(clause.any));
    else out.push(...clauseToConditions(clause));
  }
  return out;
}

/**
 * One top-level clause as one or more AND-bound chart groups. Word-operator
 * clauses that AND-bind their words (all/no, or a negated any) contribute one
 * group per word instead of a single OR group.
 */
function clauseToGroups(clause: SimpleClause): Condition[][] {
  const operator = clause.operator;
  if (operator === 'anyexact' && clause.negated) {
    return clauseToConditions(clause).map((condition) => [condition]);
  }
  if (operator === undefined || !WORD_OPERATORS.has(operator)) {
    return [clauseToConditions(clause)];
  }
  const conditions = clauseToConditions(clause);
  if (conditions.length === 0) return [];
  const isAny = operator === 'anywords' || operator === 'anywordssubstr';
  const andBound = isAny === !!clause.negated;
  return andBound ? conditions.map((condition) => [condition]) : [conditions];
}

/** Translates parsed quicksearch clauses into a boolean chart (AND of OR-groups). */
export function quickSearchToChart(clauses: SearchClause[]): BooleanChart {
  const chart: BooleanChart = [];
  for (const clause of clauses) {
    if ('any' in clause) {
      chart.push(clausesToConditions(clause.any));
    } else {
      chart.push(...clauseToGroups(clause));
    }
  }
  return chart;
}
