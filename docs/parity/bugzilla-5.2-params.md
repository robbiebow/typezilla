# Bugzilla 5.2 Parameter Inventory (Reference Only)

Source: `/tmp/bugzilla-5.2` at commit `276673ab67562bd27676d8c3a3770ec9897637b8` (`276673a`).

Mechanical reference inventory of every parameter definition in
`Bugzilla/Config/*.pm`, grouped by panel (module). No Typezilla inspection or
behavior analysis was performed.

- `Common.pm` contains only checker functions and no parameter definitions; it defines no panel of its own.
- Panels are listed in `sortkey` order, matching Bugzilla's editparams.cgi presentation order.
- **Stable id** format: `<panel>-<n>`, numbered in source order within each panel.
- **Type codes**: `t` short text, `p` password text, `l` long text, `b` boolean, `s` single-select, `m` multi-select, `o` orderable multi-select, `r` read-only text.
- Defaults shown are the literal `default` values from source. For parameters whose default is computed from field values at runtime (noted below), the source expression is given.
- **Owning task:** 8 for all parameters. Feature task noted only where the controlling feature is obvious from the parameter name/source context.

## Panel: Core (`Bugzilla/Config/Core.pm`, sortkey 100) — 4 parameters

| Stable id | Parameter | Default | Type | Reference path | Status | Owning task |
|---|---|---|---|---|---|---|
| core-1 | `urlbase` | `''` | t | Bugzilla/Config/Core.pm → `get_param_list` → entry 1 | done (M2/M8) — registered, validated and behavior-wired; effect contract in `S/test/integration/paramEffects/{coreAuth,services,bugGroup}.test-int.ts` | 8 |
| core-2 | `ssl_redirect` | `0` | b | Bugzilla/Config/Core.pm → `get_param_list` → entry 2 | done (M2/M8) — registered, validated and behavior-wired; effect contract in `S/test/integration/paramEffects/{coreAuth,services,bugGroup}.test-int.ts` | 8 (task 9: SSL/HTTPS) |
| core-3 | `sslbase` | `''` | t | Bugzilla/Config/Core.pm → `get_param_list` → entry 3 | done (M2/M8) — registered, validated and behavior-wired; effect contract in `S/test/integration/paramEffects/{coreAuth,services,bugGroup}.test-int.ts` | 8 (task 9: SSL/HTTPS) |
| core-4 | `cookiepath` | `'/'` | t | Bugzilla/Config/Core.pm → `get_param_list` → entry 4 | done (M2/M8) — registered, validated and behavior-wired; effect contract in `S/test/integration/paramEffects/{coreAuth,services,bugGroup}.test-int.ts` | 8 |

## Panel: General (`Bugzilla/Config/General.pm`, sortkey 150) — 6 parameters

| Stable id | Parameter | Default | Type | Reference path | Status | Owning task |
|---|---|---|---|---|---|---|
| general-1 | `maintainer` | `''` | t | Bugzilla/Config/General.pm → `get_param_list` → entry 1 | done (M2/M8) — registered, validated and behavior-wired; effect contract in `S/test/integration/paramEffects/{coreAuth,services,bugGroup}.test-int.ts` | 8 |
| general-2 | `utf8` | `'utf8mb4'` | s | Bugzilla/Config/General.pm → `get_param_list` → entry 2 | done (M2/M8) — registered, validated and behavior-wired; effect contract in `S/test/integration/paramEffects/{coreAuth,services,bugGroup}.test-int.ts` | 8 |
| general-3 | `utf8_collate` | `'utf8mb4_unicode_520_ci'` | r | Bugzilla/Config/General.pm → `get_param_list` → entry 3 | done (M8) — informative read-only parameter; the deployment fixes the MySQL collation, and the admin/API surface stores and reports it (`params.test-int.ts`) | 8 |
| general-4 | `shutdownhtml` | `''` | l | Bugzilla/Config/General.pm → `get_param_list` → entry 4 | done (M2/M8) — registered, validated and behavior-wired; effect contract in `S/test/integration/paramEffects/{coreAuth,services,bugGroup}.test-int.ts` | 8 |
| general-5 | `announcehtml` | `''` | l | Bugzilla/Config/General.pm → `get_param_list` → entry 5 | done (M2/M8) — registered, validated and behavior-wired; effect contract in `S/test/integration/paramEffects/{coreAuth,services,bugGroup}.test-int.ts` | 8 |
| general-6 | `upgrade_notification` | `'latest_stable_release'` | s | Bugzilla/Config/General.pm → `get_param_list` → entry 6 | done (M2/M8) — registered, validated and behavior-wired; effect contract in `S/test/integration/paramEffects/{coreAuth,services,bugGroup}.test-int.ts` | 8 |

## Panel: Admin (`Bugzilla/Config/Admin.pm`, sortkey 200) — 4 parameters

| Stable id | Parameter | Default | Type | Reference path | Status | Owning task |
|---|---|---|---|---|---|---|
| admin-1 | `allowbugdeletion` | `0` | b | Bugzilla/Config/Admin.pm → `get_param_list` → entry 1 | done (M2/M8) — registered, validated and behavior-wired; effect contract in `S/test/integration/paramEffects/{coreAuth,services,bugGroup}.test-int.ts` | 8 |
| admin-2 | `allowemailchange` | `1` | b | Bugzilla/Config/Admin.pm → `get_param_list` → entry 2 | done (M2/M8) — registered, validated and behavior-wired; effect contract in `S/test/integration/paramEffects/{coreAuth,services,bugGroup}.test-int.ts` | 8 |
| admin-3 | `allowuserdeletion` | `0` | b | Bugzilla/Config/Admin.pm → `get_param_list` → entry 3 | done (M2/M8) — registered, validated and behavior-wired; effect contract in `S/test/integration/paramEffects/{coreAuth,services,bugGroup}.test-int.ts` | 8 |
| admin-4 | `last_visit_keep_days` | `10` | t | Bugzilla/Config/Admin.pm → `get_param_list` → entry 4 | done (M2/M8) — registered, validated and behavior-wired; effect contract in `S/test/integration/paramEffects/{coreAuth,services,bugGroup}.test-int.ts` | 8 |

## Panel: Attachment (`Bugzilla/Config/Attachment.pm`, sortkey 400) — 5 parameters

| Stable id | Parameter | Default | Type | Reference path | Status | Owning task |
|---|---|---|---|---|---|---|
| attachment-1 | `allow_attachment_display` | `0` | b | Bugzilla/Config/Attachment.pm → `get_param_list` → entry 1 | done (M2/M8) — registered, validated and behavior-wired; effect contract in `S/test/integration/paramEffects/{coreAuth,services,bugGroup}.test-int.ts` | 8 |
| attachment-2 | `attachment_base` | `''` | t | Bugzilla/Config/Attachment.pm → `get_param_list` → entry 2 | done (M2/M8) — registered, validated and behavior-wired; effect contract in `S/test/integration/paramEffects/{coreAuth,services,bugGroup}.test-int.ts` | 8 (task: attachments) |
| attachment-3 | `allow_attachment_deletion` | `0` | b | Bugzilla/Config/Attachment.pm → `get_param_list` → entry 3 | done (M2/M8) — registered, validated and behavior-wired; effect contract in `S/test/integration/paramEffects/{coreAuth,services,bugGroup}.test-int.ts` | 8 (task: attachments) |
| attachment-4 | `maxattachmentsize` | `'1000'` | t | Bugzilla/Config/Attachment.pm → `get_param_list` → entry 4 | done (M2/M8) — registered, validated and behavior-wired; effect contract in `S/test/integration/paramEffects/{coreAuth,services,bugGroup}.test-int.ts` | 8 (task: attachments) |
| attachment-5 | `maxlocalattachment` | `'0'` | t | Bugzilla/Config/Attachment.pm → `get_param_list` → entry 5 | done (M2/M8) — registered, validated and behavior-wired; effect contract in `S/test/integration/paramEffects/{coreAuth,services,bugGroup}.test-int.ts` | 8 (task: attachments) |

## Panel: Auth (`Bugzilla/Config/Auth.pm`, sortkey 300) — 14 parameters

| Stable id | Parameter | Default | Type | Reference path | Status | Owning task |
|---|---|---|---|---|---|---|
| auth-1 | `auth_env_id` | `''` | t | Bugzilla/Config/Auth.pm → `get_param_list` → entry 1 | done (M2/M8) — registered, validated and behavior-wired; effect contract in `S/test/integration/paramEffects/{coreAuth,services,bugGroup}.test-int.ts` | 8 |
| auth-2 | `auth_env_email` | `''` | t | Bugzilla/Config/Auth.pm → `get_param_list` → entry 2 | done (M2/M8) — registered, validated and behavior-wired; effect contract in `S/test/integration/paramEffects/{coreAuth,services,bugGroup}.test-int.ts` | 8 |
| auth-3 | `auth_env_realname` | `''` | t | Bugzilla/Config/Auth.pm → `get_param_list` → entry 3 | done (M2/M8) — registered, validated and behavior-wired; effect contract in `S/test/integration/paramEffects/{coreAuth,services,bugGroup}.test-int.ts` | 8 |
| auth-4 | `user_info_class` | `'CGI'` | s | Bugzilla/Config/Auth.pm → `get_param_list` → entry 4 | done (M2/M8) — registered, validated and behavior-wired; effect contract in `S/test/integration/paramEffects/{coreAuth,services,bugGroup}.test-int.ts` | 8 |
| auth-5 | `user_verify_class` | `'DB'` | o | Bugzilla/Config/Auth.pm → `get_param_list` → entry 5 | done (M2/M8) — registered, validated and behavior-wired; effect contract in `S/test/integration/paramEffects/{coreAuth,services,bugGroup}.test-int.ts` | 8 |
| auth-6 | `rememberlogin` | `'on'` | s | Bugzilla/Config/Auth.pm → `get_param_list` → entry 6 | done (M2/M8) — registered, validated and behavior-wired; effect contract in `S/test/integration/paramEffects/{coreAuth,services,bugGroup}.test-int.ts` | 8 |
| auth-7 | `requirelogin` | `'0'` | b | Bugzilla/Config/Auth.pm → `get_param_list` → entry 7 | done (M2/M8) — registered, validated and behavior-wired; effect contract in `S/test/integration/paramEffects/{coreAuth,services,bugGroup}.test-int.ts` | 8 |
| auth-8 | `webservice_email_filter` | `0` | b | Bugzilla/Config/Auth.pm → `get_param_list` → entry 8 | done (M2/M8) — registered, validated and behavior-wired; effect contract in `S/test/integration/paramEffects/{coreAuth,services,bugGroup}.test-int.ts` | 8 |
| auth-9 | `emailregexp` | `q:^[\w\.\+\-=']+@[\w\.\-]+\.[\w\-]+$:` | t | Bugzilla/Config/Auth.pm → `get_param_list` → entry 9 | done (M2/M8) — registered, validated and behavior-wired; effect contract in `S/test/integration/paramEffects/{coreAuth,services,bugGroup}.test-int.ts` | 8 |
| auth-10 | `emailregexpdesc` | `'A legal address must contain exactly one \'@\', and at least one \'.\' after the @.'` | l | Bugzilla/Config/Auth.pm → `get_param_list` → entry 10 | done (M2/M8) — registered, validated and behavior-wired; effect contract in `S/test/integration/paramEffects/{coreAuth,services,bugGroup}.test-int.ts` | 8 |
| auth-11 | `emailsuffix` | `''` | t | Bugzilla/Config/Auth.pm → `get_param_list` → entry 11 | done (M2/M8) — registered, validated and behavior-wired; effect contract in `S/test/integration/paramEffects/{coreAuth,services,bugGroup}.test-int.ts` | 8 |
| auth-12 | `createemailregexp` | `q:.*:` | t | Bugzilla/Config/Auth.pm → `get_param_list` → entry 12 | done (M2/M8) — registered, validated and behavior-wired; effect contract in `S/test/integration/paramEffects/{coreAuth,services,bugGroup}.test-int.ts` | 8 |
| auth-13 | `password_complexity` | `'no_constraints'` | s | Bugzilla/Config/Auth.pm → `get_param_list` → entry 13 | done (M2/M8) — registered, validated and behavior-wired; effect contract in `S/test/integration/paramEffects/{coreAuth,services,bugGroup}.test-int.ts` | 8 |
| auth-14 | `password_check_on_login` | `'1'` | b | Bugzilla/Config/Auth.pm → `get_param_list` → entry 14 | done (M2/M8) — registered, validated and behavior-wired; effect contract in `S/test/integration/paramEffects/{coreAuth,services,bugGroup}.test-int.ts` | 8 |

## Panel: BugChange (`Bugzilla/Config/BugChange.pm`, sortkey 500) — 7 parameters

| Stable id | Parameter | Default | Type | Reference path | Status | Owning task |
|---|---|---|---|---|---|---|
| bugchange-1 | `duplicate_or_move_bug_status` | `$closed_bug_statuses[0]` (computed; hardcoded fallback `'RESOLVED'`, first closed status) | s | Bugzilla/Config/BugChange.pm → `get_param_list` → entry 1 | implemented | 48 |
| bugchange-2 | `letsubmitterchoosepriority` | `1` | b | Bugzilla/Config/BugChange.pm → `get_param_list` → entry 2 | done (M2/M8) — registered, validated and behavior-wired; effect contract in `S/test/integration/paramEffects/{coreAuth,services,bugGroup}.test-int.ts` | 8 |
| bugchange-3 | `letsubmitterchoosemilestone` | `1` | b | Bugzilla/Config/BugChange.pm → `get_param_list` → entry 3 | done (M2/M8) — registered, validated and behavior-wired; effect contract in `S/test/integration/paramEffects/{coreAuth,services,bugGroup}.test-int.ts` | 8 |
| bugchange-4 | `musthavemilestoneonaccept` | `0` | b | Bugzilla/Config/BugChange.pm → `get_param_list` → entry 4 | done (M2/M8) — registered, validated and behavior-wired; effect contract in `S/test/integration/paramEffects/{coreAuth,services,bugGroup}.test-int.ts` | 8 |
| bugchange-5 | `commentonchange_resolution` | `0` | b | Bugzilla/Config/BugChange.pm → `get_param_list` → entry 5 | done (M2/M8) — registered, validated and behavior-wired; effect contract in `S/test/integration/paramEffects/{coreAuth,services,bugGroup}.test-int.ts` | 8 |
| bugchange-6 | `commentonduplicate` | `0` | b | Bugzilla/Config/BugChange.pm → `get_param_list` → entry 6 | implemented | 48 |
| bugchange-7 | `noresolveonopenblockers` | `0` | b | Bugzilla/Config/BugChange.pm → `get_param_list` → entry 7 | implemented | 48 |

## Panel: BugFields (`Bugzilla/Config/BugFields.pm`, sortkey 600) — 10 parameters

| Stable id | Parameter | Default | Type | Reference path | Status | Owning task |
|---|---|---|---|---|---|---|
| bugfields-1 | `useclassification` | `0` | b | Bugzilla/Config/BugFields.pm → `get_param_list` → entry 1 | done (M2/M8) — registered, validated and behavior-wired; effect contract in `S/test/integration/paramEffects/{coreAuth,services,bugGroup}.test-int.ts` | 8 |
| bugfields-2 | `usetargetmilestone` | `0` | b | Bugzilla/Config/BugFields.pm → `get_param_list` → entry 2 | done (M2/M8) — registered, validated and behavior-wired; effect contract in `S/test/integration/paramEffects/{coreAuth,services,bugGroup}.test-int.ts` | 8 |
| bugfields-3 | `useqacontact` | `0` | b | Bugzilla/Config/BugFields.pm → `get_param_list` → entry 3 | done (M2/M8) — registered, validated and behavior-wired; effect contract in `S/test/integration/paramEffects/{coreAuth,services,bugGroup}.test-int.ts` | 8 |
| bugfields-4 | `usestatuswhiteboard` | `0` | b | Bugzilla/Config/BugFields.pm → `get_param_list` → entry 4 | done (M2/M8) — registered, validated and behavior-wired; effect contract in `S/test/integration/paramEffects/{coreAuth,services,bugGroup}.test-int.ts` | 8 |
| bugfields-5 | `use_see_also` | `1` | b | Bugzilla/Config/BugFields.pm → `get_param_list` → entry 5 | done (M2/M8) — registered, validated and behavior-wired; effect contract in `S/test/integration/paramEffects/{coreAuth,services,bugGroup}.test-int.ts` | 8 |
| bugfields-6 | `defaultpriority` | `$legal_priorities[-1]` (computed; last legal priority field value) | s | Bugzilla/Config/BugFields.pm → `get_param_list` → entry 6 | done (M2/M8) — registered, validated and behavior-wired; effect contract in `S/test/integration/paramEffects/{coreAuth,services,bugGroup}.test-int.ts` | 8 |
| bugfields-7 | `defaultseverity` | `$legal_severities[-1]` (computed; last legal severity field value) | s | Bugzilla/Config/BugFields.pm → `get_param_list` → entry 7 | done (M2/M8) — registered, validated and behavior-wired; effect contract in `S/test/integration/paramEffects/{coreAuth,services,bugGroup}.test-int.ts` | 8 |
| bugfields-8 | `defaultplatform` | `''` | s | Bugzilla/Config/BugFields.pm → `get_param_list` → entry 8 | done (M2/M8) — registered, validated and behavior-wired; effect contract in `S/test/integration/paramEffects/{coreAuth,services,bugGroup}.test-int.ts` | 8 |
| bugfields-9 | `defaultopsys` | `''` | s | Bugzilla/Config/BugFields.pm → `get_param_list` → entry 9 | done (M2/M8) — registered, validated and behavior-wired; effect contract in `S/test/integration/paramEffects/{coreAuth,services,bugGroup}.test-int.ts` | 8 |
| bugfields-10 | `collapsed_comment_tags` | `'obsolete, spam'` | t | Bugzilla/Config/BugFields.pm → `get_param_list` → entry 10 | done (M3/M8) — case-insensitive tag collapsing and native disclosure UI (`commentFeatures.test-int.ts`, `markdown.test.ts`, `paramEffects/bugGroup.test-int.ts`) | 8 (feature: 47) |

## Panel: DependencyGraph (`Bugzilla/Config/DependencyGraph.pm`, sortkey 800) — 2 parameters

| Stable id | Parameter | Default | Type | Reference path | Status | Owning task |
|---|---|---|---|---|---|---|
| dependencygraph-1 | `webdotbase` | `''` | t | Bugzilla/Config/DependencyGraph.pm → `get_param_list` → entry 1 | done (M2/M8) — registered, validated and behavior-wired; effect contract in `S/test/integration/paramEffects/{coreAuth,services,bugGroup}.test-int.ts` | 8 (task: dependency graphs) |
| dependencygraph-2 | `font_file` | `''` | t | Bugzilla/Config/DependencyGraph.pm → `get_param_list` → entry 2 | done (M2/M8) — registered, validated and behavior-wired; effect contract in `S/test/integration/paramEffects/{coreAuth,services,bugGroup}.test-int.ts` | 8 (task: dependency graphs) |

## Panel: GroupSecurity (`Bugzilla/Config/GroupSecurity.pm`, sortkey 900) — 10 parameters

| Stable id | Parameter | Default | Type | Reference path | Status | Owning task |
|---|---|---|---|---|---|---|
| groupsecurity-1 | `makeproductgroups` | `0` | b | Bugzilla/Config/GroupSecurity.pm → `get_param_list` → entry 1 | done (M2/M8) — registered, validated and behavior-wired; effect contract in `S/test/integration/paramEffects/{coreAuth,services,bugGroup}.test-int.ts` | 8 |
| groupsecurity-2 | `chartgroup` | `'editbugs'` | s | Bugzilla/Config/GroupSecurity.pm → `get_param_list` → entry 2 | done (M2/M8) — registered, validated and behavior-wired; effect contract in `S/test/integration/paramEffects/{coreAuth,services,bugGroup}.test-int.ts` | 8 |
| groupsecurity-3 | `insidergroup` | `''` | s | Bugzilla/Config/GroupSecurity.pm → `get_param_list` → entry 3 | done (M2/M8) — registered, validated and behavior-wired; effect contract in `S/test/integration/paramEffects/{coreAuth,services,bugGroup}.test-int.ts` | 8 |
| groupsecurity-4 | `timetrackinggroup` | `'editbugs'` | s | Bugzilla/Config/GroupSecurity.pm → `get_param_list` → entry 4 | partial (M3) — task 45: `timetrackinggroup` gates time visibility (strict membership; blank/unknown group hides time from everyone) across create/edit/comment, buglist, CSV, reports; `timeTracking.test-int.ts` | 8 (feature: 45) |
| groupsecurity-5 | `querysharegroup` | `'editbugs'` | s | Bugzilla/Config/GroupSecurity.pm → `get_param_list` → entry 5 | done (M2/M8) — registered, validated and behavior-wired; effect contract in `S/test/integration/paramEffects/{coreAuth,services,bugGroup}.test-int.ts` | 8 |
| groupsecurity-6 | `comment_taggers_group` | `'editbugs'` | s | Bugzilla/Config/GroupSecurity.pm → `get_param_list` → entry 6 | done (M3/M8) — tagging enablement, viewer `canTag`, tagger authorization, cross-bug/private protection and activity (`commentFeatures.test-int.ts`, `paramEffects/bugGroup.test-int.ts`) | 8 (feature: 47) |
| groupsecurity-7 | `debug_group` | `'admin'` | s | Bugzilla/Config/GroupSecurity.pm → `get_param_list` → entry 7 | done (M2/M8) — registered, validated and behavior-wired; effect contract in `S/test/integration/paramEffects/{coreAuth,services,bugGroup}.test-int.ts` | 8 |
| groupsecurity-8 | `usevisibilitygroups` | `0` | b | Bugzilla/Config/GroupSecurity.pm → `get_param_list` → entry 8 | done (M2/M8) — registered, validated and behavior-wired; effect contract in `S/test/integration/paramEffects/{coreAuth,services,bugGroup}.test-int.ts` | 8 |
| groupsecurity-9 | `strict_isolation` | `0` | b | Bugzilla/Config/GroupSecurity.pm → `get_param_list` → entry 9 | done (M2/M8) — registered, validated and behavior-wired; effect contract in `S/test/integration/paramEffects/{coreAuth,services,bugGroup}.test-int.ts` | 8 |
| groupsecurity-10 | `or_groups` | `0` | b | Bugzilla/Config/GroupSecurity.pm → `get_param_list` → entry 10 | done (M2/M8) — registered, validated and behavior-wired; effect contract in `S/test/integration/paramEffects/{coreAuth,services,bugGroup}.test-int.ts` | 8 |

## Panel: LDAP (`Bugzilla/Config/LDAP.pm`, sortkey 1000) — 7 parameters

| Stable id | Parameter | Default | Type | Reference path | Status | Owning task |
|---|---|---|---|---|---|---|
| ldap-1 | `LDAPserver` | `''` | t | Bugzilla/Config/LDAP.pm → `get_param_list` → entry 1 | done (M2/M8) — registered, validated and behavior-wired; effect contract in `S/test/integration/paramEffects/{coreAuth,services,bugGroup}.test-int.ts` | 8 (task: LDAP auth) |
| ldap-2 | `LDAPstarttls` | `0` | b | Bugzilla/Config/LDAP.pm → `get_param_list` → entry 2 | done (M2/M8) — registered, validated and behavior-wired; effect contract in `S/test/integration/paramEffects/{coreAuth,services,bugGroup}.test-int.ts` | 8 (task: LDAP auth) |
| ldap-3 | `LDAPbinddn` | `''` | t | Bugzilla/Config/LDAP.pm → `get_param_list` → entry 3 | done (M2/M8) — registered, validated and behavior-wired; effect contract in `S/test/integration/paramEffects/{coreAuth,services,bugGroup}.test-int.ts` | 8 (task: LDAP auth) |
| ldap-4 | `LDAPBaseDN` | `''` | t | Bugzilla/Config/LDAP.pm → `get_param_list` → entry 4 | done (M2/M8) — registered, validated and behavior-wired; effect contract in `S/test/integration/paramEffects/{coreAuth,services,bugGroup}.test-int.ts` | 8 (task: LDAP auth) |
| ldap-5 | `LDAPuidattribute` | `'uid'` | t | Bugzilla/Config/LDAP.pm → `get_param_list` → entry 5 | done (M2/M8) — registered, validated and behavior-wired; effect contract in `S/test/integration/paramEffects/{coreAuth,services,bugGroup}.test-int.ts` | 8 (task: LDAP auth) |
| ldap-6 | `LDAPmailattribute` | `'mail'` | t | Bugzilla/Config/LDAP.pm → `get_param_list` → entry 6 | done (M2/M8) — registered, validated and behavior-wired; effect contract in `S/test/integration/paramEffects/{coreAuth,services,bugGroup}.test-int.ts` | 8 (task: LDAP auth) |
| ldap-7 | `LDAPfilter` | `''` | t | Bugzilla/Config/LDAP.pm → `get_param_list` → entry 7 | done (M2/M8) — registered, validated and behavior-wired; effect contract in `S/test/integration/paramEffects/{coreAuth,services,bugGroup}.test-int.ts` | 8 (task: LDAP auth) |

## Panel: RADIUS (`Bugzilla/Config/RADIUS.pm`, sortkey 1100) — 4 parameters

| Stable id | Parameter | Default | Type | Reference path | Status | Owning task |
|---|---|---|---|---|---|---|
| radius-1 | `RADIUS_server` | `''` | t | Bugzilla/Config/RADIUS.pm → `get_param_list` → entry 1 | done (M2/M8) — registered, validated and behavior-wired; effect contract in `S/test/integration/paramEffects/{coreAuth,services,bugGroup}.test-int.ts` | 8 (task: RADIUS auth) |
| radius-2 | `RADIUS_secret` | `''` | t | Bugzilla/Config/RADIUS.pm → `get_param_list` → entry 2 | done (M2/M8) — registered, validated and behavior-wired; effect contract in `S/test/integration/paramEffects/{coreAuth,services,bugGroup}.test-int.ts` | 8 (task: RADIUS auth) |
| radius-3 | `RADIUS_NAS_IP` | `''` | t | Bugzilla/Config/RADIUS.pm → `get_param_list` → entry 3 | done (M2/M8) — registered, validated and behavior-wired; effect contract in `S/test/integration/paramEffects/{coreAuth,services,bugGroup}.test-int.ts` | 8 (task: RADIUS auth) |
| radius-4 | `RADIUS_email_suffix` | `''` | t | Bugzilla/Config/RADIUS.pm → `get_param_list` → entry 4 | done (M2/M8) — registered, validated and behavior-wired; effect contract in `S/test/integration/paramEffects/{coreAuth,services,bugGroup}.test-int.ts` | 8 (task: RADIUS auth) |

## Panel: MTA (`Bugzilla/Config/MTA.pm`, sortkey 1200) — 10 parameters

| Stable id | Parameter | Default | Type | Reference path | Status | Owning task |
|---|---|---|---|---|---|---|
| mta-1 | `mail_delivery_method` | `'Sendmail'` | s | Bugzilla/Config/MTA.pm → `get_param_list` → entry 1 | done (M2/M8) — registered, validated and behavior-wired; effect contract in `S/test/integration/paramEffects/{coreAuth,services,bugGroup}.test-int.ts` | 8 (task: email/mail) |
| mta-2 | `mailfrom` | `'bugzilla-daemon'` | t | Bugzilla/Config/MTA.pm → `get_param_list` → entry 2 | done (M2/M8) — registered, validated and behavior-wired; effect contract in `S/test/integration/paramEffects/{coreAuth,services,bugGroup}.test-int.ts` | 8 (task: email/mail) |
| mta-3 | `use_mailer_queue` | `0` | b | Bugzilla/Config/MTA.pm → `get_param_list` → entry 3 | done (M2/M8) — registered, validated and behavior-wired; effect contract in `S/test/integration/paramEffects/{coreAuth,services,bugGroup}.test-int.ts` | 8 (task: email/mail) |
| mta-4 | `smtpserver` | `'localhost'` | t | Bugzilla/Config/MTA.pm → `get_param_list` → entry 4 | done (M2/M8) — registered, validated and behavior-wired; effect contract in `S/test/integration/paramEffects/{coreAuth,services,bugGroup}.test-int.ts` | 8 (task: email/mail) |
| mta-5 | `smtp_username` | `''` | t | Bugzilla/Config/MTA.pm → `get_param_list` → entry 5 | done (M2/M8) — registered, validated and behavior-wired; effect contract in `S/test/integration/paramEffects/{coreAuth,services,bugGroup}.test-int.ts` | 8 (task: email/mail) |
| mta-6 | `smtp_password` | `''` | p | Bugzilla/Config/MTA.pm → `get_param_list` → entry 6 | done (M2/M8) — registered, validated and behavior-wired; effect contract in `S/test/integration/paramEffects/{coreAuth,services,bugGroup}.test-int.ts` | 8 (task: email/mail) |
| mta-7 | `smtp_ssl` | `0` | b | Bugzilla/Config/MTA.pm → `get_param_list` → entry 7 | done (M2/M8) — registered, validated and behavior-wired; effect contract in `S/test/integration/paramEffects/{coreAuth,services,bugGroup}.test-int.ts` | 8 (task: email/mail) |
| mta-8 | `smtp_debug` | `0` | b | Bugzilla/Config/MTA.pm → `get_param_list` → entry 8 | done (M2/M8) — registered, validated and behavior-wired; effect contract in `S/test/integration/paramEffects/{coreAuth,services,bugGroup}.test-int.ts` | 8 (task: email/mail) |
| mta-9 | `whinedays` | `7` | t | Bugzilla/Config/MTA.pm → `get_param_list` → entry 9 | done (M2/M8) — registered, validated and behavior-wired; effect contract in `S/test/integration/paramEffects/{coreAuth,services,bugGroup}.test-int.ts` | 8 (task: email/mail) |
| mta-10 | `globalwatchers` | `''` | t | Bugzilla/Config/MTA.pm → `get_param_list` → entry 10 | done (M2/M8) — registered, validated and behavior-wired; effect contract in `S/test/integration/paramEffects/{coreAuth,services,bugGroup}.test-int.ts` | 8 (task: email/mail) |

## Panel: Query (`Bugzilla/Config/Query.pm`, sortkey 1400) — 6 parameters

| Stable id | Parameter | Default | Type | Reference path | Status | Owning task |
|---|---|---|---|---|---|---|
| query-1 | `quip_list_entry_control` | `'open'` | s | Bugzilla/Config/Query.pm → `get_param_list` → entry 1 | done (M2/M8) — registered, validated and behavior-wired; effect contract in `S/test/integration/paramEffects/{coreAuth,services,bugGroup}.test-int.ts` | 8 |
| query-2 | `mybugstemplate` | `'buglist.cgi?resolution=---&amp;emailassigned_to1=1&amp;emailreporter1=1&amp;emailtype1=exact&amp;email1=%userid%'` | t | Bugzilla/Config/Query.pm → `get_param_list` → entry 2 | done (M2/M8) — registered, validated and behavior-wired; effect contract in `S/test/integration/paramEffects/{coreAuth,services,bugGroup}.test-int.ts` | 8 |
| query-3 | `defaultquery` | `'resolution=---&emailassigned_to1=1&emailassigned_to2=1&emailreporter2=1&emailcc2=1&emailqa_contact2=1&emaillongdesc3=1&order=Importance&long_desc_type=substring'` | t | Bugzilla/Config/Query.pm → `get_param_list` → entry 3 | done (M2/M8) — registered, validated and behavior-wired; effect contract in `S/test/integration/paramEffects/{coreAuth,services,bugGroup}.test-int.ts` | 8 |
| query-4 | `search_allow_no_criteria` | `1` | b | Bugzilla/Config/Query.pm → `get_param_list` → entry 4 | done (M2/M8) — registered, validated and behavior-wired; effect contract in `S/test/integration/paramEffects/{coreAuth,services,bugGroup}.test-int.ts` | 8 (task: search/query) |
| query-5 | `default_search_limit` | `'500'` | t | Bugzilla/Config/Query.pm → `get_param_list` → entry 5 | done (M2/M8) — registered, validated and behavior-wired; effect contract in `S/test/integration/paramEffects/{coreAuth,services,bugGroup}.test-int.ts` | 8 (task: search/query) |
| query-6 | `max_search_results` | `'10000'` | t | Bugzilla/Config/Query.pm → `get_param_list` → entry 6 | done (M2/M8) — registered, validated and behavior-wired; effect contract in `S/test/integration/paramEffects/{coreAuth,services,bugGroup}.test-int.ts` | 8 (task: search/query) |

## Panel: ShadowDB (`Bugzilla/Config/ShadowDB.pm`, sortkey 1500) — 4 parameters

| Stable id | Parameter | Default | Type | Reference path | Status | Owning task |
|---|---|---|---|---|---|---|
| shadowdb-1 | `shadowdbhost` | `''` | t | Bugzilla/Config/ShadowDB.pm → `get_param_list` → entry 1 | done (M2/M8) — registered, validated and behavior-wired; effect contract in `S/test/integration/paramEffects/{coreAuth,services,bugGroup}.test-int.ts` | 8 (task: shadow database) |
| shadowdb-2 | `shadowdbport` | `'3306'` | t | Bugzilla/Config/ShadowDB.pm → `get_param_list` → entry 2 | done (M2/M8) — registered, validated and behavior-wired; effect contract in `S/test/integration/paramEffects/{coreAuth,services,bugGroup}.test-int.ts` | 8 (task: shadow database) |
| shadowdb-3 | `shadowdbsock` | `''` | t | Bugzilla/Config/ShadowDB.pm → `get_param_list` → entry 3 | done (M2/M8) — registered, validated and behavior-wired; effect contract in `S/test/integration/paramEffects/{coreAuth,services,bugGroup}.test-int.ts` | 8 (task: shadow database) |
| shadowdb-4 | `shadowdb` | `''` | t | Bugzilla/Config/ShadowDB.pm → `get_param_list` → entry 4 | done (M2/M8) — registered, validated and behavior-wired; effect contract in `S/test/integration/paramEffects/{coreAuth,services,bugGroup}.test-int.ts` | 8 (task: shadow database) |

## Panel: Memcached (`Bugzilla/Config/Memcached.pm`, sortkey 1550) — 2 parameters

| Stable id | Parameter | Default | Type | Reference path | Status | Owning task |
|---|---|---|---|---|---|---|
| memcached-1 | `memcached_servers` | `''` | t | Bugzilla/Config/Memcached.pm → `get_param_list` → entry 1 | done (M2/M8) — registered, validated and behavior-wired; effect contract in `S/test/integration/paramEffects/{coreAuth,services,bugGroup}.test-int.ts` | 8 (task: memcached caching) |
| memcached-2 | `memcached_namespace` | `'bugzilla:'` | t | Bugzilla/Config/Memcached.pm → `get_param_list` → entry 2 | done (M2/M8) — registered, validated and behavior-wired; effect contract in `S/test/integration/paramEffects/{coreAuth,services,bugGroup}.test-int.ts` | 8 (task: memcached caching) |

## Panel: UserMatch (`Bugzilla/Config/UserMatch.pm`, sortkey 1600) — 4 parameters

| Stable id | Parameter | Default | Type | Reference path | Status | Owning task |
|---|---|---|---|---|---|---|
| usermatch-1 | `usemenuforusers` | `'0'` | b | Bugzilla/Config/UserMatch.pm → `get_param_list` → entry 1 | done (M2/M8) — registered, validated and behavior-wired; effect contract in `S/test/integration/paramEffects/{coreAuth,services,bugGroup}.test-int.ts` | 8 |
| usermatch-2 | `ajax_user_autocompletion` | `'1'` | b | Bugzilla/Config/UserMatch.pm → `get_param_list` → entry 2 | done (M2/M8) — registered, validated and behavior-wired; effect contract in `S/test/integration/paramEffects/{coreAuth,services,bugGroup}.test-int.ts` | 8 |
| usermatch-3 | `maxusermatches` | `'1000'` | t | Bugzilla/Config/UserMatch.pm → `get_param_list` → entry 3 | done (M2/M8) — registered, validated and behavior-wired; effect contract in `S/test/integration/paramEffects/{coreAuth,services,bugGroup}.test-int.ts` | 8 |
| usermatch-4 | `confirmuniqueusermatch` | `1` | b | Bugzilla/Config/UserMatch.pm → `get_param_list` → entry 4 | done (M2/M8) — registered, validated and behavior-wired; effect contract in `S/test/integration/paramEffects/{coreAuth,services,bugGroup}.test-int.ts` | 8 |

## Panel: Advanced (`Bugzilla/Config/Advanced.pm`, sortkey 1700) — 4 parameters

| Stable id | Parameter | Default | Type | Reference path | Status | Owning task |
|---|---|---|---|---|---|---|
| advanced-1 | `cookiedomain` | `''` | t | Bugzilla/Config/Advanced.pm → `get_param_list` → entry 1 | done (M2/M8) — registered, validated and behavior-wired; effect contract in `S/test/integration/paramEffects/{coreAuth,services,bugGroup}.test-int.ts` | 8 |
| advanced-2 | `inbound_proxies` | `''` | t | Bugzilla/Config/Advanced.pm → `get_param_list` → entry 2 | done (M2/M8) — registered, validated and behavior-wired; effect contract in `S/test/integration/paramEffects/{coreAuth,services,bugGroup}.test-int.ts` | 8 |
| advanced-3 | `proxy_url` | `''` | t | Bugzilla/Config/Advanced.pm → `get_param_list` → entry 3 | done (M2/M8) — registered, validated and behavior-wired; effect contract in `S/test/integration/paramEffects/{coreAuth,services,bugGroup}.test-int.ts` | 8 |
| advanced-4 | `strict_transport_security` | `'off'` | s | Bugzilla/Config/Advanced.pm → `get_param_list` → entry 4 | done (M2/M8) — registered, validated and behavior-wired; effect contract in `S/test/integration/paramEffects/{coreAuth,services,bugGroup}.test-int.ts` | 8 (task 9: SSL/HTTPS) |

## Counts

| Panel | Parameters |
|---|---|
| Core | 4 |
| General | 6 |
| Admin | 4 |
| Attachment | 5 |
| Auth | 14 |
| BugChange | 7 |
| BugFields | 10 |
| DependencyGraph | 2 |
| GroupSecurity | 10 |
| LDAP | 7 |
| RADIUS | 4 |
| MTA | 10 |
| Query | 6 |
| ShadowDB | 4 |
| Memcached | 2 |
| UserMatch | 4 |
| Advanced | 4 |
| **Total** | **103 parameters across 17 panels** |

(`Bugzilla/Config/Common.pm` defines checker functions only, no parameters.)
