# Atlas 338 — first failures and corrections

The complete raw controller entries remain in `evidence/v08/actual-refinement-338/actions.jsonl`. Screens, exports, first failed assertions and runtime logs were retained under their original names. The table below is generated from every entry with `ok: false`; it does not filter away failed operations.

## Recorded failed actions

| Action | Started UTC | First error | Resolution |
| --- | --- | --- | --- |
| 006-before-actions-export | 2026-12-09T00:11:21.903Z | locator.waitFor: Timeout 10000ms exceeded. | Fresh import had no remembered active session, so Workouts opened the list. Action 008 selected a session and reproduced the remembered-detail route from Today. |
| 030-original-bench-native-download | 2026-12-09T00:31:12.073Z | locator.click: Timeout 10000ms exceeded. | Escape had already closed the nested view. The native download completed; action 032 continued from the actual page. |
| 041-read-session-save | 2026-12-09T00:34:36.399Z | Error: ENOENT: no such file or directory, open '/home/nvidia/ping/productive-ui/.artifacts/actual-refinement-338/working/atlas-source/apps/web/src/components/SessionForm.tsx' | The handler is WorkoutForm.tsx. Action 042 located and read it. |
| 046-noop-save-undo-save | 2026-12-09T00:36:57.399Z | Error: Native Undo did not restore complete original | One Ctrl+Z did not undo the 37-character automated type operation. Actual native Undo observations were retained and the complete original restored before Save. |
| 047-compare-noop-original-plans | 2026-12-09T00:37:13.002Z | Error: Command failed: python3 /home/nvidia/ping/productive-ui/.artifacts/actual-refinement-338/controller/native_compare.py /home/nvidia/ping/productive-ui/evidence/v08/actual-refinement-338/downloads/final-original.atlas /home/nvidia/ping/productive-ui/evidence/v08/actual-refinement-338/downloads/after-note-noops.atlas no-op-save-comparison | The preceding failed assertion had prevented export. Continued only after actual export completion. |
| 051-original-plan-note-entry | 2026-12-09T00:38:41.405Z | locator.click: Timeout 10000ms exceeded. | Plan & review was collapsed after reload. Action 052 opened the existing group. |
| 059-finish-corrected-workout-reopen | 2026-12-09T00:41:31.835Z | locator.innerText: Timeout 10000ms exceeded. | The workout/reopen proof was already recorded; the last progress collector used the wrong class. Action 060 read .overview-exercise-progress. |
| 063-new-plan-version-one | 2026-12-09T00:42:52.555Z | locator.fill: Timeout 10000ms exceeded. | The assumed accessible name differed from the actual rest input. Action 064 used the existing planRestSeconds input. |
| 071-settled-audit-close-browser | 2026-12-09T00:46:28.591Z | locator.ariaSnapshot: Error: strict mode violation: locator('.today-heading,.active-session-heading') resolved to 2 elements: | A combined locator matched two headings. Action 072 selected the intended heading and completed settled observations and closure. |

## Product finding retained and repaired

The first full native comparison, `before-to-final.json` / `original-to-final.json`, exposed a no-op Save on original session `21193800-7530-4ed6-8b97-499ba7c7337b`: the complete note was identical, while revision changed from 3 to 4 and updatedAt changed. The first `downloads/final-original.atlas` remains unchanged. Root requested the smallest repair in the existing Save action. `WorkoutForm.tsx` now reuses the existing row when its actual saved fields are unchanged. The normal draft cleanup and dialog close still run.

The first post-fix comparison contained an additional retained plan-editor draft because the original Monday plan had been opened between exports. That actual header delta is preserved in `no-op-save-comparison.json`; the original unfinished draft remains complete. The fresh clean-original profile then demonstrated exact paired record/header/original-file equality for unchanged Save and a one-character edit followed by native Undo and Save. The same equality was exercised on the complete new workout, cold offline and after the first empty transfer.

## Setup and collection corrections

| First observation | Resolution / retained evidence |
| --- | --- |
| Initial exec supplied an absolute cwd and was rejected with “Path is outside the permitted workspace or targets private metadata.” | Used the permitted project-relative cwd `.`; durable job `00ece4e4fd7b4ef7bc0bdf16246929d7` remains failed. No execution occurred in the rejected call. |
| Initial broad source read exited 1 because it assumed a separate web package file. | Read the actual monorepo package and source layout. Process `db3a8ec2391746ec966c3b87ddaec5ec` retains its original output and exit 1. |
| Early broad filesystem read outlived its first yield. | It completed naturally; the subsequent owned cancellation observed completed exit 0. It changed no source or process outside the owned task. |
| First built candidate lacked the relative `atlas-dist/exercise-media` link after Vite cleared dist. | First `after-*` screenshots and 404 events remain. Restored the same full 325 media link and recaptured `final-*`; the portable build explicitly recreates the relative link. |
| Initial alternative A still placed the 320 root200 CTA below the fixed navigation. | Retained its rendered evidence. The final compact heading grid reduced top-level height and the 3-item enlarged-text nav became 69px tall; final CTA bottom is 626.59375px above nav top 671px. |
| First phone Notes capture was on a different completed Lower session after history restoration. | Retained `final-notes-direct-390-*`; action 017 selected the original unfinished session and produced matched `final-unfinished-*` captures. |
| Long stdin action 019 did not queue; a later long stdin request 095 returned the tool's explicit input-length validation. | No action row exists for the unqueued call. Action 020 observed unchanged page state. Subsequent actions were split into bounded messages; file content used exact argv arguments. |
| First focus collector searched role-only dialogs and reported false `inDialog` values. | Action 025 also recognizes the native `dialog` element. Native Tab could transiently focus BODY between browser-control cycles; no background application control received focus. Escape restored the Notes trigger. |
| First manual paint sample captured entrance opacity about 0.558. | Retained `manual-affected-audit-observations.json`; `manual-affected-audit-settled.json` measured the settled opacity 1 state. |
| Some text200 snapshot `complete` values became false after responsive chart/synchronization elements were added. | Full additions and snapshots remain in `final-text200.json`. Connected fonts/line heights/native appearance had no mismatches. A fresh snapshot was taken after actual view changes for operated text200 controls. |
| Playwright's scrolled native-page200 screenshots did not match DOM viewport coordinates. | Preserved the first captures and `page200-native-capture-observation.json`; native CDP viewport capture resolved the framing for the operated 160 CSS input. |
| First CDP full-page clip used CSS content dimensions and produced a half-width crop under real page zoom. | Preserved `final-nativepage200-*-full.png`. Physical content dimensions produced `*-full-physical.png`. The qualified final pair is the fully online `matched-native-page200-{before,after}-*-{viewport,full}.png`, with exact capture script and both runtime logs. |

## Runtime 152 observations inherited from 334

The two original Chrome 152 offline download SIGTRAP failures remain in 334's raw stderr and action evidence. The approximately one-second crash timing does not identify the unchanged 30-second direct-download URL cleanup as its cause. Preview URLs retain their existing mounted-preview lifecycle. The same closed profile/data/path succeeded on the existing Chrome for Testing 159 in 334. Root supplied the existing 159 runtime path for continuity; 338 did not install it.

The complete original and new 338 data was exercised offline on 159, including native original downloads with exact byte equality. No download logic, runtime detection or fallback feature was added. See `REPORT.md`, `SOURCE-EQUIVALENCE.md` and 334's `EVIDENCE-INDEX.md` for the precise attribution.

## Browser event logs

The controller records page errors, failed requests, HTTP responses at least 400 and closure events. It does not provide a complete console log. `browser-event-summary.json` counts each retained raw event file without merging snapshots. First unauthenticated HTTP 401 responses, first missing-media 404 responses and intentionally disconnected request failures remain present.

The first final-document bundle exceeded the tool's per-argument length limit and was rejected before execution. The same prepared content was submitted as bounded argv segments; no product source or native evidence changed.
