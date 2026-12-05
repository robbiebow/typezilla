/**
 * Canonical Bugzilla 5.2 email_setting relationship/event matrix, shared by
 * the importer (`import/writers/m5.ts`) and the runtime
 * (`repositories/emailPreferenceRepository.ts`, `notifications/bugmail.ts`).
 *
 * In Bugzilla 5.2 `email_setting` stores ENABLED (relationship, event) cells:
 * a present row means the user wants that mail, an absent cell means the user
 * has it off. `Bugzilla::User::create` materializes the new-user defaults as
 * rows — every relationship in `Bugzilla::BugMail::relationships()` gets
 * every positive (0..11) and negative (50, 51) event EXCEPT:
 *
 *   - EVT_CHANGED_BY_ME (51): never inserted — default OFF,
 *   - EVT_CC (8): inserted only for REL_REPORTER — default ON only there,
 *
 * plus one row per global flag event (100, 101) under REL_ANY (100). The
 * negative events are "inverse" only at the preference-UI level (a ticked box
 * means "don't send me mail" and DELETES the row); in the table they are
 * stored like any other cell. `wants_mail` returns 1 for REL_GLOBAL_WATCHER
 * without consulting the table, so the relationship-5 rows are inert and are
 * not part of the materialized matrix.
 */

/** Bugzilla 5.2 email_setting relationship codes (Bugzilla/Constants.pm). */
export const EMAIL_RELATIONSHIP = {
  ASSIGNEE: 0,
  QA: 1,
  REPORTER: 2,
  CC: 3,
  GLOBAL_WATCHER: 5,
  ANY: 100,
} as const;

/** Bugzilla 5.2 email_setting event codes (Bugzilla/Constants.pm). */
export const EMAIL_EVENT = {
  OTHER: 0,
  ADDED_REMOVED: 1,
  COMMENT: 2,
  ATTACHMENT: 3,
  ATTACHMENT_DATA: 4,
  PROJ_MANAGEMENT: 5,
  OPENED_CLOSED: 6,
  KEYWORD: 7,
  CC: 8,
  DEPEND_BLOCK: 9,
  BUG_CREATED: 10,
  COMPONENT: 11,
  UNCONFIRMED: 50,
  CHANGED_BY_ME: 51,
  FLAG_REQUESTED: 100,
  REQUESTED_FLAG: 101,
} as const;

/** Role relationships that carry matrix rows (BugMail::relationships() minus the inert global watcher). */
export const MATRIX_RELATIONSHIPS = [0, 1, 2, 3] as const;

/** Role-matrix events: the positive events 0..11 plus the negative 50/51. */
export const MATRIX_EVENTS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 50, 51] as const;

/** Global events enabled under REL_ANY for every new user. */
export const GLOBAL_EVENTS = [100, 101] as const;

/**
 * Whether the canonical 5.2 default has a (relationship, event) cell enabled:
 * what `Bugzilla::User::create` inserts (minus the inert relationship-5 rows).
 */
export function isDefaultEnabled(relationship: number, event: number): boolean {
  if (relationship === EMAIL_RELATIONSHIP.GLOBAL_WATCHER) return true; // bypasses the matrix
  if (event === EMAIL_EVENT.CHANGED_BY_ME) return false;
  if (event === EMAIL_EVENT.FLAG_REQUESTED || event === EMAIL_EVENT.REQUESTED_FLAG)
    return relationship === EMAIL_RELATIONSHIP.ANY;
  if (event === EMAIL_EVENT.CC) return relationship === EMAIL_RELATIONSHIP.REPORTER;
  if (relationship === EMAIL_RELATIONSHIP.ANY) return false;
  return (event >= 0 && event <= 11) || event === EMAIL_EVENT.UNCONFIRMED;
}

/**
 * Every cell (relationship, event) that is enabled by the canonical 5.2
 * default — the rows a new user's email_setting contains, minus the inert
 * global-watcher rows. The importer materializes the cells of this set that a
 * source user LACKS as `enabled: false` (their opt-out of an otherwise-on
 * default); cells present in the source are mirrored as `enabled: true`.
 */
export function defaultEnabledCells(): { relationship: number; event: number }[] {
  const cells: { relationship: number; event: number }[] = [];
  for (const relationship of MATRIX_RELATIONSHIPS) {
    for (const event of MATRIX_EVENTS) {
      if (isDefaultEnabled(relationship, event)) cells.push({ relationship, event });
    }
  }
  for (const event of GLOBAL_EVENTS) {
    cells.push({ relationship: EMAIL_RELATIONSHIP.ANY, event });
  }
  return cells;
}
