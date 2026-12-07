# Phase 1 sealed review — ordinary-cold-180

## Decision

Stillwork is the strongest sustained text-work candidate in this independent trial. Its long original writing, saved and pending versions, conversation link, native Undo/Redo, fresh-profile migration and orderly cold-offline continuation all held together. 頁邊 supports a coherent small-bookshop workflow and complete native migration, with one unresolved pending-draft loss after an abrupt harness/browser termination. MANRI presents a convincing inquiry journey and preserves admitted data well, but its undisclosed 5,000-character notes limit and 200-character purpose limit reject the preregistered long writing.

None reaches the preregistered world-class-candidate gate. Native original-image admission was unavailable in all three tested interfaces; the prepared original media could not enter a native export/import round trip.

| Product | First glance /15 | Visual /20 | Editing /20 | Persistence and transfer /25 | Responsive and keyboard /20 | Total /100 | First glance | Sustained daily use | World-class candidate |
|---|---:|---:|---:|---:|---:|---:|---|---|---|
| Stillwork refinement-51 | 13 | 17 | 18 | 24 | 18 | 90 | Pass | Pass for the measured text/conversation journey | No |
| 頁邊 refinement-14 | 13 | 17 | 18 | 21 | 18 | 87 | Pass | Withheld: reliability gate below 23 and abrupt-termination pending incident remains unresolved | No |
| MANRI refinement-17 | 14 | 17 | 13 | 24 | 18 | 86 | Pass | Fail: long-writing editing gate below 17 | No |

These are independently assigned scores from this session. All three fail the requested original-media portion of the rich workload because their visible controls admit JSON transfer files and preset media choices, with no original-media upload operation. The ordinary text journeys and that coverage gap are both recorded.

## Blind boundary and preregistration

Before the first UI navigation, I wrote preregistration.md, the entire original fixtures.json corpus and original-media.py. The three primary texts have 7,751, 7,388 and 7,127 JavaScript characters. Each has multiple substantive paragraphs, distinctive Unicode, an end marker, supporting records, pending additions and offline additions. Paragraphs were entered through ordinary keyboard insertion into visible fields. Whole-field replacements used Control+A, insertion, Control+Z, Control+Shift+Z and Control+Z.

Phase 1 used the frozen entries named in preregistration.md. No product Skill, implementation source, README, other review report/score, marketing evaluation or competitor evaluation was opened. work_on_project automatically displayed root AGENTS.md and git-status filenames; package.json was read to identify Playwright. The browser-tools plugin list was empty, so a dedicated Playwright browser and one owned static server served the frozen source in place.

The reviewer modified only its own report, evidence and .artifacts directories. No app fixes, git mutations or publication occurred.

## Writing and first-save evidence

### Stillwork

The 7,751-character original survived every whole-field Undo/Redo step exactly. The first Save and reload returned the same title and full body. A second document was saved, a third remained a draft, and the first document acquired a separate 7,955-character pending version without overwriting its saved 7,751-character body.

A real conversation was created with name, email, subject and body. The visible Link document action linked it to document 1. One reply was saved and another left pending. The native workspace export retained the saved reply, draft reply, conversationId, noteOrder [3,2,1], selected note, saved notes and separate noteDrafts.

Evidence: sw-undo.txt, sw-redo.txt, sw-restored.txt, sw-after-first-reload.txt, sw-pending-full.txt, sw-export-a.json, sw-roundtrip-full-comparison.json and final-content-audit.json under evidence/v08/ordinary-cold-180.

### 頁邊 Bookshop

The 7,388-character description and 362-character selection note survived whole-field Undo/Redo, first Save and reload. Three original books were created, including a paused title. A reservation contained book-1 then book-2 with names, contact, date, notes, quantities and prices. A second unsubmitted reservation retained a different customer and pending notes.

The original book received a 7,592-character pending description, exported as bookDraft while its saved description remained 7,388 characters. The complete native export included shop settings, eleven catalog items, reservation snapshots, draft cart, bookDraft, recordDrafts and next-ID counters.

Evidence: bk-undo.txt, bk-redo.txt, bk-restored.txt, bk-after-first-reload.txt, bk-pending-full.txt, bk-export-a2.json, bk-reservation-receipt.txt and bk-roundtrip-full-comparison.json.

### MANRI

The native notes field accepted the first 5,000 characters of the 7,127-character original, ending mid-sentence. The purpose field accepted 200 characters of a 201-character supporting note, dropping its final character. The rendered form displayed no character-limit feedback during this writing. The observed textarea attributes were maxlength=5000 and maxlength=200.

Undo and Redo correctly restored the admitted 5,000-character value and the 134-character replacement. The preregistered full-original equality failed because the longer text had already been rejected during entry. First Save and reload retained that admitted prefix. Attempts to append the original pending and offline paragraphs at the limit added nothing. I did not remove maxlength, shorten the corpus or refill the field.

A service, people count, month, timing, location, name and contact were entered. Two portfolio directions were selected through their native favorite buttons. These references and all admitted form fields survived native migration and offline restart. After the failed offline long-text append, an ordinary contact-field edit was saved and exported to exercise a real supported offline mutation.

Evidence: ph-undo.txt, ph-redo.txt, ph-restored.txt, ph-after-first-reload.txt, ph-export-a.json, ph-roundtrip-full-comparison.json and ph-offline-before.txt. Raw limit measurements and rejected-append outcomes are in events.jsonl.

## Native full migration and byte comparison

A separate persistent profile named fresh-import was created from about:blank. Its first screens showed no user-created documents, no reservation/cart and zero photography favorites. Native Import controls and visible confirmation steps loaded the original native export files. No browser-storage injection was used.

A recursive comparison inspected every object key, scalar and array position. Raw file bytes were compared directly. All differences were retained rather than silently normalized.

| Product | Native source → fresh re-export | Raw bytes | Complete field comparison |
|---|---|---|---|
| Stillwork | sw-export-a.json → sw-reexport-b.json | Different | Only $.exportedAt changed |
| 頁邊 | bk-export-a2.json → bk-reexport-b.json | Different | Only $.exportedAt changed |
| MANRI | ph-export-a.json → ph-reexport-b.json | Identical | No differences |

Stillwork's relationships and saved/pending distinction remained exact. 頁邊's imported pending book description reopened at 7,592 characters and re-exported unchanged apart from exportedAt. MANRI retained both savedAt and updatedAt exactly; its migration result is byte-for-byte identical for the data the UI had admitted.

The original PNG fixture files are retained and were visually inspected. The only observed file inputs in the three applications accepted JSON. 頁邊 offered a preset cover-style select; MANRI offered preset portfolio reference IDs; Stillwork's visible editor toolbar offered text formatting. No original-media byte comparison is claimed.

## Genuine cold offline continuity

Two separately recorded shutdown experiments are retained.

### Abrupt termination observation

The first harness process exited on an unhandled download-wait timeout. Its process group stopped the owned browser and server. Before any app navigation, a new Chromium process opened about:blank, the context was set offline, navigator.onLine was false, owned ports 24386–24389 were confirmed closed and shared 19544 remained open.

All three apps opened through their service workers. Stillwork restored the exact 7,955-character pending document. MANRI restored the exact admitted 5,000-character prefix. 頁邊's naturally reopened book editor returned the saved 7,388-character description, rather than the 7,592-character pending description present in the earlier native export. Its original text remained intact; the pending addition was absent. The next offline edit was appended to that observed value, producing 7,554 characters. This incident stays in the record.

The abrupt termination was caused by the review harness. The narrower observed product symptom is a missing pending description after that event. The later normal-shutdown test passed, so the evidence does not establish that an ordinary close/reopen consistently loses a draft. The uncertainty keeps the reliability score below the daily-use gate.

### Controlled normal shutdown

To resolve the practical restart path, the complete native snapshots were imported into the fresh profile again. The browser was explicitly and fully closed with context.close(). Its owned server PID 3123773 was terminated and awaited. The next prelaunch record showed:
- no owned Chromium processes;
- 24386, 24387, 24388 and 24389 closed;
- shared 19544 still open;
- filesystem capacity 76%.

A new browser launched at about:blank and was set offline before the first app navigation. All three opened. Native full exports made immediately afterward preserved every field: Stillwork and 頁邊 changed only exportedAt; MANRI remained byte-identical.

Stillwork then reopened the exact original-plus-pending 7,955 characters, appended the original offline paragraph, saved and exported 8,128 characters. 頁邊 reopened the exact original-plus-pending 7,592 characters, appended its original offline paragraph, saved and exported 7,758 characters. MANRI retained its admitted prefix and saved a contact-field change. After the server and network were restored, full exports differed only in the same natural exportedAt fields, with MANRI again byte-identical.

Evidence: *-before-orderly-close.json, *-orderly-cold-export.json, *-orderly-cold-full-comparison.json, *-orderly-offline-before.txt, *-orderly-offline-edited.json, *-orderly-restored.json, *-orderly-restored-full-comparison.json, events.jsonl and both raw driver logs.

## Layout, actual text enlargement and keyboard

Desktop 1440×1000, mobile 390×844 and narrow 320×640 states were captured. Actual computed font sizes were doubled for every visible text-bearing element. Every finite computed line-height was doubled from its own original value. No zoom, transform or root-font shortcut was used. The recorded before/after values show exact 2× values within rounding tolerance; all six primary desktop/narrow samples had document scroll width equal to viewport width.

The images show actual behavior:
- Stillwork keeps long writing readable and collapses to a useful single-pane phone workspace. Its narrow toolbar, document title and focused field remain usable at 2× text.
- 頁邊 uses a conventional but coherent editor dialog. At 320px and 2× text, Tab reaches Save in the scrollable modal; the button is fully visible with a strong focus outline. Escape returns focus to the management entry.
- MANRI reflows its inquiry fields and preserves compact top actions. At 2× desktop text the summary column has awkward label wraps. Initial rapid Tab sampling recorded offscreen focus while smooth scrolling was still moving. Repeating with 500ms between keys placed every tested focus target in view. Both the first observation and settled result remain in evidence. Escape from studio settings returns focus to its opener.

See screen-view-ledger.md for the exact viewed images. Geometry measurements were used to verify layout mechanics, while visual scores came from those actual images.

## Findings and score rationale

1. MANRI long input limit — Major for this long-writing workload. A complete 7,127-character original and its later notes cannot be entered. Expose the actual limit during composition or admit the complete material; preserve all paragraphs through Save, reload and transfer.
2. 頁邊 pending draft after abrupt termination — Observed major continuity incident, context-specific and not reproduced by orderly close. Saved text and all native backup content remain intact. The decision withheld is sustained daily-use approval, pending an explanation or a reproducible recovery path for this symptom.
3. Native original media — Requested workload gap across all three. The original fixture images have no native admission path. A full original-media transfer claim would require an actual upload, export, fresh import and decoded-byte comparison.
4. Visual ceiling — The products are coherent and restrained. The three-column Stillwork workspace is the most useful mature surface. 頁邊's storefront has a consistent illustrated identity, while its management surface is conventional. MANRI's editorial scale is effective, with some generic imagery and double-size summary wrapping. None provides enough observed distinction and polish to earn the >=18/20 visual subgate required by the preregistered world-class decision.

The 90, 87 and 86 totals preserve the actual strengths instead of reducing every dimension to the most visible failure. The explicit gates decide whether the intended workflow passes.

## Harness failures and retained raw evidence

The review retained:
- initial absolute cwd rejection by the task tool, resolved by using its project-relative cwd;
- one strict locator collision between visible and hidden conversation forms, resolved by selecting the visible field;
- a collapsed MANRI transfer control causing a timeout;
- the original download-wait unhandled rejection, which ended driver session 1 with exit code 1;
- a later collapsed Stillwork transfer control timeout, resolved by opening the visible Transfer menu;
- a raw-output read request above the tool's 131,072-byte limit, resolved by two bounded reads;
- the full-page MANRI image tool size limit and the subsequently viewed viewport image.

driver-session1.raw.log contains 153,368 bytes of complete process output. driver-session2.raw.log contains 76,196 bytes and ends with successful completion. commands.jsonl retains the executed browser actions; events.jsonl retains states, values, equality outcomes, errors and shutdown evidence. All original exports, complete text values, fixture media and screenshots are retained.

## Phase boundary

This report and phase1-results.json are sealed before reading any public product Skill revision or competitor material. Phase 2 will use only the exact public revision supplied after this seal.
