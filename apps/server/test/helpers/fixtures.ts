import bcrypt from 'bcrypt';
import type { buildApp } from '../../src/app';
import { prisma } from '../../src/db';
import { createApiKey } from '../../src/repositories/authRepository';

/** Creates a classification and a product under it. */
export async function createProduct(name = 'P') {
  const classification = await prisma.classification.create({ data: { name: `C-${name}` } });
  return prisma.product.create({ data: { name, classificationId: classification.id } });
}

export function createComponent(productId: number, name = 'C') {
  return prisma.component.create({ data: { name, productId, defaultAssignee: 'a@x.io' } });
}

export function createVersion(productId: number, name = 'unspecified') {
  return prisma.version.create({ data: { name, productId } });
}

/** Creates a product with one component and one version. `suffix` keeps names unique across calls. */
export async function createTaxonomy(suffix = '1') {
  const product = await createProduct(`P${suffix}`);
  const component = await createComponent(product.id, `Comp${suffix}`);
  const version = await createVersion(product.id, `v${suffix}`);
  return { product, component, version };
}

export type Taxonomy = Awaited<ReturnType<typeof createTaxonomy>>;

/** Inserts a bug directly through Prisma, bypassing the repositories. */
export function insertBug(
  taxonomy: Taxonomy,
  overrides: {
    summary?: string;
    status?: string;
    severity?: string;
    priority?: string;
    reporterEmail?: string;
    resolution?: string | null;
    assigneeEmail?: string | null;
    qaContactEmail?: string | null;
  } = {},
) {
  return prisma.bug.create({
    data: {
      productId: taxonomy.product.id,
      componentId: taxonomy.component.id,
      versionId: taxonomy.version.id,
      summary: 's',
      status: 'UNCONFIRMED',
      reporterEmail: 'r@x.io',
      ...overrides,
    },
  });
}

let userSeq = 0;

/** Inserts a user directly (low bcrypt cost for speed). Returns the row plus the plaintext password. */
export async function createUser(
  opts: { email?: string; password?: string; active?: boolean } = {},
) {
  const password = opts.password ?? 'password123';
  const user = await prisma.user.create({
    data: {
      email: opts.email ?? `user${++userSeq}@x.io`,
      passwordHash: await bcrypt.hash(password, Number(process.env.BCRYPT_ROUNDS) || 4),
      isActive: opts.active ?? true,
    },
  });
  return { ...user, password };
}

export type TestUser = Awaited<ReturnType<typeof createUser>>;

/** Logs in through POST /auth/login and returns the cookie header value, e.g. `sid=<id>`. */
export async function loginAs(
  app: ReturnType<typeof buildApp>,
  user: Pick<TestUser, 'email' | 'password'>,
): Promise<string> {
  const res = await app.inject({
    method: 'POST',
    url: '/auth/login',
    payload: { email: user.email, password: user.password },
  });
  if (res.statusCode !== 200) throw new Error(`loginAs failed: ${res.statusCode} ${res.body}`);
  const cookie = res.cookies.find((c) => c.name === 'sid');
  if (!cookie) throw new Error('loginAs: no sid cookie');
  return `sid=${cookie.value}`;
}

/** Creates an API key through the repository; returns {id, name, key} (key is plaintext). */
export function createApiKeyFor(user: { id: number }, name = 'test key') {
  return createApiKey(user.id, { name });
}

/** Inserts a session row directly; `expiresInMs` may be negative for an already-expired session. */
export function createSessionFor(user: { id: number }, id: string, expiresInMs = 60_000) {
  return prisma.session.create({
    data: { id, userId: user.id, expiresAt: new Date(Date.now() + expiresInMs) },
  });
}

/** Inserts a group directly. */
export function createGroupRow(name: string) {
  return prisma.group.create({ data: { name } });
}

export function addToGroup(userId: number, groupId: number) {
  return prisma.groupMember.create({ data: { userId, groupId } });
}

/** Inserts a ProductGroupControl row; unspecified fields use schema defaults. */
export function setControl(
  productId: number,
  groupId: number,
  over: {
    memberControl?: 'NA' | 'Open' | 'Shown' | 'Mandatory';
    otherControl?: 'NA' | 'Open' | 'Shown' | 'Mandatory';
    entry?: boolean;
    canConfirm?: boolean;
    editBugs?: boolean;
  } = {},
) {
  return prisma.productGroupControl.create({ data: { productId, groupId, ...over } });
}
