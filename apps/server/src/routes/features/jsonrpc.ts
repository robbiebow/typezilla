/**
 * Bugzilla 5.2 JSON-RPC front end (`jsonrpc.cgi`). Thin route over the
 * transport in `rpc/jsonrpc.ts`: accepts the JSON-RPC 1.0 envelope, hands it to
 * `processJsonRpc`, and always answers 200 with the `{id, error, result}` shape
 * (Bugzilla reports errors in-band, not by HTTP status).
 */
import type { FastifyPluginAsync } from 'fastify';
import { processJsonRpc, type JsonRpcRequest } from '../../rpc/jsonrpc';
import { HIDDEN } from '../adminGuard';

const jsonrpcRoutes: FastifyPluginAsync = async (app) => {
  app.post('/jsonrpc.cgi', { ...HIDDEN }, async (request) => {
    const body: unknown = request.body;
    const rpcRequest: JsonRpcRequest =
      body !== null && typeof body === 'object' && !Array.isArray(body)
        ? (body as JsonRpcRequest)
        : {};
    return processJsonRpc(rpcRequest, request.server.authProvider);
  });
};

export default jsonrpcRoutes;
