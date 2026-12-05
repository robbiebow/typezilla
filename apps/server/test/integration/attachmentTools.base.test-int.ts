import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { buildApp } from '../../src/app';
import { setSystemParameter } from '../../src/repositories/systemParameterRepository';
import { createUser, loginAs } from '../helpers/fixtures';
import { attachmentFixture, PATCH_NEW, type TestApp } from './attachmentToolsFixture';

let app: TestApp;
beforeEach(() => {
  app = buildApp();
});
afterEach(async () => {
  await app.close();
});

async function configureBase() {
  await setSystemParameter('urlbase', 'http://bugs.example.test/');
  await setSystemParameter('sslbase', 'https://bugs.example.test/');
  await setSystemParameter('attachment_base', 'https://cdn.example.test/bugs/%bugid%');
}

describe('attachment-base HTTP policy', () => {
  it('302 redirects public raw, diff, and interdiff content while preserving paths and queries', async () => {
    await configureBase();
    const { attachment: oldPatch } = await attachmentFixture('base-old');
    const { attachment: newPatch } = await attachmentFixture('base-new', PATCH_NEW, {
      bugId: oldPatch.bugId,
    });
    const cookie = await loginAs(app, await createUser());
    const paths = [
      `/rest/attachment/${oldPatch.id}`,
      `/rest/attachment/${oldPatch.id}/diff?format=raw`,
      `/rest/attachment/interdiff?oldid=${oldPatch.id}&newid=${newPatch.id}`,
    ];
    for (const path of paths) {
      const res = await app.inject({
        method: 'GET',
        url: path,
        headers: { cookie, host: 'bugs.example.test' },
      });
      expect(res.statusCode).toBe(302);
      expect(res.headers.location).toBe(`https://cdn.example.test/bugs/${oldPatch.bugId}${path}`);
    }
  });

  it('allows anonymous public content on the base host but requires login on the application host', async () => {
    await configureBase();
    const { attachment } = await attachmentFixture('base-anonymous');
    const appRes = await app.inject({
      method: 'GET',
      url: `/rest/attachment/${attachment.id}/diff?format=raw`,
      headers: { host: 'bugs.example.test' },
    });
    const baseRes = await app.inject({
      method: 'GET',
      url: `/rest/attachment/${attachment.id}/diff?format=raw`,
      headers: { host: 'cdn.example.test' },
    });

    expect(appRes.statusCode).toBe(401);
    expect(baseRes.statusCode).toBe(200);
    expect(baseRes.body).toContain('-base');
  });

  it('does not treat the application origin as the base host when only the hostname matches (different port)', async () => {
    await setSystemParameter('urlbase', 'https://bugs.example.test/');
    await setSystemParameter('sslbase', 'https://bugs.example.test/');
    await setSystemParameter(
      'attachment_base',
      'https://bugs.example.test:8443/attachments/%bugid%',
    );
    const { attachment } = await attachmentFixture('base-port');
    const cookie = await loginAs(app, await createUser());

    // Anonymous content on the application (default-port) origin: login required.
    const anonymousApp = await app.inject({
      method: 'GET',
      url: `/rest/attachment/${attachment.id}/diff?format=raw`,
      headers: { host: 'bugs.example.test' },
    });
    expect(anonymousApp.statusCode).toBe(401);

    // Authenticated public content on the application origin redirects to the base.
    const appRes = await app.inject({
      method: 'GET',
      url: `/rest/attachment/${attachment.id}/diff?format=raw`,
      headers: { cookie, host: 'bugs.example.test' },
    });
    expect(appRes.statusCode).toBe(302);
    expect(appRes.headers.location).toBe(
      `https://bugs.example.test:8443/attachments/${attachment.bugId}/rest/attachment/${attachment.id}/diff?format=raw`,
    );

    // The base host (same hostname, port 8443) serves public content anonymously.
    const baseRes = await app.inject({
      method: 'GET',
      url: `/rest/attachment/${attachment.id}/diff?format=raw`,
      headers: { host: 'bugs.example.test:8443' },
    });
    expect(baseRes.statusCode).toBe(200);
    expect(baseRes.body).toContain('-base');
  });

  it('does not redirect private attachments and redirects tools from base back to urlbase', async () => {
    await configureBase();
    const { attachment } = await attachmentFixture('base-private', undefined, { isPrivate: true });
    const cookie = await loginAs(app, await createUser());
    const privateRes = await app.inject({
      method: 'GET',
      url: `/rest/attachment/${attachment.id}/diff`,
      headers: { cookie, host: 'bugs.example.test' },
    });
    const toolsRes = await app.inject({
      method: 'GET',
      url: `/rest/attachment/${attachment.id}/tools?x=1`,
      headers: { host: 'cdn.example.test' },
    });

    expect(privateRes.statusCode).toBe(404);
    expect(privateRes.headers.location).toBeUndefined();
    expect(toolsRes.statusCode).toBe(302);
    expect(toolsRes.headers.location).toBe(
      `http://bugs.example.test/rest/attachment/${attachment.id}/tools?x=1`,
    );
  });
});
