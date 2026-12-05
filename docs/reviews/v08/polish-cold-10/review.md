# Independent cold review 10 — MEND and Squoosh

## Decision

| App | Score | Daily use | World-class verdict for the operated scope |
|---|---:|---|---|
| MEND | **96 / 100** | Yes, for the six-session repair-café rota operated here. | **Yes.** The interaction and visual finish meet that bar for this small, populated single-day planner. Two modest discovery/density costs remain. |
| Squoosh refinement | **94 / 100** | Yes, for selecting, comparing, resizing, compressing and downloading images. | **Desktop and ordinary mobile: yes. Across the full tested viewport range: no.** Expanded settings leave an ineffective image preview in short viewports. |

These scores reward directly observed completion and finish. The deduction ledger below accounts for every missing point. The first qualitative verdict was frozen before any author claims, prior review, score or rubric was read.

**Strongest result:** both interfaces kept real work usable through edits, viewport changes and final output. MEND's conflict resolution is particularly well connected to its scheduling task. Squoosh's comparison, zoom, Fit, resize and encoded-download loop works as a coherent tool.

**Highest-priority improvement:** keep a useful image inspection area when Squoosh settings are expanded at 390×400 and 320×360.

## Scope, timing and independence

- Review start: **2026-12-04T22:31:06.765Z**.
- First verdict file created and frozen: **2026-12-04T22:46:03.739Z**. Its introductory minute is approximate; this file creation time and the event log are the exact record.
- Final interaction/provenance event: **2026-12-04T22:46:50.716Z**.
- Report finalization and browser/worker shutdown are recorded in `completion.json`.
- Runtime: Chromium **159.0.8154.6**, Node **v24.15.0**, Linux x64, Playwright.
- Two independent, fresh browser contexts, synthetic local work, accepting real downloads.
- App URLs: `http://127.0.0.1:5840/studies/repair-cafe/ninth/` and `http://127.0.0.1:5914/`.
- Viewports operated: **1440×900, 390×640, 320×568, 390×400, 320×360**.
- No author README, DECISIONS, test outcomes, previous reviews, diffs, scores or skill rubric were read during this review.
- The optional entered-work JSON fixture was not opened. MEND's actual rendered initial UI already contained six sessions, four volunteers, six covered sessions and two overlaps.
- The only post-freeze source access was saving delivered HTML, CSS and script responses for build provenance. No application file or Git state was changed.
- Captured `pageerror` and error-console entries: **0** across the two app pages.

The immutable first qualitative assessment is in `first-verdict.md`. Timestamped observations are in `events.jsonl`; retained Playwright failures are in `harness-errors.log`.

## Formal 100-point criterion ledger

| Observable criterion | Maximum | MEND earned | MEND evidence and deduction | Squoosh earned | Squoosh evidence and deduction |
|---|---:|---:|---|---:|---|
| Main object, immediate actions and first-glance clarity | 12 | 12 | Date, chronological sessions, participants, overlaps, row Edit and Export are immediately legible. Desktop/mobile first screens. | 11 | Image and upload/sample action dominate; working-state format and download are clear. **−1, S2:** first-launch offline toast covers two sample labels. |
| Composition, hierarchy and usable information density | 14 | 12 | Strong aligned time/session/volunteer hierarchy and compact mobile restructuring. **−2, M1:** the default six-session day requires scrolling to inspect the sixth session at 1440×900; long notes increase that cost. | 14 | Image is visually primary, settings dock to the edge, size and download stay adjacent, mobile divider changes orientation appropriately. Short-height preview deduction appears only in the responsive row. |
| Typography, identity and visual consistency | 12 | 12 | Green/cream palette, clear serif/sans hierarchy, restrained station colours and initials, coherent dialogs and exported HTML. | 12 | The delivered tool preserves its distinctive pink/blue identity while the dark editing surface gives the image precedence. Labels, selected controls and focus states are consistent. |
| Workflow navigation and task completion | 18 | 16 | Six covered sessions, assignments, two overlap strategies, time/title/notes edits, filtering and real outputs completed. **−2, M2:** title editing is behind a disclosure below the visible form at 320×568 while the title itself reads as a static heading. | 18 | Sample selection → format/quality → resize → visual comparison → zoom/pan → Fit → real download all completed. |
| Working-state feedback, preservation and recovery | 12 | 12 | Overlap count recalculates, availability is contextual, changes survive reload, Undo after reload removes only the last assignment addition, saved work remains intact. | 12 | Output size updates after encoding, dimensions stay paired, visible zoom state changes, keyboard Fit restores the full image, viewport resizing recalculates Fit. |
| Responsive ergonomics and constrained space | 14 | 14 | All five sizes operated. Notes collapse within the corresponding row. Short dialogs scroll their fields and preserve visible Save/Cancel. No horizontal overflow measured at 320×360. | 9 | Settings, width input, quality and download remain operable in all five sizes. **−5, S1:** fitted preview becomes a tiny thumbnail while short-screen settings are expanded, forcing a collapse/inspect/reopen cycle. |
| Keyboard access, focus and practiced controls | 10 | 10 | Enter opens editor, Tab traverses native time segments and controls, Space opens details, keyboard edits and Save work, Escape returns focus to the invoking Edit button. | 10 | Quality slider changed 60 → 60.1 using ArrowRight; resize width entered via keyboard; Fit activated with Enter; comparison slider moved 69 → 68 through arrow-key input. Accessible names and visible focus were inspected. |
| Real output correctness and reopenability | 8 | 8 | Two rounds of HTML/CSV downloads, HTML reopened in the browser, CSV parsed as six rows with actual edited values and no overlap entries. | 8 | Both downloaded WebP files fully decoded with Pillow as RGB at their intended dimensions. |
| **Total** | **100** | **96** | **M1 −2; M2 −2** | **94** | **S1 −5; S2 −1** |

Scores describe the delivered apps and the journeys above. The existing Squoosh identity is part of the delivered refinement; the report does not assign authorship to individual design elements.

## Completed journeys and actual outcomes

### MEND

The starting UI was already populated with six real runtime sessions. I changed the first session to **“Toasters, kettles & small kitchen repairs,” 09:15–10:00**, added Tom alongside Priya, and entered a long handover note about appliance checks, a red kettle and owner collection. The prior Priya overlap with the 10:00 clothes session disappeared immediately.

I then clicked the remaining Elliot overlap. The dialog stated **13:30–13:45, 15 minutes** and offered a clear “Keep Elliot on…” choice. I kept Elliot on the 12:30 chairs session. The lamps session retained Priya, and both sessions retained their times. The schedule reached **six covered sessions, zero overlaps**. This is the strongest interaction in MEND: the proposed resolution describes the actual operational decision.

I added Elliot to Bikes back on the road, temporarily added Priya to the final session, reloaded, and used Undo. Reload preserved the edited rota and Undo history. Undo removed Priya from the final session while retaining the preceding title, time, notes and assignment changes.

At **390×400**, I opened the details disclosure with the keyboard, renamed the clothes session to **“Clothes worth keeping & winter coat repairs,”** edited its handover note, and saved with Enter. A subsequent reload retained those values. Filtering to Marta showed the clothes and final sessions. The 320×360 editor kept Save entirely within the viewport, with measured bounds **x=150.94, y=296, width=132.06, height=44**.

Final plan:

| Time | Session | Volunteers |
|---|---|---|
| 09:15–10:00 | Toasters, kettles & small kitchen repairs | Priya Shah; Tom Bennett |
| 10:00–11:30 | Clothes worth keeping & winter coat repairs | Priya Shah; Marta Silva |
| 11:00–12:30 | Bikes back on the road | Tom Bennett; Elliot Green |
| 12:30–13:45 | Chairs, stools & small fixes | Elliot Green |
| 13:30–14:45 | Lamps & little electronics | Priya Shah |
| 14:45–16:00 | Last fixes & a second look | Tom Bennett; Marta Silva; Elliot Green |

Real downloads:

- `mend-final-schedule.html`: reopened as a file URL and visually inspected. It contains the final six sessions and long handover text.
- `mend-final-schedule.csv`: parsed with Python's CSV reader into six rows. Updated titles, time, assignments and notes match the final UI.
- `final-exports-decoded.json`: exact parsed final CSV rows and the second image decode result.
- Earlier export files remain alongside the final files, preserving the state before the second keyboard edit.

Important images: `mend-03-overlap-dialog.png`, `mend-07-390x640-notes.png`, `mend-12-390x400-keyboard-details.png`, `mend-13-320x360-edit.png`, `mend-14-320x360-long-notes.png`, `mend-17-final-html.png`, `mend-18-final-desktop.png`.

### Squoosh

I selected the actual **Large photo** sample. The source dimensions shown in Resize were **3872×2592**. I changed the output format from MozJPEG to **WebP**, enabled Resize through its visible label, set width **1280** with aspect ratio preserved, and set quality **60**. The height became **857**. The UI reported **96.4 kB** and a **97%** reduction.

The actual `photo-1280-q60.webp` download decoded fully in Pillow as **WEBP, RGB, 1280×857**. At 390×400 I focused the quality slider and pressed ArrowRight; it changed to **60.1**. At 320×360 I entered width **960** using the keyboard; height became **643**. I downloaded `photo-960-q60.1.webp` from that short viewport. It is **62,370 bytes** and decoded fully as **WEBP, RGB, 960×643**.

At desktop size I entered **100%** zoom, dragged the divider from the middle to the right, and panned the image. The screenshots show the intended change in the visible image region and comparison boundary, including the visibly lower detail on the resized output. Fit activated by keyboard returned to **21%**, showing the complete image. Changing viewport to 390×640 recalculated Fit to **9%**. Keyboard operation of the mobile comparison divider changed its accessible value from **69 to 68**.

Important images: `squoosh-05-webp-1280.png`, `squoosh-11-390x400-quality-keyboard.png`, `squoosh-14-320x360-resize-keyboard.png`, `squoosh-15-desktop-100pct.png`, `squoosh-16-compare-sweep.png`, `squoosh-17-pan.png`, `squoosh-18-keyboard-fit.png`, `squoosh-19-fit-resize-390.png`, `squoosh-20-keyboard-divider-mobile.png`.

## Findings with reproduction and proposed improvements

### S1 — Short expanded settings leave too little image to judge quality

**Priority: P2. Deduction: 5 points in responsive ergonomics.**

**Viewport:** 390×400 and 320×360.  
**Evidence:** `squoosh-10-390x400-settings.png`, `squoosh-11-390x400-quality-keyboard.png`, `squoosh-14-320x360-resize-keyboard.png`.

**Reproduce:**

1. Select Large photo.
2. Choose WebP, enable Resize, set width 1280 and quality 60.
3. Set viewport to 390×400; open the WebP settings panel.
4. At 320×360, open Edit and focus Width or Height.
5. Observe the fitted preview above the original-size strip.

The fitted image is roughly an **84×56-pixel thumbnail** in the 390×400 screenshot and roughly **46×31 pixels** in the 320×360 editing screenshot. Those are visual estimates from screenshots, not a separate geometry assertion. Format, quality, size and download all still work. The cost is specifically simultaneous inspection: quality changes are difficult to judge until settings are collapsed.

**Improve:** on short screens, combine original/output information into one compact footer region and reserve a useful minimum preview height, allowing the settings body to scroll in the remaining area. Keep one-step collapse/reopen and current 44-pixel download targets. A useful acceptance check is editing quality at 390×400 while still seeing enough of the image to distinguish the current quality change.

### S2 — First-launch offline notification covers sample labels

**Priority: P3. Deduction: 1 point in first-glance clarity.**

**Viewport:** 1440×900, fresh browser context.  
**Evidence:** `squoosh-01-desktop-first.png`.

**Reproduce:**

1. Open the app in a fresh context.
2. Observe the landing page while “Ready to work offline” is visible.
3. Inspect the labels of the central Artwork and Device screen samples.

The fixed notification overlaps those sample labels. The outside Large photo and SVG icon labels remain visible, and Dismiss is available. The result is a small first-use identification cost at the exact moment sample selection is offered.

**Improve:** anchor the notification in an unused corner or outside the sample-control region. Keep the message compact and avoid covering an available choice.

### M1 — The default six-session day does not fit the desktop overview

**Priority: P3. Deduction: 2 points in composition/density.**

**Viewport:** 1440×900.  
**Evidence:** `mend-01-desktop-first.png`, `mend-18-final-desktop.png`.

**Reproduce:**

1. Open the populated rota at 1440×900 and remain at the top.
2. Read the six-session count and scan the chronological list.
3. Scroll to see the final session; repeat after entering a long first-session note.

At the initial state, five sessions extend to the viewport bottom and the sixth is below it. Longer handover text further reduces the number visible. The layout is clear, but checking the full small day requires movement.

**Improve:** reclaim some desktop row padding while retaining 44-pixel action targets; keep longer notes optionally expandable in place. The acceptance target is a full overview of the six default sessions at 1440×900, with long notes remaining easy to inspect.

### M2 — Renaming a session has a hidden entry point in the editor

**Priority: P3. Deduction: 2 points in workflow navigation.**

**Viewport:** visible at desktop, most pronounced at 320×568.  
**Evidence:** `mend-02-desktop-edit.png`, `mend-10-320x568-keyboard-edit.png`, `mend-12-390x400-keyboard-details.png`.

**Reproduce:**

1. Open Edit for Clothes worth keeping at 320×568.
2. Try to locate the title-editing control from the visible dialog.
3. Scroll the form body, expand “Session details & notes,” then edit Title.

The title is prominent as a static heading; its actual field is in the collapsed lower section, which is initially below the visible form area at this viewport. I completed the edit successfully by keyboard. The cost is discovering the entry point for a normal rename.

**Improve:** provide an edit affordance on the existing title heading, or make the title field available from that same area. This can preserve the form's compact scheduling-first structure.

## Evidence handling and harness corrections

These probes are retained so test-harness mistakes are not misreported as application failures:

1. **Exact Edit selector:** the visible text is “Edit,” but the real accessible name includes the session title. An exact-name selector for only “Edit” timed out. After inspecting actual names, `Edit Toasters & kettles` worked.
2. **Custom Resize checkbox:** Playwright's direct checkbox click hit the visible custom thumb overlay. Clicking the actual “Resize” label toggled the feature and exposed working controls. No forced click was used.
3. **Dynamic Edit label:** after Resize is enabled, the button name becomes “Edit image, Resize enabled.” The next selector used that observed name.
4. **Panel animation:** an immediate narrow screenshot captured the panel mid-transition. The settled replacement `squoosh-09-320x568-settings-settled.png` is the evaluation evidence. Subsequent screenshots waited 400 ms.
5. **Zoom input stays editable:** Enter applied 100%, but the number input remained active. Expecting a summary button timed out. Actual visual zoom and input value confirmed the result; Tab and Fit completed the sequence.
6. **Large screenshots:** three 100% image PNGs exceeded the image-view tool's 1 MiB input limit. Their original PNGs are retained. Pillow produced JPEG quality-80 viewing copies of the same captures; those were visually inspected. No scene or layout was altered.
7. **Verdict write length:** a tool input-length validation rejected the first attempted write before execution. The complete file was then created with the dedicated file-write tool.
8. **Magnification:** Control+Equal twice did not change headless Chromium's width, DPR or visual-viewport scale. `mend-15-css-zoom-200pct.png` explicitly uses CSS `zoom:2`. It is a layout stress image, with scrollWidth 1440, and does not establish native browser-zoom behavior.

The CSV and image decoding checks used `/home/nvidia/miniforge3/bin/python`. Image decode used Pillow's full `load()`, not just extension or header inspection.

## Exact delivered-build provenance

`provenance.json` records browser/runtime versions, URLs, response sizes, content types, resource inventory and available Last-Modified values. The `provenance/` directory contains exact saved responses for the entry documents and directly referenced scripts/styles. The executed Squoosh worker URL is also in the observed resource inventory.

MEND delivered files:

| Delivered URL path | Saved response | Bytes | Last-Modified |
|---|---|---:|---|
| /studies/repair-cafe/ninth/ | provenance/mend-index.html | 8,644 | 2026-12-04 21:53:24 GMT |
| /studies/repair-cafe/ninth/assets/style.css | provenance/mend-style.css | 25,782 | 2026-12-04 21:48:24 GMT |
| /studies/repair-cafe/ninth/assets/app.js | provenance/mend-app.js | 27,122 | 2026-12-04 21:46:01 GMT |

Squoosh's delivered entry document was **76,904 bytes**. Its principal observed compression module was **/c/Compress-df329692.js**, saved as `provenance/squoosh-Compress-df329692.js`, **111,264 bytes**. The observed worker was **/c/features-worker-31d10704.js**. Direct module snapshots also include sw-bridge, blob-anim, idb-keyval and util using their exact delivered filenames. The resource inventory records the Large photo source as **/c/demo-large-photo-a6b23f7b.jpg**.

The original node worker and private browser are the only execution resources created by this review. Existing servers were left running and untouched.

## What these outcomes support for an autonomous design-engineer skill

**These results support adoption for tightly scoped, functional browser tools and refinements intended for non-designers.** The demonstrated scope includes a purpose-built local scheduling app with meaningful conflict resolution, compact responsive editing, persistent work and portable exports; it also includes refinement of an established image editor while keeping genuine comparison, processing and download behavior intact.

The useful promise to a non-designer is concrete: describe the work, provide representative content and expected outputs, then receive a coherent interface that completes those journeys across desktop and narrow screens. MEND demonstrates task-specific design judgment in its overlap choices and mobile note treatment. Squoosh demonstrates refinement around an image-centred workflow without losing the processing loop.

The next iteration should preserve this level of functional evidence and use simultaneous inspection under constrained height as a design acceptance condition. For the current delivered scope, MEND is ready for ordinary use; Squoosh is ready for ordinary image preparation, with S1 the clear next improvement.
