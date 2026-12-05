/**
 * Bugzilla 5.2 contract replay (M0 task 2) — the RED API contract harness.
 *
 * Replays every committed fixture in test/contract/fixtures against the
 * Typezilla app: each fixture seeds deterministic data (seed registry below),
 * performs the recorded requests and compares normalized responses.
 *
 * - Fixtures encode the 5.2 shapes the compat layer mirrors; every committed
 *   fixture passes at the M6 gate (REST bug, other resources and global meta).
 *
 * Replay is offline and deterministic: no Docker, no network, no wall clock
 * (volatile values are normalized, ids come from the per-test table truncate).
 * Only recording (recorder.ts) needs the pinned 5.2 reference container.
 */
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildApp } from '../../src/app';
import {
  addToGroup,
  createApiKeyFor,
  createGroupRow,
  createTaxonomy,
  createUser,
  insertBug,
} from '../helpers/fixtures';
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
  userId: number;
}

/**
 * Mirrors the reference install: the administrator is user 1 and the recorded
 * contract user is user 2. Several recorded fixtures carry that absolute id in
 * `creator`/`assigned_to_detail`/`users[].id`, so the replay must seed the
 * administrator first rather than assume the contract user owns id 1.
 */
async function seedUser(): Promise<SeedContext> {
  await createUser({ email: 'admin@bugzilla.test', password: 'password01!' });
  const user = await createUser({ email: CONTRACT_EMAIL });
  // The recording creates the contract user with full_name 'Contract User'.
  await prisma.user.update({ where: { id: user.id }, data: { realName: 'Contract User' } });
  const { key } = await createApiKeyFor(user);
  return { apiKey: key, userId: user.id };
}

/**
 * Mirrors the recorder's bug creation: logged-in bugs start CONFIRMED and
 * carry the reference's defaults (priority Normal, op_sys/platform All, empty
 * whiteboard), and land on the recorded component's default assignee.
 */
async function styleBug(id: number, email: string): Promise<void> {
  await prisma.bug.update({
    where: { id },
    data: {
      status: 'CONFIRMED',
      everconfirmed: true,
      priority: 'Normal',
      severity: 'normal',
      assigneeEmail: email,
      os: 'All',
      hardware: 'All',
      whiteboard: '',
      estimatedTime: '0.00',
      remainingTime: '0.00',
    },
  });
}

/** Reference taxonomy (Unclassified classification, TestProduct + Pcontract set), returning the contract tuple. */
async function grantEditbugs(userId: number): Promise<void> {
  // Mirrors the recording: the contract user is a member of the editbugs
  // group (the pinned reference's comment-tagging/timetracking group).
  const editbugs = await prisma.group.create({ data: { name: 'editbugs' } });
  await addToGroup(userId, editbugs.id);
}

async function referenceTaxonomyTuple() {
  await seedReferenceTaxonomy();
  const product = await prisma.product.findUnique({ where: { name: 'Pcontract' } });
  const component = await prisma.component.findFirst({
    where: { name: 'General', productId: product!.id },
  });
  const version = await prisma.version.findFirst({
    where: { name: 'vcontract', productId: product!.id },
  });
  return { product: product!, component: component!, version: version! };
}

async function grantAdmin(userId: number): Promise<void> {
  const admin =
    (await prisma.group.findUnique({ where: { name: 'admin' } })) ??
    (await createGroupRow('admin'));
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
  none: async () => {
    const ctx = await seedUser();
    // The pinned reference was installed with upgrade_notification disabled;
    // the contract records that response, not the upstream parameter default.
    // Mirror the pinned reference install's recorded parameters.
    await prisma.systemParameter.createMany({
      data: [
        { name: 'upgrade_notification', value: 'disabled' },
        { name: 'maintainer', value: 'admin@bugzilla.test' },
        { name: 'useclassification', value: '1' },
        { name: 'requirelogin', value: '0' },
      ],
    });
    return ctx;
  },
  'contract-user': async () => {
    const ctx = await seedUser();
    // Mirror the recorded reference install: 13 built-in reference groups
    // (editbugs id 8, bz_canusewhines id 11) with the contract user as a
    // member (bz_canusewhines first, matching the recorded order).
    for (let i = 1; i <= 13; i += 1) {
      const name = i === 8 ? 'editbugs' : i === 11 ? 'bz_canusewhines' : `reference-group-${i}`;
      const description =
        i === 8
          ? 'Can edit all bug fields'
          : i === 11
            ? 'User can configure whine reports for self'
            : null;
      await prisma.group.create({ data: { name, description } });
    }
    const whines = await prisma.group.findUnique({ where: { name: 'bz_canusewhines' } });
    const editbugs = await prisma.group.findUnique({ where: { name: 'editbugs' } });
    await addToGroup(ctx.userId, whines!.id);
    await addToGroup(ctx.userId, editbugs!.id);
    return ctx;
  },
  taxonomy: async () => {
    const ctx = await seedUser();
    await createTaxonomy('contract');
    return ctx;
  },
  'taxonomy-admin': async () => {
    const ctx = await seedUser();
    await grantAdmin(ctx.userId);
    await seedReferenceTaxonomy();
    return ctx;
  },
  'reference-groups-admin': async () => {
    const ctx = await seedUser();
    // The pinned fresh install has fourteen built-in groups; the next id is 15.
    for (let i = 1; i <= 13; i += 1) await createGroupRow(`reference-group-${i}`);
    await grantAdmin(ctx.userId);
    return ctx;
  },
  'contract-user-id2-admin': async () => {
    const ctx = await seedUser();
    await prisma.user.update({ where: { id: ctx.userId }, data: { realName: 'Contract User' } });
    await grantAdmin(ctx.userId);
    return ctx;
  },
  'one-bug': async () => {
    const ctx = await seedUser();
    await grantEditbugs(ctx.userId);
    const t = await referenceTaxonomyTuple();
    // The recording creates two bugs (and their description comments) before the
    // recorded cases run, so comment ids are 1 (bug 1 description), 2 (bug 2
    // description) and 3 (the contract comment added by the case).
    const bug1 = await insertBug(t, {
      summary: 'first contract bug',
      reporterEmail: CONTRACT_EMAIL,
    });
    const bug2 = await insertBug(t, {
      summary: 'second contract bug',
      reporterEmail: CONTRACT_EMAIL,
    });
    await styleBug(bug1.id, CONTRACT_EMAIL);
    await styleBug(bug2.id, CONTRACT_EMAIL);
    await addComment(1, CONTRACT_EMAIL, 'first contract bug', false, undefined, ctx.userId);
    await addComment(2, CONTRACT_EMAIL, 'second contract bug', false, undefined, ctx.userId);
    return ctx;
  },
  'two-bugs': async () => {
    const ctx = await seedUser();
    await grantEditbugs(ctx.userId);
    const t = await referenceTaxonomyTuple();
    const bug1 = await insertBug(t, {
      summary: 'first contract bug',
      reporterEmail: CONTRACT_EMAIL,
    });
    const bug2 = await insertBug(t, {
      summary: 'second contract bug',
      reporterEmail: CONTRACT_EMAIL,
    });
    await styleBug(bug1.id, CONTRACT_EMAIL);
    await styleBug(bug2.id, CONTRACT_EMAIL);
    return ctx;
  },
  'one-bug-comment-tagger': async () => {
    const ctx = await SEEDS['one-bug']!();
    // The pinned recording creates bug descriptions 1–2, the base contract
    // comment 3, an attachment comment 4, then this target comment 5.
    for (const text of ['contract comment', 'contract attachment']) {
      await addComment(1, CONTRACT_EMAIL, text, false, undefined, ctx.userId);
    }
    await addComment(1, CONTRACT_EMAIL, 'contract comment', false, undefined, ctx.userId);
    const taggers = await prisma.group.findUnique({ where: { name: 'editbugs' } });
    await prisma.systemParameter.create({
      data: { name: 'comment_taggers_group', value: 'editbugs' },
    });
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
    await updateBug(1, { whiteboard: 'history marker' }, CONTRACT_EMAIL, ctx.userId);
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
            expect(actual, `${fixture.name} › ${case_.name}: body`).toMatchObject(
              expected as Record<string, unknown>,
            );
          }
        }
      }
    });
  }
});
