import { prisma } from '../db';
import { NotFoundError, ValidationError } from '../errors';
import { listCustomFields } from '../repositories/customFieldRepository';
import { getSystemParameterValues } from '../repositories/systemParameterRepository';
import { getVisibleProductIds } from '../repositories/permissionRepository';
import { applyFieldFilters, toBugzillaField, toBugzillaUser, wrapFields, wrapUsers } from '../routes/compatAdapters';

/** Bugzilla's reported server version (the compat layer pins the 5.2 contract). */
export const BUGZILLA_VERSION = '5.2';

/**
 * Bugzilla `GET /version` payload. `upgrade_notification` is present unless it
 * is `disabled` (the registry rejects any other suppressor).
 */
export async function getVersionInfo() {
  const { upgrade_notification: notification } = await getSystemParameterValues(['upgrade_notification']);
  return {
    version: BUGZILLA_VERSION,
    ...(notification !== 'disabled' ? { upgrade_notification: notification } : {}),
  };
}

/** Normalizes a REST query value (single or repeated) into a list of bug/user ids. */
function parseIdList(value: unknown): number[] {
  if (value === undefined) return [];
  const list = Array.isArray(value) ? value : [value];
  return list
    .filter((entry): entry is string => typeof entry === 'string')
    .map((entry) => {
      if (!/^\d+$/.test(entry)) throw new ValidationError('ids must be positive integers');
      return Number(entry);
    });
}

/** Normalizes a REST query value (single or repeated) into a list of names. */
function parseNameList(value: unknown): string[] {
  if (value === undefined) return [];
  const list = Array.isArray(value) ? value : [value];
  return list.filter((entry): entry is string => typeof entry === 'string');
}

/** Normalizes a REST query value (single or repeated) into a field list. */
function parseFieldList(value: unknown): string[] {
  const names = parseNameList(value);
  return names.flatMap((name) => name.split(',')).map((name) => name.trim()).filter((name) => name !== '');
}

/**
 * Bugzilla `GET /user`: look up users by `ids` and/or `names` (emails). With no
 * criteria it returns an empty set rather than the full directory. Honors
 * `include_fields`/`exclude_fields` projection like the other compat reads.
 */
export async function getUsers(query: Record<string, unknown>) {
  const ids = parseIdList(query.ids);
  const names = parseNameList(query.names);
  if (ids.length === 0 && names.length === 0) return { users: [] };
  const users = await prisma.user.findMany({
    where: {
      ...(ids.length > 0 ? { id: { in: ids } } : {}),
      ...(names.length > 0 ? { email: { in: names } } : {}),
    },
    orderBy: { id: 'asc' },
  });
  const include = parseFieldList(query.include_fields);
  const exclude = parseFieldList(query.exclude_fields);
  return {
    users: users.map((user) =>
      applyFieldFilters(toBugzillaUser({ ...user, real_name: user.realName }), include, exclude),
    ),
  };
}

export async function getUser(rawIdOrEmail: string) {
  const raw = decodeURIComponent(rawIdOrEmail);
  const where = /^\d+$/.test(raw) ? { id: Number(raw) } : { email: raw };
  const found = await prisma.user.findUnique({
    where,
    select: { id: true, email: true, realName: true, isActive: true },
  });
  if (!found) throw new NotFoundError('user not found');
  return wrapUsers(toBugzillaUser({ ...found, real_name: found.realName }));
}

export async function listBugFields() {
  return wrapFields((await listCustomFields()).map((field) => toBugzillaField(field)));
}

const productInclude = {
  components: { select: { id: true, name: true, defaultAssignee: true, isActive: true } },
  versions: { select: { id: true, name: true, isActive: true } },
  milestones: { select: { id: true, name: true, isActive: true, sortkey: true } },
  classification: { select: { id: true, name: true } },
} as const;

export async function listProducts(userId: number) {
  const ids = await getVisibleProductIds(userId);
  const products = await prisma.product.findMany({ where: { id: { in: ids } }, include: productInclude, orderBy: { id: 'asc' } });
  return { products };
}

export async function getProduct(userId: number, rawId: string) {
  const ids = await getVisibleProductIds(userId);
  const decoded = decodeURIComponent(rawId);
  const products = await prisma.product.findMany({
    where: { AND: [{ id: { in: ids } }, /^\d+$/.test(decoded) ? { id: Number(decoded) } : { name: decoded }] },
    include: productInclude,
  });
  if (products.length === 0) throw new NotFoundError('product not found');
  return { products };
}
