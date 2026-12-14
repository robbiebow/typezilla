# Flag types

Use flag types to add categorized flags to bugs. Admins manage flag types on the
[flag types page](/admin/flag-types). Permissions are tiered: viewing the list
requires signing in; creating a flag type requires membership in the
`editbugs` group; changing an existing flag type requires an administrator.

## View the flag type list

1. Open the [flag types page](/admin/flag-types).
2. Review the table. Each row shows the flag type name, description, and active state.

## Create a flag type

1. Open the [flag types page](/admin/flag-types).
2. In the create form, enter a name.
3. Optionally enter a description.
4. Submit the form.

## Edit a flag type

1. Open the [flag types page](/admin/flag-types).
2. In the row you want to change, adjust the values in the row:
   - The number input sets the sortkey (display order).
   - The text input sets the ccList (list of users to be copied on the flag).
   - The checkbox enables requestees on the flag type.
3. Choose OK to save the changes.

The inputs have no visible labels; the sortkey input is a number, the ccList input is
text, and the requestee checkbox is a checkbox.

The isRequestable, isMultiplicable, targetBugs, targetAttachments, grant/request groups,
and inclusions/exclusions options are not exposed in the UI; use the API to set them.

## Related pages

- [Custom fields](custom-fields.md)
- [Keywords](keywords.md)
