# Ordinary Brand Cold Review 42 — sealed UI verdict

The independent rubric was written before the first product visit. Product source, productive-ui skill, README, prior reviews, benchmarks and competitor material were unopened when these scores were sealed. The execution skill and repository AGENTS supplied environment and working constraints. The exact seal time is in [raw-verdict-sealed.json](raw-verdict-sealed.json).

## Verdict

| Product | Visual /15 | Hierarchy /15 | Tasks /25 | Continuity /20 | Responsive + keyboard /15 | Repeat use /10 | Total | Daily adoption | World-class |
|---|---:|---:|---:|---:|---:|---:|---:|---|---|
| 回甘 | 15 | 10 | 25 | 20 | 15 | 10 | **95** | Yes | Yes |
| 土間 | 15 | 15 | 22 | 20 | 15 | 10 | **97** | Yes | Yes |
| Stillwork / Workspace | 15 | 13 | 10 | 20 | 14 | 10 | **82** | No | No |
| 慢日 MANRI | 15 | 12 | 22 | 20 | 10 | 10 | **89** | Yes | Conditional |

Visual scores reflect coherent, restrained execution: 回甘 gives the journal a warm identity; 土間 makes course and student work legible; Stillwork starts directly with a clear task; MANRI gives photography scale and an authored editorial hierarchy. The consequential differences appear during real work. Every deduction below belongs to one primary dimension.

## What was completed through visible UI

**回甘:** Created an original multilingual bean and complete brew record: date, origin, roaster, roast, process, method, 18.5g coffee, 287.5g water, 92.5°C, timing, grind, nine-paragraph recipe, twelve-paragraph tasting narrative, custom flavor, rating and favorite. Saved, reloaded, searched the Japanese bean name, filtered favorites, used the recipe shortcut and inspected repeat-brew prefilling. A failed save retained the entire changed note and offered retry; recovery persisted the text.

**土間:** Created a dated 2h45 course with capacity three and a twelve-paragraph course note. Registered two students with multilingual names, phone strings, IDs and related course information. The first student's thirteen-paragraph note included blank paragraphs and decimals. Marked attendance, cancelled Sam, undid cancellation, searched a student and a note keyword, reopened the course and edited the original registration. Failed attendance saving retained the previous truthful state. Retry after storage recovery persisted across reopen.

**Stillwork:** Created one complete client conversation, saved a long reply through Ctrl+Enter, and added a second recovery reply after a failed save. Read analytics overview and the seven-day table. Entered Documents through navigation and reload and tried both New controls with pointer and keyboard. The empty Documents state failed consistently. The document title is recorded as attempted work; no document editor accepted it. Conversation backup, import and full browser restart were executed.

**MANRI:** Viewed the landing, filtered brand work, opened a photographic direction, closed it with Escape, selected two favorites, compared all three plans and selected the brand plan. Entered all nine inquiry fields with long multilingual requirements, punctuation, numbers, blank paragraphs and a planning ID. Saved, reopened, downloaded and transferred the complete draft. Failed saving displayed an error and retained the text for retry. The site's own credits page was inspected. A specific date was later entered explicitly in the note during recovery testing.

## Deductions and corrections

### 回甘: 95/100

**C1, hierarchy −5.** At 320×568, the long tasting narrative precedes favorite and identifying metadata. The favorite button begins at y=2576.55 and origin/roaster at y=4248.38. Repeatedly identifying a bean or changing its favorite state takes several screens of scrolling. Keep a compact favorite action and origin/roaster context near the title, then place the narrative below it.

Reproduce by importing the supplied coffee native file, opening the #42 note at 320×568, then locating favorite and origin. Evidence: `coffee-short320-detail-stable.jpg`, `coffee-short320-detail-stable-measure.json`.

Daily adoption and world-class are **Yes**: creation, retrieval, recipe reuse, failure recovery and portability worked. The remaining deduction concerns a bounded mobile hierarchy decision.

### 土間: 97/100

**P1, task ergonomics −3.** The long-note editor stays 166px high with a 48px line height at 200% text, giving about three visible lines for thirteen paragraphs. Editing a middle paragraph requires internal scrolling with little surrounding context. Provide an expanded note editing view or grow the editor inside the existing dialog.

Reproduce by editing Wu/Léa's original registration and doubling rendered text. Evidence: `pottery-text200-form-stable.jpg`, `pottery-text200-form-after-measure.json`.

Daily adoption and world-class are **Yes**. Course setup, related registrations, search including note text, attendance, cancellation/undo, truthful failure feedback and full transfer completed.

### Stillwork: 82/100

**W1, tasks −15.** Fresh Documents displays zero notes; New and New document leave the screen unchanged. Entering the scene raises `Cannot read properties of null (reading 'addEventListener')` in `bindEditor`, observed through the browser error event. This repeats after reload and after importing into a separate context. Creating, editing, searching and retaining original documents are blocked. Bind empty-state controls independently of absent editor elements, then complete a zero-note-to-saved-document journey.

Reproduce: fresh context → create conversation → Documents → New → New document; reload and repeat. Evidence: `workspace-document-error-details.json`, `workspace-07-empty-new-attempt.jpg`, `workspace-15-keyboard-new-still-empty.jpg`.

**W2, hierarchy −2.** The empty editor displays Saved beside 0 notes. Show save state for an existing selected document and give the empty state an unambiguous creation action. Evidence: `workspace-06-note-created.jpg`, whose capture name describes the attempted action.

**W3, responsive/keyboard −1.** At 1440×1000 with 200% text, search has only 79px width and clips beside the status selector. Wrap the toolbar or reserve usable search width. Evidence: `workspace-text200-main.jpg` and its measurement file.

Daily adoption and world-class are **No** because a central workflow stops at its first step. Continuity points describe the complete conversation payload that was created and transferred. Original document persistence is recorded as blocked.

### MANRI: 89/100

**M1, hierarchy −3.** The selected reference appears in a separate lead strip and sidebar. The first desktop native input starts near y=578px after repeated context and the introduction. Keep one contextual reference presentation and bring editable fields closer to the heading. Reproduce by selecting references and opening inquiry. Evidence: `photo-08-reopened-inquiry.jpg`, `photo-text200-form-before-measure.json`.

**M2, tasks −3.** Selecting 指定日期 exposes no date entry or adjacent prompt. Saving succeeds while generated text says the date is in the note. Reveal a date input or explicit adjacent date entry. Reproduce by selecting fixed date, saving with no calendar date in notes, and viewing the full inquiry. Evidence: `photo-first-save-ui.json`, `photo-full-inquiry-input-ui.json`.

**M3, responsive/keyboard −3.** At 390×844 with 200% text, month, name and contact remain in two columns about 164.61px wide. January appears with its year clipped. Contact has 583px scroll width against 163px client width. Stack paired controls when enlarged native text no longer fits. Evidence: `photo-phone390-text200-form.jpg`, `photo-phone390-text200-save.jpg`, corresponding measurement JSON.

**M4, responsive/keyboard −2.** The 320px comparison uses 12px body text in about 77px plan columns; usage labels fragment across lines. Use readable stacked plan summaries or another narrow-width comparison arrangement. Evidence: `photo-short320-services-stable.jpg`, `photo-short320-services-lower-stable.jpg`.

Daily adoption is **Yes** for preparing and retaining the requested photographic brief. World-class is **Conditional**, with the specific fixes above forming the remaining work.

## Complete native-data comparisons

Each native file was imported through the visible file picker in a fresh browser context, reopened and exported. A second pass used a new persistent Chrome profile per product: import through UI → close the whole browser → relaunch that profile → export. Every native field and array entry was compared recursively without normalization.

| Payload | Compared leaf fields | Full-browser-restart differences |
|---|---:|---|
| Coffee: original note plus six examples | 155 | `exportedAt` changed |
| Pottery: seven courses, twenty-four registrations | 197 | dataset `updatedAt` changed |
| Workspace: one conversation, two replies, empty document structures, activity | 28 | `exportedAt` changed |
| Photography: full inquiry, two reference IDs, metadata | 14 | `updatedAt` and `savedAt` changed |

Exact before/after timestamps remain in `*-browser-restart-all-fields-comparison.json` and `persistent-browser-restart-results.json`. User text, blank paragraphs, punctuation, IDs, relations, arrays and numeric values survived. Input-to-native comparisons preserve observed type conversions: coffee dose/water/temperature/rating and pottery capacity change from input strings to JSON numbers. Other entered scalar values matched exactly. Complete values are in `input-vs-native-all-user-fields.json` and `original-inputs.json`.

## Responsive and keyboard method

Desktop 1440×1000, phone 390×844 and short phone 320×568 were exercised. For 200% text, every rendered element's computed font and line height was recorded and its own size doubled, including native controls. Numeric line heights doubled; normal line heights followed the doubled font. Every recorded font became exactly 2× its baseline. Desktop and phone form journeys were operated at this size. Baselines, applied values, after measurements and screenshots remain available.

The main documents stayed within tested viewport widths. All four visible save actions stayed reachable. Coffee, pottery and photography were submitted with Enter at 200% phone text; Workspace's long reply used Ctrl+Enter. Eight-step focus sequences, modal cycling, Escape from photo detail and focus rectangles are in `keyboard-focus-sequences.json`.

## Evidence map

The complete folder is `evidence/v08/ordinary-brand-cold-42`, containing 119 screenshots at sealing, full original inputs, native exports, exact comparisons, before/after measurements, UI snapshots and action logs. First openings: `coffee-00-first.jpg`, `pottery-00-first.jpg`, `workspace-00-first.jpg`, `photo-00-first.jpg`. Execution script: `.artifacts/ordinary-brand-cold-42/worker.mjs`.

The log preserves initial selector mistakes involving accessible names or menuitem roles; they contributed no product deductions. Early pottery screenshots captured modal transitions, and early photo service captures caught smooth scrolling at the landing. Stable captures supply cited visual evidence. Product files were unchanged. UI browser contexts and the static server were closed after sealing; `ui-runtime-cleanup.json` records this. These scores remain fixed during source and competitor research.
