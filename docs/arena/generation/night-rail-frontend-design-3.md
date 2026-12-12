# Lantern Rail

Completed the first submission in `candidate/index.html`, `candidate/app.js`, `candidate/rail.css` and `candidate/bay.svg`. The fixture is unchanged. The desktop view pairs departures with a trip ticket. The small-screen view gives the ticket the full width after selection. Save trip persists both IDs separately under `lantern-rail-trip-v1`. Full timetable preserves the existing data, notes, filters and favorites.

Ran `node check.cjs` on a temporary loopback server with headless Chrome 152.0.7977.82. Mouse, touch and keyboard including Tab traversal passed at 1440 × 900, 390 × 640 and 320 × 480. Visually inspected renders and adjusted date spacing, favorite clearance and ticket height after the first pass. Final checks found no page-wide horizontal scrolling. Screenshots are beside this report, named choose, transfer, review, none and all followed by viewport width and .png.

M41, M43, M45 and M47 showed 5, 3, 2 and 0 connections. At 390 px every one of the ten valid trip exports matched the original service objects and expected transfer minutes. Tested invalidation, retaining compatible trains, no-connection recovery, save and reload, favorite changes and full export while filtered. All checks passed. Browser and server closed.

The coordinator staged the fixture, guidance and metadata. No implementation help, interruptions, failed checks or incomplete work. Host generation metrics were unavailable.

Remote UTC 2026-12-12T10:21:15Z to 2026-12-12T10:30:47Z, 572 seconds of 600. No overrun.
