import { describe, expect, it } from 'vitest';
import { foldEmail } from '../../../../src/import/transform/email';

describe('foldEmail', () => {
  it('trims surrounding whitespace', () => {
    expect(foldEmail('  a@example.com \t')).toBe('a@example.com');
  });

  it('lowercases the whole address', () => {
    expect(foldEmail('Alice@Example.COM')).toBe('alice@example.com');
  });

  it('is idempotent', () => {
    const once = foldEmail('  Bob@Example.com ');

    expect(foldEmail(once)).toBe(once);
  });

  it('preserves dots and plus signs in the local part', () => {
    expect(foldEmail('First.Last+Tag@Example.com')).toBe('first.last+tag@example.com');
  });
});
