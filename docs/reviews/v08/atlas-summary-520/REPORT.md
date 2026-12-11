# Atlas 520 — compact references, natural history tabs

The existing 194.39 px desktop reference summary now stays at **49.09 px high** for both Bench Press and Dumbbell Incline Row. The visible meaning, actual source date and complete value fit in two lines. The 320 px history rail has a natural right edge, with both tabs and the exercise count fully visible. [Matched geometry](../../../../evidence/v08/atlas-summary-520/MATCHED-SUMMARY.json) · [Tabs](../../../../evidence/v08/atlas-summary-520/10-TABS.json).

## Actual before and after

| View | Frozen 518 | Frozen 520 |
|---|---:|---:|
| Bench summary height, 1440 px | 86.1875 px | 49.09375 px |
| Row summary height, 1440 px | 103.734375 px | 49.09375 px |
| Summary width, 1440 px | 194.390625 px | 194.390625 px |
| Bench / Row height, 1024 px | 51.09375 / 51.09375 px | 49.09375 / 49.09375 px |
| Bench / Row height, 390 px | 51.09375 / 51.09375 px | 49.09375 / 49.09375 px |
| Bench / Row height, 320 px | 51.09375 / 68.640625 px | 49.09375 / 49.09375 px |
| History tab fade, 320 px | 36 px | none |
| History rail / native button height | 54 / 44 px | 54 / 44 px |

The complete reference control, including its border, is 51.09375 px high. Its original toolbar width is retained. Date and complete value each occupy one native Range text fragment at all four widths; no horizontal overflow was observed. Range fragments are recorded as fragments because separate DOM text nodes can share a physical line. [Matched pairs](MATCHED-PAIRS.json).

![Frozen 520 completed workout at 1440 px](../../../../evidence/v08/atlas-summary-520/frames/after-completed-1440.png)

## Three source owners

`TrainingPrescription.tsx` keeps the existing calculation and branches. Automatic references display **RPE median 1RM**, followed by the localized actual `max.latestDate` and the complete value. The accessible name/title include the full daily RPE median, Brzycki, ISO date and value. The native `<time dateTime>` remains. Manual and calculated references retain their original labels without inheriting an automatic date. The same effective performance context still supplies `kg/hand` for per-hand loads.

`TrainingPrescription.css` arranges the existing summary into two rows without changing the toolbar width or native disclosure. The date and value stay unbroken. The existing expanded calculator still exposes its Brzycki formula and controls.

`Training.css` removes the global mobile mask only from `.training-page > .tabs`, and returns the artificial 36 px end padding to the original 4 px. Rail/button coordinates, native `overflow-x: auto`, `touch-action: auto`, labels and handlers are retained. [Exact owners](SOURCE-MAP.json).

## Native data and operation

Both versions restored the **same completed native archive** from frozen 518 through the product into separate empty recipients. The workspace contains 409 records, seven media items and 11 drafts. It already includes the two actual entries and Finish performed during 518. This label/layout iteration adds no Log or Finish.

Workouts opens the completed Friday session. Its **33 full control values** match across versions and remain unchanged through keyboard disclosure, normal reload and return. Space opens the existing summary; the visible formula is read, Tab reaches Weight unit, Shift+Tab returns with a visible focus outline, and Space closes it. [Native candidate receipt](../../../../evidence/v08/atlas-summary-520/05-AFTER-NATIVE.json).

Both operating-system Save dialogs were completed once, producing 710,919-byte native archives. Comparison under the explicit recipient-owner mapping preserves **all 409 whole records**, all 24 session dates, all seven complete media metadata/raw-byte sequences, all 11 complete draft values/keys/order and all 33 full controls. No other fields are normalized. Owner UUID mappings, raw record values and native archives remain private. [Full comparison](../../../../evidence/v08/atlas-summary-520/08-NATIVE-EXPORT-COMPARISON.json).

At 320 px, native Exercises and Workouts switching retains all 24 session titles/order and 409 records. Keyboard focus is verified before Enter. The existing route transition moves focus to BODY in both versions; that behavior is recorded unchanged. [Tabs receipt](../../../../evidence/v08/atlas-summary-520/10-TABS.json).

## Reproduction and history

Normal TypeScript and production Vite build exit 0. Starting from complete frozen 518 plus the three public owners reconstructs **all 1,476 regular source files**, including 1,473 unchanged files; the original exercise-media link is retained. Final source freeze: **2026-12-10T23:54:34.178Z**. [Build](../../../../evidence/v08/atlas-summary-520/03-BUILD.json) · [Full replay](../../../../evidence/v08/atlas-summary-520/SOURCE-REPLAY.json) · [Reproduce](REPRODUCE.md).

Review 519 evaluated **frozen Atlas 518**: desktop first look 8.5 / try 9.0; phone first look 8.8 / try 9.2; daily use 9.1 / Yes; world-class 9.0 / Yes; zero material findings. Those judgments remain with 518. Atlas 520 addresses its dense-caption and mobile-fade observations and the separately observed desktop wrapping. This author packet assigns no independent score to 520. [Original review 519](../atlas-product-cold-519/REPORT.md).

The first native selector timeout, the initial focus-timing assertion, and the earlier script-path lookup are retained in [First failures](FIRST-FAILURES.md). Authentication, full notes, raw DOM, native archives and raw logs are excluded from the exact public manifest.
