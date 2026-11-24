import { describe, expect, it } from 'vitest';
import { quotePatchAsComment } from '@typezilla/shared/patch';

describe('quotePatchAsComment', () => {
  it('prefixes every patch line, including blank lines', () => {
    expect(quotePatchAsComment('--- a/a\n\n+new')).toBe('> --- a/a\n> \n> +new');
  });

  it('normalizes CRLF and does not add an extra quoted line for a trailing newline', () => {
    expect(quotePatchAsComment('old\r\nnew\r\n')).toBe('> old\n> new\n');
  });

  it('returns an empty string for empty patch content', () => {
    expect(quotePatchAsComment('')).toBe('');
  });
});
