import bcrypt from 'bcrypt';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { buildApp } from '../../src/app';

vi.mock('../../src/db', () => ({
  prisma: {
    user: { findUnique: vi.fn(async () => null), findFirst: vi.fn(async () => null) },
    session: { create: vi.fn() },
    // Site-parameter hook + account policy read the parameter table per request;
    // empty rows fall back to registry defaults.
    systemParameter: { findMany: vi.fn(async () => []) },
  },
}));

afterEach(() => {
  vi.restoreAllMocks();
});

async function login(payload: unknown) {
  const app = buildApp();
  const res = await app.inject({ method: 'POST', url: '/auth/login', payload: payload as object });
  await app.close();
  return res;
}

describe('POST /auth/login (unit)', () => {
  it('returns 400 for an invalid body', async () => {
    const res = await login({ email: 'not-an-email' });

    expect(res.statusCode).toBe(400);
  });

  it('still calls bcrypt.compare (against a dummy hash) when the user does not exist', async () => {
    const compare = vi.spyOn(bcrypt, 'compare');

    const res = await login({ email: 'ghost@x.io', password: 'password123' });

    expect(compare).toHaveBeenCalledTimes(1);
    expect(res.statusCode).toBe(401);
  });

  it('compares against a bcrypt-format hash, not the plaintext, for an unknown user', async () => {
    const compare = vi.spyOn(bcrypt, 'compare');

    await login({ email: 'ghost@x.io', password: 'password123' });

    const [plain, hash] = compare.mock.calls[0] ?? [];
    expect(plain).toBe('password123');
    expect(String(hash)).toMatch(/^\$2[aby]\$\d{2}\$/);
  });
});
