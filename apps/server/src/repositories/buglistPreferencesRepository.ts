import { COLUMNS, DEFAULT_BUGLIST_COLUMNS, SORTABLE_COLUMNS } from '@typezilla/shared';
import { prisma } from '../db';
import { ForbiddenError, ValidationError } from '../errors';
import { isTimeTrackingMember } from './timeTrackingRepository';

export interface BuglistSortKey {
  column: string;
  direction: 'asc' | 'desc';
}

export interface BuglistPreferences {
  availableColumns: string[];
  defaultColumns: string[];
  selectedColumns: string[];
  sort: BuglistSortKey[];
}

export interface BuglistPreferencesPatch {
  selectedColumns?: string[];
  sort?: BuglistSortKey[];
}

// One `UserSettingPreference` row per aspect; values stay under the column's
// 255-char cap for any selection of the built-in columns.
const COLUMNS_KEY = 'buglist_columns';
const SORT_KEY = 'buglist_sort';

const decodeColumns = (value: string | null | undefined): string[] => {
  if (value == null) return DEFAULT_BUGLIST_COLUMNS;
  const columns = [...new Set(value.split(',').filter((c) => COLUMNS.includes(c)))];
  // An empty or fully-stale stored selection must never render as a blank list.
  return columns.length === 0 ? DEFAULT_BUGLIST_COLUMNS : columns;
};

const decodeSort = (value: string | null | undefined): BuglistSortKey[] => {
  if (value == null) return [];
  const sorts: BuglistSortKey[] = [];
  const seen = new Set<string>();
  for (const part of value.split(',')) {
    const pieces = part.split(':');
    if (pieces.length !== 2) continue;
    const [column, direction] = pieces as [string, string];
    if (!SORTABLE_COLUMNS.includes(column)) continue;
    if (direction !== 'asc' && direction !== 'desc') continue;
    if (seen.has(column)) continue;
    seen.add(column);
    sorts.push({ column, direction });
  }
  return sorts;
};

/** The user's bug-list preferences; unset aspects fall back to the shared defaults. */
export async function getBuglistPreferences(userId: number): Promise<BuglistPreferences> {
  const rows = await prisma.userSettingPreference.findMany({
    where: { userId, name: { in: [COLUMNS_KEY, SORT_KEY] } },
  });
  const byKey = new Map(rows.map((row) => [row.name, row.value]));
  return {
    availableColumns: COLUMNS,
    defaultColumns: DEFAULT_BUGLIST_COLUMNS,
    selectedColumns: decodeColumns(byKey.get(COLUMNS_KEY)),
    sort: decodeSort(byKey.get(SORT_KEY)),
  };
}

/**
 * Partially updates the user's bug-list preferences and returns the complete
 * result. Unknown columns/sort keys are rejected without touching prior state.
 */
export async function updateBuglistPreferences(
  userId: number,
  patch: BuglistPreferencesPatch,
): Promise<BuglistPreferences> {
  if (patch.selectedColumns !== undefined) {
    if (patch.selectedColumns.length === 0)
      throw new ValidationError('at least one column is required');
    const unknown = patch.selectedColumns.find((column) => !COLUMNS.includes(column));
    if (unknown) throw new ValidationError(`unknown column: ${unknown}`);
    if (patch.selectedColumns.length > COLUMNS.length)
      throw new ValidationError('too many selected columns');
    const selectedColumns = [...new Set(patch.selectedColumns)];
    if (selectedColumns.join(',').length > 255)
      throw new ValidationError('too many selected columns');
    patch = { ...patch, selectedColumns };
  }
  if (patch.sort !== undefined) {
    const unknown = patch.sort.find((key) => !SORTABLE_COLUMNS.includes(key.column));
    if (unknown) throw new ValidationError(`unknown sort column: ${unknown.column}`);
    if (patch.sort.length > SORTABLE_COLUMNS.length)
      throw new ValidationError('too many sort columns');
    const seen = new Set<string>();
    const sort = patch.sort.filter((key) => !seen.has(key.column) && seen.add(key.column));
    const timeColumns = new Set(['estimatedTime', 'remainingTime', 'actualTime']);
    if (sort.length > 1 && sort.some((key) => timeColumns.has(key.column))) {
      throw new ValidationError('time columns cannot be mixed with other sort keys');
    }
    if (sort.some((key) => timeColumns.has(key.column)) && !(await isTimeTrackingMember(userId))) {
      throw new ForbiddenError('not allowed to sort by time columns');
    }
    if (sort.map((key) => `${key.column}:${key.direction}`).join(',').length > 255) {
      throw new ValidationError('too many sort columns');
    }
    patch = { ...patch, sort };
  }
  await prisma.$transaction([
    ...(patch.selectedColumns !== undefined
      ? [
          prisma.userSettingPreference.upsert({
            where: { userId_name: { userId, name: COLUMNS_KEY } },
            update: { value: patch.selectedColumns.join(',') },
            create: { userId, name: COLUMNS_KEY, value: patch.selectedColumns.join(',') },
          }),
        ]
      : []),
    ...(patch.sort !== undefined
      ? [
          prisma.userSettingPreference.upsert({
            where: { userId_name: { userId, name: SORT_KEY } },
            update: { value: patch.sort.map((key) => `${key.column}:${key.direction}`).join(',') },
            create: {
              userId,
              name: SORT_KEY,
              value: patch.sort.map((key) => `${key.column}:${key.direction}`).join(','),
            },
          }),
        ]
      : []),
  ]);
  return getBuglistPreferences(userId);
}
