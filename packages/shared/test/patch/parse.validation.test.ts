import { describe, expect, it } from 'vitest';
import { parsePatch } from '@typezilla/shared/patch';

describe('unified-diff parsing: malformed and binary input', () => {
  it('rejects a truncated hunk instead of silently accepting missing lines', () => {
    expect(() => parsePatch('--- a/a\n+++ b/a\n@@ -1,2 +1,2 @@\n-old\n+new\n')).toThrow(
      /truncated|hunk/i,
    );
  });

  it('rejects an invalid hunk line prefix', () => {
    expect(() => parsePatch('--- a/a\n+++ b/a\n@@ -1 +1 @@\n?not a diff line\n')).toThrow(
      /line prefix|invalid/i,
    );
  });

  it('marks Git binary patches explicitly rather than inventing textual hunks', () => {
    const result = parsePatch(
      'diff --git a/image.png b/image.png\nindex 1234567..89abcde 100644\nBinary files a/image.png and b/image.png differ\n',
    );

    expect(result.files).toEqual([
      {
        oldPath: 'image.png',
        newPath: 'image.png',
        oldRevision: '1234567',
        newRevision: '89abcde',
        isBinary: true,
        hunks: [],
      },
    ]);
  });
});
