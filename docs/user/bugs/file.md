# File a bug

Use the new bug form to create a bug.
This page goes beyond the intro tutorial and covers every field the form has.

## Open the form

1. Open the [new bug form](/bugs/new).
2. Choose a product. Changing the product resets the component, version, and custom fields to
   that product's defaults.
3. Choose a component and a version from the product's lists.

## Choose the entry format

The "Entry format" select offers two options:

- Default: fill in a single summary and a description.
- Guided: fill in steps to reproduce, actual results, expected results, and additional
  information instead of a description.

Both formats require a summary.

## Fill in the fields

The form provides these fields:

- Summary: required. A short description of the defect.
- Description (default format) or the guided fields (guided format).
- Alias: an optional alternate identifier.
- Keywords: comma-separated keywords.
- Hardware: optional hardware context.
- OS: optional operating system context.
- CC: optional comma-separated list of email addresses to CC on the bug.
- Depends on / Blocks: optional list of bug IDs.
- Private first comment: a checkbox that marks the first comment on the bug as private.
- Custom fields: any custom-field definitions that apply to the selected product. Fill in the
  required ones.

## Submit

Click "Create bug" to create the bug and open its detail page.
Or click "Make template" to open a bookmarkable template page showing the form values, with a
link back to the prefilled form.

The bug opens in the UNCONFIRMED status.
See the [bug lifecycle](lifecycle.md) for statuses and transitions.
