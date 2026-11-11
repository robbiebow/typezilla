import { describe, expect, it } from 'vitest';
import { createBugSchema } from '@typezilla/shared';

const base = {
  summary: 'Crash on startup',
  productId: 1,
  componentId: 2,
  versionId: 3,
  reporterEmail: 'reporter@example.com',
};

const parse = (extra: Record<string, unknown>) => createBugSchema.safeParse({ ...base, ...extra });

/** Message text of the first issue at `path`, or '' when none. */
const messageAt = (r: ReturnType<typeof parse>, path: string) =>
  r.success ? '' : (r.error.issues.find((i) => i.path[0] === path)?.message ?? '');

describe('createBugSchema alias', () => {
  it('keeps the alias on a valid value', () => {
    const r = parse({ alias: 'my-alias_1' });

    expect(r.success && r.data.alias).toBe('my-alias_1');
  });

  it('accepts a 40-character alias', () => {
    expect(parse({ alias: 'a'.repeat(40) }).success).toBe(true);
  });

  it('rejects a 41-character alias', () => {
    expect(parse({ alias: 'a'.repeat(41) }).success).toBe(false);
  });

  it('rejects an empty alias', () => {
    expect(parse({ alias: '' }).success).toBe(false);
  });

  it('rejects an alias containing a space', () => {
    const r = parse({ alias: 'has space' });

    expect(r.success).toBe(false);
    expect(messageAt(r, 'alias')).toMatch(/space/i);
  });

  it('rejects an alias containing a comma', () => {
    const r = parse({ alias: 'a,b' });

    expect(r.success).toBe(false);
    expect(messageAt(r, 'alias')).toMatch(/comma/i);
  });

  it('rejects a purely numeric alias', () => {
    const r = parse({ alias: '12345' });

    expect(r.success).toBe(false);
    expect(messageAt(r, 'alias')).toMatch(/numeric/i);
  });

  it('accepts an alias that mixes digits and letters', () => {
    expect(parse({ alias: '123abc' }).success).toBe(true);
  });

  it('accepts a null alias', () => {
    expect(parse({ alias: null }).success).toBe(true);
  });

  it('accepts a payload without an alias', () => {
    expect(parse({}).success).toBe(true);
  });
});

describe('createBugSchema whiteboard', () => {
  it('keeps a whiteboard value', () => {
    const r = parse({ whiteboard: '[needs-triage]' });

    expect(r.success && r.data.whiteboard).toBe('[needs-triage]');
  });

  it('accepts a 255-character whiteboard', () => {
    expect(parse({ whiteboard: 'w'.repeat(255) }).success).toBe(true);
  });

  it('rejects a 256-character whiteboard', () => {
    expect(parse({ whiteboard: 'w'.repeat(256) }).success).toBe(false);
  });
});

describe('createBugSchema keywords', () => {
  it('keeps a list of keyword names', () => {
    const r = parse({ keywords: ['crash', 'regression'] });

    expect(r.success && r.data.keywords).toEqual(['crash', 'regression']);
  });

  it('accepts an empty keyword list', () => {
    expect(parse({ keywords: [] }).success).toBe(true);
  });

  it('rejects a keyword list that is not an array', () => {
    expect(parse({ keywords: 'crash' }).success).toBe(false);
  });

  it('rejects an empty keyword name', () => {
    expect(parse({ keywords: [''] }).success).toBe(false);
  });

  it('rejects a 41-character keyword name', () => {
    expect(parse({ keywords: ['k'.repeat(41)] }).success).toBe(false);
  });

  it('accepts a 40-character keyword name', () => {
    expect(parse({ keywords: ['k'.repeat(40)] }).success).toBe(true);
  });

  it('rejects a keyword name with a space', () => {
    expect(parse({ keywords: ['two words'] }).success).toBe(false);
  });

  it('rejects a keyword name with a comma', () => {
    expect(parse({ keywords: ['a,b'] }).success).toBe(false);
  });
});

describe('createBugSchema deadline', () => {
  it('accepts an ISO date string', () => {
    expect(parse({ deadline: '2030-01-31' }).success).toBe(true);
  });

  it('accepts a null deadline', () => {
    expect(parse({ deadline: null }).success).toBe(true);
  });

  it('rejects a non-date string', () => {
    expect(parse({ deadline: 'next tuesday' }).success).toBe(false);
  });

  it('rejects an impossible calendar date', () => {
    expect(parse({ deadline: '2030-02-31' }).success).toBe(false);
  });
});

describe('createBugSchema assigneeEmail and qaContactEmail', () => {
  it.each(['assigneeEmail', 'qaContactEmail'])('keeps a valid %s', (field) => {
    const r = parse({ [field]: 'someone@example.com' });

    expect(r.success && (r.data as Record<string, unknown>)[field]).toBe('someone@example.com');
  });

  it.each(['assigneeEmail', 'qaContactEmail'])('rejects an invalid %s', (field) => {
    expect(parse({ [field]: 'not-an-email' }).success).toBe(false);
  });

  it.each(['assigneeEmail', 'qaContactEmail'])('accepts a null %s', (field) => {
    expect(parse({ [field]: null }).success).toBe(true);
  });
});
