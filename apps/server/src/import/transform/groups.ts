import type { Ctx, Warn } from './workflow';

export interface UserGroupRow {
  user_id: number;
  group_id: number;
  isbless: number;
  grant_type: number;
}
export interface GroupGroupRow {
  member_id: number;
  grantor_id: number;
  grant_type: number;
}
export interface GroupRow {
  id: number;
  name: string;
  description: string;
  isbuggroup: number;
  userregexp: string | null;
}

export function flattenGroups(
  userGroups: UserGroupRow[],
  groupGroups: GroupGroupRow[],
): Map<number, number[]> {
  const edges = new Map<number, number[]>();
  for (const g of groupGroups) {
    if (g.grant_type !== 0) continue;
    const list = edges.get(g.member_id) ?? [];
    list.push(g.grantor_id);
    edges.set(g.member_id, list);
  }
  const direct = new Map<number, Set<number>>();
  for (const u of userGroups) {
    if (u.isbless !== 0 || u.grant_type !== 0) continue;
    const set = direct.get(u.user_id) ?? new Set<number>();
    set.add(u.group_id);
    direct.set(u.user_id, set);
  }
  const result = new Map<number, number[]>();
  for (const [user, start] of direct) {
    const seen = new Set<number>();
    const stack = [...start];
    while (stack.length) {
      const g = stack.pop()!;
      if (seen.has(g)) continue;
      seen.add(g);
      stack.push(...(edges.get(g) ?? []));
    }
    result.set(
      user,
      [...seen].sort((a, b) => a - b),
    );
  }
  return result;
}

/**
 * group_group_map -> GroupInheritance pairs (SOURCE ids): membership grants (grant_type 0) only,
 * without the self-edges Bugzilla seeds for system groups.
 */
export function mapGroupInheritance(
  rows: GroupGroupRow[],
): { groupId: number; memberGroupId: number }[] {
  return rows
    .filter((r) => r.grant_type === 0 && r.member_id !== r.grantor_id)
    .map((r) => ({ groupId: r.grantor_id, memberGroupId: r.member_id }));
}

export interface BugGroupMapRow {
  bug_id: number;
  group_id: number;
}

/** bug_group_map rows -> BugGroup (bugId, groupId); the source group id is remapped by the writer. */
export function mapBugGroupMap(rows: BugGroupMapRow[]): { bugId: number; groupId: number }[] {
  return rows.map((r) => ({ bugId: r.bug_id, groupId: r.group_id }));
}

export function mapGroupName(name: string, insiderGroup = 'insidergroup'): string {
  return name === insiderGroup ? 'insider' : name;
}

export function mapGroup(row: GroupRow, insiderGroup: string, warn?: Warn) {
  if (row.userregexp)
    warn?.({
      code: 'GROUP_REGEX_IGNORED',
      entity: 'group',
      sourceId: row.id,
      message: `Group '${row.name}' userregexp '${row.userregexp}' is not imported`,
    });
  return {
    sourceId: row.id,
    name: mapGroupName(row.name, insiderGroup),
    description: row.description,
    isBugGroup: row.isbuggroup === 1,
  };
}

const CONTROL_VALUES = ['NA', 'Shown', 'Open', 'Mandatory'] as const;

export function mapControlValue(value: number, ctx: Ctx, warn?: Warn): string {
  const mapped = CONTROL_VALUES[value];
  if (mapped) return mapped;
  warn?.({
    code: 'CONTROL_VALUE_UNKNOWN',
    ...ctx,
    message: `Unknown control value ${value}; using Open`,
  });
  return 'Open';
}
