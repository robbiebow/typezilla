/**
 * The fixed documentation URL Bugzilla 5.2 attaches to every WebService error
 * response (`Bugzilla::Constants REST_DOC`).
 */
export const BUGZILLA_REST_DOC = 'https://bugzilla.readthedocs.org/en/5.0/api/';

/**
 * Bugzilla 5.2 WebService error: rendered as `{error, code, message,
 * documentation}` where `code` is the WebService error code (e.g. 51
 * "object does not exist", 32614 "no such REST resource"), not the HTTP
 * status. The compat routes in `routes/compat.ts` and
 * `routes/features/compatResources.ts` throw these to mirror the pinned 5.2
 * reference envelopes recorded in test/contract/fixtures/rest.
 */
export class BugzillaWsError extends Error {
  readonly statusCode: number;
  readonly wsCode: number;
  constructor(wsCode: number, message: string, statusCode = 400) {
    super(message);
    this.name = 'BugzillaWsError';
    this.wsCode = wsCode;
    this.statusCode = statusCode;
  }
}

export class InvalidReferenceError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'InvalidReferenceError';
  }
}

export class NotFoundError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'NotFoundError';
  }
}

export class UnauthorizedError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'UnauthorizedError';
  }
}

/**
 * Password login succeeded but MFA must be completed first: the response carries
 * `mfaRequired` plus the challenge token (enrolled users) or `enrollmentRequired`
 * (members of an MFA-required group that have not enrolled yet).
 */
export class MfaRequiredError extends UnauthorizedError {
  readonly extras: { mfaToken?: string; enrollmentRequired?: boolean };
  constructor(message: string, extras: { mfaToken?: string; enrollmentRequired?: boolean } = {}) {
    super(message);
    this.name = 'MfaRequiredError';
    this.extras = extras;
  }
}

export class ConflictError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'ConflictError';
  }
}

export class ValidationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'ValidationError';
  }
}

export class ForbiddenError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'ForbiddenError';
  }
}

export class WorkflowError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'WorkflowError';
  }
}

export class WatchError extends Error {
  readonly code = 'WATCH_ERROR';
  constructor(message: string) {
    super(message);
    this.name = 'WatchError';
  }
}

/**
 * A 4xx error carrying a stable string code for the envelope (Bugzilla-style,
 * e.g. `attachment_bug_id_mismatch`). Unlike `WatchError`, its code replaces
 * the numeric status code in the error envelope.
 */
export class CodedHttpError extends Error {
  readonly statusCode: number;
  readonly code: string;
  constructor(statusCode: number, code: string, message: string) {
    super(message);
    this.name = 'CodedHttpError';
    this.statusCode = statusCode;
    this.code = code;
  }
}

/**
 * A stale (mid-air) bug update: 409 with the code `midair_collision`, plus the
 * bug's current version (delta_ts/token) and the intervening public
 * activity/comments so the client can rebase its edit.
 */
export class MidairCollisionError extends CodedHttpError {
  readonly extras: Record<string, unknown>;
  constructor(extras: Record<string, unknown>) {
    super(409, 'midair_collision', 'bug changed while you were editing it');
    this.name = 'MidairCollisionError';
    this.extras = extras;
  }
}
