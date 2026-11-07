-- Minimal Wave 1 skeleton; extended in Wave 2 (see docs/plans/012-m2-brief.md section 3).
INSERT INTO profiles (userid, login_name, realname, disabledtext) VALUES
  (1, 'alice@example.com', 'Alice', ''),
  (2, 'Bob@Example.com', 'Bob', ''),
  (3, 'carol@example.com', 'Carol', 'left the company'),
  (4, 'dave@example.com', 'Dave', ''),
  (5, 'erin@example.com', 'Erin', '');
INSERT INTO `groups` (id, name, description, isbuggroup, userregexp) VALUES
  (1, 'admin', 'Administrators', 0, ''),
  (2, 'editbugs', 'Can edit bugs', 0, ''),
  (3, 'insidergroup', 'Insiders', 1, '');
INSERT INTO user_group_map (user_id, group_id, isbless, grant_type) VALUES (1, 1, 0, 0), (2, 3, 0, 0);
INSERT INTO classifications (id, name) VALUES (1, 'Unclassified');
INSERT INTO products (id, name, classification_id, isactive) VALUES (1, 'Widgets', 1, 1);
INSERT INTO components (id, name, product_id, initialowner, initialqacontact) VALUES (1, 'Core', 1, 1, NULL);
INSERT INTO versions (id, value, product_id) VALUES (1, '1.0', 1);
INSERT INTO milestones (id, value, product_id) VALUES (1, '---', 1);
INSERT INTO bugs (bug_id, assigned_to, bug_status, resolution, short_desc, product_id, component_id, version,
  reporter, status_whiteboard, creation_ts, delta_ts) VALUES
  (1, 1, 'NEW', '', 'first bug', 1, 1, '1.0', 2, '', '2020-01-01 10:00:00', '2020-01-01 10:00:00');
INSERT INTO longdescs (comment_id, bug_id, who, bug_when, thetext, isprivate) VALUES
  (1, 1, 2, '2020-01-01 10:00:00', 'description', 0);
