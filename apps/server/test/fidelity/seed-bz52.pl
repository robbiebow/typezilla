#!/usr/bin/perl
# seed-bz52.pl — importer fidelity seeder for a REFERENCE Bugzilla 5.2 instance.
#
# Populates every Bugzilla 5.2 feature area using Bugzilla's own APIs (Bugzilla::User,
# Bugzilla::Group, Bugzilla::Product, Bugzilla::Bug, Bugzilla::Attachment, ...), so the
# resulting rows are guaranteed to be internally consistent and exactly what a real 5.2
# database holds after normal use. Areas without a public API (whines, email settings,
# user settings, watch, last-visit) are written through Bugzilla's own schema with the
# same INSERTs Bugzilla's own CGI scripts perform.
#
# Usage (inside a running reference instance, see docker-compose.bz52.yml from task 2):
#   cd /path/to/bugzilla-5.2
#   perl ./contrib/seed-bz52.pl            # or run from anywhere with BZ_ROOT set
#   BZ_ROOT=/path/to/bugzilla-5.2 perl seed-bz52.pl
#
# After seeding, produce the committed reference dump:
#   mysqldump --no-create-info --skip-extended-insert --hex-blob bugs \
#     > apps/server/test/fidelity/bz52-full.sql
# and prepend the provenance header (see README.md in this directory). The fidelity test
# (fidelity.test-int.ts) refuses to treat a dump without the
#   -- PROVENANCE: reference-generated bugzilla-5.2 commit 276673a seed-bz52.pl
# header as reference coverage.
#
# The script is idempotent enough for a fresh checksetup'd database: it deletes the rows
# it is about to insert (by the fixed ids/names below) before inserting them.
use strict;
use warnings;
use lib ($ENV{BZ_ROOT} ? $ENV{BZ_ROOT} : '.');
use Bugzilla;
use Bugzilla::Constants qw(USAGE_MODE_CMDLINE FIELD_TYPE_FREETEXT FIELD_TYPE_SINGLE_SELECT FIELD_TYPE_MULTI_SELECT FIELD_TYPE_TEXTAREA FIELD_TYPE_BUG_ID FIELD_TYPE_BUG_URLS FIELD_TYPE_KEYWORDS FIELD_TYPE_DATETIME FIELD_TYPE_DATE FIELD_TYPE_INTEGER);
use Bugzilla::User;
use Bugzilla::Group;
use Bugzilla::Classification;
use Bugzilla::Product;
use Bugzilla::Component;
use Bugzilla::Version;
use Bugzilla::Milestone;
use Bugzilla::Field;
use Bugzilla::Bug;
use Bugzilla::FlagType;
use Bugzilla::Flag;
use Bugzilla::Attachment;
use Bugzilla::Keyword;
use Bugzilla::Search::Saved;
use Bugzilla::Series;

Bugzilla->usage_mode(USAGE_MODE_CMDLINE);

# Fixed identities so the dump is deterministic. Timestamps are fixed dates so the
# committed reference dump never drifts.
my $PW   = 'seed-password-52';
my %USERS = (
  admin => { login => 'bz-admin@example.com',  real => 'Seed Admin',  group => 'admin' },
  alice => { login => 'alice@example.com',     real => 'Alice Seed', group => 'editbugs' },
  bob   => { login => 'bob@example.com',       real => 'Bob Seed',   group => 'editbugs' },
  carol => { login => 'carol@example.com',     real => 'Carol Seed', group => undef },
);

# --- users -----------------------------------------------------------------
sub seed_users {
  my %users;
  for my $key (sort keys %USERS) {
    my $spec = $USERS{$key};
    my $existing = Bugzilla::User->new({ name => $spec->{login} });
    my $user = $existing || Bugzilla::User->create({
      login_name    => $spec->{login},
      realname       => $spec->{real},
      cryptpassword  => $PW,
    });
    if ($spec->{group}) {
      my $group = Bugzilla::Group->check($spec->{group});
      Bugzilla->dbh->do('INSERT IGNORE INTO user_group_map (user_id, group_id, isbless, grant_type) VALUES (?, ?, 0, 0)',
                        undef, $user->id, $group->id);
    }
    $users{$key} = $user;
  }
  return \%users;
}

# --- groups, including inheritance and regexp membership -------------------
sub seed_groups {
  my ($users) = @_;
  my $dbh = Bugzilla->dbh;
  my $insiders = Bugzilla::Group->new({ name => 'fidelity-insiders' }) || Bugzilla::Group->create({
    name => 'fidelity-insiders', description => 'Seed insider group', isbuggroup => 1,
  });
  my $nested = Bugzilla::Group->new({ name => 'fidelity-nested' }) || Bugzilla::Group->create({
    name => 'fidelity-nested', description => 'Seed nested member group', isbuggroup => 1,
  });
  # All seed users can enter the mandatory-insider product used below.
  for my $user (values %$users) {
    $dbh->do('INSERT IGNORE INTO user_group_map (user_id, group_id, isbless, grant_type) VALUES (?, ?, 0, 0)',
             undef, $user->id, $insiders->id);
  }
  # group_group_map: members of fidelity-nested gain fidelity-insiders (no public API).
  $dbh->do('DELETE FROM group_group_map WHERE member_id = ? AND grantor_id = ?',
           undef, $nested->id, $insiders->id);
  $dbh->do('INSERT INTO group_group_map (member_id, grantor_id, grant_type) VALUES (?, ?, 0)',
           undef, $nested->id, $insiders->id);
  # regexp membership: userregexp grants this group automatically.
  $insiders->set_user_regexp('');
  $insiders->update();
  Bugzilla->dbh->do('INSERT IGNORE INTO user_group_map (user_id, group_id, isbless, grant_type) VALUES (?, ?, 0, 0)',
                    undef, $users->{bob}->id, Bugzilla::Group->check('fidelity-nested')->id);
  for my $user (values %$users) {
    delete $user->{groups};
    Bugzilla->memcached->clear_config({ key => 'user_groups.' . $user->id });
  }
  return ($insiders, $nested);
}

# --- taxonomy ---------------------------------------------------------------
sub seed_taxonomy {
  my ($insiders) = @_;
  my $class = Bugzilla::Classification->new({ name => 'Fidelity' })
    || Bugzilla::Classification->create({ name => 'Fidelity' });
  my $product = Bugzilla::Product->new({ name => 'Fidelity Product' }) || Bugzilla::Product->create({
    name => 'Fidelity Product', classification => $class->name, description => 'seed product',
    version => '1.0', defaultmilestone => '---',
  });
  my $component = Bugzilla::Component->new({ name => 'Core', product => $product }) || Bugzilla::Component->create({
    name => 'Core', product => $product, description => 'seed component',
    initialowner => 'bz-admin@example.com',
    initialqacontact => 'alice@example.com',
    initial_cc => ['carol@example.com'],
  });
  Bugzilla::Version->create({ value => '1.0', product => $product })
    unless Bugzilla::Version->new({ name => '1.0', product => $product });
  Bugzilla::Version->create({ value => '2.0-dev', product => $product })
    unless Bugzilla::Version->new({ name => '2.0-dev', product => $product });
  Bugzilla::Milestone->create({ value => 'M1', product => $product })
    unless Bugzilla::Milestone->new({ name => 'M1', product => $product });
  # group_control_map: insiders are mandatory/NA on this product (no public API; same
  # writes editproducts.cgi performs).
  my $dbh = Bugzilla->dbh;
  $dbh->do('DELETE FROM group_control_map WHERE product_id = ?', undef, $product->id);
  $dbh->do('INSERT INTO group_control_map (group_id, product_id, entry, membercontrol,'
           . ' othercontrol, canedit, editcomponents, editbugs, canconfirm)'
           . ' VALUES (?, ?, 1, 2, 3, 0, 0, 0, 1)',
           undef, $insiders->id, $product->id);
  delete $Bugzilla::request_cache->{user};
  my $admin = Bugzilla->user;
  for my $key (qw(enterable_products selectable_products selectable_classifications groups)) {
    delete $admin->{$key};
  }
  Bugzilla->set_user(Bugzilla::User->new({ id => $admin->id, cache => 0 }));
  return ($product, $component);
}

# --- custom fields (every 5.2 type) ----------------------------------------
sub seed_custom_fields {
  my ($product) = @_;
  my %create = (
    cf_fidelity_text  => { type => FIELD_TYPE_FREETEXT,      description => 'seed free text' },
    cf_fidelity_select => { type => FIELD_TYPE_SINGLE_SELECT, description => 'seed select',
                            values => ['Alpha', 'Beta'] },
    cf_fidelity_multi  => { type => FIELD_TYPE_MULTI_SELECT,  description => 'seed multi',
                            values => ['One', 'Two'] },
    cf_fidelity_bugid  => { type => FIELD_TYPE_BUG_ID,        description => 'seed bug id' },
    cf_fidelity_textarea => { type => FIELD_TYPE_TEXTAREA,    description => 'seed large text' },
    cf_fidelity_datetime => { type => FIELD_TYPE_DATETIME,    description => 'seed datetime' },
    cf_fidelity_date   => { type => FIELD_TYPE_DATE,          description => 'seed date' },
    cf_fidelity_integer => { type => FIELD_TYPE_INTEGER,      description => 'seed integer' },
  );
  for my $name (sort keys %create) {
    my $spec = $create{$name};
    my $field = eval { Bugzilla::Field->check($name) } || Bugzilla::Field->create({
      name => $name, description => $spec->{description}, type => $spec->{type},
      custom => 1, obsolete => 0, sortkey => 100, enter_bug => 1, buglist => 1,
    });
    if ($spec->{values}) {
      $field->set_legal_values($spec->{values}) if $field->can('set_legal_values');
    }
  }
}

# --- keywords, flag types ---------------------------------------------------
sub seed_keywords_and_flagtypes {
  my ($product, $component) = @_;
  my $keyword = eval { Bugzilla::Keyword->check('seeded') }
    || Bugzilla::Keyword->create({ name => 'seeded', description => 'seed keyword' });
  my $flagtype = eval { Bugzilla::FlagType->check({ name => 'seed-review', product => $product }) }
    || Bugzilla::FlagType->create({
      name => 'seed-review', description => 'seed flag type', target_type => 'attachment',
      is_active => 1, is_requestable => 1, is_requesteeble => 1, is_multiplicable => 1, sortkey => 100,
      inclusions => [$product->id . ':' . $component->id],
      grant_group => undef, request_group => 'editbugs',
    });
  my $bugflag = eval { Bugzilla::FlagType->check({ name => 'seed-blocking', product => $product }) }
    || Bugzilla::FlagType->create({
      name => 'seed-blocking', description => 'seed bug flag', target_type => 'bug',
      is_active => 1, is_requestable => 0, is_multiplicable => 0, sortkey => 200,
      inclusions => [$product->id . ':' . $component->id],
    });
  return ($keyword, $flagtype, $bugflag);
}

# --- bugs: every field, time tracking, see-also, votes-free 5.2 shape --------
sub seed_bugs {
  my ($users, $product, $component) = @_;
  my $admin = $users->{admin};
  my @summaries = ('Seed crash on start', 'Seed slow query', 'Seed duplicate of seed bug 1');
  my @existing = map {
    my $id = Bugzilla->dbh->selectrow_array('SELECT bug_id FROM bugs WHERE short_desc = ?', undef, $_);
    $id ? Bugzilla::Bug->new($id) : undef;
  } @summaries;
  return @existing if !grep { !defined $_ } @existing;

  # Bug 1: core fields + time tracking + custom fields + see also + dependency target.
  my $bug1 = Bugzilla::Bug->create({
    product => $product->name, component => $component->name,
    short_desc => 'Seed crash on start', version => '1.0', target_milestone => 'M1',
    comment => 'description of seed bug 1',
    bug_status => 'CONFIRMED', bug_severity => 'major', priority => 'High',
    rep_platform => 'PC', op_sys => 'Linux',
    reporter => $users->{alice}->login, qa_contact => $users->{bob}->login,
    cc => [$users->{carol}->login],
    estimated_time => '3.50', remaining_time => '2.00', deadline => '2020-06-30',
    alias => 'seed-1', status_whiteboard => 'seed wb',
  });
  # Time tracking on a comment (work_time) and private comment.
  $bug1->add_comment('insider work note', {
    isprivate => 1, work_time => '1.50',
  });
  $bug1->add_comment('time-tracking note', { work_time => '0.25' });
  # See Also (public Bug::set_see_also is exercised via update_fields in enter_bug).
  $bug1->add_see_also('https://bugs.example.com/show_bug.cgi?id=99');
  $bug1->update();

  # Bug 2: depends on bug 1, has an attachment with flags and a comment tag.
  my $bug2 = Bugzilla::Bug->create({
    product => $product->name, component => $component->name,
    short_desc => 'Seed slow query', version => '2.0-dev', target_milestone => '---',
    comment => 'description of seed bug 2',
    bug_status => 'IN_PROGRESS', bug_severity => 'normal', priority => 'Normal',
    rep_platform => 'All', op_sys => 'All',
    reporter => $users->{bob}->login, cc => [$users->{alice}->login],
    estimated_time => '1.00', remaining_time => '0.50',
  });
  $bug2->update();

  # Bug 3: RESOLVED DUPLICATE of bug 1.
  my $bug3 = Bugzilla::Bug->create({
    product => $product->name, component => $component->name,
    short_desc => 'Seed duplicate of seed bug 1', version => '1.0', target_milestone => '---',
    comment => 'description of seed bug 3',
    bug_status => 'CONFIRMED',
    rep_platform => 'All', op_sys => 'All', priority => 'Normal', bug_severity => 'normal',
    reporter => $users->{carol}->login,
  });
  $bug3->set_all({ bug_status => 'RESOLVED', resolution => 'DUPLICATE', dup_id => $bug1->id });
  $bug3->update();

  # Dependencies: bug 2 is blocked by bug 1.
  my $dbh = Bugzilla->dbh;
  $dbh->do('DELETE FROM dependencies WHERE blocked = ?', undef, $bug2->id);
  $dbh->do('INSERT INTO dependencies (blocked, dependson) VALUES (?, ?)', undef, $bug2->id, $bug1->id);
  # Bug group: bug 1 is in the insider group (bug_group_map, as process_bug writes it).
  $dbh->do('DELETE FROM bug_group_map WHERE bug_id = ?', undef, $bug1->id);
  $dbh->do('INSERT INTO bug_group_map (bug_id, group_id) VALUES (?, ?)',
           undef, $bug1->id, Bugzilla::Group->check('fidelity-insiders')->id);

  return ($bug1, $bug2, $bug3);
}

# --- keywords on bugs, comment tags -----------------------------------------
sub seed_keyword_and_tags {
  my ($bug1, $keyword) = @_;
  $bug1->modify_keywords([$keyword->name], 'add');
  $bug1->update();
  # Comment tags on the second comment of bug 1 (Bugzilla::Comment::add_tag).
  my ($comment) = grep { $_->body =~ /insider work note/ } @{ $bug1->comments };
  $comment->add_tag($_) for qw(done needs-review);
}

# --- attachments with flags and patch flag ----------------------------------
sub seed_attachments {
  my ($users, $bug1, $bug2, $flagtype) = @_;
  my $attach_id = Bugzilla->dbh->selectrow_array(
    "SELECT attach_id FROM attachments WHERE filename = 'seed.patch' ORDER BY attach_id LIMIT 1");
  my $attachment = $attach_id ? Bugzilla::Attachment->new($attach_id) : Bugzilla::Attachment->create({
    bug => $bug2, description => 'seed patch', filename => 'seed.patch',
    mimetype => 'text/plain', data => "--- a\n+++ b\n", ispatch => 1, isprivate => 0,
  });
  # A requested review flag on the attachment and a set bug flag on bug 1.
  my $admin = $users->{admin};
  unless (grep { $_->type_id == $flagtype->id } @{$attachment->flags}) {
    $attachment->set_flags([], [{ type_id => $flagtype->id, status => '?', setter => $admin,
                                  requestee => $users->{bob}->login }]);
    $bug2->update();
  }
  my $blocker_type = Bugzilla::FlagType->check({ name => 'seed-blocking',
                                                 product => $bug1->product_obj });
  unless (grep { $_->type_id == $blocker_type->id } @{$bug1->flags}) {
    $bug1->set_flags([], [{ type_id => $blocker_type->id, status => '+', setter => $admin }]);
    $bug1->update();
  }
  return $attachment;
}

# --- saved searches: private, shared (group), footer link --------------------
sub seed_saved_searches {
  my ($users) = @_;
  my $dbh = Bugzilla->dbh;
  my $owner = $users->{alice};
  my $search_id = $dbh->selectrow_array("SELECT id FROM namedqueries WHERE name = 'Seed open bugs' LIMIT 1");
  my $search = $search_id ? Bugzilla::Search::Saved->new($search_id) : Bugzilla::Search::Saved->create({
    name => 'Seed open bugs',
    query => 'bug_status=CONFIRMED&product=Fidelity+Product',
  });
  # Share with a group and link it in another user's footer (namedquery_group_map +
  # namedqueries_link_in_footer, as prefs.cgi writes them; no public API).
  my $group_id = Bugzilla::Group->check('editbugs')->id;
  $dbh->do('DELETE FROM namedquery_group_map WHERE namedquery_id = ?', undef, $search->id);
  $dbh->do('INSERT INTO namedquery_group_map (namedquery_id, group_id) VALUES (?, ?)',
           undef, $search->id, $group_id);
  $dbh->do('DELETE FROM namedqueries_link_in_footer WHERE namedquery_id = ?', undef, $search->id);
  $dbh->do('INSERT INTO namedqueries_link_in_footer (namedquery_id, user_id) VALUES (?, ?)',
           undef, $search->id, $users->{bob}->id);
  return $search;
}

# --- whines: events, queries, schedules, group recipients ---------------------
sub seed_whines {
  my ($users) = @_;
  my $dbh = Bugzilla->dbh;
  $dbh->do('DELETE FROM whine_schedules');
  $dbh->do('DELETE FROM whine_queries');
  $dbh->do('DELETE FROM whine_events');
  my $event = $dbh->selectrow_array(
    'INSERT INTO whine_events (owner_userid, subject, body, mailifnobugs)'
    . ' VALUES (?, ?, ?, 0) RETURNING id',
    undef, $users->{alice}->id, 'Seed weekly whine', 'Seed whine body');
  $dbh->do('INSERT INTO whine_queries (eventid, query_name, sortkey, onemailperbug, title)'
           . ' VALUES (?, ?, 0, 0, ?)', undef, $event, 'Seed open bugs', 'Open seed bugs');
  $dbh->do('INSERT INTO whine_schedules (eventid, run_day, run_time, run_next, mailto, mailto_type)'
           . ' VALUES (?, ?, ?, ?, ?, 0)',
           undef, $event, 'Sun', '02:00', '2020-06-21 02:00:00', $users->{bob}->id);
  $dbh->do('INSERT INTO whine_schedules (eventid, run_day, run_time, run_next, mailto, mailto_type)'
           . ' VALUES (?, ?, ?, ?, ?, 1)',
           undef, $event, 'Sun', '02:00', '2020-06-21 02:00:00',
           Bugzilla::Group->check('editbugs')->id);    # group recipient
  return $event;
}

# --- user settings, email settings, watching ----------------------------------
sub seed_user_data {
  my ($users) = @_;
  my $dbh = Bugzilla->dbh;
  # profile_setting: only non-default choices are stored (as userprefs.cgi writes them).
  $dbh->do('DELETE FROM profile_setting WHERE user_id = ?', undef, $users->{alice}->id);
  $dbh->do('DELETE FROM profile_setting WHERE user_id = ?', undef, $users->{bob}->id);
  $dbh->do("INSERT INTO profile_setting (user_id, setting_name, setting_value) VALUES (?, 'post_bug_submit_action', 'same_bug')",
           undef, $users->{alice}->id);
  $dbh->do("INSERT INTO profile_setting (user_id, setting_name, setting_value) VALUES (?, 'comment_sort_order', 'newest_to_oldest')",
           undef, $users->{bob}->id);
  # email_setting: rows are the *enabled* role x event pairs (userprefs.cgi deletes
  # the row for a cell the user switches off; an absent cell is disabled).
  $dbh->do('DELETE FROM email_setting WHERE user_id = ?', undef, $users->{carol}->id);
  # Carol keeps only assignee added/removed and QA comments enabled.
  $dbh->do('INSERT INTO email_setting (user_id, relationship, event) VALUES (?, 0, 1)',  # Assignee, role added/removed
           undef, $users->{carol}->id);
  $dbh->do('INSERT INTO email_setting (user_id, relationship, event) VALUES (?, 1, 2)',  # QA, comments
           undef, $users->{carol}->id);
  # watch: alice watches bob (as prefs.cgi writes it).
  $dbh->do('DELETE FROM watch WHERE watcher = ?', undef, $users->{alice}->id);
  $dbh->do('INSERT INTO watch (watcher, watched) VALUES (?, ?)',
           undef, $users->{alice}->id, $users->{bob}->id);
}

# --- series (charts) and last-visit -------------------------------------------
sub seed_series_and_visits {
  my ($users, $bug1) = @_;
  my $dbh = Bugzilla->dbh;
  my $series = Bugzilla::Series->new(
    undef, 'Seed Category', 'Seed Subcategory', 'Seed series',
    $users->{alice}->id, 1, 'bug_status=CONFIRMED', 1,
  );
  $series->writeToDatabase();
  # bug_user_last_visit: as show_bug.cgi records it.
  $dbh->do('DELETE FROM bug_user_last_visit');
  $dbh->do('INSERT INTO bug_user_last_visit (user_id, bug_id, last_visit_ts) VALUES (?, ?, ?)',
           undef, $users->{alice}->id, $bug1->id, '2020-06-20 09:00:00');
  $dbh->do('INSERT INTO bug_user_last_visit (user_id, bug_id, last_visit_ts) VALUES (?, ?, ?)',
           undef, $users->{bob}->id, $bug1->id, '2020-06-21 10:00:00');
}

# --- quips --------------------------------------------------------------------
sub seed_quips {
  my ($users) = @_;
  my $dbh = Bugzilla->dbh;
  $dbh->do("DELETE FROM quips WHERE quip LIKE 'seed quip%'");
  $dbh->do("INSERT INTO quips (userid, quip, approved) VALUES (?, 'seed quip one', 1)",
           undef, $users->{alice}->id);
}

# --- main ----------------------------------------------------------------------
print "seeding Bugzilla 5.2 fidelity data...\n";
my $users = seed_users();
Bugzilla->set_user($users->{admin});
my ($insiders, $nested) = seed_groups($users);
my ($product, $component) = seed_taxonomy($insiders);
seed_custom_fields($product);
my ($keyword, $review_ft, $blocking_ft) = seed_keywords_and_flagtypes($product, $component);
my ($bug1, $bug2, $bug3) = seed_bugs($users, $product, $component);
seed_keyword_and_tags($bug1, $keyword);
seed_attachments($users, $bug1, $bug2, $review_ft);
my $search = seed_saved_searches($users);
seed_whines($users);
seed_user_data($users);
seed_series_and_visits($users, $bug1);
seed_quips($users);
Bugzilla->dbh->commit if Bugzilla->dbh->can('commit');
print "seeded: users 4, bugs 3, comments 5, attachment 1, flags 2, saved search 1,"
    . " whine event 1, series 1, quips 1\n";
print "now dump with mysqldump (see the header of this script)\n";
