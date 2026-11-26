import { icsLine, icsTimestamp } from './escape';

export interface IcalFeedInput {
  bugs: Record<string, unknown>[];
  baseUrl: string;
  /** Statuses treated as completed (Bugzilla's closed states). */
  closedStatuses?: string[];
  now?: Date;
}

/** Bugzilla maps priority P1..P5 to iCalendar PRIORITY 1..5. */
function priority(value: unknown): number | null {
  const match = /^P([1-5])$/.exec(String(value ?? ''));
  return match ? Number(match[1]) : null;
}

function status(value: unknown, closed: Set<string>): 'COMPLETED' | 'IN-PROGRESS' | 'NEEDS-ACTION' {
  const status = String(value ?? '');
  if (closed.has(status)) return 'COMPLETED';
  if (status === 'IN_PROGRESS' || status === 'ASSIGNED') return 'IN-PROGRESS';
  return 'NEEDS-ACTION';
}

/**
 * iCalendar feed for a bug list (`buglist.cgi?ctype=ical`): one VTODO per bug,
 * with Bugzilla's UID/URL/STATUS/PRIORITY/DUE and X-BUGZILLA-* properties.
 * Lines are CRLF-terminated and folded at 75 octets per RFC 5545.
 */
export function icalFeed({ bugs, baseUrl, closedStatuses, now }: IcalFeedInput): string {
  const closed = new Set(closedStatuses ?? ['RESOLVED', 'VERIFIED', 'CLOSED']);
  const stamp = icsTimestamp(now ?? new Date());
  const lines = [
    'BEGIN:VCALENDAR',
    'CALSCALE:GREGORIAN',
    'PRODID:-//Mozilla//Bugzilla 5.2//EN',
    'VERSION:2.0',
  ];
  for (const bug of bugs) {
    const id = String(bug.id);
    const url = `${baseUrl.replace(/\/$/, '')}/bug/${id}`;
    lines.push('BEGIN:VTODO');
    lines.push(icsLine('DTSTART', icsTimestamp(String(bug.createdAt ?? now ?? new Date()))));
    lines.push(icsLine('SUMMARY', `Bug ${id} - ${String(bug.summary ?? '')}`));
    lines.push(icsLine('UID', `${id}@${baseUrl.replace(/^https?:\/\//, '').replace(/\/$/, '')}`));
    lines.push(icsLine('URL;VALUE=URI', url));
    lines.push(icsLine('STATUS', status(bug.status, closed)));
    lines.push(icsLine('DTSTAMP', stamp));
    const rank = priority(bug.priority);
    if (rank !== null) lines.push(icsLine('PRIORITY', rank));
    if (bug.updatedAt) lines.push(icsLine('LAST-MODIFIED', icsTimestamp(String(bug.updatedAt))));
    if (bug.deadline) lines.push(icsLine('DUE', icsTimestamp(String(bug.deadline))));
    if (bug.product) lines.push(icsLine('X-BUGZILLA-PRODUCT', bug.product));
    if (bug.component) lines.push(icsLine('X-BUGZILLA-COMPONENT', bug.component));
    if (Array.isArray(bug.keywords) && bug.keywords.length > 0) {
      lines.push(icsLine('X-BUGZILLA-KEYWORDS', bug.keywords.join(', ')));
    }
    lines.push('END:VTODO');
  }
  lines.push('END:VCALENDAR');
  return `${lines.join('\r\n')}\r\n`;
}
