import { prisma } from '../db';

export const CORE_GROUPS = ['admin', 'editbugs', 'insider'] as const;

/** Idempotently creates the groups the app and the importer rely on. */
export async function ensureCoreGroups(): Promise<void> {
  for (const name of CORE_GROUPS) {
    await prisma.group.upsert({ where: { name }, update: {}, create: { name } });
  }
}
