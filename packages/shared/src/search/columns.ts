/**
 * The bug list's column vocabulary (M5 follow-up): one source shared by the
 * REST layer (selectable `columns`, sortable `sort`) and the web UI.
 */

/** Every selectable list/CSV column. */
export const COLUMNS: string[] = [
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
];

/** The default column selection. */
export const DEFAULT_COLUMNS: string[] = ['id', 'summary', 'status', 'priority', 'assignee', 'product'];

/**
 * Every column `sort=` accepts. Sorting `keywords` orders by relation count,
 * which is not meaningful scalar ordering: `keywords` stays selectable via
 * `columns=` but is not sortable.
 */
export const SORTABLE_COLUMNS: string[] = COLUMNS.filter((column) => column !== 'keywords');
