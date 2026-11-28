# Bugzilla 5.2 Reference Inventory — CGI Scripts, email_in.pl, and User Settings

Source: `/tmp/bugzilla-5.2` at commit `276673a` (Bugzilla 5.2). Mechanical enumeration only.
Every root `*.cgi` script, `email_in.pl`, and every user setting definition from
`Bugzilla/Install.pm` `SETTINGS()` (the only source of `add_setting` calls in core;
the Example extension's `add_setting` call is commented out). Modes/actions are listed
only where obvious from the script's action-parameter dispatch. Owning tasks reference
`docs/plans/pv3-019-parallel-plan.md` (task numbers).

Status column is `pending matrix assessment` except where the M1 gate (task 21)
assessed a row below (CGI-007, CGI-035, CGI-048, CGI-049).

## Root CGI scripts and email_in.pl

| Stable ID | Capability | Exact reference path | Modes / actions (from dispatch) | Status | Owning task(s) |
|---|---|---|---|---|---|
| CGI-001 | Admin front menu | /tmp/bugzilla-5.2/admin.cgi | — | pending matrix assessment | 35 |
| CGI-002 | Attachment view/create/edit/delete/diff | /tmp/bugzilla-5.2/attachment.cgi | view, viewall, enter, insert, edit, update, delete, diff, interdiff | partial (M3) — task 55: view/metadata via `/rest/attachment/:id/tools` and the web `/attachments/:id` page, enter/insert/edit/update with multipart `data`, `ispatch`, `description`, `is_private`, delete, rendered diff and post-image interdiff (`/rest/attachment/:id/diff`, `/rest/attachment/interdiff`) with the KB `maxattachmentsize` budgets, and the `attachment_base` policy with host:port loop prevention and anonymous content on the base host only (`attachmentTools*.test-int.ts`, `attachmentBase*.test.ts`, `P/test/patch/*`, `attachmentTools.spec.ts`). `viewall`, binary interdiff, and one-time private-attachment tokens remain outside task 51 | 18, 51, 55 |
| CGI-003 | Bug list / saved searches | /tmp/bugzilla-5.2/buglist.cgi | remaction: run, runseries, forget | partial (M4) — feeds, persistent columns/multi-sort, bounded long/time-summary and group/footer sharing done; `remaction` remains | 65, 77 |
| CGI-004 | Charts / series assembly | /tmp/bugzilla-5.2/chart.cgi | assemble, add, remove, sum, search, subscribe, unsubscribe | done (M4) — series/category CRUD, per-user subscriptions, request-scoped `collectstats` serialized per date by a MySQL `GET_LOCK`, `GET /rest/chart/data` + `/rest/chart/old` and the `/charts` UI (`charts.test-int.ts`, `charts.spec.ts`); raw per-product old-chart counts are a deliberate 5.2 exception to per-bug visibility gating (collectstats.pl wrote server-wide shadow-DB counts; visibility is enforced at read time, see `collectstats.ts`) | 67, 78 |
| CGI-005 | Column chooser | /tmp/bugzilla-5.2/colchange.cgi | — | done (M4) — per-user selected columns persist through `/rest/user/buglist-preferences` and `/bugs` (`buglistColumns.test-int.ts`, `buglistColumns.test.ts`) | 65, 77 |
| CGI-006 | Query config output (CSV etc.) | /tmp/bugzilla-5.2/config.cgi | — | pending matrix assessment | 76 |
| CGI-007 | Account creation | /tmp/bugzilla-5.2/createaccount.cgi | — | done (M1) — `POST /auth/register` with password-complexity rules, confirmation mail and single-use `/auth/activate` token; web `/register` and `/activate` pages (`accountSecurity.test-int.ts`). Tasks 10, 17 |
| CGI-008 | Component descriptions listing | /tmp/bugzilla-5.2/describecomponents.cgi | — | pending matrix assessment | 26, 35 |
| CGI-009 | Keyword descriptions listing | /tmp/bugzilla-5.2/describekeywords.cgi | — | pending matrix assessment | 26, 35 |
| CGI-010 | Duplicates report | /tmp/bugzilla-5.2/duplicates.cgi | — | done (M4) — `GET /rest/report/duplicates` + `/reports/duplicates`: whole duplicate chains, count/delta window, 2-duplicate threshold, default status exclusions, openonly, product filter, sortby, maxrows, visibility-gated (`standardReports.test-int.ts`). Format variants (`format=csv`, simple table) and `sortvisible`/`bug_id` remain with task 79 | 68, 79 |
| CGI-011 | Classification admin | /tmp/bugzilla-5.2/editclassifications.cgi | select, add, new, edit, update, del, delete, reclassify | pending matrix assessment | 26, 35 |
| CGI-012 | Component admin | /tmp/bugzilla-5.2/editcomponents.cgi | add, new, del, delete, edit, update | pending matrix assessment | 26, 35 |
| CGI-013 | Custom field admin | /tmp/bugzilla-5.2/editfields.cgi | add, new, edit, update, del, delete | pending matrix assessment | 29, 38 |
| CGI-014 | Flag type admin | /tmp/bugzilla-5.2/editflagtypes.cgi | list, enter, insert, copy, edit, update, confirmdelete, delete, deactivate; category_action: include, exclude, removeInclusion, removeExclusion | pending matrix assessment | 28, 37 |
| CGI-015 | Group admin | /tmp/bugzilla-5.2/editgroups.cgi | changeform, add, new, del, delete, postchanges | pending matrix assessment | 27, 36 |
| CGI-016 | Keyword admin | /tmp/bugzilla-5.2/editkeywords.cgi | add, new, edit, update, del, delete | pending matrix assessment | 26, 35 |
| CGI-017 | Milestone admin | /tmp/bugzilla-5.2/editmilestones.cgi | add, new, del, delete, edit, update | pending matrix assessment | 26, 35 |
| CGI-018 | Parameter admin | /tmp/bugzilla-5.2/editparams.cgi | save (per current_module) | pending matrix assessment | 22, 31, 33 |
| CGI-019 | Product admin | /tmp/bugzilla-5.2/editproducts.cgi | add, new, del, delete, edit, update | pending matrix assessment | 26, 35 |
| CGI-020 | User settings admin | /tmp/bugzilla-5.2/editsettings.cgi | update | pending matrix assessment | 27, 36 |
| CGI-021 | User admin | /tmp/bugzilla-5.2/editusers.cgi | search, list, add, new, edit, update | pending matrix assessment | 27, 36 |
| CGI-022 | Field value admin (editvalues) | /tmp/bugzilla-5.2/editvalues.cgi | add, new, del, delete, edit, update | pending matrix assessment | 24, 34 |
| CGI-023 | Version admin | /tmp/bugzilla-5.2/editversions.cgi | add, new, del, delete, edit, update | pending matrix assessment | 26, 35 |
| CGI-024 | Whine admin | /tmp/bugzilla-5.2/editwhines.cgi | — (no single action param; CRUD via form fields) | done (M5) — transactional create/delete, multiple searches, recipient-local cadence, only-if-results and authorized groups (`whineParity.test-int.ts`, `whineGroupAccess.test-int.ts`) | 27, 86, 91 |
| CGI-025 | Workflow admin | /tmp/bugzilla-5.2/editworkflow.cgi | edit, update, edit_comment, update_comment | pending matrix assessment | 25, 34 |
| CGI-026 | Email-in processor (create/update via @field headers) | /tmp/bugzilla-5.2/email_in.pl | CLI flags: --help, --verbose, --default, --override; create vs. update by subject `[Bug <id>]` / `@bug_id` | done (M5) — authorized endpoint/CLI, byte-safe MIME/attachments, actor dedup and post-commit bugmail (`emailIn.test-int.ts`, `emailInBugmail.test-int.ts`) | 85, 90 |
| CGI-027 | Bug entry form | /tmp/bugzilla-5.2/enter_bug.cgi | — | pending matrix assessment | 49, 62 |
| CGI-028 | Front page | /tmp/bugzilla-5.2/index.cgi | — | pending matrix assessment | 4 |
| CGI-029 | JSON-RPC endpoint | /tmp/bugzilla-5.2/jsonrpc.cgi | dispatch table `WS_DISPATCH` in Bugzilla/WebService/Server/JSONRPC | pending matrix assessment | 98, 105 |
| CGI-030 | Static page serving | /tmp/bugzilla-5.2/page.cgi | — | pending matrix assessment | 4 |
| CGI-031 | Bug creation submit | /tmp/bugzilla-5.2/post_bug.cgi | — (uses post_bug_submit_action setting: next_bug, same_bug, nothing) | pending matrix assessment | 49 |
| CGI-032 | Bug processing (edit, mass change, move, close) | /tmp/bugzilla-5.2/process_bug.cgi | keywordaction: set, remove (delete→remove, makeexact→set) | pending matrix assessment | 48, 49, 60, 61 |
| CGI-033 | Advanced search form | /tmp/bugzilla-5.2/query.cgi | — | done (M4) — `/search`, specific-bug page, `/rest/search/meta`, broad quicksearch/history/relation operators and private-activity gating (`advancedSearch.test-int.ts`) | 64, 73, 76 |
| CGI-034 | Quips (show/add/approve/delete) | /tmp/bugzilla-5.2/quips.cgi | show, add, approve, delete | pending matrix assessment | 4 |
| CGI-035 | Login / logout / sudo | /tmp/bugzilla-5.2/relogin.cgi | prepare-sudo, begin-sudo, end-sudo | partial (M1) — login with failure lockout and MFA challenge step, logout, and admin impersonation start/stop (`authRepository.ts`, `accountRecovery.test-int.ts`, `mfa.test-int.ts`); Bugzilla sudo's maintainer-consent/notification semantics not replicated. Tasks 10, 17, 20 |
| CGI-036 | Tabular / plot reports | /tmp/bugzilla-5.2/report.cgi | menu, add, del, wrap, plot | done (M4) — `/rest/report/table` 1D/2D/3D tables with CSV and bar/line/pie SVG/PNG, `/reports` cross-tab UI (`tabularReports.test-int.ts`) | 66, 74 |
| CGI-037 | Standard report links (weekly summary, most frequently reported) | /tmp/bugzilla-5.2/reports.cgi | — | done (M4) — duplicates chains plus weekly seven-day windows over collected snapshots (`standardReports.test-int.ts`, `weeklySummary.test-int.ts`) | 68, 79 |
| CGI-038 | Flag request queue | /tmp/bugzilla-5.2/request.cgi | queue | done (M4) — `GET /rest/request` + `/requests`: pending/fulfilled/all, requester/requestee (`-` = none) with `do_union`, product/component/type filters, grouping by requester/requestee/category/type, private-attachment and per-bug visibility rules; requestee/requester flag mail rides the FLAG bugmail (`requestQueue.test-int.ts`, `flagRequestMail.test-int.ts`, `requests.spec.ts`). CSV format output remains with task 75 | 69, 75 |
| CGI-039 | REST API endpoint | /tmp/bugzilla-5.2/rest.cgi | — (resource dispatch in Bugzilla/WebService/Server/REST) | pending matrix assessment | 95, 96, 102, 103 |
| CGI-040 | Sanity check | /tmp/bugzilla-5.2/sanitycheck.cgi | — | partial (M2) — red integration specs from task 39 (`S/test/integration/sanityCheck.test-int.ts`): checks/reporting (referential integrity, invalid values), idempotent admin repair actions and scheduled result mail (`sanitycheck.pl` parity); implementation pending task 40 | 39, 40 |
| CGI-041 | Search plugin (OpenSearch) | /tmp/bugzilla-5.2/search_plugin.cgi | — | pending matrix assessment | 64, 76 |
| CGI-042 | Bug activity log display | /tmp/bugzilla-5.2/show_activity.cgi | — | pending matrix assessment | 95, 102 |
| CGI-043 | Bug display | /tmp/bugzilla-5.2/show_bug.cgi | — | pending matrix assessment | 16, 60 |
| CGI-044 | Dependency graph (Graphviz) | /tmp/bugzilla-5.2/showdependencygraph.cgi | — | partial (M3) — task 50: `/rest/bug/:id/dependencygraph` renders the transitive visibility-safe dependency graph with the local Graphviz binary (`webdotbase` absolute path, `font_file`, `maxdepth`/`hide_resolved`), PNG default/SVG, and the 2,000-visible-bug guard before rendering (`depTree.test-int.ts`, `dependencyGraph.test.ts`). Multi-root, spider display, rank direction, summaries, image maps and remote webdot remain excluded | 50, 54 |
| CGI-045 | Dependency tree | /tmp/bugzilla-5.2/showdependencytree.cgi | — | done (M3) — task 50: `/rest/bug/:id/dependencytree` returns both visibility-safe trees with Bugzilla depth accounting, cycle/diamond safety, `maxdepth`/`hide_resolved` controls and the 2,000-bug traversal guard (`depTree.test-int.ts`), rendered as the navigable web tree at `/bugs/:id/tree` (`dependencyTree.spec.ts`) | 50, 54 |
| CGI-046 | Time summary report | /tmp/bugzilla-5.2/summarize_time.cgi | — | partial (M3) — task 45: `/rest/report/time` returns per-group estimated/remaining/actual sums (gated on `chartgroup` + `timetrackinggroup`), buglist time columns/CSV, numeric time filtering/sorting, and a `/reports?mode=time` summary; `timeTracking.test-int.ts` + `timeTracking.spec.ts` | 45, 56 |
| CGI-047 | Test agent endpoint (QA only) | /tmp/bugzilla-5.2/testagent.cgi | — | pending matrix assessment | none (test-only, no parity task) |
| CGI-048 | Token actions (password/email change, account confirm/cancel) | /tmp/bugzilla-5.2/token.cgi | a: reqpw, cfmpw, cxlpw, chgpw, cxlem, cfmem, chgem, request_new_account, confirm_new_account, cancel_new_account | partial (M1) — forgot/reset password, token-confirmed email change and new-account activation via `/auth/{forgot,reset}-password`, `/auth/email/{change,confirm}`, `/auth/activate` (`accountSecurity.test-int.ts`, `accountRecovery.test-int.ts`); cancel actions (cxlpw/cxlem/cancel_new_account) not implemented. Tasks 10, 17 |
| CGI-049 | User preferences | /tmp/bugzilla-5.2/userprefs.cgi | tab: account, settings, email, permissions, saved-searches, apikey (save via dosave) | partial (M4) — account/MFA, full settings with atomic saves, email preferences and saved searches landed; dedicated web tabs for apikey/permissions remain | 11, 17, 20, 70, 80 |
| CGI-050 | Votes (show/vote) | /tmp/bugzilla-5.2/votes.cgi | show_bug, show_user, vote | done (M4) — existing voting plus visibility-gated `/my/votes` (`userPrefs.test-int.ts`, `userPages.spec.ts`) | 70, 80 |
| CGI-051 | XML-RPC endpoint | /tmp/bugzilla-5.2/xmlrpc.cgi | — (dispatch table `WS_DISPATCH`) | pending matrix assessment | 97, 104 |

## User setting definitions

Source: `Bugzilla/Install.pm`, `sub SETTINGS` (lines 51–112), installed via
`add_setting` in `update_settings`; dynamic-legal-value settings subclassed in
`Bugzilla/User/Setting/{Skin,Lang,Timezone}.pm`. The obsolete `per_bug_queries`
setting is deleted by `update_settings` and is not inventoried as a capability.

| Stable ID | Capability | Exact reference path | Options / default / subclass | Status | Owning task(s) |
|---|---|---|---|---|---|
| SET-001 | display_quips | /tmp/bugzilla-5.2/Bugzilla/Install.pm (SETTINGS, display_quips) | options on/off; default on | pending matrix assessment | 70, 80 |
| SET-002 | comment_sort_order | /tmp/bugzilla-5.2/Bugzilla/Install.pm (SETTINGS, comment_sort_order) | oldest_to_newest / newest_to_oldest / newest_to_oldest_desc_first; default oldest_to_newest | pending matrix assessment | 70, 80 |
| SET-003 | post_bug_submit_action | /tmp/bugzilla-5.2/Bugzilla/Install.pm (SETTINGS, post_bug_submit_action) | next_bug / same_bug / nothing; default next_bug; consumed by process_bug.cgi | deferred (M3 task 49: post-submit navigation stays fixed — new bugs open on their own page; the user setting itself is not implemented) | 49 |
| SET-004 | csv_colsepchar | /tmp/bugzilla-5.2/Bugzilla/Install.pm (SETTINGS, csv_colsepchar) | , or ;; default , | pending matrix assessment | 65, 77 |
| SET-005 | zoom_textareas | /tmp/bugzilla-5.2/Bugzilla/Install.pm (SETTINGS, zoom_textareas) | on/off; default on | pending matrix assessment | 70, 80 |
| SET-006 | state_addselfcc | /tmp/bugzilla-5.2/Bugzilla/Install.pm (SETTINGS, state_addselfcc) | always / never / cc_unless_role; default cc_unless_role | pending matrix assessment | 70, 80 |
| SET-007 | skin | /tmp/bugzilla-5.2/Bugzilla/Install.pm (SETTINGS, skin); subclass /tmp/bugzilla-5.2/Bugzilla/User/Setting/Skin.pm | subclass Skin; default Dusk (legal values from skins dir) | pending matrix assessment | 70, 80 |
| SET-008 | lang | /tmp/bugzilla-5.2/Bugzilla/Install.pm (SETTINGS, lang); subclass /tmp/bugzilla-5.2/Bugzilla/User/Setting/Lang.pm | subclass Lang; default first of Bugzilla->languages | pending matrix assessment | 70, 80 |
| SET-009 | quote_replies | /tmp/bugzilla-5.2/Bugzilla/Install.pm (SETTINGS, quote_replies) | quoted_reply / simple_reply / off; default quoted_reply | pending matrix assessment | 70, 80 |
| SET-010 | comment_box_position | /tmp/bugzilla-5.2/Bugzilla/Install.pm (SETTINGS, comment_box_position) | before_comments / after_comments; default before_comments | pending matrix assessment | 70, 80 |
| SET-011 | timezone | /tmp/bugzilla-5.2/Bugzilla/Install.pm (SETTINGS, timezone); subclass /tmp/bugzilla-5.2/Bugzilla/User/Setting/Timezone.pm | subclass Timezone; default local | pending matrix assessment | 70, 80, 83 |
| SET-012 | quicksearch_fulltext | /tmp/bugzilla-5.2/Bugzilla/Install.pm (SETTINGS, quicksearch_fulltext) | on/off; default on | pending matrix assessment | 64, 73 |
| SET-013 | email_format | /tmp/bugzilla-5.2/Bugzilla/Install.pm (SETTINGS, email_format) | html / text_only; default html | pending matrix assessment | 70, 83, 89 |
| SET-014 | requestee_cc | /tmp/bugzilla-5.2/Bugzilla/Install.pm (SETTINGS, requestee_cc) | on/off; default on | pending matrix assessment | 70, 83, 89 |
| SET-015 | bugmail_new_prefix | /tmp/bugzilla-5.2/Bugzilla/Install.pm (SETTINGS, bugmail_new_prefix) | on/off; default on | pending matrix assessment | 70, 83, 89 |
| SET-016 | possible_duplicates | /tmp/bugzilla-5.2/Bugzilla/Install.pm (SETTINGS, possible_duplicates) | on/off; default on | pending matrix assessment | 95, 102 |
| SET-017 | Settings admin (editsettings definitions CRUD) | /tmp/bugzilla-5.2/editsettings.cgi (displaying setting/setting_value tables) | update | pending matrix assessment | 27, 36 |

## Row counts

- Root CGI scripts + email_in.pl: **51 rows** (CGI-001 … CGI-051; 50 `*.cgi` plus `email_in.pl`)
- User setting definitions: **17 rows** (SET-001 … SET-017; 16 core SETTINGS entries plus the editsettings admin surface)
- **Total: 68 rows**
