/**
 * Test-only XML-RPC codec and fixture loader for the Bugzilla 5.2 replay.
 * Production transport code must not import from this file.
 */
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

export interface XmlRpcFault {
  code: number;
  string: string;
}

export interface XmlRpcCase {
  name: string;
  method: string;
  params?: Record<string, unknown>;
  /** `credentials` adds Bugzilla_login/Bugzilla_password to the request struct. */
  auth: 'none' | 'credentials';
  expect:
    | { mode: 'exact' | 'subset'; result: unknown; fault?: never }
    | { fault: XmlRpcFault; result?: never; mode?: never };
}

export interface XmlRpcFixture {
  name: string;
  seed: string;
  provenance: 'recorded' | 'authored';
  cases: XmlRpcCase[];
}

export type XmlRpcResponse = { result: unknown } | { fault: XmlRpcFault };

export function loadXmlRpcFixtures(dir: string): XmlRpcFixture[] {
  return readdirSync(dir)
    .filter((file) => file.endsWith('.json'))
    .sort()
    .map((file) => JSON.parse(readFileSync(join(dir, file), 'utf8')) as XmlRpcFixture);
}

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
  throw new TypeError(`Unsupported XML-RPC fixture value: ${typeof value}`);
}

/** Serializes the single-struct calling convention used by Bugzilla WebServices. */
export function encodeXmlRpcCall(method: string, params: Record<string, unknown>): string {
  return `<?xml version="1.0" encoding="UTF-8"?><methodCall><methodName>${escapeXml(method)}</methodName><params><param>${encodeValue(params)}</param></params></methodCall>`;
}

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

/** Minimal strict XML parser for the protocol subset emitted by XML-RPC. */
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
  if (stack.length !== 1 || root.children.length !== 1) throw new Error('Invalid XML-RPC document');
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
      throw new Error(`Unsupported XML-RPC response type: ${typed.name}`);
  }
}

/** Decodes a methodResponse and normalizes faultCode/faultString for fixture assertions. */
export function decodeXmlRpcResponse(xml: string): XmlRpcResponse {
  const root = parseXml(xml);
  if (root.name !== 'methodResponse') throw new Error(`Expected methodResponse, got ${root.name}`);
  const faultNode = root.children.find((entry) => entry.name === 'fault');
  if (faultNode) {
    const fault = decodeValue(requiredChild(faultNode, 'value')) as Record<string, unknown>;
    return { fault: { code: Number(fault.faultCode), string: String(fault.faultString) } };
  }
  const params = requiredChild(root, 'params');
  const param = requiredChild(params, 'param');
  return { result: decodeValue(requiredChild(param, 'value')) };
}

const VOLATILE_KEYS = new Set([
  'token',
  'update_token',
  'creation_time',
  'last_change_time',
  'last_seen',
  'last_audit_time',
  'db_time',
  'web_time',
  'web_time_utc',
  'when',
]);
const XML_RPC_TIMESTAMP = /^\d{8}T\d{2}:\d{2}:\d{2}$/;

/** Replaces session tokens and timestamps on both expected and actual results. */
export function normalizeXmlRpcVolatile(value: unknown, key?: string): unknown {
  if (key !== undefined && VOLATILE_KEYS.has(key)) return '<volatile>';
  if (typeof value === 'string' && XML_RPC_TIMESTAMP.test(value)) return '<volatile>';
  if (Array.isArray(value)) return value.map((entry) => normalizeXmlRpcVolatile(entry));
  if (value !== null && typeof value === 'object') {
    return Object.fromEntries(
      Object.entries(value).map(([entryKey, entry]) => [
        entryKey,
        normalizeXmlRpcVolatile(entry, entryKey),
      ]),
    );
  }
  return value;
}
