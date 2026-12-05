import { describe, expect, it } from 'vitest';
import { buildAttachmentBaseRedirect, isAttachmentBaseHost } from '../../src/routes/attachmentBase';

const config = {
  attachmentBase: 'https://cdn.example.test/bugs/%bugid%',
  urlbase: 'https://bugs.example.test/',
  sslbase: 'https://secure.example.test/',
};

describe('attachment-base redirect construction', () => {
  it('substitutes %bugid% and preserves the request path, query, and base path', () => {
    expect(
      buildAttachmentBaseRedirect(config, {
        bugId: 42,
        host: 'bugs.example.test',
        path: '/rest/attachment/7/diff?format=html',
      }),
    ).toBe('https://cdn.example.test/bugs/42/rest/attachment/7/diff?format=html');
  });

  it('never redirects a request already addressed to the base host', () => {
    expect(
      buildAttachmentBaseRedirect(config, {
        bugId: 42,
        host: 'cdn.example.test',
        path: '/rest/attachment/7',
      }),
    ).toBeNull();
    expect(isAttachmentBaseHost(config, 'cdn.example.test')).toBe(true);
  });

  it('matches the base host by host AND port, not hostname alone', () => {
    const portConfig = { ...config, attachmentBase: 'https://cdn.example.test:8443/bugs/%bugid%' };
    expect(isAttachmentBaseHost(portConfig, 'cdn.example.test:8443')).toBe(true);
    // The default-port origin sharing the base's hostname is not the base host.
    expect(isAttachmentBaseHost(portConfig, 'cdn.example.test')).toBe(false);
    // A base without an explicit port matches only its scheme's default port.
    expect(isAttachmentBaseHost(config, 'cdn.example.test:8443')).toBe(false);
    // Loop prevention follows the same host:port rule.
    expect(
      buildAttachmentBaseRedirect(portConfig, {
        bugId: 42,
        host: 'cdn.example.test',
        path: '/rest/attachment/7',
      }),
    ).toBe('https://cdn.example.test:8443/bugs/42/rest/attachment/7');
    expect(
      buildAttachmentBaseRedirect(portConfig, {
        bugId: 42,
        host: 'cdn.example.test:8443',
        path: '/rest/attachment/7',
      }),
    ).toBeNull();
  });

  it('disables redirection for empty bases and bases equal to urlbase or sslbase', () => {
    for (const attachmentBase of ['', config.urlbase, config.sslbase]) {
      expect(
        buildAttachmentBaseRedirect(
          { ...config, attachmentBase },
          {
            bugId: 42,
            host: 'bugs.example.test',
            path: '/rest/attachment/7',
          },
        ),
      ).toBeNull();
    }
  });
});
