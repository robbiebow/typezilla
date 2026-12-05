/**
 * M5 importer (mail parity): enabled bugmail cells (email_setting), legacy
 * component watches (component_watch) and the complete whine graph
 * (whine_events -> whine_queries -> whine_schedules).
 *
 * - `email_setting` stores the user's ENABLED relationship/event cells. The
 *   writer mirrors each present cell as an `enabled: true` row and
 *   materializes every absent canonical 5.2 default-enabled cell (see
 *   `defaultEnabledCells`) as an `enabled: false` row — the user's opt-out of
 *   an otherwise-on default. Default-disabled cells (changed-by-me 51, CC 8
 *   for non-reporters) need no row: the runtime falls back to the same shared
 *   matrix. An absent `emailSettings` input means the source table took no
 *   part in the import; a present-but-empty one fully opts every user out.
 * - A `whine_queries.query_name` resolves among the saved searches the event
 *   owner can see: the owner's own searches first, then searches shared with a
 *   group the owner belongs to. Group access comes only from direct
 *   `user_group_map` rows (isbless=0, grant_type=0): bless-delegation rows and
 *   derived (group_group_map) grants never grant visibility on their own.
 *   Anything else is an orphan, never another user's private search.
 * - Schedules keep the Bugzilla run spec verbatim (runDay/runTime/runNext) and
 *   the recipient as a user or group reference (groups are not flattened into
 *   current membership). The legacy cadence fields are derived so the runtime
 *   schedule stays coherent: 'All'/absent day is daily, a weekday — the 5.2
 *   numeric form (ISO 1=Mon..7=Sun) or a name — is weekly, and the hour comes
 *   from runTime (a bare 5.2 hour integer or 'HH:MM'). The other 5.2 run days —
 *   intervals ('1-5' = MON-FRI), day-of-month (8-31) and 'Last' (month end) —
 *   have no runtime cadence: they import as daily with an UNSUPPORTED_CADENCE
 *   warning rather than being silently treated as daily.
 * - Unmapped references are skipped with ORPHAN_ROW; every row is inserted
 *   only when absent, so a second import of the same source is a no-op.
 */
import { defaultEnabledCells } from '@typezilla/shared';
import type { NamedQueryRow } from '../transform/savedSearch';
import { loadMap, type WriterContext } from './context';

export interface EmailSettingRow {
  user_id: number;
  relationship: number;
  event: number;
}

export interface WatchRow {
  watcher: number;
  watched: number;
}

export interface ComponentWatchRow {
  user_id: number;
  component_id: number;
}

export interface WhineEventRow {
  id: number;
  owner_userid: number;
  subject: string | null;
  body: string | null;
  mailifnobugs: number;
}

export interface WhineQueryRow {
  id: number;
  eventid: number;
  query_name: string;
  sortkey: number;
  onemailperbug: number;
  title: string | null;
}

export interface WhineScheduleRow {
  id: number;
  eventid: number;
  run_day: string | null;
  run_time: string | null;
  run_next: Date | null;
  mailto: number;
  mailto_type: number;
}

export interface NamedqueryGroupMapRow {
  namedquery_id: number;
  group_id: number;
}

export interface UserGroupRow {
  user_id: number;
  group_id: number;
  /** 1 marks a bless-delegation row, which never grants membership on its own. */
  isbless?: number | null;
  /** 0 = direct grant; 1/2 = derived grants (group_group_map / system), not direct membership. */
  grant_type?: number | null;
}

export interface M5Input {
  emailSettings: EmailSettingRow[];
  componentWatches: ComponentWatchRow[];
  /** Bugzilla `watch` rows (watcher, watched). Absent on minimal callers. */
  watches?: WatchRow[];
  namedQueries: NamedQueryRow[];
  /** Group-sharing rows for named queries (visible-search resolution); absent on minimal callers. */
  namedqueryGroupMap?: NamedqueryGroupMapRow[];
  /** User/group membership (visible-search resolution); absent on minimal callers. */
  userGroups?: UserGroupRow[];
  whineEvents: WhineEventRow[];
  whineQueries: WhineQueryRow[];
  whineSchedules: WhineScheduleRow[];
}

/**
 * writeM5's parameter type: every M5 input list is optional so an older source (or a
 * minimal caller) can pass absent tables; absent lists behave as empty.
 */
export type M5Rows = { [K in keyof M5Input]?: M5Input[K] };

/** Bugzilla weekday names (any case) -> the runtime ISO day (1=Mon .. 7=Sun). */
const RUN_DAY_TO_ISO: Record<string, number> = {
  mon: 1,
  tue: 2,
  wed: 3,
  thu: 4,
  fri: 5,
  sat: 6,
  sun: 7,
};

/**
 * The legacy cadence a Bugzilla 5.2 run day expresses: 'All' (or absent) is daily,
 * and a weekday — the numeric form (ISO 1=Mon .. 7=Sun) or a name — is weekly.
 * The other 5.2 forms — intervals ('1-5' = MON-FRI), day-of-month (8-31, including
 * single-digit 8/9) and 'Last' (month end) — have no runtime cadence, so they fall
 * back to daily with `supported: false` and the writer warns UNSUPPORTED_CADENCE.
 */
function runDayCadence(runDay: string | null): {
  cadence: 'daily' | 'weekly';
  dayOfWeek: number | null;
  supported: boolean;
} {
  const day = runDay === null ? '' : runDay.trim().toLowerCase();
  if (day === '' || day === 'all') return { cadence: 'daily', dayOfWeek: null, supported: true };
  const named = RUN_DAY_TO_ISO[day];
  if (named) return { cadence: 'weekly', dayOfWeek: named, supported: true };
  if (/^[1-7]$/.test(day)) return { cadence: 'weekly', dayOfWeek: Number(day), supported: true };
  return { cadence: 'daily', dayOfWeek: null, supported: false };
}

/**
 * The legacy hour a Bugzilla 5.2 run time expresses: a bare hour integer (the 5.2
 * form) or 'HH:MM'; 9 when absent or malformed (outside 0-23).
 */
function runTimeHour(runTime: string | null): number {
  const match = runTime ? /^(\d{1,2})(?::|$)/.exec(runTime.trim()) : undefined;
  const hour = match ? Number(match[1]) : NaN;
  return Number.isInteger(hour) && hour >= 0 && hour <= 23 ? hour : 9;
}

export async function writeM5(ctx: WriterContext, input: M5Rows): Promise<void> {
  const { prisma, report } = ctx;
  const emailSettings = input.emailSettings;
  const componentWatches = input.componentWatches ?? [];
  const watches = input.watches ?? [];
  const namedQueries = input.namedQueries ?? [];
  const namedqueryGroupMap = input.namedqueryGroupMap ?? [];
  const userGroups = input.userGroups ?? [];
  const whineEvents = input.whineEvents ?? [];
  const whineQueries = input.whineQueries ?? [];
  const whineSchedules = input.whineSchedules ?? [];

  const userMap = await loadMap(prisma, 'user');

  // --- Enabled bugmail cells (email_setting) ---
  // An absent input means the source table took no part in the import.
  if (emailSettings !== undefined) {
    report.read('emailPreference', emailSettings.length);
    const cells: { userId: number; event: string; enabled: boolean }[] = [];
    const sourceKeysByUser = new Map<number, Set<string>>();
    for (const row of emailSettings) {
      const userId = userMap.get(Number(row.user_id));
      if (userId === undefined) {
        report.warn({
          code: 'ORPHAN_ROW',
          entity: 'emailPreference',
          sourceId: Number(row.user_id),
          message: `email_setting cell ${row.relationship}:${row.event} references a user that was not imported`,
        });
        report.skipped('emailPreference');
        continue;
      }
      const key = `${row.relationship}:${row.event}`;
      cells.push({ userId, event: key, enabled: true });
      const keys = sourceKeysByUser.get(userId) ?? new Set<string>();
      keys.add(key);
      sourceKeysByUser.set(userId, keys);
    }
    // An absent default-enabled cell is the user's opt-out of an otherwise-on
    // 5.2 default: materialize it as an explicit `enabled: false` row so the
    // runtime suppresses it. Default-disabled cells (changed-by-me 51, CC 8
    // for non-reporters) need no row — the shared matrix default already
    // suppresses them. No opt-in is ever invented for an absent cell.
    for (const targetUserId of userMap.values()) {
      const keys = sourceKeysByUser.get(targetUserId);
      for (const { relationship, event } of defaultEnabledCells()) {
        const key = `${relationship}:${event}`;
        if (!keys?.has(key)) cells.push({ userId: targetUserId, event: key, enabled: false });
      }
    }
    if (cells.length > 0) {
      const { count } = await prisma.emailPreference.createMany({
        data: cells,
        skipDuplicates: true,
      });
      report.written('emailPreference', count);
      report.skipped('emailPreference', cells.length - count);
    }
  }

  // --- Component watches (component_watch) ---
  // Full bugmail watches: the legacy table has no flag-requests-only marker.
  if (componentWatches.length > 0) {
    report.read('componentWatch', componentWatches.length);
    const componentMap = await loadMap(prisma, 'component');
    const watches: { userId: number; componentId: number; flagRequestsOnly: false }[] = [];
    for (const row of componentWatches) {
      const userId = userMap.get(Number(row.user_id));
      const componentId = componentMap.get(Number(row.component_id));
      if (userId === undefined || componentId === undefined) {
        report.warn({
          code: 'ORPHAN_ROW',
          entity: 'componentWatch',
          sourceId: userId === undefined ? Number(row.user_id) : Number(row.component_id),
          message: `component_watch row references a user or component that was not imported`,
        });
        report.skipped('componentWatch');
        continue;
      }
      watches.push({ userId, componentId, flagRequestsOnly: false });
    }
    if (watches.length > 0) {
      const { count } = await prisma.componentWatch.createMany({
        data: watches,
        skipDuplicates: true,
      });
      report.written('componentWatch', count);
      report.skipped('componentWatch', watches.length - count);
    }
  }

  // --- Watch rows (watch) ---
  if (watches.length > 0) {
    report.read('watchUser', watches.length);
    const rows: { watcherId: number; watchedId: number }[] = [];
    for (const row of watches) {
      const watcherId = userMap.get(Number(row.watcher));
      const watchedId = userMap.get(Number(row.watched));
      if (watcherId === undefined || watchedId === undefined) {
        report.warn({
          code: 'ORPHAN_ROW',
          entity: 'watchUser',
          sourceId: Number(row.watcher),
          message: `watch row references a watcher or watched user that was not imported`,
        });
        report.skipped('watchUser');
        continue;
      }
      rows.push({ watcherId, watchedId });
    }
    if (rows.length > 0) {
      const { count } = await prisma.watchUser.createMany({ data: rows, skipDuplicates: true });
      report.written('watchUser', count);
      report.skipped('watchUser', rows.length - count);
    }
  }

  // --- Whine events ---
  const eventMap = await loadMap(prisma, 'whineEvent');
  const eventOwnerById = new Map<number, number>(
    whineEvents.map((r) => [Number(r.id), Number(r.owner_userid)]),
  );
  const eventOwnerTargetById = new Map<number, number>();
  for (const row of whineEvents) {
    const sourceId = Number(row.id);
    const ownerSourceId = Number(row.owner_userid);
    const ownerId = userMap.get(ownerSourceId);
    if (ownerId !== undefined) eventOwnerTargetById.set(sourceId, ownerId);
  }
  if (whineEvents.length > 0) {
    report.read('whineEvent', whineEvents.length);
    for (const row of whineEvents) {
      const sourceId = Number(row.id);
      if (eventMap.has(sourceId)) {
        report.skipped('whineEvent');
        continue;
      }
      const ownerId = userMap.get(Number(row.owner_userid));
      if (ownerId === undefined) {
        report.warn({
          code: 'ORPHAN_ROW',
          entity: 'whineEvent',
          sourceId,
          message: `whine event ${sourceId} references an owner that was not imported`,
        });
        report.skipped('whineEvent');
        continue;
      }
      const created = await prisma.$transaction(async (tx) => {
        const saved = await tx.whineEvent.create({
          data: {
            ownerUserId: ownerId,
            subject: row.subject ?? null,
            body: row.body ?? null,
            mailIfNoBugs: Boolean(row.mailifnobugs),
          },
        });
        await tx.importMap.create({ data: { entity: 'whineEvent', sourceId, targetId: saved.id } });
        return saved;
      });
      eventMap.set(sourceId, created.id);
      report.written('whineEvent');
    }
  }

  // --- Whine queries ---
  // query_name resolves among the event owner's visible searches: the owner's
  // own first, then those shared with a group the owner directly belongs to.
  const searchesSharedWith = new Map<number, number[]>();
  for (const row of namedqueryGroupMap) {
    const queryId = Number(row.namedquery_id);
    const groups = searchesSharedWith.get(queryId) ?? [];
    groups.push(Number(row.group_id));
    searchesSharedWith.set(queryId, groups);
  }
  const userGroupsByUser = new Map<number, number[]>();
  for (const row of userGroups) {
    // Only direct, non-bless membership rows grant group access: isbless=1
    // rows are bless-delegation markers and grant_type!=0 rows are derived
    // grants — the same policy flattenGroups applies on import.
    if (Number(row.isbless ?? 0) !== 0 || Number(row.grant_type ?? 0) !== 0) continue;
    const userId = Number(row.user_id);
    const groups = userGroupsByUser.get(userId) ?? [];
    groups.push(Number(row.group_id));
    userGroupsByUser.set(userId, groups);
  }
  const sharedWithGroup =
    (ownerSourceId: number) =>
    (query: NamedQueryRow): boolean =>
      searchesSharedWith
        .get(Number(query.id))
        ?.some((groupId) => userGroupsByUser.get(ownerSourceId)?.includes(groupId)) ?? false;

  if (whineQueries.length > 0) {
    report.read('whineQuery', whineQueries.length);
    const savedSearchMap = await loadMap(prisma, 'savedSearch');
    const queryMap = await loadMap(prisma, 'whineQuery');
    for (const row of whineQueries) {
      const sourceId = Number(row.id);
      if (queryMap.has(sourceId)) {
        report.skipped('whineQuery');
        continue;
      }
      const eventId = eventMap.get(Number(row.eventid));
      if (eventId === undefined) {
        report.warn({
          code: 'ORPHAN_ROW',
          entity: 'whineQuery',
          sourceId,
          message: `whine query ${sourceId} references an event that was not imported`,
        });
        report.skipped('whineQuery');
        continue;
      }
      const ownerSourceId = eventOwnerById.get(Number(row.eventid));
      // The owner's own search of that name wins over a group-shared one.
      const match =
        ownerSourceId === undefined
          ? undefined
          : (namedQueries.find(
              (q) => q.name === row.query_name && Number(q.userid) === ownerSourceId,
            ) ??
            namedQueries.find(
              (q) => q.name === row.query_name && sharedWithGroup(ownerSourceId)(q),
            ));
      const savedSearchId = match ? savedSearchMap.get(Number(match.id)) : undefined;
      if (savedSearchId === undefined) {
        report.warn({
          code: 'ORPHAN_ROW',
          entity: 'whineQuery',
          sourceId,
          message: `whine query ${sourceId} name '${row.query_name}' is not a saved search the event owner can see`,
        });
        report.skipped('whineQuery');
        continue;
      }
      const created = await prisma.$transaction(async (tx) => {
        const saved = await tx.whineQuery.create({
          data: {
            eventId,
            savedSearchId,
            sortKey: Number(row.sortkey),
            oneEmailPerBug: Boolean(row.onemailperbug),
            title: row.title ?? '',
          },
        });
        await tx.importMap.create({ data: { entity: 'whineQuery', sourceId, targetId: saved.id } });
        return saved;
      });
      queryMap.set(sourceId, created.id);
      report.written('whineQuery');
    }
  }

  // --- Whine schedules ---
  if (whineSchedules.length > 0) {
    report.read('whineSchedule', whineSchedules.length);
    const groupMap = await loadMap(prisma, 'group');
    const scheduleMap = await loadMap(prisma, 'whineSchedule');
    for (const row of whineSchedules) {
      const sourceId = Number(row.id);
      if (scheduleMap.has(sourceId)) {
        report.skipped('whineSchedule');
        continue;
      }
      const eventId = eventMap.get(Number(row.eventid));
      if (eventId === undefined) {
        report.warn({
          code: 'ORPHAN_ROW',
          entity: 'whineSchedule',
          sourceId,
          message: `whine schedule ${sourceId} references an event that was not imported`,
        });
        report.skipped('whineSchedule');
        continue;
      }
      const isGroup = Number(row.mailto_type) === 1;
      const mailtoId = isGroup ? groupMap.get(Number(row.mailto)) : userMap.get(Number(row.mailto));
      if (mailtoId === undefined) {
        report.warn({
          code: 'ORPHAN_ROW',
          entity: 'whineSchedule',
          sourceId,
          message: `whine schedule ${sourceId} references a ${isGroup ? 'group' : 'user'} that was not imported`,
        });
        report.skipped('whineSchedule');
        continue;
      }
      const createdByUserId = eventOwnerTargetById.get(Number(row.eventid));
      if (createdByUserId === undefined) {
        report.warn({
          code: 'ORPHAN_ROW',
          entity: 'whineSchedule',
          sourceId,
          message: `whine schedule ${sourceId} event owner was not imported`,
        });
        report.skipped('whineSchedule');
        continue;
      }
      const { cadence, dayOfWeek, supported } = runDayCadence(row.run_day);
      if (!supported) {
        report.warn({
          code: 'UNSUPPORTED_CADENCE',
          entity: 'whineSchedule',
          sourceId,
          message: `whine schedule ${sourceId} run_day '${row.run_day}' has no runtime cadence (interval, day-of-month or month end); imported as daily`,
        });
      }
      const created = await prisma.$transaction(async (tx) => {
        const saved = await tx.whineSchedule.create({
          data: {
            savedSearchId: null,
            createdByUserId,
            cadence,
            dayOfWeek,
            hourUtc: runTimeHour(row.run_time),
            eventId,
            runDay: row.run_day ?? null,
            runTime: row.run_time ?? null,
            runNext: row.run_next ?? null,
            mailtoUserId: isGroup ? null : mailtoId,
            mailtoGroupId: isGroup ? mailtoId : null,
          },
        });
        await tx.importMap.create({
          data: { entity: 'whineSchedule', sourceId, targetId: saved.id },
        });
        return saved;
      });
      scheduleMap.set(sourceId, created.id);
      report.written('whineSchedule');
    }
  }
}
