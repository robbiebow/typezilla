import { AsyncLocalStorage } from 'node:async_hooks';
import { randomUUID } from 'node:crypto';

/**
 * Request-scoped actor context: who the request acts as. `impersonatedBy` is the
 * acting admin's email while the request runs inside an impersonation session.
 * `requestId` correlates the activity rows (and logs) written by one request.
 */
export interface ActorContext {
  impersonatedBy?: string | undefined;
  requestId?: string | undefined;
}

const storage = new AsyncLocalStorage<ActorContext>();

/**
 * Runs `fn` (the rest of the request lifecycle) with `context` as the actor
 * context. A `requestId` is seeded when the caller did not supply one; a
 * supplied id is preserved verbatim. The caller's object is not mutated.
 */
export function runWithActor<T>(context: ActorContext, fn: () => T): T {
  const store: ActorContext = { ...context, requestId: context.requestId ?? randomUUID() };
  return storage.run(store, fn);
}

/** The actor context of the in-flight request, if any. */
export function currentActor(): ActorContext | undefined {
  return storage.getStore();
}

/** The in-flight request's correlation id, if any. */
export function currentRequestId(): string | undefined {
  return storage.getStore()?.requestId;
}
