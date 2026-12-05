import { describe, expect, it } from 'vitest';
import {
  SeeAlsoUrlError,
  localBugIdFromUrl,
  localBugUrl,
  normalizeSeeAlsoUrl,
  seeAlsoMutationBodySchema,
  seeAlsoReplacementSchema,
  seeAlsoUrlSchema,
} from '@typezilla/shared/seeAlso';

function expectSeeAlsoUrlError(input: string, reason: 'invalid' | 'too_long') {
  try {
    normalizeSeeAlsoUrl(input);
    expect.unreachable(`Expected ${JSON.stringify(input)} to be rejected`);
  } catch (error) {
    expect(error).toBeInstanceOf(SeeAlsoUrlError);
    expect(error).toMatchObject({ reason });
  }
}

describe('See Also common URL rules', () => {
  it('trims whitespace and prepends http:// when the scheme is missing', () => {
    expect(normalizeSeeAlsoUrl('  example.com/issues/1  ')).toEqual({
      tracker: 'Generic',
      url: 'http://example.com/issues/1',
    });
  });

  it.each(['https://example.com/issue', 'http://example.com/issue'])(
    'accepts the absolute HTTP(S) URL %s',
    (input) => {
      expect(normalizeSeeAlsoUrl(input).url).toBe(input);
    },
  );

  it.each([
    'http://u:p@example.com/x',
    'javascript:alert(1)',
    'ftp://example.com/file',
    '/show_bug.cgi?id=1',
    'not a url',
    'http://',
  ])('rejects %s as invalid', (input) => {
    expectSeeAlsoUrlError(input, 'invalid');
  });

  it('accepts a normalized URL exactly 255 characters long', () => {
    const input = `https://example.com/${'a'.repeat(255 - 'https://example.com/'.length)}`;

    expect(normalizeSeeAlsoUrl(input).url).toHaveLength(255);
  });

  it('rejects a normalized URL longer than 255 characters as too long', () => {
    const input = `https://example.com/${'a'.repeat(256 - 'https://example.com/'.length)}`;

    expectSeeAlsoUrlError(input, 'too_long');
  });

  it('provides a URL schema that accepts valid URLs and rejects invalid URLs', () => {
    expect(seeAlsoUrlSchema.safeParse('https://example.com/issue').success).toBe(true);
    expect(seeAlsoUrlSchema.safeParse('javascript:alert(1)').success).toBe(false);
  });

  it('provides a replacement schema that accepts URL string arrays and rejects non-URL entries', () => {
    expect(
      seeAlsoReplacementSchema.safeParse(['https://example.com/one', 'https://example.com/two'])
        .success,
    ).toBe(true);
    expect(
      seeAlsoReplacementSchema.safeParse(['https://example.com/one', 'not a url']).success,
    ).toBe(false);
  });

  it('provides a mutation body schema that accepts an object containing a URL', () => {
    expect(seeAlsoMutationBodySchema.safeParse({ url: 'https://example.com/issue' }).success).toBe(
      true,
    );
  });

  it('re-exports the same bindings from the package root', async () => {
    const root = await import('@typezilla/shared');

    expect(root.normalizeSeeAlsoUrl).toBe(normalizeSeeAlsoUrl);
    expect(root.SeeAlsoUrlError).toBe(SeeAlsoUrlError);
  });
});

describe('See Also tracker classification and normalization', () => {
  it('normalizes Bugzilla show_bug.cgi URLs to only their positive numeric id', () => {
    expect(
      normalizeSeeAlsoUrl('https://bz.example.com/bugzilla/show_bug.cgi?id=42&foo=bar#c3'),
    ).toEqual({
      tracker: 'Bugzilla',
      url: 'https://bz.example.com/bugzilla/show_bug.cgi?id=42',
    });
  });

  it.each([
    'https://launchpad.net/bugs/123',
    'https://ubuntu.launchpad.net/ubuntu/+bug/123?foo=bar#comment',
  ])('normalizes the Launchpad URL %s to its canonical bug URL', (input) => {
    expect(normalizeSeeAlsoUrl(input)).toEqual({
      tracker: 'Launchpad',
      url: 'https://launchpad.net/bugs/123',
    });
  });

  it('removes the query and fragment from a terminal Jira browse URL', () => {
    expect(normalizeSeeAlsoUrl('https://jira.example.com/browse/ABC-123?foo=bar#comment')).toEqual({
      tracker: 'Jira',
      url: 'https://jira.example.com/browse/ABC-123',
    });
  });

  it('normalizes Google Code issue URLs to HTTP', () => {
    expect(normalizeSeeAlsoUrl('https://code.google.com/p/project/issues/detail?id=42')).toEqual({
      tracker: 'Google',
      url: 'http://code.google.com/p/project/issues/detail?id=42',
    });
  });

  it.each([
    'https://rt.example.com/Ticket/Display.html?id=42&foo=bar#comment',
    'https://rt.example.com/Public/Bug/Display.html?id=42&foo=bar#comment',
  ])('normalizes the RT URL %s to only its id', (input) => {
    expect(normalizeSeeAlsoUrl(input)).toEqual({
      tracker: 'RT',
      url: input.replace(/&foo=bar#comment$/, ''),
    });
  });

  it('normalizes SourceForge tracker URLs while preserving detail query parameters', () => {
    expect(
      normalizeSeeAlsoUrl(
        'https://sourceforge.net/tracker/?func=detail&aid=11&group_id=22&atid=33#comment',
      ),
    ).toEqual({
      tracker: 'SourceForge',
      url: 'https://sourceforge.net/tracker/?func=detail&aid=11&group_id=22&atid=33',
    });
  });

  it('preserves other valid absolute HTTP(S) URLs as Generic', () => {
    expect(normalizeSeeAlsoUrl('https://example.com/issues/42?foo=bar#comment')).toEqual({
      tracker: 'Generic',
      url: 'https://example.com/issues/42?foo=bar#comment',
    });
  });

  it.each([
    'https://bz.example.com/show_bug.cgi?id=0',
    'https://bz.example.com/show_bug.cgi?id=nope',
    'https://launchpad.net/bugs/nope',
    'https://jira.example.com/browse/not-a-key',
    'https://code.google.com/p/project/issues/detail',
    'https://rt.example.com/Ticket/Display.html?id=nope',
    'https://sourceforge.net/tracker/?func=detail&aid=11&group_id=22',
  ])(
    'rejects the incomplete known-tracker URL %s instead of classifying it as Generic',
    (input) => {
      expectSeeAlsoUrlError(input, 'invalid');
    },
  );
});

describe('See Also local bugs', () => {
  it.each(['http://localhost:3000', 'http://localhost:3000/'])(
    'builds a local bug URL without a double slash for urlbase %s',
    (urlbase) => {
      expect(localBugUrl(urlbase, 7)).toBe('http://localhost:3000/show_bug.cgi?id=7');
    },
  );

  it('returns the id when origin and path exactly match the local show_bug.cgi URL', () => {
    expect(
      localBugIdFromUrl('http://localhost:3000/show_bug.cgi?id=7', 'http://localhost:3000'),
    ).toBe(7);
  });

  it.each([
    'http://otherhost:3000/show_bug.cgi?id=7',
    'http://localhost:3000.evil.test/show_bug.cgi?id=7',
    'http://localhost:3000/extra/show_bug.cgi?id=7',
    'http://localhost:3000/show_bug.cgi?id=0',
    'http://localhost:3000/show_bug.cgi?id=nope',
    'https://example.com/issues/7',
  ])('returns null for the non-local or invalid candidate %s', (candidate) => {
    expect(localBugIdFromUrl(candidate, 'http://localhost:3000')).toBeNull();
  });

  it('returns null when urlbase is empty', () => {
    expect(localBugIdFromUrl('http://localhost:3000/show_bug.cgi?id=7', '')).toBeNull();
  });
});
