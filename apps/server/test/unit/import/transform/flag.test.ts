import { describe, expect, it } from 'vitest';
import { mapFlag, mapFlagType } from '../../../../src/import/transform/flag';

// Typezilla's FlagType has targetBugs/targetAttachments, not a single isForAttachment.
const type = {
  id: 3,
  name: 'review',
  description: 'Needs review',
  target_type: 'a',
  is_active: 1,
  is_requestable: 1,
  is_multiplicable: 0,
};

describe('mapFlagType', () => {
  it('maps id, name and description', () => {
    expect(mapFlagType(type)).toMatchObject({ id: 3, name: 'review', description: 'Needs review' });
  });

  it("maps target_type 'a' to attachments only", () => {
    expect(mapFlagType(type)).toMatchObject({ targetAttachments: true, targetBugs: false });
  });

  it("maps target_type 'b' to bugs only", () => {
    expect(mapFlagType({ ...type, target_type: 'b' })).toMatchObject({
      targetAttachments: false,
      targetBugs: true,
    });
  });

  it('maps the 0/1 columns to booleans', () => {
    expect(mapFlagType(type)).toMatchObject({
      isActive: true,
      isRequestable: true,
      isMultiplicable: false,
    });
    expect(
      mapFlagType({ ...type, is_active: 0, is_requestable: 0, is_multiplicable: 1 }),
    ).toMatchObject({ isActive: false, isRequestable: false, isMultiplicable: true });
  });
});

const lookups = {
  userEmail: (id: number) =>
    (({ 1: 'Setter@X.com', 2: 'Req@X.com' }) as Record<number, string>)[id] ?? null,
};
const flag = {
  id: 9,
  type_id: 3,
  status: '?',
  bug_id: 42,
  attach_id: 77,
  creation_date: new Date('2020-01-01T00:00:00Z'),
  modification_date: new Date('2020-02-01T00:00:00Z'),
  setter_id: 1,
  requestee_id: 2,
};

describe('mapFlag (source flagtype id kept as flagTypeId; the writer maps it)', () => {
  it('preserves ids and the attachment link', () => {
    expect(mapFlag(flag, lookups)).toMatchObject({
      id: 9,
      flagTypeId: 3,
      bugId: 42,
      attachmentId: 77,
    });
  });

  it.each(['?', '+', '-'])("passes status '%s' through", (s) => {
    expect(mapFlag({ ...flag, status: s }, lookups).status).toBe(s);
  });

  it('resolves setter and requestee to folded emails', () => {
    expect(mapFlag(flag, lookups)).toMatchObject({
      setterEmail: 'setter@x.com',
      requesteeEmail: 'req@x.com',
    });
  });

  it('maps a null requestee_id and a null attach_id to null', () => {
    expect(mapFlag({ ...flag, requestee_id: null, attach_id: null }, lookups)).toMatchObject({
      requesteeEmail: null,
      attachmentId: null,
    });
  });

  it('maps creation_date and modification_date to createdAt and updatedAt', () => {
    expect(mapFlag(flag, lookups)).toMatchObject({
      createdAt: new Date('2020-01-01T00:00:00Z'),
      updatedAt: new Date('2020-02-01T00:00:00Z'),
    });
  });
});
