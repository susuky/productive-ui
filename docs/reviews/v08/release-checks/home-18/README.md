# HOME18 — measured result and return to the gallery

Frozen: 2026-12-05T07:18:36.466110+00:00

## Delivered

The existing hero description now presents the documented **4 → 8 complete conversations visible** result and links directly to its comparison. The metric says which 1440 × 900 inbox measurement it describes. It replaces the former generic supporting sentence within the existing hero area.

Margin and Afterimage now provide a visible **Productive UI gallery** link in their existing footers. Margin replaces two decorative footer sentences; Afterimage replaces the duplicate footer programme link while its programme navigation remains available. No new permanent utility row was added.

Five current source files changed: docs/index.html, docs/home.css, docs/studies/margin/index.html, docs/studies/margin/v08.css, and docs/studies/festival/index.html. The before/ and after/ snapshots and source.patch preserve the matched source state. The Festival CSS snapshot is included for context and is unchanged.

## Evidence and measured outcomes

| Viewport | Metric bottom | Working product bottom | Installation + links bottom |
| --- | ---: | ---: | ---: |
| 1440 × 1000 | 502.59 px | 677 px | 677 px |
| 390 × 844 | 276.41 px | 563.75 px | 686.53 px |
| 320 × 700 | 242.16 px | 448.50 px | 563.28 px |

All three first views show positive painted bounds for the metric, working product, command, and existing installation links. Document width equals viewport width. The desktop elements also fit within 900 px height. The metric uses the measured inbox results already recorded in docs/results.md at 2026-12-04T12:32:03.134Z.

Matched screenshots are in evidence/v08/ordinary-repairs-17/:

- HOME18-before-1440.png, HOME18-before-390.png, HOME18-before-320.png
- HOME18-current-1440.png, HOME18-current-390.png, HOME18-current-320.png
- HOME18-Margin-before-footer.png / HOME18-Margin-after-footer.png
- HOME18-Afterimage-before-footer.png / HOME18-Afterimage-after-footer.png
- HOME18-Margin-returned-saved.png, HOME18-Afterimage-returned-saved.png
- HOME18-Margin-320-footer.png, HOME18-Afterimage-320-footer.png
- HOME18-Margin-text200-footer.png, HOME18-Afterimage-text200-footer.png
- HOME18-390x480-text200-proof.png, HOME18-390x480-text200-install-visible.png

The current desktop, 320 px, footer, and enlarged-text screenshots were visually inspected.

## Actual actions and continuity

A private browser saved **The Shape of a Quiet Day** in Margin, opened the reading list, and reloaded it. The same browser saved **The Shape of Everyday** and **Letters in Motion** in Afterimage, opened My day, and reloaded the two-screening plan with its 30-minute overlap. These records were created before the source edit.

After the edit, each product returned through its visible gallery link, selected its product tab, opened the working product, reopened its saved view, and reloaded. Reading-list count remained **1**; plan count remained **2**. Full serialized localStorage values before and after each round trip were equal. Source changes touch HTML and CSS only.

At 320 px and at 390 × 480 with independently doubled computed text, both gallery links had visible in-viewport rectangles and passed center-point hit testing. Margin's enlarged link was 26 px; Afterimage's was 24 px. Keyboard Enter reached /#work from both. No horizontal overflow occurred.

At 390 × 480 with independently doubled text, keyboard Enter on the installation button copied the exact command:

~~~sh
npx skills add "susuky/productive-ui#skill" --skill productive-ui
~~~

Clipboard contents were read and compared. The metric link reached /#compare-title by keyboard. The final install screenshot shows the focused copied button and command together.

## Probe corrections

All failed browser probes remain in the shared raw failed-probes.jsonl and commands.jsonl. Initial stale-cache captures named HOME18-after-* are retained and superseded by HOME18-current-*. After observing old stylesheet rules in an already open private context, the changed stylesheets received explicit revision URLs. Previously visited HTML was refreshed with browser cache disabled before continuity validation.

Locator corrections, a premature URL assertion after keyboard navigation, and the first keyboard-copy screenshot's prior scroll position are recorded in provenance.json. The corrected probes use actual accessible names, wait for the navigation destination, and explicitly scroll the control into view.

## Handoff

Scoped git diff --check passed. Browser page-error collection was empty through the final validated interaction. The existing 5840 server and ordinary user storage remained intact; all entered work used private contexts. No application data key, application JS, fixture, manifest, original benchmark app, or frozen Phase1 score was edited.

This is a concrete repair record. The original HOME17 score remains frozen. Parent handles publication and the next independent review.
