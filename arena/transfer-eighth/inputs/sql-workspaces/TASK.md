# Named SQL workspaces

I investigate local workshop bookings in Sqlime. Let me keep named query drafts, switch between them without losing my edits, and reopen or hand the complete work to someone else to continue querying the same database.

Extend the supplied complete Sqlime application in product/. Open the supplied workshop.sqlite and workshop.sql through the original app first. Keep its actual SQL editor, selection-based execution, shortcuts, database schema, table results, file loading and settings. Use that existing editor for the new feature. The source and bundled SQLite runtime licenses must remain.

Let me create several named queries from the text currently in the editor, including a query I have not run. Rename a query, attach a note that can contain multiple lines, switch queries, and remove one with a way to undo the removal. Each query keeps its own current text and note through ordinary switching. Keep my current selection and working database locally so I can close and reopen the app. Saving a query or switching it must not silently run SQL or overwrite another draft.

Export the entire editable workspace as JSON, including all query drafts, names and notes, current query and the current database with its tables, views and committed data changes. Open that real file in a clean browser and continue using Sqlime's own query execution. Provide a separate UTF-8 .sql download of the selected query's actual current text. Filters or a selected query must not narrow the full-workspace export.

Use the fictional fixtures supplied here. No account, remote database, GitHub write or runtime network service is needed. Make the new workflow usable by keyboard and touch at desktop, 390 px and 320 px while keeping the recognizable original application and its useful native operations.

The original narrow layout hides the file toolbar. An uploaded database exists only in the original app's memory; the new saved workspace must retain the current database for reopening. For this shared starting environment, fixtures are also inside product/fixtures/: open product/#fixtures/workshop.sqlite or product/#fixtures/workshop.sql. The original settings page is product/settings.html. For the completed site these paths are site/#fixtures/workshop.sqlite, site/#fixtures/workshop.sql and site/settings.html. The ordinary site/index.html entry without a source-file fragment is the return path for the new saved workspace. Preserve both fixture files inside site/fixtures/.
