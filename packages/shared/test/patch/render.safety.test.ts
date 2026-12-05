import { describe, expect, it } from 'vitest';
import { renderPatchHtml } from '@typezilla/shared/patch';

describe('patch HTML rendering safety', () => {
  it('escapes malicious descriptions, paths, revisions, and hunk lines without Markdown', () => {
    const patch =
      'diff --git a/<img>.txt b/<img>.txt\nindex <old>..<new> 100644\n--- a/<img>.txt\n+++ b/<img>.txt\n@@ -1 +1 @@\n-**old**\n+<script>alert("&quot;")</script>\n';
    const { html } = renderPatchHtml(patch, {
      description: '<script>alert("description")</script> & more',
    });

    expect(html).not.toContain('<script>alert');
    expect(html).not.toContain('<img>');
    expect(html).toContain('&lt;script&gt;alert(');
    expect(html).toContain('&lt;img&gt;');
    expect(html).toContain('&lt;old&gt;');
    expect(html).toContain('**old**');
    expect(html).not.toContain('<strong>old</strong>');
  });

  it('renders interdiff warnings as escaped text', () => {
    const { html } = renderPatchHtml('', {
      warnings: ['interdiff1: <files> differ', 'interdiff2: revisions differ'],
    });

    expect(html).toContain('interdiff1: &lt;files&gt; differ');
    expect(html).toContain('interdiff2: revisions differ');
  });

  it('renders empty patch content as an empty diff rather than attachment_removed', () => {
    const { html } = renderPatchHtml('');

    expect(html).not.toContain('attachment_removed');
    expect(html).not.toContain('<details');
  });
});
