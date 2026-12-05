# Final independent live-product review — cold review 11

Completed: 2026-12-05T00:24:51.426528+00:00

## Frozen first verdict

Frozen at: 2026-12-05T00:21:48.604066+00:00

First observations: 2026-12-05T00:06:34.482674+00:00. Both running products were operated before application source, previous review material, implementation READMEs or the original MEND baseline were read.

## Verdict

Both are tools I would use daily for the operated tasks. Neither is quite a world-class reference in this scope.

Squoosh preserves real image-working space through desktop, phone and short layouts and produces correct files. Its copy-settings toast covers the zoom toolbar, small phone adjustment targets remain delicate, and changing to phone closes the expanded resize editor.

MEND is coherent and practical. Editing, notes, unfinished drafts, replacement cover, reload, Undo and real exports work. The clearest defect is silent title truncation: a requested 112-character title becomes 100 characters and ends with “fo”.

| Product | Actual visual craft /100 | Task /100 | Interaction /100 | Adaptation /100 | Preservation /100 | Keyboard /100 |
|---|---:|---:|---:|---:|---:|---:|
| Squoosh | 93 | 100 | 95 | 97 | 100 | 98 |
| MEND | 95 | 95 | 95 | 96 | 97 | 97 |

Each criterion is independent. Every deduction appears in criterion-ledger.json.

## Completed live operations

Squoosh: fresh service-worker-enabled context; first-use offline-ready toast; supplied photo; MozJPEG quality 75 to 35; width 1200 with height 803; WebP; two actual encodings compared; width 900 with height 602 entered at 320x360; retained values through viewport changes; manual zoom/pan; panel toggles; explicit Fit; 100% portrait inspection and pan; keyboard divider and Tab sequence; actual offline import, encoding and download; AVIF portrait encoding.

MEND: six sessions/four volunteers with notes/history; ordinary title and note saved/reloaded/undone; long title and multiline notes entered, left, reopened and reloaded as drafts; long title truncation observed; revised long title saved; Elliot assigned to bike session; Priya kept on clothes session and Tom chosen as replacement cover on appliance session; overlaps reduced from 2 to 1 with 6/6 coverage; CSV and HTML downloaded; exported HTML opened and read as a document; quick-note draft retained; Enter to open, Tab/Enter to save and Escape focus return.

Both were operated at 1440x900, 390x640, 320x568, 390x400 and 320x360. MEND Save remains visible at the smallest size. Effective 200% desktop enlargement used a 720x450 CSS viewport at device scale 2, producing 1440x900 screenshots with reflow and reachable Save.

## Real files decoded

| File | Format | Dimensions | Bytes |
|---|---|---:|---:|
| photo-mozjpeg-q75.jpg | JPEG | 3872x2592 | 862478 |
| photo-mozjpeg-q35-1200.jpg | JPEG | 1200x803 | 55626 |
| photo-webp-q75-1200.webp | WebP | 1200x803 | 105814 |
| photo-webp-q75-900.webp | WebP | 900x602 | 67552 |
| device-screen-original.png | PNG | 706x1442 | 1622142 |
| device-screen-avif-q50.avif | AVIF | 706x1442 | 93630 |
| offline-reencoded-photo.jpg | JPEG | 3872x2592 | 861373 |

CSV contains six correct rows, replacement cover, multiline notes and remaining overlap. HTML renders the same schedule.

## Setup

Owned Chromium 143.0.7499.4 contexts; service workers allowed; no COOP/COEP bypass, server restart, application-source edits or integrity mechanism.

A direct Squoosh GET at 00:16:11 UTC lacked COOP/COEP headers; the controlled page reported crossOriginIsolated=false. This is a served-environment observation with no app deduction. JPEG, WebP, AVIF and offline encoding succeeded.

A root-font-size 200% injection left MEND body text at 15px. Those screenshots are not enlargement evidence; the effective 200% viewport/device-scale screenshots are.

Automation selector errors involving hidden toggle inputs, multiple dialogs, responsive controls and “Save assignment” changing to “Save assignments” were resolved using visible UI and are not product failures.

Raw screenshots, downloads, timestamped commands and observations are retained. This verdict is frozen before baseline comparison.


## Complete criterion deductions

### Squoosh

**Actual Visual Craft: 93/100.**

- −3: Copy-settings toast covers bottom-centre zoom controls. Evidence: screens/sq-two-encodings-desktop.png.
- −2: Thick comparison divider and opaque central puck obscure the area under inspection. Evidence: screens/sq-photo-desktop.png.
- −2: Quality values and numerical inputs are small and lightweight beside large headers on phone. Evidence: screens/sq-320x568-panel.png.

**Task Completion: 100/100.**

No deduction in the operated scope.


**Interaction: 95/100.**

- −3: The copy-settings toast makes immediate use of Fit/zoom require dismissal. Evidence: screens/sq-two-encodings-desktop.png.
- −2: Desktop-to-phone transition closes the expanded resize editor; dimensions persist but the editing context needs reopening. Evidence: ['screens/sq-webp-resize-desktop.png', 'screens/sq-390x640-settings.png'].

**Adaptation: 97/100.**

- −3: Phone quality number has a 54x24 box and its range input an 18-pixel box, delicate targets for frequent adjustments. Evidence: events.jsonl: sq_tab_sequence.

**Preservation: 100/100.**

No deduction in the operated scope.


**Keyboard: 98/100.**

- −2: Tab visits result summaries and downloads before the open settings fields, adding travel for repeated adjustments. Evidence: events.jsonl: sq_tab_sequence.


### MEND

**Actual Visual Craft: 95/100.**

- −3: Desktop notes and volunteer names are small against generous rows and larger headings; operational detail is underweighted. Evidence: screens/mend-first-desktop.png.
- −2: At 320 pixels, volunteer names and busy periods wrap into uneven stacks. Evidence: screens/mend-320x568-draft.png.

**Task Completion: 95/100.**

- −5: A 112-character title is silently capped at 100, cutting the final word. Evidence: events.jsonl: command 008.

**Interaction: 95/100.**

- −5: No visible title character limit or remaining count explains the cut-off input. Evidence: screens/mend-long-draft-390x640.png.

**Adaptation: 96/100.**

- −4: At 320x360 the long-title field consumes most of the editor body; time controls are partly visible and volunteers below the initial view. Save stays reachable, but assignment work requires internal scrolling. Evidence: screens/mend-320x360-draft.png.

**Preservation: 97/100.**

- −3: The final 12 attempted title characters never enter the draft. Accepted titles, multiline notes, quick-note drafts, assignments, reload and Undo preserve state. Evidence: events.jsonl: commands 008, 010 and 014.

**Keyboard: 97/100.**

- −3: The dialog and initially focused heading expose 'Edit session name' instead of the session identity, weakening assistive keyboard orientation. Evidence: events.jsonl: commands 005, 007 and 014.


## Post-freeze comparison with original MEND

The original app was first opened at 2026-12-05T00:22:45.236748+00:00, after the verdict freeze. It ran in another fresh isolated context. No source or previous review material was read.

I prefer refinement-1 for daily work. Its desktop overview fits all six populated sessions at 1440x900; the original places the sixth below the visible viewport. More consequentially, the refined editor retains unfinished title and note work. In the original I entered “Appliance repairs and careful collection handovers for neighbours” and “Unfinished baseline handover note for the tested kettle.” Closing the editor and reopening returned “Toasters & kettles” and “Bring the multimeter and spare fuses.” The unfinished input was gone. The corresponding refined-editor tests retained accepted title text and multiline notes across closing, reopening and reload.

The original exposes “Toasters & kettles” as the dialog's accessible name. The refinement exposes “Edit session name” through the heading's button label. The refinement should retain its editing affordance while restoring session identity to the dialog name.

Evidence: screens/mend-original-desktop.png, screens/mend-original-editor-phone.png, screens/mend-original-long-input-phone.png, screens/mend-original-draft-reopen-phone.png and events.jsonl commands baseline-001/baseline-002.

The independent scores and verdict remain unchanged after this comparison.

## Findings that matter most

### Squoosh

The strongest design decision is its handling of scarce vertical space. At 390x400 and 320x360, a compact codec/quality or resize strip remains beside a genuine view of the image. Width and height can be changed in that state. The 900x602 WebP download proves that this is an operating layout, not merely a favourable screenshot. The two encodings visibly differ, the file results update, and the explicit Fit control can return from a deliberate 100% panned view.

The main interruption is the copied-settings toast. It appears directly over the desktop zoom toolbar. The feedback belongs in an unobstructed location so the user can immediately inspect the copied result. The smaller remaining issues concern target size, a heavy comparison handle and preserving the active resize disclosure through a viewport change.

### MEND

The overview makes sessions, coverage, conflicts and useful notes easy to scan. The overlap resolver completes the staffing task without requiring a visit to several separate editors: it can keep Priya on one session, show available replacement cover for the other, and save the paired change. The resulting CSV and HTML preserve the same assignments and notes.

Draft persistence works in both the full editor and the quick-note route. The hidden title limit is therefore especially noticeable: the storage and recovery path is dependable, but the entry field silently rejects the final twelve characters of a longer title. Accepting the full text, or providing an explicit constraint before input is lost, is the concrete correction.

At the shortest viewport the long-title field is readable but takes much of the editor body. Save remains pinned and all later fields can be reached. A more compact resting state for that title would make switching from name work to volunteer assignment faster. At 320 pixels the two-column volunteer cards also create uneven name/availability wraps.

## Recommended correction order

1. MEND: stop silent title truncation.
2. MEND: give the session dialog its actual session identity as the accessible name.
3. Squoosh: relocate copied-settings feedback away from Fit and zoom.
4. MEND: reduce the long-title/volunteer-card cost in short layouts while keeping accepted text and reachable Save.
5. Squoosh: preserve active editing disclosure on viewport changes and enlarge the effective adjustment targets without adding a row.

## Evidence and method

This review used one captured remote Python/Playwright worker and owned Chromium contexts. The products were operated through normal rendered controls. DOM inspection was used to identify controls, read live values, measure boxes and inspect accessible names. Actual downloads were decoded with Pillow. The exported MEND HTML was opened as a document.

No application source, implementation README or other review directory was read at any point in this review. No application files, server configuration or real user data were changed. Only synthetic browser state and this evidence directory were written.

The initial root-font-size experiment did not enlarge MEND text because the observed body font remained 15px. The effective 200% screenshots use a 720x450 CSS viewport at DPR 2; they demonstrate reflow at enlarged desktop presentation, with Save within the viewport. They are not represented as a physical phone keyboard test.

Raw browser traces are squoosh-trace.zip, mend-trace.zip and mend-original-trace.zip. events.jsonl contains timestamped action scripts, result observations and screenshots. Downloads are retained in downloads/. provenance.json records the exact URLs, context setup, process, chronology and artifact inventory.
