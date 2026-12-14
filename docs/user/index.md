# Typezilla documentation

Typezilla helps teams report, triage, and manage defects.
Use this guide to file bugs, track their lifecycle, and find information in the web application.

This guide is for reporters, developers, and maintainers. It also includes an
administrator guide and an API reference.

## Get started

- [Concept overview](get-started/overview.md): learn about products, components, bugs, and statuses.
- [Create an account](get-started/create-account.md): register, activate, and log in.
- [File your first bug](get-started/first-bug.md): file a bug, add a comment, and resolve it.

## Bugs

- [File a bug](bugs/file.md): the complete bug form, field by field.
- [Edit a bug](bugs/edit.md): change fields, handle midair collisions.
- [Comment on a bug](bugs/comment.md): add, reply to, and edit comments.
- [Attachments](bugs/attachments.md): view and manage attachments.
- [Flags](bugs/flags.md): flag types and the flag request queue.
- [Keywords](bugs/keywords.md): tag bugs with keywords.
- [Votes](bugs/votes.md): vote for bugs and manage your votes.
- [Dependencies](bugs/dependencies.md): block and depend on other bugs, view the tree.
- [Clone a bug](bugs/clone.md): prefill a new bug from an existing one.

## Search

- [Quick search](search/quick.md): search and filter the bug list.
- [Specific search](search/specific.md): the advanced search form.
- [Saved searches](search/saved.md): save, run, and share searches.
- [Bug lists](search/buglists.md): columns, sorting, and feeds.
- [Export results](search/export.md): download results as CSV.

## Your pages

- [My bugs](my/my-bugs.md): bugs reported by you or assigned to you.
- [Flag requests](my/requests.md): flags waiting on you.
- [My votes](my/votes.md): your votes across products.

## Notifications

- [Email preferences](notifications/email-prefs.md): choose which events email you.
- [Whines](notifications/whines.md): scheduled search notifications.
- [Watching](notifications/watching.md): follow components and users.

## Reports

- [Weekly report](reports/weekly.md): weekly activity per product.
- [Duplicates](reports/duplicates.md): the most frequently reported bugs.
- [Charts](reports/charts.md): trend lines for saved series.

## Account

- [Profile](account/profile.md): preferences, email, and watching settings.
- [Multi-factor authentication](account/mfa.md): enroll and sign in with MFA.

## Reference

- [Bug lifecycle](bugs/lifecycle.md): statuses, resolutions, and allowed transitions.

## Administration

- [Products](admin/products.md): create products and set vote policies.
- [Product details](admin/product-detail.md): components, versions, and milestones.
- [Product group controls](admin/product-groups.md): per-group access rules.
- [Classifications](admin/classifications.md): group products into classifications.
- [Users](admin/users.md): list users and impersonate accounts.
- [Parameters](admin/params.md): server settings by panel.
- [Custom fields](admin/custom-fields.md): define per-product custom fields.
- [Flag types](admin/flag-types.md): define flags for bugs and attachments.
- [Keywords](admin/keywords.md): manage the keyword list.

## API

- [API overview](api/index.md): authentication, envelopes, errors, and rate limits.
- [Bugs](api/rest-bugs.md): bug endpoints and samples.
- [Search](api/rest-searches.md): search and saved-search endpoints.
- [Users](api/rest-users.md): user and preference endpoints.
- [Attachments and more](api/rest-misc.md): attachments, flags, whines, and params.
- [RPC](api/rpc.md): the JSON-RPC and XML-RPC parity transports.
