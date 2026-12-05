/**
 * Bugzilla-style quoted reply: an attribution line followed by the original
 * comment's raw text quoted line by line (`> ` prefix, blank lines preserved
 * as `> `). An empty comment quotes as a single empty quote line.
 */
export function quoteCommentReply(
  authorEmail: string,
  commentNumber: number,
  rawText: string,
): string {
  const lines = rawText === '' ? [''] : rawText.split('\n');
  const quoted = lines.map((line) => `> ${line}`).join('\n');
  return `(In reply to ${authorEmail} from comment #${commentNumber})\n${quoted}`;
}

/**
 * Appends a quoted reply to an existing composer draft, separated by a blank
 * line; an empty composer takes the quoted reply as-is (no leading blank line).
 */
export function appendQuotedReply(composerText: string, quotedReply: string): string {
  return composerText === '' ? quotedReply : `${composerText}\n\n${quotedReply}`;
}
