# Edit a bug

Change a bug's fields from the bug detail page.

## Open the edit form

1. Open the bug detail page.
2. Scroll to the edit section on the page.

The edit form contains these fields:

- Product: changing the product resets the component, version, milestone, and custom fields,
  and reloads the new product's custom-field definitions.
- Component and version.
- Status: one of the statuses in the [bug lifecycle](lifecycle.md).
- Resolution: one of FIXED, INVALID, WONTFIX, DUPLICATE, or WORKSFORME. Changing the status or
  resolution does not submit the edit.
- Duplicate of: the ID of the original bug, used when a duplicate is closed.
- Update comment: a short comment recorded with the edit.
- Target milestone: the product's milestones, or no milestone.
- Assignee and QA contact: email addresses.
- Whiteboard: a free-form note.
- Custom fields applicable to the bug's product.
- Time tracking fields, for bugs you track time on.

## Save changes

Click "Save changes" to apply your edit. Nothing is submitted when you change the status or
resolution selects alone.

If the bug changed underneath you while you were editing it, the server rejects the edit with a
midair-collision response and the page shows a warning that the edit was not applied.
Review the page, then save again.
