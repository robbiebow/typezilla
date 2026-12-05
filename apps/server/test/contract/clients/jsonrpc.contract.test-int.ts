import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildApp } from '../../../src/app';
import { prisma } from '../../../src/db';
import { createTaxonomy, createUser, insertBug } from '../../helpers/fixtures';
import { loadFixtures, normalizeVolatile } from '../harness';

const FIXTURES_DIR = resolve(dirname(fileURLToPath(import.meta.url)), '../fixtures/jsonrpc');
const EMAIL = 'contract@x.io';

interface JsonRpcCase {
  name: string;
  path: string;
  body: unknown;
  auth: 'none' | 'loginToken';
  expect: { status: number; mode: 'exact' | 'subset'; body: unknown };
}

interface SeedContext {
  email: string;
}

async function seedUser(): Promise<SeedContext> {
  // Match the reference database, where the administrator owns id 1.
  await createUser({ email: 'admin@bugzilla.test', password: 'password01!' });
  await createUser({ email: EMAIL });
  return { email: EMAIL };
}

const SEEDS: Record<string, () => Promise<SeedContext>> = {
  'contract-user': seedUser,
  'one-bug': async () => {
    const context = await seedUser();
    const taxonomy = await createTaxonomy('contract');
    await prisma.component.update({
      where: { id: taxonomy.component.id },
      data: { name: 'General' },
    });
    await insertBug(taxonomy, { summary: 'first contract bug', reporterEmail: EMAIL });
    return context;
  },
};

function withLoginToken(value: unknown, token: string): unknown {
  if (value === '<loginToken>') return token;
  if (Array.isArray(value)) return value.map((entry) => withLoginToken(entry, token));
  if (value !== null && typeof value === 'object') {
    return Object.fromEntries(
      Object.entries(value).map(([key, entry]) => [key, withLoginToken(entry, token)]),
    );
  }
  return value;
}

let app: ReturnType<typeof buildApp>;

describe('Bugzilla 5.2 JSON-RPC contract replay', () => {
  beforeEach(() => {
    app = buildApp();
  });

  afterEach(async () => {
    await app.close();
  });

  for (const fixture of loadFixtures(FIXTURES_DIR)) {
    it(`replays ${fixture.name}`, async () => {
      const seed = SEEDS[fixture.seed];
      expect(seed, `unknown seed ${fixture.seed}`).toBeDefined();
      await seed!();
      let loginToken: string | undefined;

      for (const rawCase of fixture.cases as unknown as JsonRpcCase[]) {
        const case_ = rawCase;
        if (case_.auth === 'loginToken') {
          expect(loginToken, `${case_.name} requires a preceding User.login`).toEqual(
            expect.any(String),
          );
        }
        const payload = withLoginToken(case_.body, loginToken ?? '');
        const response = await app.inject({
          method: 'POST',
          url: case_.path,
          headers: { 'content-type': 'application/json' },
          payload: JSON.stringify(payload),
        });

        expect(response.statusCode, `${fixture.name} › ${case_.name}: status`).toBe(
          case_.expect.status,
        );
        const responseBody = response.json();
        const actual = normalizeVolatile(responseBody);
        const expected = normalizeVolatile(case_.expect.body);
        if (case_.expect.mode === 'exact') {
          expect(actual, `${fixture.name} › ${case_.name}: body`).toEqual(expected);
        } else {
          expect(actual, `${fixture.name} › ${case_.name}: body`).toMatchObject(
            expected as Record<string, unknown>,
          );
        }

        // A `User.login` case may intentionally fail (e.g. the invalid-params
        // contract); only a successful login issues a token for later calls.
        if (case_.auth === 'none' && (case_.body as { method?: string }).method === 'User.login') {
          const envelope = responseBody as { error?: unknown; result?: { token?: string } };
          if (envelope.error === null) {
            loginToken = envelope.result?.token;
            expect(loginToken, 'User.login returns a token usable by later calls').toEqual(
              expect.any(String),
            );
          }
        }
      }
    });
  }
});
