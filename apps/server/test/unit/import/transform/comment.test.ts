import { describe, expect, it } from 'vitest';
import { mapComment } from '../../../../src/import/transform/comment';

// longdescs.who is a userid; the first comment per bug being the description is the writer's job.
const lookups = { userEmail: (id: number) => (id === 5 ? 'Poster@X.com ' : null) };
const row = {
  comment_id: 900, bug_id: 42, who: 5, bug_when: new Date('2020-05-06T07:08:09Z'),
  thetext: 'hello', isprivate: 0, type: 0,
};

describe('mapComment', () => {
  it('returns the exact comment shape with preserved ids', () => {
    expect(mapComment(row, lookups)).toEqual({
      id: 900, bugId: 42, authorEmail: 'poster@x.com', text: 'hello', isPrivate: false,
      createdAt: new Date('2020-05-06T07:08:09Z'),
    });
  });

  it('maps isprivate=1 to isPrivate=true', () => {
    expect(mapComment({ ...row, isprivate: 1 }, lookups).isPrivate).toBe(true);
  });

  it('keeps the text verbatim', () => {
    expect(mapComment({ ...row, thetext: '  multi\nline  ' }, lookups).text).toBe('  multi\nline  ');
  });
});
