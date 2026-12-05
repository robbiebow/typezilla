/**
 * M4 importer RED: exact Bugzilla source shapes and legacy-optional behavior.
 *
 * Ground truth: /tmp/bugzilla-5.2/Bugzilla/DB/Schema.pm.
 * series_subscriptions is not a 5.2 table; its legacy shape is optional so a
 * source which has it can retain subscriptions without making 5.2 preflight fail.
 */
import { describe, expect, it } from 'vitest';
import {
  OPTIONAL_SOURCE_TABLES,
  SOURCE_COLUMNS,
  SOURCE_KEYS,
} from '../../../src/import/source/columns';

describe('M4 chart source tables', () => {
  it('declares series, categories, samples, legacy subscriptions and category group maps with exact 5.2-compatible columns', () => {
    expect(SOURCE_COLUMNS).toMatchObject({
      series: [
        'series_id',
        'creator',
        'category',
        'subcategory',
        'name',
        'frequency',
        'query',
        'is_public',
      ],
      series_categories: ['id', 'name'],
      series_data: ['series_id', 'series_date', 'series_value'],
      series_subscriptions: ['series_id', 'user_id'],
      category_group_map: ['category_id', 'group_id'],
    });
    expect(SOURCE_KEYS).toMatchObject({
      series: ['series_id'],
      series_categories: ['id'],
      series_data: ['series_id', 'series_date'],
      series_subscriptions: ['series_id', 'user_id'],
      category_group_map: ['category_id', 'group_id'],
    });
  });

  it('treats every chart table as optional so older sources import as empty', () => {
    for (const table of [
      'series',
      'series_categories',
      'series_data',
      'series_subscriptions',
      'category_group_map',
    ]) {
      expect(OPTIONAL_SOURCE_TABLES.has(table), table).toBe(true);
    }
  });
});

describe('M4 setting source tables', () => {
  it('declares global definitions, ordered legal values and per-user preferences verbatim', () => {
    expect(SOURCE_COLUMNS).toMatchObject({
      setting: ['name', 'default_value', 'is_enabled', 'subclass'],
      setting_value: ['name', 'value', 'sortindex'],
      profile_setting: ['user_id', 'setting_name', 'setting_value'],
    });
    expect(SOURCE_KEYS).toMatchObject({
      setting: ['name'],
      setting_value: ['name', 'value'],
      profile_setting: ['user_id', 'setting_name'],
    });
  });

  it('treats setting tables as optional for legacy sources', () => {
    for (const table of ['setting', 'setting_value', 'profile_setting']) {
      expect(OPTIONAL_SOURCE_TABLES.has(table), table).toBe(true);
    }
  });
});

describe('M4 saved-search metadata source tables', () => {
  it('declares group shares and per-user footer links separately from namedqueries', () => {
    expect(SOURCE_COLUMNS).toMatchObject({
      namedquery_group_map: ['namedquery_id', 'group_id'],
      namedqueries_link_in_footer: ['namedquery_id', 'user_id'],
    });
    expect(SOURCE_KEYS).toMatchObject({
      namedquery_group_map: ['namedquery_id', 'group_id'],
      namedqueries_link_in_footer: ['namedquery_id', 'user_id'],
    });
  });

  it('treats sharing and footer metadata as optional without changing namedqueries ownership', () => {
    expect(OPTIONAL_SOURCE_TABLES.has('namedquery_group_map')).toBe(true);
    expect(OPTIONAL_SOURCE_TABLES.has('namedqueries_link_in_footer')).toBe(true);
    expect(SOURCE_COLUMNS.namedqueries).toEqual(['id', 'userid', 'name', 'query']);
  });
});

describe('M4 last-visit source table', () => {
  it('declares the source id, user, bug and timestamp and pages by its primary key', () => {
    expect(SOURCE_COLUMNS.bug_user_last_visit).toEqual([
      'id',
      'user_id',
      'bug_id',
      'last_visit_ts',
    ]);
    expect(SOURCE_KEYS.bug_user_last_visit).toEqual(['id']);
  });

  it('is optional for sources which predate bug_user_last_visit', () => {
    expect(OPTIONAL_SOURCE_TABLES.has('bug_user_last_visit')).toBe(true);
  });
});
