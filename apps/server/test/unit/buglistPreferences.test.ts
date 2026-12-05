import { beforeEach, describe, expect, it, vi } from 'vitest';
import { DEFAULT_BUGLIST_COLUMNS } from '@typezilla/shared';
import {
  getBuglistPreferences,
  updateBuglistPreferences,
} from '../../src/repositories/buglistPreferencesRepository';

const db = vi.hoisted(() => ({
  findMany: vi.fn(),
  transaction: vi.fn(),
  upsert: vi.fn(),
}));

vi.mock('../../src/db', () => ({
  prisma: {
    userSettingPreference: { findMany: db.findMany, upsert: db.upsert },
    $transaction: db.transaction,
  },
}));

beforeEach(() => {
  vi.clearAllMocks();
});

describe('bug-list preference decode hardening', () => {
  it('filters stale and malformed stored sort keys while preserving valid ordered sorts', async () => {
    db.findMany.mockResolvedValue([
      {
        name: 'buglist_sort',
        value: 'status:desc,retired_column:asc,priority:sideways,severity:asc',
      },
    ]);

    const preferences = await getBuglistPreferences(42);

    // severity is a valid, pinned sortable column (packages/shared/test/search/columns.test.ts),
    // so it survives the filter; a stored key is dropped only when the column is stale
    // or the direction is malformed.
    expect(preferences.sort).toEqual([
      { column: 'status', direction: 'desc' },
      { column: 'severity', direction: 'asc' },
    ]);
  });

  it('falls back to default columns when the stored selection is empty', async () => {
    db.findMany.mockResolvedValue([{ name: 'buglist_columns', value: '' }]);

    const preferences = await getBuglistPreferences(42);

    expect(preferences.selectedColumns).toEqual(DEFAULT_BUGLIST_COLUMNS);
  });
});

describe('bug-list preference write hardening', () => {
  it('rejects an empty column selection without writing any preferences', async () => {
    await expect(updateBuglistPreferences(42, { selectedColumns: [] })).rejects.toThrow(
      'at least one column',
    );

    expect(db.transaction).not.toHaveBeenCalled();
    expect(db.upsert).not.toHaveBeenCalled();
  });
});
