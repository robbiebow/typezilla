/** PV1 M1 wave C, task 9: chart fields for the parity fields (compile shape + schema acceptance). */
import { describe, expect, it } from 'vitest';
import { booleanChartSchema, compileChart, type BooleanChart } from '../../src/search/booleanChart';

const one = (field: string, operator: string, value = ''): BooleanChart => [
  [{ field, operator, value } as never],
];
const single = (field: string, operator: string, value = '') =>
  compileChart(one(field, operator, value)).where;
const wrapOr = (leaf: unknown) => ({ AND: [{ OR: [leaf] }] });

describe('booleanChartSchema parity fields', () => {
  it.each([
    'assigned_to',
    'qa_contact',
    'alias',
    'whiteboard',
    'target_milestone',
    'keywords',
    'everconfirmed',
  ])('accepts the chart field %s', (field) => {
    expect(booleanChartSchema.safeParse(one(field, 'equals', 'x')).success).toBe(true);
  });

  it('accepts the chart field deadline (with a valid date value)', () => {
    expect(booleanChartSchema.safeParse(one('deadline', 'equals', '2030-01-15')).success).toBe(
      true,
    );
  });
});

describe('compileChart parity fields', () => {
  it('maps assigned_to equals to the bug assigneeEmail column', () => {
    expect(single('assigned_to', 'equals', 'a@x.io')).toEqual(wrapOr({ assigneeEmail: 'a@x.io' }));
  });

  it('maps assigned_to contains to a substring match on assigneeEmail', () => {
    expect(single('assigned_to', 'contains', 'a@')).toEqual(
      wrapOr({ assigneeEmail: { contains: 'a@' } }),
    );
  });

  it('maps qa_contact equals to the qaContactEmail column', () => {
    expect(single('qa_contact', 'equals', 'qa@x.io')).toEqual(
      wrapOr({ qaContactEmail: 'qa@x.io' }),
    );
  });

  it('maps qa_contact isEmpty to a null qaContactEmail', () => {
    expect(single('qa_contact', 'isEmpty')).toEqual(wrapOr({ qaContactEmail: null }));
  });

  it('maps alias equals to the alias column', () => {
    expect(single('alias', 'equals', 'my-alias')).toEqual(wrapOr({ alias: 'my-alias' }));
  });

  it('maps alias startsWith to a prefix match on alias', () => {
    expect(single('alias', 'startsWith', 'my')).toEqual(wrapOr({ alias: { startsWith: 'my' } }));
  });

  it('maps whiteboard contains to a substring match on whiteboard', () => {
    expect(single('whiteboard', 'contains', 'blocked')).toEqual(
      wrapOr({ whiteboard: { contains: 'blocked' } }),
    );
  });

  it('maps whiteboard notEquals to NOT on the whiteboard column', () => {
    expect(single('whiteboard', 'notEquals', 'x')).toEqual(wrapOr({ NOT: { whiteboard: 'x' } }));
  });

  it('maps target_milestone equals to the joined milestone name', () => {
    expect(single('target_milestone', 'equals', '1.0')).toEqual(
      wrapOr({ targetMilestone: { name: '1.0' } }),
    );
  });

  it('maps target_milestone contains to a substring match on the milestone name', () => {
    expect(single('target_milestone', 'contains', '1.')).toEqual(
      wrapOr({ targetMilestone: { name: { contains: '1.' } } }),
    );
  });

  it('maps keywords equals to "has a keyword named" (anyexact semantics)', () => {
    expect(single('keywords', 'equals', 'crash')).toEqual(
      wrapOr({ keywords: { some: { keyword: { name: 'crash' } } } }),
    );
  });

  it('maps keywords contains to "has a keyword containing"', () => {
    expect(single('keywords', 'contains', 'cra')).toEqual(
      wrapOr({ keywords: { some: { keyword: { name: { contains: 'cra' } } } } }),
    );
  });

  it('maps keywords notEquals to "has no keyword named" (nowords semantics)', () => {
    expect(single('keywords', 'notEquals', 'crash')).toEqual(
      wrapOr({ NOT: { keywords: { some: { keyword: { name: 'crash' } } } } }),
    );
  });

  it('maps everconfirmed equals "true" to boolean true', () => {
    expect(single('everconfirmed', 'equals', 'true')).toEqual(wrapOr({ everconfirmed: true }));
  });

  it('maps everconfirmed equals "false" to boolean false', () => {
    expect(single('everconfirmed', 'equals', 'false')).toEqual(wrapOr({ everconfirmed: false }));
  });

  it('maps deadline equals an ISO date to a Date value', () => {
    expect(single('deadline', 'equals', '2030-01-15')).toEqual(
      wrapOr({ deadline: new Date('2030-01-15') }),
    );
  });

  it('maps deadline isEmpty to a null deadline', () => {
    expect(single('deadline', 'isEmpty')).toEqual(wrapOr({ deadline: null }));
  });
});
