# Daily cold review 25 — phase 1 verdict

## Decision

**I would use Training Atlas every day. I would not yet adopt Kanso for my combined daily writing and whiteboard routine. Neither product reaches my predeclared world-class threshold.**

| Product | First desktop impression | First phone impression | Sealed first-impression average | Deep-review score | Daily adoption | World class |
| --- | ---: | ---: | ---: | ---: | --- | --- |
| Training Atlas, frozen iteration 25 | 8.8 | 8.7 | 8.75 | **8.64 / 10** | **Yes** | **No** |
| Kanso, frozen merged iteration 24 | 8.4 | 8.2 | 8.30 | **8.03 / 10** | **No for this combined routine** | **No** |

These are my independent judgments of the actual products. The rubric and original tasks were written before either screen was opened. World class requires a weighted score of at least 9.0, every category at least 8.5, and no lost work or blocked essential task. Daily adoption requires at least 8.0 overall, at least 8.5 for trust, and completion of my essential routine. The first-impression documents remain unchanged.

| Category | Weight | Training Atlas | Kanso |
| --- | ---: | ---: | ---: |
| Visual appeal and hierarchy | 20% | 8.75 | 8.3 |
| Daily task fluency | 25% | 8.5 | 8.1 |
| Trust in owned work | 25% | 9.4 | 7.6 |
| Responsive and accessible operation | 20% | 7.8 | 8.2 |
| Product coherence and finish | 10% | 8.5 | 8.0 |
| Weighted total, before rounding | | 8.635 | 8.025 |

See [predeclared protocol](predeclared-protocol.md), [Atlas first reaction](atlas-first-impression.md), and [Kanso first reaction](kanso-first-impression.md). The exact public file list is [public-manifest.json](public-manifest.json).

## Training Atlas: a daily tool I would keep

The first view has a clear purpose. The pale active-session card establishes the next action against the dark olive shell; recovery, sleep and recent activity have distinct visual roles. The restrained lavender sleep accent helps the page feel designed for sustained use. On the phone I could identify the current workout immediately. The composition earned its appeal before any reliability testing.

The actual recording experience supported that impression. I created an original 58-minute session, added three exercises, recorded seven sets with half-step RPE values, corrected the last squat from eight to seven reps, and completed the workout. The distinction between total barbell weight and per-hand dumbbell weight was visible in the input labels. I rewrote the session note, appended a new line while offline, left the view, returned, restored the connection, reloaded, and read the same full note in a fresh browser context.

The native backup result is particularly strong. I created and downloaded a full .atlas backup, signed into a new empty synthetic account, used the visible native restore controls, waited for the successful restore message, created a new backup, and downloaded it. Both contain **1,324 records**. No record ID was lost or added. Every field except the new account's userId is identical, including data, revisions, timestamps and relationships. The original session's complete multiline note and all seven sets survived. The restored UI also displayed the exact note.

| Exercise | Actual logged sets | RPE |
| --- | --- | --- |
| Barbell squat | 62.5 kg × 8; 62.5 kg × 8; 65 kg × 7 | 7; 7.5; 8 |
| Romanian deadlift | 55 kg × 10; 55 kg × 10 | 7; 7.5 |
| One-arm dumbbell row | 22 kg per hand × 12; 22 kg per hand × 11 | 7; 8 |

I opened recovery and progress views as part of the task. The recovery view exposed the 74/100 score, 67.6 ms HRV, 53.3 bpm resting heart rate, 7 h 20 m sleep and dated trend. My original session deliberately emphasized controlled work and a corrected rep count. The UI let me inspect the underlying readings and preserve that decision in the note. It offered less help explaining how the displayed recovery score should affect this particular session.

The fixture clock was December 4; my prewritten original workout was dated December 5. I extended the native analysis period through December 5. The squat table then showed **21 sessions and 63 sets**, up from 20 and 60, with the new session's latest Brzycki estimate of **78 kg**. This completed the progress check after entry.

### What stops the world-class claim

At **320 × 568 with true 2× HTML text**, the completed workout's recovery-status label compresses into a vertical column of individual Chinese characters. It consumes most of the first viewport and pushes the actual set work down. The title is also heavily truncated. This is a composition failure in an important narrow-screen state, even though subsequent content remains reachable.

At **390 × 420 and 2× text**, the notes dialog remains operable: a real wheel scroll reaches Save and Cancel, and Cancel works. The footer's Cancel button extends beyond the right edge of the dialog. The native control still has an accessible click target, but the cut button and the amount of scrolling reduce the sense of finish. This is why responsiveness scores 7.8.

The day-to-day normal-size experience is good enough for adoption. The small-screen enlarged-text composition is the clearest next improvement.

Evidence: [workout at 320px / 2×](../../../../evidence/v08/daily-cold-25/atlas-workout-320x568-2x-initial.png), [short-height dialog footer](../../../../evidence/v08/daily-cold-25/atlas-short-height-notes-scrolled-footer.png), [native round-trip differences](../../../../evidence/v08/daily-cold-25/atlas-native-roundtrip-full-differences.json), [progress including the original session](../../../../evidence/v08/daily-cold-25/atlas-progress-including-original-session.png).

## Kanso: attractive writing, with a whiteboard trust failure

Kanso made a strong first impression through its quiet green palette, thin rules and readable hierarchy. The desktop continuation panel has a distinctive editorial character. The phone keeps capture and navigation easy to locate. The home hero uses more vertical space than I want for a frequent visit, and its content repeats information from the list. My first-impression score was 8.3, below the world-class category threshold.

Writing was the best part of the deeper experience. I authored a short bilingual capture, a substantial original Chinese/English research note, and a raw Markdown counterpart. The long note contains actual observations, a falsifiable routine, counterexamples, a weekly plan and a letter to my future self. I rewrote one passage instead of appending repeated filler. The short note received an offline continuation. Both could be revisited after navigation, reload and a fresh context.

A search for **“quiet ending”**, a phrase inside the long body rather than its title, returned the rich note and the Markdown counterpart with relevant snippets. Opening the rich result navigated to the correct note and the matching block. The additional block query parameter initially made my whole-URL equality check false; the note ID and title were correct.

### Workspace and native scene portability

The native workspace ZIP imported into an initially empty private workspace and reexported successfully.

- **18 notes** remained.
- All four original authored notes were exactly equal in every exported field.
- The raw Markdown body retained **2,549 characters and 83 newline characters** exactly.
- Every ID-bearing array retained its ordering.
- No original archive entry disappeared. The original Markdown files and existing binary document entries were byte-for-byte equal.
- The reexport added two binary document entries for fixture notes opened by the app.
- All 424 raw JSON differences are retained: 422 are default rich-editor structure added to one fixture note, plus exported_at and sourceOrigins. The original authored notes have zero differences.

I also created a blank board and used the visible native import control for the original .excalidraw download. Native import creates a new board. After import, reload, and a fresh context on that new route, all **19 scene elements** and all their fields were identical; only the top-level source URL changed to the new environment. The first fresh-context attempt opened the earlier blank board and exported zero elements. That raw download remains in the bundle; the corrected new-board route completed the journey.

### The decisive failure: keyboard movement changes relationships and Undo does not restore them

The authored diagram had four shapes, four shape texts, three labeled arrows, and a linked note card. The card initially overlapped the central decision shape. After selecting the full scene and pressing ArrowRight:

1. The scene moved by one unit.
2. **All three arrows changed binding fields.** Connections that belonged to the original shapes rebound to the overlapping note card or its text pieces.
3. The visible Undo button did not restore the prior positions or bindings.
4. The same result occurred after reloading and testing with a single active context for that board.
5. A direct keyboard attempt using Shift+ArrowRight followed by Ctrl+Z left a five-unit movement in place.

The differences are in the actual native downloads, not an inferred visual comparison. The first moving sequence is 030 → 031 → 032; the single-context sequence is 033 → 034 → 035 → 036; the direct keyboard sequence is 046 → 047. This changes what the diagram says. It is the reason trust scores 7.6 and the combined daily-adoption answer is No.

I completed recovery using the earlier native 025 checkpoint. The import restored the 19 element IDs, texts, geometry and original arrow relationships. Eleven empty boundElements values normalized from null to an empty array. I then moved the card into clear space using a pointer, saved and reloaded the recovered board. The original arrow bindings remained correct and the reload produced **zero differences in the complete scene export**. The finished recovered board is preserved as 049/050.

### What worked on the whiteboard

The settled pointer-move and actual rotation journeys passed. Rotation changed 11 objects from 0 to approximately 0.57004 radians; Undo/Redo restored every non-history field. Text editing and its Undo/Redo also passed. The initial unsynchronized text-metric observations are retained separately: an early label width changed from approximately 153.29 to 189 after settling, and the first history comparisons contained geometry differences. Later settled baselines are explicitly identified.

Real touch events moved a shape, its text and a bound connector. Touch Undo restored zero meaningful field differences. Two-finger pan and pinch changed the camera while leaving all scene elements unchanged. The phone toolbar could scroll to later tools. These are meaningful strengths, but the observed keyboard failure still interrupts my intended daily diagram work.

For adoption, I need a keyboard nudge to preserve each arrow's original relationship and one Undo to restore the immediately preceding state. The writing and retrieval experience already gives me a reason to return.

Evidence: [body-phrase search](../../../../evidence/v08/daily-cold-25/kanso-search-original-body-phrase.png), [binding transition](../../../../evidence/v08/daily-cold-25/kanso-keyboard-binding-transition.json), [single-context differences](../../../../evidence/v08/daily-cold-25/kanso-keyboard-single-context-full-differences.json), [direct Ctrl+Z and checkpoint recovery](../../../../evidence/v08/daily-cold-25/kanso-direct-keyboard-and-native-recovery-differences.json), [finished recovered board](../../../../evidence/v08/daily-cold-25/kanso-recovered-usable-board.png), [final recovery comparison](../../../../evidence/v08/daily-cold-25/kanso-final-recovery-full-differences.json).

## Responsive and typography protocol

All five required viewports were covered: **1440 × 900, 1024 × 768, 390 × 844, 320 × 568, and 390 × 420**.

| Product state | Normal text | Genuine 2× HTML text | Additional operation |
| --- | --- | --- | --- |
| Atlas overview | Five corrected native baselines | Five complete captures | Recovery and progress navigation |
| Atlas authored workout | Five baselines | Five complete captures | Notes dialog opened at each size; 144 newly introduced nodes remeasured |
| Kanso Explore | Five baselines | Five complete captures | Native filters opened |
| Kanso authored long note | Five baselines | Five complete stylesheet captures | Full title, short-height scroll, editor end |
| Kanso authored whiteboard | Five baselines | Five complete captures | Later toolbar tools and native file menu |

The measurements take a simultaneous baseline of **every HTMLElement, including HTML**. Each element receives exactly twice its original computed font size and twice each numeric line height. A native “normal” line-height remains “normal”; native appearance is unchanged. Every complete authoritative capture records zero font-size, numeric line-height and appearance mismatches.

The independent stylesheet protocol is [typography-sheet-protocol.js](../../../../evidence/v08/daily-cold-25/typography-sheet-protocol.js). It avoids editable-DOM attribute mutations, waits for the observed font transition to settle, records the pre-normalization observation, marks new/replaced nodes, and records original/requested/actual values. The original inline experiment and all incomplete observations remain public.

Two measurement corrections matter:

1. **Rich-editor inline experiment.** Inline style changes triggered 159 node replacements; a 0.2-second font transition also affected immediate reads. Old kanso-long captures are retained as protocol experiments. The authoritative long-note series is **kanso-long-sheet-*** and its matrix file.
2. **Atlas same-hash navigation.** Four original overview “normal” captures retained the test stylesheet, giving HTML 32px instead of its native 16px. Corrected normal captures explicitly reload the page and use **atlas-overview-corrected-***. The original 2× captures normalize before measuring and remain valid.

At short height, Kanso's expanded title and note can be scrolled to the complete final sentence; all text remains present. Atlas's notes footer is reachable by a real scroll. The report records the resulting layouts as well as successful reachability.

See [measurement corrections](../../../../evidence/v08/daily-cold-25/measurement-corrections.json), the complete matrix JSON files, and the per-capture typography records in the manifest.

## Raw downloads and comparison entry points

| Journey | Native source | Native result | Comparison |
| --- | --- | --- | --- |
| Atlas account restore | atlas-download-001-full-backup.atlas | atlas-download-002-restored-reexport.atlas | atlas-native-roundtrip-full-differences.json |
| Kanso workspace restore | kanso-download-038-final-workspace.zip | kanso-download-039-restored-workspace.zip | kanso-workspace-roundtrip-full-differences.json |
| Kanso scene restore | kanso-download-037-organized-linked-board.excalidraw | 042 imported; 043 reloaded; 045 fresh context | kanso-native-roundtrip-full-differences.json |
| Kanso usable recovery | 025 checkpoint; 048 native recovery | 049 reorganized; 050 reloaded | kanso-final-recovery-full-differences.json |

All filenames in this table are under evidence/v08/daily-cold-25/. All 50 Kanso downloads and both Atlas downloads remain, including failures, interim states and recovery. Native format fields are preserved as delivered.

The complete original input corpus is [original-inputs.json](../../../../evidence/v08/daily-cold-25/original-inputs.json). The declared optional rest intervals and daily-check values were not entered; the essential Atlas journey used the seven sets, session duration, full note, recovery review and progress check. Exported restSeconds remained null and were included in the full-field comparison.

## Failure attribution and independence

The failure ledger distinguishes actual product behavior from reviewer/runtime mistakes. A contenteditable fill attempt initially retained only the first line; native clipboard paste entered the complete original body. This event sequence and its recovery are preserved. Locator errors included summary controls mistaken for buttons, hidden duplicate inputs, a command combobox mistaken for a textbox, and a background navigation button selected under an open menu. The correct visible controls were subsequently used.

A first comparison script selected an unintended suffix-matching download; its output remains, with a correction and a second comparator using exact filenames. Two image requests preceded creation of their target screenshots. One independent read command was rejected by the runner's process cap before execution and was completed through the existing runner. No unknown mutation was rerun.

The browser command and observation logs preserve every completed command and error. Automatic failure screenshots show the runner's primary Kanso page; named product-state screenshots and the error logs establish the actual Atlas state when an Atlas locator failed.

Only operational setup and this review's own evidence were read. The product implementations, Productive UI skill, builder reports, other reviewers' scores and shipping-skill revision were not opened before sealing. After the independent stylesheet protocol had been written, the parent mentioned that a current shipping measurement helper also used a stylesheet approach. No shipping helper was read or applied. All judgments above use the frozen Atlas 25 and Kanso 24 products.

The review changed synthetic account/workspace data through visible controls. Product source remained untouched. Private profiles, databases and credentials are outside the public manifest. The review's own browser and fixtures are closed after sealing; actual process outcomes are recorded in process-closure.json. Phase 2 has not begun.
