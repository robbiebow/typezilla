import { createBugSchema } from '@typezilla/shared';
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

// The app site-parameter hook reads the parameter table on every request;
// it gets an empty one and falls back to registry defaults.
vi.mock('../../src/db', () => ({
  prisma: { systemParameter: { findMany: vi.fn(async () => []) } },
}));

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

describe('app not-found handler', () => {
  it('returns the 404 envelope for an unknown route', async () => {
    const app = buildApp();
    const res = await app.inject({ method: 'GET', url: '/no-such-route' });
    await app.close();

    expect(res.statusCode).toBe(404);
    expect(res.json()).toEqual({ error: true, code: 404, message: expect.any(String) });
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
    ['NotFoundError', () => new NotFoundError('missing'), 404],
    ['UnauthorizedError', () => new UnauthorizedError('nope'), 401],
    ['ConflictError', () => new ConflictError('dup'), 409],
    ['ValidationError', () => new ValidationError('bad'), 400],
    ['ForbiddenError', () => new ForbiddenError('no'), 403],
    ['WorkflowError', () => new WorkflowError('bad move'), 409],
  ])('maps %s to a numeric-code envelope equal to its HTTP status', async (_n, make, status) => {
    const res = await respond(() => {
      throw make();
    });

    expect(res.statusCode).toBe(status);
    expect(res.json()).toEqual({ error: true, code: status, message: expect.any(String) });
  });

  it('uses the thrown error message in the envelope', async () => {
    const res = await respond(() => {
      throw new ConflictError('dup');
    });

    expect(res.json().message).toBe('dup');
  });

  it('maps WatchError to a 400 envelope with a numeric code (not its string code)', async () => {
    const res = await respond(() => {
      throw new WatchError('secret detail');
    });

    expect(res.statusCode).toBe(400);
    expect(res.json()).toEqual({ error: true, code: 400, message: 'secret detail' });
  });

  it('masks the message of an unknown error as a 500', async () => {
    const res = await respond(() => {
      throw new Error('db password is hunter2');
    });

    expect(res.statusCode).toBe(500);
    expect(res.json()).toEqual({ error: true, code: 500, message: 'internal server error' });
  });

  it('maps a Zod error to a 400 envelope', async () => {
    const res = await respond(() => {
      createBugSchema.parse({});
      throw new Error('unreachable');
    });

    expect(res.statusCode).toBe(400);
    expect(res.json()).toEqual({ error: true, code: 400, message: expect.any(String) });
  });
});

describe('error handler logging', () => {
  async function logsFor(thrower: () => never) {
    const lines: string[] = [];
    const app = buildApp({ logStream: { write: (line: string) => void lines.push(line) } });
    app.get('/_t', async () => thrower());
    await app.inject({ method: 'GET', url: '/_t' });
    await app.close();
    return lines.map((l) => JSON.parse(l) as Record<string, unknown>);
  }

  it('logs 4xx errors without the err object or stack', async () => {
    const entries = await logsFor(() => {
      throw new NotFoundError('no such bug');
    });
    const entry = entries.find((e) => e.statusCode === 404);

    expect(entry).toBeDefined();
    expect(entry).not.toHaveProperty('err');
    expect(JSON.stringify(entry)).not.toContain('stack');
  });
});
