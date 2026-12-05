import type { FastifyPluginAsync } from 'fastify';
import { NotFoundError, UnauthorizedError, ValidationError } from '../../errors';
import {
  resolveApiKeyUser,
  revokeApiKeyByValue,
  type AuthUser,
} from '../../repositories/authRepository';
import {
  XmlRpcFaultError,
  decodeXmlRpcCall,
  dispatchXmlRpc,
  encodeXmlRpcFault,
  encodeXmlRpcResult,
} from '../../rpc/xmlrpc';
import { authenticateCompat } from '../../services/authService';
import { HIDDEN } from '../adminGuard';

/**
 * Bugzilla 5.2 XML-RPC endpoint (M6 task 104).
 *
 * Always answers HTTP 200 with a `text/xml` methodResponse: protocol and
 * method failures are carried as XML-RPC faults (Bugzilla's WebServices never
 * use HTTP error codes). Caller identity comes from the `Bugzilla_login` /
 * `Bugzilla_password` request struct, falling back to the transport session
 * (cookie / API key) the rate-limit hook already resolved onto the request.
 */
const xmlrpcRoutes: FastifyPluginAsync = async (app) => {
  // Fastify's default parsers reject XML content types; the endpoint needs the raw string.
  app.addContentTypeParser(
    ['text/xml', 'application/xml'],
    { parseAs: 'string' },
    (_request, body, done) => done(null, body),
  );

  app.post('/xmlrpc.cgi', HIDDEN, async (request, reply) => {
    const body =
      typeof request.body === 'string'
        ? request.body
        : Buffer.from(request.body as Uint8Array).toString('utf8');
    let user: AuthUser | null = request.user ?? null;
    try {
      const call = decodeXmlRpcCall(body);
      // Bugzilla also accepts the login token inside the params struct, for
      // clients that cannot set a cookie or header (e.g. `Bugzilla_token`).
      const token =
        typeof call.params.Bugzilla_token === 'string' ? call.params.Bugzilla_token : undefined;
      if (token !== undefined) user = await resolveApiKeyUser(token);
      if (
        typeof call.params.Bugzilla_login === 'string' &&
        typeof call.params.Bugzilla_password === 'string'
      ) {
        try {
          const { user: authed } = await authenticateCompat(
            {
              login: call.params.Bugzilla_login,
              password: call.params.Bugzilla_password,
            },
            request.server.authProvider,
          );
          user = authed;
        } catch {
          throw new XmlRpcFaultError(300, 'The login or password you entered is not valid.');
        }
      }
      const result = await dispatchXmlRpc(
        call.method,
        call.params,
        user,
        request.server.authProvider,
      );
      // User.logout invalidates the token it was called with (Bugzilla's
      // logout destroys the session); a credentials-only logout has no token.
      if (call.method === 'User.logout' && token !== undefined) await revokeApiKeyByValue(token);
      return reply.header('content-type', 'text/xml').send(encodeXmlRpcResult(result));
    } catch (err) {
      let fault: { code: number; string: string };
      if (err instanceof XmlRpcFaultError) fault = { code: err.code, string: err.message };
      else if (err instanceof ValidationError) fault = { code: 50, string: err.message };
      else if (err instanceof NotFoundError || err instanceof UnauthorizedError)
        fault = { code: 500, string: err.message };
      else fault = { code: 500, string: 'Internal server error' };
      return reply
        .header('content-type', 'text/xml')
        .send(encodeXmlRpcFault(fault.code, fault.string));
    }
  });
};

export default xmlrpcRoutes;
