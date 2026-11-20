/** Columns read from each Bugzilla source table (brief section 2). `cf_*` value columns are read separately. */
export const SOURCE_COLUMNS: Record<string, readonly string[]> = {
  profiles: ['userid', 'login_name', 'realname', 'disabledtext'],
  groups: ['id', 'name', 'description', 'isbuggroup', 'userregexp'],
  user_group_map: ['user_id', 'group_id', 'isbless', 'grant_type'],
  group_group_map: ['member_id', 'grantor_id', 'grant_type'],
  group_control_map: [
    'group_id', 'product_id', 'entry', 'membercontrol', 'othercontrol', 'canedit', 'editcomponents', 'editbugs', 'canconfirm',
  ],
  classifications: ['id', 'name'],
  products: ['id', 'name', 'classification_id', 'isactive'],
  components: ['id', 'name', 'product_id', 'initialowner', 'initialqacontact'],
  component_cc: ['user_id', 'component_id'],
  versions: ['id', 'value', 'product_id'],
  milestones: ['id', 'value', 'product_id'],
  bugs: [
    'bug_id', 'assigned_to', 'bug_status', 'resolution', 'short_desc', 'op_sys', 'rep_platform', 'priority',
    'bug_severity', 'product_id', 'component_id', 'version', 'target_milestone', 'reporter', 'qa_contact',
    'status_whiteboard', 'everconfirmed', 'deadline', 'alias', 'creation_ts', 'delta_ts',
  ],
  longdescs: ['comment_id', 'bug_id', 'who', 'bug_when', 'thetext', 'isprivate', 'type'],
  attachments: [
    'attach_id', 'bug_id', 'description', 'mimetype', 'filename', 'submitter_id', 'creation_ts', 'isobsolete', 'isprivate',
  ],
  attach_data: ['id', 'thedata'],
  flagtypes: ['id', 'name', 'description', 'target_type', 'is_active', 'is_requestable', 'is_multiplicable'],
  flags: [
    'id', 'type_id', 'status', 'bug_id', 'attach_id', 'creation_date', 'modification_date', 'setter_id', 'requestee_id',
  ],
  cc: ['bug_id', 'who'],
  dependencies: ['blocked', 'dependson'],
  duplicates: ['dupe_of', 'dupe'],
  keyworddefs: ['id', 'name'],
  keywords: ['bug_id', 'keywordid'],
  bugs_activity: ['id', 'bug_id', 'attach_id', 'who', 'bug_when', 'fieldid', 'added', 'removed'],
  // Real Bugzilla 5: fielddefs holds the custom-field definitions (custom=1) and the activity field
  // names (docs/plans/pv1-013-m3-brief.md "Importer extension", M3 review fix).
  fielddefs: ['id', 'name', 'type', 'description', 'sortkey', 'mandatory', 'obsolete', 'custom'],
  namedqueries: ['id', 'userid', 'name', 'query'],
  bug_group_map: ['bug_id', 'group_id'],
  // Bugzilla 5.2 shape: the bugs.alias column moved into the bugs_aliases table
  // (alias, bug_id). Optional on 5.0-era sources that keep bugs.alias.
  bugs_aliases: ['alias', 'bug_id'],
  // Fork-only fallback definition table (some forks); used only when fielddefs has no `custom` column.
  customfields: ['id', 'name', 'type', 'description', 'sortkey', 'mandatory'],
};

/** Optional source columns: selected only when present, never required by preflight. */
export const OPTIONAL_SOURCE_COLUMNS: Record<string, readonly string[]> = {
  // attachments.ispatch is absent from some 5.0-era databases (and the fork fixture).
  attachments: ['ispatch'],
  // Bugzilla longdescs.extra_data: numeric attachment ids on comment types 5/6;
  // absent on older sources.
  longdescs: ['extra_data'],
};

/** Source tables that may be absent: `customfields` (fork fallback) and `bugs_aliases` (Bugzilla 5.2). */
export const OPTIONAL_SOURCE_TABLES = new Set(['customfields', 'bugs_aliases']);

/**
 * Alternate forms accepted when a SOURCE_COLUMNS entry is missing: the preflight passes when
 * every listed `table.column` is present. Bugzilla 5.2 moved `bugs.alias` into `bugs_aliases`
 * and renamed `fielddefs.mandatory` to `fielddefs.is_mandatory`.
 */
export const COLUMN_ALTERNATES: Record<string, readonly string[]> = {
  'bugs.alias': ['bugs_aliases.alias', 'bugs_aliases.bug_id'],
  'fielddefs.mandatory': ['fielddefs.is_mandatory'],
};

/**
 * Same-table column replacements used by the MySQL reader when building its SELECT list:
 * `null` means the column moved to another table and is read separately (bugs_aliases).
 */
export const SELECT_ALTERNATES: Record<string, Record<string, string | null>> = {
  bugs: { alias: null },
  fielddefs: { mandatory: 'is_mandatory' },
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
};
