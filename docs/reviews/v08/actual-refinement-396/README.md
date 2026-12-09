# Atlas 396 — the current workout, with room for the rest of the day

The implemented candidate gives the phone's current workout a compact first view, keeps note actions in one row, and completes the English equipment surface. The same complete original workspace was used for the before/after comparison: **365 records, 6 original media items and 12 unfinished drafts**.

The full work sequence also completed: native keyboard editing, saved and pending notes, a new workout, whole-browser offline return, offline editing and native export, then two empty recipients who each continued the work. The final native workspace contains **371 records, 6 media items and 12 drafts**.

## Same-content result

| Actual rendered state | Before | Final candidate |
|---|---:|---:|
| First Today’s log heading, 390 × 900 | y = 663.5 px | y = 312.75 px |
| First Today’s log heading, 320 × 900 | y = 680.5 px | y = 312.75 px |
| Current-workout card, 320 × 900 | 573.56 px high | 196.31 px high |
| Retained-note footer, 320 × 900 | 113 px high | 61 px high |
| Original note in the comparison | 2,859 characters | 2,859 characters, exact |
| Warm-up hint, actual painted colors | approximately 1.81:1 | 8.556:1 |
| Phone workout command bar | More on an extra band | 51 px, shared command area |

The final phone note has 744 px of writing height at the normal 17 px text size. Save and Settings retain 48 px and 44 px target heights. At native Chromium 200% zoom, the original 320 × 900 viewport becomes 160 × 450 CSS px with DPR 2; the corrected narrow footer keeps complete action words and actual typing/Undo works.

- [Before: 390px Today](../../../../evidence/v08/actual-refinement-396/before-today-390.jpg) · [Final: identical input](../../../../evidence/v08/actual-refinement-396/final-same-input-today-390.jpg)
- [Before: 320px Today](../../../../evidence/v08/actual-refinement-396/before-today-320.jpg) · [Final: identical input](../../../../evidence/v08/actual-refinement-396/final-same-input-today-320.jpg)
- [Before: desktop](../../../../evidence/v08/actual-refinement-396/before-today-1440.jpg) · [Final: identical input](../../../../evidence/v08/actual-refinement-396/final-same-input-today-1440.jpg)
- [Before: retained note](../../../../evidence/v08/actual-refinement-396/before-notes-320.jpg) · [Final: same full note](../../../../evidence/v08/actual-refinement-396/final-same-input-note-320.jpg)
- [Final native 200% view](../../../../evidence/v08/actual-refinement-396/final-note-native-200.jpg)
- [Final layout measurements and explicit resize choices](../../../../evidence/v08/actual-refinement-396/final-same-input-layout.json)
- [Final full-note geometry](../../../../evidence/v08/actual-refinement-396/final-same-input-note-layout.json)
- [Actual painted context colors and ratio](../../../../evidence/v08/actual-refinement-396/final-active-context-contrast.json)

## Design decision

Composition A keeps the current workout as the leading object. Exercise details start collapsed on the phone and open on desktop. A person's explicit open/closed choice survives resizing. A fully recorded workout opens through **Review workout**; the session's completion remains an explicit action.

Composition B was actually rendered with the same full data, placing the day's log first and the workout beside it. On desktop the narrower workout sheet grew to 653.5 px. The selected composition fits returning between sets and preserves the existing custom overview order. [The composition study](COMPOSITION.md) retains both directions and the first measurements.

The note footer uses existing status, Save and Settings positions. At extreme native zoom it gives the full status its necessary reading space and keeps Save and Settings together. Equipment labels use the existing translation dictionary; original authored equipment values remain untouched.

## Real work and continuity

1. The original saved 2,658-character note and its retained 2,859-character draft were continued to 3,542 characters. Native Undo restored the entire initial draft; Redo restored the entire edit. Save, close and reopen returned the complete saved value.
2. A copied workout became **Winter carry — route rehearsal**. Its first actual interval recorded 18 kg per hand, 35 m and RPE 6.5. Three remaining intervals stayed planned. A saved 580-character route note was continued as a 777-character pending draft.
3. All nine original Chromium processes exited. Both original launchers exited with code 0, and their ports were unreachable. A whole new browser process opened the same profile with offline mode already active at about:blank. Its first application navigation came from the service worker, and the entire 777-character draft returned.
4. Offline work saved a 992-character note and left a new 1,104-character draft. The complete offline native export was written through Chromium's real save chooser.
5. Recipient A exported an empty native workspace first: zero records, media and drafts. It then restored 371/371 records, 6/6 original media and 12/12 drafts, received all 1,104 draft characters, continued the note, and recorded the second interval at 18 kg, 35 m, RPE 7.
6. Recipient B also started from an exported empty native workspace. It received the complete 1,438-character handoff draft, continued and saved 1,721 characters, then retained a new 1,830-character draft. Its complete final native export is 667,145 bytes.

[Whole cold offline observation](../../../../evidence/v08/actual-refinement-396/whole-cold-offline-return.json) · [Offline actual work](../../../../evidence/v08/actual-refinement-396/offline-real-work.json) · [A's complete draft receipt](../../../../evidence/v08/actual-refinement-396/recipient-a-draft-received.json) · [B's complete draft receipt](../../../../evidence/v08/actual-refinement-396/recipient-b-draft-received.json)

## Complete-data comparison

Every original record ID remains present. Apart from the intentionally continued original session note and its normal revision/time fields, the original record values remain exact after accounting for the actual recipient owner IDs. All six original media files compare byte for byte. All three original plan drafts and eight untouched session-note drafts remain exact. The ninth original draft was saved through the real note editor; its entire text and the earlier saved note are exact prefixes of the resulting saved note. A new pending route note occupies the continuing draft slot.

The new session, block and four sets account for the six additional records. Recipient A changed the actual new interval and new route note. Recipient B changed the new route note. Their full changed fields are recorded individually.

- [Original input to initial export](../../../../evidence/v08/actual-refinement-396/input-to-before-work-full-comparison.json)
- [Original input to final recipient](../../../../evidence/v08/actual-refinement-396/input-to-recipient-b-complete-full-comparison.json)
- [Original saved note and consumed draft retained](../../../../evidence/v08/actual-refinement-396/original-note-and-consumed-draft-retention.json)
- [Offline to recipient A: full changes](../../../../evidence/v08/actual-refinement-396/offline-to-recipient-a-full-comparison.json)
- [Recipient A to B: full changes](../../../../evidence/v08/actual-refinement-396/recipient-a-to-b-full-comparison.json)
- [All complete native outputs and empty proofs](../../../../evidence/v08/actual-refinement-396/native-inventory.json)
- [Initial full native](../../../../evidence/v08/actual-refinement-396/before-work.atlas) · [Offline full native](../../../../evidence/v08/actual-refinement-396/offline-work.atlas) · [Recipient A full native](../../../../evidence/v08/actual-refinement-396/recipient-a-complete.atlas) · [Final complete native](../../../../evidence/v08/actual-refinement-396/recipient-b-complete.atlas)

The comparison uses complete JSON values and original file bytes. Only observed owner fields and owner tokens in draft keys are mapped between recipients. Authored text is never normalized.

## Source and validation

[Source patch](source.patch) changes six existing files under apps/web/src. It applies cleanly to the frozen Atlas384 source, with a successful [dry run](../../../../evidence/v08/actual-refinement-396/patch-dry-run.log). The final build completed in 21.57 seconds with exit 0; the final TypeScript check exited 0. The [neutral operational entry](REVIEWER-START.md) identifies the complete candidate, original input and shared runtime/media dependencies.

Original failures remain in [actions.ndjson](../../../../evidence/v08/actual-refinement-396/actions.ndjson) and [browser-output.ndjson](../../../../evidence/v08/actual-refinement-396/browser-output.ndjson). They include the first native-zoom action-word break, native chooser title discovery, strict-locator mistakes, the first NDJSON parsing attempt, and a Save click whose element had already disappeared after the actual set save. Subsequent observations and corrections have separate entries.

All owned browsers, launchers and X396 exited with code 0. Ports 27440–27449 were unreachable. Closed profiles and runtime copies were removed; this scope's allocated size fell from 203,137,024 to 50,073,600 bytes. Root filesystem usage remained 75%. [Cleanup receipt](../../../../evidence/v08/actual-refinement-396/runtime-cleanup.json)

This is the implementation and work record. The fresh reviewer receives the neutral entry and seals a separate product judgment.

## Public replay

[Complete public baseline, source overlays, original catalogue and startup](PORTABLE.md).
