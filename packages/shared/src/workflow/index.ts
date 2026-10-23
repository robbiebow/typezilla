export const BugStatus = {
  UNCONFIRMED: "UNCONFIRMED",
  CONFIRMED: "CONFIRMED",
  IN_PROGRESS: "IN_PROGRESS",
  RESOLVED: "RESOLVED",
  VERIFIED: "VERIFIED",
  REOPENED: "REOPENED",
  CLOSED: "CLOSED",
} as const;
export type BugStatus = (typeof BugStatus)[keyof typeof BugStatus];

export const Resolution = {
  FIXED: "FIXED",
  INVALID: "INVALID",
  WONTFIX: "WONTFIX",
  DUPLICATE: "DUPLICATE",
  WORKSFORME: "WORKSFORME",
  MOVED: "MOVED",
} as const;
export type Resolution = (typeof Resolution)[keyof typeof Resolution];

export type ValidationResult = { ok: true } | { ok: false; message: string };

const S = BugStatus;

export const TRANSITIONS: Record<BugStatus, BugStatus[]> = {
  [S.UNCONFIRMED]: [S.CONFIRMED, S.RESOLVED],
  [S.CONFIRMED]: [S.IN_PROGRESS, S.RESOLVED, S.UNCONFIRMED],
  [S.IN_PROGRESS]: [S.RESOLVED, S.CONFIRMED],
  [S.RESOLVED]: [S.VERIFIED, S.REOPENED],
  [S.VERIFIED]: [S.CLOSED, S.REOPENED],
  [S.REOPENED]: [S.IN_PROGRESS, S.RESOLVED],
  [S.CLOSED]: [S.REOPENED],
};

/** Statuses that require a resolution. */
export const RESOLVED_STATUSES: readonly BugStatus[] = [
  S.RESOLVED,
  S.VERIFIED,
  S.CLOSED,
];

const REOPEN_TARGETS: readonly BugStatus[] = [
  S.REOPENED,
  S.CONFIRMED,
  S.UNCONFIRMED,
];

/** True when moving from a resolved status back to an open one, which clears the resolution. */
export function isReopen(from: BugStatus, to: BugStatus): boolean {
  return RESOLVED_STATUSES.includes(from) && REOPEN_TARGETS.includes(to);
}

export function validateTransition(
  from: BugStatus,
  to: BugStatus,
): ValidationResult {
  if (TRANSITIONS[from]?.includes(to)) return { ok: true };
  return { ok: false, message: `invalid status transition: ${from} -> ${to}` };
}

export function validateResolution(
  status: BugStatus,
  resolution: Resolution | null,
  duplicateOfId?: number | null,
): ValidationResult {
  const needs = RESOLVED_STATUSES.includes(status);
  if (needs && resolution === null) {
    return { ok: false, message: `status ${status} requires a resolution` };
  }
  if (!needs && resolution !== null) {
    return {
      ok: false,
      message: `status ${status} must not have a resolution`,
    };
  }
  const hasDup = duplicateOfId !== undefined && duplicateOfId !== null;
  if (resolution === Resolution.DUPLICATE && !hasDup) {
    return {
      ok: false,
      message: "resolution DUPLICATE requires duplicateOfId",
    };
  }
  if (resolution !== Resolution.DUPLICATE && hasDup) {
    return {
      ok: false,
      message: "duplicateOfId is only allowed with resolution DUPLICATE",
    };
  }
  return { ok: true };
}
