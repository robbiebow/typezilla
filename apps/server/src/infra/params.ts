import type { FastifyRequest } from 'fastify';
import { PARAM_REGISTRY } from '@typezilla/shared/params';
import { prisma } from '../db';

/** Infrastructure/advanced parameters read per request by the hooks in `./hooks`. */
const INFRA_PARAMS = [
  'shadowdbhost',
  'shadowdbport',
  'shadowdbsock',
  'shadowdb',
  'memcached_servers',
  'memcached_namespace',
  'cookiedomain',
  'inbound_proxies',
  'proxy_url',
  'strict_transport_security',
  'upgrade_notification',
] as const;

export type InfraParams = Record<(typeof INFRA_PARAMS)[number], string>;

const perRequest = new WeakMap<object, Promise<InfraParams>>();

async function readInfraParams(): Promise<InfraParams> {
  const rows = await prisma.systemParameter.findMany({
    where: { name: { in: [...INFRA_PARAMS] } },
  });
  const stored = new Map(rows.map((row) => [row.name, row.value]));
  return Object.fromEntries(
    INFRA_PARAMS.map((name) => [name, stored.get(name) ?? String(PARAM_REGISTRY[name].default)]),
  ) as InfraParams;
}

/** Effective infrastructure parameters, read once per request (memoised on the request). */
export function loadInfraParams(request: FastifyRequest): Promise<InfraParams> {
  let params = perRequest.get(request);
  if (!params) {
    params = readInfraParams();
    perRequest.set(request, params);
  }
  return params;
}
