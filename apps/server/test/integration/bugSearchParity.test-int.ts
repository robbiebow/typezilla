/**
 * PV1 M1 wave C, task 9 (integration): chart fields and list columns for the parity fields.
 * Chart values are strings; everconfirmed uses 'true'/'false'; deadline uses an ISO date equal to the stored value.
 * New whitelisted columns: assigneeEmail, qaContactEmail, alias, whiteboard, targetMilestoneId, deadline,
 * everconfirmed, keywords (sorted string[] of names). The list has no sort parameter today, so "sortable" is not specified.
 */
import { describe, expect, it } from 'vitest';
import type { BooleanChart } from '@typezilla/shared';
import { prisma } from '../../src/db';
import { listBugs } from '../../src/repositories/bugRepository';
import { createTaxonomy, createUser, insertBug } from '../helpers/fixtures';

const ids = (r: { bugs: { id: number }[] }) => r.bugs.map((b) => b.id).sort((a, b) => a - b);
const chart = (field: string, operator: string, value?: string): BooleanChart => [
  [{ field, operator, value } as never],
];

async function withKeywords(bugId: number, names: string[]) {
  for (const name of names) {
    const kw = await prisma.keyword.upsert({ where: { name }, update: {}, create: { name } });
    await prisma.bugKeyword.create({ data: { bugId, keywordId: kw.id } });
  }
}

describe('listBugs chart: parity scalar fields', () => {
  it('filters by assigned_to equals', async () => {
    const user = await createUser();
    const t = await createTaxonomy('a');
    const hit = await insertBug(t);
    await insertBug(t);
    await prisma.bug.update({ where: { id: hit.id }, data: { assigneeEmail: 'dev@x.io' } });

    const r = await listBugs(user.id, { chart: chart('assigned_to', 'equals', 'dev@x.io') });

    expect(ids(r)).toEqual([hit.id]);
  });

  it('filters by qa_contact contains', async () => {
    const user = await createUser();
    const t = await createTaxonomy('a');
    const hit = await insertBug(t);
    await insertBug(t);
    await prisma.bug.update({ where: { id: hit.id }, data: { qaContactEmail: 'tester@x.io' } });

    const r = await listBugs(user.id, { chart: chart('qa_contact', 'contains', 'test') });

    expect(ids(r)).toEqual([hit.id]);
  });

  it('filters by alias equals', async () => {
    const user = await createUser();
    const t = await createTaxonomy('a');
    const hit = await insertBug(t);
    await insertBug(t);
    await prisma.bug.update({ where: { id: hit.id }, data: { alias: 'findme' } });

    const r = await listBugs(user.id, { chart: chart('alias', 'equals', 'findme') });

    expect(ids(r)).toEqual([hit.id]);
  });

  it('filters by whiteboard contains', async () => {
    const user = await createUser();
    const t = await createTaxonomy('a');
    const hit = await insertBug(t);
    await insertBug(t);
    await prisma.bug.update({ where: { id: hit.id }, data: { whiteboard: 'needs-triage soon' } });

    const r = await listBugs(user.id, { chart: chart('whiteboard', 'contains', 'triage') });

    expect(ids(r)).toEqual([hit.id]);
  });

  it('filters by target_milestone name (joined)', async () => {
    const user = await createUser();
    const t = await createTaxonomy('a');
    const m = await prisma.milestone.create({
      data: { name: 'Release-2', productId: t.product.id },
    });
    const hit = await insertBug(t);
    await insertBug(t);
    await prisma.bug.update({ where: { id: hit.id }, data: { targetMilestoneId: m.id } });

    const r = await listBugs(user.id, { chart: chart('target_milestone', 'equals', 'Release-2') });

    expect(ids(r)).toEqual([hit.id]);
  });

  it('filters by target_milestone isNotEmpty', async () => {
    const user = await createUser();
    const t = await createTaxonomy('a');
    const m = await prisma.milestone.create({ data: { name: 'M', productId: t.product.id } });
    const hit = await insertBug(t);
    await insertBug(t);
    await prisma.bug.update({ where: { id: hit.id }, data: { targetMilestoneId: m.id } });

    const r = await listBugs(user.id, { chart: chart('target_milestone', 'isNotEmpty') });

    expect(ids(r)).toEqual([hit.id]);
  });

  it('filters by everconfirmed equals true', async () => {
    const user = await createUser();
    const t = await createTaxonomy('a');
    const hit = await insertBug(t);
    await insertBug(t);
    await prisma.bug.update({ where: { id: hit.id }, data: { everconfirmed: true } });

    const r = await listBugs(user.id, { chart: chart('everconfirmed', 'equals', 'true') });

    expect(ids(r)).toEqual([hit.id]);
  });

  it('filters by everconfirmed equals false', async () => {
    const user = await createUser();
    const t = await createTaxonomy('a');
    const confirmed = await insertBug(t);
    const open = await insertBug(t);
    await prisma.bug.update({ where: { id: confirmed.id }, data: { everconfirmed: true } });

    const r = await listBugs(user.id, { chart: chart('everconfirmed', 'equals', 'false') });

    expect(ids(r)).toEqual([open.id]);
  });

  it('filters by deadline equals a date', async () => {
    const user = await createUser();
    const t = await createTaxonomy('a');
    const hit = await insertBug(t);
    await insertBug(t);
    await prisma.bug.update({ where: { id: hit.id }, data: { deadline: new Date('2030-01-15') } });

    const r = await listBugs(user.id, { chart: chart('deadline', 'equals', '2030-01-15') });

    expect(ids(r)).toEqual([hit.id]);
  });

  it('filters by deadline isEmpty', async () => {
    const user = await createUser();
    const t = await createTaxonomy('a');
    const withDeadline = await insertBug(t);
    const without = await insertBug(t);
    await prisma.bug.update({
      where: { id: withDeadline.id },
      data: { deadline: new Date('2030-01-15') },
    });

    const r = await listBugs(user.id, { chart: chart('deadline', 'isEmpty') });

    expect(ids(r)).toEqual([without.id]);
  });
});

describe('listBugs chart: keywords', () => {
  it('equals matches a bug that has the keyword among several (anyexact)', async () => {
    const user = await createUser();
    const t = await createTaxonomy('a');
    const hit = await insertBug(t);
    const other = await insertBug(t);
    await withKeywords(hit.id, ['crash', 'regression']);
    await withKeywords(other.id, ['docs']);

    const r = await listBugs(user.id, { chart: chart('keywords', 'equals', 'crash') });

    expect(ids(r)).toEqual([hit.id]);
  });

  it('equals does not match a keyword that merely contains the value', async () => {
    const user = await createUser();
    const t = await createTaxonomy('a');
    const bug = await insertBug(t);
    await withKeywords(bug.id, ['crash-loop']);

    const r = await listBugs(user.id, { chart: chart('keywords', 'equals', 'crash') });

    expect(ids(r)).toEqual([]);
  });

  it('contains matches a keyword by substring', async () => {
    const user = await createUser();
    const t = await createTaxonomy('a');
    const hit = await insertBug(t);
    await insertBug(t);
    await withKeywords(hit.id, ['crash-loop']);

    const r = await listBugs(user.id, { chart: chart('keywords', 'contains', 'crash') });

    expect(ids(r)).toEqual([hit.id]);
  });

  it('notEquals excludes bugs with the keyword and keeps bugs with none (nowords)', async () => {
    const user = await createUser();
    const t = await createTaxonomy('a');
    const tagged = await insertBug(t);
    const otherTag = await insertBug(t);
    const untagged = await insertBug(t);
    await withKeywords(tagged.id, ['crash', 'regression']);
    await withKeywords(otherTag.id, ['docs']);

    const r = await listBugs(user.id, { chart: chart('keywords', 'notEquals', 'crash') });

    expect(ids(r)).toEqual([otherTag.id, untagged.id].sort((a, b) => a - b));
  });

  it('isEmpty matches bugs without keywords', async () => {
    const user = await createUser();
    const t = await createTaxonomy('a');
    const tagged = await insertBug(t);
    const untagged = await insertBug(t);
    await withKeywords(tagged.id, ['crash']);

    const r = await listBugs(user.id, { chart: chart('keywords', 'isEmpty') });

    expect(ids(r)).toEqual([untagged.id]);
  });

  it('isNotEmpty matches bugs with at least one keyword', async () => {
    const user = await createUser();
    const t = await createTaxonomy('a');
    const tagged = await insertBug(t);
    await insertBug(t);
    await withKeywords(tagged.id, ['crash']);

    const r = await listBugs(user.id, { chart: chart('keywords', 'isNotEmpty') });

    expect(ids(r)).toEqual([tagged.id]);
  });
});

describe('listBugs columns: parity fields', () => {
  it('returns the scalar parity columns when requested', async () => {
    const user = await createUser();
    const t = await createTaxonomy('a');
    const m = await prisma.milestone.create({ data: { name: 'M', productId: t.product.id } });
    const bug = await insertBug(t);
    await prisma.bug.update({
      where: { id: bug.id },
      data: {
        assigneeEmail: 'dev@x.io',
        qaContactEmail: 'qa@x.io',
        alias: 'al',
        whiteboard: 'wb',
        targetMilestoneId: m.id,
        deadline: new Date('2030-01-15'),
        everconfirmed: true,
      },
    });
    const columns = [
      'id',
      'assigneeEmail',
      'qaContactEmail',
      'alias',
      'whiteboard',
      'targetMilestoneId',
      'deadline',
      'everconfirmed',
    ];

    const { bugs } = await listBugs(user.id, { columns });

    expect(Object.keys(bugs[0]).sort()).toEqual([...columns].sort());
    expect(bugs[0]).toMatchObject({
      assigneeEmail: 'dev@x.io',
      qaContactEmail: 'qa@x.io',
      alias: 'al',
      whiteboard: 'wb',
      targetMilestoneId: m.id,
      everconfirmed: true,
    });
    expect(bugs[0].deadline).toEqual(new Date('2030-01-15'));
  });

  it('returns the keywords column as a sorted array of names', async () => {
    const user = await createUser();
    const t = await createTaxonomy('a');
    const bug = await insertBug(t);
    await withKeywords(bug.id, ['regression', 'crash']);

    const { bugs } = await listBugs(user.id, { columns: ['id', 'keywords'] });

    expect(bugs[0].keywords).toEqual(['crash', 'regression']);
  });

  it('returns an empty keywords array for a bug without keywords', async () => {
    const user = await createUser();
    const t = await createTaxonomy('a');
    await insertBug(t);

    const { bugs } = await listBugs(user.id, { columns: ['id', 'keywords'] });

    expect(bugs[0].keywords).toEqual([]);
  });
});
