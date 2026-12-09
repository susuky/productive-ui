# Training Atlas — independent cold evaluation 343

**Sealed result: 92/100. Daily use: YES. First-view wow: NO. World-class UI/UX: NO.**

The product earns a daily-use recommendation through unusually dependable continuity in the work I actually performed. I completed two new workouts, entered twenty real sets, read every original workout and its full note, preserved a separate unfinished workout and two kinds of unsaved draft, and moved everything through two genuinely empty workspaces. Original image downloads remained byte-for-byte identical. The remaining deductions concern backup action clarity, narrow enlarged-text composition, and visual distinction.

This judgment follows the independently written `01-rubric.md` and `02-first-view.md`. Those documents preceded task exploration. I did not read earlier reviews, remediation reports, previous scores, Productive UI Skill, or competitor skill material before sealing this result.

## Score and deductions

| Area | Score | Observed basis |
|---|---:|---|
| Daily execution and editing | **25/25** | The daily plan, actual set entry, keyboard progression, touch entry, complete notes, and unfinished-to-complete continuation all worked in the representative sessions. |
| Information and progress | **15/15** | All eight final workouts were readable; original history, plan relationships, three program plans, and exercise progress were accessible and coherent. |
| Data fidelity and continuity | **24/25** | Full native values, original bytes, drafts, cold offline work, and both transfers passed. **−1:** the Create backup action downloads the current archive while the nearby Download controls can still refer to older listed archives. My first follow-up Download retrieved 108 records after the workspace had grown to 123. |
| Responsive and accessible operation | **17/20** | Desktop, 390 and 320 touch, keyboard, both text200 modes, and native Chrome 200% remained operable. **−2:** at 320 with doubled text, the workout title breaks inside “Wednesday” and the date runs directly into “Sets saved.” **−1:** the secondary Settings action occupies its own footer row in the enlarged note editor and takes scarce reading space. |
| First-view visual design and coherence | **11/15** | Strong loaded-data hierarchy, restrained cyan, consistent surfaces and useful thumbnails. **−4:** the first view remains a familiar dark administrative dashboard, with a sparse empty state and utilitarian icon treatment; it did not produce a distinctive, immediately exceptional visual impression. |
| **Total** | **92/100** | **8 points deducted. No observed content-loss deduction.** |

Daily-use YES means I would use this candidate for the stated phone-and-laptop training workflow. The uninterrupted handling of long notes, planned sets and original images matters more in that decision than the restrained visual character.

First-view-wow NO was recorded before exploring the product. The loaded Today view improved the impression considerably: the active workout is immediately dominant, and frequency, progress and recent history form a useful second level. It still reads as a well-made conventional dashboard.

World-class NO follows the criterion established before testing: unusually polished recurring interaction and visual coherence across sizes. The 320 text200 header loses a recognizable session name, and the note footer retains a secondary row at the moment vertical space is most valuable. Those are visible finishing gaps, alongside the absence of a distinct first-view visual signature.

## Representative daily work

The original native input contained **108 records, 3 original images, and 1 unsaved plan draft**. I restored it through Data and settings, then opened the original unfinished workout and every history item. Six original notes were read in full, with lengths of 316, 1,407, 1,433, 1,429, 1,297 and 1,149 characters. I also opened the related program, its three plans, and the full 1,049-character unsaved plan note. I left the original unfinished workout and plan draft unchanged.

I created **Wednesday — steady bench and rows · 343** from the Wednesday plan and recorded these actual sets:

| Exercise | Load | Repetitions | RPE |
|---|---:|---|---|
| Bench Press | 45 kg total | 6 / 6 / 5 | 7 / 7.5 / 8 |
| Dumbbell Incline Row | 20 kg per hand | 10 / 10 / 9 | 7 / 7.5 / 8 |
| Dumbbell Shoulder Press | 12 kg per hand | 8 / 8 | 7 / 8 |
| Face Pull | 10 kg machine reading | 15 / 15 | 6 / 7 |

I entered the first set with the keyboard, using Tab through weight, repetitions and RPE and Enter on Log. I entered later sets with touch at 390 and 320. The 942-character note includes paragraphs, Traditional Chinese, equipment details, a delta symbol, multiplication signs and an arrow. It saved, reopened and survived reload exactly. The workout was then completed.

The progress view showed the new bench sets alongside older history. The completed workout was discoverable from both history and the related program. Complete action code and input values are retained in `actions.jsonl` and `new-session-input.json`; saved-note readback is in `new-note-save-readback.json`.

The second new session, **Evening — controlled lower practice · 343**, began during the true cold offline test. I recorded one squat set at **62.5 kg × 5, RPE 7.5**, wrote the complete note, and deliberately left nine sets planned. After the first transfer I continued that exact session: two more squat sets, three Romanian deadlift sets, two rear-lunge sets and two calf-raise sets. I appended the follow-up note without deleting the earlier unfinished entry, then completed the session. This was genuine new work between the two transfers.

The final native output contains all twenty entered sets with exact weight, repetitions, RPE, completed state, exercise relations and weight conventions. Both saved new notes are exact, at 942 and 848 characters. The separate 1,394-character pending note draft is also exact. See `new-content-full-value-verification.json`.

## Cold offline: full browser and server shutdown

This sequence used the same main browser profile, not an already-open tab.

1. I added a pending paragraph to the completed Wednesday workout note, producing 1,169 characters, and left it unsaved.
2. I closed the owned Chrome/controller and owned server, drained both processes, and checked all ports 26720–26739. No owned Chrome remained.
3. I relaunched Chrome with the same profile. The only initial page was `about:blank`. Offline was set before the first product navigation.
4. The first product navigation produced real `net::ERR_INTERNET_DISCONNECTED` failures for network requests. The app still opened, with `navigator.onLine === false`.
5. The complete 1,169-character pending note appeared. I appended another offline paragraph, reaching 1,394 characters, and left that draft unsaved.
6. I opened and downloaded all three original images while offline. Every downloaded file matched its original bytes.
7. I created and partly performed the Evening workout described above, saved its complete note, and exported the full native archive offline.

The cold archive contained **138 records, 3 images, 1 plan draft and 1 session-note draft**. Evidence: `cold-before-launch-proof.json`, `cold-first-navigation-result.json`, `cold-unsaved-note-input.json`, `cold-unsaved-note-final.json`, `offline-new-session-input.json`, `cold-original-bytes.json`, and `downloads/offline-transfer1-input.atlas`.

## Two complete restores into genuinely blank workspaces

Each restore used a new account, a new browser profile, a new backend state directory and a distinct owned origin. I exported each empty workspace before importing anything; both native exports contained zero records and zero media.

| Stage | Native records | Images | Unsaved drafts | Result |
|---|---:|---:|---:|---|
| Original input | 108 | 3 | 1 plan | Imported through UI |
| Main workspace after first new workout | 123 | 3 | 1 plan | Original 108 payloads unchanged |
| Cold offline transfer input | 138 | 3 | 1 plan + 1 note | New partially performed workout retained |
| Blank workspace 1 before restore | 0 | 0 | 0 | UI and native export both blank |
| Restore 1 output | 138 | 3 | 1 plan + 1 note | Every payload and draft exact after account ownership mapping |
| New work between restores | 138 | 3 | 1 plan + 1 note | Exactly 10 payloads changed: the Evening session and its remaining nine sets |
| Blank workspace 2 before restore | 0 | 0 | 0 | UI and native export both blank |
| Restore 2 output | 138 | 3 | 1 plan + 1 note | Every payload and draft exact after account ownership mapping |

For each transfer I compared every native record value, the full header and drafts, and every original image byte. Record IDs, creation and update timestamps, and revisions were retained; the transfer changed the account owner fields to the new account. Header equality includes the complete plan-draft fields and complete pending note, with that expected owner mapping.

The final comparison against the original input preserves **all 108 original payloads unchanged**. I then reopened all eight workouts in the final UI, read their full notes, reopened the original unsaved plan draft, and previewed and downloaded all original images again.

| Original image | Exact byte count | Offline | Restore 1 | Restore 2 |
|---|---:|---|---|---|
| squat-setup-205.png | 35,551 | Exact | Exact | Exact |
| hotel-carry-route-avery.png | 37,775 | Exact | Exact | Exact |
| bench-setup-avery.png | 34,982 | Exact | Exact | Exact |

Evidence: `native-transfer1/comparison.json`, `native-transfer2/comparison.json`, their complete before/after native records, `complete-native-verification.json`, `restore2-all-history-ui.json`, `restore2-original-plan-draft-ui.json`, and `restore2-original-bytes.json`. The native comparison reader only assembles the product's existing archive structure and compares full values and bytes; no new digest or fingerprint mechanism was introduced.

## Viewport, text and native zoom observations

Normal desktop testing used 1440×900. Touch work used 390 and 320 CSS-pixel widths. The representative set and note screens stayed within the viewport.

Both text200 modes began independently from an ordinary baseline:

| Measurement | Baseline | Text200 A | Text200 B |
|---|---:|---:|---:|
| Root font | 16 px | 32 px | 16 px |
| Workout title | 20 px | 40 px | 40 px |
| Bench Press heading | 20.8 px | 41.6 px | 41.6 px |
| Set input/select | 16 px | 32 px | 32 px |
| Set input numeric line height | 25.6 px | 51.2 px | 51.2 px |
| Synced text | 12 px | 24 px | 24 px |

Mode A doubles the root and explicitly normalizes actual text to twice each baseline computed font size. Mode B leaves the root at baseline and doubles actual text and form-control fonts and numeric line heights from their baseline values. Neither uses CSS zoom. Full measured samples, rectangles and document widths are retained for desktop plan draft, desktop workout, 390 and 320 workout and note screens.

Both modes allowed the key fields to be focused, long notes to be read through the end, and the Save notes action to be reached. The original note value remained exact. The narrow set inputs reflowed onto two rows instead of overflowing.

**Finding R1, −2:** the 320 text200 header breaks “Wednesday” into “Wednesda” and “y —…” and visually joins `12/09/2026Sets saved`. Reproduce by opening the Wednesday workout at 320 and applying either independently measured text200 mode. The session's distinguishing words are lost from the heading. Screens: `text200-B-320-workout.png` and `text200-A-320-workout.png`.

**Finding R2, −1:** in the 320 text200 note editor, Settings sits on a separate row below Save notes. Reproduce by opening Workout notes in either text200 mode at 320. The secondary control takes a full row in a constrained reading/editing panel. Screen: `text200-B-320-notes.png`. Save remains reachable and the complete note remains editable.

Native Chrome 200% was set through **chrome://settings/appearance → Page zoom → 200%**. Measurements changed from 1440×900 with DPR 1 to 720×450 with DPR 2; root font stayed 16 px, CSS zoom stayed 1, and visualViewport.scale stayed 1. At a physical 640×1480 viewport the app measured 320×740 with DPR 2. At 780×1688 it measured 390×844. I performed the nine remaining Evening sets and saved the appended note at native zoom, then previewed and downloaded originals. The complete session survived the second restore.

Settled native-zoom evidence: `46-native200-320-workout-settled.png`, `47-native200-320-notes.png`, `48-native200-390-original-preview-settled.png`, `49-native200-today.png`, and `native-chrome200-metrics.json`.

## Backup clarity finding and retained first result

**Finding D1, −1:** after creating a current backup, the nearby list still offered historical Download buttons. I followed Create backup with the first visible Download and retrieved an older 108-record archive, despite the current workspace containing 123 records. The first file is retained as `downloads/main-before-cold.atlas`. The correct current archive, captured from the download triggered by Create backup itself, is retained as `downloads/main-current.atlas`.

Reproduction:

1. Restore the original input, then add and complete the Wednesday session.
2. Open Data and settings and choose Create backup.
3. Follow the visible Download action in the existing list.
4. Inspect that file's record count and date: in this run it was the earlier 108-record archive.

The listed archive did show its older date and record count. The one-point deduction is for the competing action sequence and current-file feedback. I observed no loss in the correctly created current archive. Screen: `29-main-export.png`; both original download results are retained.

## First failures and interpretation

Raw first attempts have been retained. The action log includes three early controller mistakes: selecting Settings as a button when it was a link, a variable-name error while inspecting fields, and assuming the program list had reset after reload. It also includes two later evidence/cleanup scripting errors. These are evaluator errors and receive no product deduction.

The early native-200 screenshots numbered 39–42 were taken while the Chrome Settings page retained foreground activity. The app's delayed painting produced blank or unsettled captures. Bringing the owned app page to the foreground produced the settled screens 46–49 and normal interaction. All original captures remain; the score uses the settled evidence and the actual completed native-zoom work.

The public evidence contains browser error URLs and error text, not session-header values. Runtime authentication and browser profiles remain under the owned artifact directory.

## Evidence and replay map

Evidence root: `/home/nvidia/ping/productive-ui/evidence/v08/atlas-cold-343`.

- **Complete starting input:** `downloads/original-input.atlas`, plus the frozen candidate copy and its original images under the owned artifact directory.
- **UI action replay:** `actions.jsonl` contains successful action code, results and original failure records; `controller-owned.mjs` is the independently used controller.
- **New content inputs:** `new-session-input.json`, `offline-new-session-input.json`, `between-transfers-new-work.json`, both cold-note input files.
- **Native outputs:** all main, cold, blank, first-transfer and second-transfer archives under `downloads/`; comparison folders retain full decoded records and original media bytes.
- **Full UI readings:** `history-full-ui.json`, `original-workout-notes-ui.json`, `program-plans-draft-ui.json`, `restore1-ui-readback.json`, `restore2-all-history-ui.json`, and `restore2-original-plan-draft-ui.json`.
- **Key visual evidence:** first view 02/03/07; daily entry 18/19/20/21; progress 23–26; original draft 28/54; cold 31–34; empty workspaces 35/45; completed restores 36/51; native zoom 46–49; final originals 53.
- **Cleanup:** `final-cleanup-proof.json` records all twenty allowed ports clear and no owned Chrome, server or controller processes.

All source, dist, runtime, browser profile and controller changes were confined to the owned directories. The frozen source was read-only. Existing production services and their data were not modified, deployed or restarted. No build was needed. All owned long-running processes exited with code 0 and their output was drained before this report was sealed.
