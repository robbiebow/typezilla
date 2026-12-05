/**
 * M2 task 26. Contract for src/import/writers/savedSearches.ts (see helpers/importWriters.ts):
 *
 *   writeSavedSearches(ctx: WriterContext, input: {
 *     queries: NamedQueryRow[];                        // source `namedqueries`
 *     lookups: { userEmail(id: number): string | null };
 *   }): Promise<void>
 *   - Converts each query with convertSavedSearch (warnings go to ctx.report). A converted query becomes a
 *     SavedSearch { userId = target user whose folded email = ownerEmail, name, chart = converted chart,
 *     isShared: false } and an ImportMap 'savedSearch' row. Users must already be imported.
 *   - An unconverted query writes NO row and no ImportMap row; it appears in the report only, as the
 *     SAVED_SEARCH_UNCONVERTED warning raised by the transform.
 *   - A query already in ImportMap is skipped (report.skipped('savedSearch')).
 */
import { beforeAll, describe, expect, it } from 'vitest';
import { prisma } from '../../src/db';
import { convertSavedSearch } from '../../src/import/transform/savedSearch';
import {
  importUsers,
  newCtx,
  readSource,
  writer,
  type Ctx,
  type Source,
} from '../helpers/importWriters';

let s: Source;
beforeAll(async () => {
  s = await readSource();
});

const run = async (ctx: Ctx = newCtx()) => {
  const { writeSavedSearches } = await writer('savedSearches');
  await writeSavedSearches(ctx, { queries: s.namedqueries!, lookups: { userEmail: s.userEmail } });
  return ctx;
};
const prepare = () => importUsers(newCtx(), s);
const expectedChart = (id: number) => {
  const c = convertSavedSearch(s.namedqueries!.find((q) => q.id === id) as never, {
    userEmail: s.userEmail,
  });
  if (c.unconverted) throw new Error('fixture query should convert');
  return c.chart;
};

describe('writeSavedSearches (task 26)', () => {
  it('saves a converted query with the converted chart, unshared', async () => {
    await prepare();

    await run();

    const row = await prisma.savedSearch.findFirst({ where: { name: 'Open widgets' } });
    expect(row).toMatchObject({ isShared: false });
    expect(row!.chart).toEqual(expectedChart(1));
  });

  it('owns the saved search by the folded email of the source user', async () => {
    await prepare();

    await run();

    const alice = await prisma.user.findUnique({ where: { email: 'alice@example.com' } });
    expect((await prisma.savedSearch.findFirst({ where: { name: 'Open widgets' } }))!.userId).toBe(
      alice!.id,
    );
  });

  it('resolves the owner of a case-duplicate source user to the merged user', async () => {
    await prepare();

    await run();

    const bob = await prisma.user.findUnique({ where: { email: 'bob@example.com' } });
    expect((await prisma.savedSearch.findFirst({ where: { name: 'Bobs widgets' } }))!.userId).toBe(
      bob!.id,
    );
  });

  it('writes no row for a query that does not convert', async () => {
    await prepare();

    await run();

    expect(await prisma.savedSearch.findMany({ where: { name: 'Complex' } })).toEqual([]);
    expect(await prisma.savedSearch.count()).toBe(2);
  });

  it('lists the unconverted query in the report with SAVED_SEARCH_UNCONVERTED', async () => {
    await prepare();

    const ctx = await run();

    expect(ctx.report.build().warnings).toContainEqual(
      expect.objectContaining({ code: 'SAVED_SEARCH_UNCONVERTED', sourceId: 2 }),
    );
  });

  it('records only the converted queries in ImportMap', async () => {
    await prepare();

    await run();

    const rows = await prisma.importMap.findMany({
      where: { entity: 'savedSearch' },
      orderBy: { sourceId: 'asc' },
    });
    expect(rows.map((r) => r.sourceId)).toEqual([1, 3]);
  });

  it('reports the written saved searches', async () => {
    await prepare();

    const ctx = await run();

    expect(ctx.report.build().entities.savedSearch!.written).toBe(2);
  });

  it('second call writes nothing and does not duplicate', async () => {
    await prepare();
    await run();

    const second = await run();

    expect(await prisma.savedSearch.count()).toBe(2);
    expect(second.report.build().entities.savedSearch).toMatchObject({ written: 0, skipped: 2 });
  });
});
