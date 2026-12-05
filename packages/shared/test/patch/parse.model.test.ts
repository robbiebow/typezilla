import { describe, expect, it } from 'vitest';
import { parsePatch } from '@typezilla/shared/patch';

describe('unified-diff parsing: file and hunk models', () => {
  it('parses multiple files and hunks into exact paths, revisions, and line models', () => {
    const patch = [
      'diff --git a/src/old.ts b/src/new.ts',
      'index 1111111..2222222 100644',
      '--- a/src/old.ts',
      '+++ b/src/new.ts',
      '@@ -1,2 +1,2 @@',
      ' unchanged',
      '-old',
      '+new',
      '@@ -8 +8,2 @@',
      '-tail',
      '+tail one',
      '+tail two',
      'diff --git a/docs/readme.md b/docs/readme.md',
      '--- a/docs/readme.md',
      '+++ b/docs/readme.md',
      '@@ -3 +3 @@',
      '-before',
      '+after',
      '',
    ].join('\n');

    expect(parsePatch(patch)).toEqual({
      files: [
        {
          oldPath: 'src/old.ts',
          newPath: 'src/new.ts',
          oldRevision: '1111111',
          newRevision: '2222222',
          isBinary: false,
          hunks: [
            {
              oldStart: 1,
              oldCount: 2,
              newStart: 1,
              newCount: 2,
              lines: [
                { type: 'context', text: 'unchanged' },
                { type: 'delete', text: 'old' },
                { type: 'add', text: 'new' },
              ],
            },
            {
              oldStart: 8,
              oldCount: 1,
              newStart: 8,
              newCount: 2,
              lines: [
                { type: 'delete', text: 'tail' },
                { type: 'add', text: 'tail one' },
                { type: 'add', text: 'tail two' },
              ],
            },
          ],
        },
        {
          oldPath: 'docs/readme.md',
          newPath: 'docs/readme.md',
          oldRevision: null,
          newRevision: null,
          isBinary: false,
          hunks: [
            {
              oldStart: 3,
              oldCount: 1,
              newStart: 3,
              newCount: 1,
              lines: [
                { type: 'delete', text: 'before' },
                { type: 'add', text: 'after' },
              ],
            },
          ],
        },
      ],
    });
  });

  it('treats a missing hunk count as one and preserves zero-length ranges', () => {
    const result = parsePatch(
      '--- a/empty\n+++ b/empty\n@@ -0,0 +1 @@\n+first\n@@ -1 +2,0 @@\n-first\n',
    );

    expect(result.files[0]?.hunks).toEqual([
      {
        oldStart: 0,
        oldCount: 0,
        newStart: 1,
        newCount: 1,
        lines: [{ type: 'add', text: 'first' }],
      },
      {
        oldStart: 1,
        oldCount: 1,
        newStart: 2,
        newCount: 0,
        lines: [{ type: 'delete', text: 'first' }],
      },
    ]);
  });

  it('accepts CRLF input and strips timestamps from displayed paths', () => {
    const result = parsePatch(
      '--- a/example.txt\t2025-01-02 03:04:05\r\n+++ b/example.txt\t2025-01-02 03:04:06\r\n@@ -1 +1 @@\r\n-old\r\n+new\r\n',
    );

    expect(result.files[0]).toMatchObject({ oldPath: 'example.txt', newPath: 'example.txt' });
    expect(result.files[0]?.hunks[0]?.lines).toEqual([
      { type: 'delete', text: 'old' },
      { type: 'add', text: 'new' },
    ]);
  });
});
