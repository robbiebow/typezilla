import { describe, expect, it } from 'vitest';
import { decodeText } from '../../../../src/import/transform/charset';

describe('decodeText', () => {
  it('passes a string through in utf8mb4 mode', () => {
    expect(decodeText('café ✓', 'utf8mb4')).toBe('café ✓');
  });

  it('decodes a utf8 Buffer in utf8mb4 mode', () => {
    expect(decodeText(Buffer.from('café', 'utf8'), 'utf8mb4')).toBe('café');
  });

  it('decodes a latin1 Buffer in latin1 mode', () => {
    expect(decodeText(Buffer.from([0x63, 0x61, 0x66, 0xe9]), 'latin1')).toBe('café');
  });

  it('decodes UTF-8 bytes stored in latin1 columns from a Buffer', () => {
    expect(decodeText(Buffer.from([0x63, 0x61, 0x66, 0xc3, 0xa9]), 'latin1-utf8-bytes')).toBe(
      'café',
    );
  });

  it('repairs a mojibake string read as latin1 in latin1-utf8-bytes mode', () => {
    expect(decodeText('cafÃ©', 'latin1-utf8-bytes')).toBe('café');
  });

  it('strips NUL characters from a string', () => {
    expect(decodeText('a\u0000b\u0000', 'utf8mb4')).toBe('ab');
  });

  it('strips NUL bytes from a Buffer', () => {
    expect(decodeText(Buffer.from([0x61, 0x00, 0x62]), 'utf8mb4')).toBe('ab');
  });

  it.each([null, undefined])('returns null for %s', (v) => {
    expect(decodeText(v, 'utf8mb4')).toBeNull();
  });
});
