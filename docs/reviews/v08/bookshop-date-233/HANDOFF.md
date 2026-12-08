# Bookshop candidate 233 — integration handoff

## Outcome

The final candidate passed all nine native workflow groups in `native-2` and all 12 matched layout states in `layout-3`. The final layout was visually inspected at 320 pixels with 200% text, at 390 pixels, and on desktop. The date logic passed before the layout follow-up and remained frozen during that follow-up.

## Final five shipping files

Use the five files in `evidence/v08/bookshop-date-233/source/`:

1. `app.js`
2. `owner-config.js`
3. `evolution.css`
4. `index.html`
5. `sw.js`

The same final files are in `.artifacts/bookshop-date-233/candidate/refinement-18/`. The exact patch against the unchanged shipping source is `evidence/v08/bookshop-date-233/source.patch`. Original source is retained in `source-before/`. The five-file source used for the first successful date run is retained separately in `native-1/source/`.

Canonical source, Git staging and commits are left to the root integration.

## Resulting behavior

A structured `pickupSchedule` supplies visible business hours, weekday availability, the closing-time cutoff and the shop time zone. The original hours field now contains native weekday checkboxes and start/end time inputs in the existing settings dialog. The initial schedule is Tuesday through Sunday, 13:00–20:00, Asia/Taipei.

New reservations and explicit rescheduling reject closed days, past dates and today's date at or after closing. The chosen value stays in the field and its saved draft. The existing feedback area shows the reason and the submit control is disabled. Valid corrections restore the control.

Stored reservations and pickup snapshots remain unchanged when read, upgraded, imported or exported. An unchanged historical date still permits editing name, contact or notes. An explicit date change updates the pickup snapshot to match the current shop schedule.

The featured cover follows the source SVG view box or the uploaded image's natural ratio. The detail footer has four columns for its four existing controls. Narrow-screen horizontal spacing keeps those controls readable with enlarged text. No labels, explanation rows or extra navigation were added.

## Native verification

Run:

```sh
node docs/reviews/v08/bookshop-date-233/replay.mjs next-native-run
node docs/reviews/v08/bookshop-date-233/replay-layout.mjs next-layout-run
```

Each runner uses its own loopback port and the exact installed Chromium 1255 executable in headless mode. Native inputs, checkbox operations, keyboard actions, clicks, downloads and file import/export drive the product. DOM and IndexedDB evaluation read observations. Text-enlargement captures add a test-only root font-size of 200% while keeping viewport dimensions fixed.

### Final workflow run: native-2

- The baseline creates the contradictory Monday reservation through native input.
- The candidate preserves the entire existing workspace on upgrade.
- Monday 21 December 2026 is rejected and survives reopening without a date change. Sunday 20 December and Tuesday 22 December both complete successfully.
- New Monday rescheduling is blocked. A historical Monday remains editable without silently changing its date or original pickup snapshot.
- Tuesday 22 December at 19:59 permits same-day pickup; 20:00 rejects it, including a form already open at 19:59.
- At Taiwan midnight, a UTC browser with zh-TW locale advances its minimum date from 20 to 21 December and still rejects the closed Monday.
- Native owner edits to Monday-open/Tuesday-closed and 14:00–18:30 survive reopening. The public text, date availability, new receipts, explicit rescheduling and new cutoff all follow that schedule.
- Full export/import and same-browser offline reload retain reservations, catalogue entries, schedule and the chosen draft.
- A separate fresh context imports the complete ordinary224 native input through the UI and exports it. The entire JSON is equal except `exportedAt`: nine books, two reservations, and all three cover-media occurrences preserve their complete data URLs and metadata.

Evidence: `native-2/results.json`, `native-2/cleanup.json`, `native-2-process.log` and `native-2/screens/`.

### Final layout run: layout-3

Before and after each use 320×844, 390×844 and 1440×900, at both 100% and 200% text. All 12 states complete the original-cover download, close, focus restoration, add, edit and list actions. Candidate controls remain in one row, retain touch targets and stay within the viewport.

Matched captures are in `layout-3/screens/`. Useful pairs:

- `before-320-text100-shelf.jpg` / `after-320-text100-shelf.jpg`
- `before-1440-text100-detail.jpg` / `after-1440-text100-detail.jpg`
- `before-320-text200-detail.jpg` / `after-320-text200-detail.jpg`
- `before-320-text200-shelf.jpg` / `after-320-text200-shelf.jpg`

Evidence: `layout-3/results.json`, `layout-3/cleanup.json` and `layout-3-process.log`.

## Preserved iteration record

- `native-1`: all nine original date/data workflow groups passed before the layout follow-up.
- `layout-1`: the initial runner stopped after the first baseline captures because Playwright Locator has no `isFocused()` method. Its original runner and failure remain. The focus observation was corrected to a read-only active-element comparison.
- `layout-2`: all 12 interaction states passed, but visual review found the enlarged primary label stacked vertically at 320 pixels. The original results, screenshots and CSS remain.
- `layout-3`: narrow horizontal spacing corrected the enlarged label; all 12 states passed and the actual images were inspected.
- `native-2`: all nine workflow groups passed again against the final five-file candidate.

All runs close their owned contexts, browser and server in `finally`; the final workflow run closed seven contexts and the final layout run closed 12. The managed worker shutdown is recorded separately in `evidence/v08/bookshop-date-233/worker-cleanup.json`.
