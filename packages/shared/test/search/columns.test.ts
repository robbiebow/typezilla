import { describe, expect, it } from 'vitest';
import { COLUMNS, DEFAULT_COLUMNS, SORTABLE_COLUMNS } from '@typezilla/shared';

/**
 * M5 review follow-ups (shared sort source + keywords-sort removal):
 * the bug list's column vocabulary lives in @typezilla/shared so the REST
 * layer and the web validate against the same list.
 * - `COLUMNS` is every selectable list/CSV column (today's server list, unchanged).
 * - `DEFAULT_COLUMNS` is the default column selection.
 * - `SORTABLE_COLUMNS` is every column `sort=` accepts; relation-count sorting
 *   (`keywords`) is removed, but `keywords` stays selectable via `columns=`.
 */
describe('shared bug columns', () => {
  it('exports COLUMNS as the full selectable column list', () => {
    expect(COLUMNS).toEqual([
      'id',
      'summary',
      'status',
      'priority',
      'severity',
      'resolution',
      'createdAt',
      'updatedAt',
      'assigneeEmail',
      'qaContactEmail',
      'alias',
      'whiteboard',
      'targetMilestoneId',
      'deadline',
      'everconfirmed',
      'votes',
      'assignee',
      'product',
      'component',
      'keywords',
      'estimatedTime',
      'remainingTime',
      'actualTime',
    ]);
  });

  it('exports DEFAULT_COLUMNS', () => {
    expect(DEFAULT_COLUMNS).toEqual(['id', 'summary', 'status', 'priority', 'assignee', 'product']);
  });

  it('makes all three time columns sortable', () => {
    expect(SORTABLE_COLUMNS).toEqual(
      expect.arrayContaining(['estimatedTime', 'remainingTime', 'actualTime']),
    );
  });

  it('keeps every sortable column selectable (SORTABLE_COLUMNS ⊆ COLUMNS)', () => {
    for (const column of SORTABLE_COLUMNS) {
      expect(COLUMNS).toContain(column);
    }
  });

  it('keeps keywords selectable but not sortable', () => {
    expect(COLUMNS).toContain('keywords');
    expect(SORTABLE_COLUMNS).not.toContain('keywords');
  });

  it('still sorts by votes and id', () => {
    expect(SORTABLE_COLUMNS).toContain('votes');
    expect(SORTABLE_COLUMNS).toContain('id');
  });
});
