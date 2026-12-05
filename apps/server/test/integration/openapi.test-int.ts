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
  '/rest/bug/mass-change': ['post'],
  '/rest/bug/mass-change/token': ['post'],
  '/rest/bug/{id}': ['get', 'put'],
  '/rest/bug/{id}/clone': ['get'],
  '/rest/bug/{id}/comment': ['get', 'post'],
  '/rest/bug/{id}/comment/{commentId}': ['put'],
  '/rest/flag-type': ['get', 'post'],
  '/rest/whine': ['get', 'post'],
  '/rest/whine/{id}': ['delete'],
  '/rest/user/{email}': ['get'],
  '/rest/bug/{id}/attachment': ['get', 'post'],
  '/rest/attachment/{id}': ['get', 'put', 'patch', 'delete'],
  '/rest/attachment/{id}/diff': ['get'],
  '/rest/attachment/{id}/tools': ['get'],
  '/rest/attachment/interdiff': ['get'],
  '/rest/bug/{id}/flag': ['get', 'post'],
  '/rest/bug/{id}/flag/{flagId}': ['delete'],
  '/rest/bug/{id}/dependency': ['get', 'post'],
  '/rest/bug/{id}/dependency/{blockerId}': ['delete'],
  '/rest/bug/{id}/cc': ['get', 'post'],
  '/rest/bug/{id}/cc/{email}': ['delete'],
  '/rest/bug/{id}/vote': ['get', 'post', 'delete'],
  '/rest/bug/{id}/history': ['get'],
  '/rest/bug/{id}/see_also': ['get', 'post', 'delete'],
  '/rest/saved-search': ['get', 'post'],
  '/rest/saved-search/{id}/run': ['get'],
  '/rest/saved-search/{id}': ['get', 'delete'],
  '/rest/saved-search/{id}/groups/{groupId}': ['put', 'delete'],
  '/rest/user/watch': ['get', 'post'],
  '/rest/user/watch/{userId}': ['delete'],
  '/rest/user/component-watch': ['get', 'post'],
  '/rest/user/component-watch/{componentId}': ['delete'],
  '/rest/user/preferences': ['get', 'put'],
  '/rest/report': ['get'],
  '/rest/report/time': ['get'],
};

async function spec() {
  const res = await app.inject({ method: 'GET', url: '/documentation/json' });
  expect(res.statusCode).toBe(200);
  return res.json();
}

function collectEnumValues(schema: unknown): unknown[] {
  if (!schema || typeof schema !== 'object') return [];
  return Object.entries(schema).flatMap(([key, value]) =>
    key === 'enum' && Array.isArray(value) ? value : collectEnumValues(value),
  );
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

    const rest = Object.keys(doc.paths)
      .filter((p) => p.startsWith('/rest/'))
      .sort();
    expect(rest).toEqual(Object.keys(EXPECTED).sort());
  });

  it('gives every REST operation tags and a success response', async () => {
    const doc = await spec();

    for (const [path, item] of Object.entries<Record<string, any>>(doc.paths)) {
      if (!path.startsWith('/rest/')) continue;
      for (const [method, op] of Object.entries<any>(item)) {
        expect(op.tags?.length, `${method} ${path} tags`).toBeGreaterThan(0);
        expect(
          Object.keys(op.responses ?? {}).some((c) => c.startsWith('2')),
          `${method} ${path} 2xx`,
        ).toBe(true);
      }
    }
  });

  it('documents non-empty response body schemas on key routes', async () => {
    const doc = await spec();

    // Bug list — must document the paginated envelope
    const bugList =
      doc.paths['/rest/bug'].get.responses?.['200']?.content?.['application/json']?.schema;
    expect(bugList?.properties?.data, 'GET /rest/bug: data').toBeDefined();
    expect(bugList?.properties?.total, 'GET /rest/bug: total').toBeDefined();

    // Bug get — must document id and summary
    const bugGet =
      doc.paths['/rest/bug/{id}'].get.responses?.['200']?.content?.['application/json']?.schema;
    expect(bugGet?.properties?.id, 'GET /rest/bug/:id: id').toBeDefined();
    expect(bugGet?.properties?.summary, 'GET /rest/bug/:id: summary').toBeDefined();
    expect(bugGet?.properties?.delta_ts, 'GET /rest/bug/:id: delta_ts').toBeDefined();
    expect(bugGet?.properties?.updateToken, 'GET /rest/bug/:id: updateToken').toBeDefined();

    const massToken =
      doc.paths['/rest/bug/mass-change/token'].post.requestBody.content['application/json'].schema;
    const massUpdate = doc.paths['/rest/bug/mass-change'].post;
    expect(massToken.properties.ids).toBeDefined();
    expect(massUpdate.requestBody.content['application/json'].schema.properties).toMatchObject({
      ids: expect.any(Object),
      patch: expect.any(Object),
      token: expect.any(Object),
    });
    expect(massUpdate.responses['200'].content['application/json'].schema.properties).toMatchObject(
      {
        data: expect.any(Object),
        total: expect.any(Object),
      },
    );

    // Comment list — must document paginated envelope
    const commentList =
      doc.paths['/rest/bug/{id}/comment'].get.responses?.['200']?.content?.['application/json']
        ?.schema;
    expect(commentList?.properties?.data, 'GET comments: data').toBeDefined();
    expect(commentList?.properties?.total, 'GET comments: total').toBeDefined();
  });

  it('documents the bug fields usable in chart conditions (Wave 2: includes votes)', async () => {
    const doc = await spec();

    const chartFields =
      doc.paths['/rest/saved-search']?.post?.requestBody?.content?.['application/json']?.schema
        ?.properties?.chart;
    const fieldEnum = collectEnumValues(chartFields?.items?.items?.properties?.field);
    expect(fieldEnum).toContain('votes');
    for (const existing of ['summary', 'status', 'priority', 'severity', 'everconfirmed']) {
      expect(fieldEnum, `chart field ${existing}`).toContain(existing);
    }
  });

  it('matches the committed snapshot (volatile fields stripped)', async () => {
    const { servers: _servers, ...stable } = await spec();

    expect(stable).toMatchSnapshot();
  });

  it('is a valid OpenAPI 3 document', async () => {
    const doc = await spec();

    const SwaggerParser = (await import('@apidevtools/swagger-parser')).default;
    await expect(SwaggerParser.validate(doc)).resolves.toBeDefined();
  });

  it('validator rejects a structurally broken document', async () => {
    const doc = await spec();
    delete doc.info;

    const SwaggerParser = (await import('@apidevtools/swagger-parser')).default;
    await expect(SwaggerParser.validate(doc)).rejects.toThrow();
  });
});
