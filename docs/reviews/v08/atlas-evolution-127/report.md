# Training Atlas evolution127 — implementation and integration handoff

The effective candidate addresses all five cold123 findings and the pending/saved-value failures revealed by the same native editing flow. The original [cold123 review](../atlas-cold-123/phase1.md), rubric, 94/100 result and H1–H9 remain frozen.

**Integrate the 11 files listed in [effective-manifest.json](effective-manifest.json).** Every entry has path, beforeSnapshot and finalSnapshot. All before snapshots are exact original actual120 source bytes. At the final freeze, every actual file still matched its before snapshot. The effective snapshot is **evidence/v08/atlas-evolution-127/source-effective** and the built reference is **.artifacts/atlas-evolution-127/dist-effective-frozen**.

The first freeze and all earlier captures remain intact. The full 16-case ordinary-session matrix and whole-browser cold-offline run belong to the first freeze. The final source adds a focused pending/header/value-capacity follow-up, with native save/reload/restoration and one desktop normal-size check. That boundary is recorded in the effective manifest and [actual screenshot index](evidence-index.md).

## Changes and their effect

### F1 — First-use height

The first-session icon and heading share a compact grid row, with the primary Start training action below. The forest/chartreuse identity, native action and actual populated Today content remain. The first-use hero is 188.80px rather than 334.89px at 1440×960 normal text. At 320×568 true 2× it is 270.80px rather than 346.80px, with the action beginning 72px earlier.

At 390px true 2× the hero is effectively unchanged in height (270.53→270.80px); the action moves down 4.27px. The complete measured table below retains that result. The first-use component files stayed byte-identical from the initial eight captures through the effective source. A later native pointer action opened the real session form from the empty account.

### F2 — Context for the existing header tools

The existing devices and coach controls carry short visible labels, 裝置 and 教練, inside their existing row. Their accessible names and actions remain. The native devices dialog was opened with keyboard Enter and closed; the coach dialog was opened with the pointer and closed. Populated Today was captured before/after at desktop and phone sizes, normal and enlarged text, using the imported records.

### F3 — Session reuse in the existing action position

For a completed session with exercises, the existing More control becomes **重用**, with accessible name **重用與更多操作**. Its first native action is **保存為模板**, followed by the existing copy-session action. The entry path has two activations. There is no separate template button or extra toolbar row.

While changes are pending, the session reuse tools are hidden until the existing Save action completes. The mobile Save button uses 4px horizontal padding and a 44px minimum width; its text size is unchanged. At 320px true 2×, the pending command row is 59.41px tall with date, Save and Notes together. After save it returns to 49.41px with date, Notes and Reuse.

The original template handler, complete source note, source references, planned prescriptions, default 150-second rest and native rehearsal semantics are preserved.

### F4 — Shared context and compact ordinary completed sets

The new shared-column treatment requires exactly weight and repetitions, in that order, with every rendered row agreeing on native field keys and complete labels. Paired-hand rows are excluded. Time, distance and mixed historical fields keep their native layout.

Full weight meaning appears once in the existing exercise metadata: 總重量 kg, 單手重量 kg or 器械顯示值 kg. The numeric heading says kg. Native input accessible names retain the full meaning. Ordinary completed rows share their headings; their existing numbered button opens More and retains the native reorder handler. Its duplicate More button is omitted for those completed rows.

At 320px true 2× an ordinary completed row is 82.203125px rather than 155.390625px. Three adjacent sets occupy 246.609375px rather than 466.171875px, a 47.1% reduction. The first usable row’s lowest control ends at 379.8125px rather than 406.390625px. Normal phone rows are 61px rather than 108px. Desktop row height remains unchanged.

The final follow-up handles the actual larger live editor and saved values that exceed their ordinary column capacity. In a narrow container relative to its actual font, a pending row uses two field levels with a growing action gutter. A completed row also reflows when its actual weight string exceeds the 4ch slot or repetitions exceed the 3ch slot. This general capacity rule contains no fixture-specific value. Ordinary completed values retain the compact four-column layout.

In the final native 320px true 2× check, 18.25 fits completely during editing at the original active font doubled to 36px, and after saving/reloading at 32px. Save and More are at least 44px and do not overlap. The enlarged pending row is 206.78px and the saved five-character-value row is 195px; ordinary adjacent completed rows remain 82.20px. The original 17.5 value was restored through the native Save action and reloaded. These taller exceptional rows preserve complete values and real controls.

### F5 — The note dialog names its current mode

The modal title follows the existing SessionForm mode: 當日筆記 while editing notes and 訓練設定 while showing session settings. The same real session-title input and history remain. At 320×568 true 2×, a title insertion and native Undo restored the exact full bilingual title; returning to note mode preserved the full note.

## Exact fixture and native data

The original import was **evidence/v08/atlas-cold-123/native-export-a.atlas**. It contains 30 records: four exercises, three sessions, six blocks, 15 sets, one plan and one plan version. The two completed-session notes are 1395 and 1394 characters. Full original bilingual titles, punctuation, line breaks, relationships and arrays were used.

| Exercise | Weight meaning | Completed values, weight × repetitions @ RPE |
|---|---|---|
| 槓鈴深蹲 | Total kg | 55×8@7; 57.5×7@7.5; 60×6@8 |
| 羅馬尼亞硬舉 | Total kg | 42.5×10@7; 45×9@8 |
| 啞鈴臥推 | Each-hand kg | 17.5×10@7; 20×8@8; 20×7@8.5 |
| 坐姿滑輪划船 | Machine-display kg | 32.5×12@7.5; 35×10@8 |

Both empty owned accounts imported the actual .atlas file through the native file chooser and restore UI. The original-to-candidate initial re-export compared 1016 raw field entries before classifying differences. All 30 IDs, raw record-stream order, original timestamps, complete strings, array ordering and relationships matched.

The initial fresh-account differences were explicitly enumerated:

- Thirty record userId owner remaps.
- The native stream header ownerId remap.
- Seven manifest-envelope fields: id, ownerId, createdAt, snapshotRevision, entries[0].sha256, entries[0].chunks[0].sha256 and checksum.

The existing native-format integrity values were read and compared as stored fields. The comparison added no integrity computation. Full raw and ID-aligned ledgers are retained, including equal entries, before any classification.

After the first native editing and template/rehearsal operations, the export contained 40 records. All original IDs and relative stream order remained. The added ten records are one plan, one plan version, one session, two blocks and five planned sets. Among original records, only Session A and the first dumbbell set changed revision and updatedAt after their deliberate edit-and-restore cycles. Their original user content, values and relationships were exact. All 14 changed/additional envelope paths, new native stream owner and owner remaps remain enumerated in the full difference files.

The final narrow follow-up used another fresh account restored from the same original 30-record file. Its final native export still has exactly 30 records and the original stream order. Every original value, full note, timestamp and relationship was compared. Only the intentionally edited dumbbell set’s revision and updatedAt differ beyond owner remapping; revision 1→5 records the two completed edit/restore cycles needed for the observed pending and saved-value fixes.

Evidence: [initial native comparison](../../../../evidence/v08/atlas-evolution-127/native-original-to-candidate-initial-summary.json), [first full native operations comparison](../../../../evidence/v08/atlas-evolution-127/native-original-to-final-summary.json), [effective follow-up comparison](../../../../evidence/v08/atlas-evolution-127/followup-pending/native-followup-original-to-final-summary.json). The corresponding all-fields, all-raw-differences, id-aligned-fields, id-aligned-differences and decoded source/result JSON files are adjacent.

## Native interactions verified

The full Session A note received a keyboard insertion in its middle. Native Undo restored the exact original; Redo restored the exact amended string. Save and reload retained it. Keyboard deletion, Save and reload then restored the entire original.

The native first dumbbell set was edited from 17.5 to 18.25, saved and reloaded with the same record ID, then restored to 17.5. Returning to the actual history list and reopening preserved the full working values. The final follow-up repeated this exact changed-risk path, including the pending and saved render states, native pointer More, native keyboard field order, 44px targets and complete visible text.

Template creation used the labelled Reuse menu and its first action. The complete Session A note and 150-second default rest were retained in the new plan and version. The generated rehearsal kept all five planned weights/repetitions, reset completion and measured RPE, and preserved the original completed session.

The native rehearsal keeps its own session note empty. Its full inherited template text is displayed through **更多操作 → 查看課表** and stored in the linked plan/version. Both the original rehearsal and the newly created rehearsal were read this way. This exact storage relationship is preserved.

The e120 mixed native fixture was restored separately: 21 original records, including **35 kg / 30 seconds / 12 repetitions / RPE 7** in Atlas120 mixed hold. Its table has no shared-columns attribute. The native keyboard order remained weight → time → repetitions → RPE. A real change to 31 seconds was saved/reloaded, then restored to 30 and saved/reloaded. The complete native re-export retained all 21 original IDs and content; only that set’s revision/updatedAt changed beyond owner remaps.

Evidence: [note keyboard loop](../../../../evidence/v08/atlas-evolution-127/final-note-keyboard-undo-redo-save-reload.json), [dialog mode and title history](../../../../evidence/v08/atlas-evolution-127/final-note-mode.json), [template/rehearsal](../../../../evidence/v08/atlas-evolution-127/final-template-save-reuse.json), [mixed-field follow-up](../../../../evidence/v08/atlas-evolution-127/final-mixed-native-followup.json), [effective pending/saved loop](../../../../evidence/v08/atlas-evolution-127/followup-pending/final-pending-save-reload-restore.json).

## Matched geometry

These measurements use direct browser rectangles in CSS pixels. “First usable bottom” includes all controls in the first working row. There is no composite score.

### First-use hero and action

| Viewport / text | Hero height before → after | Action top before → after |
|---|---:|---:|
| 1440×960 / 1× | 334.89 → 188.80 | 332.45 → 200.80 |
| 1440×960 / 2× | 422.11 → 250.80 | 452.88 → 296.00 |
| 390×844 / 1× | 222.66 → 146.39 | 234.45 → 162.19 |
| 390×844 / 2× | 270.53 → 270.80 | 303.52 → 307.78 |
| 320×568 / 1× | 222.39 → 146.39 | 234.19 → 162.19 |
| 320×568 / 2× | 346.80 → 270.80 | 379.78 → 307.78 |
| 390×480 / 1× | 222.66 → 146.39 | 234.45 → 162.19 |
| 390×480 / 2× | 270.53 → 270.80 | 303.52 → 307.78 |

### Ordinary completed-session matrix, first freeze

| Case | Header height before → after | Row height before → after | First usable bottom before → after | Three-set span before → after |
|---|---:|---:|---:|---:|
| 1440x960-1x-sessionA | 154.56 → 154.56 | 56.50 → 56.50 | 356.16 → 356.16 | 168.50 → 168.50 |
| 1440x960-1x-sessionB | 154.56 → 154.56 | 56.50 → 56.50 | 356.16 → 356.16 | 168.50 → 168.50 |
| 1440x960-2x-sessionA | 248.19 → 248.19 | 77.70 → 77.70 | 523.19 → 523.19 | 232.11 → 232.11 |
| 1440x960-2x-sessionB | 248.19 → 248.19 | 77.70 → 77.70 | 523.19 → 523.19 | 232.11 → 232.11 |
| 390x844-1x-sessionA | 115.30 → 115.30 | 108.00 → 61.00 | 388.89 → 368.48 | 324.00 → 183.00 |
| 390x844-1x-sessionB | 115.30 → 115.30 | 108.00 → 61.00 | 388.89 → 368.48 | 324.00 → 183.00 |
| 390x844-2x-sessionA | 107.80 → 108.20 | 132.20 → 82.20 | 416.80 → 413.41 | 396.61 → 246.61 |
| 390x844-2x-sessionB | 107.80 → 108.20 | 155.39 → 82.20 | 439.98 → 413.41 | 466.17 → 246.61 |
| 320x568-1x-sessionA | 115.30 → 115.30 | 108.00 → 61.00 | 355.30 → 334.89 | 324.00 → 183.00 |
| 320x568-1x-sessionB | 115.30 → 115.30 | 108.00 → 61.00 | 355.30 → 334.89 | 324.00 → 183.00 |
| 320x568-2x-sessionA | 107.80 → 108.20 | 155.39 → 82.20 | 406.39 → 379.81 | 466.17 → 246.61 |
| 320x568-2x-sessionB | 107.80 → 108.20 | 155.39 → 82.20 | 406.39 → 379.81 | 466.17 → 246.61 |
| 390x480-1x-sessionA | 115.30 → 115.30 | 108.00 → 61.00 | 355.30 → 334.89 | 324.00 → 183.00 |
| 390x480-1x-sessionB | 115.30 → 115.30 | 108.00 → 61.00 | 355.30 → 334.89 | 324.00 → 183.00 |
| 390x480-2x-sessionA | 107.80 → 108.20 | 132.20 → 82.20 | 383.20 → 379.81 | 396.61 → 246.61 |
| 390x480-2x-sessionB | 107.80 → 108.20 | 155.39 → 82.20 | 406.39 → 379.81 | 466.17 → 246.61 |

The eight first-use pairs and 16 session/view/text pairs have direct screenshot links in [evidence-index.md](evidence-index.md). Full-title expansion, fractional values, both exercises, More reachability and keyboard order are recorded with each case.

For true 2×, the root stays 16px and zoom 1. Every non-root element’s own computed font and finite pixel line-height is collected before alteration and doubled independently. Normal/auto/unknown line-height values are retained in each audit. The original pending capture was taken after enlarging the pre-edit DOM; the final follow-up corrects that gap by recollecting every element after the pending render, including new Save labels and the native active input’s 18px font.

## Whole-browser cold offline evidence

This run belongs to the first frozen source, whose exact source and dist remain retained.

Both original browser contexts were closed and all their owned Chrome processes disappeared. Both owned runtimes exited 0. A new persistent browser process opened profile-b at about:blank; offline mode was set before its first navigation. Its Chrome PIDs were disjoint from the old process set, and both owned service ports were closed.

The first navigation to the stopped 24265 service loaded the native cached app. Both full original notes, all ten completed values, the original planned rehearsal and the new planned rehearsal were read. Both complete linked template notes were exact.

A real offline keyboard addition to Session B was saved and reloaded offline. The addition was then removed with the keyboard, saved and reloaded; the entire original note was restored. Runtime ports remained closed throughout. The follow-up’s four source-file changes were validated separately with the narrow pending/saved flow above.

Evidence: [whole-process shutdown](../../../../evidence/v08/atlas-evolution-127/cold-close-whole-browsers-and-runtimes.json), [offline before first navigation](../../../../evidence/v08/atlas-evolution-127/cold-offline-before-first-navigation.json), [offline full result](../../../../evidence/v08/atlas-evolution-127/cold-offline-complete.json), [offline edit/reload/restore](../../../../evidence/v08/atlas-evolution-127/cold-offline-note-edit-save-reload-restore.json).

## Builds and retained source stages

| Source stage | TypeScript | Vite build |
|---|---|---|
| First freeze | exit 0 / 14.327s | exit 0 / 5.626s |
| Effective follow-up | exit 0 / 13.267s | exit 0 / 5.364s |

[First build record](../../../../evidence/v08/atlas-evolution-127/candidate-checks.json) · [Effective build record](../../../../evidence/v08/atlas-evolution-127/followup-checks.json)

The thin candidate reused actual dependencies and backend source through symlinks, with the frontend overlay copied into its own small workspace. It ran the actual project TypeScript configuration with node node_modules/typescript/bin/tsc --noEmit, and the native apps/web/vite.config.ts through Vite with its own outDir. Exercise media stayed linked to the existing read-only assets.

The first frozen source is in evidence/v08/atlas-evolution-127/source with its original manifest and source.patch. The effective source is in source-effective. source-effective.patch compares original actual120 preimages to the effective result; source-followup.patch compares the first freeze to the final four-file follow-up. No actual-project git action, backend/configuration edit, service restart, shipping Skill change or canonical-gallery change was performed by this builder.

## Failures and assumptions retained

| Observation | Classification and disposition | Retained evidence |
|---|---|---|
| Thin candidate’s first typecheck missed apps/mcp | Candidate setup; added the existing dependency/source symlink, then typechecked | first-build-thin-link-error files |
| Source lookup assumed a standalone WorkoutActions.tsx | Read-path assumption; component is inline in Training.tsx | Durable process 8a0367a4d442458ea8c538c8514ea809 |
| Initial matrix expected inputs.json.expectedNote | Fixture-harness assumption; read the exact final note from the original .atlas instead | harness-note-keyerror-classification.json, initial-harness-note-keyerror |
| Template-literal quoting/reference errors | Orchestration syntax, before remote execution | harness-write-parser-error.json; evidence-index-harness-parser-failure.json |
| Initial enlarged two-level ordinary layout saved only about 10px per row | Observed design result; replaced duplicate completed actions with the existing numbered More control | iteration-decision.json, initial-source, early matrix |
| Combined completed number inherited a 40px desktop target | Product geometry; number column/control corrected to at least 44px | target-width-failure.json, first-final-target-failure |
| Standalone session-template button occupied a separate row | Product layout; existing More became contextual Reuse | final-preview images, contextual-followup-decision.json |
| Long shared total-weight heading split inside a narrow numeric column | Product readability; full meaning moved into existing exercise metadata | before-contextual-followup snapshots and original images |
| Rehearsal own note was expected to equal the template note | Harness semantic assumption; native View plan exposes the full linked note | failure-10.json, template-note-harness-assumption.json |
| Navigation after creating an active rehearsal was assumed to show the list | Harness navigation assumption; used native Return to list | failure-13.json, rehearsal-navigation-assumption.json |
| Mixed check observed the old detail button during a route transition | Harness transition assumption; observed the already-saved 31-second value and restored it once after the native view settled | failure-17.json, mixed-navigation-transition-assumption.json |
| Original pending image missed new-mount text enlargement | Coverage gap; complete state-specific audit exposed actual 36px clipping and overlapping Save/More | followup-pending/new-mount-text-audit-failure.json, pending images |
| Pending header wrapped Reuse, then Notes at the narrower scrollbar width | Product layout; hide session reuse while saving and reduce Save horizontal padding while retaining text and target size | final-current-set-edited-2x.jpg; followup-pending/pending-scrollbar-width-observation.json |
| Saved 18.25 returned to a too-narrow ordinary slot | Product value fit; generic 4ch/3ch capacity rule reflows only exceptional narrow rows | followup-pending/saved-wide-value-observation.json; pending-fixed-captures |
| Combined transcript/preparation exceeded tool argument size; dependent build found no script | Harness sequencing/argument error; rejected preparation made no source change, then bounded preparation and inspected dependency result | followup-command-size-failure.json; durable tool trail |
| Temporary executor capacity/queued observations | Same existing jobs/processes were observed; shared processes were not cancelled | Durable task trail and both driver transcripts |

The original cold123 H1–H9 remain at [phase1.md](../atlas-cold-123/phase1.md). Both main and follow-up driver action logs, raw outputs, old screenshots, source stages and native exports remain. No failure was converted into a new score.

## Resource cleanup and integration

The first driver exited 0; both original owned runtimes exited 0. The follow-up driver exited 0; its owned runtime exited 0. All owned Chrome processes, test profiles, SQLite/auth/internal-backup scratch were closed or removed. Native original/export files, source snapshots, logs and screenshots are retained. Both owned ports are closed, shared 19544 remained reachable, and final root disk use is 76%.

[First cleanup](../../../../evidence/v08/atlas-evolution-127/final-runtime-cleanup.json) · [Follow-up cleanup](../../../../evidence/v08/atlas-evolution-127/followup-pending/cleanup.json) · [First driver exit](../../../../evidence/v08/atlas-evolution-127/driver-exit.json) · [Follow-up driver exit](../../../../evidence/v08/atlas-evolution-127/followup-pending/driver-exit.json)

The parent can integrate only the paths in effective-manifest.json, comparing each current actual file with its exact beforeSnapshot before replacing it with finalSnapshot. Other concurrent files remain outside this overlay. The parent owns actual frontend typecheck/build, publication through the existing service, and the fresh independent review.

Use [effective-manifest.json](effective-manifest.json) as the final source authority, [source-effective.patch](source-effective.patch) for the original-to-final diff, and [source-followup.patch](source-followup.patch) for the four-file late follow-up. The first frozen manifest/dist and their cold evidence remain separately identifiable.
