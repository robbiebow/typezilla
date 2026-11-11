import { describe, expect, it } from 'vitest';
import { VERSION } from '@typezilla/shared';

describe('packages/shared entrypoint', () => {
  it('exports VERSION as a string', () => {
    expect(typeof VERSION).toBe('string');
  });

  it('exports a non-empty VERSION', () => {
    expect(VERSION.length).toBeGreaterThan(0);
  });
});
