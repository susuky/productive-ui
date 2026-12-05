# Daily cold 24 — sealed phase 1 product review

## Verdict

**I would adopt Kanso for daily writing and canvas planning. I would not adopt this reviewed Atlas deployment as my daily training journal under the preregistered recovery gate. Neither product earns a world-class verdict.**

| Product | Score | Daily adoption | World-class |
|---|---:|---|---|
| Training Atlas, frozen iteration 24 merged release | **87/100** | **No — complete recovery gate fails** | **No** |
| Kanso, frozen iteration 23 merged release | **91/100** | **Yes** | **No** |

Atlas's actual workout entry is strong: the active session is obvious, recorded values and long notes survive reload, phone layouts reflow sensibly, and offline drafts return. Its decisive failure is the ready complete-backup control delivering no file. The successful CSV transfer carries the numeric exercise history; it omits the journal's session titles, prose, RPE, native identifiers and pending-plan state. There is no visible successful path to move the complete work in the reviewed deployment.

Kanso preserves the work I would return for: full multilingual prose, an offline follow-up, four native canvas cards with three bound arrows, and the complete workspace through native files. Its remaining costs are concentrated in reading and discovery. Long titles become internally scrollable without a clear continuation cue at a narrow viewport, and the enlarged native drawing toolbar hides tools in a narrow horizontal strip.

The [criterion ledger](criterion-ledger.md) records every point deduction and applies the original gates. The [formal seal](../../../../evidence/v08/daily-cold-24/phase1-seal.json) gives the exact UTC timestamp. No frontend source, Productive UI skill, prior review, builder report, repair report or parent conclusion was opened before this verdict was sealed.

## What was reviewed

The rendered frontends were operated from these exact frozen directories; neither was rebuilt or altered:

| Product | Frozen frontend | Private local service |
|---|---|---|
| Atlas | /tmp/atlas-v08/dist-iteration24-merged-release | Loopback port 18264, separate review SQLite and synthetic account |
| Kanso | /tmp/kanso-v08/dist-iteration23-merged-release | Loopback ports 18265/18266; separate fresh-import instance on 18268/18269 |

The Atlas local service used the supplied bootstrap working directory. Kanso used the supplied fixture launcher and canvas seed. Accounts, databases and browser profiles remained in this review's private task directory. Full public evidence is enumerated in the [public manifest](../../../../evidence/v08/daily-cold-24/public-manifest.json).

Before opening either UI, I declared a 100-point rubric and thresholds of 80 for daily adoption and 93 for world-class. Adoption also required trustworthy saving and no unresolved primary blocker; a major needed a visible, usable recovery of modest recurrence cost. World-class required no blocker or major, meaningful native roundtrip fidelity and usable required viewport/text conditions. The [preregistration](phase1-preregistration.md) contains the complete original inputs and rules.

## First reactions, recorded before deeper use

Atlas's desktop home makes the active workout dominant with a pale card against its dark green surface. Continuation is the strongest action, and the surrounding recovery metrics help establish context. The phone retains that priority and clear bottom navigation. The initial phone blemish was a stranded final Chinese character in the health-update label. These first impressions remain in the original [desktop](first-reactions-atlas-desktop.md) and [phone](first-reactions-atlas-phone.md) notes.

Kanso begins with an easily understood choice among continuing, finding or creating a note. The phone shows useful note rows while retaining search and creation at the top. The original reaction noted small secondary filter and overflow controls, with otherwise calm, readable structure. The untouched [desktop](first-reactions-kanso-desktop.md) and [phone](first-reactions-kanso-phone.md) notes precede the later persistence and canvas findings.

![Atlas original first phone](../../../../evidence/v08/daily-cold-24/atlas-first-phone-390.png)

![Kanso original first phone](../../../../evidence/v08/daily-cold-24/kanso-first-phone-390.png)

## Atlas: actual daily work

### Continuing and recording

I resumed the visible active strength session, recorded the third bench set at **67.5 kg × 8, RPE 8**, saved it, reloaded, and expanded the recorded-set group. The actual values survived. The session accurately retained its remaining unrecorded sets. Evidence: [third-set continuity](../../../../evidence/v08/daily-cold-24/atlas-set-continuity.json) and [reloaded screenshot](../../../../evidence/v08/daily-cold-24/atlas-reloaded-third-set.png).

I then created the short, realistic title **恢復跑**, with a recorded **9,600 m in 3,480 seconds**, a 58-minute session total and RPE 6. Its original full result note describes the construction detour, hydration, lower effort near the end, and the following day's recovery context. The [complete note comparison](../../../../evidence/v08/daily-cold-24/atlas-recorded-note-full-comparison.json) verifies the entire saved value after returning to it.

The planned session used the full title **週六河岸節奏跑｜10 km marathon build — 雨天改道與補給紀錄**, not a shortened stress-test label. It retained three complete Traditional Chinese, English and Japanese paragraphs, a 10,000 m / 3,600 s pending running set, RPE 6 and a 60-minute total. Every final viewport rerender check reopened the session settings and found the complete original note unchanged. Evidence: [plan after save](../../../../evidence/v08/daily-cold-24/atlas-original-plan-saved.json) and [final viewport summary](../../../../evidence/v08/daily-cold-24/atlas-settled-matrix-summary.json).

### Interrupted and offline work

While offline, I created **週日輕鬆跑 — check-in after the river session**, wrote its complete multilingual note, and entered 1,500 seconds with RPE 4. The app showed an offline queue of four changes. An immediate reload capture caught loading text; a corrected observation waited for the visible session and confirmed that the offline draft returned. After reconnection the title, note and fields remained.

The initial attempt to record that time-only running set had an empty required distance. A later direct inspection showed native browser validation, focus on the distance field, and the message “Please fill out this field.” This is an input mistake with useful feedback. Adding 3,600 m recorded the existing set without replacing its original title or prose. The full note matched the preregistered value, and the recorded set survived another reload. I then used **More → End workout** and returned to the list with the recorded continuation intact. Evidence: [offline timing correction](../../../../evidence/v08/daily-cold-24/atlas-offline-reload-timing-correction.json), [required-field feedback](../../../../evidence/v08/daily-cold-24/atlas-continued-time-only-after-record.png), [complete continuation comparison](../../../../evidence/v08/daily-cold-24/atlas-continued-record-recovery.json), and [finished list](../../../../evidence/v08/daily-cold-24/atlas-continued-session-finished.png).

The placement of End workout is a modest daily cost. Save is prominent, yet a saved 1/1 recorded session still shows in progress until the overflow action is used. That distinction earns a two-point workflow deduction; it did not cause data loss.

### Native files and the decisive failure

The complete-backup UI reported **1,321 records, zero attachments, 0.9 MiB, ready for download**. I clicked its visible Download control in the original private profile, then repeated the operation in an independent private profile using real system time. Both native download waits expired. A further context-wide observation listened for downloads and new pages across the entire private context. It saw a GET to the backup list, no download event, and no new download page. The existing small file in that download directory was the separately successful CSV. The ready archive itself was not delivered. Evidence: [original failure](../../../../evidence/v08/daily-cold-24/failure-120.json), [independent repeat](../../../../evidence/v08/daily-cold-24/failure-123.json), [network observation](../../../../evidence/v08/daily-cold-24/atlas-backup-download-observation.json), and [context-wide observation](../../../../evidence/v08/daily-cold-24/atlas-backup-context-wide-observation.json).

The CSV path works. I downloaded the actual Strength Level CSV, opened the existing native file chooser in a newly signed-in private account, uploaded the complete file, inspected the preview, confirmed import, reloaded, and downloaded again. All **64 rows and all 11 columns were equal, including order**. After completing the continued run, the final source export contained **65 rows**. Reimport into the previously fresh destination correctly previewed **64 retained sets and one new set**, with no pending conflicts. Its reexport again matched all 65 rows and every column exactly. All four full CSV files remain in the downloads directory. Evidence: [64-row field comparison](../../../../evidence/v08/daily-cold-24/atlas-csv-complete-field-comparison.json), [final 65-row comparison](../../../../evidence/v08/daily-cold-24/atlas-final-csv-complete-field-comparison.json), and [continuation preview](../../../../evidence/v08/daily-cold-24/atlas-final-csv-continuation-import-preview.png).

The CSV fields are Date Lifted, Exercise, weight in kg/lb, reps, bodyweight in kg/lb, percentile, warmup, seconds and meters. There are no native session/set IDs, session titles, notes, RPE or pending-plan/status fields. That is an explicit format boundary in the downloaded file. With the complete-backup journey blocked, the reviewed deployment has no successful visible transfer of the whole authored journal. This is A1, the major that fails the declared daily-adoption gate.

## Kanso: actual writing and native canvas work

### Writing, saving and returning

I first entered the short title **走讀**, then the complete 80-character title **Harbour field notes｜大稻埕雨天走讀 — routes, voices, and next Saturday’s editorial plan**. The body contains a Chinese field scene, an English editorial decision, a Japanese preparation section and a three-item list. The original Markdown body is 712 characters. A first automation fill did not emulate a complete rich-text paste; I preserved that attempt and used the real clipboard plus native paste to enter the entire original body.

I reloaded the saved note, went offline, appended the full “更新／After the break” paragraph, reloaded while offline, and returned online. The original paragraphs, list and continuation survived. Fresh browser sessions reopened the work, and the native workspace export later preserved the full rich document, including its block structure. Evidence: [native paste comparison](../../../../evidence/v08/daily-cold-24/kanso-native-paste-comparison.json), [full paste](../../../../evidence/v08/daily-cold-24/kanso-native-paste-complete.json), and [offline continuity](../../../../evidence/v08/daily-cold-24/kanso-offline-continuity.json).

### Native drawing and editing

Through the visible drawing tools I created **four rectangles, four full multilingual bound-text elements, and three native arrows**, giving 11 elements. The relationships follow the preregistered A → B → C → D planning sequence: scene, interview, editing, next action. I moved the first card, tested Undo, edited the entire interview paragraph to the confirmed 09:20 version, and used wheel zoom and Space-drag panning. The actions were native mouse/keyboard operations, not application-state injection.

A corrected visible Undo trial moved the actual selected card and used the native Undo button. It restored the card's position and kept all IDs, full text and bindings. The returned bound text wrapped slightly differently: approximately 10.38 native units less width and a corresponding position adjustment; an attached arrow changed by less than one unit. The [complete difference ledger](../../../../evidence/v08/daily-cold-24/kanso-undo-complete-differences.json) retains those differences. I assign one workflow point for the imperfect spatial restoration, with no claim of text or relationship loss.

The native camera work was also exercised at phone width. The first Space-drag attempt retained focus on the Fit button and changed no screenshot pixels. After focusing blank canvas and choosing the selection tool, Space-drag visibly shifted the cards; the original failed attempt and corrected images are both preserved. Evidence: [native desktop zoom](../../../../evidence/v08/daily-cold-24/kanso-canvas-native-wheel-zoom.png), [native desktop pan](../../../../evidence/v08/daily-cold-24/kanso-canvas-native-space-pan.png), and [phone focus correction](../../../../evidence/v08/daily-cold-24/kanso-phone-camera-focus-correction.json).

![Authored native canvas on desktop](../../../../evidence/v08/daily-cold-24/kanso-canvas-1440x900-normal.png)

### Native canvas file roundtrip

I downloaded the real .excalidraw file using the canvas file menu. In a fresh browser session I used **Settings → Import file**, the existing native chooser, to import that complete file as a new canvas. I then reexported it through the native control.

All **11 element IDs** remained, all four full originalText values remained, the three arrow start/end bindings remained, and every exported app-state and file field matched. Seven elements normalized empty boundElements values from null to empty arrays. The full raw comparison records that representation change; it does not conceal it behind a shortened field sample. Evidence: [roundtrip summary](../../../../evidence/v08/daily-cold-24/kanso-native-roundtrip.json), [complete native field ledger](../../../../evidence/v08/daily-cold-24/kanso-complete-native-field-ledger.json), and the full [original native file](../../../../evidence/v08/daily-cold-24/downloads/kanso-canvas-final.excalidraw) and [fresh-import reexport](../../../../evidence/v08/daily-cold-24/downloads/kanso-canvas-fresh-import-reexport.excalidraw).

The native file format supplies canvas content, so its imported note takes the filename as its workspace title. Workspace title and metadata fidelity were tested separately through the workspace archive.

### Complete workspace transfer

The workspace archive contained **18 notes, five notebooks, 11 links, 22 aliases and nine saved versions**. I opened a separate private Kanso instance with the standard 14-note seed, imported the full workspace ZIP through its visible chooser, observed the 18-note import result, and reexported the destination. It contained 32 notes because the destination already had 14 seeded notes.

For the four newly authored/imported review notes, IDs and every meaningful note field remained exact; their document binary entries were also equal byte for byte. Seed collisions received explicit note, notebook and block ID maps. All **11 source link records** matched after that mapping, including their types, endpoints and remaining fields. Every source alias target remained, and all **nine version metadata records and binary entries** matched.

Seeded document strings became rich text spans with explicit default properties and empty children. The remaining heading representation difference is an explicit false isToggleable value. Two seeded canvas note URLs and their noteId fields correctly follow the remapped destination notes. The derived database Markdown's reference table expands from 18 to 32 destinations, while its original mappings, visible body, rows, properties and other embedded fields remain intact. These are recorded transformations, not a claim that every archive entry is byte-identical. Full evidence: [initial complete comparison](../../../../evidence/v08/daily-cold-24/kanso-workspace-complete-comparison.json), [raw complete field ledger](../../../../evidence/v08/daily-cold-24/kanso-complete-native-field-ledger.json), and [semantic result](../../../../evidence/v08/daily-cold-24/kanso-native-semantic-result.json).

The two complete ZIP files are [the source workspace](../../../../evidence/v08/daily-cold-24/downloads/kanso-workspace-full.zip) and [the fresh-instance reexport](../../../../evidence/v08/daily-cold-24/downloads/kanso-workspace-fresh-import-reexport.zip).

## Responsive and exact enlarged-text findings

All five required viewports were operated at normal text and exact 2× computed text: **1440×900, 1024×768, 390×844, 320×568 and 390×420**. Atlas's active planned-session surface and settings dialog, Kanso's full document and chapter panel, and Kanso's native canvas and expanded tool surface have separate final screenshots and measurement files.

Every HTMLElement, including HTML, was captured before the font mutation. Each original computed font size was multiplied by exactly two. Every originally numeric computed line height was also multiplied by exactly two. Actual values were measured after settling and again after rerenders. The final 30 measurement sets contain **zero font mismatches, zero numeric line-height mismatches, zero appearance changes, zero disconnected measured elements and zero unmeasured new elements**. [Full typography ledger](../../../../evidence/v08/daily-cold-24/typography-final-ledger.json).

Atlas's HTML root measured 16 → 32 px and line height 25.6 → 51.2 px. Its running inputs reflow into multiple rows at narrow enlarged sizes; I scrolled to the set controls and Save action. The settings dialog can be scrolled and cancelled at every required size, retaining the full note. [Narrow set controls](../../../../evidence/v08/daily-cold-24/atlas-320x568-2x-set-controls.png) and [reachable Save](../../../../evidence/v08/daily-cold-24/atlas-320x568-2x-save-reachable.png).

Kanso's HTML root line height is originally “normal.” Its requested numeric line-height target is recorded as null and its actual value remains “normal.” No numeric doubling is claimed for that case. In the document, 238 original nonnumeric line heights become 243 when the chapter panel opens. The canvas has 316 such elements on desktop and 298 at phone widths. Numeric line heights are doubled exactly. The canvas drawings themselves are native rendered objects; their content was inspected through real zoom, selection and editing, while this matrix measures HTML typography and tool UI.

The meaningful layout costs are visible:

- At **320×568 normal text**, Kanso's title field has 59 px of visible height for 119 px of content. Half the complete title is below an internal scroll boundary, without an ellipsis or comparable continuation cue.
- At **390×844 with 2× text**, that field has 178 px visible for 416 px of content. Control+End reveals its tail at scrollTop 238. The stored title remains exact.
- At **1024×768 with 2× text**, the native canvas toolbar has a 308 px visible scroll area for 1,100 px of tools. A native horizontal wheel gesture brings the Text tool into view. The recovery works, but it must be discovered.

These observations, not the earlier measurement mistakes, explain Kanso's responsive and typography deductions. [Normal title metrics](../../../../evidence/v08/daily-cold-24/kanso-320x568-normal-title-overflow.json), [enlarged title metrics](../../../../evidence/v08/daily-cold-24/kanso-title-2x-readability.json), and [toolbar recovery](../../../../evidence/v08/daily-cold-24/kanso-toolbar-scroll-recovery.json).

## Failure classification and evidence handling

The initial Atlas fixture generator expected an older visible sync phrase. It created the synthetic records but timed out waiting for that text. The review signed in through the visible form and continued with the actual deployed wording. The product was not penalized for this bootstrap expectation.

Several other attempts were explicitly corrected: an already completed navigation, a radio input covered by its visible native label, an inaccessible assumed Ctrl+O import shortcut, a blank-canvas drag that left Undo disabled, a file input overlay intercepting a click on its decorative text, and a missing accessible-text locator. Original failed screenshots and error records remain.

Browser harness failures are retained separately. One initial unhandled download timeout exited the harness with code 1; two later download-save attempts reported that their browser/context had closed. A new private profile with its own download path completed the native Kanso downloads. These runtime incidents do not earn product deductions. The Atlas complete-backup failure persisted after that recovery and in a separate real-time profile; actual CSV downloads worked there.

Initial inline typography mutations caused the rich editor to replace 42 elements, and font transitions also delayed actual values. Those attempts remain in the evidence tree. The final method uses per-element structural rules in an adopted stylesheet, forces computed-style evaluation and settled animation frames, then remeasures all current elements after the actual UI rerender. An early Atlas screenshot also caught a prepaint blank content area; the final settled screenshot is a separate file.

The [methodology and failure ledger](methodology-and-failures.md) maps failures to corrections. The original browser transcripts are retained privately, with account labels removed from the published copies. Screenshots and complete native work files were not edited. Public paths are enumerated exactly; private accounts, profiles and databases are excluded.

## Completion

All review-created browser contexts were closed. The final browser harness exited **0** after its input pipe closed. Atlas and both Kanso fixture processes were stopped through their own process IDs and each reported **exit 0**; final output was drained. The initial browser harness and fixture generator retain their earlier **exit 1** outcomes in the lifecycle record. No other agent's process or shared preview was closed. [Process lifecycle](../../../../evidence/v08/daily-cold-24/process-lifecycle.json).

Phase 1 is sealed as the independent product verdict above. Any subsequent shipping-revision or skill comparison belongs to phase 2 and must preserve this report, its thresholds and its original deductions.
