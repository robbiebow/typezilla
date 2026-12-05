export type SourceCharset = 'utf8mb4' | 'latin1' | 'latin1-utf8-bytes';

export function decodeText(
  input: Buffer | string | null | undefined,
  mode: SourceCharset,
): string | null {
  if (input === null || input === undefined) return null;
  let text: string;
  if (typeof input === 'string') {
    text = mode === 'latin1-utf8-bytes' ? Buffer.from(input, 'latin1').toString('utf8') : input;
  } else {
    text = input.toString(mode === 'latin1' ? 'latin1' : 'utf8');
  }
  // biome-ignore lint/suspicious/noControlCharactersInRegex: stripping NULs from decoded source text is the point of this helper
  return text.replace(/\u0000/g, '');
}
