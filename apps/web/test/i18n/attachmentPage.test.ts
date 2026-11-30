/**
 * Localization coverage for the attachment view page
 * (`apps/web/src/app/attachments/[id]/page.tsx`).
 *
 * Contract: static source check (same pattern as `remainingPages.test.ts`):
 * the async server component imports `getT`/`getLocale` from `lib/i18n` and
 * renders its user-visible literals through `t('attachment.*')`, never as raw
 * JSX/attribute text. Data values (filenames, ids, mime types, sizes,
 * emails, descriptions) stay out of scope. Key existence is covered by
 * catalogReferences.test.ts and en/no parity by
 * packages/shared/test/i18n/catalog.test.ts.
 */
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

/** Source root resolved test-file-relative so the scan works from any cwd. */
const here = dirname(fileURLToPath(import.meta.url));
const src = (rel: string) => readFileSync(join(here, '../../src', rel), 'utf8');
const page = () => src('app/attachments/[id]/page.tsx');

describe('attachment page uses the web i18n module', () => {
  it('imports getT and getLocale from lib/i18n and calls them', () => {
    const source = page();
    expect(source).toMatch(/from ['"][^'"]*lib\/i18n['"]/);
    expect(source).toMatch(/\bgetT\(/);
    expect(source).toMatch(/\bgetLocale\(/);
  });

  it('renders labels, status suffixes and the size line via t()', () => {
    const source = page();
    for (const literal of [
      "' (obsolete)'",
      "' (private)'",
      '<dt>Bug</dt>',
      '<dt>Author</dt>',
      '<dt>Type</dt>',
      "' — previous revision'",
      ' bytes)',
    ]) {
      expect(source, `should not contain raw literal ${literal}`).not.toContain(literal);
    }
    expect(source).toMatch(/t\('attachment\./);
    // The size line interpolates the byte count through the translator.
    expect(source).toMatch(/t\('attachment\.sizeBytes', *\{ *size:/);
  });
});
