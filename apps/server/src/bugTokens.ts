import { createHmac, timingSafeEqual } from 'node:crypto';

/**
 * Signed form tokens for optimistic-concurrency (mid-air) protection.
 *
 * Tokens are deterministic HMAC-SHA256 signatures over a canonical JSON
 * payload (kind, credential, expiry and version data), so re-issuing a token
 * for identical version data yields an identical string. Verification is
 * bound to the actor credential and (for updates) the bug id, and every token
 * expires after TOKEN_TTL_MS.
 */

const TOKEN_TTL_MS = 15 * 60 * 1000;

/**
 * Resolves the HMAC signing secret. The deterministic fallback is for
 * test/dev only; in production a missing `BUG_TOKEN_SECRET` is a
 * misconfiguration that must fail closed (see `assertTokenSecretConfigured`).
 */
export function resolveTokenSecret(
  env: NodeJS.ProcessEnv = process.env,
): string {
  const configured = env.BUG_TOKEN_SECRET;
  if (configured) return configured;
  if (env.NODE_ENV === 'production') {
    throw new Error('BUG_TOKEN_SECRET must be set in production');
  }
  return 'typezilla-form-token-secret';
}

/** Fails closed at startup: production without BUG_TOKEN_SECRET refuses to boot. */
export function assertTokenSecretConfigured(): void {
  resolveTokenSecret();
}

/** Lazily resolved, cached secret: importing this module never throws. */
let secretCache: string | null = null;
function secret(): string {
  if (secretCache === null) secretCache = resolveTokenSecret();
  return secretCache;
}

/** Canonical version data captured when a bug detail was rendered. */
export interface UpdateVersion {
  credential: string;
  bugId: number;
  /** ISO-8601 of the bug's updatedAt at render time. */
  deltaTs: string;
  /** High-water activity row id at render time (same-timestamp detection). */
  activityId: number;
  /** High-water comment row id at render time. */
  commentId: number;
}

/** The version data a verified update token carries back to the caller. */
export interface UpdateTokenData {
  bugId: number;
  deltaTs: string;
  activityId: number;
  commentId: number;
}

interface TokenPayload {
  kind: 'update' | 'mass';
  credential: string;
  exp: number;
  bugId?: number;
  deltaTs?: string;
  activityId?: number;
  commentId?: number;
  ids?: number[];
}

function sign(payload: string): string {
  return createHmac('sha256', secret()).update(payload).digest('hex');
}

function encode(payload: TokenPayload): string {
  const body = Buffer.from(JSON.stringify(payload)).toString('base64url');
  return `${body}.${sign(body)}`;
}

function decode(token: string, now: Date): TokenPayload | null {
  const dot = token.lastIndexOf('.');
  if (dot <= 0) return null;
  const body = token.slice(0, dot);
  const mac = token.slice(dot + 1);
  const expected = createHmac('sha256', secret()).update(body).digest();
  if (!/^[0-9a-f]+$/.test(mac) || mac.length !== expected.length * 2) return null;
  if (!timingSafeEqual(Buffer.from(mac, 'hex'), expected)) return null;
  let parsed: unknown;
  try {
    parsed = JSON.parse(Buffer.from(body, 'base64url').toString('utf8'));
  } catch {
    return null;
  }
  if (typeof parsed !== 'object' || parsed === null) return null;
  const payload = parsed as Partial<TokenPayload>;
  if (payload.kind !== 'update' && payload.kind !== 'mass') return null;
  if (typeof payload.credential !== 'string') return null;
  if (typeof payload.exp !== 'number' || payload.exp < now.getTime()) return null;
  return payload as TokenPayload;
}

function expiresAt(now: Date): number {
  return now.getTime() + TOKEN_TTL_MS;
}

/** Issues a credential-bound update token for a canonical bug version. */
export function issueUpdateToken(version: UpdateVersion, now: Date): string {
  return encode({
    kind: 'update',
    credential: version.credential,
    exp: expiresAt(now),
    bugId: version.bugId,
    deltaTs: version.deltaTs,
    activityId: version.activityId,
    commentId: version.commentId,
  });
}

/**
 * Verifies an update token against the actor credential and bug id.
 * Returns the token's version data, or null when tampered, cross-credential,
 * cross-bug, or expired.
 */
export function verifyUpdateToken(
  token: string,
  expected: { credential: string; bugId: number },
  now: Date,
): UpdateTokenData | null {
  const payload = decode(token, now);
  if (payload?.kind !== 'update') return null;
  if (payload.credential !== expected.credential) return null;
  if (typeof payload.bugId !== 'number' || payload.bugId !== expected.bugId) return null;
  if (typeof payload.deltaTs !== 'string') return null;
  if (typeof payload.activityId !== 'number' || typeof payload.commentId !== 'number') return null;
  return {
    bugId: payload.bugId,
    deltaTs: payload.deltaTs,
    activityId: payload.activityId,
    commentId: payload.commentId,
  };
}

/** Issues a credential-bound mass token for a set of bug ids. */
export function issueMassToken(input: { credential: string; ids: number[] }, now: Date): string {
  return encode({
    kind: 'mass',
    credential: input.credential,
    exp: expiresAt(now),
    ids: canonicalIds(input.ids),
  });
}

/**
 * Verifies a mass token against the actor credential and the requested id set
 * (compared as sorted, deduplicated ids). Returns the canonical ids or null.
 */
export function verifyMassToken(
  token: string,
  expected: { credential: string; ids: number[] },
  now: Date,
): { ids: number[] } | null {
  const payload = decode(token, now);
  if (payload?.kind !== 'mass') return null;
  if (payload.credential !== expected.credential) return null;
  if (!Array.isArray(payload.ids) || !payload.ids.every((v) => typeof v === 'number')) return null;
  const wanted = canonicalIds(expected.ids);
  if (JSON.stringify(payload.ids) !== JSON.stringify(wanted)) return null;
  return { ids: wanted };
}

/** Sorted, deduplicated ids — the canonical mass-token binding. */
function canonicalIds(ids: number[]): number[] {
  return [...new Set(ids)].sort((a, b) => a - b);
}
