# Release queue — everyday use

**Task:** inspect a blocked release, assign its owner, save, and continue through the same useful queue on desktop and phone.

**Preserved:** all eight original records and their order; the light list/detail identity; full titles, services, owners and statuses; search, filters, archive, restore, Undo, CSV, durable owner saves, focus and queue position.

**Chosen direction:** retain aligned rows and the contextual pane. Desktop statuses are direct counted controls. Phone records put ID/service, owner and state on one shared metadata line. The phone detail starts with Back and the current result scope; previous/next navigate that same scope. Archive shares the selected record’s metadata row.

**Continuity:** owner drafts persist for this tab’s session, including reload; the saved owner changes only after Save succeeds. Unsaved rows are marked, and Discard restores the saved value. Success and retry feedback sit beside their controls. Archive/Undo feedback stays in the queue’s layout.

**Observed gain:** moving from Billing to the next blocked release uses one navigation action instead of Back plus Open. At 390 × 640, the owner input moved from y=365.84 to y=273.80, and fully visible queue records increased from four to five. These are measured geometry and action counts.

**Checked:** desktop/phone assignment and reload; scope navigation and endpoints; draft return/reload/discard; filtered search and empty recovery; archive/Undo/restore including failed Undo and reload; failed save/retry; CSV with all eight records; keyboard focus and synthetic composition Enter; 390 × 420 controls; 320 px layout; long mixed-script content; 200% text enlargement; direct file opening. The browser suite and focused checks passed with no browser errors or audit findings.

**Run:** open `index.html` directly, or serve this directory. `node verify.mjs` replays the main flow with installed Playwright. Matched desktop and phone views are in `screenshots/`. Exact timing, chapter reads, and check details are in `run.json`.

**Next opportunity:** investigate a repeated real-user queue session before adding another capability; the current scope navigation and draft continuity are complete.
