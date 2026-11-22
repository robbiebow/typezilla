-- Hand-written DDL subset mirroring Bugzilla 5.0/5.2 (MySQL/MariaDB). Only the tables and columns
-- the importer reads (docs/plans/012-m2-brief.md section 2). Extend together with SOURCE_COLUMNS.
CREATE TABLE profiles (
  userid MEDIUMINT NOT NULL AUTO_INCREMENT PRIMARY KEY,
  login_name VARCHAR(255) NOT NULL,
  realname VARCHAR(255) NOT NULL DEFAULT '',
  disabledtext MEDIUMTEXT NOT NULL
) ENGINE=InnoDB;
CREATE TABLE `groups` (
  id MEDIUMINT NOT NULL AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  description MEDIUMTEXT NOT NULL,
  isbuggroup TINYINT NOT NULL DEFAULT 0,
  userregexp TINYTEXT NOT NULL
) ENGINE=InnoDB;
CREATE TABLE user_group_map (
  user_id MEDIUMINT NOT NULL,
  group_id MEDIUMINT NOT NULL,
  isbless TINYINT NOT NULL DEFAULT 0,
  grant_type TINYINT NOT NULL DEFAULT 0,
  PRIMARY KEY (user_id, group_id, grant_type, isbless)
) ENGINE=InnoDB;
CREATE TABLE group_group_map (
  member_id MEDIUMINT NOT NULL,
  grantor_id MEDIUMINT NOT NULL,
  grant_type TINYINT NOT NULL DEFAULT 0,
  PRIMARY KEY (member_id, grantor_id, grant_type)
) ENGINE=InnoDB;
CREATE TABLE group_control_map (
  group_id MEDIUMINT NOT NULL,
  product_id MEDIUMINT NOT NULL,
  entry TINYINT NOT NULL DEFAULT 0,
  membercontrol TINYINT NOT NULL DEFAULT 0,
  othercontrol TINYINT NOT NULL DEFAULT 0,
  canedit TINYINT NOT NULL DEFAULT 0,
  editcomponents TINYINT NOT NULL DEFAULT 0,
  editbugs TINYINT NOT NULL DEFAULT 0,
  canconfirm TINYINT NOT NULL DEFAULT 0,
  PRIMARY KEY (product_id, group_id)
) ENGINE=InnoDB;
CREATE TABLE classifications (
  id SMALLINT NOT NULL AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(64) NOT NULL
) ENGINE=InnoDB;
CREATE TABLE products (
  id SMALLINT NOT NULL AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(64) NOT NULL,
  classification_id SMALLINT NOT NULL DEFAULT 1,
  isactive TINYINT NOT NULL DEFAULT 1
) ENGINE=InnoDB;
CREATE TABLE components (
  id SMALLINT NOT NULL AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(64) NOT NULL,
  product_id SMALLINT NOT NULL,
  initialowner MEDIUMINT NOT NULL,
  initialqacontact MEDIUMINT NULL
) ENGINE=InnoDB;
CREATE TABLE component_cc (
  user_id MEDIUMINT NOT NULL,
  component_id SMALLINT NOT NULL,
  PRIMARY KEY (component_id, user_id)
) ENGINE=InnoDB;
CREATE TABLE versions (
  id MEDIUMINT NOT NULL AUTO_INCREMENT PRIMARY KEY,
  value VARCHAR(64) NOT NULL,
  product_id SMALLINT NOT NULL
) ENGINE=InnoDB;
CREATE TABLE milestones (
  id MEDIUMINT NOT NULL AUTO_INCREMENT PRIMARY KEY,
  value VARCHAR(64) NOT NULL,
  product_id SMALLINT NOT NULL
) ENGINE=InnoDB;
CREATE TABLE bugs (
  bug_id MEDIUMINT NOT NULL AUTO_INCREMENT PRIMARY KEY,
  assigned_to MEDIUMINT NOT NULL,
  bug_status VARCHAR(64) NOT NULL,
  resolution VARCHAR(64) NOT NULL DEFAULT '',
  short_desc MEDIUMTEXT NOT NULL,
  op_sys VARCHAR(64) NOT NULL DEFAULT '',
  rep_platform VARCHAR(64) NOT NULL DEFAULT '',
  priority VARCHAR(64) NOT NULL DEFAULT '',
  bug_severity VARCHAR(64) NOT NULL DEFAULT '',
  product_id SMALLINT NOT NULL,
  component_id SMALLINT NOT NULL,
  version VARCHAR(64) NOT NULL DEFAULT '',
  target_milestone VARCHAR(64) NOT NULL DEFAULT '---',
  reporter MEDIUMINT NOT NULL,
  qa_contact MEDIUMINT NULL,
  status_whiteboard MEDIUMTEXT NOT NULL,
  everconfirmed TINYINT NOT NULL DEFAULT 1,
  deadline DATETIME NULL,
  alias VARCHAR(40) NULL,
  creation_ts DATETIME NULL,
  delta_ts DATETIME NOT NULL,
  estimated_time DECIMAL(7,2) NULL,
  remaining_time DECIMAL(7,2) NULL,
  cf_foo VARCHAR(255) NULL,
  cf_text VARCHAR(255) NULL,
  cf_team VARCHAR(255) NULL,
  cf_date DATE NULL,
  cf_bool TINYINT NULL
) ENGINE=InnoDB;

-- Bugzilla 5 custom-field definitions live in fielddefs (custom=1). This fixture models the real
-- shape; the fork-only `customfields` table is the importer's fallback and is intentionally absent.

-- Value tables: single-select cf_team and multi-select cf_multi (Bugzilla names them after the field).
CREATE TABLE cf_team (
  id INT NOT NULL PRIMARY KEY,
  value VARCHAR(100) NOT NULL,
  sortkey INT NOT NULL DEFAULT 0
) ENGINE=InnoDB;

CREATE TABLE cf_multi (
  id INT NOT NULL PRIMARY KEY,
  value VARCHAR(100) NOT NULL,
  sortkey INT NOT NULL DEFAULT 0
) ENGINE=InnoDB;

-- Multi-select map table (Bugzilla: one row per chosen value).
CREATE TABLE bugs_cf_multi (
  bug_id INT NOT NULL,
  value_id INT NOT NULL,
  PRIMARY KEY (bug_id, value_id)
) ENGINE=InnoDB;
CREATE TABLE longdescs (
  comment_id INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
  bug_id MEDIUMINT NOT NULL,
  who MEDIUMINT NOT NULL,
  bug_when DATETIME NOT NULL,
  thetext MEDIUMTEXT NOT NULL,
  isprivate TINYINT NOT NULL DEFAULT 0,
  type SMALLINT NOT NULL DEFAULT 0,
  work_time DECIMAL(7,2) NULL
) ENGINE=InnoDB;
CREATE TABLE attachments (
  attach_id MEDIUMINT NOT NULL AUTO_INCREMENT PRIMARY KEY,
  bug_id MEDIUMINT NOT NULL,
  description TINYTEXT NOT NULL,
  mimetype TINYTEXT NOT NULL,
  filename VARCHAR(255) NOT NULL,
  submitter_id MEDIUMINT NOT NULL,
  creation_ts DATETIME NOT NULL,
  isobsolete TINYINT NOT NULL DEFAULT 0,
  isprivate TINYINT NOT NULL DEFAULT 0
) ENGINE=InnoDB;
CREATE TABLE attach_data (
  id MEDIUMINT NOT NULL PRIMARY KEY,
  thedata LONGBLOB NOT NULL
) ENGINE=InnoDB;
CREATE TABLE flagtypes (
  id SMALLINT NOT NULL AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(50) NOT NULL,
  description MEDIUMTEXT NULL,
  target_type CHAR(1) NOT NULL DEFAULT 'b',
  is_active TINYINT NOT NULL DEFAULT 1,
  is_requestable TINYINT NOT NULL DEFAULT 0,
  is_multiplicable TINYINT NOT NULL DEFAULT 0
) ENGINE=InnoDB;
CREATE TABLE flags (
  id MEDIUMINT NOT NULL AUTO_INCREMENT PRIMARY KEY,
  type_id SMALLINT NOT NULL,
  status CHAR(1) NOT NULL,
  bug_id MEDIUMINT NOT NULL,
  attach_id MEDIUMINT NULL,
  creation_date DATETIME NOT NULL,
  modification_date DATETIME NULL,
  setter_id MEDIUMINT NOT NULL,
  requestee_id MEDIUMINT NULL
) ENGINE=InnoDB;
CREATE TABLE cc (
  bug_id MEDIUMINT NOT NULL,
  who MEDIUMINT NOT NULL,
  PRIMARY KEY (bug_id, who)
) ENGINE=InnoDB;
CREATE TABLE dependencies (
  blocked MEDIUMINT NOT NULL,
  dependson MEDIUMINT NOT NULL,
  PRIMARY KEY (blocked, dependson)
) ENGINE=InnoDB;
CREATE TABLE duplicates (
  dupe_of MEDIUMINT NOT NULL,
  dupe MEDIUMINT NOT NULL PRIMARY KEY
) ENGINE=InnoDB;
CREATE TABLE keyworddefs (
  id SMALLINT NOT NULL AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(64) NOT NULL
) ENGINE=InnoDB;
CREATE TABLE keywords (
  bug_id MEDIUMINT NOT NULL,
  keywordid SMALLINT NOT NULL,
  PRIMARY KEY (bug_id, keywordid)
) ENGINE=InnoDB;
CREATE TABLE bugs_activity (
  id INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
  bug_id MEDIUMINT NOT NULL,
  attach_id MEDIUMINT NULL,
  who MEDIUMINT NOT NULL,
  bug_when DATETIME NOT NULL,
  fieldid MEDIUMINT NOT NULL,
  added TINYTEXT NULL,
  removed TINYTEXT NULL
) ENGINE=InnoDB;
-- fielddefs holds the custom-field definitions (custom=1) alongside the activity field names.
-- Real Bugzilla 5.2 shape (ground truth: test/fidelity/bz52-full.sql): all 16 columns, including
-- is_mandatory/is_numeric and the 5.2-only long_desc/mailhead/enter_bug/buglist/
-- visibility_field_id/value_field_id/reverse_desc. 5.0-era sources that rename is_mandatory
-- to mandatory are handled by the reader's column alternates.
CREATE TABLE fielddefs (
  id MEDIUMINT NOT NULL AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(64) NOT NULL,
  type SMALLINT NOT NULL DEFAULT 0,
  custom TINYINT NOT NULL DEFAULT 0,
  description VARCHAR(255) NULL,
  long_desc VARCHAR(255) NOT NULL DEFAULT '',
  mailhead TINYINT NOT NULL DEFAULT 0,
  sortkey SMALLINT NOT NULL DEFAULT 0,
  obsolete TINYINT NOT NULL DEFAULT 0,
  enter_bug TINYINT NOT NULL DEFAULT 0,
  buglist TINYINT NOT NULL DEFAULT 0,
  visibility_field_id MEDIUMINT NULL,
  value_field_id MEDIUMINT NULL,
  reverse_desc VARCHAR(255) NULL,
  is_mandatory TINYINT NOT NULL DEFAULT 0,
  is_numeric TINYINT NOT NULL DEFAULT 0
) ENGINE=InnoDB;
CREATE TABLE namedqueries (
  id MEDIUMINT NOT NULL AUTO_INCREMENT PRIMARY KEY,
  userid MEDIUMINT NOT NULL,
  name VARCHAR(64) NOT NULL,
  query MEDIUMTEXT NOT NULL
) ENGINE=InnoDB;
CREATE TABLE bug_group_map (
  bug_id MEDIUMINT NOT NULL,
  group_id MEDIUMINT NOT NULL,
  PRIMARY KEY (bug_id, group_id)
) ENGINE=InnoDB;
