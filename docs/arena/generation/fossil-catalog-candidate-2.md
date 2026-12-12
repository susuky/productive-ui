# Fieldbook fossil catalog

Serve `candidate/index.html` through a static HTTP server. Native modules use only local files. The catalog retains the starter schema and storage key. The ordered list of tray IDs lives separately in `fieldbook-fossils-v1-tray`.

## Implementation

Search and group filters operate on eight original records. Rows show accession, species, locality and saved dimensions. Separate add and remove controls keep a teaching tray across searches and reloads. Its rows include both measurements and a calculated length-to-width ratio rounded to three decimals. Opening a tray record allows corrections and a return to comparison. Drafts survive switching records within the page. History shows prior and revised measurements and multiline notes. The tray JSON contains complete selected specimens. Catalog JSON includes all specimens and history.

Four original SVG group illustrations identify the groups. These are stylized drawings, not specimen-specific images or a physical scale. At 320 × 480 the chosen list fits two matching specimens and all three comparison values. The alternative with large paired plates took almost the entire height for two records. The desktop layout keeps the catalog beside the active record or tray. The phone layout uses one pane at a time.

## Actual checks

Ran `node candidate/selftest.mjs --layouts` for the alternative compositions and then the full interaction checks on local Chrome at 1440 × 900, 390 × 640 and 320 × 480. All three passed after refinement. Re-run from this directory with `node candidate/selftest.mjs`. The script starts an ephemeral loopback HTTP server. Screenshots are in `evidence/`.

- Added PF-2101 and PF-2103, filtered to Beacon and Bivalve, added PF-2102, searched to zero matches, parsed tray JSON, removed a pick and opened a record.
- Rejected zero length and negative width, cancelled, compared the full JSON against starter data. Saved decimals and a two-line note including literal angle brackets, verified before and after values, earlier history, unchanged neighbor, unchanged save and both downloads. Reloaded, checked two picks and revised measurement, removed all and reopened PF-2108 by keyboard.
- The first axe invocation required an explicit browser context. The first completed audit exposed a missing phone main heading, small units and root-enlargement overflow of 74 and 47 pixels. Preserved first enlarged frames. Adjusted heading levels, labels, type and header wrapping. The filled tray returned no axe violations or audit findings at the three sizes. Both 200% text modes reported zero document overflow at each size.
- Ran the added `--resume` branch separately. Preloaded a starter-compatible edited catalog, tapped into records, resumed a draft, simulated a rejected local write, verified intact stored data and reloaded successfully.

Drafts are session-only. JSON sharing is via file download. At 200% on the smallest phone, comparison needs vertical scrolling. No external services or independent review used.

## Timing

UTC 2026-12-12T08:46:46+00:00 through 2026-12-12T08:56:30+00:00 (584 seconds wall time). Includes reading, coding, failed first attempts, testing and remote waits. No interruption or pause. Native gpt-6.3-astra at max reasoning. No generation-only timing, cost or token readings available.
