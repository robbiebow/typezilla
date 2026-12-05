import { describe, expect, it } from 'vitest';
import { mapAttachment } from '../../../../src/import/transform/attachment';

// Typezilla's Attachment has no description or isPrivate column (brief assumed it did), so they are
// not specified. Blob content and size are the writer's concern (attach_data is fetched singly).
const lookups = { userEmail: (id: number) => (id === 5 ? 'Sub@X.com' : null) };
const row = {
  attach_id: 77,
  bug_id: 42,
  description: 'patch',
  mimetype: 'text/plain',
  filename: 'a.patch',
  submitter_id: 5,
  creation_ts: new Date('2020-01-01T00:00:00Z'),
  isobsolete: 0,
  isprivate: 0,
};

describe('mapAttachment', () => {
  it('maps ids, filename, mime type and created date', () => {
    expect(mapAttachment(row, lookups)).toMatchObject({
      id: 77,
      bugId: 42,
      filename: 'a.patch',
      mimeType: 'text/plain',
      createdAt: new Date('2020-01-01T00:00:00Z'),
    });
  });

  it('resolves submitter_id to a folded authorEmail', () => {
    expect(mapAttachment(row, lookups).authorEmail).toBe('sub@x.com');
  });

  it('maps isobsolete 0/1 to isObsolete', () => {
    expect(mapAttachment(row, lookups).isObsolete).toBe(false);
    expect(mapAttachment({ ...row, isobsolete: 1 }, lookups).isObsolete).toBe(true);
  });
});
