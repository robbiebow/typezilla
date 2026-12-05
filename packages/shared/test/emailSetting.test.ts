/**
 * M5 gate: the canonical Bugzilla 5.2 default role x event email_setting
 * matrix, shared by the importer (writers/m5.ts) and the runtime
 * (emailPreferenceRepository / bugmail).
 *
 * Reference: pinned Bugzilla 5.2 (commit 276673a) — `Bugzilla::User::create`
 * inserts one email_setting row per (relationship, event) for every
 * relationship in `Bugzilla::BugMail::relationships()` (0,1,2,3,5) and every
 * POS_EVENTS + NEG_EVENTS code, EXCEPT:
 *   - EVT_CHANGED_BY_ME (51) is never inserted (default off),
 *   - EVT_CC (8) is inserted only for REL_REPORTER.
 * Plus one row per GLOBAL_EVENTS code (100, 101) under REL_ANY (100).
 * `Bugzilla::User::wants_mail` returns 1 for REL_GLOBAL_WATCHER without
 * consulting the table, so the relationship-5 rows are inert.
 *
 * email_setting rows are ENABLED cells (userprefs.cgi SaveEmail: a ticked box
 * inserts a row for positive and global events, and DELETES a row for the
 * negative events' "don't send me mail" boxes — in the table a present row
 * always means "enabled", an absent cell means "disabled or default").
 */
import { describe, expect, it } from 'vitest';
import {
  EMAIL_EVENT,
  EMAIL_RELATIONSHIP,
  defaultEnabledCells,
  isDefaultEnabled,
} from '@typezilla/shared';

const RELS = [0, 1, 2, 3, 5, 100] as const;
const EVENTS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 50, 51, 100, 101] as const;

describe('isDefaultEnabled (canonical 5.2 matrix)', () => {
  it.each(RELS.flatMap((rel) => EVENTS.map((event) => [rel, event] as const)))(
    'relationship %i / event %i',
    (rel, event) => {
      let expected: boolean;
      if (rel === EMAIL_RELATIONSHIP.GLOBAL_WATCHER)
        expected = true; // bypass
      else if (event === EMAIL_EVENT.CHANGED_BY_ME) expected = false;
      else if (event === EMAIL_EVENT.FLAG_REQUESTED || event === EMAIL_EVENT.REQUESTED_FLAG)
        expected = rel === EMAIL_RELATIONSHIP.ANY;
      else if (event === EMAIL_EVENT.CC) expected = rel === EMAIL_RELATIONSHIP.REPORTER;
      else if (rel === EMAIL_RELATIONSHIP.ANY) expected = false;
      else expected = event <= 11 || event === EMAIL_EVENT.UNCONFIRMED;

      expect(isDefaultEnabled(rel, event)).toBe(expected);
    },
  );

  it('leaves changed-by-me (51) disabled and unconfirmed (50) enabled by default', () => {
    for (const rel of [0, 1, 2, 3]) {
      expect(isDefaultEnabled(rel, 51)).toBe(false);
      expect(isDefaultEnabled(rel, 50)).toBe(true);
    }
  });
});

describe('defaultEnabledCells', () => {
  it('is exactly the row set Bugzilla::User::create inserts (minus the inert global-watcher rows)', () => {
    const cells = defaultEnabledCells();

    const key = (c: { relationship: number; event: number }) => `${c.relationship}:${c.event}`;
    const have = new Set(cells.map(key));
    // 12 events (0-7, 9-11, 50) per role relationship, plus CC (8) for the reporter, plus the two global flag rows.
    expect(cells).toHaveLength(12 * 4 + 1 + 2);
    for (const rel of [0, 1, 2, 3])
      for (const event of [0, 1, 2, 3, 4, 5, 6, 7, 9, 10, 11, 50])
        expect(have.has(`${rel}:${event}`), `${rel}:${event}`).toBe(true);
    expect(have.has('2:8')).toBe(true);
    for (const rel of [0, 1, 3]) expect(have.has(`${rel}:8`)).toBe(false);
    for (const rel of [0, 1, 2, 3]) {
      expect(have.has(`${rel}:51`)).toBe(false);
      expect(have.has(`${rel}:50`)).toBe(true);
    }
    expect(have.has('100:100')).toBe(true);
    expect(have.has('100:101')).toBe(true);
    // No inert global-watcher rows are materialized.
    for (const row of cells) expect(row.relationship).not.toBe(EMAIL_RELATIONSHIP.GLOBAL_WATCHER);
  });

  it('is deterministic in order', () => {
    const key = (c: { relationship: number; event: number }) => `${c.relationship}:${c.event}`;
    expect(defaultEnabledCells().map(key)).toEqual([
      '0:0',
      '0:1',
      '0:2',
      '0:3',
      '0:4',
      '0:5',
      '0:6',
      '0:7',
      '0:9',
      '0:10',
      '0:11',
      '0:50',
      '1:0',
      '1:1',
      '1:2',
      '1:3',
      '1:4',
      '1:5',
      '1:6',
      '1:7',
      '1:9',
      '1:10',
      '1:11',
      '1:50',
      '2:0',
      '2:1',
      '2:2',
      '2:3',
      '2:4',
      '2:5',
      '2:6',
      '2:7',
      '2:8',
      '2:9',
      '2:10',
      '2:11',
      '2:50',
      '3:0',
      '3:1',
      '3:2',
      '3:3',
      '3:4',
      '3:5',
      '3:6',
      '3:7',
      '3:9',
      '3:10',
      '3:11',
      '3:50',
      '100:100',
      '100:101',
    ]);
  });
});
