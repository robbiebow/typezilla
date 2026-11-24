import { describe, expect, it } from 'vitest';
import {
  issueMassToken,
  issueUpdateToken,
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

    expect(verifyUpdateToken(tampered, { credential: version.credential, bugId: 42 }, LATER)).toBeNull();
    expect(verifyUpdateToken(token, { credential: version.credential, bugId: 43 }, LATER)).toBeNull();
  });

  it('rejects cross-credential and expired tokens', () => {
    const token = issueUpdateToken(version, NOW);

    expect(verifyUpdateToken(token, { credential: 'session-credential-b', bugId: 42 }, LATER)).toBeNull();
    expect(
      verifyUpdateToken(token, { credential: version.credential, bugId: 42 }, new Date('2026-03-01T12:16:00.000Z')),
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
    expect(verifyMassToken(token, { credential: 'other-session', ids: [2, 4, 9] }, LATER)).toBeNull();
  });
});
