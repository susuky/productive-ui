# Training Atlas 325 — implementation report

## Delivered result

The frozen candidate uses the selected Precision direction across Today, the workout workspace and Analysis. It retains the complete 314 native input and personal appearance preference. The work includes a native pending-notes backup defect discovered during real recovery, its correction, and a completed two-device native transfer chain.

This is a builder report. No review scores are assigned, and prior sealed review scores remain unchanged.

- [Neutral reviewer start](REVIEWER-START.md)
- [Before / after gallery](COMPARISON.html)
- [Source changes](source-changes.patch)
- [Notes draft incident](NOTES-DRAFT-INCIDENT.md)
- [Evidence index](EVIDENCE-INDEX.md)
- [Reproduction](REPRODUCE.md)
- [Cleanup](CLEANUP.md)

Frozen source: /home/nvidia/ping/productive-ui/.artifacts/actual-refinement-325/frozen/atlas-source. Frozen build: the adjacent atlas-dist directory. Complete source, static exercise media, public assets and launcher are retained.

## Design choice and resulting hierarchy

Two complete native compositions were tested with the same 108-record input, Graphite preference, 1440 × 900 desktop and 390 × 844 phone viewport.

Precision uses the existing UI family, tabular values, palette-derived surfaces and a shared action accent. Editorial journal uses serif titles, asymmetrical records and ruled surfaces. The journal prototype initially exposed inherited phone flex ordering; the first capture remains, followed by a corrected comparison. Even after that correction, the journal composition devoted more space to reading and a short desktop log left a large blank region. Precision was selected for repeated training work.

The final implementation does more than restyle the active card:

- Today replaces the paper/serif island with the user's chosen appearance palette. The session title and Continue action carry the main emphasis. Actual progress values use a larger scale.
- Desktop workout shows two complete exercise workspaces side by side. All six original planned sets, previous-value references, exercise identities, notes and controls remain. Cards stay in a single column when their working width requires it.
- Analysis shares its date range with the period control and places Add exercise inside the existing selection group. The selected series use the same palette roles as the actual chart. Controls stop occupying separate secondary rows.
- Workout title, date/count and actions use the existing header and command bar. A narrow title disclosure opens the full original title. At 320px, the completed-work command bar with media remains 51px high and retains 44px action targets.
- At actual Chrome 200% and CSS width 160px, bottom navigation stays on one row. Today, Log and More remain visible; Health and Food use the existing More menu. The measured footer is 52.2–55px high, with every visible target over 44px in both dimensions.
- Existing save controls now name their scope: Save changes, Save notes, Finish workout and Sets saved. No explanatory banner or secondary instruction row was added.

The original light/dark and custom palette behavior remains authoritative. Native Paper and Graphite captures are retained in native-appearance-preservation.json and screenshots/paper-*.

## Matched visual evidence

The final bench11 build was captured against the original-only profile, then exported natively. That export contains 108 records, with zero complete record business differences, the original plan draft unchanged and all three media byte sequences unchanged. Its header adds empty trainingDrafts and sessionNoteDrafts arrays; that raw difference is retained.

| Condition | Before | Final |
| --- | ---: | ---: |
| Analysis chart workspace top, 390 × 844 | 622.38px | 437.77px |
| Analysis chart workspace top, 320 × 568 | 679.97px | 460.44px |
| Today active-work height, 390 × 844 | 231.33px | 319.25px |
| Today active-work height, 320 × 568 | 274.09px | 359.03px |
| Final normal / fixed-root 200% / root + text 200% captures | — | 27; zero horizontal overflow |
| Final actual Chrome page zoom 200% captures | — | 9; zero horizontal overflow |

The Analysis workspace starts 184.61px earlier on phone and 219.53px earlier at 320px. Its real time axis, series and the 49.4kg Bench Press reading are present in the phone capture.

Today deliberately gives the current workout more height. The following progress content starts later. At larger text sizes, five first-screen workspace measurements are below the fold: workout 320 fixed-root/root+text, Analysis 390 root+text, and Analysis 320 fixed-root/root+text. Those screenshots and measurement errors are retained. Vertical scrolling is part of those layouts.

The complete final families are:
- screenshots/final-bench11-original-{today,workout,progress}-{desktop,phone,narrow}-{normal,fixed-root200,root-text200}.{jpg,json}
- screenshots/final-bench11-original-chrome200-{today,workout,progress}-{desktop,phone,narrow}.{jpg,json}

The actual Chrome setting was 2, producing CSS widths 720, 195 and 160 for the physical 1440, 390 and 320 viewports, at DPR 2. This is separate from the fixed-CSS-viewport text enlargement tests.

## Complete native content and real work

The supplied archive has 108 records: 12 exercises, 6 sessions, 19 blocks, 57 sets, 3 plans, 3 plan versions, 1 training block, 1 preference record, 3 media assets and 3 media links, plus an unfinished plan draft.

All six original session notes were opened and read in full: 1,149, 1,407, 1,297, 1,429, 316 and 1,433 characters. The original unfinished plan form was reopened with its full note and fields. Plan relationships and previous-set histories were opened. Native note Undo/Redo was verified. A planned set was edited and restored with native Undo/Redo at actual Chrome 200%; its retained set-input draft remains explicitly visible in the raw backup comparison.

The original media are:
- hotel-carry-route-avery.png — 37,775 bytes, 1200 × 800.
- bench-setup-avery.png — 34,982 bytes, 1200 × 800.
- squat-setup-205.png — 35,551 bytes, 1200 × 800.

Each was opened natively at full resolution and downloaded. Direct bytes match the supplied originals. Narrative references to an equipment list or text filename were retained as references; no unavailable file content was invented.

### First completed new workout

325 — bench and row, controlled return contains six logged sets and 32 minutes:
- Bench Press: 45 × 8 at RPE 7; 45 × 8 at RPE 8; 42.5 × 10 at RPE 8.
- Dumbbell Incline Row, per hand: 20 × 10 at RPE 7; 20 × 10 at RPE 7.5; 18 × 12 at RPE 8.

A deleted set was restored through native Undo. The first three sets were logged with keyboard Enter at 320px and 200% text; the remaining three used Chrome touch events. The complete note and an actual original bench attachment were saved, and Finish workout completed the session. The original unfinished Lower A remains 0/6.

### Second completed new workout after restoration

On the first fresh restored device, 325 — restored device, lower session contains six logged sets, 35 minutes and a 1,489-character note:
- Barbell Squat: 62.5 × 5 at RPE 7; 60 × 6 at RPE 7; 60 × 6 at RPE 7.5.
- Romanian Deadlift: 50 × 8 at RPE 7; 50 × 8 at RPE 7.5; 50 × 8 at RPE 8.

Keyboard and native touch were used. The last touch collector initially rejected a blocked target at 5/6; its original failure and state are retained. Scrolling the remaining target to a clear native hit position completed the sixth set. The original squat image was attached, opened and downloaded with identical bytes. Native export verifies completed status, 2,100 seconds, all six completed sets and the exact full note.

## Pending notes defect and correction

The first whole-cold script clicked Save notes and immediately reloaded. The native editor restored the pending 1,387-character draft, which the script incorrectly accepted as a successful committed save. The resulting archive contained the 1,202-character committed record and no complete 1,387-character value in its header, manifest, 119 records or any native entry. The first true-empty restore caught that omission.

The first archive, full draft text, original false-success result, first restore and a closed copy of the affected profile are all preserved. The original click-to-reload interval had no DOM sample; the report does not invent a completion event.

The product correction adds pending session notes to the existing native header and restores them in both existing restore paths, with the original session identity and destination ownership. Existing draft progress counts include them. The existing archive container and encoding remain unchanged. The command bar's Saved message is now Sets saved.

A new empty profile then imported the unsubmitted 1,387-character draft. Its native editor restored the full value. After continuation to 1,450 characters, close/reopen and another native export retained the full pending draft while the committed record stayed 1,202 characters. Source and restored archives had zero complete business/header differences after explicit ownership mapping, with all media bytes identical.

A separately observed successful submission showed Save notes, then Saving… with a disabled button, then dialog closure. A readonly durable record read initiated at closure contained all 1,387 characters and a null draft. Reload and native export confirmed the same complete committed value. See NOTES-DRAFT-INCIDENT.md for the timeline and exact evidence paths.

## Whole cold and two empty restoration chain

All owned Chrome, application servers and controller exited before the corrected cold replay. Ports 26460–26479 were all closed. The same persistent profile started at about:blank; offline mode was applied before its first app navigation. HTTP cache was disabled, and one unique no-store request with service-worker bypass failed with net::ERR_INTERNET_DISCONNECTED. navigator.onLine remained true in this Chrome; that raw flag is recorded alongside the failed request.

Offline native operation read all six original notes, reopened the original plan draft and opened/downloaded all three originals. The new completed-work note was continued to 1,557 characters, submitted through actual completion, reloaded and exported. The native archive contains the complete 1,557-character record and no pending note draft. Original data, plan draft and media remain unchanged. Native Strength Level CSV bytes match the earlier completed workout.

The successful transfer chain uses fresh empty1b and empty2 profiles and fresh runtimes. Each began with about:blank and zero cookies, and each produced a native empty backup with zero records, drafts and media before import.

| Stage | Native records | Complete comparison |
| --- | ---: | --- |
| Corrected cold export → empty1b import/export | 119 → 119 | Zero record and header business differences; 4 media byte sequences identical; CSV identical |
| Full new lower workout on empty1b | 119 → 130 | Original 108 records and plan draft unchanged; six new logged sets, full note and original attachment |
| empty1b final export → empty2 import/export | 130 → 130 | Zero record and header business differences; 5 media byte sequences identical; CSV identical |
| empty2 after complete native reading and export | 130 → 130 | Still zero record/header business differences and identical media |

On empty2, all eight complete session notes were opened natively, the original plan draft was reopened, and all five media associations were opened and downloaded. The original active workout remains 0/6. The final customer CSV is 2,819 bytes with 64 CSV rows including its header; all rows are recorded in empty2-native-customer-csv.json.

Comparison retains all raw record/header differences. Only explicit ownership fields and draft-key namespaces are normalized for cross-account business comparison. Complete whitespace and newlines are compared. Media use direct byte equality. No hashes or new integrity mechanism were introduced.

## Changed source and build

Seven source files changed: App.tsx, TrainingBench.css, WorkoutForm.tsx, offline-backup.ts, main.tsx, ExerciseInsights.tsx and Training.tsx. The exact unified patch and file list are retained. The final owned build passed TypeScript and Vite with --configLoader native, using the owned cache/output and read-only installed dependencies.

The formal Training Atlas and Kanso directories, frozen314, shared19544/PID3307356 and tasks176/177 were not modified. No commit or push was performed. The final cleanup proves all 20 owned ports closed, 40 observed owned PIDs absent and every owned Chrome/server log ending with exit evidence.
