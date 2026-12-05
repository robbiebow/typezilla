/**
 * Focused tests for the LDAP client seam (`src/auth/ldapClient.ts`) against a
 * stub LDAP v3 server speaking standard BER on a local TCP socket.
 *
 * Reviewer warning: `bind` cached its authenticated connection in a single
 * `boundConnections` slot keyed by (url, dn), so concurrent authentications for
 * the same identity could close or steal each other's connection and the
 * unmatched `search` would silently fall back to an *anonymous* connection —
 * reading directory attributes unbound. The concurrency test below runs two
 * bind+search pairs at once and requires every search to run on the connection
 * its own bind authenticated.
 */
import { createServer, type Server, type Socket } from 'node:net';
import { afterEach, describe, expect, it } from 'vitest';
import { bind, search } from '../../src/auth/ldapClient';

// --- minimal BER helpers (server side of the wire) -------------------------

interface Tlv {
  tag: number;
  content: Buffer;
  size: number;
}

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

function parseChildren(buf: Buffer): Tlv[] {
  const out: Tlv[] = [];
  let rest = buf;
  while (rest.length > 0) {
    const child = parseTlv(rest);
    if (!child) throw new Error('truncated BER encoding');
    out.push(child);
    rest = rest.subarray(child.size);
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

const octetString = (value: string): Buffer => tlv(0x04, Buffer.from(value, 'utf8'));
const enumerated = (value: number): Buffer => tlv(0x0a, Buffer.from([value]));

function ldapMessage(messageIdContent: Buffer, operation: Buffer): Buffer {
  return tlv(0x30, Buffer.concat([tlv(0x02, messageIdContent), operation]));
}

function ldapResult(tag: number, code: number): Buffer {
  return tlv(tag, Buffer.concat([enumerated(code), octetString(''), octetString('')]));
}

// --- stub LDAP server ------------------------------------------------------

interface SearchEvent {
  connection: number;
  dn: string;
  /** The DN this connection had bound as when the search arrived, or null. */
  boundAs: string | null;
}

interface StubLdap {
  url: string;
  searches: SearchEvent[];
  close: () => Promise<void>;
}

const ENTRY_DN = 'uid=jdoe@example.com,ou=people,dc=example,dc=com';
const MAIL_VALUE = 'jdoe@example.com';

function startStubLdap(): Promise<StubLdap> {
  const searches: SearchEvent[] = [];
  const sockets = new Set<Socket>();
  let nextConnection = 0;

  const server: Server = createServer((socket) => {
    nextConnection += 1;
    const connection = nextConnection;
    let boundAs: string | null = null;
    let buffered = Buffer.alloc(0);
    sockets.add(socket);
    socket.on('close', () => sockets.delete(socket));
    socket.on('data', (chunk: Buffer) => {
      buffered = Buffer.concat([buffered, chunk]);
      for (;;) {
        const message = parseTlv(buffered);
        if (!message) return;
        buffered = buffered.subarray(message.size);
        const [messageId, operation] = parseChildren(message.content);
        const echoId = messageId!.content;
        if (operation!.tag === 0x60) {
          // BindRequest: version, name, authentication.
          boundAs = parseChildren(operation!.content)[1]!.content.toString('utf8');
          socket.write(ldapMessage(echoId, ldapResult(0x61, 0)));
        } else if (operation!.tag === 0x63) {
          // SearchRequest: baseObject first; refuse unbound searches like real servers.
          searches.push({
            connection,
            dn: parseChildren(operation!.content)[0]!.content.toString('utf8'),
            boundAs,
          });
          if (boundAs === null) {
            socket.write(ldapMessage(echoId, ldapResult(0x65, 4)));
          } else {
            const attributes = tlv(
              0x30,
              tlv(0x30, Buffer.concat([octetString('mail'), tlv(0x31, octetString(MAIL_VALUE))])),
            );
            const entry = tlv(0x64, Buffer.concat([octetString(ENTRY_DN), attributes]));
            socket.write(ldapMessage(echoId, entry));
            socket.write(ldapMessage(echoId, ldapResult(0x65, 0)));
          }
        }
      }
    });
  });

  return new Promise((resolve) => {
    server.listen(0, '127.0.0.1', () => {
      const address = server.address();
      if (address === null || typeof address === 'string') throw new Error('expected a TCP port');
      resolve({
        url: `ldap://127.0.0.1:${address.port}`,
        searches,
        close: () =>
          new Promise<void>((done) => {
            for (const socket of sockets) socket.destroy();
            server.close(() => done());
          }),
      });
    });
  });
}

describe('ldapClient bind/search pairing (stub LDAP server)', () => {
  let stub: StubLdap | undefined;

  afterEach(async () => {
    await stub?.close();
    stub = undefined;
  });

  it('runs the search as the identity the preceding bind authenticated', async () => {
    const ldap = await startStubLdap();
    stub = ldap;

    await bind(ldap.url, ENTRY_DN, 'password123');
    const entries = await search(ldap.url, ENTRY_DN, ['mail', 'memberOf']);

    expect(entries).toEqual([{ mail: MAIL_VALUE }]);
    expect(ldap.searches).toEqual([{ connection: 1, dn: ENTRY_DN, boundAs: ENTRY_DN }]);
  });

  it('never runs a search on an anonymous connection while concurrent binds share a (url, dn)', async () => {
    const ldap = await startStubLdap();
    stub = ldap;

    // Two authentications for the same directory identity at once: each search
    // must reuse the connection its own bind authenticated.
    const pair = async () => {
      await bind(ldap.url, ENTRY_DN, 'password123');
      return search(ldap.url, ENTRY_DN, ['mail']);
    };
    const [first, second] = await Promise.all([pair(), pair()]);

    expect(first).toEqual([{ mail: MAIL_VALUE }]);
    expect(second).toEqual([{ mail: MAIL_VALUE }]);
    expect(ldap.searches.map((event) => event.boundAs)).toEqual([ENTRY_DN, ENTRY_DN]);
    expect(new Set(ldap.searches.map((event) => event.connection)).size).toBe(2);
  });

  it('serves both searches as bound when two binds complete before either search runs', async () => {
    const ldap = await startStubLdap();
    stub = ldap;

    // The vulnerable interleaving: both binds finish before either search
    // consumes its connection. Every search must still run as the bound user,
    // never on an anonymous fallback connection.
    await Promise.all([
      bind(ldap.url, ENTRY_DN, 'password123'),
      bind(ldap.url, ENTRY_DN, 'password123'),
    ]);
    const [first, second] = await Promise.all([
      search(ldap.url, ENTRY_DN, ['mail']),
      search(ldap.url, ENTRY_DN, ['mail']),
    ]);

    expect(first).toEqual([{ mail: MAIL_VALUE }]);
    expect(second).toEqual([{ mail: MAIL_VALUE }]);
    expect(ldap.searches.map((event) => event.boundAs)).toEqual([ENTRY_DN, ENTRY_DN]);
    expect(new Set(ldap.searches.map((event) => event.connection)).size).toBe(2);
  });
});
