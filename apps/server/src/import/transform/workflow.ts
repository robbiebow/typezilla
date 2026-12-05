import { BugStatus, Resolution } from '@typezilla/shared';
import type { ImportWarning } from '../report';

export type Warn = (w: ImportWarning) => void;
export interface Ctx {
  entity: string;
  sourceId: number;
}

const STATUS_MAP: Record<string, string> = { NEW: 'CONFIRMED', ASSIGNED: 'IN_PROGRESS' };
const KNOWN_STATUSES = new Set<string>(Object.values(BugStatus));
const KNOWN_RESOLUTIONS = new Set<string>(Object.values(Resolution));

export function mapStatus(status: string, ctx: Ctx, warn?: Warn): string {
  const mapped = STATUS_MAP[status];
  if (mapped) return mapped;
  if (!KNOWN_STATUSES.has(status))
    warn?.({ code: 'STATUS_UNKNOWN', ...ctx, message: `Unknown status '${status}' kept verbatim` });
  return status;
}

export function mapResolution(
  resolution: string | null | undefined,
  ctx: Ctx,
  warn?: Warn,
): string | null {
  if (!resolution) return null;
  if (KNOWN_RESOLUTIONS.has(resolution)) return resolution;
  warn?.({
    code: 'RESOLUTION_MAPPED',
    ...ctx,
    message: `Resolution '${resolution}' mapped to WONTFIX`,
  });
  return 'WONTFIX';
}
