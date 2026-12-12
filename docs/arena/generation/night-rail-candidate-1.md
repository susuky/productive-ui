# Lantern Rail

**Completed** · candidate/index.html · static HTTP

## Delivery

I changed candidate/index.html and candidate/app.js, added candidate/rail.css and an original candidate/night.svg, and kept candidate/TASK.md and candidate/timetable.json unchanged. The candidate is frozen. The checks directory contains the starter copy, direction, composition studies, test scripts, audit outputs and screenshots.

I chose the paired departures board over a vertical list with a side ticket so the onward times stay visible beside all four first trains. On a phone, the selected arrival stays with the second list and the saved ticket brings the times, dates and platforms together. Selection saves immediately to lantern-rail-v1-trip. The starter's timetable and favorites retain their original key. The information buttons open service notes.

## Evidence

I operated the original filters, favorites and export before making changes. I used Node, Playwright and Chrome 152.0.7977.82 headless with a temporary loopback server. Each session closed its browser and server. I ran mouse and keyboard tests at 1440 × 900 and touch tests at 390 × 640 and 320 × 480. The final journey passed at all three sizes.

- Matched the enabled choices for all four first trains against a hand-written list. M43 with S06 gives 11 minutes and is unavailable. M43 with S08 and M45 with S10 each give 12 minutes and work. M47 has no connection and offers an earlier train.
- Changed both legs, preserved a valid onward choice, cleared an invalid one, reopened a saved trip and tested incomplete reload. Parsed downloaded files and compared both complete M43 and S08 records and their transfer time to the source, and the entire filtered-view export to all ten original services with changed favorites.
- Tested S08's two-line note and Escape, both route filters, adding and removing favorites, original-key data, failed storage write, retry and reload.
- The first render put the first catchable departure below the short phone viewport. I kept the arrival in view and brought the eligible option into view with the prior train. Initial axe runs flagged heading order and accessible names. I repaired these and checked the same states again. The final nine state/size combinations had zero axe violations and zero rendered audit findings at ordinary size and both 200% text settings. The final b-prefixed captures and verify screenshots accompany the earlier a-prefixed results.
- Two early journey scripts assumed the wrong Tab position after closing a note and an unambiguous change selector. I fixed the scripts and reran the sequence.

## Limits

No known blocking defect in the tested flows. The short phone can show part of a preceding row just below the sticky transfer heading. The compact view uses the note dialog for onward service names after selection. I did not obtain a separate reviewer or run on physical phones. The coordinator provided staged inputs, metadata and assigned guide only. No implementation assistance or interruptions. Host generation metrics were unavailable.

## Timing

2026-12-12T10:49:41.646Z to 2026-12-12T10:59:24.330Z · 582.684 seconds of remote wall time, including reading, implementation, checks, waits and report preparation.
