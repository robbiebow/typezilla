import { prisma } from '../db';

/**
 * The only table names the sanity-check raw SQL may interpolate.
 *
 * MySQL cannot parameterize identifiers, so safety rests entirely on these being literals.
 * Adding a table means editing this union as well as the list below, which makes an
 * accidental runtime value (a request field, a config read) a compile error rather than an
 * injection.
 */
type BugChildTable = 'BugComment' | 'BugCc' | 'BugActivity' | 'BugGroup';
type BugIdColumn = 'bugId' | 'bug_id';

/**
 * Child tables that reference Bug, with their bug id column.
 *
 * Never derive these from a request, configuration or database lookup.
 */
const BUG_CHILD_TABLES: readonly (readonly [BugChildTable, BugIdColumn])[] = [
  ['BugComment', 'bugId'],
  ['BugCc', 'bugId'],
  ['BugActivity', 'bugId'],
  ['BugGroup', 'bug_id'],
];

type Orphan = { table: string; bugId: number };

/** Ids of bugs referenced by child rows but missing from Bug, one entry per orphaned row. */
export async function findOrphanedRows(): Promise<Orphan[]> {
  const rows = await Promise.all(
    BUG_CHILD_TABLES.map(async ([table, column]) => {
      const found = await prisma.$queryRawUnsafe<{ bugId: number }[]>(
        `SELECT c.\`${column}\` AS bugId FROM \`${table}\` c WHERE NOT EXISTS (SELECT 1 FROM \`Bug\` b WHERE b.id = c.\`${column}\`)`,
      );
      return found.map((r) => ({ table, bugId: Number(r.bugId) }));
    }),
  );
  return rows.flat();
}

/** Deletes every orphaned child row; returns the number removed. */
export async function deleteOrphanedRows(): Promise<number> {
  let removed = 0;
  for (const [table, column] of BUG_CHILD_TABLES) {
    removed += Number(
      await prisma.$executeRawUnsafe(
        `DELETE c FROM \`${table}\` c WHERE NOT EXISTS (SELECT 1 FROM \`Bug\` b WHERE b.id = c.\`${column}\`)`,
      ),
    );
  }
  return removed;
}

/** Non-terminal status values from the status value list. */
export async function nonTerminalStatuses(): Promise<string[]> {
  const rows = await prisma.fieldValue.findMany({ where: { field: 'status', isTerminal: false } });
  return rows.map((r) => r.value);
}

/** Prisma filter for bugs whose everconfirmed flag disagrees with their status. */
export async function everconfirmedMismatchWhere() {
  const open = (await nonTerminalStatuses()).filter((s) => s !== 'UNCONFIRMED');
  return {
    OR: [
      { status: 'UNCONFIRMED', everconfirmed: true },
      { status: { in: open }, everconfirmed: false },
    ],
  };
}

type MissingControl = { bugId: number; productId: number; groupId: number };

/** (bug, product, group) triples where the bug's group has no control map row for its product. */
export async function findMissingGroupControls(): Promise<MissingControl[]> {
  const rows = await prisma.$queryRaw<MissingControl[]>`
    SELECT bg.bug_id AS bugId, b.productId AS productId, bg.group_id AS groupId
    FROM BugGroup bg JOIN Bug b ON b.id = bg.bug_id
    WHERE NOT EXISTS (
      SELECT 1 FROM ProductGroupControl pgc WHERE pgc.productId = b.productId AND pgc.groupId = bg.group_id)
    ORDER BY bg.bug_id`;
  return rows.map((r) => ({
    bugId: Number(r.bugId),
    productId: Number(r.productId),
    groupId: Number(r.groupId),
  }));
}
