import { createHmac } from 'node:crypto';
import { describe, expect, it, vi } from 'vitest';

// The builder implements TOTP server-side; these tests only need to *compute*
// reference codes (RFC 6238, HMAC-SHA1, 6 digits, 30s steps) so no library or
// implementation is duplicated — this is deterministic test infrastructure.
vi.mock('../../src/db', () => ({ prisma: {} }));

import { generateRecoveryCodes } from '../../src/repositories/mfaRepository';
import { generateTotpSecret, verifyTotp } from '../../src/auth/totp';

const B32_ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';

function base32Decode(secret: string): Buffer {
  let bits = '';
  for (const ch of secret.replace(/=+$/, '').toUpperCase()) {
    const idx = B32_ALPHABET.indexOf(ch);
    if (idx < 0) throw new Error(`bad base32 char: ${ch}`);
    bits += idx.toString(2).padStart(5, '0');
  }
  const bytes = (bits.match(/.{8}/g) ?? []).map((b) => Number.parseInt(b, 2));
  return Buffer.from(bytes);
}

/** RFC 6238 code for `secret` at 30s step `step`. */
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
  return String(binary % 10 ** 6).padStart(6, '0');
}

// Fixed wall-clock-free time: 2026-01-15T12:00:00.000Z, an exact 30s step boundary.
const NOW = Date.UTC(2026, 0, 15, 12, 0, 0);
const STEP = Math.floor(NOW / 30_000);
const SECRET = 'GEZDGNBVGY3TQOJQGEZDGNBVGY3TQOJQ'; // base32, 20 bytes

describe('generateTotpSecret', () => {
  it('returns a 32-character base32 (RFC 4648) secret', async () => {
    const secret = await generateTotpSecret();

    expect(secret).toMatch(/^[A-Z2-7]{32}$/);
  });

  it('returns a different secret on each call', async () => {
    const a = await generateTotpSecret();
    const b = await generateTotpSecret();

    expect(a).not.toBe(b);
  });
});

describe('verifyTotp(secret, code, now?)', () => {
  it('accepts the code for the current 30s step at a fixed time', async () => {
    expect(await verifyTotp(SECRET, totpAt(SECRET, STEP), NOW)).toBe(true);
  });

  it('accepts the previous step code (±1 step clock-skew tolerance)', async () => {
    expect(await verifyTotp(SECRET, totpAt(SECRET, STEP - 1), NOW)).toBe(true);
  });

  it('accepts the next step code (±1 step clock-skew tolerance)', async () => {
    expect(await verifyTotp(SECRET, totpAt(SECRET, STEP + 1), NOW)).toBe(true);
  });

  it('rejects a code from a non-adjacent step', async () => {
    expect(await verifyTotp(SECRET, totpAt(SECRET, STEP - 2), NOW)).toBe(false);
    expect(await verifyTotp(SECRET, totpAt(SECRET, STEP + 2), NOW)).toBe(false);
  });

  it('rejects a code generated from a different secret', async () => {
    const other = 'MFRGGZDFMZTWQ2LKNNWG23TPOBYXE46F';

    expect(await verifyTotp(other, totpAt(SECRET, STEP), NOW)).toBe(false);
  });

  it('rejects malformed codes instead of throwing', async () => {
    expect(await verifyTotp(SECRET, 'not-a-code', NOW)).toBe(false);
    expect(await verifyTotp(SECRET, '12345', NOW)).toBe(false);
    expect(await verifyTotp(SECRET, '1234567', NOW)).toBe(false);
  });
});

describe('generateRecoveryCodes', () => {
  it('returns 8 unique codes in the XXXX-XXXX format', async () => {
    const codes = await generateRecoveryCodes();

    expect(codes).toHaveLength(8);
    for (const code of codes) expect(code).toMatch(/^[A-Z0-9]{4}-[A-Z0-9]{4}$/);
    expect(new Set(codes).size).toBe(8);
  });

  it('returns a fresh set on each call', async () => {
    const a = await generateRecoveryCodes();
    const b = await generateRecoveryCodes();

    expect(a).not.toEqual(b);
  });
});
