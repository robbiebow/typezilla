/**
 * Localization coverage for the attachment view page
 * (`apps/web/src/app/attachments/[id]/page.tsx`).
 *
 * Two contracts:
 * 1. Static source check (same pattern as `remainingPages.test.ts`): the async
 *    server component imports `getT`/`getLocale` from `lib/i18n` and renders
 *    its user-visible literals through `t('attachment.*')`, never as raw
 *    JSX/attribute text. Data values (filenames, ids, mime types, sizes,
 *    emails, descriptions) stay out of scope.
 * 2. Catalog unit tests: the `attachment.*` keys resolve to the intended
 *    English and Norwegian strings (the catalog is `en`-sourced with full
 *    `no` parity).
 */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { t } from '@typezilla/shared';

const src = (rel: string) => readFileSync(join(process.cwd(), 'apps/web/src', rel), 'utf8');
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

describe('attachment page catalog keys resolve in English', () => {
  it('resolves each label to the intended English string', () => {
    expect(t('attachment.bug', {}, 'en')).toBe('Bug');
    expect(t('attachment.author', {}, 'en')).toBe('Author');
    expect(t('attachment.type', {}, 'en')).toBe('Type');
    expect(t('attachment.obsolete', {}, 'en')).toBe(' (obsolete)');
    expect(t('attachment.private', {}, 'en')).toBe(' (private)');
    expect(t('attachment.sizeBytes', { size: 42 }, 'en')).toBe('42 bytes');
    expect(t('attachment.previousRevision', {}, 'en')).toBe(' — previous revision');
  });
});

describe('attachment page catalog keys resolve in Norwegian', () => {
  it('resolves each label to the intended Norwegian string', () => {
    expect(t('attachment.bug', {}, 'no')).toBe('Feil');
    expect(t('attachment.author', {}, 'no')).toBe('Forfatter');
    expect(t('attachment.type', {}, 'no')).toBe('Type');
    expect(t('attachment.obsolete', {}, 'no')).toBe(' (utgått)');
    expect(t('attachment.private', {}, 'no')).toBe(' (privat)');
    expect(t('attachment.sizeBytes', { size: 42 }, 'no')).toBe('42 byte');
    expect(t('attachment.previousRevision', {}, 'no')).toBe(' — forrige revisjon');
  });
});
