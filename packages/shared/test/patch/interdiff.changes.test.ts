import { describe, expect, it } from 'vitest';
import { interdiffPatches } from '@typezilla/shared/patch';

describe('post-image interdiff change coverage', () => {
  it('represents additions and deletions across multiple hunks', () => {
    const oldPatch =
      '--- a/a\n+++ b/a\n@@ -1 +1 @@\n-old\n+old result\n@@ -10 +10 @@\n-tail\n+old tail\n';
    const newPatch =
      '--- a/a\n+++ b/a\n@@ -1 +1,2 @@\n-old\n+new result\n+added\n@@ -10 +10,0 @@\n-tail\n';

    const result = interdiffPatches(oldPatch, newPatch);
    expect(result.diff).toContain('-old result\n+new result\n+added\n');
    expect(result.diff).toContain('-old tail\n');
    expect(result.warnings).toEqual([]);
  });

  it('handles a file newly added by both patches', () => {
    const oldPatch = '--- /dev/null\n+++ b/new.txt\n@@ -0,0 +1 @@\n+old\n';
    const newPatch = '--- /dev/null\n+++ b/new.txt\n@@ -0,0 +1 @@\n+new\n';

    expect(interdiffPatches(oldPatch, newPatch).diff).toBe(
      '--- a/new.txt\n+++ b/new.txt\n@@ -1 +1 @@\n-old\n+new\n',
    );
  });

  it('handles a file deleted by both patches', () => {
    const oldPatch = '--- a/gone.txt\n+++ /dev/null\n@@ -1 +0,0 @@\n-old base\n';
    const newPatch = '--- a/gone.txt\n+++ /dev/null\n@@ -1,2 +0,0 @@\n-old base\n-new base\n';

    expect(interdiffPatches(oldPatch, newPatch)).toEqual({ diff: '', warnings: [] });
  });
});
