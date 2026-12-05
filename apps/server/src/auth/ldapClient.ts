/**
 * Minimal LDAP v3 client seam used by the LDAP auth provider.
 *
 * The provider calls `bind(url, dn, password)` to verify credentials and then
 * `search(url, dn, attributes)` to read the entry's attributes. `bind` keeps its
 * authenticated connection open so the following `search` runs as the bound
 * user (many servers refuse anonymous searches); `search` closes the connection
 * afterwards. Pending bound connections are queued FIFO per (url, dn) so
 * concurrent authentications for the same identity never close or steal each
 * other's connection. A `search` without a preceding `bind` falls back to an
 * anonymous connection.
 */
import { connect as tcpConnect, type Socket } from 'node:net';
import { connect as tlsConnect, type TLSSocket } from 'node:tls';

const LDAP_TIMEOUT_MS = 10_000;
const BIND_REQUEST = 0x60;
const BIND_RESPONSE = 0x61;
const SEARCH_REQUEST = 0x63;
const SEARCH_ENTRY = 0x64;
const SEARCH_DONE = 0x65;
const EXTENDED_REQUEST = 0x77;
const EXTENDED_RESPONSE = 0x78;
/** RFC 4511 StartTLS extended operation OID. */
const START_TLS_OID = '1.3.6.1.4.1.1466.20037';

interface Tlv {
  tag: number;
  content: Buffer;
  size: number;
}

/** Parses one TLV at the start of `buf`, or null when the buffer is incomplete. */
function parseTlv(buf: Buffer): Tlv | null {
  if (buf.length < 2) return null;
  const tag = buf[0]!;
  let offset = 1;
  let length = buf[offset]!;
  offset += 1;
  if (length & 0x80) {
    const byteCount = length & 0x7f;
    if (byteCount === 0 || byteCount > 4) throw new Error('unsupported BER length encoding');
    if (buf.length < offset + byteCount) return null;
    length = 0;
    for (let i = 0; i < byteCount; i += 1) length = length * 256 + buf[offset + i]!;
    offset += byteCount;
  }
  if (buf.length < offset + length) return null;
  return { tag, content: buf.subarray(offset, offset + length), size: offset + length };
}

/** Parses a buffer of concatenated TLVs into its children. */
function parseChildren(buf: Buffer): Tlv[] {
  const out: Tlv[] = [];
  let rest = buf;
  while (rest.length > 0) {
    const tlv = parseTlv(rest);
    if (!tlv) throw new Error('truncated BER encoding');
    out.push(tlv);
    rest = rest.subarray(tlv.size);
  }
  return out;
}

function encodeLength(length: number): Buffer {
  if (length < 0x80) return Buffer.from([length]);
  const bytes: number[] = [];
  for (let n = length; n > 0; n = Math.floor(n / 256)) bytes.unshift(n % 256);
  return Buffer.from([0x80 | bytes.length, ...bytes]);
}

function tlv(tag: number, content: Buffer): Buffer {
  return Buffer.concat([Buffer.from([tag]), encodeLength(content.length), content]);
}

function integer(value: number): Buffer {
  const bytes: number[] = [value & 0x7f];
  for (let n = value >> 7; n > 0; n >>= 7) bytes.unshift((n & 0x7f) | 0x80);
  return tlv(0x02, Buffer.from(bytes));
}

/** BER ENUMERATED: a small non-negative integer. */
const enumerated = (value: number): Buffer => tlv(0x0a, Buffer.from([value]));

const octetString = (value: string): Buffer => tlv(0x04, Buffer.from(value, 'utf8'));

function ldapMessage(messageId: number, operation: Buffer): Buffer {
  return tlv(0x30, Buffer.concat([integer(messageId), operation]));
}

function resultCode(response: Tlv): number {
  const code = parseChildren(response.content)[0];
  if (!code || code.tag !== 0x0a || code.content.length === 0) {
    throw new Error('malformed LDAP response');
  }
  let value = 0;
  for (const byte of code.content) value = value * 256 + byte;
  return value;
}

class Connection {
  private buffered = Buffer.alloc(0);
  private readonly waiters: Array<(message: Tlv) => void> = [];
  private failure: Error | null = null;

  private constructor(private socket: Socket | TLSSocket) {
    this.attach(socket);
  }

  private attach(socket: Socket | TLSSocket): void {
    this.socket = socket;
    socket.on('data', (chunk) => {
      this.buffered = Buffer.concat([this.buffered, chunk]);
      this.drain();
    });
    socket.on('error', (err: Error) => this.failAll(err));
    socket.on('close', () => this.failAll(new Error('LDAP connection closed')));
    socket.setTimeout(LDAP_TIMEOUT_MS, () => this.failAll(new Error('LDAP request timed out')));
  }

  /** Opens a connection; `startTls` upgrades a plain `ldap://` connection before any bind. */
  static async open(url: string, startTls = false): Promise<Connection> {
    const parsed = new URL(url);
    const host = parsed.hostname;
    const secure = parsed.protocol === 'ldaps:';
    const port = Number(parsed.port || (secure ? 636 : 389));
    const conn = await new Promise<Connection>((resolve, reject) => {
      const socket = secure
        ? tlsConnect({ host, port, servername: host })
        : tcpConnect({ host, port });
      const connection = new Connection(socket);
      socket.once(secure ? 'secureConnect' : 'connect', () => resolve(connection));
      socket.once('error', reject);
    });
    if (startTls && !secure) {
      try {
        await conn.upgradeToTls(host);
      } catch (err) {
        conn.close();
        throw err;
      }
    }
    return conn;
  }

  /** RFC 4511 StartTLS: extended request, then wrap the same socket in TLS (certificate verified). */
  private async upgradeToTls(host: string): Promise<void> {
    this.write(
      ldapMessage(1, tlv(EXTENDED_REQUEST, tlv(0x80, Buffer.from(START_TLS_OID, 'utf8')))),
    );
    const response = await this.read();
    if (response.tag !== EXTENDED_RESPONSE || resultCode(response) !== 0)
      throw new Error('LDAP StartTLS failed');
    const plain = this.socket;
    plain.removeAllListeners();
    plain.on('error', () => undefined);
    const secured = tlsConnect({ socket: plain, servername: host });
    await new Promise<void>((resolve, reject) => {
      secured.once('secureConnect', () => resolve());
      secured.once('error', reject);
    });
    this.buffered = Buffer.alloc(0);
    this.attach(secured);
  }

  private drain(): void {
    while (this.waiters.length > 0) {
      const message = parseTlv(this.buffered);
      if (!message) return;
      this.buffered = this.buffered.subarray(message.size);
      // LDAPMessage ::= SEQUENCE { messageID, protocolOp }; callers await the protocolOp.
      const [, protocolOp] = parseChildren(message.content);
      this.waiters.shift()!(protocolOp ?? message);
    }
  }

  private failAll(err: Error): void {
    if (this.failure) return;
    this.failure = err;
    this.socket.destroy();
    while (this.waiters.length > 0)
      this.waiters.shift()!({ tag: -1, content: Buffer.alloc(0), size: 0 });
  }

  write(message: Buffer): void {
    this.socket.write(message);
  }

  read(): Promise<Tlv> {
    return new Promise<Tlv>((resolve, reject) => {
      if (this.failure) return reject(this.failure);
      this.waiters.push((message) =>
        message.tag === -1 ? reject(this.failure!) : resolve(message),
      );
      this.drain();
    });
  }

  close(): void {
    this.socket.removeAllListeners('timeout');
    this.socket.setTimeout(0);
    this.socket.destroy();
    this.failAll(new Error('LDAP connection closed'));
  }
}

/** Bound connections awaiting their matching `search`, FIFO per (url, dn). */
const boundConnections = new Map<string, Connection[]>();
const cacheKey = (url: string, dn: string) => `${url}|${dn}`;

/** Binds (authenticates) as `dn` on the LDAP server at `url`. */
export async function bind(
  url: string,
  dn: string,
  password: string,
  options: { startTls?: boolean } = {},
): Promise<void> {
  const conn = await Connection.open(url, options.startTls === true);
  try {
    const request = tlv(
      BIND_REQUEST,
      Buffer.concat([integer(3), octetString(dn), tlv(0x80, Buffer.from(password, 'utf8'))]),
    );
    conn.write(ldapMessage(1, request));
    const response = await conn.read();
    if (response.tag !== BIND_RESPONSE || resultCode(response) !== 0) {
      throw new Error('LDAP bind failed');
    }
    // Handed to (and closed by) the matching `search`.
    const key = cacheKey(url, dn);
    const pending = boundConnections.get(key) ?? [];
    pending.push(conn);
    boundConnections.set(key, pending);
  } catch (err) {
    conn.close();
    throw err;
  }
}

/** Closes (without searching) the oldest pending bound connection for (url, dn). */
export function unbind(url: string, dn: string): void {
  const key = cacheKey(url, dn);
  const pending = boundConnections.get(key);
  pending?.shift()?.close();
  if (pending?.length === 0) boundConnections.delete(key);
}

/** Reads `attributes` from the entry at `dn`, reusing the connection `bind` opened. */
export async function search(
  url: string,
  dn: string,
  attributes: string[],
): Promise<Array<Record<string, unknown>>> {
  const key = cacheKey(url, dn);
  const pending = boundConnections.get(key);
  const conn = pending?.shift() ?? (await Connection.open(url));
  if (pending?.length === 0) boundConnections.delete(key);
  try {
    const filter = tlv(0x87, Buffer.from('objectClass', 'utf8')); // present filter: (objectClass=*)
    const attributeList = tlv(0x30, Buffer.concat(attributes.map(octetString)));
    const request = tlv(
      SEARCH_REQUEST,
      Buffer.concat([
        octetString(dn),
        enumerated(0), // scope: base object
        enumerated(0), // deref aliases: never
        integer(0), // size limit: none
        integer(0), // time limit: none
        tlv(0x01, Buffer.from([0])), // typesOnly: false
        filter,
        attributeList,
      ]),
    );
    conn.write(ldapMessage(2, request));
    const entries: Array<Record<string, unknown>> = [];
    for (;;) {
      const message = await conn.read();
      if (message.tag === SEARCH_ENTRY) {
        // SearchResultEntry: objectName, then a SEQUENCE of PartialAttribute.
        const [, attributeSet] = parseChildren(message.content);
        const entry: Record<string, unknown> = {};
        for (const attribute of parseChildren(attributeSet?.content ?? Buffer.alloc(0))) {
          const [type, values] = parseChildren(attribute.content);
          const vals = parseChildren(values?.content ?? Buffer.alloc(0)).map((v) =>
            v.content.toString('utf8'),
          );
          const attributeName = type!.content.toString('utf8');
          entry[attributeName] = vals.length === 1 ? vals[0] : vals;
        }
        entries.push(entry);
      } else if (message.tag === SEARCH_DONE) {
        if (resultCode(message) !== 0) throw new Error('LDAP search failed');
        return entries;
      } else {
        throw new Error(`unexpected LDAP message tag 0x${message.tag.toString(16)}`);
      }
    }
  } finally {
    conn.close();
  }
}
