# Crumb pickup counter

The starting page was exercised on a 320 × 480 browser with two Alex Chen orders. Its whole-order button completed CR-103 and the saved record reopened with both lines collected. I compared two small ticket sketches and chose the one with a separate count at the left of the product. The product and pencil open its ordered quantity. The pickup button to the right records a handoff. The perforated bottom edge separates whole-order collection. The all-day strip uses original local bakery illustrations and counts the full batch, independent of the search results.

## Implementation

The entry is candidate/index.html. candidate/app.js owns the batch, filters, quantity editing, transfer and last pickup. candidate/counter.css, rye.svg, bun.svg and tart.svg supply the presentation. The provided orders.json and TASK.md remain unchanged. HTTP loads orders.json. Direct file opening uses the same sample embedded in the page. A saved crumb_pickup_v1 batch takes priority. A separate local record stores only the most recent pickup change for undo or redo. Corrections leave pickup history intact. An order quantity can reach zero if nothing has been handed out. Opening a new batch replaces the local history.

## Checks and scope

I used installed Playwright, Chrome, axe and the supplied rendered checks, with temporary loopback HTTP and a separate direct-file check. In the walkthrough two buns taken from CR-103 changed the day total from 13 to 11 while both Alex orders stayed outstanding. Tests exercised keyboard and touch, overpickup and invalid edits, corrected quantities, repeat and whole pickups, undo after reload, failed storage writes and retry, filtered native JSON download, two fresh browser contexts carrying on, malformed import and cancellation. Comparisons used whole records including extra fields and Unicode. Original input, sketches, first failure, checks and screenshots are outside candidate/.

This is a single-browser counter with manual JSON transfer. History stays local. The direct-file sample is a snapshot. Browser tests used emulated touch in Chrome. No independent reviewer was used under the single-builder constraint.

Final checks reported no axe violations on initial, open pickup, partial and refused-edit views. The rendered audit found zero issues for initial and pickup stages on all three requested sizes, including both 200% text modes. I shortened the search prompt, aligned visible and spoken labels, enlarged the edit target and reflowed narrow enlarged content. Browsers and loopback servers closed.

## Timing

2026-12-12T11:56:58.374Z to 2026-12-12T12:06:55.007Z · 596.633 seconds. Soft target 600 seconds. Overrun 0 seconds. Remote Node UTC elapsed wall seconds, before opening task and guide through tests and builder report. Includes waits and tool retries. Coordinator staged task, guide and metadata before timing. Coordinator sent one infrastructure notice. No external workers or reviewers. One invalid command yield parameter retried. No process slot refusal in this run. All waits included. Generation fields are unavailable.
