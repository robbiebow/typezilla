import { loadMap, recordMap, type WriterContext } from './context';
import { convertSavedSearch } from '../transform/savedSearch';
import {
  asUtcDate,
  seriesDate,
  type BugUserLastVisitRow,
  type CategoryGroupMapRow,
  type NamedqueryFooterLinkRow,
  type NamedqueryGroupMapRow,
  type ProfileSettingRow,
  type SeriesDataRow,
  type SeriesRow,
  type SeriesSubscriptionRow,
  type SettingRow,
  type SettingValueRow,
} from '../transform/m4';

export interface M4Input {
  seriesCategories: { id: number; name: string }[];
  series: SeriesRow[];
  seriesData: SeriesDataRow[];
  seriesSubscriptions: SeriesSubscriptionRow[];
  categoryGroupMap: CategoryGroupMapRow[];
  settings: SettingRow[];
  settingValues: SettingValueRow[];
  profileSettings: ProfileSettingRow[];
  namedqueryGroupMap: NamedqueryGroupMapRow[];
  namedqueriesLinkInFooter: NamedqueryFooterLinkRow[];
  bugUserLastVisit: BugUserLastVisitRow[];
  lookups: { userEmail(id: number): string | null };
}

/** Quoting preserves whitespace, commas, quotes, backslashes and boolean keywords. */
function quoteMaybe(value: string): string {
  if (!/[\s"\\,]/.test(value) && !/^(AND|OR|NOT)$/i.test(value)) return value;
  return `"${value.replace(/([\\"])/g, '\\$1')}"`;
}

/** One converted-chart condition as produced by convertSavedSearch. */
type ChartCondition = { field: string; operator: string; value: string; negated?: boolean };

/** Re-expresses a converted chart as an executable quicksearch string, or null
 * when the chart has no quicksearch spelling (quicksearch cannot express the
 * condition, e.g. contains on a non-summary field).
 *
 * A chart group is an OR of its conditions. Non-negated equals conditions on
 * the same field fold into one comma-joined term (field:v1,v2 — the comma is
 * the OR spelling for one field); the remaining terms of the group are joined
 * with ' OR '. A space-joined pair would parse as an AND, which a bug can
 * never satisfy for two values of one field.
 */
function chartToQuicksearch(chart: ChartCondition[][]): string | null {
  const groups: string[] = [];
  for (const group of chart) {
    const terms: string[] = [];
    const equalsByField = new Map<string, string[]>();
    for (const cond of group) {
      if (cond.negated || typeof cond.value !== 'string' || cond.value === '') return null;
      if (cond.operator === 'equals') {
        const values = equalsByField.get(cond.field) ?? [];
        values.push(cond.value);
        equalsByField.set(cond.field, values);
      } else if (cond.operator === 'contains' && cond.field === 'summary') {
        terms.push(`summary:${quoteMaybe(cond.value)}`);
      } else {
        return null;
      }
    }
    for (const [field, values] of equalsByField) {
      terms.push(`${field}:${values.map(quoteMaybe).join(',')}`);
    }
    if (terms.length === 0) return null;
    groups.push(terms.join(' OR '));
  }
  return groups.join(' AND ');
}

/**
 * M4 importer (charts/settings/sharing/last-visit). Copies 5.2 rows through the
 * ImportMap; series CGI URL queries are converted to executable quicksearch
 * (unconvertible ones are warned and skipped, never imported verbatim); unmapped
 * references are skipped with ORPHAN_ROW. Idempotent: every target row is
 * inserted only when absent. The legacy file-mined charts (target model
 * OldChartData) are out of scope: the importer never creates or migrates
 * old-chart data, only the 5.2 series tables.
 */
export async function writeM4(ctx: WriterContext, input: M4Input): Promise<void> {
  const { prisma, report } = ctx;

  // --- Series categories ---
  const categoryMap = await loadMap(prisma, 'seriesCategory');
  const categoryNamesById = new Map(input.seriesCategories.map((r) => [Number(r.id), r.name]));
  for (const row of input.seriesCategories) {
    if (categoryMap.has(Number(row.id))) {
      report.skipped('seriesCategory');
      continue;
    }
    const { id } = await prisma.seriesCategory.create({ data: { name: row.name } });
    await recordMap(prisma, 'seriesCategory', Number(row.id), id);
    categoryMap.set(Number(row.id), id);
    report.written('seriesCategory');
  }

  // --- Series ---
  const userMap = await loadMap(prisma, 'user');
  const seriesMap = await loadMap(prisma, 'series');
  for (const row of input.series) {
    const sourceId = Number(row.series_id);
    if (seriesMap.has(sourceId)) {
      report.skipped('series');
      continue;
    }
    const ownerId = row.creator !== null ? userMap.get(Number(row.creator)) : undefined;
    const categoryId = categoryMap.get(Number(row.category));
    if (row.creator === null) {
      // The target requires an owner; a NULL source creator is never replaced
      // by an invented one, so the series is skipped under its own code.
      report.warn({
        code: 'SERIES_OWNER_MISSING',
        entity: 'series',
        sourceId,
        message: `series '${row.name}' has no creator; the target requires an owner, so it is not imported`,
      });
      report.skipped('series');
      continue;
    }
    if (ownerId === undefined || categoryId === undefined) {
      report.warn({
        code: 'ORPHAN_ROW',
        entity: 'series',
        sourceId,
        message: `series '${row.name}' references a creator or category that was not imported`,
      });
      report.skipped('series');
      continue;
    }
    const subcategoryName = categoryNamesById.get(Number(row.subcategory));
    if (subcategoryName === undefined) {
      report.warn({
        code: 'ORPHAN_ROW',
        entity: 'series',
        sourceId,
        message: `series '${row.name}' references a subcategory that was not imported`,
      });
      report.skipped('series');
      continue;
    }
    // The source `query` is a Bugzilla CGI URL query, not a quicksearch: convert
    // it to the target's executable quicksearch form. A query that cannot be
    // converted is warned and skipped, never imported verbatim (a verbatim CGI
    // query would parse as a summary search and collect zeros).
    const converted = convertSavedSearch(
      { id: sourceId, userid: Number(row.creator), name: row.name, query: row.query },
      input.lookups,
    );
    const quicksearch = converted.unconverted ? null : chartToQuicksearch(converted.chart);
    if (quicksearch === null) {
      report.warn({
        code: 'SERIES_QUERY_UNCONVERTED',
        entity: 'series',
        sourceId,
        message: `series '${row.name}' query '${row.query}' cannot be converted to an executable quicksearch; not imported`,
      });
      report.skipped('series');
      continue;
    }
    const { id } = await prisma.series.create({
      data: {
        name: row.name,
        categoryId,
        subcategory: subcategoryName,
        quicksearch,
        frequency: Number(row.frequency),
        ownerId,
        isPublic: Boolean(row.is_public),
      },
    });
    await recordMap(prisma, 'series', sourceId, id);
    seriesMap.set(sourceId, id);
    report.written('series');
  }

  // --- Series data ---
  const dataRows: { seriesId: number; date: string; value: number; sourceId: number }[] = [];
  for (const row of input.seriesData) {
    const seriesId = seriesMap.get(Number(row.series_id));
    if (seriesId === undefined) {
      report.warn({
        code: 'ORPHAN_ROW',
        entity: 'seriesData',
        sourceId: Number(row.series_id),
        message: `series_data row references a series that was not imported`,
      });
      report.skipped('seriesData');
      continue;
    }
    dataRows.push({
      seriesId,
      date: seriesDate(row),
      value: Number(row.series_value),
      sourceId: Number(row.series_id),
    });
  }
  if (dataRows.length > 0) {
    // A same series/date value that differs from the target (e.g. collected
    // data) would be dropped silently by skipDuplicates: warn loudly instead
    // and keep the target value.
    const existing = await prisma.seriesData.findMany({
      where: {
        seriesId: { in: [...new Set(dataRows.map((d) => d.seriesId))] },
        date: { in: [...new Set(dataRows.map((d) => d.date))] },
      },
      select: { seriesId: true, date: true, value: true },
    });
    const existingValue = new Map(existing.map((e) => [`${e.seriesId}|${e.date}`, e.value]));
    for (const d of dataRows) {
      const kept = existingValue.get(`${d.seriesId}|${d.date}`);
      if (kept !== undefined && kept !== d.value)
        report.warn({
          code: 'SERIES_VALUE_CONFLICT',
          entity: 'seriesData',
          sourceId: d.sourceId,
          message: `series ${d.sourceId} on ${d.date}: target value ${kept} differs from source value ${d.value}; the target value is kept`,
        });
    }
    const { count } = await prisma.seriesData.createMany({
      data: dataRows.map((d) => ({ seriesId: d.seriesId, date: d.date, value: d.value })),
      skipDuplicates: true,
    });
    if (count > 0) report.written('seriesData', count);
    else report.skipped('seriesData', dataRows.length);
  }

  // --- Series subscriptions (legacy) ---
  for (const row of input.seriesSubscriptions) {
    const seriesId = seriesMap.get(Number(row.series_id));
    const userId = userMap.get(Number(row.user_id));
    if (seriesId === undefined || userId === undefined) {
      report.warn({
        code: 'ORPHAN_ROW',
        entity: 'seriesSubscription',
        sourceId: Number(row.series_id),
        message: `series_subscriptions row references a series or user that was not imported`,
      });
      report.skipped('seriesSubscription');
      continue;
    }
    const { count } = await prisma.seriesSubscription.createMany({
      data: [{ seriesId, userId }],
      skipDuplicates: true,
    });
    if (count > 0) report.written('seriesSubscription');
    else report.skipped('seriesSubscription');
  }

  // --- Category group map ---
  const groupMap = await loadMap(prisma, 'group');
  for (const row of input.categoryGroupMap) {
    const categoryId = categoryMap.get(Number(row.category_id));
    const groupId = groupMap.get(Number(row.group_id));
    if (categoryId === undefined || groupId === undefined) {
      report.warn({
        code: 'ORPHAN_ROW',
        entity: 'categoryGroupMap',
        sourceId: Number(row.category_id),
        message: `category_group_map row references a category or group that was not imported`,
      });
      report.skipped('categoryGroupMap');
      continue;
    }
    const { count } = await prisma.categoryGroupMap.createMany({
      data: [{ categoryId, groupId }],
      skipDuplicates: true,
    });
    if (count > 0) report.written('categoryGroupMap');
    else report.skipped('categoryGroupMap');
  }

  // --- Setting definitions ---
  // A seeded or runtime-changed value that differs from the source is
  // overwritten by the source, so every source setting targets; an unchanged
  // definition on a re-run stays skipped.
  for (const row of input.settings) {
    const data = { defaultValue: row.default_value, isActive: Boolean(row.is_enabled) };
    const existing = await prisma.settingDefinition.findUnique({ where: { name: row.name } });
    if (!existing) {
      await prisma.settingDefinition.create({ data: { name: row.name, ...data } });
      report.written('setting');
      continue;
    }
    if (existing.defaultValue === data.defaultValue && existing.isActive === data.isActive) {
      report.skipped('setting');
      continue;
    }
    await prisma.settingDefinition.update({ where: { name: row.name }, data });
    report.written('setting');
  }

  // --- Legal values (setting_value) ---
  const settingNames = new Set(
    (await prisma.settingDefinition.findMany({ select: { name: true } })).map((r) => r.name),
  );
  // The source uniques (name, value) and (name, sortindex); the target uniques
  // (name, value) and (name, sortindex) too, so a conflict can only come from
  // a target row that already takes the sortindex (e.g. a value added at
  // runtime). Such a source row would vanish silently under skipDuplicates, so
  // it is warned and skipped explicitly.
  const sortindexTaken = new Map<string, string>();
  for (const e of await prisma.settingValue.findMany({
    where: { name: { in: input.settingValues.map((r) => r.name) } },
    select: { name: true, value: true, sortindex: true },
  }))
    sortindexTaken.set(`${e.name}|${e.sortindex}`, e.value);
  const freshValues: { name: string; value: string; sortindex: number }[] = [];
  for (const row of input.settingValues) {
    if (!settingNames.has(row.name)) {
      report.warn({
        code: 'ORPHAN_ROW',
        entity: 'settingValue',
        sourceId: 0,
        message: `setting_value '${row.name}/${row.value}' references a setting that was not imported`,
      });
      report.skipped('settingValue');
      continue;
    }
    const takenBy = sortindexTaken.get(`${row.name}|${Number(row.sortindex)}`);
    if (takenBy !== undefined && takenBy !== row.value) {
      report.warn({
        code: 'SETTING_SORTINDEX_CONFLICT',
        entity: 'settingValue',
        sourceId: 0,
        message: `setting_value '${row.name}/${row.value}' takes sortindex ${row.sortindex} already used by target value '${takenBy}'; not imported`,
      });
      report.skipped('settingValue');
      continue;
    }
    freshValues.push({ name: row.name, value: row.value, sortindex: Number(row.sortindex) });
  }
  if (freshValues.length > 0) {
    const { count } = await prisma.settingValue.createMany({
      data: freshValues,
      skipDuplicates: true,
    });
    if (count > 0) report.written('settingValue', count);
    else report.skipped('settingValue', freshValues.length);
  }

  // --- Per-user preferences (profile_setting) ---
  for (const row of input.profileSettings) {
    const userId = userMap.get(Number(row.user_id));
    if (userId === undefined) {
      report.warn({
        code: 'ORPHAN_ROW',
        entity: 'userSetting',
        sourceId: Number(row.user_id),
        message: `profile_setting references a user that was not imported`,
      });
      report.skipped('userSetting');
      continue;
    }
    const existing = await prisma.userSettingPreference.findUnique({
      where: { userId_name: { userId, name: row.setting_name } },
    });
    if (existing) {
      report.skipped('userSetting');
      continue;
    }
    await prisma.userSettingPreference.create({
      data: { userId, name: row.setting_name, value: row.setting_value },
    });
    report.written('userSetting');
  }

  // --- Footer links: no target row; they never grant sharing ---
  // namedqueries_link_in_footer has no target table: group sharing is the only
  // sharing grant, so footer rows are dropped. The drop is loud: one aggregate
  // warning plus a per-row skipped count, never a silent ignore.
  if (input.namedqueriesLinkInFooter.length > 0) {
    report.skipped('footerLink', input.namedqueriesLinkInFooter.length);
    report.warn({
      code: 'FOOTER_LINK_DROPPED',
      entity: 'footerLink',
      sourceId: 0,
      message: `${input.namedqueriesLinkInFooter.length} namedqueries_link_in_footer row(s) dropped: footer links have no target row and never grant sharing`,
    });
  }

  // --- Saved-search shares (namedquery_group_map) ---
  // A share row is the only grant: the search itself stays isShared=false,
  // because global sharing is a separate concept from group sharing.
  const savedSearchMap = await loadMap(prisma, 'savedSearch');
  for (const row of input.namedqueryGroupMap) {
    const searchId = savedSearchMap.get(Number(row.namedquery_id));
    const groupId = groupMap.get(Number(row.group_id));
    if (searchId === undefined || groupId === undefined) {
      report.warn({
        code: 'ORPHAN_ROW',
        entity: 'savedSearchShare',
        sourceId: Number(row.namedquery_id),
        message: `namedquery_group_map row references a saved search or group that was not imported`,
      });
      report.skipped('savedSearchShare');
      continue;
    }
    const { count } = await prisma.savedSearchShare.createMany({
      data: [{ savedSearchId: searchId, groupId }],
      skipDuplicates: true,
    });
    if (count > 0) report.written('savedSearchShare');
    else report.skipped('savedSearchShare');
  }

  // --- Last-visit timestamps ---
  const bugMap = await loadMap(prisma, 'bug');
  const visits: { userId: number; bugId: number; lastVisitTs: Date }[] = [];
  for (const row of input.bugUserLastVisit) {
    const userId = userMap.get(Number(row.user_id));
    const bugId = bugMap.get(Number(row.bug_id));
    if (userId === undefined || bugId === undefined) {
      report.warn({
        code: 'ORPHAN_ROW',
        entity: 'bugUserLastVisit',
        sourceId: Number(row.id),
        message: `bug_user_last_visit row references a user or bug that was not imported`,
      });
      report.skipped('bugUserLastVisit');
      continue;
    }
    visits.push({ userId, bugId, lastVisitTs: asUtcDate(row.last_visit_ts) });
  }
  if (visits.length > 0) {
    // Duplicates (re-run) are skipped by skipDuplicates; partition first so
    // written/skipped counts stay per-row without relying on error strings.
    const taken = new Set(
      (
        await prisma.bugUserLastVisit.findMany({
          where: {
            userId: { in: [...new Set(visits.map((v) => v.userId))] },
            bugId: { in: [...new Set(visits.map((v) => v.bugId))] },
          },
          select: { userId: true, bugId: true },
        })
      ).map((v) => `${v.userId}|${v.bugId}`),
    );
    const fresh = visits.filter((v) => !taken.has(`${v.userId}|${v.bugId}`));
    if (fresh.length > 0) {
      const { count } = await prisma.bugUserLastVisit.createMany({
        data: fresh,
        skipDuplicates: true,
      });
      report.written('bugUserLastVisit', count);
    }
    report.skipped('bugUserLastVisit', visits.length - fresh.length);
  }
}
