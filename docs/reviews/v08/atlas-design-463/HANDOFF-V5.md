# Training Atlas 463 — v5 handoff

Read `REVIEWER-ENTRY-V5.md` and seal the first visual judgment before this operated handoff.

## Exact application and evidence

| Item | Path |
|---|---|
| Candidate A source / ordinary build | `.artifacts/atlas-design-463/a/source` / `a/dist` |
| Candidate B source / ordinary build | `.artifacts/atlas-design-463/b/source` / `b/dist` |
| Minimal A/B overlays over the original 447 native application | `.artifacts/atlas-design-463/handoff/overlay/{a,b}` |
| Actual B replay source / ordinary build | `.artifacts/atlas-design-463/handoff/replay/source` / `replay/dist` |
| Complete source-to-frame association | `evidence/v08/atlas-design-463/frame-source-association-v5.json` |
| Eighteen actual native frames | `evidence/v08/atlas-design-463/frames-v5/{a,b}-{today,active,plans}-{1440,390,320}.png` |
| First-view contacts | `contact-desktop-v5.png`, `contact-phone-v5.png` in the same evidence directory |
| Portable handoff | `.artifacts/atlas-design-463/handoff/atlas463-native-handoff.zip` |
| Explicit public file scope | `evidence/v08/atlas-design-463/public-manifest.json` |
| Closed runtime | `closure.json` and `closure-ports.json` in the evidence directory |

All paths are relative to `/home/nvidia/ping/productive-ui`. The source is v5 and remains fixed after the final eighteen frames. A and B retain the complete native application. Both normal type checks and Vite builds passed. The minimal overlay contains eight changed existing files and six added files per route, including local fonts and their OFL licenses. No original source file is deleted.

The B replay was made from `.artifacts/actual-refinement-447/next/atlas-source`, then the B overlay was copied over it. Its complete 1,476-file source list and bytes matched the authored B source; its ordinary type check and Vite build returned zero. The real recipient ran that replay build, on port 30283 during this task. See `minimal-overlay-replay.json`.

## Native inputs and usable continuation

| Native file in the handoff | Meaning |
|---|---|
| `natives/40-original-complete.atlas` | Untouched 409 records / 7 original attachments / 11 drafts; 10/10 sets recorded, session still active |
| `natives/441-original-active.atlas` | Untouched same complete workspace; 3/5 recorded, next Bench Press 40.5 kg × 8 |
| `natives/463-main-after-work.atlas` | Rapid correction persisted as 40 kg / 7 reps / RPE 8; existing complete plan draft saved; 410 records / 7 attachments / 10 session-note drafts |
| `natives/463-recipient-after-continuation.atlas` | Independently imported main workspace, then native Review → Finish → reload; same 410 records |
| `natives/463-custom-layout.atlas` | Original complete workspace with native customized block order saved; 410 records / 7 attachments / 11 drafts |
| `natives/463-recipient-custom.atlas` | Independently imported custom workspace; same complete data and layout order |

Restore a native file through the application's ordinary import UI into an empty account. The author used independent browser contexts and this native import path; no browser-storage-state transfer was used. The export path used the application's download fallback by disabling the optional `showSaveFilePicker` browser capability in the test context. It produced the ordinary complete `.atlas` format.

The two untouched inputs, after importing and exporting through A/B, retain all 409 records, all seven original attachment byte streams, one plan draft and ten session-note drafts. Header values match after the native owner mapping. See `native-input-comparison.json`.

## Operation proof

- Start with the untouched active input. Today shows the actual pending Bench Press set 3/3 at 40.5 kg × 8. Continue opens its native logger. Logging it changes the native count from 3/5 to 4/5. The next Today Continue targets the pending Dumbbell Incline Row set 2/2 at 17.5 kg × 10. At both 390 and 320 the pending Log row is visible above bottom navigation. See `workflow-next-set-comparison-final.json` and `workflow-v5-b-next-{390,320}.png`.
- Start with the untouched complete input. Rapidly fill Bench Press set 3 weight 40, reps 7 and RPE 8, then leave the row. It reaches Sets saved automatically. Reload and a native export retain 40/7/8. The independently imported recipient also renders 40/7/8. See `numeric-after-fix.json` and `recipient-completed-numeric-centered-320.png`.
- Open the existing unfinished plan. Its real draft title is Saturday — west room equipment plan. Its entire 2,264-character note is present. Save through the native editor, reload, export and restore in the recipient. The saved plan and new version retain the full note. See `native-plan-work.json` and `native-recipient-continuation.json`.
- The 10/10 recorded workspace keeps Review workout. The recipient's explicit Finish workout changes the session to completed. Native before/after comparison isolates this to that session's status, recordedAt, revision and updatedAt. See `native-before-after-deltas.json`.
- Native Edit overview layout → Timeline adjustment menu → Move later → Done persists `workout,strength,timeline,training-trend`. Reload and a separate native recipient retain that order. The default composition marker is absent for the custom layout. See `native-custom-layout.json` and `recipient-custom-layout-1440.png`.
- Real navigation to Workouts, Health, Food and nutrition, Plans, Data and settings and Today passed. At 320 the ordinary More features dialog reaches Plans. See `native-navigation.json`.

## Rendering and accessibility

`layout-audit-v5.json` contains ten final layout cases with no findings. The checked Plans/expanded-active axe cases have no violations. The eight root/direct 200% cases in `text200-v3.json` are **text enlargement**, each completed with no overflow findings.

A separate actual headed Chrome 200% action is in `chrome200-native.json`: 1440×900 at DPR 1 became 720×450 at DPR 2; keyboard expansion worked; the layout audit returned no findings; Ctrl+0 restored 1440×900 at DPR 1. `chrome200-native-window.png` is the actual X463 root-window capture with Chrome's 200% indicator.

The author personally inspected final desktop and phone contact sheets, the actual 200% Chrome window, the 320 next-set logger, the native custom layout, and the final recipient's 40/7/8 row. First failures remain in place and are explained in `FIRST-FAILURES-V5.md`.

## Review boundary

Fresh visual and operated grading belongs to the independent reviewer. Author reasoning is in `AUTHOR-JUDGMENT-V5.md` and should be read after the first visual seal. This handoff supplies the exact product, full native inputs, action evidence, source overlay and real replay needed for that review.
