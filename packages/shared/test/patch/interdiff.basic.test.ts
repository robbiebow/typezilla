import { describe, expect, it } from 'vitest';
import { interdiffPatches } from '@typezilla/shared/patch';

const patch = (replacement: string) =>
  `--- a/file.txt\n+++ b/file.txt\n@@ -1,3 +1,3 @@\n context\n-base\n+${replacement}\n end\n`;

describe('post-image interdiff', () => {
  it('diffs post-images so base to b followed by base to c produces -b/+c', () => {
    expect(interdiffPatches(patch('b'), patch('c'))).toEqual({
      diff: '--- a/file.txt\n+++ b/file.txt\n@@ -1,3 +1,3 @@\n context\n-b\n+c\n end\n',
      warnings: [],
    });
  });

  it('does not report context-only edits or patch header changes as changes', () => {
    const oldPatch =
      '--- a/file.txt\told timestamp\n+++ b/file.txt\n@@ -1,2 +1,2 @@\n-old context\n same\n';
    const newPatch =
      '--- a/file.txt\tnew timestamp\n+++ b/file.txt\n@@ -1,2 +1,2 @@\n-new context\n same\n';

    expect(interdiffPatches(oldPatch, newPatch)).toEqual({ diff: '', warnings: [] });
  });

  it('returns an empty diff for identical patches', () => {
    expect(interdiffPatches(patch('same'), patch('same'))).toEqual({ diff: '', warnings: [] });
  });
});
