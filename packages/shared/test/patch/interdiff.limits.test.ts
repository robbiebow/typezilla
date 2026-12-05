import { describe, expect, it } from 'vitest';
import { interdiffPatches, PatchBudgetError } from '@typezilla/shared/patch';

const patchFor = (value: string) => `--- a/a\n+++ b/a\n@@ -1 +1 @@\n-old\n+${value}\n`;

describe('interdiff resource budgets', () => {
  it('rejects patch input above the configured line budget', () => {
    expect(() => interdiffPatches(patchFor('b'), patchFor('c'), { maxLines: 2 })).toThrow(
      /line|limit|budget/i,
    );
  });

  it('rejects generated output above the configured byte budget', () => {
    expect(() =>
      interdiffPatches(patchFor('b'.repeat(100)), patchFor('c'.repeat(100)), {
        maxOutputBytes: 20,
      }),
    ).toThrow(/output|limit|budget/i);
  });

  it('throws a typed PatchBudgetError when either budget is exceeded', () => {
    const cases = [
      () => interdiffPatches(patchFor('b'), patchFor('c'), { maxLines: 2 }),
      () =>
        interdiffPatches(patchFor('b'.repeat(100)), patchFor('c'.repeat(100)), {
          maxOutputBytes: 20,
        }),
    ];
    for (const run of cases) {
      let error: unknown;
      try {
        run();
      } catch (err) {
        error = err;
      }
      expect(error).toBeInstanceOf(PatchBudgetError);
    }
  });

  it('accepts output exactly at the configured byte budget', () => {
    const expected = interdiffPatches(patchFor('b'), patchFor('c')).diff;
    expect(
      interdiffPatches(patchFor('b'), patchFor('c'), {
        maxOutputBytes: Buffer.byteLength(expected),
      }).diff,
    ).toBe(expected);
  });
});
