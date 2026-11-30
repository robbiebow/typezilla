# Bugzilla 5.2 Database Table Inventory

Mechanical reference inventory of every table defined by `Bugzilla::DB::Schema`.

- Source: `/tmp/bugzilla-5.2` (Bugzilla 5.2), commit `276673ab67562bd27676d8c3a3770ec9897637b8` (short `276673a`).
- Abstract schema constant location: `Bugzilla/DB/Schema.pm`, constant `ABSTRACT_SCHEMA` (declared at line 228, `use constant ABSTRACT_SCHEMA => {`; per-table line numbers listed below).
- Owning milestone/task is derived from the table name and the milestone schema tasks in `docs/plans/pv3-019-parallel-plan.md` (M1 §task 14, M2 §task 30, M3 §task 53, M4 §task 72, M5 §task 88, plus importer tasks 19/42/59/81/92 and M7 task 108).
- Status per table: `pending matrix assessment` unless noted. The M1 gate (task 21)
  assessed the security/data-model rows below (attachments, profiles, login_failure,
  tokens, bug_group_map, user_api_keys); every other row remains pending.

| # | Table | Reference path (file : line) | Status | Owning milestone/task |
|---|---|---|---|---|
| 1 | bugs | /tmp/bugzilla-5.2/Bugzilla/DB/Schema.pm : 235 | pending matrix assessment | M3 / task 53 (M3 schema) |
| 2 | bugs_fulltext | /tmp/bugzilla-5.2/Bugzilla/DB/Schema.pm : 299 | pending matrix assessment | M3 / task 53 (M3 schema) |
| 3 | bugs_activity | /tmp/bugzilla-5.2/Bugzilla/DB/Schema.pm : 323 | pending matrix assessment | M3 / task 53 (M3 schema) |
| 4 | bugs_aliases | /tmp/bugzilla-5.2/Bugzilla/DB/Schema.pm : 365 | pending matrix assessment | M3 / task 53 (M3 schema) |
| 5 | cc | /tmp/bugzilla-5.2/Bugzilla/DB/Schema.pm : 379 | pending matrix assessment | M3 / task 53 (M3 schema) |
| 6 | longdescs | /tmp/bugzilla-5.2/Bugzilla/DB/Schema.pm : 398 | pending matrix assessment | M3 / task 53 (comment tags/flags) |
| 7 | longdescs_tags | /tmp/bugzilla-5.2/Bugzilla/DB/Schema.pm : 426 | pending matrix assessment | M3 / task 53 (comment tags) |
| 8 | longdescs_tags_weights | /tmp/bugzilla-5.2/Bugzilla/DB/Schema.pm : 440 | pending matrix assessment | M3 / task 53 (comment tags) |
| 9 | longdescs_tags_activity | /tmp/bugzilla-5.2/Bugzilla/DB/Schema.pm : 450 | pending matrix assessment | M3 / task 53 (comment tags) |
| 10 | dependencies | /tmp/bugzilla-5.2/Bugzilla/DB/Schema.pm : 475 | pending matrix assessment | M3 / task 53 (M3 schema) |
| 11 | attachments | /tmp/bugzilla-5.2/Bugzilla/DB/Schema.pm : 495 | partial (M1) — `Attachment` model carries `description`/`isPrivate`/`isPatch` with insider-group visibility and `allow_attachment_deletion` deletion gate (`attachmentRepository.ts`, `attachmentsPrivate.test-int.ts`, `m1Attachments.test.ts`); full-table parity unassessed. Tasks 12, 14, 18 |
| 12 | attach_data | /tmp/bugzilla-5.2/Bugzilla/DB/Schema.pm : 524 | pending matrix assessment | M1 / task 14 (attachment fields) |
| 13 | duplicates | /tmp/bugzilla-5.2/Bugzilla/DB/Schema.pm : 537 | pending matrix assessment | M3 / task 53 (M3 schema) |
| 14 | bug_see_also | /tmp/bugzilla-5.2/Bugzilla/DB/Schema.pm : 553 | pending matrix assessment | M3 / task 53 (See Also) |
| 15 | audit_log | /tmp/bugzilla-5.2/Bugzilla/DB/Schema.pm : 572 | pending matrix assessment | M3 / task 53 (M3 schema) |
| 16 | keyworddefs | /tmp/bugzilla-5.2/Bugzilla/DB/Schema.pm : 591 | pending matrix assessment | M3 / task 53 (M3 schema) |
| 17 | keywords | /tmp/bugzilla-5.2/Bugzilla/DB/Schema.pm : 600 | pending matrix assessment | M3 / task 53 (M3 schema) |
| 18 | flags | /tmp/bugzilla-5.2/Bugzilla/DB/Schema.pm : 624 | pending matrix assessment | M3 / task 53 (comment flags) |
| 19 | flagtypes | /tmp/bugzilla-5.2/Bugzilla/DB/Schema.pm : 662 | pending matrix assessment | M2 / task 42 (flag inclusions import) |
| 20 | flaginclusions | /tmp/bugzilla-5.2/Bugzilla/DB/Schema.pm : 688 | importer specs written (task 41, RED: `m2TaxonomyGroupsFlags.test.ts` `mapFlagTarget`/`writeFlagTargets`); admin/API pending | M2 / task 42 (flag inclusions) |
| 21 | flagexclusions | /tmp/bugzilla-5.2/Bugzilla/DB/Schema.pm : 710 | importer specs written (task 41, RED: `m2TaxonomyGroupsFlags.test.ts` `mapFlagTarget`/`writeFlagTargets`); admin/API pending | M2 / task 42 (flag inclusions) |
| 22 | fielddefs | /tmp/bugzilla-5.2/Bugzilla/DB/Schema.pm : 735 | enter_bug/mailhead/buglist/is_mandatory/is_numeric and FIELD_TYPE_DATE 9 imported; `visibility_field_id`/`value_field_id` both resolve to `fielddefs(id)` per 5.2 (migration 37, `CustomFieldVisibilityValue` for the visibility values); editvalues pending | M2 / task 34 (editvalues, custom fields) |
| 23 | field_visibility | /tmp/bugzilla-5.2/Bugzilla/DB/Schema.pm : 767 | pending matrix assessment | M2 / task 30 (M2 schema/migration) |
| 24 | versions | /tmp/bugzilla-5.2/Bugzilla/DB/Schema.pm : 784 | pending matrix assessment | M2 / task 35 (admin CRUD: versions) |
| 25 | milestones | /tmp/bugzilla-5.2/Bugzilla/DB/Schema.pm : 800 | pending matrix assessment | M2 / task 35 (admin CRUD: milestones) |
| 26 | bug_status | /tmp/bugzilla-5.2/Bugzilla/DB/Schema.pm : 821 | importer specs written (task 41, RED: `m2ParamsValuesWorkflow.test.ts` `mapValueListRow`, is_open -> isTerminal); editvalues/workflow admin pending | M2 / task 34 (editvalues/workflow) |
| 27 | resolution | /tmp/bugzilla-5.2/Bugzilla/DB/Schema.pm : 834 | importer specs written (task 41, RED: `m2ParamsValuesWorkflow.test.ts` value-list mapping); editvalues admin pending | M2 / task 34 (editvalues) |
| 28 | bug_severity | /tmp/bugzilla-5.2/Bugzilla/DB/Schema.pm : 843 | importer specs written (task 41, RED: `m2ParamsValuesWorkflow.test.ts` value-list mapping); editvalues admin pending | M2 / task 34 (editvalues) |
| 29 | priority | /tmp/bugzilla-5.2/Bugzilla/DB/Schema.pm : 852 | importer specs written (task 41, RED: `m2ParamsValuesWorkflow.test.ts` value-list mapping); editvalues admin pending | M2 / task 34 (editvalues) |
| 30 | rep_platform | /tmp/bugzilla-5.2/Bugzilla/DB/Schema.pm : 861 | importer specs written (task 41, RED: `m2ParamsValuesWorkflow.test.ts` value-list mapping); editvalues admin pending | M2 / task 34 (editvalues) |
| 31 | op_sys | /tmp/bugzilla-5.2/Bugzilla/DB/Schema.pm : 870 | importer specs written (task 41, RED: `m2ParamsValuesWorkflow.test.ts` value-list mapping); editvalues admin pending | M2 / task 34 (editvalues) |
| 32 | status_workflow | /tmp/bugzilla-5.2/Bugzilla/DB/Schema.pm : 879 | importer specs written (task 41, RED: `m2ParamsValuesWorkflow.test.ts` `mapStatusWorkflow`/`writeWorkflowTransitions`); editworkflow admin pending | M2 / task 34 (editworkflow) |
| 33 | profiles | /tmp/bugzilla-5.2/Bugzilla/DB/Schema.pm : 906 | partial (M1) — `User` model carries `realName`/`disabledText` plus lockout and MFA columns; disabled text blocks login, session, API key and bugmail (`accountSecurity.test-int.ts`); remaining profiles columns unassessed. Tasks 10, 14, 17 |
| 34 | profile_search | /tmp/bugzilla-5.2/Bugzilla/DB/Schema.pm : 925 | pending matrix assessment | M1 / task 14 (user fields) |
| 35 | profiles_activity | /tmp/bugzilla-5.2/Bugzilla/DB/Schema.pm : 939 | pending matrix assessment | M1 / task 14 (user fields) |
| 36 | email_setting | /tmp/bugzilla-5.2/Bugzilla/DB/Schema.pm : 968 | done (M5) — enabled source cells and default-off cells materialize with negative-event semantics; runtime/UI preserve opt-outs | M5 / task 88 (M5 schema) |
| 37 | email_bug_ignore | /tmp/bugzilla-5.2/Bugzilla/DB/Schema.pm : 984 | pending matrix assessment | M5 / task 88 (M5 schema) |
| 38 | watch | /tmp/bugzilla-5.2/Bugzilla/DB/Schema.pm : 1003 | done (M7) — rows import into `WatchUser` through the user ImportMap with orphan warnings and idempotent reruns; fidelity 18/18 | M7 / task 110 (importer completeness) |
| 39 | namedqueries | /tmp/bugzilla-5.2/Bugzilla/DB/Schema.pm : 1022 | pending matrix assessment | M4 / task 72 (M4 schema, shared named queries) |
| 40 | namedqueries_link_in_footer | /tmp/bugzilla-5.2/Bugzilla/DB/Schema.pm : 1037 | pending matrix assessment | M4 / task 72 (M4 schema, shared named queries) |
| 41 | tag | /tmp/bugzilla-5.2/Bugzilla/DB/Schema.pm : 1057 | pending matrix assessment | M4 / task 72 (M4 schema) |
| 42 | bug_tag | /tmp/bugzilla-5.2/Bugzilla/DB/Schema.pm : 1071 | pending matrix assessment | M4 / task 72 (M4 schema) |
| 43 | reports | /tmp/bugzilla-5.2/Bugzilla/DB/Schema.pm : 1088 | pending matrix assessment | M4 / task 72 (M4 schema, series/settings) |
| 44 | component_cc | /tmp/bugzilla-5.2/Bugzilla/DB/Schema.pm : 1103 | pending matrix assessment | M5 / task 88 (component_watch/email recipients) |
| 45 | logincookies | /tmp/bugzilla-5.2/Bugzilla/DB/Schema.pm : 1126 | pending matrix assessment | M1 / task 14 (auth/lockout) |
| 46 | login_failure | /tmp/bugzilla-5.2/Bugzilla/DB/Schema.pm : 1140 | partial (M1) — account lockout via `User.loginFailureCount`/`lockedUntil` with threshold, expiry window and admin unlock (`authRepository.ts`, `accountRecovery.test-int.ts` "login lockout"); Bugzilla's per-IP `login_failure` rows not replicated. Tasks 10, 14, 17 |
| 47 | tokens | /tmp/bugzilla-5.2/Bugzilla/DB/Schema.pm : 1164 | partial (M1) — single-use hashed `ActivationToken`/`EmailChangeToken`/`PasswordResetToken` with TTLs drive `/auth/activate`, `/auth/email/{change,confirm}`, `/auth/{forgot,reset}-password` (`accountSecurity.test-int.ts`, `accountRecovery.test-int.ts`); other Bugzilla token types unassessed. Tasks 10, 14, 17 |
| 48 | groups | /tmp/bugzilla-5.2/Bugzilla/DB/Schema.pm : 1181 | pending matrix assessment | M1 / task 14 (BugGroup, group control) |
| 49 | group_control_map | /tmp/bugzilla-5.2/Bugzilla/DB/Schema.pm : 1194 | pending matrix assessment | M1 / task 14 (group-control columns) |
| 50 | user_group_map | /tmp/bugzilla-5.2/Bugzilla/DB/Schema.pm : 1228 | pending matrix assessment | M1 / task 14 (BugGroup) |
| 51 | group_group_map | /tmp/bugzilla-5.2/Bugzilla/DB/Schema.pm : 1256 | importer specs written for GroupInheritance persistence (task 41, RED: `m2TaxonomyGroupsFlags.test.ts` `mapGroupInheritance`/`writeGroupInheritance`; flatten for effective memberships already done) | M2 / task 42 (group inheritance import) |
| 52 | bug_group_map | /tmp/bugzilla-5.2/Bugzilla/DB/Schema.pm : 1278 | done (M1) — `BugGroup` model (`bug_id`/`group_id`) with importer (`import/transform/groups.ts` `mapBugGroupMap`, `writers/bugs.ts`), `canSeeBug` visibility enforcement, and REST set/clear recording `BugActivity` history rows (`bugGroupAdmin.test-int.ts`, `bugGroupsRead.test-int.ts`, `m1GroupsUsers.test.ts`). Tasks 9, 13, 14, 15, 16, 19 |
| 53 | namedquery_group_map | /tmp/bugzilla-5.2/Bugzilla/DB/Schema.pm : 1299 | done (M4) — imports only `SavedSearchShare`, never global `isShared`; member/nonmember route coverage | M4 / task 72 (shared named queries) |
| 54 | category_group_map | /tmp/bugzilla-5.2/Bugzilla/DB/Schema.pm : 1319 | done (M4) — imported and enforced as public-plus-all-groups, while owner/admin retain access (`charts.test-int.ts`) | M4 / tasks 72, 78 |
| 55 | classifications | /tmp/bugzilla-5.2/Bugzilla/DB/Schema.pm : 1343 | importer specs written for description/sortkey (task 41, RED: `m2TaxonomyGroupsFlags.test.ts` `mapClassification` + writeTaxonomy); admin CRUD pending | M2 / task 35 (admin CRUD: classifications) |
| 56 | products | /tmp/bugzilla-5.2/Bugzilla/DB/Schema.pm : 1354 | pending matrix assessment | M2 / task 35 (admin CRUD: products) |
| 57 | components | /tmp/bugzilla-5.2/Bugzilla/DB/Schema.pm : 1372 | pending matrix assessment | M2 / task 35 (admin CRUD: components) |
| 58 | series | /tmp/bugzilla-5.2/Bugzilla/DB/Schema.pm : 1403 | done (M4) — series CRUD and importer convert CGI queries to executable quicksearch, including repeated-value ORs | M4 / task 72 (series) |
| 59 | series_data | /tmp/bugzilla-5.2/Bugzilla/DB/Schema.pm : 1434 | done (M4) — immutable samples with idempotent import and conflict warnings | M4 / task 72 (series) |
| 60 | series_categories | /tmp/bugzilla-5.2/Bugzilla/DB/Schema.pm : 1450 | done (M4) — categories imported and visibility-filtered | M4 / task 72 (series) |
| 61 | whine_queries | /tmp/bugzilla-5.2/Bugzilla/DB/Schema.pm : 1462 | done (M5) — owner-first/shared-safe import; all queries run per recipient with names/links | M5 / task 88 (complete whine data) |
| 62 | whine_schedules | /tmp/bugzilla-5.2/Bugzilla/DB/Schema.pm : 1478 | done (M5) — schedules import with cadence warnings and run through durable per-recipient delivery | M5 / task 88 (complete whine data) |
| 63 | whine_events | /tmp/bugzilla-5.2/Bugzilla/DB/Schema.pm : 1498 | done (M5) — events and queries import transactionally and execute without requiring savedSearchId | M5 / task 88 (complete whine data) |
| 64 | quips | /tmp/bugzilla-5.2/Bugzilla/DB/Schema.pm : 1515 | pending matrix assessment | M3 / task 53 (M3 schema) |
| 65 | setting | /tmp/bugzilla-5.2/Bugzilla/DB/Schema.pm : 1540 | done (M4) — source defaults/enabled flags overwrite differing seeds and persist idempotently | M4 / task 72 (settings) |
| 66 | setting_value | /tmp/bugzilla-5.2/Bugzilla/DB/Schema.pm : 1549 | done (M4) — `SettingValue` migration and verbatim legal-value import with sortindex conflict warnings | M4 / task 72 (settings) |
| 67 | profile_setting | /tmp/bugzilla-5.2/Bugzilla/DB/Schema.pm : 1566 | done (M4/M7) — per-user preferences imported verbatim into `UserSettingPreference` (email-resolved id mapping verified by fidelity), editable atomically through `/rest/setting/preferences` | M4 / task 72 (settings) |
| 68 | mail_staging | /tmp/bugzilla-5.2/Bugzilla/DB/Schema.pm : 1589 | pending matrix assessment | M5 / task 88 (M5 schema) |
| 69 | ts_funcmap | /tmp/bugzilla-5.2/Bugzilla/DB/Schema.pm : 1602 | pending matrix assessment | M5 / task 88 (M5 schema, jobqueue) |
| 70 | ts_job | /tmp/bugzilla-5.2/Bugzilla/DB/Schema.pm : 1611 | pending matrix assessment | M5 / task 88 (M5 schema, jobqueue) |
| 71 | ts_note | /tmp/bugzilla-5.2/Bugzilla/DB/Schema.pm : 1640 | pending matrix assessment | M5 / task 88 (M5 schema, jobqueue) |
| 72 | ts_error | /tmp/bugzilla-5.2/Bugzilla/DB/Schema.pm : 1652 | pending matrix assessment | M5 / task 88 (M5 schema, jobqueue) |
| 73 | ts_exitstatus | /tmp/bugzilla-5.2/Bugzilla/DB/Schema.pm : 1666 | pending matrix assessment | M5 / task 88 (M5 schema, jobqueue) |
| 74 | bz_schema | /tmp/bugzilla-5.2/Bugzilla/DB/Schema.pm : 1683 | pending matrix assessment | M7 / task 108 (importer completeness, schema version tracking) |
| 75 | bug_user_last_visit | /tmp/bugzilla-5.2/Bugzilla/DB/Schema.pm : 1690 | done (M4) — timestamps imported through user/bug maps; per-user bounded read/write APIs and per-login retention | M4 / task 71 (importer M4, last_visit) |
| 76 | user_api_keys | /tmp/bugzilla-5.2/Bugzilla/DB/Schema.pm : 1711 | partial (M1) — `ApiKey` model (SHA-256 key hash, name, description, `revoked`/`revokedAt`) with `/auth/api-keys` CRUD and API-key request auth (`mfa.test-int.ts` covers description/revocation); Bugzilla's per-key last-used tracking absent. Tasks 11, 14 |

**Total tables: 76**
