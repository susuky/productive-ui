# Named SQL workspaces

Use the site's normal index after returning. The welcome screen links to workshop.sqlite. Opening a fixture fragment directly starts the supplied database. Use Save query to name the editor, then + New query to copy the full buffer or start blank. Search matches names, SQL and notes. On a phone, use the query name to switch and the adjacent ellipsis for Rename, Download .sql and Remove. Escape moves from SQL indentation mode to Run. Workspace handles JSON and the phone's native file toolbar.

## Design and evidence

The original app gave a clean vertical progression from the editor to Run and results. The compact tab strip in frame-0 lost the context of similarly named queries. Frame-1 retained the identifying note and query switcher. The final version uses a SQL comment marker for the note. On the shortest phone, the two Alex Lin rows and different email addresses now fit together. See before-320, first-320-active and final-320-active.

The editor, SQLite manager, command controller, schema and table printer remain in place. The source copy and original runtime notices remain available. The full local snapshot holds the committed main SQLite image and all editable drafts. This uses the browser's localStorage quota. An inline retry and workspace download remain available on write failure. Undo for removed queries lasts for the current session. Returning to the active draft restores the desktop SQL selection. Phone switching keeps the keyboard closed until the editor is tapped.

## Reproduction

Use Node with the installed Playwright and Chromium from this run directory. Each script serves the chosen product at a subpath on one loopback origin, blocks external requests and closes its server and browser in finally. Use a new output label for another run.

- base.mjs operated the supplied app with both fixture types before the changes. edit.log records extra breaks from reading browser-generated blocks with innerText. The editor now extracts actual newlines and inserts plain text.
- journey.mjs final operated the desktop with Tab, Escape, Enter, typing and native shortcuts, and both phones with taps and keyboard entry. test1.log records a mistaken expectation that Roster matched one item. It also matches the SQL reference confirmed_roster. Filtering on a unique note narrowed the same three drafts to one. The downloaded JSON and SQL are preserved as final-* files. final-journey.log includes the changes observed in independent contexts. Desktop made a second handoff.
- edges.mjs covered SQL selection, user-entered blank lines, transactions, write failure, retry, invalid import and Settings. entry.mjs checked the empty entry and a database change with an existing draft.
- look.mjs final ran the supplied rendered audit, axe on primary states and root-scaled and fixed-root text enlargement. First problems included the toolbar label role, small copy checkbox, disabled command contrast and insufficient result density. The final logs record the repaired states.
- regress.mjs ran the original suite unchanged. It assumes clearing two legacy query keys returns to an empty database. Its next case opened the newly retained workspace and stopped at Load demo. compat.mjs resets the new key in the test iframe between cases. The unchanged upstream assertions then passed 37 checks and failed 3 for the live public Gist, blocked by the offline route. GitHub writes in those tests were the upstream's in-browser mocks.
