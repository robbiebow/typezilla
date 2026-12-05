import { describe, expect, it } from 'vitest';
import { interdiffPatches } from '@typezilla/shared/patch';

describe('interdiff warnings', () => {
  it('returns interdiff1 when normalized file lists differ', () => {
    const oldPatch = '--- a/old-only\n+++ b/old-only\n@@ -1 +1 @@\n-a\n+b\n';
    const newPatch = '--- a/new-only\n+++ b/new-only\n@@ -1 +1 @@\n-a\n+c\n';

    expect(interdiffPatches(oldPatch, newPatch).warnings).toContain('interdiff1');
  });

  it('returns interdiff2 when common files declare different old revisions', () => {
    const oldPatch =
      'diff --git a/a b/a\nindex 1111111..2222222 100644\n--- a/a\n+++ b/a\n@@ -1 +1 @@\n-a\n+b\n';
    const newPatch =
      'diff --git a/a b/a\nindex aaaaaaa..bbbbbbb 100644\n--- a/a\n+++ b/a\n@@ -1 +1 @@\n-a\n+c\n';

    expect(interdiffPatches(oldPatch, newPatch).warnings).toContain('interdiff2');
  });

  it('gives interdiff1 precedence when both warnings apply', () => {
    const oldPatch =
      'diff --git a/old b/old\nindex 1111111..2222222 100644\n--- a/old\n+++ b/old\n@@ -1 +1 @@\n-a\n+b\n';
    const newPatch =
      'diff --git a/new b/new\nindex aaaaaaa..bbbbbbb 100644\n--- a/new\n+++ b/new\n@@ -1 +1 @@\n-a\n+c\n';

    expect(interdiffPatches(oldPatch, newPatch).warnings).toEqual(['interdiff1']);
  });
});
