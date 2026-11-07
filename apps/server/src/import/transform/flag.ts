import { foldEmail } from './email';

export interface FlagTypeRow {
  id: number;
  name: string;
  description: string;
  target_type: string;
  is_active: number;
  is_requestable: number;
  is_multiplicable: number;
}

export function mapFlagType(row: FlagTypeRow) {
  return {
    id: row.id,
    name: row.name,
    description: row.description,
    targetBugs: row.target_type === 'b',
    targetAttachments: row.target_type === 'a',
    isActive: row.is_active === 1,
    isRequestable: row.is_requestable === 1,
    isMultiplicable: row.is_multiplicable === 1,
  };
}

export interface FlagRow {
  id: number;
  type_id: number;
  status: string;
  bug_id: number;
  attach_id: number | null;
  creation_date: Date;
  modification_date: Date;
  setter_id: number;
  requestee_id: number | null;
}

export function mapFlag(row: FlagRow, lookups: { userEmail(id: number): string | null }) {
  const email = (id: number | null) => {
    const e = id === null ? null : lookups.userEmail(id);
    return e === null ? null : foldEmail(e);
  };
  return {
    id: row.id,
    flagTypeId: row.type_id,
    bugId: row.bug_id,
    attachmentId: row.attach_id,
    status: row.status,
    setterEmail: email(row.setter_id),
    requesteeEmail: email(row.requestee_id),
    createdAt: row.creation_date,
    updatedAt: row.modification_date,
  };
}
