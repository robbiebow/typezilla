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
    realname: row.realname,
    isActive: !row.disabledtext,
    passwordHash: '!imported',
  };
}
