/** A series row (Bugzilla 5.2). */
export interface SeriesRow {
  series_id: number;
  creator: number | null;
  category: number;
  subcategory: number;
  name: string;
  frequency: number;
  query: string;
  is_public: number;
}

/** A series_data row; series_date is a datetime in the source's UTC literal. */
export interface SeriesDataRow {
  series_id: number;
  series_date: Date | string;
  series_value: number;
}

/** A legacy series_subscription row. */
export interface SeriesSubscriptionRow {
  series_id: number;
  user_id: number;
}

/** category_group_map row. */
export interface CategoryGroupMapRow {
  category_id: number;
  group_id: number;
}

/** setting row; subclass is not a target field and is dropped. */
export interface SettingRow {
  name: string;
  default_value: string;
  is_enabled: number;
}

export interface SettingValueRow {
  name: string;
  value: string;
  sortindex: number;
}

export interface ProfileSettingRow {
  user_id: number;
  setting_name: string;
  setting_value: string;
}

export interface NamedqueryGroupMapRow {
  namedquery_id: number;
  group_id: number;
}

export interface NamedqueryFooterLinkRow {
  namedquery_id: number;
  user_id: number;
}

export interface BugUserLastVisitRow {
  id: number;
  user_id: number;
  bug_id: number;
  last_visit_ts: Date | string;
}

/** Calendar date (YYYY-MM-DD) from a source datetime/string, verbatim and in UTC. */
export function seriesDate(row: SeriesDataRow): string {
  const d = row.series_date instanceof Date ? row.series_date : new Date(row.series_date);
  return d.toISOString().slice(0, 10);
}

/** Source timestamp as a Date (mysql2 yields UTC dates for DATETIME literals). */
export function asUtcDate(value: Date | string): Date {
  return value instanceof Date ? value : new Date(value);
}
