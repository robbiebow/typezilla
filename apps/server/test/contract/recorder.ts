/**
 * Records Bugzilla 5.2 reference request/response pairs as contract fixtures.
 *
 * Run the pinned reference first (see test/contract/README.md):
 *   docker compose -f docker-compose.bz52.yml up -d --build
 * then record:
 *   corepack pnpm tsx apps/server/test/contract/recorder.ts --base-url http://localhost:8090
 *
 * The recorder assumes a FRESH reference database (recreate with
 * `docker compose -f docker-compose.bz52.yml down -v` first) so auto-increment
 * ids line up with the deterministic ids the replay seeds produce. It performs
 * the same seed steps as the replay's seed registry (user, taxonomy, bugs),
 * records each case's response, normalizes volatile values (harness.ts) and
 * writes one JSON fixture per scenario into test/contract/fixtures/rest/ with
 * `provenance: "recorded"`.
 *
 * Recording is the only step that needs Docker or the network; replay does not.
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { normalizeVolatile, type ContractCase, type ContractFixture } from './harness';

const FIXTURES_DIR = resolve(dirname(fileURLToPath(import.meta.url)), 'fixtures/rest');

const args = process.argv.slice(2);
const baseUrl = (() => {
  const i = args.indexOf('--base-url');
  return i >= 0 ? args[i + 1] : 'http://localhost:8090';
})();

const ADMIN = { login: 'admin@bugzilla.test', password: 'password01!' };
const USER_EMAIL = 'contract@x.io';
const USER_PASSWORD = 'password123';

async function call(
  method: string,
  path: string,
  opts: { token?: string; query?: Record<string, string>; body?: unknown } = {},
): Promise<{ status: number; body: unknown }> {
  const url = new URL(path, baseUrl);
  for (const [k, v] of Object.entries(opts.query ?? {})) url.searchParams.set(k, v);
  if (opts.token) url.searchParams.set('token', opts.token);
  const res = await fetch(url, {
    method,
    headers: {
      ...(opts.body !== undefined ? { 'content-type': 'application/json' } : {}),
    },
    body: opts.body !== undefined ? JSON.stringify(opts.body) : undefined,
  });
  const text = await res.text();
  let body: unknown = text;
  try {
    body = JSON.parse(text);
  } catch {
    /* non-JSON body (raw bytes); recorded as text */
  }
  return { status: res.status, body };
}

function fixture(name: string, cases: ContractCase[]): ContractFixture {
  return { name: `rest/${name}`, seed: 'none', provenance: 'recorded', cases };
}

async function main() {
  console.log(`Recording contract fixtures from ${baseUrl} ...`);

  // ── seed: contract user + taxonomy + bugs (mirrors the replay seed registry) ──
  const login = await call('GET', '/rest/login', { query: ADMIN });
  if (login.status !== 200)
    throw new Error(`admin login failed: ${login.status} ${JSON.stringify(login.body)}`);
  const adminToken = (login.body as { token: string }).token;

  const user = await call('POST', '/rest/user', {
    token: adminToken,
    body: { email: USER_EMAIL, password: USER_PASSWORD, full_name: 'Contract User' },
  });
  if (user.status !== 201)
    throw new Error(`user create failed: ${user.status} ${JSON.stringify(user.body)}`);

  const userLogin = await call('GET', '/rest/login', {
    query: { login: USER_EMAIL, password: USER_PASSWORD },
  });
  if (userLogin.status !== 200) throw new Error(`user login failed: ${userLogin.status}`);
  const userToken = (userLogin.body as { token: string }).token;

  const product = await call('POST', '/rest/product', {
    token: adminToken,
    body: {
      name: 'Pcontract',
      description: 'contract fixture product',
      version: 'vcontract',
      has_unconfirmed: true,
    },
  });
  if (product.status !== 201)
    throw new Error(`product create failed: ${product.status} ${JSON.stringify(product.body)}`);

  const component = await call('POST', '/rest/component', {
    token: adminToken,
    body: {
      name: 'General',
      product: 'Pcontract',
      description: 'General component',
      default_assignee: USER_EMAIL,
    },
  });
  if (component.status !== 201)
    throw new Error(
      `component create failed: ${component.status} ${JSON.stringify(component.body)}`,
    );

  const bug1 = await call('POST', '/rest/bug', {
    token: userToken,
    body: {
      product: 'Pcontract',
      component: 'General',
      version: 'vcontract',
      summary: 'first contract bug',
      description: 'first contract bug',
      op_sys: 'All',
      platform: 'All',
      priority: 'Normal',
    },
  });
  if (![200, 201].includes(bug1.status))
    throw new Error(`bug create failed: ${bug1.status} ${JSON.stringify(bug1.body)}`);
  const bugId = (bug1.body as { id: number }).id;
  await call('POST', '/rest/bug', {
    token: userToken,
    body: {
      product: 'Pcontract',
      component: 'General',
      version: 'vcontract',
      summary: 'second contract bug',
      description: 'second contract bug',
      op_sys: 'All',
      platform: 'All',
      priority: 'Normal',
    },
  });

  // ── record cases ──
  const record = async (
    name: string,
    method: string,
    path: string,
    opts: Parameters<typeof call>[2],
    mode: 'exact' | 'subset',
  ) => {
    const res = await call(method, path, opts);
    return {
      name,
      method: method as ContractCase['method'],
      path,
      ...(opts?.query ? { query: opts.query } : {}),
      ...(opts?.body !== undefined ? { body: opts.body } : {}),
      auth:
        opts?.token === userToken || opts?.token === adminToken
          ? ('apiKey' as const)
          : ('none' as const),
      expect: { status: res.status, mode, body: normalizeVolatile(res.body) },
    };
  };

  const fixtures: ContractFixture[] = [
    {
      ...fixture('bug-list', [
        await record('list bugs', 'GET', '/rest/bug', { token: userToken }, 'subset'),
      ]),
      seed: 'two-bugs',
    },
    {
      ...fixture('bug-get', [
        await record('get bug 1', 'GET', `/rest/bug/${bugId}`, { token: userToken }, 'subset'),
      ]),
      seed: 'one-bug',
    },
    {
      ...fixture('bug-comment', [
        await record(
          'add comment',
          'POST',
          `/rest/bug/${bugId}/comment`,
          { token: userToken, body: { comment: 'contract comment' } },
          'subset',
        ),
        await record(
          'list comments',
          'GET',
          `/rest/bug/${bugId}/comment`,
          { token: userToken },
          'subset',
        ),
      ]),
      seed: 'one-bug',
    },
    {
      ...fixture('bug/search-summary', [
        await record(
          'search filters by exact summary and honors include_fields',
          'GET',
          '/rest/bug',
          {
            token: userToken,
            query: { summary: 'first contract bug', include_fields: 'id,summary' },
          },
          'exact',
        ),
      ]),
      seed: 'two-bugs',
    },
    {
      ...fixture('bug/search-pagination', [
        await record(
          'search applies limit and offset before include_fields projection',
          'GET',
          '/rest/bug',
          {
            token: userToken,
            query: { limit: '1', offset: '1', include_fields: 'id,summary' },
          },
          'exact',
        ),
      ]),
      seed: 'two-bugs',
    },
    {
      ...fixture('bug/possible-duplicates', [
        await record(
          'possible_duplicates keeps the pinned REST dispatch contract',
          'GET',
          '/rest/bug/possible_duplicates',
          {
            token: userToken,
            query: { summary: 'contract', products: 'Pcontract' },
          },
          'exact',
        ),
      ]),
      seed: 'two-bugs',
    },
    {
      ...fixture('bug/see-also', [
        await record(
          'update adds a See Also URL and reports the delta',
          'PUT',
          `/rest/bug/${bugId}`,
          {
            token: userToken,
            body: { see_also: { add: ['https://github.com/typezilla/typezilla/issues/1'] } },
          },
          'subset',
        ),
      ]),
      seed: 'one-bug',
    },
    {
      ...fixture('bug/tags', [
        await record(
          'get includes personal tags when explicitly requested',
          'GET',
          `/rest/bug/${bugId}`,
          {
            token: userToken,
            query: { include_fields: 'id,tags' },
          },
          'subset',
        ),
      ]),
      seed: 'one-bug',
    },
    {
      ...fixture('bug/attachment-create', [
        await record(
          'create accepts Bugzilla base64 JSON attachment fields',
          'POST',
          `/rest/bug/${bugId}/attachment`,
          {
            token: userToken,
            body: {
              data: 'Y29udHJhY3QgYXR0YWNobWVudA==',
              file_name: 'contract.txt',
              summary: 'contract attachment',
              content_type: 'text/plain',
            },
          },
          'exact',
        ),
      ]),
      seed: 'one-bug',
    },
    {
      ...fixture('product-list', [
        await record('list products', 'GET', '/rest/product', { token: userToken }, 'subset'),
      ]),
      seed: 'taxonomy',
    },
    {
      ...fixture('user-get', [
        await record(
          'get user by email',
          'GET',
          `/rest/user/${USER_EMAIL}`,
          { token: userToken },
          'subset',
        ),
      ]),
      seed: 'contract-user',
    },
    {
      ...fixture('version', [
        await record('server version (login-exempt)', 'GET', '/rest/version', {}, 'exact'),
      ]),
      seed: 'none',
    },
    {
      ...fixture('timezone', [
        await record('server timezone (login-exempt)', 'GET', '/rest/timezone', {}, 'exact'),
      ]),
      seed: 'none',
    },
  ];

  // Bugzilla 5.2 defaults comment_taggers_group to editbugs. Add the contract
  // user and mirror that membership/parameter in the replay seed registry.
  const membership = await call('PUT', `/rest/user/${USER_EMAIL}`, {
    token: adminToken,
    body: { groups: { add: ['editbugs'] } },
  });
  if (membership.status !== 200)
    throw new Error(
      `tagger membership failed: ${membership.status} ${JSON.stringify(membership.body)}`,
    );
  const comment = await call('POST', `/rest/bug/${bugId}/comment`, {
    token: userToken,
    body: { comment: 'contract comment' },
  });
  if (comment.status !== 201)
    throw new Error(`comment setup failed: ${comment.status} ${JSON.stringify(comment.body)}`);
  const commentId = (comment.body as { id: number }).id;
  fixtures.push(
    {
      ...fixture('bug/comment-tags-update', [
        await record(
          'comment tag update adds and returns tags',
          'PUT',
          `/rest/bug/comment/${commentId}/tags`,
          {
            token: userToken,
            body: { add: ['contract-tag'] },
          },
          'exact',
        ),
      ]),
      seed: 'one-bug-comment-tagger',
    },
    {
      ...fixture('bug/comment-tags-search', [
        await record(
          'comment tag search matches substrings and honors limit',
          'GET',
          '/rest/bug/comment/tags/contract',
          {
            token: userToken,
            query: { limit: '1' },
          },
          'exact',
        ),
      ]),
      seed: 'one-bug-comment-tagged',
    },
    {
      ...fixture('bug/attachment-list', [
        await record(
          'list returns recorded attachment metadata and data',
          'GET',
          `/rest/bug/${bugId}/attachment`,
          {
            token: userToken,
            query: { include_fields: 'id,file_name,summary,content_type,data' },
          },
          'exact',
        ),
      ]),
      seed: 'one-bug-attachment',
    },
    {
      ...fixture('bug/attachment-get', [
        await record(
          'get by attachment id returns the same resource',
          'GET',
          '/rest/bug/attachment/1',
          {
            token: userToken,
            query: { include_fields: 'id,file_name,summary,content_type,data' },
          },
          'exact',
        ),
      ]),
      seed: 'one-bug-attachment',
    },
  );

  const historySetup = await call('PUT', `/rest/bug/${bugId}`, {
    token: userToken,
    body: { whiteboard: 'history marker' },
  });
  if (historySetup.status !== 200)
    throw new Error(
      `history setup failed: ${historySetup.status} ${JSON.stringify(historySetup.body)}`,
    );
  fixtures.push({
    ...fixture('bug/history-new-since', [
      await record(
        'history new_since excludes older changes',
        'GET',
        `/rest/bug/${bugId}/history`,
        {
          token: userToken,
          query: { new_since: '2999-01-01T00:00:00Z' },
        },
        'exact',
      ),
    ]),
    seed: 'one-bug-history',
  });

  // ── other core REST resources (M6 task 96) ──
  fixtures.push(
    {
      ...fixture('other/bugzilla', [
        await record(
          'extensions reports the installed extension versions',
          'GET',
          '/rest/extensions',
          { token: userToken },
          'exact',
        ),
        await record(
          'time reports database and web clocks with UTC metadata',
          'GET',
          '/rest/time',
          { token: userToken },
          'exact',
        ),
        await record(
          'last_audit_time reports the latest audit timestamp',
          'GET',
          '/rest/last_audit_time',
          { token: userToken },
          'exact',
        ),
        await record(
          'parameters honors field projection for a logged-in user',
          'GET',
          '/rest/parameters',
          {
            token: userToken,
            query: { include_fields: 'maintainer,requirelogin,useclassification' },
          },
          'exact',
        ),
      ]),
      seed: 'none',
    },
    {
      ...fixture('other/classification', [
        await record(
          'get classification by id includes its products',
          'GET',
          '/rest/classification/1',
          {
            token: adminToken,
            query: { include_fields: 'id,name,description,sort_key,products.id,products.name' },
          },
          'exact',
        ),
        await record(
          'get unknown classification returns the reference error',
          'GET',
          '/rest/classification/does-not-exist',
          { token: adminToken },
          'exact',
        ),
      ]),
      seed: 'taxonomy-admin',
    },
    {
      ...fixture('other/component', [
        await record(
          'create component returns the new id',
          'POST',
          '/rest/component',
          {
            token: adminToken,
            body: {
              name: 'Contract Second',
              product: 'Pcontract',
              description: 'second contract component',
              default_assignee: USER_EMAIL,
              default_cc: [USER_EMAIL],
              is_open: true,
            },
          },
          'exact',
        ),
        await record(
          'create duplicate component returns the reference error',
          'POST',
          '/rest/component',
          {
            token: adminToken,
            body: {
              name: 'General',
              product: 'Pcontract',
              description: 'duplicate component',
              default_assignee: USER_EMAIL,
            },
          },
          'exact',
        ),
      ]),
      seed: 'taxonomy-admin',
    },
    {
      ...fixture('other/product', [
        await record(
          'accessible products returns visible ids',
          'GET',
          '/rest/product_accessible',
          { token: userToken },
          'exact',
        ),
        await record(
          'enterable products returns enterable ids',
          'GET',
          '/rest/product_enterable',
          { token: userToken },
          'exact',
        ),
        await record(
          'selectable products returns selectable ids',
          'GET',
          '/rest/product_selectable',
          { token: userToken },
          'exact',
        ),
        await record(
          'get by name honors field projection',
          'GET',
          '/rest/product',
          {
            token: userToken,
            query: { names: 'Pcontract', include_fields: 'id,name,is_active' },
          },
          'exact',
        ),
        await record(
          'create product returns the new id',
          'POST',
          '/rest/product',
          {
            token: adminToken,
            body: {
              name: 'Pcontract-second',
              description: 'second contract product',
              version: 'v1',
              has_unconfirmed: true,
            },
          },
          'exact',
        ),
        await record(
          'update product reports changed fields',
          'PUT',
          '/rest/product/Pcontract',
          {
            token: adminToken,
            body: { is_active: false },
          },
          'exact',
        ),
      ]),
      seed: 'taxonomy-admin',
    },
    {
      ...fixture('other/group', [
        await record(
          'create group returns the new id',
          'POST',
          '/rest/group',
          {
            token: adminToken,
            body: {
              name: 'contract-group',
              description: 'contract group',
              user_regexp: '.*',
              is_active: true,
            },
          },
          'exact',
        ),
        await record(
          'get group by name honors field projection',
          'GET',
          '/rest/group',
          {
            token: adminToken,
            query: { names: 'contract-group', include_fields: 'name,description,is_active' },
          },
          'exact',
        ),
        await record(
          'update group reports changed fields',
          'PUT',
          '/rest/group/contract-group',
          {
            token: adminToken,
            body: { description: 'updated contract group' },
          },
          'exact',
        ),
      ]),
      seed: 'reference-groups-admin',
    },
    {
      ...fixture('other/user', [
        await record(
          'valid_login validates the reference account',
          'GET',
          '/rest/valid_login',
          {
            query: { login: USER_EMAIL },
          },
          'exact',
        ),
        await record(
          'get users by name honors field projection',
          'GET',
          '/rest/user',
          {
            token: userToken,
            query: { names: USER_EMAIL, include_fields: 'id,name,email,real_name,can_login' },
          },
          'exact',
        ),
        await record(
          'create user returns the new id',
          'POST',
          '/rest/user',
          {
            token: adminToken,
            body: {
              email: 'created-contract@x.io',
              password: USER_PASSWORD,
              full_name: 'Created Contract User',
            },
          },
          'exact',
        ),
        await record(
          'update user reports changed fields',
          'PUT',
          `/rest/user/${USER_EMAIL}`,
          {
            token: adminToken,
            body: { full_name: 'Updated Contract User' },
          },
          'exact',
        ),
      ]),
      seed: 'contract-user-id2-admin',
    },
    {
      ...fixture('other/field', [
        await record(
          'get one bug field honors field projection',
          'GET',
          '/rest/field/bug/product',
          {
            token: userToken,
            query: { include_fields: 'id,name,display_name,type,is_custom,is_on_bug_entry' },
          },
          'exact',
        ),
        await record(
          'legal values returns the reference field values',
          'GET',
          '/rest/field/bug/product/values',
          { token: userToken },
          'exact',
        ),
        await record(
          'unknown field returns the reference error',
          'GET',
          '/rest/field/bug/not_a_field',
          { token: userToken },
          'exact',
        ),
      ]),
      seed: 'taxonomy',
    },
    {
      ...fixture('other/bug_user_last_visit', [
        await record(
          'update records the current users visit',
          'POST',
          `/rest/bug_user_last_visit/${bugId}`,
          { token: userToken },
          'exact',
        ),
        await record(
          'get returns the recorded visit',
          'GET',
          `/rest/bug_user_last_visit/${bugId}`,
          { token: userToken },
          'exact',
        ),
      ]),
      seed: 'one-bug',
    },
    {
      ...fixture('other/flag_activity', [
        await record(
          'core 5.2 has no flag_activity REST resource',
          'GET',
          '/rest/flag_activity/1',
          {},
          'exact',
        ),
      ]),
      seed: 'none',
    },
    {
      ...fixture('other/github', [
        await record('core 5.2 has no github REST resource', 'GET', '/rest/github', {}, 'exact'),
      ]),
      seed: 'none',
    },
  );

  mkdirSync(FIXTURES_DIR, { recursive: true });
  for (const f of fixtures) {
    const relative = `${f.name.slice('rest/'.length)}.json`;
    const output = resolve(FIXTURES_DIR, relative);
    mkdirSync(dirname(output), { recursive: true });
    writeFileSync(output, `${JSON.stringify(f, null, 2)}\n`);
    console.log(`  wrote fixtures/rest/${relative}`);
  }
  console.log('Done. Review the diff before committing: re-recorded bodies replace authored ones.');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
