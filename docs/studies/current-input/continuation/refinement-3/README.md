# Volunteer scheduler — refinement 3

[Open app](app/) · [Matched evidence and replay](../../refinement-3-evidence/README.md)

The short editor scrolls its title with the fields while keeping Close and Save available. At 390 × 400 with doubled computed text, the scrolling region grows from 175 px to 296 px.

Schedule times use the browser’s locale alongside the native time editor. Data and CSV retain HH:mm values. The actual en-US and en-GB runs passed. At 320 px with doubled text, time moves above the full-width session title; AM/PM also doubles from 12 px to 24 px.

The final replay recovered an unfinished title and multiline note with a blank end time, saved it, resolved a timing conflict through the suggested slot, preserved six sessions in CSV and HTML downloads, rendered the exported HTML on a phone viewport, and used Undo. [Observed results](../../refinement-3-evidence/runs/20261205T022602Z/results.json).
