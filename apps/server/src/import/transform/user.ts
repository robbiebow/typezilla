import { foldEmail } from './email';

export interface ProfileRow {
  userid: number;
  login_name: string;
  realname: string;
  disabledtext: string | null;
}

export function mapUser(row: ProfileRow) {
  return {
    sourceId: row.userid,
    email: foldEmail(row.login_name),
    realName: row.realname,
    // Bugzilla's disabledtext: non-empty disables the account; Typezilla keeps the reason.
    disabledText: row.disabledtext || null,
    isActive: !row.disabledtext,
    passwordHash: '!imported',
  };
}
