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
import { addToGroup, createApiKeyFor, createGroupRow, createTaxonomy, createUser, insertBug } from '../helpers/fixtures';
import { prisma } from '../../src/db';
import { createAttachment } from '../../src/repositories/attachmentRepository';
import { updateBug } from '../../src/repositories/bugRepository';
import { addComment } from '../../src/repositories/commentRepository';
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

async function grantAdmin(userId: number): Promise<void> {
  const admin = (await prisma.group.findUnique({ where: { name: 'admin' } })) ?? (await createGroupRow('admin'));
  await addToGroup(userId, admin.id);
}

/** Mirrors the fresh 5.2 reference's default TestProduct before Pcontract. */
async function seedReferenceTaxonomy(): Promise<void> {
  const classification = await prisma.classification.create({
    data: { name: 'Unclassified', description: 'Not assigned to any classification' },
  });
  const testProduct = await prisma.product.create({
    data: {
      name: 'TestProduct',
      classificationId: classification.id,
    },
  });
  await prisma.component.create({
    data: { productId: testProduct.id, name: 'TestComponent', defaultAssignee: CONTRACT_EMAIL },
  });
  const product = await prisma.product.create({
    data: {
      name: 'Pcontract',
      classificationId: classification.id,
      allowsUnconfirmed: true,
    },
  });
  await prisma.component.create({
    data: { productId: product.id, name: 'General', defaultAssignee: CONTRACT_EMAIL },
  });
  await prisma.version.create({ data: { productId: product.id, name: 'vcontract' } });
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
  'taxonomy-admin': async () => {
    const ctx = await seedUser();
    await grantAdmin(1);
    await seedReferenceTaxonomy();
    return ctx;
  },
  'reference-groups-admin': async () => {
    const ctx = await seedUser();
    // The pinned fresh install has fourteen built-in groups; the next id is 15.
    for (let i = 1; i <= 13; i += 1) await createGroupRow(`reference-group-${i}`);
    await grantAdmin(1);
    return ctx;
  },
  'contract-user-id2-admin': async () => {
    await createUser({ email: 'admin@bugzilla.test' });
    const ctx = await seedUser();
    await prisma.user.update({ where: { id: 2 }, data: { realName: 'Contract User' } });
    await grantAdmin(2);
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
  'one-bug-comment-tagger': async () => {
    const ctx = await SEEDS['one-bug']!();
    // The pinned recording creates bug descriptions 1–2, the base contract
    // comment 3, an attachment comment 4, then this target comment 5.
    for (const text of ['first contract bug', 'second contract bug', 'contract comment', 'contract attachment']) {
      await addComment(1, CONTRACT_EMAIL, text, false, undefined, 1);
    }
    await addComment(1, CONTRACT_EMAIL, 'contract comment', false, undefined, 1);
    const taggers = await createGroupRow('editbugs');
    await addToGroup(1, taggers.id);
    await prisma.systemParameter.create({ data: { name: 'comment_taggers_group', value: 'editbugs' } });
    return ctx;
  },
  'one-bug-comment-tagged': async () => {
    const ctx = await SEEDS['one-bug-comment-tagger']!();
    await prisma.bugCommentTag.create({ data: { commentId: 5, tag: 'contract-tag' } });
    return ctx;
  },
  'one-bug-attachment': async () => {
    const ctx = await SEEDS['one-bug']!();
    await createAttachment(1, CONTRACT_EMAIL, {
      filename: 'contract.txt',
      mimeType: 'text/plain',
      content: Buffer.from('contract attachment'),
      description: 'contract attachment',
    });
    return ctx;
  },
  'one-bug-history': async () => {
    const ctx = await SEEDS['one-bug']!();
    await updateBug(1, { whiteboard: 'history marker' }, CONTRACT_EMAIL, 1);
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

  for (const fixture of [
    ...loadFixtures(FIXTURES_DIR),
    ...loadFixtures(resolve(FIXTURES_DIR, 'bug')),
    ...loadFixtures(resolve(FIXTURES_DIR, 'other')),
  ]) {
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
