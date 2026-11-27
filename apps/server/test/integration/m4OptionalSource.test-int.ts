/**
 * M4 importer RED: sources which predate the optional M4 tables remain valid.
 * The legacy Bugzilla fixture contains none of the tables listed below.
 */
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { MysqlSourceReader } from '../../src/import/source/mysqlReader';
import { loadBugzillaFixture } from '../helpers/bugzillaFixture';

const M4_TABLES = [
  'series',
  'series_categories',
  'series_data',
  'series_subscriptions',
  'category_group_map',
  'setting',
  'setting_value',
  'profile_setting',
  'namedquery_group_map',
  'namedqueries_link_in_footer',
  'bug_user_last_visit',
] as const;

let fixture: Awaited<ReturnType<typeof loadBugzillaFixture>>;
let reader: MysqlSourceReader | undefined;

beforeEach(async () => {
  fixture = await loadBugzillaFixture();
});

afterEach(async () => {
  await reader?.close();
  reader = undefined;
  await fixture.drop();
});

describe('absent optional M4 source tables', () => {
  it('reads every absent table as empty without issuing a failing SELECT', async () => {
    reader = new MysqlSourceReader(fixture.config, { charset: 'utf8mb4' });
    await reader.open();

    for (const table of M4_TABLES) {
      const rows: unknown[] = [];
      for await (const row of reader.readTable(table)) rows.push(row);
      expect(rows, table).toEqual([]);
    }
  });

});
