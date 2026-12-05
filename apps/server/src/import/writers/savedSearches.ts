import { convertSavedSearch, type NamedQueryRow } from '../transform/savedSearch';
import { lookupMap, recordMap, type WriterContext } from './context';

export interface SavedSearchesInput {
  queries: NamedQueryRow[];
  lookups: { userEmail(id: number): string | null };
}

export async function writeSavedSearches(
  ctx: WriterContext,
  input: SavedSearchesInput,
): Promise<void> {
  const { prisma, report } = ctx;
  for (const row of input.queries) {
    if ((await lookupMap(prisma, 'savedSearch', row.id)) !== null) {
      report.skipped('savedSearch');
      continue;
    }
    const converted = convertSavedSearch(row, input.lookups, report.warn.bind(report));
    if (converted.unconverted) continue;
    const owner = converted.ownerEmail
      ? await prisma.user.findUnique({ where: { email: converted.ownerEmail } })
      : null;
    if (!owner) {
      report.warn({
        code: 'ORPHAN_ROW',
        entity: 'savedSearch',
        sourceId: row.id,
        message: `Saved search '${row.name}' has no imported owner`,
      });
      continue;
    }
    await prisma.$transaction(async (tx) => {
      const saved = await tx.savedSearch.create({
        data: {
          userId: owner.id,
          name: converted.name,
          chart: converted.chart as never,
          isShared: false,
        },
      });
      await recordMap(tx, 'savedSearch', row.id, saved.id);
    });
    report.written('savedSearch');
  }
}
