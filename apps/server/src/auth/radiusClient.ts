/**
 * Minimal RADIUS (RFC 2865) client: one Access-Request over UDP, answered by
 * Access-Accept / Access-Reject. Only the PAP User-Password flow is supported.
 */
import { createHash, randomBytes, timingSafeEqual } from 'node:crypto';
import { createSocket } from 'node:dgram';

const ACCESS_REQUEST = 1;
const ACCESS_ACCEPT = 2;
const ACCESS_REJECT = 3;
const ATTR_USER_NAME = 1;
const ATTR_USER_PASSWORD = 2;
const ATTR_NAS_IP_ADDRESS = 4;
const DEFAULT_PORT = 1812;
const TIMEOUT_MS = 5_000;
const MAX_PASSWORD_BYTES = 128;

export interface RadiusOptions {
  /** `host` or `host:port` (default port 1812). */
  server: string;
  secret: string;
  /** Dotted-quad NAS-IP-Address attribute; omitted when blank or not IPv4. */
  nasIp?: string;
}

const md5 = (...parts: Buffer[]) => createHash('md5').update(Buffer.concat(parts)).digest();

function attribute(type: number, value: Buffer): Buffer {
  return Buffer.concat([Buffer.from([type, value.length + 2]), value]);
}

/** RFC 2865 §5.2 User-Password hiding: 16-byte blocks XORed with a chained MD5 keystream. */
function hidePassword(password: Buffer, secret: Buffer, requestAuth: Buffer): Buffer {
  const padded = Buffer.alloc(Math.max(16, Math.ceil(password.length / 16) * 16));
  password.copy(padded);
  const out = Buffer.alloc(padded.length);
  let previous = requestAuth;
  for (let i = 0; i < padded.length; i += 16) {
    const key = md5(secret, previous);
    for (let j = 0; j < 16; j += 1) out[i + j] = padded[i + j]! ^ key[j]!;
    previous = out.subarray(i, i + 16);
  }
  return out;
}

function parseServer(server: string): { host: string; port: number } {
  const match = /^(.+?)(?::(\d+))?$/.exec(server.trim());
  if (!match) throw new Error('invalid RADIUS server');
  return { host: match[1]!, port: match[2] ? Number(match[2]) : DEFAULT_PORT };
}

/**
 * Sends an Access-Request. Resolves true for an Access-Accept, false for a
 * reject; throws on timeout or a malformed / unauthentic response. With a
 * non-empty shared secret the response authenticator is verified; with an
 * empty secret (nothing to key it with) it cannot be.
 */
export function radiusAuthenticate(
  options: RadiusOptions,
  username: string,
  password: string,
): Promise<boolean> {
  const { host, port } = parseServer(options.server);
  const secret = Buffer.from(options.secret, 'utf8');
  const passwordBytes = Buffer.from(password, 'utf8');
  if (passwordBytes.length > MAX_PASSWORD_BYTES) return Promise.resolve(false);
  const requestAuth = randomBytes(16);
  const id = randomBytes(1)[0]!;
  const attributes = [
    attribute(ATTR_USER_NAME, Buffer.from(username, 'utf8')),
    attribute(ATTR_USER_PASSWORD, hidePassword(passwordBytes, secret, requestAuth)),
  ];
  const nas = /^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/.exec(options.nasIp ?? '');
  if (nas) {
    const octets = nas.slice(1).map(Number);
    if (octets.every((o) => o <= 255))
      attributes.push(attribute(ATTR_NAS_IP_ADDRESS, Buffer.from(octets)));
  }
  const body = Buffer.concat(attributes);
  const header = Buffer.alloc(4);
  header[0] = ACCESS_REQUEST;
  header[1] = id;
  header.writeUInt16BE(20 + body.length, 2);
  const packet = Buffer.concat([header, requestAuth, body]);

  return new Promise<boolean>((resolve, reject) => {
    const socket = createSocket('udp4');
    const finish = (fn: () => void) => {
      clearTimeout(timer);
      socket.close();
      fn();
    };
    const timer = setTimeout(() => finish(() => reject(new Error('RADIUS timeout'))), TIMEOUT_MS);
    socket.once('error', (err) => finish(() => reject(err)));
    // A connected UDP socket only accepts datagrams from the server address.
    socket.on('message', (msg) => {
      if (msg.length < 20 || msg[1] !== id || msg.readUInt16BE(2) > msg.length) return;
      const response = msg.subarray(0, msg.readUInt16BE(2));
      if (secret.length > 0) {
        const expected = md5(response.subarray(0, 4), requestAuth, response.subarray(20), secret);
        const actual = response.subarray(4, 20);
        if (!timingSafeEqual(expected, actual)) return; // forged: ignore, keep waiting
      }
      if (response[0] === ACCESS_ACCEPT) finish(() => resolve(true));
      else if (response[0] === ACCESS_REJECT) finish(() => resolve(false));
    });
    socket.connect(port, host, () => {
      socket.send(packet, (err) => {
        if (err) finish(() => reject(err));
      });
    });
  });
}
