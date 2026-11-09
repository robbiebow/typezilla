-- Hand-written Bugzilla 5 fixture data (docs/plans/012-m2-brief.md section 3). Loaded by loadBugzillaFixture()
-- into a freshly created bz5_source database, so it needs no cleanup. All timestamps are mid-June, mid-day,
-- so the date does not move across a timezone boundary. Binary values use HEX literals so the bytes are exact.
-- NOTE: the profiles row count (5) and ids are asserted by mysqlSourceReader.test-int.ts. Keep them.

-- Users: 2 and 5 differ only by email case; 3 is disabled; 1 admin; 2 insider; 4 editbugs and groupA.
INSERT INTO profiles (userid, login_name, realname, disabledtext) VALUES
  (1, 'alice@example.com', 'Alice', ''),
  (2, 'Bob@Example.com', 'Bob', ''),
  (3, 'carol@example.com', 'Carol', 'left the company'),
  (4, 'dave@example.com', 'Dave Café', ''),
  (5, 'BOB@example.com', 'Bob (again)', '');

-- Groups: 4 (groupA) is a member of 5 (groupB), so groupA members gain groupB transitively.
INSERT INTO `groups` (id, name, description, isbuggroup, userregexp) VALUES
  (1, 'admin', 'Administrators', 0, ''),
  (2, 'editbugs', 'Can edit bugs', 0, ''),
  (3, 'insidergroup', 'Insiders', 1, ''),
  (4, 'groupA', 'Nested member', 1, ''),
  (5, 'groupB', 'Nested grantor', 1, '');
INSERT INTO user_group_map (user_id, group_id, isbless, grant_type) VALUES
  (1, 1, 0, 0),
  (2, 3, 0, 0),
  (4, 2, 0, 0),
  (4, 4, 0, 0),
  (5, 2, 0, 0),
  (3, 3, 1, 0);  -- a bless row: not a membership
INSERT INTO group_group_map (member_id, grantor_id, grant_type) VALUES (4, 5, 0);

INSERT INTO classifications (id, name) VALUES (1, 'Unclassified');
INSERT INTO products (id, name, classification_id, isactive) VALUES (1, 'Widgets', 1, 1), (2, 'Gadgets', 1, 1);
INSERT INTO components (id, name, product_id, initialowner, initialqacontact) VALUES
  (1, 'Core', 1, 1, NULL),
  (2, 'Frame', 2, 2, 4);
INSERT INTO component_cc (user_id, component_id) VALUES (5, 2);
INSERT INTO versions (id, value, product_id) VALUES (1, '1.0', 1), (2, '2.0', 2);
INSERT INTO milestones (id, value, product_id) VALUES (1, '---', 1), (2, 'M1', 2), (3, '---', 2);

-- Gadgets: insidergroup is Mandatory for non-members (stricter than Typezilla). Widgets: permissive.
INSERT INTO group_control_map (group_id, product_id, entry, membercontrol, othercontrol, canedit, editcomponents,
  editbugs, canconfirm) VALUES
  (3, 2, 1, 2, 3, 0, 0, 0, 1),
  (2, 1, 0, 2, 0, 1, 0, 1, 0);

INSERT INTO keyworddefs (id, name) VALUES (1, 'regression'), (2, 'crash');

-- Bug 1 NEW, cf_foo set. Bug 2 ASSIGNED with resolution LATER. Bug 3 RESOLVED FIXED with every optional field.
-- Bug 4 is a duplicate of 3.
INSERT INTO bugs (bug_id, assigned_to, bug_status, resolution, short_desc, op_sys, rep_platform, priority,
  bug_severity, product_id, component_id, version, target_milestone, reporter, qa_contact, status_whiteboard,
  everconfirmed, deadline, alias, creation_ts, delta_ts, cf_foo, cf_text, cf_team, cf_date, cf_bool) VALUES
  (1, 1, 'NEW', '', 'Café crash on start', 'Linux', 'PC', 'P3', 'major', 1, 1, '1.0', '---', 2, NULL, '',
    0, NULL, NULL, '2020-06-15 12:00:00', '2020-06-15 12:30:00', 'bar', 'note for bug one', 'C', NULL, NULL),
  (2, 4, 'ASSIGNED', 'LATER', 'Postponed work', 'All', 'All', 'P4', 'minor', 1, 1, '1.0', '---', 1, NULL, '',
    1, NULL, NULL, '2020-06-16 12:00:00', '2020-06-16 12:00:00', NULL, NULL, '---', NULL, 1),
  (3, 2, 'RESOLVED', 'FIXED', 'Frame cracks', 'Windows', 'Mac', 'P1', 'critical', 2, 2, '2.0', 'M1', 1, 4, 'wb',
    1, '2020-06-30 00:00:00', 'bug-three', '2020-06-17 12:00:00', '2020-06-18 12:00:00', NULL, 'text three', 'A', '2020-06-20', 0),
  (4, 1, 'RESOLVED', 'DUPLICATE', 'Frame cracks too', 'Windows', 'Mac', 'P2', 'normal', 1, 1, '1.0', '---', 4, NULL,
    '', 1, NULL, NULL, '2020-06-19 12:00:00', '2020-06-19 12:00:00', NULL, '---', NULL, NULL, NULL);

-- Comment ids are not contiguous, and the lowest comment_id per bug is its description.
INSERT INTO longdescs (comment_id, bug_id, who, bug_when, thetext, isprivate, type) VALUES
  (1, 1, 2, '2020-06-15 12:00:00', 'description of bug 1', 0, 0),
  (2, 1, 1, '2020-06-15 12:10:00', 'insider only note', 1, 0),
  (3, 2, 1, '2020-06-16 12:00:00', 'description of bug 2', 0, 0),
  (4, 3, 1, '2020-06-17 12:00:00', 'description of bug 3', 0, 0),
  (6, 3, 2, '2020-06-18 12:00:00', 'fixed in M1', 0, 0),
  (5, 4, 4, '2020-06-19 12:00:00', 'description of bug 4', 0, 0);

INSERT INTO attachments (attach_id, bug_id, description, mimetype, filename, submitter_id, creation_ts, isobsolete,
  isprivate) VALUES
  (1, 1, 'log', 'text/plain', 'log.txt', 2, '2020-06-15 12:20:00', 0, 0),
  (2, 3, 'binary dump', 'application/octet-stream', 'dump.bin', 1, '2020-06-17 12:30:00', 1, 0);
INSERT INTO attach_data (id, thedata) VALUES
  (1, X'68656C6C6F'),            -- 'hello'
  (2, X'00FF80410A00C3A9FE');    -- NUL, high bytes, LF, a second NUL, a UTF-8 pair, 0xFE

INSERT INTO flagtypes (id, name, description, target_type, is_active, is_requestable, is_multiplicable) VALUES
  (1, 'review', 'Patch review', 'a', 1, 1, 1),
  (2, 'blocking', 'Release blocker', 'b', 1, 0, 0);
INSERT INTO flags (id, type_id, status, bug_id, attach_id, creation_date, modification_date, setter_id,
  requestee_id) VALUES
  (1, 2, '+', 1, NULL, '2020-06-15 12:40:00', '2020-06-15 12:40:00', 1, NULL),
  (2, 1, '?', 3, 2, '2020-06-17 12:40:00', '2020-06-17 12:40:00', 2, 4);

-- Users 2 and 5 are the same person once folded, so bug 1 gets one CC for them.
INSERT INTO cc (bug_id, who) VALUES (1, 2), (1, 5), (1, 4), (3, 4);
-- Bug 2 depends on bug 1; the second row points at the nonexistent bug 99 (orphan).
INSERT INTO dependencies (blocked, dependson) VALUES (2, 1), (2, 99);
-- Bug 4 duplicates bug 3; bug 2 claims to duplicate the nonexistent bug 98 (orphan).
INSERT INTO duplicates (dupe_of, dupe) VALUES (3, 4), (98, 2);
INSERT INTO keywords (bug_id, keywordid) VALUES (1, 2), (3, 1), (3, 2);

-- fielddefs: activity field names plus the custom-field definitions (custom=1), the real Bugzilla 5
-- shape (id, name, type, description, sortkey, mandatory, obsolete, custom). Types: 1=FREETEXT,
-- 2=SINGLE_SELECT, 3=MULTI_SELECT, 10=DATE. cf_foo has an activity-only row (custom=0), so no
-- definition metadata exists for it and its type is inferred from the values.
INSERT INTO fielddefs (id, name, type, description, sortkey, mandatory, obsolete, custom) VALUES
  (1, 'bug_status', 0, NULL, 0, 0, 0, 0),
  (2, 'assigned_to', 0, NULL, 0, 0, 0, 0),
  (3, 'cc', 0, NULL, 0, 0, 0, 0),
  (4, 'flagtypes.name', 0, NULL, 0, 0, 0, 0),
  (5, 'attachments.isobsolete', 0, NULL, 0, 0, 0, 0),
  (6, 'cf_text', 1, 'Free text note', 1, 0, 0, 1),
  (7, 'cf_team', 2, NULL, 2, 0, 0, 1),
  (8, 'cf_multi', 3, 'Teams involved', 3, 0, 0, 1),
  (9, 'cf_date', 10, NULL, 4, 0, 0, 1),
  (10, 'cf_foo', 0, NULL, 0, 0, 0, 0);
INSERT INTO bugs_activity (id, bug_id, attach_id, who, bug_when, fieldid, added, removed) VALUES
  (1, 1, NULL, 2, '2020-06-15 12:05:00', 1, 'NEW', 'UNCONFIRMED'),
  (2, 3, NULL, 1, '2020-06-17 12:05:00', 2, 'Bob@Example.com', 'alice@example.com'),
  (3, 3, NULL, 1, '2020-06-17 12:06:00', 3, 'Dave@Example.com', ''),
  (4, 1, NULL, 1, '2020-06-15 12:41:00', 4, 'blocking+', ''),
  (5, 3, 2, 1, '2020-06-17 12:35:00', 5, '1', '0'),
  (6, 1, NULL, 1, '2020-06-15 12:42:00', 10, 'bar', ''),
  (7, 1, NULL, 1, '2020-06-15 12:43:00', 7, 'B', 'A');

-- Custom field values: bugs.cf_<x> stores the option TEXT directly (Bugzilla style), '---' means
-- unset (bug 2 cf_team, bug 4 cf_text). cf_bool and cf_foo have no definition metadata (cf_bool has
-- no fielddefs row at all, cf_foo's row is custom=0), so their types are inferred from the samples.
INSERT INTO cf_team (id, value, sortkey) VALUES (1, 'A', 1), (2, 'B', 2);
-- Bug 1's cf_team value 'C' is NOT in cf_team: exercises the CF_OPTION_ADDED merge.
-- Bug 3 stores the option text 'A', matched against the value table by text (never by id).
INSERT INTO cf_multi (id, value, sortkey) VALUES (1, 'X', 1), (2, 'Y', 2);
INSERT INTO bugs_cf_multi (bug_id, value_id) VALUES (1, 1), (1, 2);

-- 1 and 3 convert; 2 uses chart syntax the importer does not convert. 3 is owned by user 5 (Bob, folded).
INSERT INTO namedqueries (id, userid, name, query) VALUES
  (1, 1, 'Open widgets', 'bug_status=NEW&product=TestProduct'),
  (2, 5, 'Complex', 'field0-0-0=bug_status&type0-0-0=equals&value0-0-0=NEW'),
  (3, 5, 'Bobs widgets', 'product=Widgets');
