/**
 * Bugzilla 5.2 JSON-RPC 1.0 transport (`jsonrpc.cgi`).
 *
 * Bugzilla's JSON-RPC front end speaks JSON-RPC 1.0: `params` is always a
 * positional array and the single method argument is its first element. The
 * wire envelope is `{id, error, result}` where exactly one of `error`/`result`
 * is populated. Protocol-level problems (non-positional params, unknown method)
 * are Bugzilla-specific and carry its own codes; method failures are mapped
 * onto the same envelope so the transport never leaks an HTTP error shape.
 *
 * The transport is transport-only: it resolves the caller (an API key returned
 * by `User.login`) and hands the decoded argument to the shared services, which
 * own all behavior. No route logic lives here.
 */
import type { AuthProvider } from '../auth';
import { NotFoundError, UnauthorizedError, ValidationError } from '../errors';
import { resolveApiKeyUser, type AuthUser } from '../repositories/authRepository';
import { authenticateCompat, createLoginToken } from '../services/authService';
import * as bugs from '../services/bugService';

/** Bugzilla 5.2 JSON-RPC 1.0 protocol error codes. */
export const JsonRpcError = {
  /** `params` was not a positional array. */
  INVALID_PARAMS: 100400,
  /** The named method does not exist. */
  NO_SUCH_METHOD: 100302,
  /** The caller is not authenticated for this method. */
  NOT_AUTHENTICATED: 100401,
  /** The method argument failed validation. */
  METHOD_INVALID_PARAMS: 100400,
  /** A method argument named a missing resource. */
  METHOD_NOT_FOUND: 100404,
  /** Any other method failure. */
  INTERNAL: 100500,
} as const;

type Params = unknown[];
type Param = Record<string, unknown>;

/** One decoded JSON-RPC 1.0 request. */
export interface JsonRpcRequest {
  method?: unknown;
  params?: unknown;
  id?: unknown;
}

/** One JSON-RPC 1.0 response. */
export interface JsonRpcResponse {
  id: unknown;
  error: { code: number; message: string } | null;
  result: unknown;
}

const asParam = (value: unknown): Param | null =>
  value !== null && typeof value === 'object' && !Array.isArray(value) ? (value as Param) : null;

/** Resolves the caller from `params[0].token`, the API key `User.login` issued. */
async function requireToken(params: Params): Promise<{ user: AuthUser; param: Param }> {
  const param = asParam(params[0]);
  const token = param?.token;
  if (typeof token !== 'string' || token.length === 0) {
    throw new UnauthorizedError('authentication required');
  }
  const user = await resolveApiKeyUser(token);
  if (!user) throw new UnauthorizedError('authentication required');
  return { user, param: param! };
}

/** `param.ids` as a number list (Bugzilla lists bug ids this way). */
function idList(param: Param, label = 'ids'): number[] {
  const value = param[label];
  if (!Array.isArray(value) || value.length === 0) {
    throw new ValidationError(`${label} must be a non-empty list of bug ids`);
  }
  return value.map((entry) => {
    if (typeof entry !== 'number' || !Number.isInteger(entry) || entry <= 0) {
      throw new ValidationError(`${label} must be positive integers`);
    }
    return entry;
  });
}

type Handler = (params: Params, provider?: AuthProvider) => Promise<unknown>;

const handlers: Record<string, Handler> = {
  'User.login': async (params, provider) => {
    const param = asParam(params[0]) ?? {};
    const { user } = await authenticateCompat(
      {
        login: typeof param.login === 'string' ? param.login : undefined,
        password: typeof param.password === 'string' ? param.password : undefined,
      },
      provider,
    );
    return createLoginToken(user.id);
  },

  'Bug.search': async (params) => {
    const { user, param } = await requireToken(params);
    const query: bugs.CompatQuery = {};
    if (typeof param.summary === 'string') query.summary = param.summary;
    if (Array.isArray(param.include_fields)) {
      query.include_fields = (param.include_fields as string[]).join(',');
    }
    if (Array.isArray(param.exclude_fields)) {
      query.exclude_fields = (param.exclude_fields as string[]).join(',');
    }
    if (typeof param.quicksearch === 'string') query.quicksearch = param.quicksearch;
    return bugs.searchBugs(user.id, query);
  },

  'Bug.create': async (params) => {
    const { user, param } = await requireToken(params);
    return bugs.createBug(user, param);
  },

  'Bug.update': async (params) => {
    const { user, param } = await requireToken(params);
    const ids = idList(param);
    const updated: unknown[] = [];
    for (const id of ids) {
      const { bugs: changed } = await bugs.updateBug(user, String(id), param);
      updated.push(...changed);
    }
    return { bugs: updated };
  },

  'Bug.add_attachment': async (params) => {
    const { user, param } = await requireToken(params);
    const ids = idList(param);
    return bugs.createJsonAttachment(user, String(ids[0]), param);
  },
};

function mapError(err: unknown): { code: number; message: string } {
  const message = err instanceof Error ? err.message : 'internal error';
  if (err instanceof UnauthorizedError) return { code: JsonRpcError.NOT_AUTHENTICATED, message };
  if (err instanceof ValidationError) return { code: JsonRpcError.METHOD_INVALID_PARAMS, message };
  if (err instanceof NotFoundError) return { code: JsonRpcError.METHOD_NOT_FOUND, message };
  return { code: JsonRpcError.INTERNAL, message };
}

/**
 * Processes one JSON-RPC 1.0 request and returns the envelope. The caller picks
 * the HTTP status; protocol errors and method failures both return 200 over the
 * wire (Bugzilla reports them in-band, not by status).
 */
export async function processJsonRpc(
  request: JsonRpcRequest,
  provider?: AuthProvider,
): Promise<JsonRpcResponse> {
  const id = request.id ?? null;
  const fail = (code: number, message: string): JsonRpcResponse => ({
    id,
    error: { code, message },
    result: null,
  });

  if (!Array.isArray(request.params)) {
    return fail(JsonRpcError.INVALID_PARAMS, 'Invalid params for JSONRPC 1.0.');
  }
  const method = typeof request.method === 'string' ? request.method : '';
  const handler = handlers[method];
  if (!handler) return fail(JsonRpcError.NO_SUCH_METHOD, `No such a method : '${method}'.`);

  try {
    return { id, error: null, result: await handler(request.params, provider) };
  } catch (err) {
    return { id, error: mapError(err), result: null };
  }
}
