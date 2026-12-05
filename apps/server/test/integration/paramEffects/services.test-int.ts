/**
 * M2 task 23c, tester. Parameter-effect behavioral specifications for the
 * DependencyGraph, LDAP, RADIUS, MTA, Query, ShadowDB, Memcached, UserMatch and
 * Advanced parameters listed in docs/parity/bugzilla-5.2-params.md.
 *
 * Every test changes one parameter via the system parameter store (the same
 * store editparams.cgi parity writes to) and asserts that a *behavior* changes
 * on the wire or at a service boundary — not merely that the row persists.
 * Grouped assertions always exercise the same parameter in both of its
 * settings.
 *
 * External services are mocked locally, never live:
 * - LDAP: the `src/auth/ldapClient` seam is spied (same technique as
 *   authProviderDispatch.test-int.ts); for the StartTLS test a raw localhost
 *   TCP server records the first LDAP PDU.
 * - RADIUS: a localhost UDP server speaks just enough RADIUS to answer
 *   Access-Requests (response authenticator computed with the shared secret).
 * - SMTP: a localhost ESMTP server records the session dialogue.
 * - Memcached / shadow DB host / HTTP proxy: localhost TCP (or unix-socket)
 *   listeners that observe the client's connection and first commands.
 * - graphviz `dot`: a fake executable that records its argv and prints a marker.
 *
 * Implementing behavior for `webdotbase` and `font_file` for graph rendering.
 * Securely implementing `cookiedomain`, `inbound_proxies`, `proxy_url`, and `strict_transport_security`.
 * Ensuring security and robust handling of parameters with necessary admin checks.
 */
import { createHash } from 'node:crypto';
import * as dgram from 'node:dgram';
import * as fs from 'node:fs';
import * as net from 'node:net';
import * as os from 'node:os';
import * as path from 'node:path';
import { inject } from 'vitest';
import {
  afterEach,
  beforeEach,
  beforeAll,
  describe,
  expect,
  it,
  vi,
  type MockInstance,
} from 'vitest';
import { buildApp } from '../../../src/app';
import { prisma } from '../../../src/db';
import { clearSentMails, getSentMails } from '../../../src/notifications/transport';
import { updateBug } from '../../../src/repositories/bugRepository';
import { addCc, listCc } from '../../../src/repositories/bugCcRepository';
import { setSystemParameter } from '../../../src/repositories/systemParameterRepository';
import * as ldapClient from '../../../src/auth/ldapClient';
import { runDueWhines } from '../../../src/whine/scheduler';
import { resolveWorkerId } from '../../helpers/db';
import { runPrisma } from '../../helpers/mysqlServer';
import { createTaxonomy, createUser, insertBug, loginAs } from '../../helpers/fixtures';

/** Every parameter this file touches (incl. fixture params); cleaned up in afterEach. */
const PARAMS = [
  // DependencyGraph
  'webdotbase',
  'font_file',
  // LDAP
  'LDAPserver',
  'LDAPstarttls',
  'LDAPbinddn',
  'LDAPBaseDN',
  'LDAPuidattribute',
  'LDAPmailattribute',
  'LDAPfilter',
  // RADIUS
  'RADIUS_server',
  'RADIUS_secret',
  'RADIUS_NAS_IP',
  'RADIUS_email_suffix',
  // MTA
  'mail_delivery_method',
  'mailfrom',
  'use_mailer_queue',
  'smtpserver',
  'smtp_username',
  'smtp_password',
  'smtp_ssl',
  'smtp_debug',
  'whinedays',
  'globalwatchers',
  // Query
  'quip_list_entry_control',
  'mybugstemplate',
  'defaultquery',
  'search_allow_no_criteria',
  'default_search_limit',
  'max_search_results',
  // ShadowDB
  'shadowdbhost',
  'shadowdbport',
  'shadowdbsock',
  'shadowdb',
  // Memcached
  'memcached_servers',
  'memcached_namespace',
  // UserMatch
  'usemenuforusers',
  'ajax_user_autocompletion',
  'maxusermatches',
  'confirmuniqueusermatch',
  // Advanced
  'cookiedomain',
  'inbound_proxies',
  'proxy_url',
  'strict_transport_security',
  // Fixture parameters set by this file (owned by other panels; must not leak).
  'user_verify_class',
  'upgrade_notification',
] as const;

const set = setSystemParameter;

let app: ReturnType<typeof buildApp>;

const ENV_VARS = [
  'AUTH_PROVIDER',
  'LDAP_URL',
  'LDAP_BIND_DN_TEMPLATE',
  'LDAP_EMAIL_ATTRIBUTE',
  'LDAP_GROUP_ATTRIBUTE',
  'LDAP_ROLE_MAP',
  'RATE_LIMIT_MAX',
  'DOT_ARGV_FILE',
] as const;
let savedEnv: Record<string, string | undefined>;

/** Polls `cond` until true or the deadline passes; returns the last result. */
async function waitFor(cond: () => boolean, ms = 3000): Promise<boolean> {
  const end = Date.now() + ms;
  while (Date.now() < end) {
    if (cond()) return true;
    await new Promise((r) => setTimeout(r, 25));
  }
  return cond();
}

// ── local fake services (no live network) ─────────────────────────────────

/** Resolves to the awaited value, or null after `ms` (a missing connection must fail, not hang). */
async function orNull<T>(p: Promise<T>, ms = 3000): Promise<T | null> {
  return Promise.race([p, new Promise<null>((r) => setTimeout(() => r(null), ms))]);
}

/** TCP listener that just counts connections and destroys the socket. */
function startConnectionCounter(): Promise<{
  port: number;
  count: () => number;
  firstConnection: Promise<void>;
  close: () => Promise<void>;
}> {
  return new Promise((resolve) => {
    let connections = 0;
    let onFirst: (() => void) | undefined;
    const firstConnection = new Promise<void>((r) => (onFirst = r));
    const server = net.createServer((socket) => {
      connections += 1;
      onFirst?.();
      onFirst = undefined;
      socket.destroy();
    });
    server.listen(0, '127.0.0.1', () => {
      const port = (server.address() as net.AddressInfo).port;
      resolve({
        port,
        count: () => connections,
        firstConnection,
        close: () => new Promise<void>((r) => server.close(() => r())),
      });
    });
  });
}

/** Unix-domain-socket variant of the connection counter. */
function startUnixConnectionCounter(): Promise<{
  socketPath: string;
  count: () => number;
  firstConnection: Promise<void>;
  close: () => Promise<void>;
}> {
  return new Promise((resolve) => {
    const socketPath = path.join(
      fs.mkdtempSync(path.join(os.tmpdir(), 'tz-shadow-')),
      'shadow.sock',
    );
    let connections = 0;
    let onFirst: (() => void) | undefined;
    const firstConnection = new Promise<void>((r) => (onFirst = r));
    const server = net.createServer((socket) => {
      connections += 1;
      onFirst?.();
      onFirst = undefined;
      socket.destroy();
    });
    server.listen(socketPath, () => {
      resolve({
        socketPath,
        count: () => connections,
        firstConnection,
        close: () => new Promise<void>((r) => server.close(() => r())),
      });
    });
  });
}

/**
 * Minimal ESMTP server. Records the command dialogue (and AUTH LOGIN /
 * AUTH PLAIN payloads); `advertiseAuth` makes EHLO offer AUTH PLAIN LOGIN so
 * credentials are exercised.
 */
function startSmtpServer(advertiseAuth = false): Promise<{
  port: number;
  commands: () => string[];
  authPayloads: () => string[];
  data: () => string;
  close: () => Promise<void>;
}> {
  return new Promise((resolve) => {
    const commands: string[] = [];
    const authPayloads: string[] = [];
    let dataMode = false;
    let data = '';
    let authStage = 0; // AUTH LOGIN: 0 = expecting LOGIN, 1 = username, 2 = password
    const server = net.createServer((socket) => {
      socket.write('220 fake-smtp ESMTP\r\n');
      socket.on('data', (chunk: Buffer) => {
        const text = chunk.toString('utf8');
        if (dataMode) {
          data += text;
          if (data.includes('\r\n.\r\n')) {
            dataMode = false;
            socket.write('250 ok\r\n');
          }
          return;
        }
        for (const line of text.split('\r\n').filter(Boolean)) {
          commands.push(line);
          const cmd = line.toUpperCase();
          if (dataMode) break;
          if (cmd.startsWith('EHLO')) {
            socket.write(
              advertiseAuth ? '250-fake\r\n250-AUTH PLAIN LOGIN\r\n250 ok\r\n' : '250 ok\r\n',
            );
          } else if (cmd.startsWith('HELO')) {
            socket.write('250 ok\r\n');
          } else if (cmd.startsWith('AUTH')) {
            authPayloads.push(line);
            if (cmd.startsWith('AUTH LOGIN')) {
              authStage = 1;
              socket.write('334 VXNlcm5hbWU6\r\n'); // "Username:"
            } else {
              socket.write('235 ok\r\n'); // AUTH PLAIN: one-shot
            }
          } else if (authStage > 0) {
            authPayloads.push(line);
            if (authStage === 1) {
              authStage = 2;
              socket.write('334 UGFzc3dvcmQ6\r\n'); // "Password:"
            } else {
              authStage = 0;
              socket.write('235 ok\r\n');
            }
          } else if (cmd.startsWith('DATA')) {
            dataMode = true;
            socket.write('354 go\r\n');
          } else if (cmd.startsWith('QUIT')) {
            socket.write('221 bye\r\n');
            socket.end();
          } else {
            socket.write('250 ok\r\n');
          }
        }
      });
    });
    server.listen(0, '127.0.0.1', () => {
      const port = (server.address() as net.AddressInfo).port;
      resolve({
        port,
        commands: () => [...commands],
        authPayloads: () => [...authPayloads],
        data: () => data,
        close: () => new Promise<void>((r) => server.close(() => r())),
      });
    });
  });
}

/**
 * SMTP server that records only the client's first bytes and then destroys the
 * socket — distinguishes an implicit-TLS ClientHello (first byte 0x16) from a
 * plain-text SMTP command.
 */
function startFirstByteRecorder(): Promise<{
  port: number;
  firstChunk: Promise<Buffer>;
  close: () => Promise<void>;
}> {
  return new Promise((resolve) => {
    let onFirst: ((b: Buffer) => void) | undefined;
    const firstChunk = new Promise<Buffer>((r) => (onFirst = r));
    const server = net.createServer((socket) => {
      socket.write('220 fake-smtp ESMTP\r\n');
      socket.once('data', (chunk: Buffer) => {
        onFirst?.(Buffer.from(chunk));
        onFirst = undefined;
        socket.destroy();
      });
    });
    server.listen(0, '127.0.0.1', () => {
      const port = (server.address() as net.AddressInfo).port;
      resolve({
        port,
        firstChunk,
        close: () => new Promise<void>((r) => server.close(() => r())),
      });
    });
  });
}

/** Raw TCP server that records the first LDAP PDU (BER: tag,len,...). */
function startLdapPduRecorder(): Promise<{
  port: number;
  firstPdu: Promise<Buffer>;
  close: () => Promise<void>;
}> {
  return new Promise((resolve) => {
    let onFirst: ((b: Buffer) => void) | undefined;
    const firstPdu = new Promise<Buffer>((r) => (onFirst = r));
    const server = net.createServer((socket) => {
      socket.once('data', (chunk: Buffer) => {
        onFirst?.(Buffer.from(chunk));
        onFirst = undefined;
        socket.destroy();
      });
    });
    server.listen(0, '127.0.0.1', () => {
      const port = (server.address() as net.AddressInfo).port;
      resolve({
        port,
        firstPdu,
        close: () => new Promise<void>((r) => server.close(() => r())),
      });
    });
  });
}

/** Text-protocol memcached server: records commands, answers trivially. */
function startMemcachedServer(): Promise<{
  port: number;
  commands: () => string[];
  close: () => Promise<void>;
}> {
  return new Promise((resolve) => {
    const commands: string[] = [];
    const server = net.createServer((socket) => {
      let buf = '';
      socket.on('data', (chunk: Buffer) => {
        buf += chunk.toString('utf8');
        for (let idx = buf.indexOf('\r\n'); idx >= 0; idx = buf.indexOf('\r\n')) {
          const line = buf.slice(0, idx);
          buf = buf.slice(idx + 2);
          if (line === '') continue;
          commands.push(line);
          const u = line.toUpperCase();
          if (u.startsWith('GET') || u.startsWith('GAT') || u.startsWith('DELETE')) {
            socket.write('END\r\n');
          } else if (u.startsWith('SET') || u.startsWith('ADD') || u.startsWith('REPLACE')) {
            socket.write('STORED\r\n');
          } else if (u.startsWith('VERSION')) {
            socket.write('VERSION 1.0.0\r\n');
          } else {
            socket.write('ERROR\r\n');
          }
        }
      });
    });
    server.listen(0, '127.0.0.1', () => {
      const port = (server.address() as net.AddressInfo).port;
      resolve({
        port,
        commands: () => [...commands],
        close: () => new Promise<void>((r) => server.close(() => r())),
      });
    });
  });
}

/** HTTP proxy: records the request line of the first request, replies 200. */
function startHttpProxy(): Promise<{
  port: number;
  requestLine: Promise<string>;
  close: () => Promise<void>;
}> {
  return new Promise((resolve) => {
    let onFirst: ((l: string) => void) | undefined;
    const requestLine = new Promise<string>((r) => (onFirst = r));
    const server = net.createServer((socket) => {
      socket.once('data', (chunk: Buffer) => {
        onFirst?.(chunk.toString('utf8').split('\r\n')[0] ?? '');
        onFirst = undefined;
        socket.write('HTTP/1.1 200 OK\r\nContent-Length: 2\r\nConnection: close\r\n\r\nok');
        socket.end();
      });
    });
    server.listen(0, '127.0.0.1', () => {
      const port = (server.address() as net.AddressInfo).port;
      resolve({
        port,
        requestLine,
        close: () => new Promise<void>((r) => server.close(() => r())),
      });
    });
  });
}

// ── RADIUS helpers ─────────────────────────────────────────────────────────

const RADIUS_ACCESS_REQUEST = 1;
const RADIUS_ACCESS_ACCEPT = 2;

/** Attribute value of `type` in a RADIUS packet, or null. */
function radiusAttr(packet: Buffer, type: number): Buffer | null {
  let offset = 20;
  while (offset + 2 <= packet.length) {
    const attrType = packet[offset]!;
    const len = packet[offset + 1]!;
    if (len < 2 || offset + len > packet.length) return null;
    if (attrType === type) return packet.subarray(offset + 2, offset + len);
    offset += len;
  }
  return null;
}

/** Builds an Access-Accept for `request`, authenticated with `secret`. */
function radiusAccept(request: Buffer, secret: Buffer): Buffer {
  const code = Buffer.from([RADIUS_ACCESS_ACCEPT, request[1]!, 0, 0]);
  const requestAuth = request.subarray(4, 20);
  const packet = Buffer.concat([code, requestAuth]);
  packet.writeUInt16BE(packet.length, 2);
  const authenticator = createHash('md5')
    .update(Buffer.concat([packet, secret]))
    .digest();
  authenticator.copy(packet, 4);
  return packet;
}

/** Localhost UDP RADIUS server that answers every request with Access-Accept. */
async function startRadiusServer(serverSecret: string): Promise<{
  port: number;
  requests: () => Buffer[];
  close: () => Promise<void>;
}> {
  const socket = dgram.createSocket('udp4');
  const requests: Buffer[] = [];
  const bound = new Promise<void>((r) => socket.once('listening', () => r()));
  socket.on('message', (msg, rinfo) => {
    requests.push(Buffer.from(msg));
    if (msg[0] === RADIUS_ACCESS_REQUEST) {
      socket.send(radiusAccept(msg, Buffer.from(serverSecret, 'utf8')), rinfo.port, rinfo.address);
    }
  });
  socket.bind(0, '127.0.0.1');
  await bound;
  return {
    port: socket.address().port,
    requests: () => [...requests],
    close: () => new Promise<void>((r) => socket.close(() => r())),
  };
}

// ── graphviz fake ──────────────────────────────────────────────────────────

/** Fake `dot`: appends its argv to $DOT_ARGV_FILE and prints a marker. */
function makeFakeDot(): { dotPath: string; argvFile: string; argv: () => string[] } {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'tz-dot-'));
  const argvFile = path.join(dir, 'argv.log');
  const dotPath = path.join(dir, 'dot');
  fs.writeFileSync(
    dotPath,
    [
      '#!/usr/bin/env node',
      `try { require('fs').appendFileSync(process.env.DOT_ARGV_FILE, JSON.stringify(process.argv) + '\\n'); } catch {}`,
      `process.stdout.write('FAKE-DOT-OUTPUT');`,
      '',
    ].join('\n'),
  );
  fs.chmodSync(dotPath, 0o755);
  const argv = () =>
    fs
      .readFileSync(argvFile, 'utf8')
      .split('\n')
      .filter(Boolean)
      .flatMap((line) => JSON.parse(line) as string[]);
  return { dotPath, argvFile, argv };
}

// ── shared test scaffolding ────────────────────────────────────────────────

const makeBug = (suffix: string) => createTaxonomy(suffix).then((t) => insertBug(t));

/** A bug whose mail has a reporter and an assignee as recipients. Both are
 *  registered users: unknown-recipient suppression drops unregistered
 *  addresses, and every test here expects one of them to be mailed. */
async function makeMailedBug(suffix: string) {
  const tax = await createTaxonomy(suffix);
  await createUser({ email: `${suffix}-reporter@x.io` });
  await createUser({ email: `${suffix}-assignee@x.io` });
  return insertBug(tax, {
    reporterEmail: `${suffix}-reporter@x.io`,
    assigneeEmail: `${suffix}-assignee@x.io`,
  });
}

beforeEach(() => {
  savedEnv = Object.fromEntries(ENV_VARS.map((name) => [name, process.env[name]]));
  clearSentMails();
});

afterEach(async () => {
  for (const name of ENV_VARS) {
    if (savedEnv[name] === undefined) delete process.env[name];
    else process.env[name] = savedEnv[name];
  }
  vi.restoreAllMocks();
  await prisma.systemParameter.deleteMany({
    where: { name: { in: [...PARAMS] } },
  });
});

describe('parameter effects: DependencyGraph', () => {
  beforeEach(() => {
    app = buildApp();
  });
  afterEach(async () => {
    await app.close();
  });

  describe('webdotbase', () => {
    it('renders the dependency graph with the configured local dot binary', async () => {
      const fake = makeFakeDot();
      process.env.DOT_ARGV_FILE = fake.argvFile;
      await set('webdotbase', fake.dotPath);
      const bug = await makeBug('webdot');
      const res = await app.inject({
        method: 'GET',
        url: `/rest/bug/${bug.id}/dependencygraph`,
      });
      expect(res.statusCode).toBe(200);
      // The local binary actually ran and its output is served.
      expect(String(res.body)).toContain('FAKE-DOT-OUTPUT');
      expect(fake.argv().length).toBeGreaterThan(0);
    });
  });

  describe('font_file', () => {
    it('passes the configured font file to the graphviz renderer', async () => {
      const fake = makeFakeDot();
      process.env.DOT_ARGV_FILE = fake.argvFile;
      await set('webdotbase', fake.dotPath);
      await set('font_file', '/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf');
      const bug = await makeBug('fontfile');
      const res = await app.inject({
        method: 'GET',
        url: `/rest/bug/${bug.id}/dependencygraph`,
      });
      expect(res.statusCode).toBe(200);
      expect(fake.argv().join(' ')).toContain('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf');
    });
  });
});

describe('parameter effects: LDAP (provider configured from system parameters)', () => {
  // The LDAP provider boots from env (same seam as authProviderDispatch tests);
  // the parameters under test must override those env defaults.
  let bindSpy: MockInstance<typeof ldapClient.bind>;

  beforeEach(() => {
    process.env.AUTH_PROVIDER = 'ldap';
    process.env.LDAP_URL = 'ldap://env-directory.example.com:389';
    process.env.LDAP_BIND_DN_TEMPLATE = 'uid={email},ou=people,dc=env,dc=example,dc=com';
    bindSpy = vi.spyOn(ldapClient, 'bind');
    app = buildApp();
  });

  afterEach(async () => {
    await app.close();
  });

  const login = (email: string, password = 'directory-password') =>
    app.inject({ method: 'POST', url: '/auth/login', payload: { email, password } });

  describe('LDAPserver', () => {
    it('binds against the directory named by the parameter instead of the env default', async () => {
      bindSpy.mockResolvedValue(undefined);
      vi.spyOn(ldapClient, 'search').mockResolvedValue([
        { mail: 'ldapparam-user@x.io', memberOf: [] },
      ]);
      await set('LDAPserver', 'ldap://param-directory.example.com:3890');
      const res = await login('ldapparam-user@x.io');
      expect(res.statusCode).toBe(200);
      expect(
        bindSpy.mock.calls.some((c) => c[0] === 'ldap://param-directory.example.com:3890'),
      ).toBe(true);
    });
  });

  describe('LDAPstarttls', () => {
    it('upgrades the connection to TLS before binding: the first PDU is a StartTLS extended request, not a bind', async () => {
      // No bind mock: the real client must open the connection so the raw
      // servers can observe which PDU the client sends first. The env URL points
      // at a second recorder so today's env-driven client fails fast instead of
      // hanging on a dead address; the parameter names the recorder under test.
      const envSide = await startLdapPduRecorder();
      const paramSide = await startLdapPduRecorder();
      try {
        process.env.LDAP_URL = `ldap://127.0.0.1:${envSide.port}`;
        await set('LDAPserver', `ldap://127.0.0.1:${paramSide.port}`);

        await set('LDAPstarttls', '1');
        await login('starttls-user@x.io'); // 401 either way; the server side is the assertion
        const starttlsPdu = await orNull(paramSide.firstPdu);
        expect(starttlsPdu).not.toBeNull(); // the client connected to the parameter's server
        // BER: SEQUENCE (0x30), then messageID INTEGER, then the protocolOp tag.
        expect(starttlsPdu![0]).toBe(0x30);
        expect(starttlsPdu![5]).toBe(0x77); // extended request (StartTLS), not 0x60 (bind)

        // With StartTLS off, the same server sees a plain bind request first.
        const plain = await startLdapPduRecorder();
        try {
          await set('LDAPstarttls', '0');
          await set('LDAPserver', `ldap://127.0.0.1:${plain.port}`);
          await login('starttls-user@x.io');
          const bindPdu = await orNull(plain.firstPdu);
          expect(bindPdu).not.toBeNull();
          expect(bindPdu![5]).toBe(0x60); // bind request
        } finally {
          await plain.close();
        }
      } finally {
        await envSide.close();
        await paramSide.close();
      }
    });
  });

  describe('LDAPbinddn', () => {
    it('binds a service connection with the configured bind DN before authenticating the user', async () => {
      bindSpy.mockResolvedValue(undefined);
      vi.spyOn(ldapClient, 'search').mockResolvedValue([
        { mail: 'ldapparam-user@x.io', memberOf: [] },
      ]);
      await set('LDAPbinddn', 'cn=service,ou=apps,dc=example,dc=org');
      const res = await login('ldapparam-user@x.io');
      expect(res.statusCode).toBe(200);
      expect(bindSpy.mock.calls.some((c) => c[1] === 'cn=service,ou=apps,dc=example,dc=org')).toBe(
        true,
      );
    });
  });

  describe('LDAPBaseDN', () => {
    it('searches for the user entry under the configured base DN', async () => {
      bindSpy.mockResolvedValue(undefined);
      const search = vi
        .spyOn(ldapClient, 'search')
        .mockResolvedValue([{ mail: 'ldapparam-user@x.io', memberOf: [] }]);
      await set('LDAPBaseDN', 'ou=accounts,dc=example,dc=org');
      const res = await login('ldapparam-user@x.io');
      expect(res.statusCode).toBe(200);
      expect(search.mock.calls.some((c) => c[1].endsWith('ou=accounts,dc=example,dc=org'))).toBe(
        true,
      );
    });
  });

  describe('LDAPuidattribute', () => {
    it('locates the user entry with the configured uid attribute in the bind DN', async () => {
      bindSpy.mockResolvedValue(undefined);
      const search = vi
        .spyOn(ldapClient, 'search')
        .mockResolvedValue([{ mail: 'ldapparam-user@x.io', memberOf: [] }]);
      await set('LDAPuidattribute', 'cn');
      const res = await login('ldapparam-user@x.io');
      expect(res.statusCode).toBe(200);
      expect(bindSpy.mock.calls.some((c) => c[1].startsWith('cn=ldapparam-user@x.io,'))).toBe(true);
    });
  });

  describe('LDAPmailattribute', () => {
    it('reads the account email from the configured mail attribute', async () => {
      bindSpy.mockResolvedValue(undefined);
      const search = vi
        .spyOn(ldapClient, 'search')
        .mockResolvedValue([{ emailAlias: 'ldapparam-user@x.io', memberOf: [] }]);
      await set('LDAPmailattribute', 'emailAlias');
      const res = await login('ldapparam-user@x.io');
      expect(res.statusCode).toBe(200);
      expect(search.mock.calls.some((c) => c[2].includes('emailAlias'))).toBe(true);
    });
  });

  describe('LDAPfilter', () => {
    it('only entries matching the configured filter may authenticate', async () => {
      bindSpy.mockResolvedValue(undefined);
      const search = vi.spyOn(ldapClient, 'search');
      await set('LDAPfilter', '(objectClass=person)');

      search.mockResolvedValue([{ mail: 'filter-user@x.io', memberOf: [], objectClass: 'person' }]);
      const person = await login('filter-user@x.io');
      expect(person.statusCode).toBe(200);

      search.mockResolvedValue([
        { mail: 'filter-user@x.io', memberOf: [], objectClass: 'machine' },
      ]);
      const machine = await login('filter-user@x.io');
      expect(machine.statusCode).toBe(401);
    });
  });
});

describe('parameter effects: RADIUS (verify class RADIUS)', () => {
  beforeEach(() => {
    app = buildApp();
  });
  afterEach(async () => {
    await app.close();
  });

  const login = (email: string, password = 'radius-password') =>
    app.inject({ method: 'POST', url: '/auth/login', payload: { email, password } });

  describe('RADIUS_server', () => {
    it('sends the Access-Request to the configured server and accepts its Access-Accept', async () => {
      const server = await startRadiusServer('radius-shared-secret');
      try {
        await set('user_verify_class', 'RADIUS');
        await set('RADIUS_server', `127.0.0.1:${server.port}`);
        const res = await login('radius-user@x.io');
        expect(res.statusCode).toBe(200);
        const requests = server.requests();
        expect(requests.length).toBeGreaterThan(0);
        expect(radiusAttr(requests[0]!, 1)?.toString('utf8')).toBe('radius-user@x.io');
      } finally {
        await server.close();
      }
    });
  });

  describe('RADIUS_secret', () => {
    it('verifies the Access-Accept with the shared secret: correct secret logs in, wrong secret is rejected', async () => {
      const server = await startRadiusServer('the-real-shared-secret');
      try {
        await set('user_verify_class', 'RADIUS');
        await set('RADIUS_server', `127.0.0.1:${server.port}`);

        await set('RADIUS_secret', 'the-real-shared-secret');
        const ok = await login('radius-user@x.io');
        expect(ok.statusCode).toBe(200);

        await set('RADIUS_secret', 'an-attacker-secret');
        const rejected = await login('radius-user@x.io');
        expect(rejected.statusCode).toBe(401);
      } finally {
        await server.close();
      }
    });
  });

  describe('RADIUS_NAS_IP', () => {
    it('includes the configured NAS IP address in the Access-Request', async () => {
      const server = await startRadiusServer('radius-shared-secret');
      try {
        await set('user_verify_class', 'RADIUS');
        await set('RADIUS_server', `127.0.0.1:${server.port}`);
        await set('RADIUS_NAS_IP', '10.9.8.7');
        const res = await login('radius-user@x.io');
        expect(res.statusCode).toBe(200);
        const nas = radiusAttr(server.requests()[0]!, 4);
        expect(nas?.equals(Buffer.from([10, 9, 8, 7]))).toBe(true);
      } finally {
        await server.close();
      }
    });
  });

  describe('RADIUS_email_suffix', () => {
    it('forms the account email by appending the suffix to the bare RADIUS user name', async () => {
      // RADIUS users log in with a bare user name, not an email address;
      // accepting that login form is part of this parameter's effect.
      const server = await startRadiusServer('radius-shared-secret');
      try {
        await set('user_verify_class', 'RADIUS');
        await set('RADIUS_server', `127.0.0.1:${server.port}`);
        await set('RADIUS_email_suffix', '@radius.example');
        const res = await login('radius-jdoe');
        expect(res.statusCode).toBe(200);
        expect(
          await prisma.user.findUnique({ where: { email: 'radius-jdoe@radius.example' } }),
        ).not.toBeNull();
      } finally {
        await server.close();
      }
    });
  });
});

describe('parameter effects: MTA', () => {
  beforeEach(() => {
    app = buildApp();
  });
  afterEach(async () => {
    await app.close();
  });

  describe('mail_delivery_method', () => {
    it('None suppresses delivery entirely while Test records the message', async () => {
      const bug = await makeMailedBug('mtamethod');

      await set('mail_delivery_method', 'None');
      await updateBug(bug.id, { status: 'CONFIRMED' }, 'actor@x.io');
      expect(getSentMails()).toEqual([]);

      await set('mail_delivery_method', 'Test');
      await updateBug(bug.id, { status: 'IN_PROGRESS' }, 'actor@x.io');
      expect(getSentMails().length).toBeGreaterThan(0);
    });
  });

  describe('mailfrom', () => {
    it('uses the configured address as the From of outgoing mail', async () => {
      const bug = await makeMailedBug('mailfrom');
      await set('mailfrom', 'bugzilla-daemon@example.org');
      await updateBug(bug.id, { status: 'CONFIRMED' }, 'actor@x.io');
      const mail = getSentMails()[0];
      expect(mail).toBeDefined();
      expect(String(mail?.from)).toContain('bugzilla-daemon@example.org');
    });
  });

  describe('use_mailer_queue', () => {
    it('defers delivery while the queue is on and delivers immediately when off', async () => {
      const off = await makeMailedBug('queue-off');
      await set('use_mailer_queue', '0');
      await updateBug(off.id, { status: 'CONFIRMED' }, 'actor@x.io');
      expect(getSentMails().length).toBeGreaterThan(0);

      clearSentMails();
      const on = await makeMailedBug('queue-on');
      await set('use_mailer_queue', '1');
      await updateBug(on.id, { status: 'CONFIRMED' }, 'actor@x.io');
      expect(getSentMails()).toEqual([]);
    });
  });

  describe('smtpserver', () => {
    it('delivers mail through the configured SMTP server', async () => {
      const server = await startSmtpServer();
      try {
        await set('mail_delivery_method', 'SMTP');
        await set('smtpserver', `127.0.0.1:${server.port}`);
        const bug = await makeMailedBug('smtpserver');
        await updateBug(bug.id, { status: 'CONFIRMED' }, 'actor@x.io');
        expect(await waitFor(() => server.commands().length > 0)).toBe(true);
        const commands = server.commands();
        expect(commands.some((c) => c.toUpperCase().startsWith('MAIL FROM:'))).toBe(true);
        expect(
          commands.some(
            (c) => c.toUpperCase().startsWith('RCPT TO:') && c.includes('smtpserver-reporter@x.io'),
          ),
        ).toBe(true);
      } finally {
        await server.close();
      }
    });
  });

  describe('smtp_username', () => {
    it('authenticates to SMTP with the configured username', async () => {
      const server = await startSmtpServer(true);
      try {
        await set('mail_delivery_method', 'SMTP');
        await set('smtpserver', `127.0.0.1:${server.port}`);
        await set('smtp_username', 'smtp-user@example.org');
        await set('smtp_password', 'smtp-pass');
        const bug = await makeMailedBug('smtpuser');
        await updateBug(bug.id, { status: 'CONFIRMED' }, 'actor@x.io');
        expect(await waitFor(() => server.authPayloads().length >= 2)).toBe(true);
        const payloads = server.authPayloads();
        // AUTH LOGIN: the line after the command is the base64 username.
        const decoded = Buffer.from(payloads[1]!, 'base64').toString('utf8');
        expect(decoded).toBe('smtp-user@example.org');
      } finally {
        await server.close();
      }
    });
  });

  describe('smtp_password', () => {
    it('authenticates to SMTP with the configured password', async () => {
      const server = await startSmtpServer(true);
      try {
        await set('mail_delivery_method', 'SMTP');
        await set('smtpserver', `127.0.0.1:${server.port}`);
        await set('smtp_username', 'smtp-user@example.org');
        await set('smtp_password', 's3cret-pass');
        const bug = await makeMailedBug('smtppass');
        await updateBug(bug.id, { status: 'CONFIRMED' }, 'actor@x.io');
        expect(await waitFor(() => server.authPayloads().length >= 3)).toBe(true);
        const payloads = server.authPayloads();
        const decoded = Buffer.from(payloads[2]!, 'base64').toString('utf8');
        expect(decoded).toBe('s3cret-pass');
      } finally {
        await server.close();
      }
    });
  });

  describe('smtp_ssl', () => {
    it('opens the SMTP connection as TLS when on and as plain SMTP when off', async () => {
      const tls = await startFirstByteRecorder();
      try {
        await set('mail_delivery_method', 'SMTP');
        await set('smtpserver', `127.0.0.1:${tls.port}`);
        await set('smtp_ssl', '1');
        const bugOn = await makeMailedBug('smtpssl');
        await updateBug(bugOn.id, { status: 'CONFIRMED' }, 'actor@x.io');
        const onChunk = await orNull(tls.firstChunk);
        expect(onChunk).not.toBeNull(); // the client connected to the parameter's server
        expect(onChunk![0]).toBe(0x16); // TLS ClientHello, not "EHLO ..."

        const plain = await startFirstByteRecorder();
        try {
          await set('smtpserver', `127.0.0.1:${plain.port}`);
          await set('smtp_ssl', '0');
          const bugOff = await makeMailedBug('smtpplain');
          await updateBug(bugOff.id, { status: 'CONFIRMED' }, 'actor@x.io');
          const offChunk = await orNull(plain.firstChunk);
          expect(offChunk).not.toBeNull();
          expect(offChunk!.toString('utf8').toUpperCase()).toMatch(/^(EHLO|HELO)/);
        } finally {
          await plain.close();
        }
      } finally {
        await tls.close();
      }
    });
  });

  describe('smtp_debug', () => {
    it('logs the SMTP session while debug is on and stays silent when off', async () => {
      const server = await startSmtpServer();
      try {
        const log = vi.spyOn(console, 'log').mockImplementation(() => {});
        await set('mail_delivery_method', 'SMTP');
        await set('smtpserver', `127.0.0.1:${server.port}`);
        await set('smtp_debug', '1');
        const bugOn = await makeMailedBug('smtpdebug');
        await updateBug(bugOn.id, { status: 'CONFIRMED' }, 'actor@x.io');
        expect(await waitFor(() => server.commands().length > 0)).toBe(true);
        expect(log.mock.calls.some((c) => c.join(' ').match(/smtp/i))).toBe(true);
        // nodemailer emits the message-body debug lines (and the trailing byte-count
        // line) from a PassThrough 'readable' handler, which can fire slightly after
        // sendMail resolves. Wait until the ON phase's log output has quiesced so
        // those tail lines do not leak into the OFF phase after mockClear.
        let last = log.mock.calls.length;
        let stable = 0;
        const quiesceEnd = Date.now() + 1000;
        while (stable < 2 && Date.now() < quiesceEnd) {
          await new Promise((r) => setTimeout(r, 25));
          const count = log.mock.calls.length;
          stable = count === last ? stable + 1 : 0;
          last = count;
        }

        log.mockClear();
        await set('smtp_debug', '0');
        const bugOff = await makeMailedBug('smtpquiet');
        await updateBug(bugOff.id, { status: 'CONFIRMED' }, 'actor@x.io');
        expect(await waitFor(() => server.commands().length > 0)).toBe(true);
        expect(log.mock.calls.some((c) => c.join(' ').match(/smtp/i))).toBe(false);
      } finally {
        await server.close();
      }
    });
  });

  describe('whinedays', () => {
    it('whines to the assignee about assigned bugs untouched for longer than the window', async () => {
      await set('whinedays', '7');
      const assignee = await createUser({ email: 'whinedays-assignee@x.io' });
      const tax = await createTaxonomy('whinedays');
      const stale = await insertBug(tax, {
        status: 'NEW',
        reporterEmail: 'whinedays-reporter@x.io',
        assigneeEmail: assignee.email,
      });
      const fresh = await insertBug(tax, {
        status: 'NEW',
        reporterEmail: 'whinedays-reporter@x.io',
        assigneeEmail: assignee.email,
      });
      const tenDaysAgo = new Date(Date.now() - 10 * 24 * 3600 * 1000);
      await prisma.$executeRaw`UPDATE \`Bug\` SET updatedAt = ${tenDaysAgo} WHERE id = ${stale.id}`;

      await runDueWhines(new Date());

      const mails = getSentMails();
      const nag = mails.find((m) => m.to === assignee.email);
      expect(nag).toBeDefined();
      expect(`${nag?.subject} ${nag?.text}`).toContain(String(stale.id));
      expect(mails.some((m) => `${m.subject} ${m.text}`.includes(String(fresh.id)))).toBe(false);
    });
  });

  describe('globalwatchers', () => {
    it('copies every bug mail to the configured global watchers', async () => {
      await set('globalwatchers', 'global-watch@x.io');
      // Unknown-recipient suppression: the global watcher must be a registered user.
      await createUser({ email: 'global-watch@x.io' });
      const bug = await makeMailedBug('globalwatchers');
      await updateBug(bug.id, { status: 'CONFIRMED' }, 'actor@x.io');
      expect(getSentMails().some((m) => m.to === 'global-watch@x.io')).toBe(true);
    });
  });
});

describe('parameter effects: Query', () => {
  beforeEach(() => {
    app = buildApp();
  });
  afterEach(async () => {
    await app.close();
  });

  describe('quip_list_entry_control', () => {
    it('open lets any logged-in user add a quip, closed refuses everyone', async () => {
      const user = await createUser({ email: 'quip-user@x.io' });
      const cookie = await loginAs(app, user);

      await set('quip_list_entry_control', 'open');
      const open = await app.inject({
        method: 'POST',
        url: '/rest/quip',
        headers: { cookie },
        payload: { text: 'a quip about parameters' },
      });
      expect(open.statusCode).toBe(201);

      await set('quip_list_entry_control', 'closed');
      const closed = await app.inject({
        method: 'POST',
        url: '/rest/quip',
        headers: { cookie },
        payload: { text: 'no quips for you' },
      });
      expect(closed.statusCode).toBe(403);
    });
  });

  describe('mybugstemplate', () => {
    it('builds the logged-in user’s My Bugs link from the template with %userid% substituted', async () => {
      const user = await createUser({ email: 'mybugs-user@x.io' });
      const cookie = await loginAs(app, user);
      await set('mybugstemplate', 'buglist.cgi?resolution=---&email1=%userid%');
      const res = await app.inject({ method: 'GET', url: '/rest/mybugs', headers: { cookie } });
      expect(res.statusCode).toBe(302);
      expect(res.headers.location).toBe('buglist.cgi?resolution=---&email1=mybugs-user@x.io');
    });
  });

  describe('defaultquery', () => {
    it('applies the default query when a search carries no criteria', async () => {
      await set('defaultquery', 'resolution=---');
      const tax = await createTaxonomy('defaultquery');
      const open = await insertBug(tax, { status: 'CONFIRMED', resolution: null });
      const closed = await insertBug(tax, { status: 'RESOLVED', resolution: 'FIXED' });
      const user = await createUser({ email: 'defaultquery-user@x.io' });
      const cookie = await loginAs(app, user);

      const res = await app.inject({ method: 'GET', url: '/rest/bug', headers: { cookie } });
      expect(res.statusCode).toBe(200);
      const ids = (res.json().bugs as Array<{ id: number }>).map((b) => b.id);
      expect(ids).toContain(open.id);
      expect(ids).not.toContain(closed.id);
    });
  });

  describe('search_allow_no_criteria', () => {
    it('rejects criteria-less searches when off and runs them when on', async () => {
      const user = await createUser({ email: 'nocriteria-user@x.io' });
      const cookie = await loginAs(app, user);

      await set('search_allow_no_criteria', '0');
      const refused = await app.inject({ method: 'GET', url: '/rest/bug', headers: { cookie } });
      expect(refused.statusCode).toBe(400);

      await set('search_allow_no_criteria', '1');
      const allowed = await app.inject({ method: 'GET', url: '/rest/bug', headers: { cookie } });
      expect(allowed.statusCode).toBe(200);
    });

    it('applies to every bug-list surface, not just /rest/bug', async () => {
      const user = await createUser({ email: 'nocriteria-surfaces@x.io' });
      const cookie = await loginAs(app, user);
      const tax = await createTaxonomy('nocriteria');
      await insertBug(tax, { summary: 'nocriteria probe' });

      await set('search_allow_no_criteria', '0');
      for (const url of ['/rest/v1/bug', '/rest/bug.csv']) {
        const res = await app.inject({ method: 'GET', url, headers: { cookie } });
        expect(res.statusCode, url).toBe(400);
      }

      // The same surfaces keep working when a criterion is supplied.
      for (const url of [
        '/rest/v1/bug?quicksearch=nocriteria',
        '/rest/bug.csv?quicksearch=nocriteria',
      ]) {
        const res = await app.inject({ method: 'GET', url, headers: { cookie } });
        expect(res.statusCode, url).toBe(200);
      }
    });
  });

  describe('default_search_limit', () => {
    it('caps the number of results returned by a search without an explicit limit', async () => {
      await set('default_search_limit', '2');
      const tax = await createTaxonomy('searchlimit');
      for (let i = 0; i < 3; i++) {
        await insertBug(tax, { summary: `limittest shoe pair ${i}` });
      }
      const user = await createUser({ email: 'searchlimit-user@x.io' });
      const cookie = await loginAs(app, user);
      const res = await app.inject({
        method: 'GET',
        url: '/rest/bug?quicksearch=shoe',
        headers: { cookie },
      });
      expect(res.statusCode).toBe(200);
      expect((res.json().bugs as unknown[]).length).toBe(2);
    });
  });

  describe('max_search_results', () => {
    it('caps even searches that ask for more results than the maximum', async () => {
      await set('max_search_results', '2');
      const tax = await createTaxonomy('searchmax');
      for (let i = 0; i < 3; i++) {
        await insertBug(tax, { summary: `maxtest shoe pair ${i}` });
      }
      const user = await createUser({ email: 'searchmax-user@x.io' });
      const cookie = await loginAs(app, user);
      const res = await app.inject({
        method: 'GET',
        url: '/rest/bug?quicksearch=shoe&limit=100',
        headers: { cookie },
      });
      expect(res.statusCode).toBe(200);
      expect((res.json().bugs as unknown[]).length).toBe(2);
    });
  });
});

describe('parameter effects: ShadowDB', () => {
  const SHADOW_IDS = {
    classification: 910_001,
    product: 910_002,
    component: 910_003,
    version: 910_004,
    bug: 910_005,
  };
  let mysqlPort: number;
  let mysqlUser: string;
  let shadowSchema: string;

  /** Creates (once per worker) a fully migrated shadow schema with one marker bug. */
  beforeAll(async () => {
    mysqlPort = inject('mysqlPort') as number;
    mysqlUser = (inject('mysqlUser') as string | undefined) ?? 'root';
    shadowSchema = `shadow_param_${resolveWorkerId()}`;
    const { createConnection } = await import('mysql2/promise');
    const admin = await createConnection({
      host: '127.0.0.1',
      port: mysqlPort,
      user: mysqlUser,
      password: '',
    });
    try {
      await admin.query(`CREATE DATABASE IF NOT EXISTS \`${shadowSchema}\``);
    } finally {
      await admin.end();
    }
    const savedUrl = process.env.DATABASE_URL;
    process.env.DATABASE_URL = `mysql://${mysqlUser}@127.0.0.1:${mysqlPort}/${shadowSchema}`;
    try {
      runPrisma('corepack pnpm exec prisma migrate deploy');
    } finally {
      if (savedUrl === undefined) delete process.env.DATABASE_URL;
      else process.env.DATABASE_URL = savedUrl;
    }
    const shadow = await createConnection({
      host: '127.0.0.1',
      port: mysqlPort,
      user: mysqlUser,
      password: '',
      database: shadowSchema,
    });
    try {
      // Idempotent marker seed with fixed ids.
      await shadow.query('DELETE FROM `Bug` WHERE id = ?', [SHADOW_IDS.bug]);
      await shadow.query('DELETE FROM `Version` WHERE id = ?', [SHADOW_IDS.version]);
      await shadow.query('DELETE FROM `Component` WHERE id = ?', [SHADOW_IDS.component]);
      await shadow.query('DELETE FROM `Product` WHERE id = ?', [SHADOW_IDS.product]);
      await shadow.query('DELETE FROM `Classification` WHERE id = ?', [SHADOW_IDS.classification]);
      await shadow.query('INSERT INTO `Classification` (id, name) VALUES (?, ?)', [
        SHADOW_IDS.classification,
        `shadowparam-c-${resolveWorkerId()}`,
      ]);
      await shadow.query('INSERT INTO `Product` (id, name, classificationId) VALUES (?, ?, ?)', [
        SHADOW_IDS.product,
        `shadowparam-p-${resolveWorkerId()}`,
        SHADOW_IDS.classification,
      ]);
      await shadow.query(
        'INSERT INTO `Component` (id, name, productId, defaultAssignee) VALUES (?, ?, ?, ?)',
        [SHADOW_IDS.component, 'shadowparam-c', SHADOW_IDS.product, 'shadow-assignee@x.io'],
      );
      await shadow.query('INSERT INTO `Version` (id, name, productId) VALUES (?, ?, ?)', [
        SHADOW_IDS.version,
        'shadowparam-v',
        SHADOW_IDS.product,
      ]);
      await shadow.query(
        'INSERT INTO `Bug` (id, productId, componentId, versionId, summary, status, reporterEmail) VALUES (?, ?, ?, ?, ?, ?, ?)',
        [
          SHADOW_IDS.bug,
          SHADOW_IDS.product,
          SHADOW_IDS.component,
          SHADOW_IDS.version,
          'shadowmarker bug row',
          'UNCONFIRMED',
          'shadow-reporter@x.io',
        ],
      );
    } finally {
      await shadow.end();
    }
  });

  beforeEach(() => {
    app = buildApp();
  });
  afterEach(async () => {
    await app.close();
  });

  describe('shadowdbhost', () => {
    it('opens read connections to the configured shadow database host', async () => {
      const listener = await startConnectionCounter();
      try {
        await set('shadowdbhost', '127.0.0.1');
        await set('shadowdbport', String(listener.port));
        await set('shadowdb', shadowSchema);
        const user = await createUser({ email: 'shadowhost-user@x.io' });
        const cookie = await loginAs(app, user);
        await app.inject({ method: 'GET', url: '/rest/bug', headers: { cookie } });
        expect(await waitFor(() => listener.count() > 0)).toBe(true);
      } finally {
        await listener.close();
      }
    });
  });

  describe('shadowdbport', () => {
    it('directs shadow read connections to the configured port', async () => {
      const decoy = await startConnectionCounter();
      const target = await startConnectionCounter();
      try {
        await set('shadowdbhost', '127.0.0.1');
        await set('shadowdbport', String(target.port));
        await set('shadowdb', shadowSchema);
        const user = await createUser({ email: 'shadowport-user@x.io' });
        const cookie = await loginAs(app, user);
        await app.inject({ method: 'GET', url: '/rest/bug', headers: { cookie } });
        expect(await waitFor(() => target.count() > 0)).toBe(true);
        expect(decoy.count()).toBe(0);
      } finally {
        await decoy.close();
        await target.close();
      }
    });
  });

  describe('shadowdbsock', () => {
    it('connects to the shadow database through the configured unix socket', async () => {
      const listener = await startUnixConnectionCounter();
      try {
        await set('shadowdbsock', listener.socketPath);
        await set('shadowdb', shadowSchema);
        const user = await createUser({ email: 'shadowsock-user@x.io' });
        const cookie = await loginAs(app, user);
        await app.inject({ method: 'GET', url: '/rest/bug', headers: { cookie } });
        expect(await waitFor(() => listener.count() > 0)).toBe(true);
      } finally {
        await listener.close();
      }
    });
  });

  describe('shadowdb', () => {
    it('serves reads from the named shadow database', async () => {
      // Primary-only marker: visible only if reads ignore the parameter.
      const primary = await makeBug('shadowname');
      await set('shadowdbhost', '127.0.0.1');
      await set('shadowdbport', String(mysqlPort));
      await set('shadowdb', shadowSchema);
      const user = await createUser({ email: 'shadowname-user@x.io' });
      const cookie = await loginAs(app, user);
      const res = await app.inject({ method: 'GET', url: '/rest/bug', headers: { cookie } });
      expect(res.statusCode).toBe(200);
      const ids = (res.json().bugs as Array<{ id: number }>).map((b) => b.id);
      expect(ids).toContain(SHADOW_IDS.bug); // the shadow marker row
      expect(ids).not.toContain(primary.id); // a primary-only row
    });
  });
});

describe('parameter effects: Memcached', () => {
  beforeEach(() => {
    app = buildApp();
  });
  afterEach(async () => {
    await app.close();
  });

  describe('memcached_servers', () => {
    it('sends cache commands to the configured memcached server', async () => {
      const server = await startMemcachedServer();
      try {
        await set('memcached_servers', `127.0.0.1:${server.port}`);
        const user = await createUser({ email: 'memcached-user@x.io' });
        const cookie = await loginAs(app, user);
        await app.inject({ method: 'GET', url: '/rest/bug', headers: { cookie } });
        expect(await waitFor(() => server.commands().length > 0)).toBe(true);
        expect(server.commands().some((c) => /^(get|set|add|gat|delete) /i.test(c))).toBe(true);
      } finally {
        await server.close();
      }
    });
  });

  describe('memcached_namespace', () => {
    it('prefixes cache keys with the configured namespace', async () => {
      const server = await startMemcachedServer();
      try {
        await set('memcached_servers', `127.0.0.1:${server.port}`);
        await set('memcached_namespace', 'typezilla-parameffects:');
        const user = await createUser({ email: 'namespace-user@x.io' });
        const cookie = await loginAs(app, user);
        await app.inject({ method: 'GET', url: '/rest/bug', headers: { cookie } });
        expect(await waitFor(() => server.commands().length > 0)).toBe(true);
        const keyCommands = server.commands().filter((c) => /^(get|set|add|gat|delete) /i.test(c));
        expect(keyCommands.length).toBeGreaterThan(0);
        for (const command of keyCommands) {
          expect(command.split(' ')[1]).toMatch(/^typezilla-parameffects:/);
        }
      } finally {
        await server.close();
      }
    });
  });
});

describe('parameter effects: UserMatch', () => {
  beforeEach(() => {
    app = buildApp();
  });
  afterEach(async () => {
    await app.close();
  });

  describe('usemenuforusers', () => {
    it('exposes the user list to regular users for pickers when on, hides it when off', async () => {
      const user = await createUser({ email: 'usemenu-user@x.io' });
      const cookie = await loginAs(app, user);

      await set('usemenuforusers', '1');
      const open = await app.inject({ method: 'GET', url: '/rest/user', headers: { cookie } });
      expect(open.statusCode).toBe(200);
      expect(JSON.stringify(open.json())).toContain('usemenu-user@x.io');

      await set('usemenuforusers', '0');
      const closed = await app.inject({ method: 'GET', url: '/rest/user', headers: { cookie } });
      expect(closed.statusCode).toBe(403);
    });
  });

  describe('ajax_user_autocompletion', () => {
    it('serves autocomplete matches when on and refuses them when off', async () => {
      const user = await createUser({ email: 'ajaxmatch-user@x.io' });
      const cookie = await loginAs(app, user);

      await set('ajax_user_autocompletion', '1');
      const open = await app.inject({
        method: 'GET',
        url: '/rest/user/match?prefix=ajaxmatch-',
        headers: { cookie },
      });
      expect(open.statusCode).toBe(200);
      expect(JSON.stringify(open.json())).toContain('ajaxmatch-user@x.io');

      await set('ajax_user_autocompletion', '0');
      const closed = await app.inject({
        method: 'GET',
        url: '/rest/user/match?prefix=ajaxmatch-',
        headers: { cookie },
      });
      expect(closed.statusCode).toBe(403);
    });
  });

  describe('maxusermatches', () => {
    it('returns at most the configured number of user matches', async () => {
      for (const local of ['a', 'b', 'c']) {
        await createUser({ email: `xqmaxmatch-${local}@x.io` });
      }
      await set('ajax_user_autocompletion', '1');
      await set('maxusermatches', '2');
      const user = await createUser({ email: 'maxmatch-user@x.io' });
      const cookie = await loginAs(app, user);
      const res = await app.inject({
        method: 'GET',
        url: '/rest/user/match?prefix=xqmaxmatch-',
        headers: { cookie },
      });
      expect(res.statusCode).toBe(200);
      const body = res.json();
      const matches = (body.data ?? body) as unknown[];
      expect(matches.length).toBe(2);
    });
  });

  describe('confirmuniqueusermatch', () => {
    it('auto-confirms a unique partial match when off, requires confirmation when on', async () => {
      await createUser({ email: 'xqconfirmunique-user@x.io' });

      await set('confirmuniqueusermatch', '0');
      const bug = await makeBug('confirmunique');
      await addCc(bug.id, 'xqconfirmunique-'); // unique partial: one user matches
      expect(await listCc(bug.id)).toEqual(['xqconfirmunique-user@x.io']);

      await set('confirmuniqueusermatch', '1');
      const other = await makeBug('confirmunique2');
      await expect(addCc(other.id, 'xqconfirmunique-')).rejects.toThrow(/confirm/i);
    });
  });
});

describe('parameter effects: Advanced', () => {
  beforeEach(() => {
    app = buildApp();
  });
  afterEach(async () => {
    await app.close();
  });

  describe('cookiedomain', () => {
    it('scopes the login session cookie to the configured domain', async () => {
      await set('cookiedomain', '.example.org');
      const user = await createUser({ email: 'cookiedomain-user@x.io' });
      const res = await app.inject({
        method: 'POST',
        url: '/auth/login',
        payload: { email: user.email, password: user.password },
      });
      expect(res.statusCode).toBe(200);
      expect(res.cookies.find((c) => c.name === 'sid')?.domain).toBe('.example.org');
    });
  });

  describe('inbound_proxies', () => {
    it('keys rate limiting on the forwarded client IP when the request comes from a trusted proxy', async () => {
      process.env.RATE_LIMIT_MAX = '5';
      const proxyIp = '10.9.9.9';

      // Trusted proxy: distinct forwarded clients get distinct buckets.
      await set('inbound_proxies', proxyIp);
      const trusted = buildApp();
      try {
        const forwarded = (xff: string) =>
          trusted.inject({
            method: 'GET',
            url: '/rest/bug',
            remoteAddress: proxyIp,
            headers: { 'x-forwarded-for': xff },
          });
        for (let i = 0; i < 5; i++) await forwarded('203.0.113.7');
        expect((await forwarded('203.0.113.7')).statusCode).toBe(429); // same client: capped
        const other = await forwarded('198.51.100.5'); // different client: fresh bucket
        expect(other.statusCode).not.toBe(429);
      } finally {
        await trusted.close();
      }

      // Untrusted / unset: the forwarded header is ignored, the peer is the client.
      await set('inbound_proxies', '');
      const untrusted = buildApp();
      try {
        const forwarded = (xff: string) =>
          untrusted.inject({
            method: 'GET',
            url: '/rest/bug',
            remoteAddress: proxyIp,
            headers: { 'x-forwarded-for': xff },
          });
        for (let i = 0; i < 5; i++) await forwarded('203.0.113.7');
        const blocked = await forwarded('198.51.100.5'); // same peer bucket: still capped
        expect(blocked.statusCode).toBe(429);
      } finally {
        await untrusted.close();
      }
    });
  });

  describe('proxy_url', () => {
    it('routes outbound HTTP fetches (release check) through the configured proxy', async () => {
      const proxy = await startHttpProxy();
      try {
        const user = await createUser({ email: 'proxy-user@x.io' });
        const cookie = await loginAs(app, user);
        await set('proxy_url', `http://127.0.0.1:${proxy.port}`);
        await set('upgrade_notification', 'latest_stable_release');
        const res = await app.inject({ method: 'GET', url: '/rest/bug', headers: { cookie } });
        expect(res.statusCode).toBe(200);
        const line = await orNull(proxy.requestLine);
        expect(line).not.toBeNull(); // an outbound fetch happened at all
        expect(line).toMatch(/^GET http/i); // proxied requests use the absolute URI
      } finally {
        await proxy.close();
      }
    });
  });

  describe('strict_transport_security', () => {
    it('sends the HSTS header on https responses when enabled, none when off', async () => {
      const user = await createUser({ email: 'sts-user@x.io' });
      const cookie = await loginAs(app, user);
      const httpsHeaders = { cookie, 'x-forwarded-proto': 'https' };

      await set('strict_transport_security', 'this_domain_only');
      const on = await app.inject({
        method: 'GET',
        url: '/rest/bug',
        headers: httpsHeaders,
      });
      expect(on.statusCode).toBe(200);
      expect(on.headers['strict-transport-security']).toMatch(/max-age/i);

      await set('strict_transport_security', 'off');
      const off = await app.inject({
        method: 'GET',
        url: '/rest/bug',
        headers: httpsHeaders,
      });
      expect(off.statusCode).toBe(200);
      expect(off.headers['strict-transport-security']).toBeUndefined();
    });
  });
});
