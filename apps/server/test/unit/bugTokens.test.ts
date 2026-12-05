import { describe, expect, it } from 'vitest';
import {
  assertTokenSecretConfigured,
  issueMassToken,
  issueUpdateToken,
  resolveTokenSecret,
  verifyMassToken,
  verifyUpdateToken,
} from '../../src/bugTokens';

const NOW = new Date('2026-03-01T12:00:00.000Z');
const LATER = new Date('2026-03-01T12:01:00.000Z');
const version = {
  credential: 'session-credential-a',
  bugId: 42,
  deltaTs: '2026-03-01T11:59:58.123Z',
  activityId: 91,
  commentId: 17,
};

describe('update token issuance and verification', () => {
  it('round-trips canonical version data and is deterministic for identical inputs', () => {
    const first = issueUpdateToken(version, NOW);
    const second = issueUpdateToken(version, NOW);

    expect(first).toBe(second);
    expect(verifyUpdateToken(first, { credential: version.credential, bugId: 42 }, LATER)).toEqual({
      bugId: 42,
      deltaTs: version.deltaTs,
      activityId: 91,
      commentId: 17,
    });
  });

  it('rejects a tampered token and a token used for another bug', () => {
    const token = issueUpdateToken(version, NOW);
    const tampered = `${token.slice(0, -1)}${token.endsWith('a') ? 'b' : 'a'}`;

    expect(
      verifyUpdateToken(tampered, { credential: version.credential, bugId: 42 }, LATER),
    ).toBeNull();
    expect(
      verifyUpdateToken(token, { credential: version.credential, bugId: 43 }, LATER),
    ).toBeNull();
  });

  it('rejects cross-credential and expired tokens', () => {
    const token = issueUpdateToken(version, NOW);

    expect(
      verifyUpdateToken(token, { credential: 'session-credential-b', bugId: 42 }, LATER),
    ).toBeNull();
    expect(
      verifyUpdateToken(
        token,
        { credential: version.credential, bugId: 42 },
        new Date('2026-03-01T12:16:00.000Z'),
      ),
    ).toBeNull();
  });
});

describe('mass token binding', () => {
  it('binds verification to the actor credential and sorted unique bug IDs', () => {
    const token = issueMassToken({ credential: 'mass-session', ids: [9, 2, 9, 4] }, NOW);

    expect(verifyMassToken(token, { credential: 'mass-session', ids: [4, 9, 2] }, LATER)).toEqual({
      ids: [2, 4, 9],
    });
    expect(verifyMassToken(token, { credential: 'mass-session', ids: [2, 4] }, LATER)).toBeNull();
    expect(
      verifyMassToken(token, { credential: 'other-session', ids: [2, 4, 9] }, LATER),
    ).toBeNull();
  });
});

/**
 * M3 gate security warning: the HMAC secret fell back to a hardcoded string.
 * In production a missing BUG_TOKEN_SECRET must fail closed (no token
 * handling at all); the deterministic fallback stays for test/dev.
 */
describe('token secret resolution', () => {
  it('uses the configured secret when present', () => {
    expect(resolveTokenSecret({ BUG_TOKEN_SECRET: 'configured' })).toBe('configured');
  });

  it('falls back deterministically for test and dev', () => {
    expect(resolveTokenSecret({ NODE_ENV: 'test' })).toBe('typezilla-form-token-secret');
    expect(resolveTokenSecret({ NODE_ENV: 'development' })).toBe('typezilla-form-token-secret');
    expect(resolveTokenSecret({})).toBe('typezilla-form-token-secret');
  });

  it('fails closed in production when BUG_TOKEN_SECRET is missing', () => {
    expect(() => resolveTokenSecret({ NODE_ENV: 'production' })).toThrow(/BUG_TOKEN_SECRET/);
    expect(() => resolveTokenSecret({ NODE_ENV: 'production', BUG_TOKEN_SECRET: '' })).toThrow(
      /BUG_TOKEN_SECRET/,
    );
    expect(resolveTokenSecret({ NODE_ENV: 'production', BUG_TOKEN_SECRET: 'prod-secret' })).toBe(
      'prod-secret',
    );
  });

  it('assertTokenSecretConfigured only throws for a production process without the secret', () => {
    const saved = { nodeEnv: process.env.NODE_ENV, secret: process.env.BUG_TOKEN_SECRET };
    try {
      process.env.NODE_ENV = 'development';
      delete process.env.BUG_TOKEN_SECRET;
      expect(() => assertTokenSecretConfigured()).not.toThrow();

      process.env.NODE_ENV = 'production';
      expect(() => assertTokenSecretConfigured()).toThrow(/BUG_TOKEN_SECRET/);

      process.env.BUG_TOKEN_SECRET = 'boot-secret';
      expect(() => assertTokenSecretConfigured()).not.toThrow();
    } finally {
      if (saved.nodeEnv === undefined) delete process.env.NODE_ENV;
      else process.env.NODE_ENV = saved.nodeEnv;
      if (saved.secret === undefined) delete process.env.BUG_TOKEN_SECRET;
      else process.env.BUG_TOKEN_SECRET = saved.secret;
    }
  });
});
