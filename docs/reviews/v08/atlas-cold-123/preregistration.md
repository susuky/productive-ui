# Atlas cold 123 — Phase 1 preregistration

Written before opening the product UI. Review scope: the actual deployed integrated frontend, through an owned empty runtime and browser profile. No product implementation, previous review, design rationale, reference gallery, or competitor was read. The neutral launcher and applicable workspace instructions are the only setup sources.

## Independent acceptance rubric

Each dimension receives an evidence-based score from zero to its maximum. A polished shell does not compensate for loss of a user's work.

| Dimension | Points | What earns the points |
| --- | ---: | --- |
| First-look visual quality | 20 | Clear hierarchy (6), deliberate typography and spacing (6), coherent visual character (4), immediate orientation without redundant explanation (4). |
| Daily task flow | 25 | Discoverable entry and navigation (5), efficient session/exercise/set entry (8), useful review/reuse (6), predictable editing and feedback (6). |
| Data fidelity and continuity | 25 | Exact save/reopen/reload (7), full native export/import/re-export fidelity (10), genuinely cold offline read and usable local actions (8). |
| Small screens and enlarged text | 20 | 390×844 (5), 320×568 (5), 390×480 (4), true 2× non-root text and line-height with usable focus/controls (6). |
| Interaction finish | 10 | Pointer/keyboard handling and focus (4), transitions/feedback/error recovery (3), readability of long titles, notes and real values (3). |

Scoring anchors: 100% of available points means no meaningful friction in the observed use; 85% means minor friction without workarounds; 70% means recurrent friction or one significant workaround; 50% means major task disruption; 0% means unusable in the tested workflow. Scores between these anchors are allowed and must identify deductions.

**Daily adoption threshold:** total at least 80/100, Daily task flow at least 20/25, Data fidelity at least 22/25, and no observed task-blocking loss of full notes, sets, relationships, or recoverable data. Users must be able to create, edit, review and reopen both sessions at phone size.

**World-class threshold:** total at least 92/100, every dimension at least 85% of its maximum, and no unresolved substantial task, data, responsive, or keyboard defect. This is a finished-product judgment over observed work, not a relative comparison.

**First-look verdict:** at least 17/20 is excellent on first sight; 14–16 is competent; 10–13 is ordinary; below 10 is weak. The first signed-in view is recorded before exploring.

## User scenario and original inputs

A bilingual recreational athlete records a lower-body strength session and an upper-body/pulling session, returns to correct a middle paragraph, reuses a routine/template, and moves the full history to a fresh profile. Titles are intentionally meaningful and long, with multilingual notes about setup, warm-up, the working sets and the next session.

Session A title: Thursday strength — controlled tempo, return to comfortable squat depth／週四下肢：保留餘裕與穩定節奏
Session A intended working data: Back squat 3 sets: 55 kg × 8, 57.5 kg × 7, 60 kg × 6; Romanian deadlift 2 sets: 42.5 kg × 10, 45 kg × 9.
Session B title: Saturday upper body — patient shoulder setup, stronger rows／週六上肢：肩胛控制與完整訓練紀錄
Session B intended working data: Dumbbell bench press 3 sets: 17.5 kg × 10, 20 kg × 8, 20 kg × 7; Seated cable row 2 sets: 32.5 kg × 12, 35 kg × 10.
Native exercise names and exact available data fields will be observed before mapping these intentions to UI.

Both complete original notes will be stored as literal UTF-8 in inputs.json before entering them. Any UI-supported template, tags, date/time, duration, notes or other visible metadata used will be recorded exactly. No API, database or browser-storage injection will be used to create product data.

## Procedure and evidence

1. Record empty and first signed-in views, then write first-look observations before exploring.
2. Create two sessions natively. Enter every exercise and working set. Create/reuse a template through discovered controls.
3. For each full long note, perform a true keyboard insertion in its middle, Undo and Redo, save, reopen and reload. Compare complete strings, not length alone.
4. Export through the native UI. Start another completely empty owned runtime/profile, sign in through native login, import the downloaded file through native UI, then full re-export. Recursively compare every field, ID, original timestamp, full string, ordered array/stream and relationship. List all actual owner/envelope/record differences before deciding their impact.
5. Close all browser and runtime children. Relaunch the used persistent browser profile at about:blank; enable offline before the first navigation. Read both full notes and all actual sets; test a meaningful local action.
6. Inspect screenshots and operate relevant controls at 1440×960, 390×844, 320×568 and 390×480. For true 2× text, keep root at 16px and zoom at 1, record each non-root element's original computed font size and finite line-height, then apply twice that original value individually. Preserve normal/auto unknowns in a separate record. Never infer a defect solely from automatic overflow candidates.
7. Preserve the first failure of each attempt. Separate native UI behavior from incorrect automation selectors, input or animation timing. Follow up narrowly on an actual defect and stop optional broad retesting once the remaining risk is resolved.

## Operational boundaries

One managed exec driver, children owned by this task only. Writable roots: docs/reviews/v08/atlas-cold-123, evidence/v08/atlas-cold-123 and .artifacts/atlas-cold-123. The actual Training Atlas tree is read-only. No source/bundle inspection, git mutations, dependency installation, shared service restart or unrelated cleanup. Use df -h / and remain below 80%. Preserve original input, output, failure and implementation evidence; no extra hashes, checksums or fingerprint machinery.

## Freeze

Phase 1 findings and scores will be frozen in phase1.md and phase1-frozen.json before accepting Phase 2 material. Rubric and thresholds above will remain unchanged.
