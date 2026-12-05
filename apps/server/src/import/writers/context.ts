import type { prisma } from '../../db';
import type { ReportBuilder } from '../report';

export interface WriterContext {
  prisma: typeof prisma;
  report: ReportBuilder;
}

/** Anything that exposes the ImportMap delegate: the client or a transaction client. */
export type MapDb = Pick<typeof prisma, 'importMap'>;

export async function loadMap(db: MapDb, entity: string): Promise<Map<number, number>> {
  const rows = await db.importMap.findMany({ where: { entity } });
  return new Map(rows.map((r) => [r.sourceId, r.targetId]));
}

export async function lookupMap(
  db: MapDb,
  entity: string,
  sourceId: number,
): Promise<number | null> {
  const row = await db.importMap.findUnique({ where: { entity_sourceId: { entity, sourceId } } });
  return row?.targetId ?? null;
}

export async function recordMap(
  db: MapDb,
  entity: string,
  sourceId: number,
  targetId: number,
): Promise<void> {
  await db.importMap.create({ data: { entity, sourceId, targetId } });
}
