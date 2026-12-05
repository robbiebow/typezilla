import { z } from 'zod';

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
export const DEFAULT_COLUMNS: string[] = [
  'id',
  'summary',
  'status',
  'priority',
  'assignee',
  'product',
];

/** Legacy web bug-list defaults, including voting and time-tracking columns. */
export const DEFAULT_BUGLIST_COLUMNS: string[] = [
  'id',
  'summary',
  'status',
  'priority',
  'assignee',
  'votes',
  'estimatedTime',
  'remainingTime',
  'actualTime',
];

/**
 * Every column `sort=` accepts. Sorting `keywords` orders by relation count,
 * which is not meaningful scalar ordering: `keywords` stays selectable via
 * `columns=` but is not sortable.
 */
export const SORTABLE_COLUMNS: string[] = COLUMNS.filter((column) => column !== 'keywords');

/**
 * `sort=` query parameter: a comma-separated list of sortable columns, applied
 * left-to-right (M4 multi-column sorting).
 */
export const sortColumnsQuerySchema = z
  .string()
  .refine(
    (raw) => raw.split(',').every((key) => SORTABLE_COLUMNS.includes(key)),
    'sort must be comma-separated sortable columns',
  )
  .optional();

/** `dir=` query parameter: comma-separated `asc`/`desc`, one per `sort=` key. */
export const sortDirectionsQuerySchema = z
  .string()
  .refine(
    (raw) => raw.split(',').every((dir) => dir === 'asc' || dir === 'desc'),
    'dir must be comma-separated asc/desc',
  )
  .optional();
