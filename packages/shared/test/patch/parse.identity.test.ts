import { describe, expect, it } from 'vitest';
import { parsePatch } from '@typezilla/shared/patch';

describe('unified-diff parsing: file identity and metadata', () => {
  it('normalizes a/ and b/ for identity while preserving original display paths', () => {
    const result = parsePatch('--- a/<script>&.txt\n+++ b/<script>&.txt\n@@ -1 +1 @@\n-a\n+b\n');

    expect(result.files[0]).toMatchObject({ oldPath: '<script>&.txt', newPath: '<script>&.txt' });
  });

  it('records a no-newline marker on the preceding hunk line', () => {
    const result = parsePatch(
      '--- a/a\n+++ b/a\n@@ -1 +1 @@\n-old\n\\ No newline at end of file\n+new\n\\ No newline at end of file\n',
    );

    expect(result.files[0]?.hunks[0]?.lines).toEqual([
      { type: 'delete', text: 'old', noNewline: true },
      { type: 'add', text: 'new', noNewline: true },
    ]);
  });

  it('rejects duplicate files with conflicting declarations', () => {
    const patch = '--- a/a\n+++ b/a\n@@ -1 +1 @@\n-a\n+b\n--- a/a\n+++ b/a\n@@ -1 +1 @@\n-a\n+c\n';
    expect(() => parsePatch(patch)).toThrow(/duplicate|conflict/i);
  });
});
