import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { buildApp } from '../../src/app';

let app: ReturnType<typeof buildApp>;
beforeEach(() => {
  app = buildApp();
});
afterEach(async () => {
  await app.close();
});

const EXPECTED: Record<string, string[]> = {
  '/rest/bug': ['get', 'post'],
  '/rest/bug/{id}': ['get', 'put'],
  '/rest/bug/{id}/comment': ['get', 'post'],
  '/rest/bug/{id}/attachment': ['get', 'post'],
  '/rest/attachment/{id}': ['get'],
  '/rest/bug/{id}/flag': ['get', 'post'],
  '/rest/bug/{id}/flag/{flagId}': ['delete'],
};

async function spec() {
  const res = await app.inject({ method: 'GET', url: '/documentation/json' });
  expect(res.statusCode).toBe(200);
  return res.json();
}

describe('OpenAPI document', () => {
  it('serves the spec at /documentation/json', async () => {
    const doc = await spec();

    expect(doc.openapi).toMatch(/^3\./);
  });

  it('documents all 12 REST operations with the right methods', async () => {
    const doc = await spec();

    for (const [path, methods] of Object.entries(EXPECTED)) {
      expect(Object.keys(doc.paths[path] ?? {}).sort(), path).toEqual([...methods].sort());
    }
  });

  it('documents only the /rest operations (plus none missing)', async () => {
    const doc = await spec();

    const rest = Object.keys(doc.paths).filter((p) => p.startsWith('/rest/')).sort();
    expect(rest).toEqual(Object.keys(EXPECTED).sort());
  });

  it('gives every REST operation tags and a success response', async () => {
    const doc = await spec();

    for (const [path, item] of Object.entries<Record<string, any>>(doc.paths)) {
      if (!path.startsWith('/rest/')) continue;
      for (const [method, op] of Object.entries<any>(item)) {
        expect(op.tags?.length, `${method} ${path} tags`).toBeGreaterThan(0);
        expect(Object.keys(op.responses ?? {}).some((c) => c.startsWith('2')), `${method} ${path} 2xx`).toBe(true);
      }
    }
  });

  it('matches the committed snapshot (volatile fields stripped)', async () => {
    const { servers: _servers, ...stable } = await spec();

    expect(stable).toMatchSnapshot();
  });
});
