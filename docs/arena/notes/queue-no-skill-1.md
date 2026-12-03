# Release queue — run notes

## Changes

- Replaced the introductory banner with a compact queue. All eight original records fit on the 1440 × 900 desktop; status, service, ID, and owner are visible in each row.
- Added a blocked-count shortcut, readable status badges, explicit empty results, and search by release ID as well as title/service.
- Phone uses a full-height queue and a separate detail view. Back and Escape retain the search, status, selected release, and queue scroll position.
- Owner changes persist in localStorage. Draft owner selections remain available when switching releases. Save state is announced in the form.
- Archive and Restore retain the previous release status. Undo restores the exact preceding record, including its blocked status and owner.
- Added keyboard focus transfer into details, arrow navigation through the desktop queue, and Escape to return. CSV still exports all eight records with quoted fields.
- All assets and application code are local in index.html.

## Actions exercised

Used the original app in Chrome before editing: filtered Blocked, opened Billing worker retry, changed its owner, saved, reloaded, archived, and used Undo. Confirmed that the original lost the saved owner on reload and restored a blocked release as Ready. Inspected the original 390 × 640 queue position (starting at y = 392.5).

Ran the updated app with installed Playwright and Chrome at 1440 × 900 and 390 × 640:

- Eight initial records; three Blocked results.
- Assigned Billing worker retry to Mina, saved, reloaded, and verified Mina persisted.
- Archived it, verified the blocked list decreased to two, used Undo, and verified Blocked was retained.
- Opened Archived, restored the release, and verified it returned to Blocked.
- Searched by REL-107 and verified one result; downloaded CSV and checked its header plus all eight records.
- On mobile, searched Billing under Blocked, opened details, saved a new owner, returned, and verified Billing + Blocked + the matching result were retained.
- Navigated desktop with Enter, Tab, native select typing, Enter to save, Escape, and ArrowDown.
- On mobile, scrolled the queue to 180 px, opened Warehouse reconciliation, pressed Escape, and verified the same 180 px scroll position.
- Tested unmatched search and Clear filters, including removal of stale detail content and recovery of all eight records.
- Verified no horizontal overflow at either requested size, all eight desktop rows fit in the viewport, and the exercised application emitted no JavaScript page errors.
- Visually inspected desktop and mobile screenshots. Test browser storage was cleared afterward; original seed records remain intact.

Screenshots: desktop.png, mobile.png, mobile-detail.png.
