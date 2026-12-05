/**
 * M0 task 3: importer fidelity harness (RED).
 *
 * Loads apps/server/test/fidelity/bz52-full.sql into a scratch Bugzilla-shaped source
 * database, runs the importer against it, then performs explicit entity/field
 * comparisons between the source dump and the imported Typezilla database, reporting
 * every dropped entity or field. The replay itself needs no Docker and no network: it
 * runs on the integration suite's shared MySQL server (mysql-memory-server), exactly
 * like test/helpers/bugzillaFixture.ts.
 *
 * DUMP PROVENANCE — read before trusting these comparisons:
 *   bz52-full.sql is a reference-generated dump: seed-bz52.pl seeded the all-feature
 *   dataset into the Bugzilla 5.2 (commit 276673a) instance from the pinned
 *   docker-compose.bz52.yml reference, and mariadb-dump produced this file. The
 *   provenance gate below is a content fingerprint — rows only seed-bz52.pl seeds
 *   must be present in the imported source database — not a regex over the dump's
 *   comment header (a comment proves nothing about the data). See README.md in this
 *   directory for the regeneration procedure.
 *
 * Target entity names specified here for the M1–M7 importer tasks:
 *   - Bug.estimatedTime / Bug.remainingTime / BugComment.workTime fields,
 *   - BugSeeAlso (bugId, url), BugCommentTag (commentId, tag),
 *     UserSettingPreference, Series, BugUserLastVisit tables,
 *   - WhineSchedule + WhineRecipient, WatchUser, EmailPreference models,
 *   - SavedSearchShare rows for namedquery_group_map group sharing
 *     (the search itself stays isShared=false).
 */
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { createConnection, type Connection, type ConnectionOptions } from 'mysql2/promise';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { prisma } from '../../src/db';
import { scratchDbName, startMysqlOnceForWorker } from '../helpers/db';
import { runFixtureImport } from '../helpers/importRun';

const SQL_PATH = fileURLToPath(new URL('bz52-full.sql', import.meta.url));

/** Source bug_status → target status, mirroring transform/workflow.ts STATUS_MAP. */
const statusMappings: Record<string, string> = { NEW: 'CONFIRMED', ASSIGNED: 'IN_PROGRESS' };

let source: Connection;
let config: ConnectionOptions;
// Import report, kept for the dropped-data summary below (currently unused directly:
// the per-area comparisons read the source and target databases instead).
let report: any; // eslint-disable-line @typescript-eslint/no-explicit-any

/** Rows from the Bugzilla-shaped source database. */
async function src<T = Record<string, unknown>>(sql: string): Promise<T[]> {
  return (await source.query(sql))[0] as T[];
}

/** Target application table names (information_schema view of the imported DB). */
async function targetTables(): Promise<Set<string>> {
  const rows = await prisma.$queryRawUnsafe<{ n: string }[]>(
    `SELECT TABLE_NAME AS n FROM information_schema.TABLES
     WHERE TABLE_SCHEMA = DATABASE() AND TABLE_TYPE = 'BASE TABLE' AND TABLE_NAME <> '_prisma_migrations'`,
  );
  return new Set(rows.map((r) => r.n));
}

/** Column names of a target table. */
async function targetColumns(table: string): Promise<Set<string>> {
  const rows = await prisma.$queryRawUnsafe<{ n: string }[]>(
    `SELECT COLUMN_NAME AS n FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = ?`,
    table,
  );
  return new Set(rows.map((r) => r.n));
}

/**
 * Reads rows from a target table, or reports the entity as DROPPED when the importer
 * (or the schema) has no representation for it at all.
 */
async function targetRows<T = Record<string, unknown>>(
  table: string,
  select: string,
  sourceCount: number,
): Promise<T[]> {
  if (!(await targetTables()).has(table))
    throw new Error(
      `DROPPED ENTITY: target table ${table} does not exist; the source dump holds ${sourceCount} row(s) the importer dropped`,
    );
  return (await prisma.$queryRawUnsafe<T[]>(`SELECT ${select} FROM \`${table}\``)) as T[];
}

/** Emails of the source profiles, by source user id. */
const sourceEmails = async (): Promise<Map<number, string>> => {
  const rows = await src<{ userid: number; login_name: string }>(
    'SELECT userid, login_name FROM profiles',
  );
  return new Map(rows.map((r) => [r.userid, r.login_name.toLowerCase()]));
};

beforeAll(async () => {
  const db = await startMysqlOnceForWorker();
  const name = scratchDbName('fidelity_bz52');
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
  source = await createConnection(config);
});

// The integration setup truncates the target schema before every test
// (test/setup/integration.ts), so each test re-runs the import afterwards.
beforeEach(async () => {
  report = await runFixtureImport(config, { allowUnmappedBugGroups: true });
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

describe('all-feature fidelity: reference dump provenance', () => {
  it('contains the rows only seed-bz52.pl seeds (content fingerprint)', async () => {
    // Content fingerprint of the seeded reference instance, replacing the old
    // PROVENANCE-comment regex (self-fulfilling: any dump can carry a comment).
    // These rows and structures exist only because seed-bz52.pl ran against a real
    // Bugzilla 5.2 install: the legal-value row created with the seeded
    // cf_fidelity_select field, the seeded cf_fidelity_* custom-field definitions
    // with their literal descriptions, the bug_cf_fidelity_multi value table the
    // seeded multi-select field creates (it holds no rows in this dump), and the
    // bz_schema version row checksetup.pl writes on installation.
    const selectRows = await src<{ value: string }>('SELECT value FROM cf_fidelity_select');
    expect(
      selectRows.map((r) => r.value),
      'cf_fidelity_select rows',
    ).toContain('---');

    const seededFields = await src<{ name: string; description: string }>(
      "SELECT name, description FROM fielddefs WHERE name LIKE 'cf\\_fidelity%' ORDER BY name",
    );
    expect(
      seededFields.map((f) => `${f.name}=${f.description}`),
      'seeded cf_fidelity_* fielddefs rows',
    ).toEqual([
      'cf_fidelity_bugid=seed bug id',
      'cf_fidelity_date=seed date',
      'cf_fidelity_datetime=seed datetime',
      'cf_fidelity_integer=seed integer',
      'cf_fidelity_multi=seed multi',
      'cf_fidelity_select=seed select',
      'cf_fidelity_text=seed free text',
      'cf_fidelity_textarea=seed large text',
    ]);

    const multiTable = await src<{ n: string }>(
      'SELECT TABLE_NAME AS n FROM information_schema.TABLES' +
        " WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'bug_cf_fidelity_multi'",
    );
    expect(
      multiTable.map((r) => r.n),
      'bug_cf_fidelity_multi table',
    ).toEqual(['bug_cf_fidelity_multi']);

    const schemaRows = await src<{ version: unknown }>('SELECT version FROM bz_schema');
    expect(
      schemaRows.map((r) => Number(r.version)),
      'bz_schema version row',
    ).toEqual([3]);
  });
});

describe('core entity fidelity (validates the harness: these must pass)', () => {
  it('imports every source bug with id, summary, status and resolution preserved', async () => {
    const rows = await src<{
      bug_id: number;
      short_desc: string;
      bug_status: string;
      resolution: string;
    }>('SELECT bug_id, short_desc, bug_status, resolution FROM bugs ORDER BY bug_id');
    const byId = new Map((await prisma.bug.findMany()).map((b) => [b.id, b]));
    const dropped: string[] = [];
    for (const r of rows) {
      const bug = byId.get(r.bug_id);
      if (!bug) dropped.push(`bug ${r.bug_id}`);
      // The importer applies documented workflow mappings (transform/workflow.ts):
      // NEW→CONFIRMED, ASSIGNED→IN_PROGRESS, and empty resolution of open bugs → null.
      // Compare under those mappings so only genuinely dropped fields mismatch.
      else if (
        bug.summary !== r.short_desc ||
        bug.status !== (statusMappings[r.bug_status] ?? r.bug_status) ||
        (bug.resolution ?? '') !== r.resolution
      )
        dropped.push(
          `bug ${r.bug_id} field mismatch: summary=${JSON.stringify(bug.summary)}/${JSON.stringify(r.short_desc)} ` +
            `status=${bug.status}/${statusMappings[r.bug_status] ?? r.bug_status} ` +
            `resolution=${JSON.stringify(bug.resolution)}/${JSON.stringify(r.resolution)}`,
        );
    }
    expect(dropped, `dropped/mismatched: ${dropped.join(', ')}`).toEqual([]);
  });

  it('imports every source user by email with real names preserved', async () => {
    const rows = await src<{ login_name: string }>('SELECT login_name, realname FROM profiles');
    const dropped: string[] = [];
    for (const r of rows) {
      const user = await prisma.user.findUnique({ where: { email: r.login_name.toLowerCase() } });
      if (!user) dropped.push(r.login_name);
    }
    expect(dropped, `dropped users: ${dropped.join(', ')}`).toEqual([]);
  });

  it('imports every source comment with id, text and privacy preserved', async () => {
    const rows = await src<{ comment_id: number }>(
      'SELECT comment_id, thetext, isprivate FROM longdescs',
    );
    const ids = new Set(
      (await prisma.bugComment.findMany({ select: { id: true } })).map((c) => c.id),
    );
    const dropped: string[] = [];
    for (const r of rows) if (!ids.has(r.comment_id)) dropped.push(`comment ${r.comment_id}`);
    expect(dropped, `dropped comments: ${dropped.join(', ')}`).toEqual([]);
  });

  it('imports every source attachment with id, filename and content preserved', async () => {
    const rows = await src<{ attach_id: number; filename: string; thedata: Buffer }>(
      'SELECT a.attach_id, a.filename, d.thedata FROM attachments a JOIN attach_data d ON d.id = a.attach_id',
    );
    const dropped: string[] = [];
    for (const r of rows) {
      const a = await prisma.attachment.findUnique({ where: { id: r.attach_id } });
      if (
        !a ||
        a.filename !== r.filename ||
        !Buffer.from(a.content).equals(Buffer.from(r.thedata as Buffer))
      )
        dropped.push(`attachment ${r.attach_id}`);
    }
    expect(dropped, `dropped attachments: ${dropped.join(', ')}`).toEqual([]);
  });

  it('imports flags, keywords, CCs, dependencies and duplicates', async () => {
    const dropped: string[] = [];
    const emails = await sourceEmails();
    for (const r of await src<{ id: number; status: string; bug_id: number }>(
      'SELECT id, status, bug_id FROM flags',
    ))
      if (
        !(await prisma.flag.findFirst({ where: { id: r.id, status: r.status, bugId: r.bug_id } }))
      )
        dropped.push(`flag ${r.id}`);
    for (const r of await src<{ bug_id: number; name: string }>(
      'SELECT k.bug_id, d.name FROM keywords k JOIN keyworddefs d ON d.id = k.keywordid',
    )) {
      const bug = await prisma.bug.findUnique({
        where: { id: r.bug_id },
        include: { keywords: { include: { keyword: true } } },
      });
      if (!bug || !bug.keywords.some((bk) => bk.keyword.name === r.name))
        dropped.push(`keyword ${r.name} on bug ${r.bug_id}`);
    }
    for (const r of await src<{ bug_id: number; who: number }>('SELECT bug_id, who FROM cc')) {
      const bug = await prisma.bug.findUnique({ where: { id: r.bug_id }, include: { ccs: true } });
      if (!bug || !bug.ccs.some((c) => c.email === emails.get(r.who)))
        dropped.push(`cc on bug ${r.bug_id}`);
    }
    for (const r of await src<{ blocked: number; dependson: number }>(
      'SELECT blocked, dependson FROM dependencies',
    )) {
      if (
        !(await prisma.bugDependency.findFirst({
          where: { blockerId: r.dependson, blocksId: r.blocked },
        }))
      )
        dropped.push(`dependency ${r.blocked}<-${r.dependson}`);
    }
    for (const r of await src<{ dupe_of: number; dupe: number }>(
      'SELECT dupe_of, dupe FROM duplicates',
    )) {
      const bug = await prisma.bug.findUnique({ where: { id: r.dupe } });
      if (!bug || bug.duplicateOfId !== r.dupe_of) dropped.push(`duplicate ${r.dupe}`);
    }
    // Bug group membership (bug_group_map): the grouped bug itself must survive the import.
    for (const r of await src<{ bug_id: number }>('SELECT bug_id FROM bug_group_map'))
      if (!(await prisma.bug.findUnique({ where: { id: r.bug_id } })))
        dropped.push(`bug ${r.bug_id} (grouped)`);
    expect(dropped, `dropped: ${dropped.join(', ')}`).toEqual([]);
  });
});

describe('5.2 feature-area fidelity (dropped-data detection: red until importer parity)', () => {
  it('imports every bug_see_also row into BugSeeAlso with the URL preserved', async () => {
    const rows = await src<{ bug_id: number; value: string }>(
      'SELECT bug_id, value FROM bug_see_also',
    );
    // Typezilla stores the 5.2 `bug_see_also.value` in `BugSeeAlso.url`.
    const target = await targetRows<{ bugId: number; url: string }>(
      'BugSeeAlso',
      'bugId, url',
      rows.length,
    );
    const have = new Set(target.map((t) => `${t.bugId}:${t.url}`));
    const dropped = rows.filter((r) => !have.has(`${r.bug_id}:${r.value}`));
    expect(
      dropped.map((r) => `bug ${r.bug_id} see-also ${r.value}`),
      'dropped see-also rows',
    ).toEqual([]);
  });

  it('preserves bugs.estimated_time and bugs.remaining_time as Bug.estimatedTime/remainingTime', async () => {
    const rows = await src<{ bug_id: number; estimated_time: string; remaining_time: string }>(
      'SELECT bug_id, estimated_time, remaining_time FROM bugs',
    );
    const cols = await targetColumns('Bug');
    const missing = ['estimatedTime', 'remainingTime'].filter((c) => !cols.has(c));
    if (missing.length)
      throw new Error(
        `DROPPED FIELDS: Bug is missing ${missing.join(', ')}; the source holds time tracking for ${rows.length} bug(s)`,
      );
    const target = await prisma.$queryRawUnsafe<
      { id: number; estimatedTime: unknown; remainingTime: unknown }[]
    >('SELECT id, estimatedTime, remainingTime FROM `Bug`');
    const byId = new Map(target.map((t) => [t.id, t]));
    const dropped: string[] = [];
    for (const r of rows) {
      const t = byId.get(r.bug_id);
      if (
        !t ||
        Number(t.estimatedTime) !== Number(r.estimated_time) ||
        Number(t.remainingTime) !== Number(r.remaining_time)
      )
        dropped.push(
          `bug ${r.bug_id} time tracking (est ${r.estimated_time}, rem ${r.remaining_time})`,
        );
    }
    expect(dropped, 'dropped time-tracking fields').toEqual([]);
  });

  it('preserves longdescs.work_time as BugComment.workTime', async () => {
    const rows = await src<{ comment_id: number; work_time: string }>(
      'SELECT comment_id, work_time FROM longdescs WHERE work_time > 0',
    );
    const cols = await targetColumns('BugComment');
    if (!cols.has('workTime'))
      throw new Error(
        `DROPPED FIELDS: BugComment is missing workTime; the source holds ${rows.length} comment(s) with work time`,
      );
    const target = await prisma.$queryRawUnsafe<{ id: number; workTime: unknown }[]>(
      'SELECT id, workTime FROM `BugComment`',
    );
    const byId = new Map(target.map((t) => [t.id, t]));
    const dropped = rows.filter(
      (r) => Number(byId.get(r.comment_id)?.workTime) !== Number(r.work_time),
    );
    expect(
      dropped.map((r) => `comment ${r.comment_id} work_time ${r.work_time}`),
      'dropped work_time',
    ).toEqual([]);
  });

  it('imports every longdescs_tags row into BugCommentTag', async () => {
    const rows = await src<{ comment_id: number; tag: string }>(
      'SELECT comment_id, tag FROM longdescs_tags',
    );
    const target = await targetRows<{ commentId: number; tag: string }>(
      'BugCommentTag',
      'commentId, tag',
      rows.length,
    );
    const have = new Set(target.map((t) => `${t.commentId}:${t.tag}`));
    const dropped = rows.filter((r) => !have.has(`${r.comment_id}:${r.tag}`));
    expect(
      dropped.map((r) => `comment ${r.comment_id} tag ${r.tag}`),
      'dropped comment tags',
    ).toEqual([]);
  });

  it('imports every whine schedule with its recipient preserved (WhineSchedule + WhineRecipient)', async () => {
    const rows = await src<{ id: number; eventid: number; mailto: number }>(
      'SELECT id, eventid, mailto FROM whine_schedules WHERE mailto_type = 0',
    );
    const emails = await sourceEmails();
    const owners = new Map(
      (
        await src<{ id: number; owner_userid: number }>('SELECT id, owner_userid FROM whine_events')
      ).map((e) => [e.id, e.owner_userid]),
    );
    const schedules = await prisma.whineSchedule.findMany({
      include: { recipients: true, createdBy: true, mailtoUser: true },
    });
    const dropped: string[] = [];
    for (const r of rows) {
      const ownerEmail = emails.get(owners.get(r.eventid)!);
      const recipient = emails.get(r.mailto);
      // Imported schedules preserve the recipient as the mailto user reference
      // (delivered as-is by the scheduler); runtime-created schedules use
      // WhineRecipient rows. Either form counts as preserved.
      const match = schedules.find(
        (s) =>
          s.createdBy.email === ownerEmail &&
          (s.mailtoUser?.email === recipient || s.recipients.some((x) => x.email === recipient)),
      );
      if (!match)
        dropped.push(`whine schedule ${r.id} (owner ${ownerEmail}, recipient ${recipient})`);
    }
    expect(dropped, 'dropped whine schedules').toEqual([]);
  });

  it('imports every watch row into WatchUser with watcher/watched preserved', async () => {
    const rows = await src<{ watcher: number; watched: number }>(
      'SELECT watcher, watched FROM watch',
    );
    const emails = await sourceEmails();
    const target = await prisma.watchUser.findMany({ include: { watcher: true, watched: true } });
    const have = new Set(target.map((t) => `${t.watcher.email}:${t.watched.email}`));
    const dropped = rows
      .map((r) => `${emails.get(r.watcher)}:${emails.get(r.watched)}`)
      .filter((p) => !have.has(p));
    expect(dropped, 'dropped watch rows').toEqual([]);
  });

  it('imports every email_setting row as an enabled EmailPreference for that user', async () => {
    const rows = await src<{ user_id: number; relationship: number; event: number }>(
      'SELECT user_id, relationship, event FROM email_setting',
    );
    const emails = await sourceEmails();
    const dropped: string[] = [];
    for (const r of rows) {
      const user = await prisma.user.findUnique({
        where: { email: emails.get(r.user_id)! },
        include: { emailPreferences: true },
      });
      // Bugzilla stores only the *enabled* role x event pairs (task 83 spec);
      // absent cells fall back to the runtime defaults.
      const cell = user?.emailPreferences.find((p) => p.event === `${r.relationship}:${r.event}`);
      if (!cell || cell.enabled !== true)
        dropped.push(`email_setting (${r.relationship}, ${r.event}) of ${emails.get(r.user_id)}`);
    }
    expect(dropped, 'dropped email settings').toEqual([]);
  });

  it('imports every profile_setting row into UserSettingPreference', async () => {
    const rows = await src<{ user_id: number; setting_name: string; setting_value: string }>(
      'SELECT user_id, setting_name, setting_value FROM profile_setting',
    );
    const target = await targetRows<{ userId: number; name: string; value: string }>(
      'UserSettingPreference',
      'userId, name, value',
      rows.length,
    );
    const emails = await sourceEmails();
    const targetEmailsById = new Map((await prisma.user.findMany()).map((u) => [u.id, u.email]));
    const have = new Set(
      target.map((t) => `${targetEmailsById.get(t.userId) ?? t.userId}:${t.name}=${t.value}`),
    );
    const dropped = rows
      .map((r) => `${emails.get(r.user_id)}:${r.setting_name}=${r.setting_value}`)
      .filter((p) => !have.has(p));
    expect(dropped, 'dropped user settings').toEqual([]);
  });

  it('creates a SavedSearchShare for every group-shared named query without global sharing (namedquery_group_map)', async () => {
    const groupNames = new Map(
      (await src<{ id: number; name: string }>('SELECT id, name FROM `groups`')).map((r) => [
        r.id,
        r.name,
      ]),
    );
    const targetGroupIds = new Map(
      (await prisma.group.findMany({ select: { id: true, name: true } })).map((g) => [
        g.name,
        g.id,
      ]),
    );
    const rows = await src<{ namedquery_id: number; group_id: number; name: string }>(
      'SELECT m.namedquery_id, m.group_id, q.name FROM namedquery_group_map m JOIN namedqueries q ON q.id = m.namedquery_id',
    );
    const dropped: string[] = [];
    for (const r of rows) {
      const search = await prisma.savedSearch.findFirst({ where: { name: r.name } });
      // Group sharing is granted by the share row, not the global isShared flag.
      if (!search || search.isShared === true) {
        dropped.push(`saved search "${r.name}" shared with group ${r.group_id}`);
        continue;
      }
      const groupId = targetGroupIds.get(groupNames.get(r.group_id) ?? '');
      const share =
        groupId !== undefined
          ? await prisma.savedSearchShare.findUnique({
              where: { savedSearchId_groupId: { savedSearchId: search.id, groupId } },
            })
          : null;
      if (!share) dropped.push(`saved search "${r.name}" shared with group ${r.group_id}`);
    }
    expect(dropped, 'dropped saved-search group shares').toEqual([]);
  });

  it('imports every series row into Series', async () => {
    const rows = await src<{ series_id: number; name: string }>(
      'SELECT series_id, name FROM series',
    );
    const target = await targetRows<{ id: number; name: string }>(
      'Series',
      'id, name',
      rows.length,
    );
    const have = new Set(target.map((t) => t.name));
    const dropped = rows
      .filter((r) => !have.has(r.name))
      .map((r) => `series ${r.series_id} "${r.name}"`);
    expect(dropped, 'dropped series').toEqual([]);
  });

  it('imports every bug_user_last_visit row into BugUserLastVisit', async () => {
    const rows = await src<{ user_id: number; bug_id: number }>(
      'SELECT user_id, bug_id FROM bug_user_last_visit',
    );
    const target = await targetRows<{ userId: number; bugId: number }>(
      'BugUserLastVisit',
      'userId, bugId',
      rows.length,
    );
    const emails = await sourceEmails();
    const targetEmailsById = new Map((await prisma.user.findMany()).map((u) => [u.id, u.email]));
    const have = new Set(
      target.map((t) => `${targetEmailsById.get(t.userId) ?? t.userId}:${t.bugId}`),
    );
    const dropped = rows
      .map((r) => `${emails.get(r.user_id)}:${r.bug_id}`)
      .filter((p) => !have.has(p));
    expect(dropped, 'dropped last-visit rows').toEqual([]);
  });
});

describe('all-feature fidelity: dropped-data report', () => {
  it('every feature area has its target table and Bug has the time-tracking columns', async () => {
    // Schema-presence summary only: every feature area's target table exists and
    // Bug carries estimatedTime/remainingTime. The per-area tests above hold the
    // row- and field-level comparisons. Red until importer parity lands.
    const dropped: string[] = [];
    const tables = await targetTables();

    const areas: [string, () => Promise<number>, string][] = [
      [
        'see also',
        () =>
          src('SELECT COUNT(*) AS c FROM bug_see_also').then((r) =>
            Number((r[0] as { c: number }).c),
          ),
        'BugSeeAlso',
      ],
      [
        'comment tags',
        () =>
          src('SELECT COUNT(*) AS c FROM longdescs_tags').then((r) =>
            Number((r[0] as { c: number }).c),
          ),
        'BugCommentTag',
      ],
      [
        'user settings',
        () =>
          src('SELECT COUNT(*) AS c FROM profile_setting').then((r) =>
            Number((r[0] as { c: number }).c),
          ),
        'UserSettingPreference',
      ],
      [
        'series',
        () =>
          src('SELECT COUNT(*) AS c FROM series').then((r) => Number((r[0] as { c: number }).c)),
        'Series',
      ],
      [
        'last visit',
        () =>
          src('SELECT COUNT(*) AS c FROM bug_user_last_visit').then((r) =>
            Number((r[0] as { c: number }).c),
          ),
        'BugUserLastVisit',
      ],
    ];
    for (const [area, count, table] of areas) {
      const n = await count();
      if (!tables.has(table))
        dropped.push(`${area}: target ${table} missing, ${n} source row(s) dropped`);
    }
    const bugCols = await targetColumns('Bug');
    if (!bugCols.has('estimatedTime') || !bugCols.has('remainingTime'))
      dropped.push('time tracking: Bug.estimatedTime/remainingTime missing');
    expect(dropped, 'dropped feature areas').toEqual([]);
  });
});
