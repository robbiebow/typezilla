/**
 * Typed parameter registry for the Bugzilla 5.2 parameter inventory
 * (docs/parity/bugzilla-5.2-params.md — 103 real parameters across 17 panels).
 */
export type ParamType = 't' | 'p' | 'l' | 'b' | 's' | 'm' | 'o' | 'r';

export interface ParamSpec {
  /** Parameter name (Bugzilla 5.2 identifier). */
  name: string;
  /** Admin panel the parameter appears under. */
  panel: string;
  /** Bugzilla parameter type code. */
  type: ParamType;
  /** Literal 5.2 default; boolean defaults normalized to JS booleans. */
  default: string | boolean;
  /** Allowed values for a select (`s`) parameter, taken from its 5.2 `choices`. */
  choices?: readonly string[];
}

/**
 * Allowed `s` (select) values, from each parameter's Bugzilla 5.2 `choices`.
 *
 * Values that 5.2 validates dynamically are deliberately absent: the group-name
 * parameters (chartgroup, insidergroup, timetrackinggroup, querysharegroup,
 * comment_taggers_group, debug_group) name a group, the default* field parameters
 * name a value of an administrable list, and duplicate_or_move_bug_status names a
 * closed status. Those accept any string, as in 5.2's own checkers.
 */
const SELECT_CHOICES: Record<string, readonly string[]> = {
  utf8: ['1', 'utf8', 'utf8mb3', 'utf8mb4'],
  upgrade_notification: [
    'development_snapshot',
    'latest_stable_release',
    'stable_branch_release',
    'disabled',
  ],
  user_info_class: ['CGI', 'Env', 'Env,CGI'],
  rememberlogin: ['on', 'defaulton', 'defaultoff', 'off'],
  password_complexity: [
    'no_constraints',
    'mixed_letters',
    'letters_numbers',
    'letters_numbers_specialchars',
  ],
  mail_delivery_method: ['Sendmail', 'SMTP', 'Test', 'None'],
  quip_list_entry_control: ['open', 'moderated', 'closed'],
  strict_transport_security: ['off', 'this_domain_only', 'include_subdomains'],
};

/**
 * Allowed entries for multi-value ('m'/'o') parameters whose 5.2 checkers
 * validate each entry against a fixed list. `user_verify_class` names the
 * verify classes implemented by `withVerifyClasses` (DB, LDAP, RADIUS).
 */
const MULTI_CHOICES: Record<string, readonly string[]> = {
  user_verify_class: ['DB', 'LDAP', 'RADIUS'],
};

/** The full 5.2 inventory, grouped by panel in sortkey order. */
const PARAMS: readonly ParamSpec[] = [
  { name: 'urlbase', panel: 'Core', type: 't', default: '' },
  { name: 'ssl_redirect', panel: 'Core', type: 'b', default: false },
  { name: 'sslbase', panel: 'Core', type: 't', default: '' },
  { name: 'cookiepath', panel: 'Core', type: 't', default: '/' },
  { name: 'maintainer', panel: 'General', type: 't', default: '' },
  { name: 'utf8', panel: 'General', type: 's', default: 'utf8mb4' },
  { name: 'utf8_collate', panel: 'General', type: 'r', default: 'utf8mb4_unicode_520_ci' },
  { name: 'shutdownhtml', panel: 'General', type: 'l', default: '' },
  { name: 'announcehtml', panel: 'General', type: 'l', default: '' },
  { name: 'upgrade_notification', panel: 'General', type: 's', default: 'latest_stable_release' },
  { name: 'allowbugdeletion', panel: 'Admin', type: 'b', default: false },
  { name: 'allowemailchange', panel: 'Admin', type: 'b', default: true },
  { name: 'allowuserdeletion', panel: 'Admin', type: 'b', default: false },
  { name: 'last_visit_keep_days', panel: 'Admin', type: 't', default: '10' },
  { name: 'auth_env_id', panel: 'Auth', type: 't', default: '' },
  { name: 'auth_env_email', panel: 'Auth', type: 't', default: '' },
  { name: 'auth_env_realname', panel: 'Auth', type: 't', default: '' },
  { name: 'user_info_class', panel: 'Auth', type: 's', default: 'CGI' },
  { name: 'user_verify_class', panel: 'Auth', type: 'o', default: 'DB' },
  { name: 'rememberlogin', panel: 'Auth', type: 's', default: 'on' },
  { name: 'requirelogin', panel: 'Auth', type: 'b', default: false },
  { name: 'webservice_email_filter', panel: 'Auth', type: 'b', default: false },
  {
    name: 'emailregexp',
    panel: 'Auth',
    type: 't',
    default: "^[\\w\\.\\+\\-=']+@[\\w\\.\\-]+\\.[\\w\\-]+$",
  },
  {
    name: 'emailregexpdesc',
    panel: 'Auth',
    type: 'l',
    default: "A legal address must contain exactly one '@', and at least one '.' after the @.",
  },
  { name: 'emailsuffix', panel: 'Auth', type: 't', default: '' },
  { name: 'createemailregexp', panel: 'Auth', type: 't', default: '.*' },
  { name: 'password_complexity', panel: 'Auth', type: 's', default: 'no_constraints' },
  { name: 'password_check_on_login', panel: 'Auth', type: 'b', default: true },
  { name: 'allow_attachment_display', panel: 'Attachment', type: 'b', default: false },
  { name: 'attachment_base', panel: 'Attachment', type: 't', default: '' },
  { name: 'allow_attachment_deletion', panel: 'Attachment', type: 'b', default: false },
  { name: 'maxattachmentsize', panel: 'Attachment', type: 't', default: '1000' },
  { name: 'maxlocalattachment', panel: 'Attachment', type: 't', default: '0' },
  { name: 'duplicate_or_move_bug_status', panel: 'BugChange', type: 's', default: 'RESOLVED' },
  { name: 'letsubmitterchoosepriority', panel: 'BugChange', type: 'b', default: true },
  { name: 'letsubmitterchoosemilestone', panel: 'BugChange', type: 'b', default: true },
  { name: 'musthavemilestoneonaccept', panel: 'BugChange', type: 'b', default: false },
  { name: 'commentonchange_resolution', panel: 'BugChange', type: 'b', default: false },
  { name: 'commentonduplicate', panel: 'BugChange', type: 'b', default: false },
  { name: 'noresolveonopenblockers', panel: 'BugChange', type: 'b', default: false },
  { name: 'useclassification', panel: 'BugFields', type: 'b', default: false },
  { name: 'usetargetmilestone', panel: 'BugFields', type: 'b', default: false },
  { name: 'useqacontact', panel: 'BugFields', type: 'b', default: false },
  { name: 'usestatuswhiteboard', panel: 'BugFields', type: 'b', default: false },
  { name: 'use_see_also', panel: 'BugFields', type: 'b', default: true },
  {
    name: 'defaultpriority',
    panel: 'BugFields',
    type: 's',
    default: '<computed: last legal priority>',
  },
  {
    name: 'defaultseverity',
    panel: 'BugFields',
    type: 's',
    default: '<computed: last legal severity>',
  },
  { name: 'defaultplatform', panel: 'BugFields', type: 's', default: '' },
  { name: 'defaultopsys', panel: 'BugFields', type: 's', default: '' },
  { name: 'collapsed_comment_tags', panel: 'BugFields', type: 't', default: 'obsolete, spam' },
  { name: 'webdotbase', panel: 'DependencyGraph', type: 't', default: '' },
  { name: 'font_file', panel: 'DependencyGraph', type: 't', default: '' },
  { name: 'makeproductgroups', panel: 'GroupSecurity', type: 'b', default: false },
  { name: 'chartgroup', panel: 'GroupSecurity', type: 's', default: 'editbugs' },
  { name: 'insidergroup', panel: 'GroupSecurity', type: 's', default: '' },
  { name: 'timetrackinggroup', panel: 'GroupSecurity', type: 's', default: 'editbugs' },
  { name: 'querysharegroup', panel: 'GroupSecurity', type: 's', default: 'editbugs' },
  { name: 'comment_taggers_group', panel: 'GroupSecurity', type: 's', default: 'editbugs' },
  { name: 'debug_group', panel: 'GroupSecurity', type: 's', default: 'admin' },
  { name: 'usevisibilitygroups', panel: 'GroupSecurity', type: 'b', default: false },
  { name: 'strict_isolation', panel: 'GroupSecurity', type: 'b', default: false },
  { name: 'or_groups', panel: 'GroupSecurity', type: 'b', default: false },
  { name: 'LDAPserver', panel: 'LDAP', type: 't', default: '' },
  { name: 'LDAPstarttls', panel: 'LDAP', type: 'b', default: false },
  { name: 'LDAPbinddn', panel: 'LDAP', type: 't', default: '' },
  { name: 'LDAPBaseDN', panel: 'LDAP', type: 't', default: '' },
  { name: 'LDAPuidattribute', panel: 'LDAP', type: 't', default: 'uid' },
  { name: 'LDAPmailattribute', panel: 'LDAP', type: 't', default: 'mail' },
  { name: 'LDAPfilter', panel: 'LDAP', type: 't', default: '' },
  { name: 'RADIUS_server', panel: 'RADIUS', type: 't', default: '' },
  { name: 'RADIUS_secret', panel: 'RADIUS', type: 't', default: '' },
  { name: 'RADIUS_NAS_IP', panel: 'RADIUS', type: 't', default: '' },
  { name: 'RADIUS_email_suffix', panel: 'RADIUS', type: 't', default: '' },
  { name: 'mail_delivery_method', panel: 'MTA', type: 's', default: 'Sendmail' },
  { name: 'mailfrom', panel: 'MTA', type: 't', default: 'bugzilla-daemon' },
  { name: 'use_mailer_queue', panel: 'MTA', type: 'b', default: false },
  { name: 'smtpserver', panel: 'MTA', type: 't', default: 'localhost' },
  { name: 'smtp_username', panel: 'MTA', type: 't', default: '' },
  { name: 'smtp_password', panel: 'MTA', type: 'p', default: '' },
  { name: 'smtp_ssl', panel: 'MTA', type: 'b', default: false },
  { name: 'smtp_debug', panel: 'MTA', type: 'b', default: false },
  { name: 'whinedays', panel: 'MTA', type: 't', default: '7' },
  // Typezilla extensions (not Bugzilla 5.2 parameters).
  { name: 'mail_queue_retention_days', panel: 'MTA', type: 't', default: '7' },
  { name: 'whine_nag_retention_days', panel: 'MTA', type: 't', default: '7' },
  { name: 'globalwatchers', panel: 'MTA', type: 't', default: '' },
  { name: 'quip_list_entry_control', panel: 'Query', type: 's', default: 'open' },
  {
    name: 'mybugstemplate',
    panel: 'Query',
    type: 't',
    default:
      'buglist.cgi?resolution=---&emailassigned_to1=1&emailreporter1=1&emailtype1=exact&email1=%userid%',
  },
  {
    name: 'defaultquery',
    panel: 'Query',
    type: 't',
    default:
      'resolution=---&emailassigned_to1=1&emailassigned_to2=1&emailreporter2=1&emailcc2=1&emailqa_contact2=1&emaillongdesc3=1&order=Importance&long_desc_type=substring',
  },
  { name: 'search_allow_no_criteria', panel: 'Query', type: 'b', default: true },
  { name: 'default_search_limit', panel: 'Query', type: 't', default: '500' },
  { name: 'max_search_results', panel: 'Query', type: 't', default: '10000' },
  { name: 'shadowdbhost', panel: 'ShadowDB', type: 't', default: '' },
  { name: 'shadowdbport', panel: 'ShadowDB', type: 't', default: '3306' },
  { name: 'shadowdbsock', panel: 'ShadowDB', type: 't', default: '' },
  { name: 'shadowdb', panel: 'ShadowDB', type: 't', default: '' },
  { name: 'memcached_servers', panel: 'Memcached', type: 't', default: '' },
  { name: 'memcached_namespace', panel: 'Memcached', type: 't', default: 'bugzilla:' },
  { name: 'usemenuforusers', panel: 'UserMatch', type: 'b', default: false },
  { name: 'ajax_user_autocompletion', panel: 'UserMatch', type: 'b', default: true },
  { name: 'maxusermatches', panel: 'UserMatch', type: 't', default: '1000' },
  { name: 'confirmuniqueusermatch', panel: 'UserMatch', type: 'b', default: true },
  { name: 'cookiedomain', panel: 'Advanced', type: 't', default: '' },
  { name: 'inbound_proxies', panel: 'Advanced', type: 't', default: '' },
  { name: 'proxy_url', panel: 'Advanced', type: 't', default: '' },
  { name: 'strict_transport_security', panel: 'Advanced', type: 's', default: 'off' },
];

/** Panels in editparams.cgi presentation (sortkey) order. */
export const PARAM_PANELS: readonly string[] = [
  'Core',
  'General',
  'Admin',
  'Auth',
  'Attachment',
  'BugChange',
  'BugFields',
  'DependencyGraph',
  'GroupSecurity',
  'LDAP',
  'RADIUS',
  'MTA',
  'Query',
  'ShadowDB',
  'Memcached',
  'UserMatch',
  'Advanced',
];

/** All parameter names, in registry order. */
export const PARAM_NAMES: readonly string[] = PARAMS.map((p) => p.name);

/** Parameter name → spec. */
export const PARAM_REGISTRY: Readonly<Record<string, ParamSpec>> = Object.freeze(
  Object.fromEntries(PARAMS.map((p) => [p.name, p])),
);

/** True when `name` is one of the 103 registry parameters. */
export function isKnownParam(name: string): boolean {
  return Object.prototype.hasOwnProperty.call(PARAM_REGISTRY, name);
}

export type ValidatedParam = { ok: true; value: string | boolean } | { ok: false; error: string };

/**
 * Validate a parameter value against its declared type, returning the
 * canonical value ('0'/'1' → boolean for 'b'; arrays → comma-joined for
 * 'm'/'o'). Unknown names are always rejected.
 */
export function validateParameterValue(name: string, value: unknown): ValidatedParam {
  const spec = PARAM_REGISTRY[name];
  if (!spec) {
    return { ok: false, error: `Unknown parameter: ${JSON.stringify(name)}` };
  }
  switch (spec.type) {
    case 'b': {
      if (typeof value === 'boolean') return { ok: true, value };
      if (value === '0') return { ok: true, value: false };
      if (value === '1') return { ok: true, value: true };
      return { ok: false, error: `Parameter ${name} expects a boolean ('0'/'1' are coerced)` };
    }
    case 'm':
    case 'o': {
      const entries =
        typeof value === 'string'
          ? value.split(',')
          : Array.isArray(value) && value.every((v) => typeof v === 'string')
            ? value
            : null;
      if (entries === null) {
        return {
          ok: false,
          error: `Parameter ${name} expects a comma-separated string or string array`,
        };
      }
      const allowed = MULTI_CHOICES[name];
      if (allowed && !entries.every((entry) => allowed.includes(entry.trim()))) {
        return {
          ok: false,
          error: `Parameter ${name} expects a comma-separated list of: ${allowed.join(', ')}`,
        };
      }
      return { ok: true, value: typeof value === 'string' ? value : entries.join(',') };
    }
    case 's': {
      if (typeof value !== 'string') {
        return { ok: false, error: `Parameter ${name} expects a string` };
      }
      const choices = SELECT_CHOICES[name];
      if (choices && !choices.includes(value)) {
        return {
          ok: false,
          error: `Parameter ${name} expects one of: ${choices.join(', ')}`,
        };
      }
      return { ok: true, value };
    }
    default: {
      // 't', 'p', 'l', 'r' — strings only.
      if (typeof value === 'string') return { ok: true, value };
      return { ok: false, error: `Parameter ${name} expects a string` };
    }
  }
}
