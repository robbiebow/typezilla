/**
 * Bugzilla 5.2 contract replay (M0 task 2) — the RED API contract harness.
 *
 * Replays every committed fixture in test/contract/fixtures against the
 * Typezilla app: each fixture seeds deterministic data (seed registry below),
 * performs the recorded requests and compares normalized responses.
 *
 * - Fixtures for endpoints Typezilla already implements must PASS (they encode
 *   the 5.2 shapes the compat layer mirrors).
 * - Fixtures for missing 5.2 endpoints must FAIL — e.g. `rest/version`
 *   (Bugzilla::WebService::Bugzilla::version, LOGIN_EXEMPT, returns
 *   `{version: <string>}`) which Typezilla does not serve yet.
 *
 * Replay is offline and deterministic: no Docker, no network, no wall clock
 * (volatile values are normalized, ids come from the per-test table truncate).
 * Only recording (recorder.ts) needs the pinned 5.2 reference container.
 */
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildApp } from '../../src/app';
import { createApiKeyFor, createTaxonomy, createUser, insertBug } from '../helpers/fixtures';
import { loadFixtures, normalizeVolatile, typezillaPath } from './harness';

const FIXTURES_DIR = resolve(dirname(fileURLToPath(import.meta.url)), 'fixtures/rest');

const CONTRACT_EMAIL = 'contract@x.io';

/** Everything a seed hands to the replay loop. */
interface SeedContext {
  apiKey: string;
}

/** Creates the fixed contract user (id 1) and an API key for replay auth. */
async function seedUser(): Promise<SeedContext> {
  const user = await createUser({ email: CONTRACT_EMAIL });
  const { key } = await createApiKeyFor(user);
  return { apiKey: key };
}

/**
 * Deterministic seed registry. The integration setup truncates every table
 * before each test (auto-increment counters reset to 1), so row ids are stable:
 * first user 1, first product/component/version 1, first bug 1, first comment 1.
 * Seeds mirror the recorder's steps against the reference container. Every seed
 * returns the seeded user's API key so cases can authenticate Bugzilla-style.
 */
const SEEDS: Record<string, () => Promise<SeedContext>> = {
  none: seedUser,
  'contract-user': seedUser,
  taxonomy: async () => {
    const ctx = await seedUser();
    await createTaxonomy('contract');
    return ctx;
  },
  'one-bug': async () => {
    const ctx = await seedUser();
    const t = await createTaxonomy('contract');
    await insertBug(t, { summary: 'contract bug summary', reporterEmail: CONTRACT_EMAIL });
    return ctx;
  },
  'two-bugs': async () => {
    const ctx = await seedUser();
    const t = await createTaxonomy('contract');
    await insertBug(t, { summary: 'first contract bug', reporterEmail: CONTRACT_EMAIL });
    await insertBug(t, { summary: 'second contract bug', reporterEmail: CONTRACT_EMAIL });
    return ctx;
  },
};

let app: ReturnType<typeof buildApp>;

describe('Bugzilla 5.2 contract replay (offline fixtures)', () => {
  beforeEach(() => {
    app = buildApp();
  });
  afterEach(async () => {
    await app.close();
  });

  for (const fixture of loadFixtures(FIXTURES_DIR)) {
    it(`fixture ${fixture.name} (${fixture.cases.length} case(s))`, async () => {
      const seed = SEEDS[fixture.seed];
      expect(seed, `unknown seed "${fixture.seed}" in fixture ${fixture.name}`).toBeDefined();
      const ctx = await seed!();

      for (const case_ of fixture.cases) {
        const headers: Record<string, string> = {};
        if (case_.auth === 'apiKey') headers['x-bugzilla-api-key'] = ctx.apiKey;
        if (case_.body !== undefined) headers['content-type'] = 'application/json';
        const res = await app.inject({
          method: case_.method,
          url: typezillaPath(case_.path),
          headers,
          ...(case_.query ? { query: case_.query } : {}),
          ...(case_.body !== undefined ? { payload: JSON.stringify(case_.body) } : {}),
        });

        expect(res.statusCode, `${fixture.name} › ${case_.name}: status`).toBe(case_.expect.status);
        if (case_.expect.body !== undefined) {
          const actual = normalizeVolatile(res.json());
          const expected = normalizeVolatile(case_.expect.body);
          if (case_.expect.mode === 'exact') {
            expect(actual, `${fixture.name} › ${case_.name}: body`).toEqual(expected);
          } else {
            expect(actual, `${fixture.name} › ${case_.name}: body`).toMatchObject(expected as Record<string, unknown>);
          }
        }
      }
    });
  }
});
