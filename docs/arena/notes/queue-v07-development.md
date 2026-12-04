# Release queue v07 implementation

## Working brief
Engineer reviewing releases throughout the day → find a blocked release → assign an owner and save → return to the same useful queue on desktop or phone. Preserve all eight original records, search/status filters, CSV export, archive/undo with original status, local persistence, failed-write recovery, keyboard input and mobile context.

## Direction
The release ledger dominates the working area; a high-contrast ink review pane holds the selected release and keeps owner editing beside the deployment explanation. A compact eight-slot signal shows the real status of every release, while the amber Blocked filter makes the important exception discoverable. Service pictograms are original SVG paths, never external assets.

## Inspected references
- Linear Custom Views: https://linear.app/docs/custom-views — inspected the actual issue-view sidebar screenshot. Transfer: consistent alignment, distinct properties, and list context retained while the selected object is reviewed. Evidence: ../images/queue-v07-reference-linear.png.
- Vercel Managing Deployments: https://vercel.com/docs/deployments/managing-deployments — inspected the actual deployment status-filter screenshot. Transfer: compact visible state marks beside readable labels and controls adjacent to the list. Evidence: ../images/queue-v07-reference-vercel.png.
- Existing v05: used selection, owner edit and save before implementation. Evidence: ../images/queue-v07-baseline-desktop.png.

## Competing compositions
- Ledger + ink review pane: new candidate index.html.
- Grouped card board + light review pane: queue-v07-route-board.html. Same original records and working controls. This is a development preview, not the delivered candidate.

## Provenance
- Implementation began: 2026-12-04T04:45:18Z (remote UTC command output).
- Source: docs/arena/candidates/queue-productive-ui-v05-1/index.html.
- Destination: docs/arena/candidates/queue-productive-ui-v07-1/index.html.
- Runtime observed: Playwright 1.65.2; Chrome 152.0.7977.82; Linux; browser executable /opt/google/chrome/chrome.
- Model and reasoning metadata are left to the parent runtime record; this is an unpaired implementation pass and does not assign evaluation scores.
- No modifications to the original, baseline, evaluator, historical runs or shared reports; no commit or push.

## Composition decision
Both routes were rendered at 1440 × 900 and exercised by choosing Blocked and Billing worker retry. The ledger was selected: it preserves aligned scanning of all eight records and gives the active object a stronger visual focus. The grouped board makes status clusters prominent but splits the scan into two columns and weakens the active-object hierarchy. Both share the same original records. First rendering: 2026-12-04T04:53:03.799Z.

## First rendering refinement
Reduced desktop top chrome from 152px to 130px, and moved owner/save immediately below the deployment note after the first rendered inspection. Phone list exposes six complete original records at 390 × 640 with 15px titles; precise measurements follow the final verification.

## Responsive-state repair
The continuity replay caught a transient list view when immediately resizing an open detail from desktop back to phone. The body now records whether detail is open, and the media query decides pane visibility directly; desktop list scroll recording remains active. This removes a viewport-event timing dependency without adding state or infrastructure.

The follow-up resize replay exposed scroll clamping: the desktop fits all records, so the browser resets scrollTop to zero. Scroll capture now updates only when the list is scrollable; a useful mobile position survives a temporary larger viewport. Focus return also keeps its selected record visible.

## Initial implementation verification

- All 15 implementation scenarios passed; no browser script errors. The final combined results are in queue-v07-verification.json; the original intermediate results remain in the first/second/third files. Repeat with: node docs/arena/notes/queue-v07-verify.mjs.
- auditInterface found zero findings in desktop, phone and narrow default/blocked states, plus desktop storage-failure state (seven states).
- Successful owner assignment persists after reload; search, all filters, empty recovery, drafts, next/previous, archive/undo/restore status fidelity, CSV download, actual failed writes and retries, keyboard-only assignment, IME guard, phone Back/Forward, scroll, responsive transitions and short viewport saving were exercised.
- Final screenshots were inspected at normal size. The two alternate compositions were also inspected as thumbnails in ../images/queue-v07-route-comparison.png.
- Required repository check python3 scripts/check.py was run and stopped on docs/index.html: broken link assets/queue-feature.jpg; that landing asset is outside this implementation scope and was reported to the parent.

### Matched workspace measurement

Selector: workspace #queue, records .record, primary text .record strong; fresh state, selected REL-108, scroll 0, browser zoom 100%, device scale 1. Clipped geometry and 5x5 pointer-hit sampling; visual paint inspected separately from screenshots.

| Viewport | v05 list height | v07 list height | v05 full records | v07 full records | v07 title size | v07 overflow |
|---|---:|---:|---:|---:|---:|---:|
| 1440 x 900 | 663px | 693px | 8 | 8 | 16px | 0px |
| 390 x 640 | 463px | 480px | 5 | 6 | 15px | 0px |
| 320 x 640 | 463px | 480px | 5 | 6 | 15px | 0px |

### Timing and runtime

- Final workflow replay: 2026-12-04T05:00:52.570Z → 2026-12-04T05:00:59.472Z (6.902 seconds).
- First remote inspection → final verification completion: 2026-12-04T04:45:18Z → 2026-12-04T05:00:59.472Z (941.472 seconds).
- Runtime: {"node": "v24.15.0", "platform": "linux", "playwright": "1.65.2", "browser": "152.0.7977.82"}.
- This is an unpaired implementation; the parent records independent Arena evaluation and any exposed model/effort metadata.

## Independent review and release replay

The initial timed implementation above was followed by parent repairs for the reviewer-observed narrow archive/Undo feedback and repeat-save obstruction. The final maintained verifier contains **17 scenarios**, eight interface audits and zero page errors. The original 11-check Arena evaluator is also replayed against the final artifact. Additional review and repair time is recorded separately from the initial941.472-second implementation. [Independent findings and retests](../../reviews/v07/flagship-review.md).

## Linux CI refinement

The first GitHub Actions run exposed10 px of overflow at320×640 with DejaVu Sans. Four nowrap filter items required321.16 px; the standard local font required302 px. The narrow layout reduces gaps and count padding, bringing the DejaVu requirement to301.16 px while preserving all labels,12 px text and44 px controls. The new fallback-font scenario covers320×568 and320×640.

A rapid keyboard sequence also exposed a delayed row-focus callback: it could run after the person had already advanced to Owner or Save. Row focus now happens immediately after the synchronous list render. The maintained keyboard path verifies that the next frame preserves the intended control. Final Chromium159 replay passed17 scenarios and8 audits with no errors; the original11-check evaluator also passed. [Actual narrow-font capture](../images/queue-v07-narrow-ci-font.png).
