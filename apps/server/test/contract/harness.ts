/**
 * Bugzilla 5.2 API contract harness (M0 task 2).
 *
 * A contract fixture is one recorded request/response pair against a pinned
 * Bugzilla 5.2 reference (source commit 276673a). Replay (`replay.contract
 * .test-int.ts`) performs the same request against the Typezilla app with the
 * same deterministic seed data, normalizes volatile values on both sides and
 * compares. Replay never needs Docker or the network: fixtures are committed.
 *
 * Paths are recorded exactly as Bugzilla serves them (base `/rest`). Typezilla
 * mounts its compatibility layer at `/rest/v1` (a documented deviation, see
 * docs/plans/pv2-018-extension-compat-recon.md), so `typezillaPath` maps the
 * recorded base onto Typezilla's before replay.
 */
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

/** A single recorded request and the response the reference produced. */
export interface ContractCase {
  /** Human-readable name; shown in assertion messages. */
  name: string;
  method: 'GET' | 'POST' | 'PUT' | 'DELETE';
  /** Path exactly as sent to Bugzilla 5.2 (base `/rest`). */
  path: string;
  /** Optional query parameters, sent verbatim. */
  query?: Record<string, string>;
  /** Optional JSON body, sent verbatim. */
  body?: unknown;
  /** `apiKey` sends the seeded user's key as `X-Bugzilla-API-Key`. */
  auth: 'apiKey' | 'none';
  expect: {
    status: number;
    /**
     * `exact` deep-equals the normalized bodies; `subset` requires the
     * normalized actual to match every recorded field (arrays must line up
     * element by element, but extra fields in objects are allowed). Existing
     * Typezilla behavior uses `subset` so additive fields stay green; missing
     * 5.2 behavior uses `exact`.
     */
    mode: 'exact' | 'subset';
    /** Response body as recorded from the reference, already normalized. */
    body?: unknown;
  };
}

/** A committed fixture file under test/contract/fixtures. */
export interface ContractFixture {
  /** Fixture id, e.g. `rest/bug-list`. */
  name: string;
  /** Names the deterministic seed the replay must run first (seed registry in replay.contract.test-int.ts). */
  seed: string;
  /**
   * Where the recorded responses came from: `recorded` (live 5.2 run via
   * recorder.ts) or `authored` (hand-written from the 5.2 source at
   * /tmp/bugzilla-5.2, commit 276673a; recording unverified).
   */
  provenance: 'recorded' | 'authored';
  cases: ContractCase[];
}

/** Response-body keys whose values are volatile (timestamps, tokens, salts). */
const VOLATILE_KEYS = new Set([
  'creation_time',
  'last_change_time',
  'time',
  'when',
  'deadline',
  'token',
  'api_key',
  'last_seen',
  'last_audit_time',
  'webhooks_last_checked',
  // Bugzilla's update_token is derived from the bug's delta_ts (and encodes the
  // current time); Typezilla issues its own signed mid-air token. The contract
  // requires the field, not the reference's token value.
  'update_token',
]);

const ISO_TIMESTAMP = /^\d{4}-\d{2}-\d{2}[T ]\d{2}:\d{2}(:\d{2}(\.\d+)?)?(Z|[+-]\d{2}:?\d{2})?$/;

/** Sentinel substituted for every volatile value so replays are deterministic. */
export const VOLATILE = '<volatile>';

/**
 * Replaces volatile values in a response body: known volatile keys and any
 * ISO-8601 timestamp string become `<volatile>`. Applied identically to the
 * recorded fixture (at record time) and to the actual response (at replay
 * time), so comparisons only see stable contract content.
 */
export function normalizeVolatile(value: unknown, key?: string): unknown {
  if (key !== undefined && VOLATILE_KEYS.has(key)) return VOLATILE;
  if (typeof value === 'string' && ISO_TIMESTAMP.test(value)) return VOLATILE;
  if (Array.isArray(value)) return value.map((entry) => normalizeVolatile(entry));
  if (value !== null && typeof value === 'object') {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value)) out[k] = normalizeVolatile(v, k);
    return out;
  }
  return value;
}

/** Maps a recorded Bugzilla path (base `/rest`) onto Typezilla's `/rest/v1` compat base. */
export function typezillaPath(recordedPath: string): string {
  if (recordedPath === '/rest' || recordedPath.startsWith('/rest/')) {
    return `/rest/v1${recordedPath.slice('/rest'.length)}`;
  }
  return recordedPath;
}

/** Loads every committed fixture file in a fixture directory. */
export function loadFixtures(dir: string): ContractFixture[] {
  return readdirSync(dir)
    .filter((file) => file.endsWith('.json'))
    .sort()
    .map((file) => JSON.parse(readFileSync(join(dir, file), 'utf8')) as ContractFixture);
}
