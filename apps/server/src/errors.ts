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
