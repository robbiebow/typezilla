"""Exercise the installed python-bugzilla API without emulating its transport."""

import io
import json
import sys

import bugzilla


operation, url = sys.argv[1:3]
client = bugzilla.Bugzilla(
    url=url,
    user="contract@x.io",
    password="password123",
    force_rest=True,
    cookiefile=None,
    tokenfile=None,
    use_creds=False,
    configpaths=[],
)

if operation == "login":
    result = {"logged_in": client.logged_in}
elif operation == "query":
    query = client.build_query(
        short_desc="first contract bug", include_fields=["id", "summary"]
    )
    result = [{"id": bug.id, "summary": bug.summary} for bug in client.query(query)]
elif operation == "create":
    created = client.createbug(
        product="Pcontract",
        component="Compcontract",
        version="vcontract",
        summary="created by python-bugzilla",
        description="created through the real Python client",
    )
    # createbug returns a Bug carrying only its id; fetch it to read summary.
    bug = client.getbug(created.id)
    result = {"id": bug.id, "summary": bug.summary}
elif operation == "update":
    client.update_bugs([1], client.build_update(summary="updated by python-bugzilla"))
    bug = client.getbug(1)
    result = {"id": bug.id, "summary": bug.summary}
elif operation == "attach":
    attachment_id = client.attachfile(
        [1],
        io.BytesIO(b"python-bugzilla attachment"),
        "python client attachment",
        file_name="python-client.txt",
        content_type="text/plain",
    )
    result = {"id": attachment_id}
else:
    raise ValueError(f"unknown operation: {operation}")

print(json.dumps(result))
