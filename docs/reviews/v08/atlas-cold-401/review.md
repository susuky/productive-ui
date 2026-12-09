# Training Atlas — independent product verdict 401

Sealed 2026-12-09T16:03:33.425Z before product source, Productive UI Skill, other reviews or scores were read. They remain unread.

**Overall 90.6/100 (exact weighted total 90.62). Daily adoption: Yes. World-class UX: No.**

Criteria sealed 2026-12-09T15:04:03.085Z in criteria-sealed.md. Daily threshold: 80 overall, routine/editing >=8, no unresolved observed loss. World-class threshold: 92 overall, all dimensions >=8, visual >=9, complete workflows without significant unresolved defect.

| Dimension | Weight | Score /10 | Points |
|---|---:|---:|---:|
| Routine workout/note work | 22 | 8.7 | 19.14 |
| Visual hierarchy/composition | 20 | 9.0 | 18.00 |
| Editing/record/media continuity | 18 | 9.3 | 16.74 |
| Cold return/empty recipients | 18 | 9.7 | 17.46 |
| Phone/desktop/text/native zoom | 14 | 8.8 | 12.32 |
| Coherence/comfort | 8 | 8.7 | 6.96 |

The populated home has a distinctive, effective hierarchy. Meaningful native Undo/Redo, Save/readback, all original media, actual offline cold return and two independent empty-recipient continuations succeeded.

Both recipients started with native 0/0/0 output and independently received the same complete cold 365-record/6-media/12-draft output. Each final output has 380/6/12. All original IDs remain; 363 original data objects are unchanged and the other two contain intentional session/set edits. Original media and plan drafts remain exact. Eight original note drafts remain exact; the ninth was continued and saved. Each recipient has new saved and pending work.

Highest-value refinements: full-size/zoomable phone image viewing; pending-plan indication in existing rows; rename “Record set 1” to “Record video for set 1”; shorten the desktop empty hero. The first camera mistake and reps-entry outcome are retained.

Phone views use desktop Chromium viewport emulation. Root/body text treatments are separate. Actual native Chrome 200% zoom was verified and used for native editing/save. Candidate source remained read-only and unread.

The detailed observations below explain the sealed scores. All evidence is under /home/nvidia/ping/productive-ui/evidence/v08/atlas-cold-401/. Native files and raw observations are retained in full. Cleanup and process drain are documented in cleanup.md.


## First-view aesthetics and hierarchy

The empty view establishes a memorable sporting identity through dark forest green, bright yellow-green, a compressed wordmark and the medallion illustration. The first session and import actions are clear on phone. The desktop empty hero is slightly too ceremonial: the document measures 963 pixels tall at a 900-pixel viewport before any training content.

The populated view is stronger. One dark workout panel establishes a useful priority. Original exercise images identify movements; lime load numbers make current work easy to scan. Quiet log rows and aligned progress figures support the main task. At 390 pixels wide, exercise details collapse while the next workout action stays above the fold. Long original titles wrap without obvious collision. The phone’s Today’s log heading, View all and add button are packed closely, but remain usable.

This product largely lets the layout explain its work. Ordinary set entry is not preceded by a paragraph of explanation. Exercise rows, the current set and the notes editor feel coherent and leave room for content. That is why the final visual score remains 9.0 even though several secondary surfaces need refinement.

The initial visual-only impression was 8.7/10, rising to about 9.0 after original content populated the home. Those observations were sealed separately before substantive editing. The final weighted score considers the complete workflows.

Evidence: screens/04-first-empty-desktop-settled-1440.png, 05-first-empty-phone-390.png, 11-first-populated-desktop-1440.png, 12-first-populated-phone-390.png; first-impressions-sealed.md and populated-first-impressions-sealed.md.

## Routine work, native Undo/Redo and saving

I restored the full native input through the application, then worked on **Cedar field — offline upper return · 381**. Its original pending note contained 969 characters. I read all of it, added training-specific content, used native Undo/Redo, saved, closed the editor, navigated away and returned.

The first bench set changed from 37.5 kg to 40 kg through native keyboard input. Undo returned 37.5 and Redo returned 40. Its final saved state was **40 kg × 9**. The completed workout remained completed after navigation.

The first note insertion included newlines; a single Undo left a short preceding input group. A later plain-text insertion had exact before/Undo/Redo correspondence. The native-zoom edit also had exact Undo/Redo and saved readback. All sequences remain in the raw evidence.

The first set action exposed naming ambiguity. I chose **Record set 1** expecting completion and opened a camera dialog. The actual completion action is **Log set 1**. The camera dialog then correctly intercepted an attempted background Finish workout click. Closing it and using the normal log/finish flow succeeded.

An intended reps change to 9 in that first attempt still read as 8; explicit native entry followed by Tab persisted 9. Later native Tab entry in both recipients correctly saved their different loads and reps. The initial outcome remains recorded; a repeatable input race was not established.

Evidence: raw/native-note-edit-undo-redo.json, native-note-undo-redo-sequence.json, native-set-edit.json, set-entry-followup.json, workout-after-navigation-readback.json; screenshots 13–23.

## Complete original content

The original native input has **365 records, six logical attachments and 12 pending drafts**. Its drafts comprise three plan drafts and nine session-note drafts. The exact complete original file is retained as native/original-complete-input.atlas, 660,958 bytes.

I opened all six original attachment relationships through session, block and set attachment controls. These include two 1440 × 900 plan references and 1200 × 800 bench, squat and carry images. Native original downloads match the original payload bytes exactly. Five different payloads serve the six logical attachments because two bench attachments share image content.

Full original notes were compared against the original saved or draft text as appropriate, including notes of 1,407, 1,769 and 2,371 characters. A long original block annotation was retained. The original Wednesday plan draft opened with its restored name, **43.75 kg**, **7 reps** and complete note; the editor displayed Unsaved draft restored.

The final comparisons examine record fields and payload content as well as counts:

- Both recipient outputs retain every one of the **365 original IDs**.
- **363 original record data objects are completely unchanged.**
- The two intentional original changes are the worked session’s status/note/recordedAt and the first set’s weight/reps.
- Each recipient adds one session, four blocks and ten sets: **15 new records**, resulting in **380 records**.
- All six logical media entries and all five different original media payloads remain exact.
- All three original plan drafts retain their original fields, entries and units.
- Eight untouched original note drafts remain exact. The ninth was continued and saved with the complete original text preserved at its start.
- Each recipient has a new pending note, giving a final **three plan drafts plus nine note drafts: 12 total**.

The full native output retains saved notes and pending notes as separate states. The comparisons confirm both rather than assuming that a draft count implies the right content.

Evidence: raw/media-original-results.json, recipient-plan-draft-readback-proof.json, final-native-content-comparison.json, recipient-b-final-native-comparison.json; native/media/ and the complete native artifacts.

## Desktop, phone, large text and actual native browser zoom

The viewport matrix covered **1440 × 900**, **390 × 844** and **320 × 568**. Each was exercised normally, with 200% root font-size and with a separate 200% body font-size treatment. Workout and notes-top/notes-end screenshots are retained for all nine cases.

The root treatment increased editor text from 17 to 34 pixels and line-height from 28.9 to 57.8 pixels. The editor and Save remained usable. At 320 × 568, the editor retained 352 pixels of height under root 200%, and the enlarged Save control stayed within the viewport. No document-width overflow occurred. Narrow large-text workout headers occupy more vertical room, so reaching the first set requires scrolling.

The body-only treatment changed body text from 15 to 32 pixels while the rem-based editor stayed at 17 pixels. Its result is recorded separately; the doubled editor text is evidenced by the root treatment.

Actual native Chrome zoom was performed through the owned X11 browser window using Ctrl+0 and five Ctrl+plus presses. The native browser-frame screenshot shows **200%**. The layout viewport changed from **1440 × 900, DPR 1** to **720 × 450, DPR 2**, with visualViewport scale 1. I edited a note, used native Undo/Redo and saved/read it back at that zoom. Chrome was reset afterward.

Phone evidence uses desktop Chromium at phone viewport sizes. Physical touch gestures, a phone operating-system keyboard and its visual-viewport behavior were not exercised. The media finding below describes the observed viewer and click behavior.

Evidence: raw/responsive-text-matrix.json, native-chrome-zoom.json, native-zoom-meaningful-edit.json; screens/matrix-* and screenshots 35–37.

## Actual cold offline return

The main browser closed normally. Its owned launcher stopped and exited normally. Associated browser/runtime processes were gone, and the local service was unavailable. I launched a new browser process with the same profile and enabled offline mode before navigating to the saved workout route.

The app reopened with the saved **40 × 9** set and exact **1,376-character pending note**. I saved that note offline, reopened it exactly, then appended further meaningful text and left a **1,469-character pending note**. An original bench image opened and downloaded correctly while offline.

The complete native export succeeded through the real file-save dialog while offline. It contains **365 records, six attachments and all 12 drafts**. The browser was then closed normally before recipient testing.

Evidence: raw/cold-closure-proof.json, cold-initial-result.json, cold-note-continuation.json, cold-native-content-summary.json; screenshots 41–45; native/cold-offline-complete.atlas.

## Two independent empty recipients and continuation

A and B used different new state directories, new browser profiles and different owned local ports. Each state/profile was absent before launch. Before receiving data, each produced an **851-byte native export with zero records, zero media and zero drafts**.

Both restored the **same complete cold-offline file independently**. B did not inherit A’s profile or state.

| Work | Recipient A | Recipient B |
|---|---|---|
| Native empty output | 0 records / 0 media / 0 drafts | 0 records / 0 media / 0 drafts |
| Complete received state | 365 / 6 / 12 | 365 / 6 / 12 |
| Original saved set | 40 × 9 | 40 × 9 |
| Original pending note received | 1,469 characters, exact | 1,469 characters, exact |
| Continued original note saved | 1,581 characters | 1,588 characters |
| New workout | Harbour return — steady upper practice · 401 | Harbour evening — measured upper practice · 401B |
| First new set logged | 42.5 × 8 | 37.5 × 8 |
| New saved note | 331 characters, exact readback | 336 characters, exact readback |
| New pending note | 405 characters | 428 characters |
| Original media used | Plan reference | Squat reference |
| Final complete native | 380 / 6 / 12; 677,549 bytes | 380 / 6 / 12; 677,593 bytes |

Each new workout contains four blocks and ten sets, with only the first logged. Both saved and pending note states appear exactly in each complete output. The original media are readable from the restored record and downloadable as the full original file.

Evidence: raw/recipient-empty-proof.json, recipient-empty-native-content.json, recipient-b-empty-proof.json, recipient-continued-original-note.json, recipient-new-workout-note.json, recipient-b-independent-continuation.json, both final native comparison files; screenshots 46–68.

## Refinements with the highest daily value

### 1. Read full-size original images inside the phone workflow

A 1440 × 900 plan reference renders at approximately **315 × 203 pixels** in a nested preview panel at a 390-pixel viewport. Its fine text is unreadable at normal viewing size. Clicking the image did not expand it or open a separate viewer. Original download is available; no direct full-size or zoom action appeared.

Give the existing preview a full-screen, zoomable image surface with a clear return action. Retain original download. Original bytes already survive correctly; reading that content in the training context is the next useful improvement.

Evidence: screens/54-recipient-original-media-readability-phone.png, raw/recipient-original-media-readability.json, recipient-original-media-download.json.

### 2. Identify unfinished plan work in existing rows

The plan overview showed saved names without identifying pending work. I reached the draft by expanding the appropriate day and choosing Edit plan. The editor then announced the restored draft and showed its complete content.

Add a compact draft state and clear continuation action within the existing plan/day row. This gives the user a way to resume without remembering which plan has pending changes.

Evidence: screenshots 56–59; raw/recipient-original-plan-draft-ui.json and recipient-plan-draft-readback-proof.json.

### 3. Give the camera action an explicit accessible name

Use **Record video for set 1** for the action currently named **Record set 1**. The ordinary completion action already says Log. This would prevent the first mistake I made without adding another visible text label to every set row.

Evidence: raw/first-failures-index.json, workout-visible-controls.json, the initial set-entry observations and screenshot 19.

### 4. Shorten the empty desktop hero

Bring the initial actions into a more compact workspace while preserving the identity. The populated home already demonstrates the more effective balance.

Evidence: settled empty screenshots 04/05 and populated screenshots 11/12.

## First failures and method evidence

Full controller input, output and error stacks remain in raw/controller-commands.jsonl and raw/controller-results.jsonl. raw/first-failures-index.json collects the failed attempts.

- The first exec request used an absolute cwd and was rejected before any process started. The single controller started with project-relative cwd.
- Screenshot 03 raced the post-login transition: the image showed the gate while its later DOM observation showed home. Settled screenshots 04/05 support the empty-view finding.
- Native import restored English preference. Two Chinese locators timed out; one broad English text locator matched twice. Role-based navigation then succeeded.
- The camera/Finish attempt and initial reps outcome remain preserved as described above.
- One plan-edit locator targeted a collapsed row. Expanding the day exposed the actual edit action and restored draft.
- The tool-side orchestration context reset once. The remote controller and application sessions continued.
- Oversized stdin submissions for the written report were rejected before dispatch. A dependent join then failed because no text parts had been accepted. These authoring failures are retained. The concise complete verdict subsequently sealed successfully, and this detailed file was written through the file API.

The run reused installed browser/dependencies and the existing complete candidate. No source/dist/archive/profile copies, dependency installs or external downloads were created. Product-native exports and attachment downloads are retained as evidence. Comparisons use actual fields and bytes; no new hash, checksum or fingerprint mechanism was added.

Candidate product source, Productive UI Skill and other review contents remained unread throughout. The neutral entry packet supplied launch/input paths without author scores. Repository change filenames automatically exposed by the initial workspace API were recorded as incidental exposure and were not used as product evidence. This is an absolute assessment of candidate396; there is no matched earlier-candidate comparison.

## Complete native outputs and cleanup

All paths in the table are relative to /home/nvidia/ping/productive-ui/evidence/v08/atlas-cold-401/.

| Artifact | Bytes | Purpose |
|---|---:|---|
| native/original-complete-input.atlas | 660,958 | Complete original input |
| native/pre-cold-complete.atlas | 663,924 | Complete state before closure |
| native/cold-offline-complete.atlas | 664,283 | Complete offline output; both recipients’ input |
| native/recipient-empty-before-import.atlas | 851 | Recipient A’s empty state |
| native/recipient-final-complete.atlas | 677,549 | Recipient A’s full continuation |
| native/recipient-b-empty-before-import.atlas | 851 | Recipient B’s empty state |
| native/recipient-b-final-complete.atlas | 677,593 | Recipient B’s independent full continuation |

The verdict sealed at **2026-12-09T16:03:33.425Z**. All owned browsers, services and X display401 closed normally. The final service and X each exited with code0. All six closed runtime/profile directories were removed; the review artifact runtime directory is empty. Root filesystem use was 75%.

The single managed controller **6c12e74388fc47c18dbf739705863b1d** closed normally, then received stdin EOF. Final observed state: **completed, exit0, cursor170444, has_morefalse**. Full cleanup evidence is in cleanup.md and raw/cleanup.json.
