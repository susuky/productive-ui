# Evidence and provenance — cold review 8

## Provenance

- Reviewer: independent AI agent, fresh context for the review.
- Task: WebCodex ll1 task `1214cc40ec59459d9398ea927fad13c1`.
- Project: `/home/nvidia/ping/productive-ui`.
- Anonymous prepared MEND copies: `.artifacts/mend-seventh-cold/a/` and `b/`.
- Actual review entries: `http://127.0.0.1:36793/a/`, `http://127.0.0.1:36793/b/`.
- The MEND server ran inside the single bounded review worker and was closed at completion.
- Squoosh entry: `http://127.0.0.1:5914/`, pre-iteration-5 running build.
- Browser: Chromium 159.0.8154.6; Node v24.15.0; installed Playwright, no added dependencies.
- Independent browser contexts for A, B and Squoosh. MEND touch checks used separate mobile/touch contexts carrying the same persisted state.
- Viewports: 1440×900, 390×640, 320×568; relevant active short-height view at 390×400.
- Observation interval: 20:50:12–21:05:01 UTC on 2026-12-04.
- First verdict saved at 21:00:33 UTC before reading the rubric/references.
- Current Squoosh observations frozen at 21:02:46 UTC.
- Worker exited 0; browser and embedded server closed. No commits or product files changed.

## Exact consequential action sequence

### Matched MEND task, both A and B

1. Load desktop schedule; inspect first desktop frame.
2. Resize to 390×640; inspect first phone frame; open Edit Toasters & kettles.
3. A: click Move session to 11:30–12:45 (visually Move 11:30). B: expand Find another time, then click Move to 11:30–12:45.
4. Check Marta Silva. Resize active editor to 390×400. Save changes.
5. Return to 390×640. Click the Elliot overlap on Chairs. Keep the default Chairs choice and Save assignment. Lamps retains Priya.
6. Resize to 320×568. Expand Chairs Notes, then Edit notes. Set the note to “Oak stool ready; Sam collects at 13:15. Spare clamps in the blue crate.” Save.
7. Reload. Reopen the editor and verify the exact note. Undo after reload. Reopen note and verify the exact original: “Elliot will bring two clamps. Keep the oak stool for the 13:15 collection.”
8. Save the revised note again; reload; verify it in the note editor.
9. Open Export; download Shareable schedule (.html). Open Export again; download Spreadsheet (.csv).
10. Open each HTML file in a browser at 390×640; inspect its schedule and read both CSV outputs.
11. After first verdict: reload at 320×568; Tab through logo → Undo → Export → filter → Overlaps → Notes → Edit Clothes; Enter opens the editor.
12. Set Ends to 09:00 while Starts is 10:00; click Save. The editor stays open with “Choose an end time after the start time.” and focused end input. Escape closes it and returns focus to Edit Clothes.
13. In a mobile/touch browser context at 390×640, tap Notes and the note edit target; verify the persisted note; tap Cancel.

### Squoosh

1. At 1440×900, click the included 2.8 MB photo example.
2. Select MozJPEG on the left and WebP on the right, both initially quality75.
3. Click the zoom percentage, enter100 and Enter. Drag image from (850,400) to (980,460).
4. Open right Edit, change to390×640, expand WebP settings, enter quality60 and Tab.
5. Collapse WebP settings; download full-size WebP. Reopen settings, open Edit, click Resize's visible label.
6. Enter Width1280 and Tab; aspect-preserved Height becomes857.
7. Inspect320×568 active Resize state,390×400 active state, and collapsed short state.
8. At320×568 with settings collapsed, drag the comparison divider down55px; download resized WebP.
9. Reopen the short390×400 settings, wait500ms, inspect; attempt scrollIntoView on Width and inspect again.
10. Return1440×900; verify zoom100 and pan; download left JPEG. Press Fit deliberately.
11. Open all three downloaded image files in browser; verify natural dimensions and successful decoding.
12. After first verdict: keyboard-change the divider; edit zoom to125 through Enter/Tab.
13. At390×400, pointer attempt on Edit is intercepted by the output region. Use keyboard activation, focus Width and Tab to Height; inspect the focused input being covered.

## Primary evidence selection

| Evidence | Consequence |
|---|---|
| a-phone-edit.png / b-phone-edit.png / b-phone-find-time.png | Direct move versus an extra discovery step |
| a-short-active.png / b-short-active.png | Save remains reachable; selected volunteer visibility differs |
| a-phone-resolve.png / b-phone-resolve.png | Real overlap choice with remaining assignment visible |
| a-320-notes.png / b-320-notes.png | Large note edit surface versus separate pencil |
| a-invalid-time.png / b-invalid-time.png | Inline error, focused correction, unsaved invalid state |
| a-export-opened.png / b-export-opened.png | Actual shared HTML rendered on phone |
| s-desktop-detail.jpg / s-return-desktop-preserved.jpg | Intentional detail inspection preserved |
| s-phone-quality60.jpg / s-320-resize-active.jpg | Real quality/resize controls and resulting size |
| s-short-active-settled.jpg / s-short-width-scrolled.jpg | Form remains inaccessible after settling/scroll attempt |
| s-short-keyboard-height.jpg | Focus reaches a field fully hidden by the fixed output strip |
| s-320-divider-moved.jpg | Actual phone comparison interaction |
| s-desktop-fit-final.jpg / s-webp-q60-1280.webp | Final comparison and actual usable downloaded image |

Every listed screenshot was opened with view_image and inspected by the reviewer.

## Actual downloads

| Local filename | Bytes | Verified content |
|---|---:|---|
| a-mend-saturday-rota.html | 2,261 | Six sessions, final times/volunteers/note; opened in browser |
| b-mend-saturday-rota.html | 2,261 | Same matched result; opened in browser |
| a-mend-saturday-rota.csv | 975 | Header + six session rows; exact final fields |
| b-mend-saturday-rota.csv | 975 | Same matched result |
| s-jpeg-q75-full.jpg | 862,478 | Decoded3872×2592 |
| s-webp-q60-full.webp | 509,042 | Decoded3872×2592 |
| s-webp-q60-1280.webp | 96,392 | Decoded1280×857; actual file also viewed |

The download listener also retained the browser's default s-photo.jpg/s-photo.webp filenames. The descriptive names above identify the reviewed outputs.

## Errors and unsuccessful actions

The three instrumented product pages recorded zero page errors, console errors or HTTP errors. Exported HTML and image files decoded/read successfully in the browser.

The action log preserves three unsuccessful attempts:
- Initial MEND locator used the exact name Edit; the actual accessible name includes its session. Corrected to Edit Toasters & kettles.
- Squoosh's styled Resize thumb intercepted a direct native-checkbox click. Clicking its visible Resize label worked.
- In the actual390×400 failure state, the fixed output download artwork intercepted Edit. Keyboard activation reached the controls, but the focused field remained covered.

The first two are selector/control-target adjustments. The third is part of the observed product defect.

## Replay

- [replay-worker.cjs](replay-worker.cjs): bounded worker, embedded ephemeral MEND HTTP server, isolated contexts, screenshots, page-error and download recording.
- [replay.jsonl](replay.jsonl): actual chronological action stream, including unsuccessful attempts and corrections.
- [events.jsonl](events.jsonl): screenshot/download/error events, outcome records and environment.
- [replay.cjs](replay.cjs): reruns the recorded stream into a new `replay-output/` subdirectory.

From the repository root:

```bash
node docs/reviews/v08/polish-cold-8/replay.cjs
```

To replay against the archived Squoosh baseline at a different local URL:

```bash
COLD8_SQUOOSH_URL=http://127.0.0.1:BASELINE_PORT/ node docs/reviews/v08/polish-cold-8/replay.cjs
```

The replay uses the existing Playwright installation and the prepared anonymous MEND copies. It starts/closes its own MEND server. Replaying against a later Squoosh build creates a new observation; this review's frozen files and scores remain unchanged.

## References used after the blind verdict

- [Design rubric](../../../design-quality-rubric.md): ten criteria,0–5 each, total multiplied by2.
- [Apple HIG Layout](https://developer.apple.com/design/human-interface-guidelines/layout): visual hierarchy/grouping and adapting to available width/height.
- [W3C Understanding Reflow](https://www.w3.org/WAI/WCAG22/Understanding/reflow): reachable content/controls and fixed-region obstruction.

Reference scope and its effect on scores are recorded in criterion-ledger.md.
