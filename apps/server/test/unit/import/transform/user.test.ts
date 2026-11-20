import { describe, expect, it } from 'vitest';
import { mapUser } from '../../../../src/import/transform/user';

const row = { userid: 4, login_name: ' Alice@Example.COM ', realname: 'Alice A', disabledtext: '' };

describe('mapUser', () => {
  it('keeps the source userid for ImportMap', () => {
    expect(mapUser(row).sourceId).toBe(4);
  });

  it('case-folds login_name into email', () => {
    expect(mapUser(row).email).toBe('alice@example.com');
  });

  it('keeps realname as realName', () => {
    expect(mapUser(row).realName).toBe('Alice A');
  });

  it('treats an empty disabledtext as active', () => {
    expect(mapUser(row).isActive).toBe(true);
  });

  it('treats a null disabledtext as active', () => {
    expect(mapUser({ ...row, disabledtext: null }).isActive).toBe(true);
  });

  it('treats a non-empty disabledtext as inactive', () => {
    expect(mapUser({ ...row, disabledtext: 'left the company' }).isActive).toBe(false);
  });

  it("sets the unusable passwordHash '!imported'", () => {
    expect(mapUser(row).passwordHash).toBe('!imported');
  });

  it('maps case-different logins to the same email (the merge key; merging itself is the Wave 2b writer)', () => {
    const a = mapUser({ ...row, userid: 1, login_name: 'Bob@X.com' });
    const b = mapUser({ ...row, userid: 2, login_name: 'bob@x.com' });

    expect(a.email).toBe(b.email);
  });
});
