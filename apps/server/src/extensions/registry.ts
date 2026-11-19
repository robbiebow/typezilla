/**
 * Extension hook registry (pv2-018 task 22). Handlers register in order and the
 * dispatch seams live where the work happens:
 *   - `bugRepository.updateBug` runs `onBugBeforeUpdate` after validation and before
 *     mutation, and `onBugAfterUpdate` after the transaction commits, before bugmail.
 *   - `notifications/bugmail.sendBugMail` runs `onMailBeforeSend` per recipient after
 *     body composition and before transport.
 * A handler throws `HookVetoError` to veto: the update aborts before any mutation,
 * or a single recipient's mail is skipped. Every `on*` returns an unregister
 * function; `resetHooks()` clears all registries (test seam).
 */
export type HookUnregister = () => void;

export type BugBeforeUpdateContext = {
  id: number;
  /**
   * Point-in-time view of the pending patch as of this handler's dispatch:
   * assignments propagate to the update's mutation but are not reflected back into
   * this view, so each handler observes the patch as it stood when it was called.
   */
  patch: Record<string, unknown>;
  actorEmail: string;
};

export type BugAfterUpdateContext = {
  id: number;
  bug: unknown;
  activity: unknown[];
  oldBug: unknown;
  actorEmail: string;
};

export type MailBeforeSendContext = {
  to: string;
  subject: string;
  text: string;
};

/** Thrown by a hook to veto the pending operation; `message` is the veto reason. */
export class HookVetoError extends Error {
  readonly reason: string;

  constructor(reason: string) {
    super(reason);
    this.name = 'HookVetoError';
    this.reason = reason;
  }
}

type HookHandler<C> = (ctx: C) => void | Promise<void>;

const bugBeforeUpdate: HookHandler<BugBeforeUpdateContext>[] = [];
const bugAfterUpdate: HookHandler<BugAfterUpdateContext>[] = [];
const mailBeforeSend: HookHandler<MailBeforeSendContext>[] = [];

function register<C>(list: HookHandler<C>[], handler: HookHandler<C>): HookUnregister {
  list.push(handler);
  return () => {
    const index = list.indexOf(handler);
    if (index >= 0) list.splice(index, 1);
  };
}

export const hooks = {
  onBugBeforeUpdate: (handler: HookHandler<BugBeforeUpdateContext>): HookUnregister =>
    register(bugBeforeUpdate, handler),
  onBugAfterUpdate: (handler: HookHandler<BugAfterUpdateContext>): HookUnregister =>
    register(bugAfterUpdate, handler),
  onMailBeforeSend: (handler: HookHandler<MailBeforeSendContext>): HookUnregister =>
    register(mailBeforeSend, handler),
};

export function resetHooks(): void {
  bugBeforeUpdate.length = 0;
  bugAfterUpdate.length = 0;
  mailBeforeSend.length = 0;
}

/**
 * A per-handler view of the pending patch: reads see the patch as of this handler's
 * dispatch, writes propagate to the patch the update mutates with (see
 * `BugBeforeUpdateContext.patch`).
 */
function patchView(live: Record<string, unknown>): Record<string, unknown> {
  const snapshot = { ...live };
  return new Proxy(snapshot, {
    set(_target, property, value) {
      if (typeof property === 'string') live[property] = value;
      return true;
    },
    deleteProperty(_target, property) {
      if (typeof property === 'string') delete live[property];
      return true;
    },
  });
}

/** Dispatches the before-update chain in registration order; a throw aborts the update. */
export async function runBugBeforeUpdateHooks(ctx: {
  id: number;
  patch: Record<string, unknown>;
  actorEmail: string;
}): Promise<void> {
  for (const handler of [...bugBeforeUpdate]) {
    await handler({ id: ctx.id, patch: patchView(ctx.patch), actorEmail: ctx.actorEmail });
  }
}

/** Dispatches the after-update chain in registration order, after the commit. */
export async function runBugAfterUpdateHooks(ctx: BugAfterUpdateContext): Promise<void> {
  for (const handler of [...bugAfterUpdate]) await handler(ctx);
}

/**
 * Dispatches the per-recipient mail chain on the composed message in registration
 * order. A `HookVetoError` aborts this message only (the caller skips the recipient).
 */
export async function runMailBeforeSendHooks(ctx: MailBeforeSendContext): Promise<void> {
  for (const handler of [...mailBeforeSend]) await handler(ctx);
}
