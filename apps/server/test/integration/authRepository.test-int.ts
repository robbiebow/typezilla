import bcrypt from 'bcrypt';
import { describe, expect, it } from 'vitest';
import { prisma } from '../../src/db';
import { ConflictError, ValidationError } from '../../src/errors';
import {
  activateUser,
  createApiKey,
  registerUser,
} from '../../src/repositories/authRepository';
import { createUser } from '../helpers/fixtures';

const input = { email: 'new@x.io', password: 'password123' };
const HEX64 = /^[0-9a-f]{64}$/;

describe('registerUser', () => {
  it('creates an inactive user and returns its id', async () => {
    const { userId } = await registerUser(input);

    const user = await prisma.user.findUniqueOrThrow({ where: { id: userId } });
    expect(user).toMatchObject({ email: 'new@x.io', isActive: false });
  });

  it('stores a bcrypt hash of the password, never the plaintext', async () => {
    const { userId } = await registerUser(input);

    const user = await prisma.user.findUniqueOrThrow({ where: { id: userId } });
    expect(user.passwordHash).not.toBe(input.password);
    expect(user.passwordHash).toMatch(/^\$2[aby]\$/);
    expect(await bcrypt.compare(input.password, user.passwordHash)).toBe(true);
  });

  it('returns a 64-character hex activation token', async () => {
    const { activationToken } = await registerUser(input);

    expect(activationToken).toMatch(HEX64);
  });

  it('creates an unused activation token expiring about 24 hours from now', async () => {
    const before = Date.now();
    const { userId } = await registerUser(input);

    const token = await prisma.activationToken.findFirstOrThrow({ where: { userId } });
    const delta = token.expiresAt.getTime() - before;
    expect(token.usedAt).toBeNull();
    expect(delta).toBeGreaterThan(24 * 3_600_000 - 60_000);
    expect(delta).toBeLessThan(24 * 3_600_000 + 60_000);
  });

  it('throws ConflictError for a duplicate email', async () => {
    await registerUser(input);

    await expect(registerUser(input)).rejects.toBeInstanceOf(ConflictError);
  });

  it('leaves exactly one user and one token after a duplicate attempt', async () => {
    await registerUser(input);
    await registerUser(input).catch(() => undefined);

    expect(await prisma.user.count()).toBe(1);
    expect(await prisma.activationToken.count()).toBe(1);
  });

  it('throws on an invalid email before writing anything', async () => {
    await expect(registerUser({ email: 'bad', password: 'password123' })).rejects.toThrow();

    expect(await prisma.user.count()).toBe(0);
  });

  it('throws on a short password before writing anything', async () => {
    await expect(registerUser({ email: 'a@x.io', password: 'short' })).rejects.toThrow();

    expect(await prisma.user.count()).toBe(0);
    expect(await prisma.activationToken.count()).toBe(0);
  });
});

describe('activateUser', () => {
  it('activates the user and stamps usedAt on a valid token', async () => {
    const { userId, activationToken } = await registerUser(input);

    await activateUser(activationToken);

    const user = await prisma.user.findUniqueOrThrow({ where: { id: userId } });
    const token = await prisma.activationToken.findFirstOrThrow({ where: { userId } });
    expect(user.isActive).toBe(true);
    expect(token.usedAt).toBeInstanceOf(Date);
  });

  it('rejects a second use of the same token with ValidationError', async () => {
    const { activationToken } = await registerUser(input);
    await activateUser(activationToken);

    await expect(activateUser(activationToken)).rejects.toBeInstanceOf(ValidationError);
  });

  it('rejects an expired token and leaves the user inactive', async () => {
    const { userId, activationToken } = await registerUser(input);
    await prisma.activationToken.updateMany({
      where: { userId },
      data: { expiresAt: new Date(Date.now() - 1000) },
    });

    await expect(activateUser(activationToken)).rejects.toBeInstanceOf(ValidationError);

    const user = await prisma.user.findUniqueOrThrow({ where: { id: userId } });
    expect(user.isActive).toBe(false);
  });

  it('rejects an unknown token with ValidationError', async () => {
    await expect(activateUser('f'.repeat(64))).rejects.toBeInstanceOf(ValidationError);
  });

  it('uses the same message for unknown, expired and used tokens', async () => {
    const { userId, activationToken } = await registerUser(input);
    const unknown = await activateUser('f'.repeat(64)).catch((e: Error) => e.message);
    await prisma.activationToken.updateMany({
      where: { userId },
      data: { expiresAt: new Date(Date.now() - 1000) },
    });
    const expired = await activateUser(activationToken).catch((e: Error) => e.message);
    await prisma.activationToken.updateMany({
      where: { userId },
      data: { expiresAt: new Date(Date.now() + 60_000), usedAt: new Date() },
    });
    const used = await activateUser(activationToken).catch((e: Error) => e.message);

    expect(typeof unknown).toBe('string');
    expect(expired).toBe(unknown);
    expect(used).toBe(unknown);
  });
});

describe('createApiKey', () => {
  it('returns id, name and a 64-character hex key', async () => {
    const user = await createUser();

    const created = await createApiKey(user.id, { name: 'ci' });

    expect(created).toMatchObject({ name: 'ci', key: expect.stringMatching(HEX64) });
    expect(created.id).toBeDefined();
  });

  it('stores a keyHash that differs from the plaintext and keeps no plaintext anywhere', async () => {
    const user = await createUser();

    const created = await createApiKey(user.id, { name: 'ci' });

    const row = await prisma.apiKey.findFirstOrThrow({ where: { userId: user.id } });
    expect(row.keyHash).not.toBe(created.key);
    expect(JSON.stringify(row)).not.toContain(created.key);
    expect(row.revokedAt).toBeNull();
  });

  it('throws on an empty name before writing anything', async () => {
    const user = await createUser();

    await expect(createApiKey(user.id, { name: '' })).rejects.toThrow();

    expect(await prisma.apiKey.count()).toBe(0);
  });

  it('generates a different key on every call', async () => {
    const user = await createUser();

    const a = await createApiKey(user.id, { name: 'a' });
    const b = await createApiKey(user.id, { name: 'b' });

    expect(a.key).not.toBe(b.key);
  });
});
