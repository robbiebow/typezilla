import { describe, expect, it } from 'vitest';
import { ReportBuilder } from '../../../src/import/report';
import type { BugRow } from '../../../src/import/transform/bug';
import { writeBugBatch } from '../../../src/import/writers/bugs';
import type { WriterContext } from '../../../src/import/writers/context';

/**
 * M1 gate tester D (red step): the importer fails loudly on a bug_group_map
 * row whose group is unmapped.
 *
 * Contract for the builder (`src/import/writers/bugs.ts`): a bug_group_map row
 * referencing a source group that has no `group` ImportMap entry must reject
 * the whole bug batch with an error naming the offending bug and group —
 * never resolve having silently dropped the row (the current
 * `.filter((g) => g.groupId !== undefined)`), and never as a mere warning.
 * Restricted bugs must not become silently visible through a dropped group.
 *
 * RED state: `writeBugBatch` currently filters unmapped groups out and returns
 * normally, so these tests fail on the missing loud failure. That failure IS
 * the specification; nothing here works around it.
 */

interface Recorded {
  entity: string;
  table: string;
  rows: unknown[];
}

/** Minimal in-memory prisma for one writeBugBatch call: maps by entity, records createMany. */
function stubContext(maps: Record<string, Map<number, number>>) {
  const written: Recorded[] = [];
  const record = (table: string, rows: unknown[]) => {
    written.push({ entity: 'createMany', table, rows });
    return { count: rows.length };
  };
  const prisma = {
    importMap: {
      findMany: async ({ where }: { where: { entity: string } }) =>
        [...(maps[where.entity] ?? new Map<number, number>())].map(([sourceId, targetId]) => ({
          entity: where.entity,
          sourceId,
          targetId,
        })),
    },
    version: { findMany: async () => [] },
    milestone: { findMany: async () => [] },
    $transaction: async (fn: (tx: unknown) => Promise<unknown>) =>
      fn({
        bug: { createMany: async (a: { data: unknown[] }) => record('bug', a.data) },
        bugComment: { createMany: async (a: { data: unknown[] }) => record('bugComment', a.data) },
        bugCc: { createMany: async (a: { data: unknown[] }) => record('bugCc', a.data) },
        bugKeyword: { createMany: async (a: { data: unknown[] }) => record('bugKeyword', a.data) },
        bugActivity: {
          createMany: async (a: { data: unknown[] }) => record('bugActivity', a.data),
        },
        bugCustomValue: {
          createMany: async (a: { data: unknown[] }) => record('bugCustomValue', a.data),
        },
        bugGroup: { createMany: async (a: { data: unknown[] }) => record('bugGroup', a.data) },
        importMap: { createMany: async (a: { data: unknown[] }) => record('importMap', a.data) },
      }),
  };
  const report = new ReportBuilder({ dryRun: false });
  return { prisma, report, written, ctx: { prisma, report } as unknown as WriterContext };
}

const BUG: BugRow = {
  bug_id: 1,
  assigned_to: null,
  bug_status: 'NEW',
  resolution: null,
  short_desc: 'grouped bug',
  op_sys: 'All',
  rep_platform: 'All',
  priority: 'P2',
  bug_severity: 'normal',
  product_id: 10,
  component_id: 20,
  version: 'unspecified',
  target_milestone: '---',
  reporter: null,
  qa_contact: null,
  status_whiteboard: null,
  everconfirmed: 0,
  deadline: null,
  creation_ts: new Date('2026-01-01T00:00:00Z'),
  delta_ts: new Date('2026-01-01T00:00:00Z'),
};

const lookups = {
  userEmail: (id: number) => (id === null ? null : `user${id}@x.io`),
  fieldName: (id: number) => `field${id}`,
};

/** Maps for a fully resolvable, fresh bug (product/component/keyword), with group 3 mapped and 42 not. */
const baseMaps = () => ({
  bug: new Map<number, number>(),
  product: new Map([[10, 100]]),
  component: new Map([[20, 200]]),
  keyword: new Map<number, number>(),
  group: new Map([[3, 300]]),
});

const run = (ctx: WriterContext, bugGroups: { bug_id: number; group_id: number }[]) =>
  writeBugBatch(ctx, {
    bugs: [BUG],
    comments: [],
    cc: [],
    keywords: [],
    activity: [],
    bugGroups,
    lookups,
  });

describe('writeBugBatch — bug_group_map with an unmapped group', () => {
  it('rejects when a bug_group_map row references a group with no ImportMap entry', async () => {
    const { ctx } = stubContext(baseMaps());

    await expect(run(ctx, [{ bug_id: 1, group_id: 42 }])).rejects.toThrow(
      'bug 1 references unmapped group 42; refusing to write bug batch with a dropped group',
    );
  });

  it('names the offending bug and group in the rejection', async () => {
    const { ctx } = stubContext(baseMaps());

    await expect(run(ctx, [{ bug_id: 1, group_id: 42 }])).rejects.toThrow(
      /^bug 1 references unmapped group 42/,
    );
  });

  it('rejects the whole batch (no partial write, no silently dropped group)', async () => {
    const { ctx, written, report } = stubContext(baseMaps());

    await expect(
      run(ctx, [
        { bug_id: 1, group_id: 3 },
        { bug_id: 1, group_id: 42 },
      ]),
    ).rejects.toThrow(/group/i);

    // Nothing was written — the batch is atomic — and the drop is not downgraded to a warning.
    expect(written).toEqual([]);
    expect(report.build().warnings.filter((w) => /group/i.test(w.code))).toEqual([]);
  });
});
