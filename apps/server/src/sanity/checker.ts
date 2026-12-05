import { prisma } from '../db';
import { everconfirmedMismatchWhere, findMissingGroupControls, findOrphanedRows } from './queries';

export interface SanityProblem {
  check: string;
  message: string;
  count?: number;
  bugIds?: number[];
  repair: string | null;
}

const ascending = (ids: number[]) => [...new Set(ids)].sort((a, b) => a - b);

async function bugIdsWhere(where: object): Promise<number[]> {
  const bugs = await prisma.bug.findMany({ where, select: { id: true }, orderBy: { id: 'asc' } });
  return bugs.map((b) => b.id);
}

/** Runs every sanity check (read-only); returns `[]` when the database is healthy. */
export async function runSanityChecks(): Promise<SanityProblem[]> {
  const problems: SanityProblem[] = [];

  const orphans = await findOrphanedRows();
  if (orphans.length > 0) {
    problems.push({
      check: 'bug_reference_integrity',
      message: 'Rows reference bugs that no longer exist',
      count: orphans.length,
      bugIds: ascending(orphans.map((o) => o.bugId)),
      repair: 'remove_invalid_bug_references',
    });
  }

  const statuses = await prisma.fieldValue.findMany({ where: { field: 'status', isActive: true } });
  const invalid = await bugIdsWhere({ status: { notIn: statuses.map((s) => s.value) } });
  if (invalid.length > 0) {
    problems.push({
      check: 'invalid_status',
      message: 'Bugs have a status that is not an active status value',
      count: invalid.length,
      bugIds: invalid,
      repair: null,
    });
  }

  const duplicates = await bugIdsWhere({
    OR: [
      { resolution: 'DUPLICATE', duplicateOfId: null },
      {
        duplicateOfId: { not: null },
        OR: [{ resolution: null }, { resolution: { not: 'DUPLICATE' } }],
      },
    ],
  });
  if (duplicates.length > 0) {
    problems.push({
      check: 'duplicate_resolution_mismatch',
      message: 'Bugs have a duplicate target and resolution that disagree',
      count: duplicates.length,
      bugIds: duplicates,
      repair: null,
    });
  }

  const everconfirmed = await bugIdsWhere(await everconfirmedMismatchWhere());
  if (everconfirmed.length > 0) {
    problems.push({
      check: 'everconfirmed_mismatch',
      message: 'Bugs have an everconfirmed flag that disagrees with their status',
      count: everconfirmed.length,
      bugIds: everconfirmed,
      repair: 'repair_everconfirmed',
    });
  }

  const missing = await findMissingGroupControls();
  if (missing.length > 0) {
    problems.push({
      check: 'missing_group_control_map',
      message: "Bugs are in a group missing from their product's group control map",
      count: missing.length,
      bugIds: ascending(missing.map((m) => m.bugId)),
      repair: 'createmissinggroupcontrolmapentries',
    });
  }

  return problems;
}
