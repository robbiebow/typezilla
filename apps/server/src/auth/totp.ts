import { createHmac, randomBytes } from 'node:crypto';

const B32_ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
const STEP_MS = 30_000;
const CODE_DIGITS = 6;
/** Clock-skew tolerance in steps (RFC 6238 §5.2). */
const DRIFT_STEPS = 1;

function base32Encode(bytes: Buffer): string {
  let bits = '';
  for (const byte of bytes) bits += byte.toString(2).padStart(8, '0');
  const chars = (bits.match(/.{1,5}/g) ?? []).map(
    (chunk) => B32_ALPHABET[Number.parseInt(chunk.padEnd(5, '0'), 2)],
  );
  return chars.join('');
}

export function base32Decode(secret: string): Buffer {
  let bits = '';
  for (const ch of secret.replace(/=+$/, '').toUpperCase()) {
    const idx = B32_ALPHABET.indexOf(ch);
    if (idx < 0) throw new Error(`bad base32 char: ${ch}`);
    bits += idx.toString(2).padStart(5, '0');
  }
  const bytes = (bits.match(/.{8}/g) ?? []).map((b) => Number.parseInt(b, 2));
  return Buffer.from(bytes);
}

/** RFC 6238 code (HMAC-SHA1, 6 digits) for `secret` at 30s step `step`. */
function totpAt(secret: string, step: number): string {
  const counter = Buffer.alloc(8);
  counter.writeUInt32BE(Math.floor(step / 2 ** 32), 0);
  counter.writeUInt32BE(step % 2 ** 32, 4);
  const digest = createHmac('sha1', base32Decode(secret)).update(counter).digest();
  const offset = digest[digest.length - 1] & 0xf;
  const binary =
    ((digest[offset] & 0x7f) << 24) |
    (digest[offset + 1] << 16) |
    (digest[offset + 2] << 8) |
    digest[offset + 3];
  return String(binary % 10 ** CODE_DIGITS).padStart(CODE_DIGITS, '0');
}

/** Generates a random 160-bit (32 base32 character) TOTP shared secret. */
export async function generateTotpSecret(): Promise<string> {
  return base32Encode(randomBytes(20));
}

/** otpauth:// URL (RFC 6238 companion format) so authenticator apps can enroll by link/QR. */
export function otpauthUrl(secret: string, account: string, issuer = 'Typezilla'): string {
  const label = encodeURIComponent(issuer === '' ? account : `${issuer}:${account}`);
  const params = new URLSearchParams({
    secret,
    issuer,
    algorithm: 'SHA1',
    digits: String(CODE_DIGITS),
    period: '30',
  });
  return `otpauth://totp/${label}?${params.toString()}`;
}

/**
 * Verifies a 6-digit TOTP code for `secret` at time `now` (default wall clock),
 * accepting codes from the previous/next step (±1 step clock-skew tolerance).
 * Returns the matched timestep (needed for replay protection) or null.
 */
export async function verifyTotpStep(
  secret: string,
  code: string,
  now = Date.now(),
): Promise<number | null> {
  if (typeof code !== 'string' || !/^\d{6}$/.test(code)) return null;
  const step = Math.floor(now / STEP_MS);
  for (const candidate of [step - DRIFT_STEPS, step, step + DRIFT_STEPS]) {
    try {
      if (totpAt(secret, candidate) === code) return candidate;
    } catch {
      // A malformed secret never verifies.
      return null;
    }
  }
  return null;
}

/** Boolean form of {@link verifyTotpStep} for callers that do not need the matched step. */
export async function verifyTotp(secret: string, code: string, now = Date.now()): Promise<boolean> {
  return (await verifyTotpStep(secret, code, now)) !== null;
}
