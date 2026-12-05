/**
 * pv3 M5 task 87 RED: exact mail/watch/whine source declarations.
 *
 * Ground truth for email_setting and whine_* is Bugzilla 5.2 Schema.pm and
 * test/fidelity/bz52-full.sql. component_watch is a legacy extension table,
 * not a stock 5.2 table; it is optional like the other milestone additions.
 */
import { describe, expect, it } from 'vitest';
import {
  OPTIONAL_SOURCE_TABLES,
  SOURCE_COLUMNS,
  SOURCE_KEYS,
} from '../../../src/import/source/columns';

const tables = [
  'email_setting',
  'component_watch',
  'whine_events',
  'whine_queries',
  'whine_schedules',
] as const;

describe('M5 email and component-watch source tables', () => {
  it('declares the complete email_setting enabled-cell key in Bugzilla source order', () => {
    expect(SOURCE_COLUMNS.email_setting).toEqual(['user_id', 'relationship', 'event']);
    expect(SOURCE_KEYS.email_setting).toEqual(['user_id', 'relationship', 'event']);
  });

  it('declares the legacy component_watch user/component pair and pages by that pair', () => {
    expect(SOURCE_COLUMNS.component_watch).toEqual(['user_id', 'component_id']);
    expect(SOURCE_KEYS.component_watch).toEqual(['user_id', 'component_id']);
  });
});

describe('M5 complete whine source tables', () => {
  it('declares every whine_events field, including subject, body and mailifnobugs', () => {
    expect(SOURCE_COLUMNS.whine_events).toEqual([
      'id',
      'owner_userid',
      'subject',
      'body',
      'mailifnobugs',
    ]);
    expect(SOURCE_KEYS.whine_events).toEqual(['id']);
  });

  it('declares every whine_queries field, including order, one-mail-per-bug and title', () => {
    expect(SOURCE_COLUMNS.whine_queries).toEqual([
      'id',
      'eventid',
      'query_name',
      'sortkey',
      'onemailperbug',
      'title',
    ]);
    expect(SOURCE_KEYS.whine_queries).toEqual(['id']);
  });

  it('declares every whine_schedules field, including next run and recipient type', () => {
    expect(SOURCE_COLUMNS.whine_schedules).toEqual([
      'id',
      'eventid',
      'run_day',
      'run_time',
      'run_next',
      'mailto',
      'mailto_type',
    ]);
    expect(SOURCE_KEYS.whine_schedules).toEqual(['id']);
  });
});

describe('M5 source compatibility', () => {
  it.each(tables)('treats %s as optional so an older source imports it as empty', (table) => {
    expect(OPTIONAL_SOURCE_TABLES.has(table)).toBe(true);
  });
});
