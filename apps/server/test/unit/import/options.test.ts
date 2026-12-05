import { describe, expect, it } from 'vitest';
import { parseImportArgs } from '../../../src/import/options';

const SRC = 'mysql://ro@host/bugzilla';

describe('parseImportArgs', () => {
  it('throws when --source is missing', () => {
    expect(() => parseImportArgs([])).toThrow(/--source/);
  });

  it('throws when --source has no value', () => {
    expect(() => parseImportArgs(['--source'])).toThrow();
  });

  it('parses --source', () => {
    expect(parseImportArgs(['--source', SRC]).source).toBe(SRC);
  });

  it('defaults dryRun to false', () => {
    expect(parseImportArgs(['--source', SRC]).dryRun).toBe(false);
  });

  it('defaults fromXml to false', () => {
    expect(parseImportArgs(['--source', SRC]).fromXml).toBe(false);
  });

  it('parses --from-xml', () => {
    expect(parseImportArgs(['--source', SRC, '--from-xml']).fromXml).toBe(true);
  });

  it("defaults sourceCharset to 'utf8mb4'", () => {
    expect(parseImportArgs(['--source', SRC]).sourceCharset).toBe('utf8mb4');
  });

  it("defaults insiderGroup to 'insidergroup'", () => {
    expect(parseImportArgs(['--source', SRC]).insiderGroup).toBe('insidergroup');
  });

  it('defaults batchSize to 500', () => {
    expect(parseImportArgs(['--source', SRC]).batchSize).toBe(500);
  });

  it('defaults maxAttachmentMb to 64', () => {
    expect(parseImportArgs(['--source', SRC]).maxAttachmentMb).toBe(64);
  });

  it('defaults allowUnmappedBugGroups to false', () => {
    expect(parseImportArgs(['--source', SRC]).allowUnmappedBugGroups).toBe(false);
  });

  it('leaves report undefined by default', () => {
    expect(parseImportArgs(['--source', SRC]).report).toBeUndefined();
  });

  it('parses --dry-run', () => {
    expect(parseImportArgs(['--source', SRC, '--dry-run']).dryRun).toBe(true);
  });

  it('parses --report', () => {
    expect(parseImportArgs(['--source', SRC, '--report', 'out.json']).report).toBe('out.json');
  });

  it('parses --insider-group', () => {
    expect(parseImportArgs(['--source', SRC, '--insider-group', 'staff']).insiderGroup).toBe(
      'staff',
    );
  });

  it('parses --allow-unmapped-bug-groups', () => {
    expect(
      parseImportArgs(['--source', SRC, '--allow-unmapped-bug-groups']).allowUnmappedBugGroups,
    ).toBe(true);
  });

  it('parses --batch-size as a number', () => {
    expect(parseImportArgs(['--source', SRC, '--batch-size', '25']).batchSize).toBe(25);
  });

  it('parses --max-attachment-mb as a number', () => {
    expect(parseImportArgs(['--source', SRC, '--max-attachment-mb', '8']).maxAttachmentMb).toBe(8);
  });

  it.each(['utf8mb4', 'latin1', 'latin1-utf8-bytes'])('accepts --source-charset %s', (charset) => {
    expect(parseImportArgs(['--source', SRC, '--source-charset', charset]).sourceCharset).toBe(
      charset,
    );
  });

  it('rejects an unknown --source-charset', () => {
    expect(() => parseImportArgs(['--source', SRC, '--source-charset', 'koi8'])).toThrow(
      /source-charset/,
    );
  });

  it.each(['0', '-1', 'abc'])('rejects --batch-size %s', (value) => {
    expect(() => parseImportArgs(['--source', SRC, '--batch-size', value])).toThrow(/batch-size/);
  });

  it('rejects an unknown flag', () => {
    expect(() => parseImportArgs(['--source', SRC, '--bogus'])).toThrow();
  });
});
