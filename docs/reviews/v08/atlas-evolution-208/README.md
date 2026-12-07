# Training Atlas evolution 208 — frozen builder handoff

## Delivery

**The candidate is complete and frozen.** It carries a selected plan into a real planned workout, restores original media for a later browser-cold offline launch, makes the daily task much earlier in the visual hierarchy, and keeps long notes available without placing the primary action after them.

- Source: `/home/nvidia/ping/productive-ui/.artifacts/atlas-evolution-208/source`
- Built frontend: `/home/nvidia/ping/productive-ui/.artifacts/atlas-evolution-208/delivery-dist`
- Delivery entry: `index-BhCWCC3N.js`
- Complete patch: [frontend.patch](frontend.patch)
- File manifest: [changed-frontend-files.json](../../../../evidence/v08/atlas-evolution-208/changed-frontend-files.json)
- Runtime receipts: [runtime-closeout.json](../../../../evidence/v08/atlas-evolution-208/runtime-closeout.json), [driver-completion.json](../../../../evidence/v08/atlas-evolution-208/driver-completion.json)

The actual Training Atlas source, services, database, environment, and Git state were not written. This work used one thin captured source subset with the shared dependency installation. Apply the twelve-file patch against the latest actual source during integration. The actual source had concurrent appearance additions; those were captured as the baseline and preserved. The user's Graphite default and native Atlas preference selection were retained.

## What changed

| Frontend file | Result |
| --- | --- |
| `apps/web/src/components/WorkoutForm.tsx` | New workout → Based on uses the existing complete plan application. |
| `apps/web/src/pages/Plans.tsx` | The plan application form carries the complete planned work forward. |
| `apps/web/src/lib/plan-schedule.ts` | Scheduled plan application uses the same complete target semantics. |
| `apps/web/src/lib/offline-backup.ts` | Both online post-restore and offline restore reuse the existing media-chunk restoration loop. |
| `apps/web/src/components/TrainingProgram.tsx` | Start workout precedes prescriptions; full session notes open from the existing action row. |
| `apps/web/src/components/TrainingProgram.css` | Compact session controls, numbered prescriptions, and usable narrow layouts. |
| `apps/web/src/components/MediaAttachments.tsx` | Original download, coherent compact attachment rows, localized unavailable message, and visible preview after a long annotation. |
| `apps/web/src/components/MediaAttachments.css` | New semantic-palette attachment styling, complete filename wrapping, native file-input focus, and contained previews. |
| `apps/web/src/components/TodayOverview.tsx` | Existing content states support compact missing-data presentation and a clearer active workout hierarchy. |
| `apps/web/src/components/TodayWorkspace.css` | New daily workspace composition, controlled first-workout typography, and intrinsic large-text wrapping. |
| `apps/web/src/styles/shell.css` | Full-height surface and a desktop sidebar that accommodates enlarged descendant text. |
| `apps/web/src/components/ui.tsx` | Camera icon for the existing capture action. |

Two CSS files are new; ten existing frontend files are modified. TypeScript completed with exit 0, the delivery build completed successfully, and the full reverse patch dry run passed for all twelve files. Logs are preserved under the evidence directory.

### Plan behavior

Selecting Monday — Lower A now creates four blocks and ten planned sets immediately: Barbell Squat, Romanian Deadlift, Dumbbell Rear Lunge, and Dumbbell Standing Calf Raise. Order, prescription values, load conventions, rest intervals, plan/version relations, snapshots, and planned statuses come from the existing plan application. No manual exercise addition is required.

The delivery runtime's new session is `76293b8c-dfcf-4d12-8160-c8c663158f3a`. It was saved and reloaded through the native interface. The complete data objects for all fifteen new operations match the existing application helper plus its normal block snapshots exactly. The full native export contains 106 records: all 91 originals plus the intended session, four blocks, and ten sets.

### Media and notes

The bug was in the online restore continuation: `restoreBackupDrafts` restored pending forms but did not put original media into the existing local repository media entries. The same restoration loop now serves both restore paths. The native storage protocol is unchanged.

After online import into an independent empty runtime, none of the original images was previewed. All owned browsers and servers were then closed. A new Chrome launched at about:blank, went offline before its first product navigation, and opened and downloaded all three originals. All downloaded bytes matched their originals. The last delivery change scrolls the existing preview into view on image load, so a long original annotation cannot leave the requested image below the visible area.

The complete saved plan note remains reachable through Notes in the same action row. Its text is not shortened. Original attachment annotations and filenames remain complete.

## Visual evidence

The baseline for these comparisons is the unmodified captured current source, entry `index-CpTAG0Bq.js`. The frozen accepted integration-202 entry `index-fZbC-Kf9.js` and the independent 205 evidence remain separate. This avoids crediting concurrent user appearance work to 208.

The matched final screenshots use `index-CPnWM5Wa.js`. Delivery `index-BhCWCC3N.js` has identical layout/style changes and adds only the image-preview load scroll. Delivery screenshots and native proofs are separately identified by the `delivery-` prefix.

| Matched path | Before | After | Observed change |
| --- | --- | --- | --- |
| Atlas home, 1440 × 900 | `before-current-home-atlas-desktop-top.png` | `final-home-atlas-desktop.png` | Continue workout moves from y753.36 to y373.38; document height 1471 → 1111. |
| Atlas home, 390 × 844 | `before-current-home-atlas-390.png` | `final-home-atlas-390.png` | Continue workout moves from y607.63 to y333.17; today's log enters the initial screen. |
| Atlas home, 320 × 700 | `before-current-home-atlas-320.png` | `final-home-atlas-320.png` | Document width remains 320; the active workout precedes the secondary history. |
| Atlas plan, 320 × 700 | `before-current-plan-320.png` | `final-plan-320.png` | Start workout moves from y1592.16 to y557.47, with its complete long note still available. |

All screenshots and corresponding control/viewport JSON are in [screens](../../../../evidence/v08/atlas-evolution-208/screens/). Exact measured controls are in [matched-primary-control-metrics.json](../../../../evidence/v08/atlas-evolution-208/matched-primary-control-metrics.json).

The 205 review reported a still-longer action position of 2738 px in its own captured state. The table uses the actual current-source baseline measured in 208.

## Verification and provenance

- [Design decisions and Oil UI attribution](01-design-decisions.md)
- [Native verification and complete evidence map](02-verification.md)
- [Personally viewed image ledger](03-viewed-ledger.md)
- [Machine-readable handoff](handoff.json)

The scoped canonical interface audit and axe checks recorded zero findings for the delivery Graphite home at 390 and attachment dialog at 320. The preceding identical-style final build also passed the Atlas home at 320, actual descendant text at 2× on 320, and the Atlas attachment dialog at 320. The root font remained 16 px.

All original fixtures, raw native downloads, complete record/header differences, full operation comparisons, original image bytes, prior successful proofs, and failed attempts remain preserved. No reduced fixture or semantic whitelist was used.

## Integration follow-up

Root owns the separate improvement to omit the remaining all-missing health metric space while retaining populated health behavior. That work is outside the frozen 208 patch.

Two screenshot qualifications are explicit in the viewed ledger: the final empty Graphite capture is a transient state and is excluded from matched onboarding claims; the baseline 2× desktop frame has an open More actions menu while the final frame has it closed. Its sidebar is comparable, while a same-menu whole-frame comparison belongs in the integration capture.

All owned browser/server work is finished. The managed driver exited normally with code 0; output is drained through cursor 678583 with `has_more: false`. All five owned server supervisors exited 0, ports 24510–24513 refused connections, no owned Chrome remained, six completed profiles were removed, and disk use was 69%.
