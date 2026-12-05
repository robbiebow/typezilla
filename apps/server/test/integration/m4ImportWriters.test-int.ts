/**
 * M4 importer RED: real-dump writer fidelity, ImportMap resolution and re-runs.
 *
 * Source schema and rows come from test/fidelity/bz52-full.sql, with additional
 * rows using those exact shapes for the dump's empty series_data and legacy
 * series_subscriptions tables. No implementation or checked-in fixture changes.
 */
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { createConnection, type Connection, type ConnectionOptions } from 'mysql2/promise';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { buildApp } from '../../src/app';
import { prisma } from '../../src/db';
import { addToGroup, createUser, loginAs } from '../helpers/fixtures';
import { scratchDbName, startMysqlOnceForWorker } from '../helpers/db';
import { fixtureSql, runFixtureImport } from '../helpers/importRun';

const SQL_PATH = fileURLToPath(new URL('../fidelity/bz52-full.sql', import.meta.url));
let source: Connection;
let config: ConnectionOptions;

const src = async <T = Record<string, unknown>>(sql: string): Promise<T[]> =>
  (await source.query(sql))[0] as T[];

const targetId = async (entity: string, sourceId: number) =>
  (await prisma.importMap.findUniqueOrThrow({ where: { entity_sourceId: { entity, sourceId } } }))
    .targetId;

beforeAll(async () => {
  const db = await startMysqlOnceForWorker();
  const name = scratchDbName('m4_fidelity_bz52');
  const base = { host: '127.0.0.1', port: db.port, user: db.username, password: '' };
  const admin = async (fn: (c: Connection) => Promise<void>, database?: string) => {
    const c = await createConnection({ ...base, database, multipleStatements: true });
    try {
      await fn(c);
    } finally {
      await c.end();
    }
  };
  await admin(async (c) => {
    await c.query(`DROP DATABASE IF EXISTS ${name}`);
    await c.query(`CREATE DATABASE ${name}`);
  });
  await admin(async (c) => void (await c.query(readFileSync(SQL_PATH, 'utf8'))), name);
  config = { ...base, database: name };
  source = await createConnection({ ...config, timezone: 'Z' });

  // The dump leaves these tables empty. Add valid rows without editing the dump.
  await fixtureSql(
    config,
    `
    INSERT INTO series_data (series_id, series_date, series_value)
    VALUES (1, '2020-06-19 00:00:00', 7), (1, '2020-06-20 12:34:56', 9);
    CREATE TABLE series_subscriptions (
      series_id MEDIUMINT NOT NULL,
      user_id MEDIUMINT NOT NULL,
      UNIQUE KEY series_subscriptions_series_user (series_id, user_id)
    );
    INSERT INTO series_subscriptions (series_id, user_id) VALUES (1, 5);
    INSERT INTO category_group_map (category_id, group_id) VALUES (1, 8);
    INSERT INTO namedqueries (id, userid, name, query)
    VALUES (2, 4, 'Footer only', 'bug_status=CONFIRMED');
    INSERT INTO namedqueries_link_in_footer (namedquery_id, user_id) VALUES (2, 5);
  `,
  );
});

beforeEach(async () => {
  await runFixtureImport(config, { allowUnmappedBugGroups: true });
});

afterAll(async () => {
  await source?.end().catch(() => undefined);
  if (config) {
    const c = await createConnection({
      host: '127.0.0.1',
      port: config.port,
      user: config.user,
      password: '',
    });
    try {
      await c.query(`DROP DATABASE IF EXISTS ${config.database}`);
    } finally {
      await c.end();
    }
  }
});

describe('M4 series writer', () => {
  it('copies categories and every series field, converting the CGI query into an executable quicksearch', async () => {
    const sourceSeries = (await src('SELECT * FROM series WHERE series_id = 1'))[0]!;
    const categoryNames = new Map(
      (await src<{ id: number; name: string }>('SELECT id, name FROM series_categories')).map(
        (r) => [r.id, r.name],
      ),
    );
    const row = await prisma.series.findUniqueOrThrow({
      where: { id: await targetId('series', 1) },
    });

    expect(
      await prisma.seriesCategory.findUniqueOrThrow({
        where: { id: await targetId('seriesCategory', 1) },
      }),
    ).toMatchObject({
      name: 'Seed Category',
    });
    expect(
      await prisma.seriesCategory.findUniqueOrThrow({
        where: { id: await targetId('seriesCategory', 2) },
      }),
    ).toMatchObject({
      name: 'Seed Subcategory',
    });
    // The source `query` is a Bugzilla CGI URL query ('bug_status=CONFIRMED'),
    // not a quicksearch; the writer stores the converted executable form.
    expect(row).toMatchObject({
      name: sourceSeries.name,
      categoryId: await targetId('seriesCategory', Number(sourceSeries.category)),
      subcategory: categoryNames.get(Number(sourceSeries.subcategory)),
      quicksearch: 'status:CONFIRMED',
      frequency: sourceSeries.frequency,
      ownerId: await targetId('user', Number(sourceSeries.creator)),
      isPublic: true,
    });
  });

  it('copies every series_data date/value through the resolved target series id', async () => {
    const seriesId = await targetId('series', 1);

    expect(
      (await prisma.seriesData.findMany({ where: { seriesId }, orderBy: { date: 'asc' } })).map(
        (r) => ({
          seriesId: r.seriesId,
          date: r.date,
          value: r.value,
        }),
      ),
    ).toEqual([
      { seriesId, date: '2020-06-19', value: 7 },
      { seriesId, date: '2020-06-20', value: 9 },
    ]);
  });

  it('copies legacy series_subscriptions through series and user ImportMaps', async () => {
    expect(await prisma.seriesSubscription.findMany()).toEqual([
      expect.objectContaining({
        seriesId: await targetId('series', 1),
        userId: await targetId('user', 5),
      }),
    ]);
  });

  it('copies category_group_map through category and group ImportMaps', async () => {
    expect(await prisma.categoryGroupMap.findMany()).toEqual([
      { categoryId: await targetId('seriesCategory', 1), groupId: await targetId('group', 8) },
    ]);
  });
});

describe('M4 series collection', () => {
  it('collects the converted quicksearch semantics (status count), not summary matches on the raw CGI query', async () => {
    const seriesId = await targetId('series', 1);
    const epochDay = Date.UTC(2026, 0, 8) / 86_400_000;
    const offset = (7 - ((epochDay + seriesId) % 7)) % 7;
    const dueDay = new Date(Date.UTC(2026, 0, 8 + offset)).toISOString().slice(0, 10);

    const { collectStats } = await import('../../src/charts/collectstats');
    const result = await collectStats(dueDay);

    // The dump holds exactly one bug with status CONFIRMED visible to the
    // series owner; the verbatim CGI query 'bug_status=CONFIRMED' would match
    // zero summaries and collect 0.
    expect(result.errors.map((e) => e.seriesId)).not.toContain(seriesId);
    const row = await prisma.seriesData.findUniqueOrThrow({
      where: { seriesId_date: { seriesId, date: dueDay } },
    });
    expect(row.value).toBe(1);
  });
});

describe('M4 imported value quoting', () => {
  it('keeps summary shortcuts and commas as literal source values', async () => {
    await fixtureSql(
      config,
      `
      INSERT INTO series (series_id, creator, category, subcategory, name, frequency, query, is_public)
      VALUES
        (8, 4, 1, 2, 'Literal open summary', 7, 'short_desc=open', 1),
        (9, 4, 1, 2, 'Comma product', 7, 'product=Foo,Bar', 1);
    `,
    );

    try {
      await runFixtureImport(config, { allowUnmappedBugGroups: true });
      expect(
        (await prisma.series.findUniqueOrThrow({ where: { id: await targetId('series', 8) } }))
          .quicksearch,
      ).toBe('summary:open');
      expect(
        (await prisma.series.findUniqueOrThrow({ where: { id: await targetId('series', 9) } }))
          .quicksearch,
      ).toBe('product:"Foo,Bar"');
    } finally {
      await fixtureSql(config, 'DELETE FROM series WHERE series_id IN (8, 9)');
    }
  });
});

describe('M4 series repeated parameter (same-field OR)', () => {
  it('stores a repeated bug_status CGI source as one comma-joined field term', async () => {
    await fixtureSql(
      config,
      `
      INSERT INTO series (series_id, creator, category, subcategory, name, frequency, query, is_public)
      VALUES (7, 4, 1, 2, 'New or assigned', 7, 'bug_status=NEW&bug_status=ASSIGNED', 1);
    `,
    );

    try {
      await runFixtureImport(config, { allowUnmappedBugGroups: true });
      const row = await prisma.series.findUniqueOrThrow({
        where: { id: await targetId('series', 7) },
      });

      // The repeated CGI parameter is an OR of equals on one field: quicksearch
      // spells that with a comma inside a single field term. A space-joined
      // pair would parse as AND, which a bug can never satisfy.
      expect(row.quicksearch).toBe('status:CONFIRMED,IN_PROGRESS');
    } finally {
      await fixtureSql(
        config,
        `DELETE FROM series WHERE series_id = 7; ALTER TABLE series AUTO_INCREMENT = 2`,
      );
    }
  });

  it('stores repeated short_desc CGI sources as OR-joined terms, not a space-joined AND', async () => {
    await fixtureSql(
      config,
      `
      INSERT INTO series (series_id, creator, category, subcategory, name, frequency, query, is_public)
      VALUES (8, 4, 1, 2, 'Crash or boot', 7, 'short_desc=crash&short_desc=boot', 1);
    `,
    );

    try {
      await runFixtureImport(config, { allowUnmappedBugGroups: true });
      const row = await prisma.series.findUniqueOrThrow({
        where: { id: await targetId('series', 8) },
      });

      expect(row.quicksearch).toBe('summary:crash OR summary:boot');
    } finally {
      await fixtureSql(
        config,
        `DELETE FROM series WHERE series_id = 8; ALTER TABLE series AUTO_INCREMENT = 2`,
      );
    }
  });

  it('collects both statuses of the repeated bug_status OR group on an isolated June date', async () => {
    await fixtureSql(
      config,
      `
      INSERT INTO series (series_id, creator, category, subcategory, name, frequency, query, is_public)
      VALUES (7, 4, 1, 2, 'New or assigned', 7, 'bug_status=NEW&bug_status=ASSIGNED', 1);
    `,
    );

    try {
      await runFixtureImport(config, { allowUnmappedBugGroups: true });
      const seriesId = await targetId('series', 7);

      // Isolated June date pool: MySQL user locks (GET_LOCK) are server-global
      // across every worker's schema, so the January-derived due days could
      // collide with another file's collection. No other test collects in
      // mid-June 2026.
      const epochDay = Date.UTC(2026, 5, 15) / 86_400_000;
      const offset = (7 - ((epochDay + seriesId) % 7)) % 7;
      const dueDay = new Date(Date.UTC(2026, 5, 15 + offset)).toISOString().slice(0, 10);

      const { collectStats } = await import('../../src/charts/collectstats');
      const result = await collectStats(dueDay);
      expect(result.errors.map((e) => e.seriesId)).not.toContain(seriesId);

      // The dump holds exactly one CONFIRMED and one IN_PROGRESS bug, both
      // visible to the owner: the OR group counts both statuses. The old
      // space-joined AND spelling would collect 0.
      const row = await prisma.seriesData.findUniqueOrThrow({
        where: { seriesId_date: { seriesId, date: dueDay } },
      });
      expect(row.value).toBe(2);
    } finally {
      await fixtureSql(
        config,
        `DELETE FROM series WHERE series_id = 7; ALTER TABLE series AUTO_INCREMENT = 2`,
      );
    }
  });
});

describe('M4 dry-run', () => {
  it('reads every one of the 11 M4 source tables into report counts and writes nothing', async () => {
    const report = await runFixtureImport(config, { dryRun: true, allowUnmappedBugGroups: true });

    expect(report.dryRun).toBe(true);
    expect(report.entities).toMatchObject({
      seriesCategory: { read: 2, written: 0 },
      series: { read: 1, written: 0 },
      seriesData: { read: 2, written: 0 },
      seriesSubscription: { read: 1, written: 0 },
      categoryGroupMap: { read: 1, written: 0 },
      setting: { read: 16, written: 0 },
      settingValue: { read: 30, written: 0 },
      userSetting: { read: 2, written: 0 },
      savedSearchShare: { read: 1, written: 0 },
      footerLink: { read: 2, written: 0 },
      bugUserLastVisit: { read: 2, written: 0 },
    });
  });
});

describe('M4 series owner', () => {
  it('skips a NULL-creator series with a distinct SERIES_OWNER_MISSING warning instead of inventing an owner', async () => {
    const before = await prisma.series.count();
    await fixtureSql(
      config,
      `
      INSERT INTO series (creator, category, subcategory, name, frequency, query, is_public)
      VALUES (NULL, 1, 2, 'Ownerless series', 7, 'bug_status=NEW', 0);
    `,
    );

    try {
      const report = await runFixtureImport(config, { allowUnmappedBugGroups: true });

      expect(report.warnings).toEqual(
        expect.arrayContaining([
          expect.objectContaining({ code: 'SERIES_OWNER_MISSING', entity: 'series', sourceId: 2 }),
        ]),
      );
      expect(await prisma.series.count()).toBe(before);
      expect(
        await prisma.importMap.findUnique({
          where: { entity_sourceId: { entity: 'series', sourceId: 2 } },
        }),
      ).toBeNull();
    } finally {
      await fixtureSql(config, `DELETE FROM series WHERE name = 'Ownerless series'`);
    }
  });
});

describe('M4 series data conflicts', () => {
  it('warns SERIES_VALUE_CONFLICT when the target already holds a different value for the same series/date', async () => {
    const seriesId = await targetId('series', 1);
    const key = { seriesId_date: { seriesId, date: '2020-06-19' } };
    await prisma.seriesData.update({ where: key, data: { value: 999 } });

    try {
      const report = await runFixtureImport(config, { allowUnmappedBugGroups: true });

      expect(report.warnings).toEqual(
        expect.arrayContaining([
          expect.objectContaining({
            code: 'SERIES_VALUE_CONFLICT',
            entity: 'seriesData',
            sourceId: 1,
          }),
        ]),
      );
      expect((await prisma.seriesData.findUniqueOrThrow({ where: key })).value).toBe(999);
    } finally {
      await prisma.seriesData.update({ where: key, data: { value: 7 } });
    }
  });
});

describe('M4 settings writer', () => {
  it('copies every setting default and enabled flag verbatim', async () => {
    const rows = await src<{ name: string; default_value: string; is_enabled: number }>(
      'SELECT * FROM setting ORDER BY name',
    );

    for (const row of rows) {
      expect(
        await prisma.settingDefinition.findUnique({ where: { name: row.name } }),
        row.name,
      ).toMatchObject({
        defaultValue: row.default_value,
        isActive: Boolean(row.is_enabled),
      });
    }
  });

  it('preserves every setting_value row and its sort index verbatim', async () => {
    const expected = await src(
      'SELECT name, value, sortindex FROM setting_value ORDER BY name, sortindex',
    );

    const actual = await prisma.$queryRawUnsafe<unknown[]>(
      'SELECT name, value, sortindex FROM `SettingValue` ORDER BY name, sortindex',
    );

    expect(actual).toEqual(expected);
  });

  it('copies profile_setting values verbatim through the user ImportMap', async () => {
    const rows = await src<{ user_id: number; setting_name: string; setting_value: string }>(
      'SELECT * FROM profile_setting ORDER BY user_id, setting_name',
    );

    for (const row of rows) {
      expect(
        await prisma.userSettingPreference.findUnique({
          where: {
            userId_name: { userId: await targetId('user', row.user_id), name: row.setting_name },
          },
        }),
      ).toMatchObject({ value: row.setting_value });
    }
  });

  it('overwrites a seeded setting value that differs from the source; an unchanged rerun stays skipped', async () => {
    const row = (
      await src<{ name: string; default_value: string; is_enabled: number }>(
        'SELECT * FROM setting ORDER BY name LIMIT 1',
      )
    )[0]!;

    await prisma.settingDefinition.update({
      where: { name: row.name },
      data: { defaultValue: 'seeded-different', isActive: !Boolean(row.is_enabled) },
    });

    const report = await runFixtureImport(config, { allowUnmappedBugGroups: true });
    expect(await prisma.settingDefinition.findUnique({ where: { name: row.name } })).toMatchObject({
      defaultValue: row.default_value,
      isActive: Boolean(row.is_enabled),
    });
    expect(report.entities.setting).toMatchObject({ written: 1, skipped: 15 });

    const second = await runFixtureImport(config, { allowUnmappedBugGroups: true });
    expect(second.entities.setting).toMatchObject({ written: 0, skipped: 16 });
  });

  it('warns SETTING_SORTINDEX_CONFLICT when a target value already takes the source row sortindex', async () => {
    const onKey = { name_value: { name: 'zoom_textareas', value: 'on' } };
    const otherKey = { name_value: { name: 'zoom_textareas', value: 'collected_at_runtime' } };
    await prisma.settingValue.delete({ where: onKey });
    await prisma.settingValue.create({
      data: { name: 'zoom_textareas', value: 'collected_at_runtime', sortindex: 5 },
    });

    try {
      const report = await runFixtureImport(config, { allowUnmappedBugGroups: true });

      expect(report.warnings).toEqual(
        expect.arrayContaining([
          expect.objectContaining({ code: 'SETTING_SORTINDEX_CONFLICT', entity: 'settingValue' }),
        ]),
      );
      expect(await prisma.settingValue.findUnique({ where: otherKey })).not.toBeNull();
      expect(await prisma.settingValue.findUnique({ where: onKey })).toBeNull();
    } finally {
      await prisma.settingValue.delete({ where: otherKey });
      await prisma.settingValue.create({
        data: { name: 'zoom_textareas', value: 'on', sortindex: 5 },
      });
    }
  });
});

describe('M4 footer links', () => {
  it('drops every footer link with one aggregate FOOTER_LINK_DROPPED warning, a skipped count and no sharing grant', async () => {
    const report = await runFixtureImport(config, { allowUnmappedBugGroups: true });

    expect(report.warningCounts.FOOTER_LINK_DROPPED).toBe(1);
    expect(report.entities.footerLink).toMatchObject({ skipped: 2 });
    const footerOnlyId = await targetId('savedSearch', 2);
    expect(await prisma.savedSearch.findUnique({ where: { id: footerOnlyId } })).toMatchObject({
      isShared: false,
    });
  });
});

describe('M4 saved-search sharing writer', () => {
  it('creates the namedquery_group_map share as a SavedSearchShare only, keeping the search not globally shared', async () => {
    const sharedId = await targetId('savedSearch', 1);
    const footerOnlyId = await targetId('savedSearch', 2);

    // Group sharing is the only grant: the search itself stays isShared=false
    // (global sharing is a separate concept).
    expect(await prisma.savedSearch.findUnique({ where: { id: sharedId } })).toMatchObject({
      isShared: false,
    });
    expect(await prisma.savedSearchShare.findMany()).toEqual([
      { savedSearchId: sharedId, groupId: await targetId('group', 8) },
    ]);
    expect(await prisma.savedSearch.findUnique({ where: { id: footerOnlyId } })).toMatchObject({
      isShared: false,
    });
  });

  it('lets an active group member GET the imported share (200) while a nonmember gets 404', async () => {
    const app = buildApp();
    try {
      const sharedId = await targetId('savedSearch', 1);
      const member = await createUser();
      await addToGroup(member.id, await targetId('group', 8));
      const outsider = await createUser();
      const memberRes = await app.inject({
        method: 'GET',
        url: `/rest/saved-search/${sharedId}`,
        headers: { cookie: await loginAs(app, member) },
      });
      const outsiderRes = await app.inject({
        method: 'GET',
        url: `/rest/saved-search/${sharedId}`,
        headers: { cookie: await loginAs(app, outsider) },
      });

      expect(memberRes.statusCode).toBe(200);
      expect(memberRes.json()).toMatchObject({ id: sharedId, name: 'Seed open bugs' });
      expect(outsiderRes.statusCode).toBe(404);
    } finally {
      await app.close();
    }
  });
});

describe('M4 last-visit writer', () => {
  it('copies every timestamp verbatim through user and bug ImportMaps', async () => {
    const rows = await src<{ id: number; user_id: number; bug_id: number; last_visit_ts: Date }>(
      'SELECT * FROM bug_user_last_visit ORDER BY id',
    );

    for (const row of rows) {
      expect(
        await prisma.bugUserLastVisit.findUnique({
          where: {
            userId_bugId: {
              userId: await targetId('user', row.user_id),
              bugId: await targetId('bug', row.bug_id),
            },
          },
        }),
      ).toMatchObject({ lastVisitTs: row.last_visit_ts });
    }
  });
});

describe('M4 writer recovery and idempotency', () => {
  it('warns and skips orphans in each M4 relation without dropping valid rows', async () => {
    await fixtureSql(
      config,
      `
      SET FOREIGN_KEY_CHECKS = 0;
      INSERT INTO series_data (series_id, series_date, series_value) VALUES (999, '2020-06-21', 3);
      INSERT INTO series_subscriptions (series_id, user_id) VALUES (1, 999);
      INSERT INTO setting_value (name, value, sortindex) VALUES ('missing_setting', 'x', 5);
      INSERT INTO profile_setting (user_id, setting_name, setting_value) VALUES (999, 'display_quips', 'off');
      INSERT INTO namedquery_group_map (namedquery_id, group_id) VALUES (999, 8);
      INSERT INTO bug_user_last_visit (id, user_id, bug_id, last_visit_ts) VALUES (99, 4, 999, '2020-06-22 00:00:00');
      SET FOREIGN_KEY_CHECKS = 1;
    `,
    );

    try {
      const report = await runFixtureImport(config, { allowUnmappedBugGroups: true });
      const orphans = report.warnings.filter((w: { code: string }) => w.code === 'ORPHAN_ROW');

      expect(orphans).toEqual(
        expect.arrayContaining([
          expect.objectContaining({ entity: 'seriesData', sourceId: 999 }),
          expect.objectContaining({ entity: 'seriesSubscription', sourceId: 1 }),
          expect.objectContaining({ entity: 'settingValue', sourceId: 0 }),
          expect.objectContaining({ entity: 'userSetting', sourceId: 999 }),
          expect.objectContaining({ entity: 'savedSearchShare', sourceId: 999 }),
          expect.objectContaining({ entity: 'bugUserLastVisit', sourceId: 99 }),
        ]),
      );
      expect(await prisma.seriesData.count()).toBe(2);
      expect(await prisma.seriesSubscription.count()).toBe(1);
      expect(await prisma.userSettingPreference.count()).toBe(2);
      expect(await prisma.bugUserLastVisit.count()).toBe(2);
    } finally {
      await fixtureSql(
        config,
        `
        SET FOREIGN_KEY_CHECKS = 0;
        DELETE FROM series_data WHERE series_id = 999;
        DELETE FROM series_subscriptions WHERE user_id = 999;
        DELETE FROM setting_value WHERE name = 'missing_setting';
        DELETE FROM profile_setting WHERE user_id = 999;
        DELETE FROM namedquery_group_map WHERE namedquery_id = 999;
        DELETE FROM bug_user_last_visit WHERE id = 99;
        SET FOREIGN_KEY_CHECKS = 1;
      `,
      );
    }
  });

  it('is idempotent on a complete second run without duplicating rows or ImportMap entries', async () => {
    const before = {
      categories: await prisma.seriesCategory.count(),
      series: await prisma.series.count(),
      data: await prisma.seriesData.count(),
      subscriptions: await prisma.seriesSubscription.count(),
      groups: await prisma.categoryGroupMap.count(),
      definitions: await prisma.settingDefinition.count(),
      preferences: await prisma.userSettingPreference.count(),
      searches: await prisma.savedSearch.count(),
      shares: await prisma.savedSearchShare.count(),
      visits: await prisma.bugUserLastVisit.count(),
      maps: await prisma.importMap.count(),
    };

    const second = await runFixtureImport(config, { allowUnmappedBugGroups: true });

    expect({
      categories: await prisma.seriesCategory.count(),
      series: await prisma.series.count(),
      data: await prisma.seriesData.count(),
      subscriptions: await prisma.seriesSubscription.count(),
      groups: await prisma.categoryGroupMap.count(),
      definitions: await prisma.settingDefinition.count(),
      preferences: await prisma.userSettingPreference.count(),
      searches: await prisma.savedSearch.count(),
      shares: await prisma.savedSearchShare.count(),
      visits: await prisma.bugUserLastVisit.count(),
      maps: await prisma.importMap.count(),
    }).toEqual(before);
    expect(second.entities).toMatchObject({
      seriesCategory: { written: 0, skipped: 2 },
      series: { written: 0, skipped: 1 },
      seriesData: { written: 0, skipped: 2 },
      seriesSubscription: { written: 0, skipped: 1 },
      setting: { written: 0, skipped: 16 },
      userSetting: { written: 0, skipped: 2 },
      bugUserLastVisit: { written: 0, skipped: 2 },
    });
  });
});
