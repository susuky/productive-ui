# Seed Library · baseline 2

Built the offline seed desk as one native static page. The working source is in candidate/index.html, style.css, garden.js, library.js and offline.js. The original lots.json remains the source of all six lots. Local handouts are stored as lot IDs and quantities. Remaining counts are derived from that history. A tab remembers its selection through a reload. A new search narrows the list and selects the first visible match if the prior lot drops out.

## Inputs read

- candidate/TASK.md, candidate/lots.json and this run's run.json.
- .artifacts/heldout-inputs/baseline/skills/productive-ui/SKILL.md. From its references directory I used the scope, storage, offline and export sections of frontend-engineering.md, viewport and enlargement sections of measure.md and form and completion sections of accessibility.md.
- WebCodex ll1 task instructions and tool descriptions. I queried locally installed fonts and module availability. Playwright, Chromium and axe-core came from the existing installation. I ran my own candidate code and inspected the generated test frames and downloaded CSV. No other candidate, scoring material, repository plans, history or external references were used.

## Design and repairs

I compared a specimen list with the packet on the right against a two-column collection with the packet first. I inspected both before and after issue on desktop and a narrow phone. The gallery clipped metadata and counts on the 320 px screen. I chose aligned counts, prominent variety names, original botanical plates, and a compact bottom work area on phones. The 390 px inventory initially required two pixels of scrolling. Reducing row height by one pixel brought all six rows into view, measuring 342 px of content in 342 px. On the short phone the list scrolls within 207 px and the quantity, handout and correction stay visible.

The first enlarged view ran Given and Left into each other and clipped the Undo button. Enlarged narrow layouts now label counts beneath each variety and reserve intrinsic action width. The first axe pass caught an export accessible name mismatch. The name now includes Export CSV. The final 320 px enlarged replay also removed a stranded final letter from the page heading by hiding the mark at very narrow text-relative widths.

## Checks actually run

I used an ephemeral loopback static HTTP server rooted in the candidate and headless Playwright Chromium, with inline test programs.

- 1440×900, 390×640, 320×480. Checked all six starting stocks, keyboard Tab and arrow selection of Brandywine and Enter to issue four. Switched using the edge of the first row and used the stepper to issue two Black Cherry. Exercised mobile taps. Rejected empty, zero, negative, fractional and over-stock entries, then depleted the 15 amaranth packets. Switched to lettuce, reloaded, undid amaranth, reloaded and undid Black Cherry. Asserted every lot's counts after each mutation.
- With only Oakleaf matching, downloaded the CSV and parsed it independently with Python csv.reader. All seven values for all six rows matched the source and expected movements including Oakleaf, red and 紅莧菜. Exercised empty results, Show all, lot ID lookup, simulated localStorage write failure, retained quantity and successful retry. My initial test deleted the native write function when restoring it. I corrected the test to restore the saved function and reran it successfully on all three sizes.
- Checked the accessibility tree, keyboard focus sequence, Escape in search, Shift+Tab, Space on Undo and arrow keys. Rendered axe checks in selected, submitted and invalid states returned zero violations at the three required sizes after the export repair. Scanned additional widths 358, 359, 800, 801, 990 and 991. Resized a live Dragon's Tongue quantity of nine across phone and desktop widths and back. Repeated issue and undo with computed fonts and numeric line heights doubled, both including and excluding the root. No measured horizontal excess remained in either mode at the three sizes. Checked the final enlarged short-phone paint and tapped Hand out.
- Two tabs made sequential edits to different varieties while preserving an in-progress quantity. Cleared normal browser cache, closed the persistent browser context and server, then launched the same Chromium profile offline at index.html with a query. Verified both edits, undid one, reloaded, emptied lettuce and exported all six rows. Also exercised offline reload at the directory entry.

## Remaining scope

Offline reopening requires a first connected load on localhost or HTTPS for the service worker. The inventory is local to a browser and installation path. Simultaneous writes at exactly the same moment in separate tabs were not exercised. Tests used Chromium with emulated phone viewports. A physical phone keyboard and a screen reader were not exercised. At double text size the short phone requires page scrolling and the search hint shortens visually. The full search label is available to accessibility tools.

## Timing

Measured **581.23 seconds** on the runner from the first command's date +%s.%N reading (1797055774.427007164) to this report-writing command's time.time() reading. This includes tool delays, design comparisons and tests. One combined file write exceeded the connector's argument limit and was split into two. No manual interruptions occurred. Host generation duration, usage and cost were unavailable and remain null.
