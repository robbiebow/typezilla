/**
 * Bugzilla 5.2 XML-RPC WebServices transport (M6 task 104).
 *
 * Envelopes and fault strings follow Bugzilla 5.2 `Bugzilla::WebService::Server`
 * at commit 276673a: faults are always HTTP 200 with a `<fault>` value, so the
 * route never surfaces an HTTP error for a protocol-level failure. Method
 * handlers call the shared services (bugService/authService) and the adapters'
 * Bugzilla field projection, keeping this file limited to the wire protocol,
 * dispatch, and the fault-code mapping.
 */
import type { AuthProvider } from '../auth';
import { prisma } from '../db';
import { NotFoundError } from '../errors';
import type { AuthUser } from '../repositories/authRepository';
import { applyFieldFilters } from '../routes/compatAdapters';
import {
  addComment as addBugComment,
  createBug,
  getBug,
  listComments as listBugComments,
  searchBugs,
  updateBug,
  type CompatQuery,
} from '../services/bugService';
import { authenticateCompat, createLoginToken } from '../services/authService';

export const BUGZILLA_VERSION = '5.2';

/** Bugzilla "You must log in before using this part of Bugzilla." */
export const FAULT_LOGIN_REQUIRED = {
  code: 410,
  string: 'You must log in before using this part of Bugzilla.',
};
/** Bugzilla "The login or password you entered is not valid." */
export const FAULT_INVALID_LOGIN = {
  code: 300,
  string: 'The login or password you entered is not valid.',
};

/** A method-level failure: the route wraps it in a 200 `<fault>` envelope. */
export class XmlRpcFaultError extends Error {
  readonly code: number;
  constructor(code: number, message: string) {
    super(message);
    this.name = 'XmlRpcFaultError';
    this.code = code;
  }
}

// ── XML encoding ─────────────────────────────────────────────────────────────

function escapeXml(value: string): string {
  return value.replace(
    /[&<>"']/g,
    (char) =>
      ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&apos;',
      })[char]!,
  );
}

function encodeValue(value: unknown): string {
  if (value === null || value === undefined) return '<value><nil/></value>';
  if (typeof value === 'string') return `<value><string>${escapeXml(value)}</string></value>`;
  if (typeof value === 'boolean') return `<value><boolean>${value ? 1 : 0}</boolean></value>`;
  if (typeof value === 'number') {
    return Number.isInteger(value)
      ? `<value><int>${value}</int></value>`
      : `<value><double>${value}</double></value>`;
  }
  if (Array.isArray(value)) {
    return `<value><array><data>${value.map(encodeValue).join('')}</data></array></value>`;
  }
  if (typeof value === 'object') {
    const members = Object.entries(value)
      .map(
        ([name, entry]) => `<member><name>${escapeXml(name)}</name>${encodeValue(entry)}</member>`,
      )
      .join('');
    return `<value><struct>${members}</struct></value>`;
  }
  throw new TypeError(`Unsupported XML-RPC value: ${typeof value}`);
}

const XML_HEADER = '<?xml version="1.0" encoding="UTF-8"?>';

export function encodeXmlRpcResult(value: unknown): string {
  return `${XML_HEADER}<methodResponse><params><param>${encodeValue(value)}</param></params></methodResponse>`;
}

export function encodeXmlRpcFault(code: number, message: string): string {
  return `${XML_HEADER}<methodResponse><fault>${encodeValue({ faultCode: code, faultString: message })}</fault></methodResponse>`;
}

// ── XML decoding (methodCall) ────────────────────────────────────────────────

interface XmlNode {
  name: string;
  children: XmlNode[];
  text: string;
}

function decodeEntities(value: string): string {
  return value.replace(/&(#x[0-9a-f]+|#\d+|lt|gt|amp|quot|apos);/gi, (entity, code: string) => {
    if (code === 'lt') return '<';
    if (code === 'gt') return '>';
    if (code === 'amp') return '&';
    if (code === 'quot') return '"';
    if (code === 'apos') return "'";
    const radix = code.startsWith('#x') ? 16 : 10;
    return String.fromCodePoint(Number.parseInt(code.slice(radix === 16 ? 2 : 1), radix));
  });
}

function parseXml(xml: string): XmlNode {
  const root: XmlNode = { name: '#document', children: [], text: '' };
  const stack = [root];
  const tokens = xml.match(/<\?[^?]*\?>|<!--[\s\S]*?-->|<[^>]+>|[^<]+/g) ?? [];
  for (const token of tokens) {
    const parent = stack[stack.length - 1]!;
    if (token.startsWith('<?') || token.startsWith('<!--')) continue;
    if (token.startsWith('</')) {
      const name = token.slice(2, -1).trim();
      if (stack.length === 1 || parent.name !== name)
        throw new Error(`Mismatched XML closing tag: ${name}`);
      stack.pop();
    } else if (token.startsWith('<')) {
      const selfClosing = token.endsWith('/>');
      const name = token
        .slice(1, selfClosing ? -2 : -1)
        .trim()
        .split(/\s/, 1)[0]!;
      const node: XmlNode = { name, children: [], text: '' };
      parent.children.push(node);
      if (!selfClosing) stack.push(node);
    } else {
      parent.text += decodeEntities(token);
    }
  }
  if (stack.length !== 1 || root.children.length !== 1) throw new Error('Invalid XML document');
  return root.children[0]!;
}

function requiredChild(node: XmlNode, name: string): XmlNode {
  const child = node.children.find((entry) => entry.name === name);
  if (!child) throw new Error(`Expected <${name}> in <${node.name}>`);
  return child;
}

function decodeValue(node: XmlNode): unknown {
  const typed = node.children[0];
  if (!typed) return node.text;
  switch (typed.name) {
    case 'string':
    case 'dateTime.iso8601':
    case 'base64':
      return typed.text;
    case 'int':
    case 'i4':
      return Number.parseInt(typed.text, 10);
    case 'double':
      return Number.parseFloat(typed.text);
    case 'boolean':
      return typed.text.trim() === '1';
    case 'nil':
      return null;
    case 'array':
      return requiredChild(typed, 'data').children.map((entry) => {
        if (entry.name !== 'value')
          throw new Error(`Expected <value> in array, got <${entry.name}>`);
        return decodeValue(entry);
      });
    case 'struct': {
      const result: Record<string, unknown> = {};
      for (const member of typed.children) {
        if (member.name !== 'member')
          throw new Error(`Expected <member> in struct, got <${member.name}>`);
        result[requiredChild(member, 'name').text] = decodeValue(requiredChild(member, 'value'));
      }
      return result;
    }
    default:
      throw new Error(`Unsupported XML-RPC value type: ${typed.name}`);
  }
}

export interface XmlRpcCall {
  method: string;
  params: Record<string, unknown>;
}

/** Decodes Bugzilla WebServices' single-struct `methodCall` calling convention. */
export function decodeXmlRpcCall(body: string): XmlRpcCall {
  let root: XmlNode;
  try {
    root = parseXml(body);
  } catch {
    throw new XmlRpcFaultError(400, 'The XML-RPC request could not be parsed.');
  }
  if (root.name !== 'methodCall')
    throw new XmlRpcFaultError(400, `Expected a methodCall, got ${root.name}.`);
  const method = requiredChild(root, 'methodName').text;
  const paramsNode = root.children.find((entry) => entry.name === 'params');
  const paramNodes = paramsNode?.children.filter((entry) => entry.name === 'param') ?? [];
  if (paramNodes.length === 0) return { method, params: {} };
  const struct = requiredChild(paramNodes[0]!, 'value').children.find(
    (entry) => entry.name === 'struct',
  );
  if (!struct) throw new XmlRpcFaultError(400, 'The parameters must be a single struct.');
  const params: Record<string, unknown> = {};
  for (const member of struct.children) {
    if (member.name !== 'member') continue;
    params[requiredChild(member, 'name').text] = decodeValue(requiredChild(member, 'value'));
  }
  return { method, params };
}

// ── method handlers ──────────────────────────────────────────────────────────

type Handler = (
  params: Record<string, unknown>,
  user: AuthUser | null,
  provider?: AuthProvider,
) => Promise<unknown> | unknown;

const stringArray = (value: unknown): string[] | undefined =>
  Array.isArray(value) ? value.map(String) : undefined;

const intArray = (value: unknown): number[] => (Array.isArray(value) ? value.map(Number) : []);

function loginRequired(user: AuthUser | null): AuthUser {
  if (!user) throw new XmlRpcFaultError(FAULT_LOGIN_REQUIRED.code, FAULT_LOGIN_REQUIRED.string);
  return user;
}

/** Viewer identity for login-exempt reads: id 0, no email. */
const ANONYMOUS: AuthUser = { id: 0, email: '' };

function utcOffset(date: Date): string {
  const minutes = -date.getTimezoneOffset();
  const sign = minutes < 0 ? '-' : '+';
  const abs = Math.abs(minutes);
  return `${sign}${String(Math.floor(abs / 60)).padStart(2, '0')}${String(abs % 60).padStart(2, '0')}`;
}

/** `dateTime.iso8601` at second precision (Bugzilla's XML-RPC timestamp form). */
const xmlRpcDate = (date: Date): string => date.toISOString().slice(0, 19);

function bugzillaTime(): Record<string, string> {
  const now = new Date();
  const shortName =
    new Intl.DateTimeFormat('en-US', { timeZoneName: 'short' })
      .formatToParts(now)
      .find((part) => part.type === 'timeZoneName')?.value ?? 'UTC';
  return {
    db_time: xmlRpcDate(now),
    web_time: xmlRpcDate(now),
    web_time_utc: xmlRpcDate(now),
    tz_name: Intl.DateTimeFormat().resolvedOptions().timeZone ?? 'UTC',
    tz_offset: utcOffset(now),
    tz_short_name: shortName,
  };
}

async function userLogin(
  params: Record<string, unknown>,
  provider?: AuthProvider,
): Promise<unknown> {
  const login =
    typeof params.login === 'string'
      ? params.login
      : typeof params.Bugzilla_login === 'string'
        ? params.Bugzilla_login
        : '';
  const password = typeof params.password === 'string' ? params.password : '';
  if (!login || !password) {
    throw new XmlRpcFaultError(50, 'The function requires a login and password argument.');
  }
  try {
    const { user } = await authenticateCompat({ login, password }, provider);
    return createLoginToken(user.id);
  } catch {
    throw new XmlRpcFaultError(FAULT_INVALID_LOGIN.code, FAULT_INVALID_LOGIN.string);
  }
}

async function userValidLogin(params: Record<string, unknown>): Promise<unknown> {
  const name = typeof params.login === 'string' ? params.login : '';
  if (!name) return false;
  const row = await prisma.user.findUnique({ where: { email: name }, select: { isActive: true } });
  return row?.isActive ?? false;
}

async function userGet(params: Record<string, unknown>, user: AuthUser | null): Promise<unknown> {
  const ids = intArray(params.ids);
  const names = stringArray(params.names) ?? [];
  if (!user) {
    if (ids.length > 0) {
      throw new XmlRpcFaultError(
        505,
        'Logged-out users cannot use the "ids" argument to this function to access any user information.',
      );
    }
    throw new XmlRpcFaultError(FAULT_LOGIN_REQUIRED.code, FAULT_LOGIN_REQUIRED.string);
  }
  const select = { id: true, email: true, realName: true, isActive: true } as const;
  const seen = new Set<number>();
  const users: Record<string, unknown>[] = [];
  for (const key of [...names, ...ids]) {
    const row =
      typeof key === 'string'
        ? await prisma.user.findUnique({ where: { email: key }, select })
        : await prisma.user.findUnique({ where: { id: key }, select });
    if (!row || seen.has(row.id)) continue;
    seen.add(row.id);
    users.push({
      id: row.id,
      name: row.email,
      email: row.email,
      real_name: row.realName ?? '',
      can_login: row.isActive,
    });
  }
  const include = stringArray(params.include_fields);
  const exclude = stringArray(params.exclude_fields);
  const projected =
    include || exclude ? users.map((u) => applyFieldFilters(u, include, exclude)) : users;
  return { users: projected };
}

async function bugGet(params: Record<string, unknown>, user: AuthUser | null): Promise<unknown> {
  const ids = intArray(params.ids);
  if (!Array.isArray(params.ids)) {
    throw new XmlRpcFaultError(
      50,
      'The function requires a ids argument, and that argument was not set.',
    );
  }
  const permissive = params.permissive === true;
  const include = stringArray(params.include_fields);
  const exclude = stringArray(params.exclude_fields);
  const bugs: Record<string, unknown>[] = [];
  const faults: Record<string, unknown>[] = [];
  for (const id of ids) {
    try {
      const {
        bugs: [bug],
      } = await getBug(user ?? ANONYMOUS, String(id), {});
      // Bugzilla reports an unresolved bug's resolution as '', not null.
      if (bug.resolution === null) bug.resolution = '';
      bugs.push(
        include || exclude
          ? (applyFieldFilters(bug, include, exclude) as Record<string, unknown>)
          : bug,
      );
    } catch (err) {
      if (!(err instanceof NotFoundError)) throw err;
      if (permissive) {
        faults.push({ id, faultCode: 101, faultString: `Bug #${id} does not exist.` });
      } else {
        throw new XmlRpcFaultError(101, `Bug #${id} does not exist.`);
      }
    }
  }
  return { bugs, faults };
}

async function bugSearch(params: Record<string, unknown>, user: AuthUser | null): Promise<unknown> {
  const query: CompatQuery = {};
  if (typeof params.summary === 'string') query.summary = params.summary;
  const include = stringArray(params.include_fields);
  if (include) query.include_fields = include.join(',');
  // `Bug.search` never carries `total_matches`; `faults` is always present.
  const { bugs } = await searchBugs(user?.id ?? 0, query);
  return { bugs, faults: [] };
}

async function bugUpdate(params: Record<string, unknown>, user: AuthUser | null): Promise<unknown> {
  const caller = loginRequired(user);
  if (!Array.isArray(params.ids)) {
    throw new XmlRpcFaultError(
      50,
      'The function requires a ids argument, and that argument was not set.',
    );
  }
  const bugs: Record<string, unknown>[] = [];
  for (const id of intArray(params.ids)) {
    const {
      bugs: [updated],
    } = await updateBug(caller, String(id), params);
    bugs.push(updated);
  }
  return { bugs };
}

async function bugAddComment(
  params: Record<string, unknown>,
  user: AuthUser | null,
): Promise<unknown> {
  const caller = loginRequired(user);
  if (typeof params.id !== 'number' && typeof params.id !== 'string') {
    throw new XmlRpcFaultError(50, 'The function requires an id argument.');
  }
  return addBugComment(caller, String(params.id), {
    comment: params.comment,
    ...(params.is_private !== undefined && { is_private: params.is_private }),
  });
}

async function bugComments(
  params: Record<string, unknown>,
  user: AuthUser | null,
): Promise<unknown> {
  const caller = loginRequired(user);
  if (!Array.isArray(params.ids)) {
    throw new XmlRpcFaultError(
      50,
      'The function requires a ids argument, and that argument was not set.',
    );
  }
  const include = stringArray(params.include_fields);
  const exclude = stringArray(params.exclude_fields);
  const bugs: Record<string, unknown> = {};
  for (const id of intArray(params.ids)) {
    const { bugs: wrapped } = await listBugComments(caller, String(id));
    const entry = wrapped[String(id)] as { comments: Record<string, unknown>[] };
    bugs[String(id)] =
      include || exclude
        ? {
            comments: entry.comments.map((comment) => applyFieldFilters(comment, include, exclude)),
          }
        : entry;
  }
  return { bugs, comments: {} };
}

async function bugCreate(params: Record<string, unknown>, user: AuthUser | null): Promise<unknown> {
  const caller = loginRequired(user);
  return createBug(caller, params);
}

const methods: Record<string, Handler> = {
  'Bugzilla.version': () => ({ version: BUGZILLA_VERSION }),
  'Bugzilla.timezone': () => ({ timezone: utcOffset(new Date()) }),
  'Bugzilla.time': (_params, user) => {
    loginRequired(user);
    return bugzillaTime();
  },
  'User.login': (params, _user, provider) => userLogin(params, provider),
  'User.valid_login': (params, user) => {
    loginRequired(user);
    return userValidLogin(params);
  },
  'User.get': (params, user) => userGet(params, user),
  'User.logout': (_params, user) => {
    loginRequired(user);
    return '';
  },
  'Bug.get': (params, user) => bugGet(params, user),
  'Bug.search': (params, user) => bugSearch(params, user),
  'Bug.update': (params, user) => bugUpdate(params, user),
  'Bug.add_comment': (params, user) => bugAddComment(params, user),
  'Bug.comments': (params, user) => bugComments(params, user),
  'Bug.create': (params, user) => bugCreate(params, user),
};

/** Runs one XML-RPC method against the shared services; protocol failures throw `XmlRpcFaultError`. */
export async function dispatchXmlRpc(
  method: string,
  params: Record<string, unknown>,
  user: AuthUser | null,
  provider?: AuthProvider,
): Promise<unknown> {
  const handler = methods[method];
  if (!handler) throw new XmlRpcFaultError(400, `No such function: ${method}.`);
  return handler(params, user, provider);
}
