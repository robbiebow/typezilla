import { createBugSchema } from '@bugzilla/shared';
import { describe, expect, it, vi } from 'vitest';
import { buildApp } from '../../src/app';
import {
  ConflictError,
  ForbiddenError,
  NotFoundError,
  UnauthorizedError,
  ValidationError,
  WatchError,
  WorkflowError,
} from '../../src/errors';

vi.mock('../../src/db', () => ({ prisma: {} }));

describe('error classes', () => {
  it.each([
    ['NotFoundError', NotFoundError],
    ['UnauthorizedError', UnauthorizedError],
    ['ConflictError', ConflictError],
    ['ValidationError', ValidationError],
    ['ForbiddenError', ForbiddenError],
    ['WorkflowError', WorkflowError],
    ['WatchError', WatchError],
  ])('%s carries its class name and message', (name, Cls) => {
    const err = new Cls('boom');

    expect(err).toBeInstanceOf(Error);
    expect(err.name).toBe(name);
    expect(err.message).toBe('boom');
  });
});

describe('WatchError', () => {
  it('carries a stable code', () => {
    const err = new WatchError('cannot watch yourself');

    expect(err).toBeInstanceOf(Error);
    expect((err as Error & { code?: string }).code).toBe('WATCH_ERROR');
  });
});

describe('app error handler', () => {
  async function respond(thrower: () => never) {
    const app = buildApp();
    app.get('/_t', async () => thrower());
    const res = await app.inject({ method: 'GET', url: '/_t' });
    await app.close();
    return res;
  }

  it.each([
    ['NotFoundError', () => new NotFoundError('missing'), 404, 'NOT_FOUND'],
    ['UnauthorizedError', () => new UnauthorizedError('nope'), 401, 'UNAUTHORIZED'],
    ['ConflictError', () => new ConflictError('dup'), 409, 'CONFLICT'],
    ['ValidationError', () => new ValidationError('bad'), 400, 'VALIDATION_ERROR'],
    ['ForbiddenError', () => new ForbiddenError('no'), 403, 'FORBIDDEN'],
    ['WorkflowError', () => new WorkflowError('bad move'), 409, 'WORKFLOW_ERROR'],
  ])('maps %s to its HTTP status with the error envelope', async (_n, make, status, code) => {
    const res = await respond(() => {
      throw make();
    });

    expect(res.statusCode).toBe(status);
    expect(res.json()).toEqual({ error: { code, message: expect.any(String) } });
  });

  it('uses the thrown error message in the envelope', async () => {
    const res = await respond(() => {
      throw new ConflictError('dup');
    });

    expect(res.json().error.message).toBe('dup');
  });

  it('maps a Zod error to 400 VALIDATION_ERROR', async () => {
    const res = await respond(() => {
      createBugSchema.parse({});
      throw new Error('unreachable');
    });

    expect(res.statusCode).toBe(400);
    expect(res.json()).toEqual({ error: { code: 'VALIDATION_ERROR', message: expect.any(String) } });
  });
});
