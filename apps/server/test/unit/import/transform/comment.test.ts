import { describe, expect, it } from 'vitest';
import { mapComment } from '../../../../src/import/transform/comment';

// longdescs.who is a userid; the first comment per bug being the description is the writer's job.
const lookups = { userEmail: (id: number) => (id === 5 ? 'Poster@X.com ' : null) };
const row = {
  comment_id: 900,
  bug_id: 42,
  who: 5,
  bug_when: new Date('2020-05-06T07:08:09Z'),
  thetext: 'hello',
  isprivate: 0,
  type: 0,
};

describe('mapComment', () => {
  it('returns the exact comment shape with preserved ids', () => {
    expect(mapComment(row, lookups)).toEqual({
      id: 900,
      bugId: 42,
      authorEmail: 'poster@x.com',
      text: 'hello',
      isPrivate: false,
      createdAt: new Date('2020-05-06T07:08:09Z'),
      attachId: null,
    });
  });

  it('maps isprivate=1 to isPrivate=true', () => {
    expect(mapComment({ ...row, isprivate: 1 }, lookups).isPrivate).toBe(true);
  });

  it('keeps the text verbatim', () => {
    expect(mapComment({ ...row, thetext: '  multi\nline  ' }, lookups).text).toBe(
      '  multi\nline  ',
    );
  });

  it('maps type=5 numeric extra_data to attachId', () => {
    expect(mapComment({ ...row, type: 5, extra_data: '314' }, lookups).attachId).toBe(314);
  });

  it('maps type=6 attachment-update numeric extra_data to attachId', () => {
    expect(mapComment({ ...row, type: 6, extra_data: '271' }, lookups).attachId).toBe(271);
  });

  it('imports a comment without extra_data as attachId null, even when the text quotes the creation prefix', () => {
    const mapped = mapComment({ ...row, thetext: 'Created attachment 1\nlog.txt\nlog' }, lookups);
    expect(mapped.attachId).toBeNull();
  });

  it('does not link duplicate-comment numeric extra_data', () => {
    expect(mapComment({ ...row, type: 1, extra_data: '1' }, lookups).attachId).toBeNull();
    expect(mapComment({ ...row, type: 2, extra_data: '1' }, lookups).attachId).toBeNull();
  });

  it('ignores malformed or non-attachment extra_data instead of failing the import', () => {
    expect(mapComment({ ...row, type: 5, extra_data: 'not numeric' }, lookups).attachId).toBeNull();
    expect(
      mapComment({ ...row, type: 5, extra_data: '{"attach_id": 314}' }, lookups).attachId,
    ).toBeNull();
  });
});
