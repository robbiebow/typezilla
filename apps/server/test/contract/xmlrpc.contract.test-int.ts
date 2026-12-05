/**
 * Bugzilla 5.2 XML-RPC contract replay (M6 task 97) — RED specification.
 *
 * Fixtures are committed and replayed offline against /xmlrpc.cgi. Each case
 * gets a fresh deterministic database seed; no Docker, network or wall clock
 * is used by the replay.
 */
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildApp } from '../../src/app';
import { prisma } from '../../src/db';
import { addComment } from '../../src/repositories/commentRepository';
import { createTaxonomy, createUser, insertBug } from '../helpers/fixtures';
import {
  decodeXmlRpcResponse,
  encodeXmlRpcCall,
  loadXmlRpcFixtures,
  normalizeXmlRpcVolatile,
} from './xmlrpcHarness';

const FIXTURES_DIR = resolve(dirname(fileURLToPath(import.meta.url)), 'fixtures/xmlrpc');
const CONTRACT_EMAIL = 'contract@x.io';
const CONTRACT_PASSWORD = 'password123';

async function seedUser(): Promise<void> {
  const user = await createUser({ email: CONTRACT_EMAIL, password: CONTRACT_PASSWORD });
  await prisma.user.update({ where: { id: user.id }, data: { realName: 'Contract User' } });
}

const SEEDS: Record<string, () => Promise<void>> = {
  none: seedUser,
  'contract-user': seedUser,
  taxonomy: async () => {
    await seedUser();
    await createTaxonomy('contract');
  },
  'one-bug': async () => {
    await seedUser();
    const taxonomy = await createTaxonomy('contract');
    await insertBug(taxonomy, { summary: 'contract bug summary', reporterEmail: CONTRACT_EMAIL });
  },
  'one-bug-comment': async () => {
    await SEEDS['one-bug']!();
    await addComment(1, CONTRACT_EMAIL, 'contract comment', false, undefined, 1);
  },
};

let app: ReturnType<typeof buildApp>;

describe('Bugzilla 5.2 XML-RPC contract replay (offline fixtures)', () => {
  beforeEach(() => {
    app = buildApp();
  });

  afterEach(async () => {
    await app.close();
  });

  for (const fixture of loadXmlRpcFixtures(FIXTURES_DIR)) {
    for (const case_ of fixture.cases) {
      it(`${fixture.name} › ${case_.name}`, async () => {
        // Arrange: every case is isolated and receives its declared seed.
        const seed = SEEDS[fixture.seed];
        expect(seed, `unknown seed "${fixture.seed}" in fixture ${fixture.name}`).toBeDefined();
        await seed!();
        const params = {
          ...case_.params,
          ...(case_.auth === 'credentials'
            ? { Bugzilla_login: CONTRACT_EMAIL, Bugzilla_password: CONTRACT_PASSWORD }
            : {}),
        };

        // Act: replay the exact Bugzilla single-struct XML-RPC calling convention.
        const response = await app.inject({
          method: 'POST',
          url: '/xmlrpc.cgi',
          headers: { 'content-type': 'text/xml' },
          payload: encodeXmlRpcCall(case_.method, params),
        });

        // Assert: transport, envelope, stable result fields, and Bugzilla fault codes.
        expect(response.statusCode, `${fixture.name} › ${case_.name}: status`).toBe(200);
        expect(
          response.headers['content-type'],
          `${fixture.name} › ${case_.name}: content type`,
        ).toContain('text/xml');
        const actual = decodeXmlRpcResponse(response.body);
        if (case_.expect.fault) {
          expect(actual, `${fixture.name} › ${case_.name}: XML-RPC fault`).toEqual({
            fault: case_.expect.fault,
          });
        } else {
          expect(
            'result' in actual,
            `${fixture.name} › ${case_.name}: expected a result, got a fault`,
          ).toBe(true);
          if (!('result' in actual)) return;
          const normalizedActual = normalizeXmlRpcVolatile(actual.result);
          const normalizedExpected = normalizeXmlRpcVolatile(case_.expect.result);
          if (case_.expect.mode === 'exact') {
            expect(normalizedActual, `${fixture.name} › ${case_.name}: result`).toEqual(
              normalizedExpected,
            );
          } else {
            expect(
              normalizedActual,
              `${fixture.name} › ${case_.name}: result subset`,
            ).toMatchObject(normalizedExpected as Record<string, unknown>);
          }
        }
      });
    }
  }
});
