import { describe, expect, it, vi } from 'vitest';
import { buildApp } from '../../src/app';

// No DB in unit tests: any repository call would fail, so 400s must come from validation.
vi.mock('../../src/db', () => ({ prisma: {} }));

async function register(payload: unknown) {
  const app = buildApp();
  const res = await app.inject({ method: 'POST', url: '/auth/register', payload: payload as object });
  await app.close();
  return res;
}

describe('POST /auth/register validation', () => {
  it('returns 400 for an invalid email', async () => {
    const res = await register({ email: 'bad', password: 'password123' });

    expect(res.statusCode).toBe(400);
    expect(res.json()).toEqual({ error: true, code: 400, message: expect.any(String) });
  });

  it('returns 400 for a password shorter than 8 characters', async () => {
    const res = await register({ email: 'a@x.io', password: 'short' });

    expect(res.statusCode).toBe(400);
  });

  it('returns 400 for an empty body', async () => {
    const res = await register({});

    expect(res.statusCode).toBe(400);
  });

  it('never includes passwordHash in an error response', async () => {
    const res = await register({ email: 'bad', password: 'password123' });

    expect(res.body).not.toContain('passwordHash');
  });
});
