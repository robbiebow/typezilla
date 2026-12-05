import { describe, expect, it } from 'vitest';
import { interdiffPatches } from '@typezilla/shared/patch';

describe('interdiff safe failure behavior', () => {
  it('throws interdiff3 when the new patch context cannot be applied unambiguously', () => {
    const oldPatch = '--- a/a\n+++ b/a\n@@ -1 +1,2 @@\n-base\n+base\n+base\n';
    const newPatch = '--- a/a\n+++ b/a\n@@ -1,2 +1,2 @@\n base\n-base\n+changed\n';

    expect(() => interdiffPatches(oldPatch, newPatch)).toThrow(/interdiff3/);
  });

  it('rejects binary patch inputs rather than treating binary data as text', () => {
    const binary = 'diff --git a/a.png b/a.png\nBinary files a/a.png and b/a.png differ\n';
    const text = '--- a/a\n+++ b/a\n@@ -1 +1 @@\n-a\n+b\n';

    expect(() => interdiffPatches(binary, text)).toThrow(/binary|interdiff3/i);
  });

  it('never falls back to a textual diff of patch files on malformed input', () => {
    expect(() => interdiffPatches('not a patch', 'also not a patch')).toThrow(
      /patch|malformed|invalid/i,
    );
  });
});
