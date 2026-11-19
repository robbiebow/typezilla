import { AsyncLocalStorage } from 'node:async_hooks';

/**
 * Request-scoped actor context: who the request acts as. `impersonatedBy` is the
 * acting admin's email while the request runs inside an impersonation session.
 */
export interface ActorContext {
  impersonatedBy?: string | undefined;
}

const storage = new AsyncLocalStorage<ActorContext>();

/** Runs `fn` (the rest of the request lifecycle) with `context` as the actor context. */
export function runWithActor<T>(context: ActorContext, fn: () => T): T {
  return storage.run(context, fn);
}

/** The actor context of the in-flight request, if any. */
export function currentActor(): ActorContext | undefined {
  return storage.getStore();
}
