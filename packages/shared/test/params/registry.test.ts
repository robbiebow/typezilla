/**
 * M2 task 22: typed parameter registry for the Bugzilla 5.2 parameter
 * inventory (docs/parity/bugzilla-5.2-params.md — 103 real parameters
 * across 17 panels, NOT samples) plus 2 Typezilla extension parameters.
 *
 * Contract (packages/shared/src/params/registry.ts, exported as
 * `@typezilla/shared/params`):
 *   type ParamType = 't' | 'p' | 'l' | 'b' | 's' | 'm' | 'o' | 'r'
 *   interface ParamSpec { name: string; panel: string; type: ParamType;
 *                        default: string | boolean }
 *   PARAM_PANELS: readonly string[]     — panels in sortkey (presentation) order
 *   PARAM_NAMES: readonly string[]       — all 105 names, registry order
 *   PARAM_REGISTRY: Readonly<Record<string, ParamSpec>>
 *   isKnownParam(name: string): boolean
 *   validateParameterValue(name: string, value: unknown):
 *     | { ok: true; value: string | boolean }   — canonical value
 *     | { ok: false; error: string }            — unknown name or wrong type
 *
 * Validation semantics per type (canonical value in parentheses):
 *   'b'  — accepts boolean, or the strings '0'/'1' (coerced); canonical boolean.
 *   't','p','l','r' — accepts strings only; canonical is the string itself.
 *   's'  — accepts strings only.
 *   'm','o' — accepts a string (comma-separated list) or string[]
 *             (canonical: comma-joined string).
 *   Unknown parameter names are always rejected: { ok: false, error }.
 *
 * Defaults are the literal 5.2 `default` values; boolean defaults are
 * normalized to JS booleans (Bugzilla '0'/'1' and bare 0/1 alike).
 * `defaultpriority`/`defaultseverity` are computed from legal field values at
 * runtime in Bugzilla; the registry must carry a non-empty string default.
 */
import { describe, expect, it } from 'vitest';

const load = () => import(/* @vite-ignore */ '../../src/params/registry');

/** The 103 upstream Bugzilla names from docs/parity/bugzilla-5.2-params.md plus 2 Typezilla extensions. */
const EXPECTED: ReadonlyArray<{ name: string; panel: string; type: string; default: string | boolean }> = [
  // Core (sortkey 100)
  { name: 'urlbase', panel: 'Core', type: 't', default: '' },
  { name: 'ssl_redirect', panel: 'Core', type: 'b', default: false },
  { name: 'sslbase', panel: 'Core', type: 't', default: '' },
  { name: 'cookiepath', panel: 'Core', type: 't', default: '/' },
  // General (sortkey 150)
  { name: 'maintainer', panel: 'General', type: 't', default: '' },
  { name: 'utf8', panel: 'General', type: 's', default: 'utf8mb4' },
  { name: 'utf8_collate', panel: 'General', type: 'r', default: 'utf8mb4_unicode_520_ci' },
  { name: 'shutdownhtml', panel: 'General', type: 'l', default: '' },
  { name: 'announcehtml', panel: 'General', type: 'l', default: '' },
  { name: 'upgrade_notification', panel: 'General', type: 's', default: 'latest_stable_release' },
  // Admin (sortkey 200)
  { name: 'allowbugdeletion', panel: 'Admin', type: 'b', default: false },
  { name: 'allowemailchange', panel: 'Admin', type: 'b', default: true },
  { name: 'allowuserdeletion', panel: 'Admin', type: 'b', default: false },
  { name: 'last_visit_keep_days', panel: 'Admin', type: 't', default: '10' },
  // Auth (sortkey 300)
  { name: 'auth_env_id', panel: 'Auth', type: 't', default: '' },
  { name: 'auth_env_email', panel: 'Auth', type: 't', default: '' },
  { name: 'auth_env_realname', panel: 'Auth', type: 't', default: '' },
  { name: 'user_info_class', panel: 'Auth', type: 's', default: 'CGI' },
  { name: 'user_verify_class', panel: 'Auth', type: 'o', default: 'DB' },
  { name: 'rememberlogin', panel: 'Auth', type: 's', default: 'on' },
  { name: 'requirelogin', panel: 'Auth', type: 'b', default: false },
  { name: 'webservice_email_filter', panel: 'Auth', type: 'b', default: false },
  { name: 'emailregexp', panel: 'Auth', type: 't', default: "^[\\w\\.\\+\\-=']+@[\\w\\.\\-]+\\.[\\w\\-]+$" },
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
  // Attachment (sortkey 400)
  { name: 'allow_attachment_display', panel: 'Attachment', type: 'b', default: false },
  { name: 'attachment_base', panel: 'Attachment', type: 't', default: '' },
  { name: 'allow_attachment_deletion', panel: 'Attachment', type: 'b', default: false },
  { name: 'maxattachmentsize', panel: 'Attachment', type: 't', default: '1000' },
  { name: 'maxlocalattachment', panel: 'Attachment', type: 't', default: '0' },
  // BugChange (sortkey 500)
  { name: 'duplicate_or_move_bug_status', panel: 'BugChange', type: 's', default: 'RESOLVED' },
  { name: 'letsubmitterchoosepriority', panel: 'BugChange', type: 'b', default: true },
  { name: 'letsubmitterchoosemilestone', panel: 'BugChange', type: 'b', default: true },
  { name: 'musthavemilestoneonaccept', panel: 'BugChange', type: 'b', default: false },
  { name: 'commentonchange_resolution', panel: 'BugChange', type: 'b', default: false },
  { name: 'commentonduplicate', panel: 'BugChange', type: 'b', default: false },
  { name: 'noresolveonopenblockers', panel: 'BugChange', type: 'b', default: false },
  // BugFields (sortkey 600)
  { name: 'useclassification', panel: 'BugFields', type: 'b', default: false },
  { name: 'usetargetmilestone', panel: 'BugFields', type: 'b', default: false },
  { name: 'useqacontact', panel: 'BugFields', type: 'b', default: false },
  { name: 'usestatuswhiteboard', panel: 'BugFields', type: 'b', default: false },
  { name: 'use_see_also', panel: 'BugFields', type: 'b', default: true },
  { name: 'defaultpriority', panel: 'BugFields', type: 's', default: '<computed: last legal priority>' },
  { name: 'defaultseverity', panel: 'BugFields', type: 's', default: '<computed: last legal severity>' },
  { name: 'defaultplatform', panel: 'BugFields', type: 's', default: '' },
  { name: 'defaultopsys', panel: 'BugFields', type: 's', default: '' },
  { name: 'collapsed_comment_tags', panel: 'BugFields', type: 't', default: 'obsolete, spam' },
  // DependencyGraph (sortkey 800)
  { name: 'webdotbase', panel: 'DependencyGraph', type: 't', default: '' },
  { name: 'font_file', panel: 'DependencyGraph', type: 't', default: '' },
  // GroupSecurity (sortkey 900)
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
  // LDAP (sortkey 1000)
  { name: 'LDAPserver', panel: 'LDAP', type: 't', default: '' },
  { name: 'LDAPstarttls', panel: 'LDAP', type: 'b', default: false },
  { name: 'LDAPbinddn', panel: 'LDAP', type: 't', default: '' },
  { name: 'LDAPBaseDN', panel: 'LDAP', type: 't', default: '' },
  { name: 'LDAPuidattribute', panel: 'LDAP', type: 't', default: 'uid' },
  { name: 'LDAPmailattribute', panel: 'LDAP', type: 't', default: 'mail' },
  { name: 'LDAPfilter', panel: 'LDAP', type: 't', default: '' },
  // RADIUS (sortkey 1100)
  { name: 'RADIUS_server', panel: 'RADIUS', type: 't', default: '' },
  { name: 'RADIUS_secret', panel: 'RADIUS', type: 't', default: '' },
  { name: 'RADIUS_NAS_IP', panel: 'RADIUS', type: 't', default: '' },
  { name: 'RADIUS_email_suffix', panel: 'RADIUS', type: 't', default: '' },
  // MTA (sortkey 1200)
  { name: 'mail_delivery_method', panel: 'MTA', type: 's', default: 'Sendmail' },
  { name: 'mailfrom', panel: 'MTA', type: 't', default: 'bugzilla-daemon' },
  { name: 'use_mailer_queue', panel: 'MTA', type: 'b', default: false },
  { name: 'smtpserver', panel: 'MTA', type: 't', default: 'localhost' },
  { name: 'smtp_username', panel: 'MTA', type: 't', default: '' },
  { name: 'smtp_password', panel: 'MTA', type: 'p', default: '' },
  { name: 'smtp_ssl', panel: 'MTA', type: 'b', default: false },
  { name: 'smtp_debug', panel: 'MTA', type: 'b', default: false },
  { name: 'whinedays', panel: 'MTA', type: 't', default: '7' },
  // Typezilla extensions
  { name: 'mail_queue_retention_days', panel: 'MTA', type: 't', default: '7' },
  { name: 'whine_nag_retention_days', panel: 'MTA', type: 't', default: '7' },
  { name: 'globalwatchers', panel: 'MTA', type: 't', default: '' },
  // Query (sortkey 1400)
  { name: 'quip_list_entry_control', panel: 'Query', type: 's', default: 'open' },
  {
    name: 'mybugstemplate',
    panel: 'Query',
    type: 't',
    default: 'buglist.cgi?resolution=---&emailassigned_to1=1&emailreporter1=1&emailtype1=exact&email1=%userid%',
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
  // ShadowDB (sortkey 1500)
  { name: 'shadowdbhost', panel: 'ShadowDB', type: 't', default: '' },
  { name: 'shadowdbport', panel: 'ShadowDB', type: 't', default: '3306' },
  { name: 'shadowdbsock', panel: 'ShadowDB', type: 't', default: '' },
  { name: 'shadowdb', panel: 'ShadowDB', type: 't', default: '' },
  // Memcached (sortkey 1550)
  { name: 'memcached_servers', panel: 'Memcached', type: 't', default: '' },
  { name: 'memcached_namespace', panel: 'Memcached', type: 't', default: 'bugzilla:' },
  // UserMatch (sortkey 1600)
  { name: 'usemenuforusers', panel: 'UserMatch', type: 'b', default: false },
  { name: 'ajax_user_autocompletion', panel: 'UserMatch', type: 'b', default: true },
  { name: 'maxusermatches', panel: 'UserMatch', type: 't', default: '1000' },
  { name: 'confirmuniqueusermatch', panel: 'UserMatch', type: 'b', default: true },
  // Advanced (sortkey 1700)
  { name: 'cookiedomain', panel: 'Advanced', type: 't', default: '' },
  { name: 'inbound_proxies', panel: 'Advanced', type: 't', default: '' },
  { name: 'proxy_url', panel: 'Advanced', type: 't', default: '' },
  { name: 'strict_transport_security', panel: 'Advanced', type: 's', default: 'off' },
];

/** Panels in editparams.cgi presentation (sortkey) order. */
const EXPECTED_PANELS = [
  'Core', // 100
  'General', // 150
  'Admin', // 200
  'Auth', // 300
  'Attachment', // 400
  'BugChange', // 500
  'BugFields', // 600
  'DependencyGraph', // 800
  'GroupSecurity', // 900
  'LDAP', // 1000
  'RADIUS', // 1100
  'MTA', // 1200
  'Query', // 1400
  'ShadowDB', // 1500
  'Memcached', // 1550
  'UserMatch', // 1600
  'Advanced', // 1700
] as const;

describe('parameter registry — full 5.2 inventory and Typezilla extensions', () => {
  it('contains exactly 103 upstream Bugzilla parameters and 2 Typezilla extensions', async () => {
    const { PARAM_REGISTRY } = await load();
    expect(Object.keys(PARAM_REGISTRY)).toHaveLength(105);
    expect(Object.keys(PARAM_REGISTRY).sort()).toEqual(EXPECTED.map((e) => e.name).sort());
  });

  it('exposes PARAM_NAMES covering every inventory name', async () => {
    const { PARAM_NAMES } = await load();
    expect([...PARAM_NAMES].sort()).toEqual(EXPECTED.map((e) => e.name).sort());
  });

  it.each(EXPECTED)('carries panel, type and default for %s', async (expected) => {
    const { PARAM_REGISTRY } = await load();
    const spec = PARAM_REGISTRY[expected.name];
    expect(spec).toBeDefined();
    expect(spec!.panel).toBe(expected.panel);
    expect(spec!.type).toBe(expected.type);
    if (typeof expected.default === 'boolean') {
      expect(spec!.default).toBe(expected.default);
    } else if (!expected.default.startsWith('<computed')) {
      expect(spec!.default).toBe(expected.default);
    } else {
      // Computed defaults: must still be a non-empty string in the registry.
      expect(typeof spec!.default).toBe('string');
      expect(spec!.default).not.toBe('');
    }
  });

  it('lists the 17 panels in sortkey (presentation) order', async () => {
    const { PARAM_PANELS } = await load();
    expect([...PARAM_PANELS]).toEqual([...EXPECTED_PANELS]);
  });

  it('isKnownParam accepts a registry name and rejects anything else', async () => {
    const { isKnownParam } = await load();
    expect(isKnownParam('urlbase')).toBe(true);
    expect(isKnownParam('strict_transport_security')).toBe(true);
    expect(isKnownParam('no_such_parameter')).toBe(false);
    expect(isKnownParam('')).toBe(false);
  });
});

describe('validateParameterValue — validation per type', () => {
  it('accepts booleans for b params and returns the boolean unchanged', async () => {
    const { validateParameterValue } = await load();
    expect(validateParameterValue('ssl_redirect', true)).toEqual({ ok: true, value: true });
    expect(validateParameterValue('ssl_redirect', false)).toEqual({ ok: true, value: false });
  });

  it("coerces the strings '0'/'1' to booleans for b params", async () => {
    const { validateParameterValue } = await load();
    expect(validateParameterValue('requirelogin', '0')).toEqual({ ok: true, value: false });
    expect(validateParameterValue('requirelogin', '1')).toEqual({ ok: true, value: true });
  });

  it("rejects non-'0'/'1' strings for b params", async () => {
    const { validateParameterValue } = await load();
    expect(validateParameterValue('ssl_redirect', 'yes')).toMatchObject({ ok: false });
    expect(validateParameterValue('ssl_redirect', 2)).toMatchObject({ ok: false });
    expect(validateParameterValue('ssl_redirect', null)).toMatchObject({ ok: false });
  });

  it('accepts strings for t, p, l and r params and echoes the string', async () => {
    const { validateParameterValue } = await load();
    expect(validateParameterValue('urlbase', 'https://bz.example.com/')).toEqual({
      ok: true,
      value: 'https://bz.example.com/',
    });
    expect(validateParameterValue('smtp_password', 'hunter2')).toEqual({ ok: true, value: 'hunter2' });
    expect(validateParameterValue('shutdownhtml', '<p>down</p>')).toEqual({ ok: true, value: '<p>down</p>' });
  });

  it('accepts only the Bugzilla 5.2 choices for select (s) params', async () => {
    const { validateParameterValue } = await load();
    for (const value of [
      'development_snapshot',
      'latest_stable_release',
      'stable_branch_release',
      'disabled',
    ]) {
      expect(validateParameterValue('upgrade_notification', value)).toEqual({ ok: true, value });
    }
    expect(validateParameterValue('password_complexity', 'letters_numbers_specialchars')).toEqual({
      ok: true,
      value: 'letters_numbers_specialchars',
    });
    expect(validateParameterValue('rememberlogin', 'defaultoff')).toEqual({ ok: true, value: 'defaultoff' });
    expect(validateParameterValue('mail_delivery_method', 'SMTP')).toEqual({ ok: true, value: 'SMTP' });
    expect(validateParameterValue('quip_list_entry_control', 'moderated')).toEqual({
      ok: true,
      value: 'moderated',
    });
    expect(validateParameterValue('strict_transport_security', 'include_subdomains')).toEqual({
      ok: true,
      value: 'include_subdomains',
    });
    expect(validateParameterValue('user_info_class', 'Env,CGI')).toEqual({ ok: true, value: 'Env,CGI' });
    expect(validateParameterValue('utf8', 'utf8mb3')).toEqual({ ok: true, value: 'utf8mb3' });
  });

  it('rejects a value outside the choices for select (s) params', async () => {
    const { validateParameterValue } = await load();
    // Previously accepted (the registry only checked the JS type), and a wrong
    // password_complexity silently falls back to the legacy policy.
    expect(validateParameterValue('upgrade_notification', 'development_tree')).toMatchObject({ ok: false });
    expect(validateParameterValue('password_complexity', 'not_a_real_rule')).toMatchObject({ ok: false });
    expect(validateParameterValue('rememberlogin', 'yes')).toMatchObject({ ok: false });
    expect(validateParameterValue('mail_delivery_method', 'smtp')).toMatchObject({ ok: false });
    expect(validateParameterValue('quip_list_entry_control', 'open,closed')).toMatchObject({ ok: false });
  });

  it('rejects non-string values for text params', async () => {
    const { validateParameterValue } = await load();
    expect(validateParameterValue('urlbase', 42)).toMatchObject({ ok: false });
    expect(validateParameterValue('urlbase', { url: 'x' })).toMatchObject({ ok: false });
    expect(validateParameterValue('smtp_password', null)).toMatchObject({ ok: false });
  });

  it("accepts a comma-separated string for orderable ('o') params", async () => {
    const { validateParameterValue } = await load();
    expect(validateParameterValue('user_verify_class', 'DB')).toEqual({ ok: true, value: 'DB' });
    expect(validateParameterValue('user_verify_class', 'LDAP,DB')).toEqual({ ok: true, value: 'LDAP,DB' });
  });

  it("accepts string arrays for orderable ('o') params, canonically comma-joined", async () => {
    const { validateParameterValue } = await load();
    expect(validateParameterValue('user_verify_class', ['LDAP', 'DB'])).toEqual({ ok: true, value: 'LDAP,DB' });
  });

  it('rejects unknown parameter names regardless of value', async () => {
    const { validateParameterValue } = await load();
    expect(validateParameterValue('nope', 'x')).toMatchObject({ ok: false });
    expect(validateParameterValue('', 'x')).toMatchObject({ ok: false });
    expect(validateParameterValue('urlbase_typo', 'x')).toMatchObject({ ok: false });
  });
});
