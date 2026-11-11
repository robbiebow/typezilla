import { VisibilityControl } from '@typezilla/shared';
import { describe, expect, it } from 'vitest';

describe('VisibilityControl', () => {
  it('has exactly the values NA, Open, Shown, Mandatory', () => {
    expect(VisibilityControl).toEqual({
      NA: 'NA',
      Open: 'Open',
      Shown: 'Shown',
      Mandatory: 'Mandatory',
    });
  });
});
