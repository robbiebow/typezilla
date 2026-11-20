import { describe, expect, it } from 'vitest';
import {
  activateSchema,
  createApiKeySchema,
  loginSchema,
  registerSchema,
} from '@typezilla/shared';

const valid = { email: 'a@x.io', password: 'password1' };

describe('registerSchema', () => {
  it('accepts a valid email and password', () => {
    expect(registerSchema.safeParse(valid).success).toBe(true);
  });

  it('rejects a malformed email', () => {
    expect(registerSchema.safeParse({ ...valid, email: 'not-an-email' }).success).toBe(false);
  });

  it('rejects a password shorter than 8 characters', () => {
    expect(registerSchema.safeParse({ ...valid, password: '1234567' }).success).toBe(false);
  });

  it('accepts a password of exactly 8 characters', () => {
    expect(registerSchema.safeParse({ ...valid, password: 'abcd1234' }).success).toBe(true);
  });

  it('rejects a missing password', () => {
    expect(registerSchema.safeParse({ email: 'a@x.io' }).success).toBe(false);
  });
});

describe('loginSchema', () => {
  it('accepts an email and a password', () => {
    expect(loginSchema.safeParse(valid).success).toBe(true);
  });

  it('rejects a missing email', () => {
    expect(loginSchema.safeParse({ password: 'x' }).success).toBe(false);
  });

  it('rejects a missing password', () => {
    expect(loginSchema.safeParse({ email: 'a@x.io' }).success).toBe(false);
  });
});

describe('createApiKeySchema', () => {
  it('accepts a non-empty name', () => {
    expect(createApiKeySchema.safeParse({ name: 'ci' }).success).toBe(true);
  });

  it('rejects an empty name', () => {
    expect(createApiKeySchema.safeParse({ name: '' }).success).toBe(false);
  });
});

describe('activateSchema', () => {
  it('accepts a non-empty token', () => {
    expect(activateSchema.safeParse({ token: 'abc' }).success).toBe(true);
  });

  it('rejects an empty token', () => {
    expect(activateSchema.safeParse({ token: '' }).success).toBe(false);
  });
});
