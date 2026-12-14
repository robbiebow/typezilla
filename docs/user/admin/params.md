# Admin parameters

Admin parameters control core behavior of Typezilla. Admins edit parameters on the
[params page](/admin/params). You need admin access to view or change this page.

## Panels

The page renders one panel per entry in the parameter registry, in this order:

| Panel           |
| --------------- |
| Core            |
| General         |
| Admin           |
| Auth            |
| Attachment      |
| BugChange       |
| BugFields       |
| DependencyGraph |
| GroupSecurity   |
| LDAP            |
| RADIUS          |
| MTA             |
| Query           |
| ShadowDB        |
| Memcached       |
| UserMatch       |
| Advanced        |

Each panel lists the parameters that belong to it. Parameters under the same panel share
a category of behavior; see the panel table above for the full set of panels.

## Edit and save a parameter

1. Open the [params page](/admin/params).
2. Find the parameter you want to change in its panel.
3. Adjust the value: a boolean parameter shows a checkbox; every other parameter shows a
   text input.
4. Select Save.

Saving sends a `PUT` request to `/rest/param/:name` with the new value. The web
form converts an unchecked checkbox to `'0'` (an unchecked checkbox submits no
value), so the API receives `'0'`. Checking the box saves `'1'`; other
parameters are saved as the text you entered.

## Related pages

- [Users](users.md)
