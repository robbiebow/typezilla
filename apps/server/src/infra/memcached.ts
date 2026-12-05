import * as net from 'node:net';

export interface CacheConfig {
  servers: string;
  namespace: string;
}

const TIMEOUT_MS = 1000;

/** Namespaced key with whitespace/control characters percent-encoded (protocol-injection safe). */
export function cacheKey(namespace: string, key: string): string {
  // biome-ignore lint/suspicious/noControlCharactersInRegex: control/whitespace chars in cache keys must be percent-encoded (protocol-injection safe)
  const raw = `${namespace}${key}`.replace(/[\x00-\x20\x7f]/g, (c) => encodeURIComponent(c));
  return raw.length > 250 ? raw.slice(0, 250) : raw;
}

function pickServer(servers: string, key: string): { host: string; port: number } | null {
  const list = servers
    .split(/[\s,]+/)
    .filter(Boolean)
    .map((entry) => {
      const [host, port] = entry.split(':');
      return { host: host ?? '', port: port === undefined ? 11211 : Number(port) };
    })
    .filter((s) => s.host !== '' && Number.isInteger(s.port) && s.port > 0 && s.port < 65536);
  if (list.length === 0) return null;
  let hash = 0;
  for (const ch of key) hash = (hash * 31 + ch.charCodeAt(0)) >>> 0;
  return list[hash % list.length]!;
}

/** Sends one command over a short-lived connection; resolves with the buffered reply once `isComplete`. */
function exchange(
  server: { host: string; port: number },
  payload: Buffer,
  isComplete: (reply: Buffer) => boolean,
): Promise<Buffer | null> {
  return new Promise((resolve) => {
    const socket = net.connect(server.port, server.host);
    let reply = Buffer.alloc(0);
    const finish = (result: Buffer | null) => {
      socket.destroy();
      resolve(result);
    };
    socket.setTimeout(TIMEOUT_MS, () => finish(null));
    socket.on('error', () => finish(null));
    socket.on('connect', () => socket.write(payload));
    socket.on('data', (chunk) => {
      reply = Buffer.concat([reply, Buffer.from(chunk)]);
      if (isComplete(reply)) finish(reply);
    });
    socket.on('close', () => finish(null));
  });
}

/** Best-effort cache read: null on miss or any failure. */
export async function cacheGet(config: CacheConfig, key: string): Promise<string | null> {
  const k = cacheKey(config.namespace, key);
  const server = pickServer(config.servers, k);
  if (!server) return null;
  const reply = await exchange(
    server,
    Buffer.from(`get ${k}\r\n`),
    (r) => r.toString('latin1').endsWith('END\r\n') || r.toString('latin1').startsWith('ERROR'),
  );
  if (!reply) return null;
  const headerEnd = reply.indexOf('\r\n');
  const header = reply.subarray(0, headerEnd).toString('latin1').split(' ');
  if (header[0] !== 'VALUE') return null;
  const length = Number(header[3]);
  return reply.subarray(headerEnd + 2, headerEnd + 2 + length).toString('utf8');
}

/** Best-effort cache write; failures are ignored. */
export async function cacheSet(
  config: CacheConfig,
  key: string,
  value: string,
  ttlSeconds: number,
): Promise<void> {
  const k = cacheKey(config.namespace, key);
  const server = pickServer(config.servers, k);
  if (!server) return;
  const data = Buffer.from(value, 'utf8');
  const payload = Buffer.concat([
    Buffer.from(`set ${k} 0 ${ttlSeconds} ${data.length}\r\n`),
    data,
    Buffer.from('\r\n'),
  ]);
  await exchange(server, payload, (r) => r.includes('\r\n'));
}
