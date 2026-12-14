# Clone a bug

Clone a bug to start a new one from an existing bug's contents.

## Clone via the query parameter

1. Open the [new bug form](/bugs/new).
2. Add `cloned_bug_id=<id>` to the URL, replacing `<id>` with the source bug's ID.

For example: `/bugs/new?cloned_bug_id=42`.

The form prefills from the source bug: product, component, version, summary, description,
hardware, OS, keywords, CC, depends on, and blocks.

## Edit and submit the clone

1. Review and edit the prefilled values.
2. Click "Create bug" to create the new bug.

The clone is a new bug. Changes to the clone do not affect the source bug.

The bug detail page has no dedicated "Clone" button.
Clone via the `cloned_bug_id` parameter.
