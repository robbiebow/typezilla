/**
 * Pure adapters for the Bugzilla REST v1 compatibility layer (task 23).
 *
 * Shapes follow Bugzilla 5.0 `Bugzilla::WebService::*` where remembered; anything
 * not verified against a live 5.0 instance is marked in
 * docs/plans/pv2-018-extension-compat-recon.md. Everything here is pure: no
 * database access, no Fastify — the routes in compat.ts own the I/O.
 */

type Row = Record<string, unknown>;

/** Resolved names a bug row cannot carry on its own (it stores numeric ids). */
export type BugNames = {
  product?: string;
  component?: string;
  version?: string;
  target_milestone?: string | null;
};

/**
 * camelCase row keys → Bugzilla field names. Keys not listed are snake-cased
 * generically (`myVote` → `my_vote`), so Typezilla-only fields survive as
 * harmless extras rather than being dropped.
 */
const BUG_FIELD_NAMES: Record<string, string> = {
  reporterEmail: 'creator',
  assigneeEmail: 'assigned_to',
  assignee: 'assigned_to',
  qaContactEmail: 'qa_contact',
  duplicateOfId: 'dupe_of',
  votesTotal: 'votes',
  createdAt: 'creation_time',
  updatedAt: 'last_change_time',
  hardware: 'platform',
  os: 'op_sys',
  productId: 'product',
  componentId: 'component',
  versionId: 'version',
  targetMilestoneId: 'target_milestone',
  authorEmail: 'creator',
  filename: 'file_name',
  mimeType: 'content_type',
  isObsolete: 'is_obsolete',
  isPrivate: 'is_private',
  bugId: 'bug_id',
  oldValue: 'removed',
  newValue: 'added',
  attachId: 'attach_id',
  actorEmail: 'who',
};

const camelToSnake = (key: string) => key.replace(/[A-Z]/g, (c) => `_${c.toLowerCase()}`);

/** Maps one camelCase key to its Bugzilla name. */
export function bugzillaFieldName(key: string): string {
  return BUG_FIELD_NAMES[key] ?? camelToSnake(key);
}

function iso(value: unknown): unknown {
  return value instanceof Date ? value.toISOString() : value;
}

/**
 * Maps a bug row (full `getBug` row or a listBugs column row) to the Bugzilla bug
 * shape: snake_case names, timestamps as ISO strings, `customFields` flattened to
 * top-level `cf_*` keys. `names` replaces the numeric product/component/version/
 * target_milestone ids when the route resolved them.
 */
export function toBugzillaBug(bug: Row, names?: BugNames): Row {
  const out: Row = {};
  for (const [key, value] of Object.entries(bug)) {
    if (key === 'customFields') {
      if (value && typeof value === 'object') Object.assign(out, value);
      continue;
    }
    out[bugzillaFieldName(key)] = key === 'keywords' ? value : iso(value);
  }
  if (names?.product !== undefined) out.product = names.product;
  if (names?.component !== undefined) out.component = names.component;
  if (names?.version !== undefined) out.version = names.version;
  if (names?.target_milestone !== undefined) out.target_milestone = names.target_milestone;
  return out;
}

/** Maps a BugComment row to the Bugzilla comment shape; `count` is its 0-based index. */
export function toBugzillaComment(comment: Row, count: number): Row {
  return {
    id: comment.id,
    bug_id: comment.bugId,
    count,
    text: comment.text,
    creator: comment.authorEmail,
    time: iso(comment.createdAt),
    is_private: comment.isPrivate,
    attachment_id: comment.attachId ?? null,
    creation_time: iso(comment.createdAt),
    // `tags` exists only while comment tagging is enabled; the list read model
    // omits the field otherwise (M3 parity), and carries [] when enabled.
    ...(comment.tags !== undefined && { tags: comment.tags }),
  };
}

/**
 * Maps attachment metadata to the Bugzilla attachment shape. `summary` (the
 * description) and `is_private` are always present; `data` (base64 content) is
 * included only when the caller fetched the bytes (the list read model omits
 * them unless requested).
 */
export function toBugzillaAttachment(meta: Row): Row {
  const out: Row = {
    id: meta.id,
    bug_id: meta.bugId,
    creator: meta.authorEmail,
    file_name: meta.filename,
    content_type: meta.mimeType,
    size: meta.size,
    is_obsolete: meta.isObsolete,
    is_private: meta.isPrivate,
    summary: meta.description ?? '',
    creation_time: iso(meta.createdAt),
  };
  if (meta.content !== undefined)
    out.data = Buffer.from(meta.content as Uint8Array).toString('base64');
  return out;
}

/** One activity row as a Bugzilla history `changes` entry. */
function toChange(row: Row): Row {
  return {
    field_name: bugzillaFieldName(String(row.field)),
    removed: row.oldValue ?? '',
    added: row.newValue ?? '',
    attach_id: row.attachId ?? null,
  };
}

/** A BugActivity row set as the Bugzilla `changes` object keyed by field name. */
export function toChanges(rows: Row[]): Record<string, { removed: unknown; added: unknown }> {
  const out: Record<string, { removed: unknown; added: unknown }> = {};
  for (const row of rows) {
    out[bugzillaFieldName(String(row.field))] = {
      removed: row.oldValue ?? '',
      added: row.newValue ?? '',
    };
  }
  return out;
}

/**
 * Consecutive activity rows within this window and by the same actor belong to one
 * Bugzilla history entry. BugActivity rows carry no transaction id, so the update
 * grouping is a time-proximity heuristic (single updates land within milliseconds).
 */
const HISTORY_GROUP_WINDOW_MS = 1000;

export type HistoryEntry = { when: string; who: string; changes: Row[] };

/**
 * Groups activity rows into Bugzilla history entries:
 * `{id, alias, history: [{when, who, changes}]}`. `alias` is the bug's alias as
 * a list (empty for an alias-less bug), mirroring Bugzilla's history shape.
 */
export function toBugzillaHistory(
  bugId: number,
  rows: Row[],
  alias: string[] = [],
): { id: number; alias: string[]; history: HistoryEntry[] } {
  const history: HistoryEntry[] = [];
  for (const row of rows) {
    const when = iso(row.createdAt) as string;
    const who = String(row.actorEmail);
    const last = history[history.length - 1];
    const previousTime = last ? new Date(last.when).getTime() : NaN;
    const sameGroup =
      last !== undefined &&
      last.who === who &&
      new Date(when).getTime() - previousTime <= HISTORY_GROUP_WINDOW_MS;
    if (sameGroup) last.changes.push(toChange(row));
    else history.push({ when, who, changes: [toChange(row)] });
  }
  return { id: bugId, alias, history };
}

// ── named-array wrappers ─────────────────────────────────────────────────────

export function wrapBugList<T>(bugs: T[], total: number) {
  return { bugs, total_matches: total };
}

/** Bugzilla bug-list response: `total_matches` appears only for unprojected lists. */
export function wrapBugListProjected<T>(bugs: T[]) {
  return { bugs };
}

export function wrapBugs<T>(bugs: T[]) {
  return { bugs };
}

export function wrapCreate(id: number) {
  return { id };
}

export function wrapUpdate(
  id: number,
  changes: Row,
  meta: { last_change_time: string; alias: string[] },
) {
  return { bugs: [{ id, last_change_time: meta.last_change_time, changes, alias: meta.alias }] };
}

/** Projects an object to only the requested Bugzilla field names (`include_fields`). */
export function projectFields<T extends Row>(obj: T, fields: string[]): Row {
  return Object.fromEntries(Object.entries(obj).filter(([key]) => fields.includes(key)));
}

/** True when an include_fields selection names everything (`_all` or `*`). */
export function isFullSelection(include: string[] | undefined): boolean {
  return include !== undefined && (include.includes('_all') || include.includes('*'));
}

/**
 * Applies Bugzilla field projection: projects to `include` (when given and not
 * a full selection), then drops `exclude` from the result.
 */
export function applyFieldFilters<T extends Row>(
  obj: T,
  include: string[] | undefined,
  exclude: string[] | undefined,
): Row {
  let out: Row =
    isFullSelection(include) || include === undefined ? obj : projectFields(obj, include);
  if (exclude && exclude.length > 0) {
    out = projectFields(
      out,
      Object.keys(out).filter((key) => !exclude.includes(key)),
    );
  }
  return out;
}

/**
 * Bugzilla field projection with dotted sub-field selections (`products.id`):
 * a selection naming sub-fields keeps the nested key and projects each array
 * entry to those sub-fields. Top-level semantics match `applyFieldFilters`.
 */
export function applyFieldFiltersDeep<T extends Row>(
  obj: T,
  include: string[] | undefined,
  exclude: string[] | undefined,
): Row {
  let out: Row = obj;
  if (include !== undefined && !isFullSelection(include)) {
    const top = new Set<string>();
    const nested: Record<string, string[]> = {};
    for (const field of include) {
      const dot = field.indexOf('.');
      if (dot === -1) {
        top.add(field);
      } else {
        const parent = field.slice(0, dot) as string;
        top.add(parent);
        const sub = nested[parent] ?? [];
        sub.push(field.slice(dot + 1));
        nested[parent] = sub;
      }
    }
    out = Object.fromEntries(
      Object.entries(obj)
        .filter(([key]) => top.has(key))
        .map(([key, value]) => {
          const sub = nested[key];
          if (sub !== undefined && Array.isArray(value)) {
            return [
              key,
              value.map((entry) =>
                entry !== null && typeof entry === 'object'
                  ? projectFields(entry as Row, sub)
                  : entry,
              ),
            ];
          }
          return [key, value];
        }),
    );
  }
  if (exclude && exclude.length > 0) {
    out = projectFields(
      out,
      Object.keys(out).filter((key) => !exclude.includes(key)),
    );
  }
  return out;
}

/** Bugzilla `last_change_time`: `YYYY-MM-DD HH:MM:SS` (UTC, second precision, no milliseconds). */
export function formatLastChangeTime(date: Date): string {
  return date.toISOString().slice(0, 19).replace('T', ' ');
}

export function wrapChanges(changes: Row) {
  return { changes };
}

export function wrapComments(bugId: number, comments: Row[]) {
  return { bugs: { [String(bugId)]: { comments } }, comments: {} };
}

export function wrapAttachments(bugId: number, attachments: Row[]) {
  return { bugs: { [String(bugId)]: attachments } };
}

export function wrapUsers<T>(user: T) {
  return { users: [user] };
}

export function wrapProducts<T>(products: T[]) {
  return { products };
}

export function wrapFields<T>(fields: T[]) {
  return { fields };
}

// ── user / product / field mappings ──────────────────────────────────────────

/**
 * Bugzilla user object. `real_name` (profiles.realname) is included only when
 * set: users without a real name omit the key rather than sending an empty
 * string, keeping the pre-existing compat shape for real-name-less users.
 */
export function toBugzillaUser(user: Row): Row {
  return {
    id: user.id,
    name: user.email,
    email: user.email,
    ...(user.real_name !== null &&
      user.real_name !== undefined &&
      user.real_name !== '' && { real_name: user.real_name }),
    can_login: user.isActive,
  };
}

/** Bugzilla product object; nested relations are reduced to `{id, name}` lists. */
export function toBugzillaProduct(product: Row): Row {
  const namePairs = (rows: unknown) =>
    Array.isArray(rows) ? rows.map((r) => ({ id: (r as Row).id, name: (r as Row).name })) : [];
  return {
    id: product.id,
    name: product.name,
    votes_per_user: product.votesPerUser,
    votes_to_confirm: product.votesToConfirm,
    ...(Array.isArray(product.components) ? { components: namePairs(product.components) } : {}),
    ...(Array.isArray(product.versions) ? { versions: namePairs(product.versions) } : {}),
    ...(Array.isArray(product.milestones) ? { milestones: namePairs(product.milestones) } : {}),
  };
}

/**
 * Bugzilla field object for a custom field (`/field/bug` partial). System fields
 * are an intentional omission — only the custom-field catalogue exists here.
 */
export function toBugzillaField(field: Row): Row {
  return {
    id: field.id,
    name: field.name,
    display_name: field.label,
    description: field.description,
    type: field.type,
    is_custom: true,
    is_active: field.isActive,
    values: Array.isArray(field.options) ? (field.options as Row[]).map((o) => o.value) : [],
  };
}

// ── input mapping ────────────────────────────────────────────────────────────

const NUMERIC = /^\d+$/;

function numericId(value: unknown): number | undefined {
  if (typeof value === 'number' && Number.isInteger(value)) return value;
  if (typeof value === 'string' && NUMERIC.test(value)) return Number(value);
  return undefined;
}

const INPUT_FIELDS: Record<string, string> = {
  summary: 'summary',
  status: 'status',
  resolution: 'resolution',
  severity: 'severity',
  priority: 'priority',
  alias: 'alias',
  whiteboard: 'whiteboard',
  description: 'description',
  keywords: 'keywords',
  deadline: 'deadline',
  assigned_to: 'assigneeEmail',
  qa_contact: 'qaContactEmail',
  dupe_of: 'duplicateOfId',
  target_milestone: 'targetMilestoneId',
};

/**
 * Maps a Bugzilla bug input object onto the repositories' camelCase patch:
 * `assigned_to`/`qa_contact`/`dupe_of`/`target_milestone` aliases, top-level
 * `cf_*` keys un-flattened into `customFields`, and product/component/version
 * split into numeric ids (patch) and names (`names`) for route-side resolution.
 * Unknown keys are dropped, never forwarded.
 */
export function fromBugzillaBugInput(input: Row): { patch: Row; names: BugNames } {
  const patch: Row = {};
  const names: BugNames = {};
  const customFields: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(input)) {
    if (key.startsWith('cf_')) {
      customFields[key] = value;
      continue;
    }
    if (key === 'product' || key === 'component' || key === 'version') {
      const id = numericId(value);
      if (id !== undefined) patch[`${key}Id`] = id;
      else if (typeof value === 'string') names[key] = value;
      continue;
    }
    const field = INPUT_FIELDS[key];
    if (!field) continue;
    if (field === 'duplicateOfId' || field === 'targetMilestoneId') {
      const id = numericId(value);
      if (value === null) patch[field] = null;
      else if (id !== undefined) patch[field] = id;
      continue;
    }
    patch[field] = value;
  }
  if (Object.keys(customFields).length > 0) patch.customFields = customFields;
  return { patch, names };
}
