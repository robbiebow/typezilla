import { describe, expect, it } from 'vitest';
import { VERSION } from '@typezilla/shared';

describe('packages/shared entrypoint', () => {
  it('exports VERSION as a semver string', () => {
    expect(VERSION).toMatch(/^\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?(?:\+[0-9A-Za-z.-]+)?$/);
  });
});
