/** Columns read from each Bugzilla source table (brief section 2). `cf_*` value columns are read separately. */
export const SOURCE_COLUMNS: Record<string, readonly string[]> = {
  profiles: ['userid', 'login_name', 'realname', 'disabledtext'],
  groups: ['id', 'name', 'description', 'isbuggroup', 'userregexp'],
  user_group_map: ['user_id', 'group_id', 'isbless', 'grant_type'],
  group_group_map: ['member_id', 'grantor_id', 'grant_type'],
  group_control_map: [
    'group_id',
    'product_id',
    'entry',
    'membercontrol',
    'othercontrol',
    'canedit',
    'editcomponents',
    'editbugs',
    'canconfirm',
  ],
  classifications: ['id', 'name'],
  products: ['id', 'name', 'classification_id', 'isactive'],
  components: ['id', 'name', 'product_id', 'initialowner', 'initialqacontact'],
  component_cc: ['user_id', 'component_id'],
  versions: ['id', 'value', 'product_id'],
  milestones: ['id', 'value', 'product_id'],
  bugs: [
    'bug_id',
    'assigned_to',
    'bug_status',
    'resolution',
    'short_desc',
    'op_sys',
    'rep_platform',
    'priority',
    'bug_severity',
    'product_id',
    'component_id',
    'version',
    'target_milestone',
    'reporter',
    'qa_contact',
    'status_whiteboard',
    'everconfirmed',
    'deadline',
    'alias',
    'creation_ts',
    'delta_ts',
  ],
  longdescs: ['comment_id', 'bug_id', 'who', 'bug_when', 'thetext', 'isprivate', 'type'],
  attachments: [
    'attach_id',
    'bug_id',
    'description',
    'mimetype',
    'filename',
    'submitter_id',
    'creation_ts',
    'isobsolete',
    'isprivate',
  ],
  attach_data: ['id', 'thedata'],
  flagtypes: [
    'id',
    'name',
    'description',
    'target_type',
    'is_active',
    'is_requestable',
    'is_multiplicable',
  ],
  flags: [
    'id',
    'type_id',
    'status',
    'bug_id',
    'attach_id',
    'creation_date',
    'modification_date',
    'setter_id',
    'requestee_id',
  ],
  cc: ['bug_id', 'who'],
  dependencies: ['blocked', 'dependson'],
  duplicates: ['dupe_of', 'dupe'],
  keyworddefs: ['id', 'name'],
  keywords: ['bug_id', 'keywordid'],
  bugs_activity: ['id', 'bug_id', 'attach_id', 'who', 'bug_when', 'fieldid', 'added', 'removed'],
  // Real Bugzilla 5: fielddefs holds the custom-field definitions (custom=1) and the activity field
  // names (docs/plans/pv1-013-m3-brief.md "Importer extension", M3 review fix).
  // Every real 5.2 column (test/fidelity/bz52-full.sql); older sources lack some (see below).
  fielddefs: [
    'id',
    'name',
    'type',
    'custom',
    'description',
    'long_desc',
    'mailhead',
    'sortkey',
    'obsolete',
    'enter_bug',
    'buglist',
    'visibility_field_id',
    'value_field_id',
    'reverse_desc',
    'is_mandatory',
    'is_numeric',
  ],
  namedqueries: ['id', 'userid', 'name', 'query'],
  bug_group_map: ['bug_id', 'group_id'],
  // Bugzilla 5.2 shape: the bugs.alias column moved into the bugs_aliases table
  // (alias, bug_id). Optional on 5.0-era sources that keep bugs.alias.
  bugs_aliases: ['alias', 'bug_id'],
  // Bugzilla 5.2 additions (M3): see-also links and per-comment tags. Optional
  // tables: the M0-M2 fixtures lack them and import as empty.
  bug_see_also: ['bug_id', 'value'],
  longdescs_tags: ['comment_id', 'tag'],
  // Bugzilla 5.2 charts/series and settings (M4 importer). All optional tables.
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
  setting: ['name', 'default_value', 'is_enabled', 'subclass'],
  setting_value: ['name', 'value', 'sortindex'],
  profile_setting: ['user_id', 'setting_name', 'setting_value'],
  namedquery_group_map: ['namedquery_id', 'group_id'],
  namedqueries_link_in_footer: ['namedquery_id', 'user_id'],
  bug_user_last_visit: ['id', 'user_id', 'bug_id', 'last_visit_ts'],
  // Fork-only fallback definition table (some forks); used only when fielddefs has no `custom` column.
  customfields: ['id', 'name', 'type', 'description', 'sortkey', 'mandatory'],
  // Bugzilla 5.2 additions (M2): per-field value tables, the status workflow and flag scoping.
  // All are optional tables: older sources lack them and import as empty.
  bug_status: ['id', 'value', 'sortkey', 'isactive'],
  resolution: ['id', 'value', 'sortkey', 'isactive'],
  bug_severity: ['id', 'value', 'sortkey', 'isactive'],
  priority: ['id', 'value', 'sortkey', 'isactive'],
  rep_platform: ['id', 'value', 'sortkey', 'isactive'],
  op_sys: ['id', 'value', 'sortkey', 'isactive'],
  status_workflow: ['old_status', 'new_status', 'require_comment'],
  flaginclusions: ['type_id', 'product_id', 'component_id'],
  flagexclusions: ['type_id', 'product_id', 'component_id'],
  // Bugzilla 5.2 mail parity (M5): enabled bugmail cells, the complete whine graph.
  // All optional tables: legacy and M5-era sources lack them and import as empty.
  email_setting: ['user_id', 'relationship', 'event'],
  whine_events: ['id', 'owner_userid', 'subject', 'body', 'mailifnobugs'],
  whine_queries: ['id', 'eventid', 'query_name', 'sortkey', 'onemailperbug', 'title'],
  whine_schedules: ['id', 'eventid', 'run_day', 'run_time', 'run_next', 'mailto', 'mailto_type'],
  // Legacy extension table (not a stock 5.2 table): component watches.
  component_watch: ['user_id', 'component_id'],
  // Bugzilla watch table: (watcher, watched) user pairs.
  watch: ['watcher', 'watched'],
};

/** Optional source columns: selected only when present, never required by preflight. */
export const OPTIONAL_SOURCE_COLUMNS: Record<string, readonly string[]> = {
  // attachments.ispatch is absent from some 5.0-era databases (and the fork fixture).
  attachments: ['ispatch'],
  // Bugzilla longdescs.extra_data: numeric attachment ids on comment types 5/6;
  // absent on older sources.
  longdescs: ['extra_data', 'work_time'],
  // Bugzilla 5.2 time tracking: absent from the M0-era bugzilla5 fixture.
  bugs: ['estimated_time', 'remaining_time'],
  // Bugzilla 5.2 classifications carry a description and sortkey; older sources do not.
  classifications: ['description', 'sortkey'],
  // 5.2 value tables: visibility_value_id everywhere, is_open on bug_status only.
  bug_status: ['visibility_value_id', 'is_open'],
  resolution: ['visibility_value_id'],
  bug_severity: ['visibility_value_id'],
  priority: ['visibility_value_id'],
  rep_platform: ['visibility_value_id'],
  op_sys: ['visibility_value_id'],
};

/**
 * Bugzilla 5.2 `fielddefs` columns that older sources lack: never required by preflight and
 * selected only when present.
 */
export const OPTIONAL_FIELDDEFS_COLUMNS: ReadonlySet<string> = new Set([
  'long_desc',
  'mailhead',
  'enter_bug',
  'buglist',
  'visibility_field_id',
  'value_field_id',
  'reverse_desc',
  'is_numeric',
]);

/** Source tables that may be absent: `customfields` (fork fallback) and `bugs_aliases` (Bugzilla 5.2). */
export const OPTIONAL_SOURCE_TABLES = new Set([
  'customfields',
  'bugs_aliases',
  'bug_status',
  'resolution',
  'bug_severity',
  'priority',
  'rep_platform',
  'op_sys',
  'status_workflow',
  'flaginclusions',
  'flagexclusions',
  'bug_see_also',
  'longdescs_tags',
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
  'email_setting',
  'component_watch',
  'whine_events',
  'whine_queries',
  'whine_schedules',
  'watch',
]);

/**
 * Alternate forms accepted when a SOURCE_COLUMNS entry is missing: the preflight passes when
 * every listed `table.column` is present. Bugzilla 5.2 moved `bugs.alias` into `bugs_aliases`
 * and renamed `fielddefs.mandatory` to `fielddefs.is_mandatory` (5.0-era sources keep `mandatory`).
 */
export const COLUMN_ALTERNATES: Record<string, readonly string[]> = {
  'bugs.alias': ['bugs_aliases.alias', 'bugs_aliases.bug_id'],
  'fielddefs.is_mandatory': ['fielddefs.mandatory'],
};

/**
 * Same-table column replacements used by the MySQL reader when building its SELECT list:
 * `null` means the column moved to another table and is read separately (bugs_aliases).
 */
export const SELECT_ALTERNATES: Record<string, Record<string, string | null>> = {
  bugs: { alias: null },
  fielddefs: { is_mandatory: 'mandatory' },
};

/** Matches a Bugzilla `cf_*` custom-field column (and value-table) name. */
export const isCfName = (name: string): boolean => /^cf_\w+$/.test(name);

/**
 * Primary-key columns per table, in key order, used for keyset paging. Several Bugzilla tables
 * have composite keys, so the first listed column is not always the key.
 */
export const SOURCE_KEYS: Record<string, readonly string[]> = {
  profiles: ['userid'],
  groups: ['id'],
  user_group_map: ['user_id', 'group_id', 'grant_type', 'isbless'],
  group_group_map: ['member_id', 'grantor_id', 'grant_type'],
  group_control_map: ['product_id', 'group_id'],
  classifications: ['id'],
  products: ['id'],
  components: ['id'],
  component_cc: ['component_id', 'user_id'],
  versions: ['id'],
  milestones: ['id'],
  bugs: ['bug_id'],
  longdescs: ['comment_id'],
  attachments: ['attach_id'],
  attach_data: ['id'],
  flagtypes: ['id'],
  flags: ['id'],
  cc: ['bug_id', 'who'],
  dependencies: ['blocked', 'dependson'],
  duplicates: ['dupe'],
  keyworddefs: ['id'],
  keywords: ['bug_id', 'keywordid'],
  bugs_activity: ['id'],
  fielddefs: ['id'],
  namedqueries: ['id'],
  bug_group_map: ['bug_id', 'group_id'],
  bugs_aliases: ['bug_id', 'alias'],
  customfields: ['id'],
  bug_status: ['id'],
  resolution: ['id'],
  bug_severity: ['id'],
  priority: ['id'],
  rep_platform: ['id'],
  op_sys: ['id'],
  // old_status is NULL for the initial transition, so it cannot lead the keyset.
  status_workflow: ['new_status', 'old_status'],
  flaginclusions: ['type_id', 'product_id', 'component_id'],
  flagexclusions: ['type_id', 'product_id', 'component_id'],
  bug_see_also: ['bug_id', 'value'],
  longdescs_tags: ['comment_id', 'tag'],
  // Bugzilla 5.2 charts/series and settings (M4 importer). All optional tables.
  series: ['series_id'],
  series_categories: ['id'],
  series_data: ['series_id', 'series_date'],
  series_subscriptions: ['series_id', 'user_id'],
  category_group_map: ['category_id', 'group_id'],
  setting: ['name'],
  setting_value: ['name', 'value'],
  profile_setting: ['user_id', 'setting_name'],
  namedquery_group_map: ['namedquery_id', 'group_id'],
  namedqueries_link_in_footer: ['namedquery_id', 'user_id'],
  bug_user_last_visit: ['id'],
  // Bugzilla 5.2 mail parity (M5). email_setting is keyed by the enabled cell;
  // the whine tables by their own ids.
  email_setting: ['user_id', 'relationship', 'event'],
  component_watch: ['user_id', 'component_id'],
  watch: ['watcher', 'watched'],
  whine_events: ['id'],
  whine_queries: ['id'],
  whine_schedules: ['id'],
};
