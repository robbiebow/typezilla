import { prisma } from '../db';
import { NotFoundError, ValidationError } from '../errors';
import { listCustomFields } from '../repositories/customFieldRepository';
import { getSystemParameterValues } from '../repositories/systemParameterRepository';
import { getVisibleProductIds } from '../repositories/permissionRepository';
import {
  applyFieldFilters,
  toBugzillaField,
  toBugzillaProduct,
  wrapFields,
  wrapUsers,
} from '../routes/compatAdapters';
import { BugzillaWsError } from '../errors';

/** Bugzilla's reported server version (the compat layer pins the 5.2 contract). */
export const BUGZILLA_VERSION = '5.2';

/**
 * Bugzilla `GET /version` payload. `upgrade_notification` is present unless it
 * is `disabled` (the registry rejects any other suppressor).
 */
export async function getVersionInfo() {
  const { upgrade_notification: notification } = await getSystemParameterValues([
    'upgrade_notification',
  ]);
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
function parseFieldList(value: unknown): string[] | undefined {
  const names = parseNameList(value);
  const fields = names
    .flatMap((name) => name.split(','))
    .map((name) => name.trim())
    .filter((name) => name !== '');
  return fields.length > 0 ? fields : undefined;
}

/**
 * Bugzilla `GET /user`: look up users by `ids` and/or `names` (emails). With no
 * criteria it returns an empty set rather than the full directory. Honors
 * `include_fields`/`exclude_fields` projection like the other compat reads.
 */
/** Full Bugzilla 5.2 user shape: directory fields plus the user's group memberships. */
async function userShape(user: {
  id: number;
  email: string;
  realName: string | null;
  isActive: boolean;
}) {
  const memberships = await prisma.groupMember.findMany({
    where: { userId: user.id },
    include: { group: { select: { id: true, name: true, description: true } } },
  });
  const groups = memberships
    .map((m) => m.group)
    .sort((a, b) => (a.name < b.name ? -1 : a.name > b.name ? 1 : 0));
  return {
    id: user.id,
    name: user.email,
    email: user.email,
    real_name: user.realName ?? '',
    can_login: user.isActive,
    saved_reports: [],
    saved_searches: [],
    groups: groups.map((g) => ({ id: g.id, name: g.name, description: g.description ?? '' })),
    login_denied_text: '',
    email_enabled: true,
  };
}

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
    users: await Promise.all(
      users.map(async (user) => applyFieldFilters(await userShape(user), include, exclude)),
    ),
  };
}

export async function getUser(rawIdOrEmail: string, query: Record<string, unknown> = {}) {
  const raw = decodeURIComponent(rawIdOrEmail);
  const where = /^\d+$/.test(raw) ? { id: Number(raw) } : { email: raw };
  const found = await prisma.user.findUnique({ where });
  if (!found) throw new NotFoundError('user not found');
  const shape = await userShape(found);
  const include = parseFieldList(query.include_fields);
  const exclude = parseFieldList(query.exclude_fields);
  return wrapUsers(applyFieldFilters(shape, include, exclude));
}

export async function listBugFields() {
  return wrapFields((await listCustomFields()).map((field) => toBugzillaField(field)));
}

const productInclude = {
  components: { select: { id: true, name: true, defaultAssignee: true, isActive: true } },
  versions: { select: { id: true, name: true, isActive: true } },
  milestones: { select: { id: true, name: true, isActive: true, sortKey: true } },
  classification: { select: { id: true, name: true } },
} as const;

/** Reshapes a product row into the Bugzilla 5.2 product shape. */
function toBugzillaProductShape(product: Record<string, unknown>) {
  return {
    ...toBugzillaProduct(product),
    is_active: (product as { isOpen?: boolean }).isOpen === true,
  };
}

function parseCriteriaList(query: Record<string, unknown>) {
  const ids = parseIdList(query.ids);
  const names = parseNameList(query.names);
  const type = typeof query.type === 'string' && query.type !== '' ? query.type : undefined;
  return { ids, names, type };
}

/**
 * Bugzilla `Product.get`: one of `ids`/`names`/`type` must be set; with none,
 * the recorded 5.2 envelope (code 50) is returned.
 */
export async function listProducts(userId: number, query: Record<string, unknown>) {
  const { ids, names, type } = parseCriteriaList(query);
  if (ids.length === 0 && names.length === 0 && type === undefined) {
    throw new BugzillaWsError(
      50,
      'The function Product.get requires that you set one of the following parameters: ids, names, type',
    );
  }
  if (type !== undefined && !['accessible', 'enterable', 'selectable'].includes(type)) {
    throw new BugzillaWsError(50, `Unknown product type: ${type}`);
  }
  const visible = await getVisibleProductIds(userId);
  // `type` is a selector, not a filter on names: it narrows the visible set the
  // same way Product.get_accessible/enterable/selectable do (Typezilla's
  // accessible, enterable and selectable sets currently coincide).
  const criteria =
    ids.length > 0
      ? { id: { in: ids } }
      : names.length > 0
        ? { name: { in: names } }
        : { id: { in: visible } };
  const products = await prisma.product.findMany({
    where: { AND: [{ id: { in: visible } }, criteria] },
    include: productInclude,
    orderBy: { id: 'asc' },
  });
  const projected = products.map((p) => toBugzillaProductShape(p));
  const include = parseFieldList(query.include_fields);
  const exclude = parseFieldList(query.exclude_fields);
  return { products: projected.map((p) => applyFieldFilters(p, include, exclude)) };
}

export async function getProduct(
  userId: number,
  rawId: string,
  query: Record<string, unknown> = {},
) {
  const ids = await getVisibleProductIds(userId);
  const decoded = decodeURIComponent(rawId);
  const products = await prisma.product.findMany({
    where: {
      AND: [
        { id: { in: ids } },
        /^\d+$/.test(decoded) ? { id: Number(decoded) } : { name: decoded },
      ],
    },
    include: productInclude,
  });
  if (products.length === 0) throw new NotFoundError('product not found');
  const include = parseFieldList(query.include_fields);
  const exclude = parseFieldList(query.exclude_fields);
  return {
    products: products.map((p) => applyFieldFilters(toBugzillaProductShape(p), include, exclude)),
  };
}
