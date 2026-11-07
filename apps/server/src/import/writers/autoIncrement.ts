import type { prisma } from '../../db';

const TABLES = ['Bug', 'BugComment', 'Attachment'] as const;

/** Sets each counter to max(id) + 1 so new rows follow the imported (preserved) ids. */
export async function bumpAutoIncrement(ctx: { prisma: typeof prisma }): Promise<void> {
  for (const table of TABLES) {
    const rows = await ctx.prisma.$queryRawUnsafe<{ next: bigint | number }[]>(
      `SELECT COALESCE(MAX(id), 0) + 1 AS next FROM \`${table}\``,
    );
    const next = Number(rows[0]!.next);
    await ctx.prisma.$executeRawUnsafe(`ALTER TABLE \`${table}\` AUTO_INCREMENT = ${next}`);
  }
}
