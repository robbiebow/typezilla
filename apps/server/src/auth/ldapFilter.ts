/**
 * RFC 4515 search-filter subset (and/or/not, equality, presence, substring)
 * evaluated locally against a directory entry. The filter is administrator
 * configuration and never includes request input; an invalid filter throws so
 * callers fail closed.
 */
export type LdapFilter =
  | { op: 'and' | 'or'; filters: LdapFilter[] }
  | { op: 'not'; filter: LdapFilter }
  | { op: 'present'; attr: string }
  | { op: 'equals'; attr: string; value: string }
  | { op: 'substring'; attr: string; parts: string[] };

/** Decodes `\\XX` hex escapes in an assertion value. */
function unescapeValue(raw: string): string {
  const bytes: number[] = [];
  const encoder = new TextEncoder();
  for (let i = 0; i < raw.length; i += 1) {
    if (raw[i] === '\\') {
      const hex = raw.slice(i + 1, i + 3);
      if (!/^[0-9a-fA-F]{2}$/.test(hex)) throw new Error('invalid LDAP filter escape');
      bytes.push(parseInt(hex, 16));
      i += 2;
    } else {
      bytes.push(...encoder.encode(raw[i]!));
    }
  }
  return new TextDecoder().decode(Uint8Array.from(bytes));
}

/** Escapes a literal for use as an assertion value inside a filter (RFC 4515). */
export function escapeFilterValue(value: string): string {
  return value.replace(/[\\*()\0]/g, (ch) => `\\${ch.charCodeAt(0).toString(16).padStart(2, '0')}`);
}

export function parseLdapFilter(input: string): LdapFilter {
  let pos = 0;
  const fail = (): never => {
    throw new Error('invalid LDAP filter');
  };
  const parseList = (): LdapFilter[] => {
    const filters: LdapFilter[] = [];
    while (input[pos] === '(') filters.push(parseOne());
    if (filters.length === 0) fail();
    return filters;
  };
  function parseOne(): LdapFilter {
    if (input[pos] !== '(') fail();
    pos += 1;
    let result: LdapFilter;
    const head = input[pos];
    if (head === '&' || head === '|') {
      pos += 1;
      result = { op: head === '&' ? 'and' : 'or', filters: parseList() };
    } else if (head === '!') {
      pos += 1;
      result = { op: 'not', filter: parseOne() };
    } else {
      const end = input.indexOf(')', pos);
      const eq = input.indexOf('=', pos);
      if (end < 0 || eq < 0 || eq > end) fail();
      const attr = input.slice(pos, eq).trim();
      const raw = input.slice(eq + 1, end);
      if (!/^[A-Za-z][A-Za-z0-9.;-]*$/.test(attr)) fail();
      pos = end;
      if (raw === '*') result = { op: 'present', attr };
      else if (raw.includes('*'))
        result = { op: 'substring', attr, parts: raw.split('*').map(unescapeValue) };
      else result = { op: 'equals', attr, value: unescapeValue(raw) };
    }
    if (input[pos] !== ')') fail();
    pos += 1;
    return result;
  }
  const parsed = parseOne();
  if (pos !== input.length) fail();
  return parsed;
}

/** Attribute names a filter inspects (to request them from the directory). */
export function filterAttributes(filter: LdapFilter): string[] {
  if (filter.op === 'and' || filter.op === 'or') return filter.filters.flatMap(filterAttributes);
  if (filter.op === 'not') return filterAttributes(filter.filter);
  if (filter.op === 'present' || filter.op === 'equals' || filter.op === 'substring') {
    return [filter.attr];
  }
  return [];
}

function values(entry: Record<string, unknown>, attr: string): string[] {
  const key = Object.keys(entry).find((name) => name.toLowerCase() === attr.toLowerCase());
  if (key === undefined) return [];
  const raw = entry[key];
  return (Array.isArray(raw) ? raw : [raw]).filter((v): v is string => typeof v === 'string');
}

/** True when `entry` satisfies `filter` (attribute names and values compare case-insensitively). */
export function matchesFilter(filter: LdapFilter, entry: Record<string, unknown>): boolean {
  switch (filter.op) {
    case 'and':
      return filter.filters.every((f) => matchesFilter(f, entry));
    case 'or':
      return filter.filters.some((f) => matchesFilter(f, entry));
    case 'not':
      return !matchesFilter(filter.filter, entry);
    case 'present':
      return values(entry, filter.attr).length > 0;
    case 'equals':
      return values(entry, filter.attr).some((v) => v.toLowerCase() === filter.value.toLowerCase());
    case 'substring': {
      const [first, ...rest] = filter.parts.map((p) => p.toLowerCase());
      const last = rest.pop() ?? '';
      return values(entry, filter.attr).some((raw) => {
        const v = raw.toLowerCase();
        if (!v.startsWith(first!)) return false;
        let at = first!.length;
        for (const mid of rest) {
          const found = v.indexOf(mid, at);
          if (found < 0) return false;
          at = found + mid.length;
        }
        return v.length - last.length >= at && v.endsWith(last);
      });
    }
  }
}
