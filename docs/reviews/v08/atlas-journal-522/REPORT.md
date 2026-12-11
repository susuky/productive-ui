# Atlas 522 — keep the meaning with the weight

Atlas 522 fixes the Journal weight-unit mismatch in one existing source owner. Dumbbell Incline Row now reads **16 kg/hand × 10** and **19 kg/hand × 8**, with the original RPE 7 and 7.5. Bench Press retains total-load kg. Every recorded value, unit conversion and aggregate calculation is preserved.

The final source contains 1,476 regular files: Journal.tsx is the single changed owner; 1,475 files and the original media link are unchanged. TypeScript, the production build and complete source replay pass. Final source freeze: **2026-12-11T01:16:33.738Z**.

## Actual matched result

| Viewport | 520 card height | First 522 draft | Final 522 height | Horizontal overflow |
| --- | ---: | ---: | ---: | ---: |
| 1440 × 900 | 347.140625 px | 347.140625 px | 347.140625 px | 0 px |
| 1024 × 900 | 347.140625 px | 347.140625 px | 347.140625 px | 0 px |
| 390 × 844 | 398.140625 px | 398.140625 px | 398.140625 px | 0 px |
| 320 × 844 | 422.140625 px | 505.390625 px | 422.140625 px | 0 px |

At 320 px the final card is 288 px wide. The last set ends at 708.140625 px, above navigation at 783 px. All five complete values and RPE annotations remain in the initial readable viewport. The 390, 1024 and 1440 px cards retain their baseline heights.

![Final Journal at 320 px](../../../../evidence/v08/atlas-journal-522/frames/after-journal-320.png)

The first unit-only draft grew to 505.390625 px at 320 px, introduced a vertical scrollbar and pushed the final RPE into the bottom navigation area. Standard weight × reps notation restores the original height while retaining the complete unit. [The first attempt](FIRST-FAILURES.md) includes the actual intermediate image.

## Source decision

- Existing owner: `apps/web/src/pages/Journal.tsx`.
- Pass the existing block into SetSummary; resolve each set through the existing trainingPerformanceData helper.
- That helper respects set override, block override, historical block snapshot and exercise definition.
- Add the localized per-hand suffix only for effective per_hand values.
- Include the displayed perHand boolean in the existing adjacent-set grouping; undefined and total keep the same display grouping.
- Paired values use weight × reps notation. String(reps) preserves zero; repetition-only text and time/distance formatting remain unchanged.

No CSS owner, extra UI row, data model or calculation was added.

## Native values and reading

Both completed recipients were empty before restoring the same 710,921-byte archive exported by reviewer 521. The native journey used Review → Journal → Day/date, keyboard Enter, Back to journal, normal reload, Today and the operating-system Save dialog. No Log or Finish action occurred.

| Exercise | Original weight | Repetitions | RPE | Final unit |
| --- | ---: | ---: | ---: | --- |
| Bench Press | 37.5 | 8 | 7.5 | kg |
| Bench Press | 42.5 | 8 | 8 | kg |
| Bench Press | 44 | 7 | 8.5 | kg |
| Dumbbell Incline Row | 16 | 10 | 7 | kg/hand |
| Dumbbell Incline Row | 19 | 8 | 7.5 | kg/hand |

The existing aggregate remains **1,260 kg·reps**. Both OS Saves completed once at 710,921 bytes. Direct full-value comparison covers all 409 records, 24 session dates, seven complete media metadata/raw-byte sequences, 11 complete draft values/keys/order and 33 complete controls.

Only native empty-recipient owner mapping is applied: record userId, header ownerId, plan-draft owner fields/key prefixes and session-note owner fields/key prefixes. Zero other fields are normalized and zero complete records change. Actual UUIDs, full headers, archives and raw comparisons remain private.

## Complete-product entry

Two additional matched pairs use the original 441 active archive in separate empty 520/522 recipients. They show the original Today entry at 1440 × 900 and 390 × 844. These are unchanged entry presentations from the final source, separate from the four Journal change pairs. They involve zero Log, Finish or additional export.

Measured entry geometry and action state are equal across versions. At 390 px the primary action has white text, blue background, opacity 1, disabled=false and zero running action animations.

![Final Today at 1440 px](../../../../evidence/v08/atlas-journal-522/frames/after-today-1440.png)

![Final Today at 390 px](../../../../evidence/v08/atlas-journal-522/frames/after-today-390.png)

## Capture and continuation

Headful Chrome captured the same native data and route with original decoded images, fonts.ready followed by 450 ms after viewport changes, and unmodified DOM rendering. Journal captures start at scroll position 0. The initial source/dist, initial freeze and first attempts are retained.

A load-event wait on Journal reload timed out; the same pending observation later returned readyState=complete and fonts=loaded. A loaded tab was retained in the same context/profile before closing the waiting tab. The same recipient retained all 409 full records; subsequent native Journal reload completed and all 33 controls remained equal. The bounded [browser receipt](../../../../evidence/v08/atlas-journal-522/BROWSER-RECOVERY.json) records this continuation.

## Evidence and integration

- [Exact source map](SOURCE-MAP.json), [complete-baseline helper](prepare-atlas522.mjs), [source replay](../../../../evidence/v08/atlas-journal-522/SOURCE-REPLAY.json).
- [Matched pairs](MATCHED-PAIRS.json), [measured results](../../../../evidence/v08/atlas-journal-522/MATCHED-SUMMARY.json), [whole native comparison](../../../../evidence/v08/atlas-journal-522/08-NATIVE-EXPORT-COMPARISON.json).
- [Reproduction](REPRODUCE.md), [neutral mechanics](NEUTRAL-LAUNCH.md), [first attempts](FIRST-FAILURES.md).
- [Publisher input](PUBLISHER-INPUT.json) selects Today for landing/README and Journal 1440/390 for the study.
- [Exact public manifest](PUBLIC-MANIFEST.json).

Historical independent review 521 evaluated frozen Atlas 520. Its judgments remain attached to that version. This author packet records Atlas 522 evidence and assigns no independent score.
