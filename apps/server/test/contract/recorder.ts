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
  if (login.status !== 200) throw new Error(`admin login failed: ${login.status} ${JSON.stringify(login.body)}`);
  const adminToken = (login.body as { token: string }).token;

  const user = await call('POST', '/rest/user', {
    token: adminToken,
    body: { email: USER_EMAIL, password: USER_PASSWORD, full_name: 'Contract User' },
  });
  if (user.status !== 201) throw new Error(`user create failed: ${user.status} ${JSON.stringify(user.body)}`);

  const userLogin = await call('GET', '/rest/login', { query: { login: USER_EMAIL, password: USER_PASSWORD } });
  if (userLogin.status !== 200) throw new Error(`user login failed: ${userLogin.status}`);
  const userToken = (userLogin.body as { token: string }).token;

  const product = await call('POST', '/rest/product', {
    token: adminToken,
    body: { name: 'Pcontract', description: 'contract fixture product', version: 'vcontract', has_unconfirmed: true },
  });
  if (product.status !== 201) throw new Error(`product create failed: ${product.status} ${JSON.stringify(product.body)}`);

  const component = await call('POST', '/rest/component', {
    token: adminToken,
    body: {
      name: 'General',
      product: 'Pcontract',
      description: 'General component',
      default_assignee: USER_EMAIL,
    },
  });
  if (component.status !== 201) throw new Error(`component create failed: ${component.status} ${JSON.stringify(component.body)}`);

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
  if (![200, 201].includes(bug1.status)) throw new Error(`bug create failed: ${bug1.status} ${JSON.stringify(bug1.body)}`);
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
  const record = async (name: string, method: string, path: string, opts: Parameters<typeof call>[2], mode: 'exact' | 'subset') => {
    const res = await call(method, path, opts);
    return {
      name,
      method: method as ContractCase['method'],
      path,
      auth: opts?.token === userToken || opts?.token === adminToken ? ('apiKey' as const) : ('none' as const),
      expect: { status: res.status, mode, body: normalizeVolatile(res.body) },
    };
  };

  const fixtures: ContractFixture[] = [
    {
      ...fixture('bug-list', [await record('list bugs', 'GET', '/rest/bug', { token: userToken }, 'subset')]),
      seed: 'two-bugs',
    },
    {
      ...fixture('bug-get', [await record('get bug 1', 'GET', `/rest/bug/${bugId}`, { token: userToken }, 'subset')]),
      seed: 'one-bug',
    },
    {
      ...fixture('bug-comment', [
        await record('add comment', 'POST', `/rest/bug/${bugId}/comment`, { token: userToken, body: { comment: 'contract comment' } }, 'subset'),
        await record('list comments', 'GET', `/rest/bug/${bugId}/comment`, { token: userToken }, 'subset'),
      ]),
      seed: 'one-bug',
    },
    {
      ...fixture('product-list', [await record('list products', 'GET', '/rest/product', { token: userToken }, 'subset')]),
      seed: 'taxonomy',
    },
    {
      ...fixture('user-get', [await record('get user by email', 'GET', `/rest/user/${USER_EMAIL}`, { token: userToken }, 'subset')]),
      seed: 'contract-user',
    },
    {
      ...fixture('version', [await record('server version (login-exempt)', 'GET', '/rest/version', {}, 'exact')]),
      seed: 'none',
    },
    {
      ...fixture('timezone', [await record('server timezone (login-exempt)', 'GET', '/rest/timezone', {}, 'exact')]),
      seed: 'none',
    },
  ];

  mkdirSync(FIXTURES_DIR, { recursive: true });
  for (const f of fixtures) {
    const file = `${f.name.split('/')[1]}.json`;
    writeFileSync(`${FIXTURES_DIR}/${file}`, `${JSON.stringify(f, null, 2)}\n`);
    console.log(`  wrote fixtures/rest/${file}`);
  }
  console.log('Done. Review the diff before committing: re-recorded bodies replace authored ones.');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
