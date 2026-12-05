/**
 * M2 task 22: parameter registry persistence + admin-only REST/UI surface.
 *
 * Contract (see docs/parity/bugzilla-5.2-params.md, 103 parameters, plus two
 * Typezilla MTA extensions: `mail_queue_retention_days`, `whine_nag_retention_days`):
 *
 * Repository (apps/server/src/repositories/systemParameterRepository.ts):
 *   getSystemParameterValue(name): Promise<string>
 *     — the stored value if one exists, else the registry default
 *       (booleans canonicalized as '1'/'0'); rejects on unknown names.
 *   setSystemParameter(name, value: string | boolean)
 *     — validates via the shared registry; rejects on unknown names and on
 *       type-invalid values; stores the canonical string form.
 *
 * REST (admin group only; standard error envelope { error, code, message }):
 *   GET  /rest/param        → 200 { data: { params: [{ name, value }], total } }
 *                              — every one of the 105 params, stored value or default.
 *   GET  /rest/param/:name  → 200 { data: { name, value } } | 404 unknown.
 *   PUT  /rest/param/:name  body { value } → 200 { data: { name, value } }
 *                              | 400 invalid value | 404 unknown | 403 non-admin.
 *   Unauthenticated → 401 on all.
 *
 * Admin UI:
 *   GET  /admin/params (session cookie) → 200 text/html listing every panel
 *   and every parameter name; 403 for non-admins, 401 unauthenticated.
 *
 * Secret parameters (`type: 'p'`, e.g. smtp_password) are never returned or rendered
 * in plaintext: reads yield MASKED_SECRET, and the admin page shows the mask. Writing
 * the mask back means "unchanged", so a read-modify-write round trip cannot erase the
 * stored secret.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { buildApp } from '../../src/app';
import { prisma } from '../../src/db';
import {
  addToGroup,
  createApiKeyFor,
  createGroupRow,
  createUser,
  loginAs,
} from '../helpers/fixtures';

let app: ReturnType<typeof buildApp>;
beforeEach(() => {
  app = buildApp();
});
afterEach(async () => {
  await app.close();
  // Keep the shared SystemParameter table pristine for other suites.
  await prisma.systemParameter.deleteMany({
    where: { name: { in: ['proxy_url', 'smtp_ssl', 'RADIUS_secret'] } },
  });
});

/** The 103 upstream parameter names plus the 2 Typezilla extensions (full inventory). */
const ALL_NAMES = [
  // Core
  'urlbase',
  'ssl_redirect',
  'sslbase',
  'cookiepath',
  // General
  'maintainer',
  'utf8',
  'utf8_collate',
  'shutdownhtml',
  'announcehtml',
  'upgrade_notification',
  // Admin
  'allowbugdeletion',
  'allowemailchange',
  'allowuserdeletion',
  'last_visit_keep_days',
  // Auth
  'auth_env_id',
  'auth_env_email',
  'auth_env_realname',
  'user_info_class',
  'user_verify_class',
  'rememberlogin',
  'requirelogin',
  'webservice_email_filter',
  'emailregexp',
  'emailregexpdesc',
  'emailsuffix',
  'createemailregexp',
  'password_complexity',
  'password_check_on_login',
  // Attachment
  'allow_attachment_display',
  'attachment_base',
  'allow_attachment_deletion',
  'maxattachmentsize',
  'maxlocalattachment',
  // BugChange
  'duplicate_or_move_bug_status',
  'letsubmitterchoosepriority',
  'letsubmitterchoosemilestone',
  'musthavemilestoneonaccept',
  'commentonchange_resolution',
  'commentonduplicate',
  'noresolveonopenblockers',
  // BugFields
  'useclassification',
  'usetargetmilestone',
  'useqacontact',
  'usestatuswhiteboard',
  'use_see_also',
  'defaultpriority',
  'defaultseverity',
  'defaultplatform',
  'defaultopsys',
  'collapsed_comment_tags',
  // DependencyGraph
  'webdotbase',
  'font_file',
  // GroupSecurity
  'makeproductgroups',
  'chartgroup',
  'insidergroup',
  'timetrackinggroup',
  'querysharegroup',
  'comment_taggers_group',
  'debug_group',
  'usevisibilitygroups',
  'strict_isolation',
  'or_groups',
  // LDAP
  'LDAPserver',
  'LDAPstarttls',
  'LDAPbinddn',
  'LDAPBaseDN',
  'LDAPuidattribute',
  'LDAPmailattribute',
  'LDAPfilter',
  // RADIUS
  'RADIUS_server',
  'RADIUS_secret',
  'RADIUS_NAS_IP',
  'RADIUS_email_suffix',
  // MTA
  'mail_delivery_method',
  'mailfrom',
  'use_mailer_queue',
  'smtpserver',
  'smtp_username',
  'smtp_password',
  'smtp_ssl',
  'smtp_debug',
  'whinedays',
  'globalwatchers',
  // MTA — Typezilla extensions (not Bugzilla 5.2 parameters)
  'mail_queue_retention_days',
  'whine_nag_retention_days',
  // Query
  'quip_list_entry_control',
  'mybugstemplate',
  'defaultquery',
  'search_allow_no_criteria',
  'default_search_limit',
  'max_search_results',
  // ShadowDB
  'shadowdbhost',
  'shadowdbport',
  'shadowdbsock',
  'shadowdb',
  // Memcached
  'memcached_servers',
  'memcached_namespace',
  // UserMatch
  'usemenuforusers',
  'ajax_user_autocompletion',
  'maxusermatches',
  'confirmuniqueusermatch',
  // Advanced
  'cookiedomain',
  'inbound_proxies',
  'proxy_url',
  'strict_transport_security',
] as const;

const PANELS = [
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

async function adminUser() {
  const user = await createUser();
  const group =
    (await prisma.group.findUnique({ where: { name: 'admin' } })) ??
    (await createGroupRow('admin'));
  await addToGroup(user.id, group.id);
  return user;
}

async function adminHeaders() {
  const user = await adminUser();
  const { key } = await createApiKeyFor(user);
  return { authorization: `ApiKey ${key}` };
}

async function plainHeaders() {
  const { key } = await createApiKeyFor(await createUser());
  return { authorization: `ApiKey ${key}` };
}

const repo = () => import('../../src/repositories/systemParameterRepository');

describe('systemParameterRepository — registry-backed persistence', () => {
  it('roundtrips a string value through set and get', async () => {
    const { getSystemParameterValue, setSystemParameter } = await repo();
    await setSystemParameter('proxy_url', 'http://proxy.internal:3128');
    expect(await getSystemParameterValue('proxy_url')).toBe('http://proxy.internal:3128');
  });

  it("stores booleans canonically as '1'/'0'", async () => {
    const { getSystemParameterValue, setSystemParameter } = await repo();
    await setSystemParameter('smtp_ssl', true);
    expect(await getSystemParameterValue('smtp_ssl')).toBe('1');
    await setSystemParameter('smtp_ssl', false);
    expect(await getSystemParameterValue('smtp_ssl')).toBe('0');
  });

  it("coerces '0'/'1' strings passed to a boolean param", async () => {
    const { getSystemParameterValue, setSystemParameter } = await repo();
    await setSystemParameter('smtp_ssl', '1');
    expect(await getSystemParameterValue('smtp_ssl')).toBe('1');
  });

  it('returns the registry default when the parameter is unset', async () => {
    const { getSystemParameterValue } = await repo();
    expect(await getSystemParameterValue('mailfrom')).toBe('bugzilla-daemon');
    expect(await getSystemParameterValue('smtp_ssl')).toBe('0');
    expect(await getSystemParameterValue('memcached_namespace')).toBe('bugzilla:');
  });

  it('rejects unknown parameter names on set', async () => {
    const { setSystemParameter } = await repo();
    await expect(setSystemParameter('no_such_parameter', 'x')).rejects.toThrow();
  });

  it('rejects unknown parameter names on typed get', async () => {
    const { getSystemParameterValue } = await repo();
    await expect(getSystemParameterValue('no_such_parameter')).rejects.toThrow();
  });

  it('rejects type-invalid values on set', async () => {
    const { setSystemParameter } = await repo();
    // boolean param given a non-boolean, non-'0'/'1' value
    await expect(setSystemParameter('smtp_ssl', 'yes' as never)).rejects.toThrow();
  });
});

describe('systemParameterRepository — read cache', () => {
  it('serves repeated reads from the cache instead of re-querying', async () => {
    const { getSystemParameterValues, setSystemParameter, invalidateParameterCache } = await repo();
    await setSystemParameter('mailfrom', 'cached-daemon');
    invalidateParameterCache();

    const findMany = vi.spyOn(prisma.systemParameter, 'findMany');
    try {
      const first = await getSystemParameterValues(['mailfrom']);
      const callsAfterFirst = findMany.mock.calls.length;
      const second = await getSystemParameterValues(['mailfrom']);

      expect(first).toEqual({ mailfrom: 'cached-daemon' });
      expect(second).toEqual({ mailfrom: 'cached-daemon' });
      expect(findMany.mock.calls.length).toBe(callsAfterFirst);
    } finally {
      findMany.mockRestore();
    }
  });

  it('a write is visible immediately in this process (cache invalidated)', async () => {
    const { getSystemParameterValues, setSystemParameter } = await repo();
    await setSystemParameter('mailfrom', 'first-daemon');
    expect((await getSystemParameterValues(['mailfrom'])).mailfrom).toBe('first-daemon');

    await setSystemParameter('mailfrom', 'second-daemon');
    // Without invalidation this would still report the cached 'first-daemon'.
    expect((await getSystemParameterValues(['mailfrom'])).mailfrom).toBe('second-daemon');
  });

  it('still rejects unknown parameter names before consulting the cache', async () => {
    const { getSystemParameterValues } = await repo();
    await expect(getSystemParameterValues(['not_a_param' as never])).rejects.toThrow(
      /unknown parameter/,
    );
  });
});

describe('GET /rest/param', () => {
  it('returns all 105 parameters with stored values or defaults (admin only)', async () => {
    const headers = await adminHeaders();
    const res = await app.inject({ method: 'GET', url: '/rest/param', headers });

    expect(res.statusCode).toBe(200);
    const body = res.json().data;
    expect(body.total).toBe(105);
    const names = body.params.map((p: { name: string }) => p.name).sort();
    expect(names).toEqual([...ALL_NAMES].sort());
    const byName = new Map(
      body.params.map((p: { name: string; value: string }) => [p.name, p.value]),
    );
    expect(byName.get('mailfrom')).toBe('bugzilla-daemon');
    expect(byName.get('smtp_ssl')).toBe('0');
  });

  it('reflects a stored value in the listing', async () => {
    const { setSystemParameter } = await repo();
    await setSystemParameter('proxy_url', 'http://proxy.internal:3128');
    const res = await app.inject({
      method: 'GET',
      url: '/rest/param',
      headers: await adminHeaders(),
    });

    expect(res.statusCode).toBe(200);
    expect(res.json().data.params.find((p: { name: string }) => p.name === 'proxy_url').value).toBe(
      'http://proxy.internal:3128',
    );
  });

  it('rejects non-admins with 403', async () => {
    const res = await app.inject({
      method: 'GET',
      url: '/rest/param',
      headers: await plainHeaders(),
    });
    expect(res.statusCode).toBe(403);
    expect(res.json()).toEqual({ error: true, code: 403, message: expect.any(String) });
  });

  it('rejects unauthenticated requests with 401', async () => {
    const res = await app.inject({ method: 'GET', url: '/rest/param' });
    expect(res.statusCode).toBe(401);
  });

  it('masks secret (type p) parameters in the listing', async () => {
    const { setSystemParameter } = await repo();
    await setSystemParameter('smtp_password', 'sup3r-s3cret');
    const res = await app.inject({
      method: 'GET',
      url: '/rest/param',
      headers: await adminHeaders(),
    });

    expect(res.statusCode).toBe(200);
    expect(JSON.stringify(res.json())).not.toContain('sup3r-s3cret');
    expect(
      res.json().data.params.find((p: { name: string }) => p.name === 'smtp_password').value,
    ).toBe('********');
  });
});

describe('GET /rest/param/:name', () => {
  it('returns { data: { name, value } } for a known parameter', async () => {
    const res = await app.inject({
      method: 'GET',
      url: '/rest/param/mailfrom',
      headers: await adminHeaders(),
    });
    expect(res.statusCode).toBe(200);
    expect(res.json()).toEqual({ data: { name: 'mailfrom', value: 'bugzilla-daemon' } });
  });

  it('returns 404 for an unknown parameter', async () => {
    const res = await app.inject({
      method: 'GET',
      url: '/rest/param/nope',
      headers: await adminHeaders(),
    });
    expect(res.statusCode).toBe(404);
    expect(res.json()).toEqual({ error: true, code: 404, message: expect.any(String) });
  });

  it('rejects non-admins with 403', async () => {
    const res = await app.inject({
      method: 'GET',
      url: '/rest/param/mailfrom',
      headers: await plainHeaders(),
    });
    expect(res.statusCode).toBe(403);
  });

  it('rejects unauthenticated requests with 401', async () => {
    const res = await app.inject({ method: 'GET', url: '/rest/param/mailfrom' });
    expect(res.statusCode).toBe(401);
  });

  it('masks a secret parameter read', async () => {
    const { setSystemParameter } = await repo();
    await setSystemParameter('smtp_password', 'sup3r-s3cret');
    const res = await app.inject({
      method: 'GET',
      url: '/rest/param/smtp_password',
      headers: await adminHeaders(),
    });

    expect(res.statusCode).toBe(200);
    expect(res.json()).toEqual({ data: { name: 'smtp_password', value: '********' } });
  });

  it('never masks a non-secret parameter', async () => {
    const res = await app.inject({
      method: 'GET',
      url: '/rest/param/smtp_username',
      headers: await adminHeaders(),
    });
    expect(res.json().data.value).toBe('');
  });
});

describe('PUT /rest/param/:name', () => {
  it('treats writing the secret mask back as unchanged', async () => {
    const { setSystemParameter, getSystemParameter } = await repo();
    await setSystemParameter('smtp_password', 'sup3r-s3cret');

    const res = await app.inject({
      method: 'PUT',
      url: '/rest/param/smtp_password',
      headers: await adminHeaders(),
      payload: { value: '********' },
    });

    expect(res.statusCode).toBe(200);
    expect(res.json()).toEqual({ data: { name: 'smtp_password', value: '********' } });
    expect(await getSystemParameter('smtp_password')).toBe('sup3r-s3cret');
  });

  it('stores a real secret and stops echoing it in plaintext', async () => {
    const { getSystemParameter } = await repo();
    const res = await app.inject({
      method: 'PUT',
      url: '/rest/param/smtp_password',
      headers: await adminHeaders(),
      payload: { value: 'n3w-s3cret' },
    });

    expect(res.statusCode).toBe(200);
    expect(res.json().data.value).toBe('********');
    expect(await getSystemParameter('smtp_password')).toBe('n3w-s3cret');
  });

  it('stores the value and echoes it back', async () => {
    const res = await app.inject({
      method: 'PUT',
      url: '/rest/param/proxy_url',
      headers: await adminHeaders(),
      payload: { value: 'http://proxy.internal:3128' },
    });

    expect(res.statusCode).toBe(200);
    expect(res.json()).toEqual({
      data: { name: 'proxy_url', value: 'http://proxy.internal:3128' },
    });
    const { getSystemParameterValue } = await repo();
    expect(await getSystemParameterValue('proxy_url')).toBe('http://proxy.internal:3128');
  });

  it("canonicalizes boolean values to '1'/'0'", async () => {
    const res = await app.inject({
      method: 'PUT',
      url: '/rest/param/smtp_ssl',
      headers: await adminHeaders(),
      payload: { value: true },
    });

    expect(res.statusCode).toBe(200);
    expect(res.json()).toEqual({ data: { name: 'smtp_ssl', value: '1' } });
  });

  it('returns 400 for a type-invalid value', async () => {
    const res = await app.inject({
      method: 'PUT',
      url: '/rest/param/smtp_ssl',
      headers: await adminHeaders(),
      payload: { value: 'yes' },
    });

    expect(res.statusCode).toBe(400);
    expect(res.json()).toEqual({ error: true, code: 400, message: expect.any(String) });
  });

  it('returns 404 for an unknown parameter', async () => {
    const res = await app.inject({
      method: 'PUT',
      url: '/rest/param/nope',
      headers: await adminHeaders(),
      payload: { value: 'x' },
    });

    expect(res.statusCode).toBe(404);
    expect(res.json()).toEqual({ error: true, code: 404, message: expect.any(String) });
  });

  it('rejects non-admins with 403', async () => {
    const res = await app.inject({
      method: 'PUT',
      url: '/rest/param/proxy_url',
      headers: await plainHeaders(),
      payload: { value: 'http://x' },
    });
    expect(res.statusCode).toBe(403);
  });

  it('rejects unauthenticated requests with 401', async () => {
    const res = await app.inject({
      method: 'PUT',
      url: '/rest/param/proxy_url',
      payload: { value: 'http://x' },
    });
    expect(res.statusCode).toBe(401);
  });
});

describe('GET /admin/params (admin UI)', () => {
  it('renders HTML listing every panel and every parameter name', async () => {
    const admin = await adminUser();
    const cookie = await loginAs(app, admin);

    const res = await app.inject({ method: 'GET', url: '/admin/params', headers: { cookie } });

    expect(res.statusCode).toBe(200);
    expect(res.headers['content-type']).toContain('text/html');
    for (const panel of PANELS) expect(res.body).toContain(panel);
    for (const name of ALL_NAMES) expect(res.body).toContain(name);
  });

  it('rejects non-admins with 403', async () => {
    const cookie = await loginAs(app, await createUser());
    const res = await app.inject({ method: 'GET', url: '/admin/params', headers: { cookie } });
    expect(res.statusCode).toBe(403);
  });

  it('rejects unauthenticated requests with 401', async () => {
    const res = await app.inject({ method: 'GET', url: '/admin/params' });
    expect(res.statusCode).toBe(401);
  });

  it('renders secrets masked, never in plaintext', async () => {
    const { setSystemParameter } = await repo();
    await setSystemParameter('smtp_password', 'sup3r-s3cret');
    const admin = await adminUser();
    const cookie = await loginAs(app, admin);

    const res = await app.inject({ method: 'GET', url: '/admin/params', headers: { cookie } });

    expect(res.statusCode).toBe(200);
    expect(res.body).not.toContain('sup3r-s3cret');
    expect(res.body).toContain('<code>smtp_password</code>: <code>********</code>');
  });
});
