# Native verification and evidence map

All paths below are relative to `evidence/v08/atlas-evolution-208` unless otherwise stated. The raw native files and full JSON objects remain available for inspection.

## Source and build phases

| Phase | Entry | Purpose |
| --- | --- | --- |
| Accepted integration 202 | `index-fZbC-Kf9.js` | Preserved deployed reference. |
| Captured actual source, unmodified | `index-CpTAG0Bq.js` | Current before images, including concurrent appearance work. |
| Candidate | `index-COFY9V9V.js` | Initial implementation and original cold/offline proof. |
| Final visual/operation phase | `index-CPnWM5Wa.js` | Matched views, native one-set record, pending draft resume, text2 and audit proof. |
| Frozen delivery | `index-BhCWCC3N.js` | Complete repeated critical online-restore/cold-media/edit/save/reload/plan-operation proof. |

The delivery-only difference from the final visual phase is the preview image onLoad handler that brings the existing preview into view. Earlier builds, failed attempts, and raw evidence were not overwritten.

`build-delivery.log` records the successful delivery build. `typecheck-delivery.log` is empty because TypeScript succeeded; its exit 0 is recorded in `runtime-closeout.json`. `patch-reverse-dry-run.log` records successful reverse dry-run matching against every delivered source file.

## Original success fixture

Source: `evidence/v08/atlas-cold-205/native/clean-authored-full.atlas`.

Preserved copy: `originals/clean-authored-full-205.atlas`.

The complete native fixture contains 91 records, three original valid PNGs, their native relationships and metadata, the complete session and plan notes, and the full unfinished plan form. No reduced import was used. The malformed early 205 image fixture remains in its original location and was not used as a successful seed.

| Original attachment | Original byte file | Native scope | Bytes |
| --- | --- | --- | ---: |
| `squat-setup-205.png` | `originals/squat-setup-205.png` | Session `3a14f43f-c23d-4f4e-99a7-a4d84227c4ed` | 35551 |
| `hotel-carry-route-avery.png` | `originals/native-hotel-carry-route-avery.png` | Set `63c419d4-cd91-42e8-8ce5-08cee1ecece9` | 37775 |
| `bench-setup-avery.png` | `originals/native-bench-setup-avery.png` | Block `d1fceefc-8ff2-49f8-b398-0fe3b5e21492` | 34982 |

These are the original 1200 × 800 setup/route diagrams. The comparison reads original and downloaded bytes directly.

## Delivery: online native restore

An independent empty runtime and browser profile imported the full fixture using the native complete-backup interface while online. It reported 91 restored records and three attachments. A native Create backup supplied:

- `native/delivery-online-restored.atlas`
- `native/delivery-online-restored-frames.json`
- `native/delivery-online-restore-full-diff.json`

The full frame comparison contains 94 raw ownership differences: all original record owners and the corresponding owner-bearing pending-form header fields. After the explicit owner remap, the full difference is `[]`. Record IDs, complete data values, relative order, native relationships, revisions, and original times are retained. The raw differences are preserved alongside the remapped result.

## Delivery: whole-browser cold offline originals

The critical sequence is implemented in `docs/reviews/v08/atlas-evolution-208/delivery-cold-smoke.py` and recorded in `events.jsonl`:

1. Complete the online native restore without previewing any original image.
2. Close all owned Chrome contexts and all owned servers. Confirm the private ports refuse connections and no owned Chrome remains.
3. Launch a new Chrome process at about:blank using the restored local profile.
4. Set the browser offline before its first product navigation.
5. Navigate natively to the session attachment, set attachment, and block attachment.
6. Preview each image and use its original-download link.

The final downloads are:

- `native/delivery-cold-download-squat-setup-205.png`
- `native/delivery-cold-download-hotel-carry-route-avery.png`
- `native/delivery-cold-download-bench-setup-avery.png`

`native/delivery-cold-original-downloads.json` records equal byte lengths and direct byte equality for all three. It also records that all three images were visible without test-side scrolling. Screens are `delivery-cold-original-squat/carry/bench.png`.

No online preview priming occurred. The existing native media restoration loop writes the existing repository media entries; no new cache protocol or integrity mechanism was added.

## Delivery: keyboard edit, Save, and reload

The existing full session note was edited using native keyboard input. A Backspace operation, Undo, Redo, and Undo verified the actual text history. Both the long original text and intentional append were preserved.

The note was then saved offline, the page reloaded offline, the owned server restarted, the browser reconnected, sync completed, and the native workout was saved and reloaded again.

- Script: `docs/reviews/v08/atlas-evolution-208/delivery-edit-proof.py`
- Full keyboard states: `native/delivery-keyboard-undo-redo-full.json`
- Reload result and complete final note: `native/delivery-save-reload-proof.json`
- Native result: `native/delivery-after-edit.atlas`
- Full frames: `native/delivery-after-edit-frames.json`
- Full difference: `native/delivery-after-edit-full-diff.json`

Both reload comparisons are exact. The final note is 1348 characters. The entire original-record comparison changes only the intended session's note, revision, and updatedAt. No semantic fields were whitelisted out.

Earlier incorrect test assumptions about browser Undo granularity remain in the failure evidence. The explicit Backspace/Undo/Redo/Undo sequence above is the completed proof.

## Delivery: complete plan reuse

The delivery browser opened New workout, selected Monday — Lower A in Based on, created the workout, saved it, and reloaded. It immediately contained the four planned blocks and ten planned sets.

Delivery session: `76293b8c-dfcf-4d12-8160-c8c663158f3a`.

| Position | Target | Planned prescription |
| ---: | --- | --- |
| 0 | Barbell Squat | 3 sets × 60 kg total × 5 reps; rest 180 s |
| 1 | Romanian Deadlift | 3 sets × 50 kg total × 8 reps; rest 120 s |
| 2 | Dumbbell Rear Lunge | 2 sets × 12 kg per hand × 8 reps; rest 90 s |
| 3 | Dumbbell Standing Calf Raise | 2 sets × 10 kg per hand × 12 reps; rest 60 s |

Evidence:

- `native/delivery-plan-created.atlas`
- `native/delivery-plan-created-frames.json`
- `native/delivery-plan-application-complete.json`
- `delivery-plan-operation-proof.log`
- `screens/delivery-plan-reuse-390.png`
- `screens/delivery-plan-reuse-saved-390.png`
- Script: `docs/reviews/v08/atlas-evolution-208/verify-delivery-plan.mjs`

The proof calls the current source's existing preparePlanApplication and normal withBlockSnapshots, then compares every complete operation data object to the native export. All fifteen objects match, all ten sets are planned, and the block positions match all original target positions.

After this new session, all 91 original records still match the preceding saved state exactly in full object content and relative order. The entire pending header also matches exactly:

- `native/delivery-after-plan-original-records-diff.json`: `[]`
- `native/delivery-after-plan-header-full-diff.json`: `[]`
- `native/delivery-edit-to-plan-complete-frames-diff.json`: complete unfiltered transition, including the intended new records.

The export now contains 106 records plus its header frame.

On the preceding final build, Record set 1 was also used, saved, and reloaded. Its export contains one completed set and nine planned sets with their original planned snapshots. Full old/new objects, including normal native optional fields, remain in `native/final-record-one-full-diff.json` and `native/final-after-one-set.atlas`.

## Long notes and pending work

The complete saved session-plan note is 857 characters and remains in the native plan version. The 320 px Notes dialog was opened and compared to the complete text. Start workout occupies the existing action row before the prescriptions.

The original unfinished program form was opened through the native Add session action on the final build. The interface restored the original name, two entries, day, units, and complete 1049-character draft note. It was dismissed without changing the form.

- `screens/final-pending-plan-resumed-320.png`
- `native/final-after-pending-open.atlas`
- `native/pending-draft-after-native-open-full-diff.json`: `[]`

The final delivery plan creation also leaves that entire pending header unchanged, as recorded above.

## Layout and scoped accessibility

Primary matched screenshots retain native routes, the same full original data, the same user-selected Atlas theme, and matched viewport sizes. Each PNG has adjacent JSON with viewport, document size, root font, complete visible text, and control rectangles.

The actual text2 test doubles computed font sizes of body descendants, while keeping the HTML root at 16 px. The final 320 × 700 document is 320 px wide. The delivery desktop text2 capture is 1440 × 900 with a 1425 px document width and 16 px root.

The canonical script used was `skills/productive-ui/scripts/audit-interface.mjs`. Axe ran its WCAG 2 A/AA and 2.1 AA rules against the same scoped region.

| Captured case | Scope | Canonical findings | Axe violations |
| --- | --- | ---: | ---: |
| Delivery Graphite home, 390 | Main content | 0 | 0 |
| Delivery Graphite attachments, 320 | Open native dialog | 0 | 0 |
| Final Atlas home, 320 | Main content | 0 | 0 |
| Final Atlas home, actual text2 at 320 | Main content | 0 | 0 |
| Final Atlas attachments, 320 | Open native dialog | 0 | 0 |

The full audit outputs are under `audits/`. The final plan at 320 also has a zero-finding canonical interface audit. The manual viewed ledger records the actual visual inspection and capture qualifications.

## Closure

`runtime-closeout.json` records all five owned supervisors exiting 0, all four private ports refusing connections, no owned Chrome process, six removed completed profiles, disk 69%, successful typecheck and patch dry run, and the source/dist/entry paths.

`driver-completion.json` records the managed process completed with exit 0, final output cursor 678583, and no remaining output. No shared process or production service was stopped.
