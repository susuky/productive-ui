# Training Atlas refinement 241

## Task and success criteria

A returning athlete opens Today, resumes a real workout, understands the recorded work beside its prescription, adds and corrects a set, saves, and returns. The first frame and the active editor should feel like the same well-composed product at desktop and phone sizes. Preserve all 91 original records, all three original attachments, unfinished plans, and the native backup contract.

The baseline is the precise 239 source and dist in `.artifacts/actual-refinement-239/atlas-source` and `atlas-dist`, whose entry is `index-BqW5QURW.js`. Implementation is limited to the owned 241 source overlay. Actual training-atlas source, configuration, runtime state and Git are read-only. Sealed review 236 remains unchanged.

## Visual thesis

The current workout is a precise training sheet: a complete session title and cyan date establish orientation; the active exercise occupies a wide, clearly bounded surface; editable numbers and the next set action carry the strongest local contrast. Today uses the same cyan edge and recorded-count language.

Preserve: dark ink material, one cyan signal color, stable exercise input rows, the full local history disclosure, and native save/restore behavior.

## Reference and competing compositions

Read the Productive UI core, Art direction, Typography, Refinement, Frontend engineering, Quality frontier and the relevant measurement recipe. Inspected the actual Pulse Today screen at https://oil-ui-gallery.vercel.app/works/pulse/live/index.html?screen=today. Its useful craft standard is an immediately identifiable decisive value with one signal color and clear subordinate units. Atlas's advantage should be editable actual performance beside its prescribed work, with the next action available in the same view.

Two composition previews used the complete restored native fixture, dark appearance, English, 2026-12-08, and 1440 × 900:

- A: the wide training workbench, preserving full session identity above the exercise.
- B: a session rail beside the exercise, keeping date/name in a separate left column.

The actual B rendering truncates the long session title and divides attention across two columns. A retains the full title and the common left edge with Today. Selected A, reducing its original internal padding before the production candidate.

The captured alternatives remain in `evidence/v08/atlas-refinement-241/before-baseline-1/screens/`; Pulse's observed screen is `pulse-today-reference.png`.

## Recorded work and plan meaning

The source fixture has one completed set in the current squat session. The linked plan contains four exercise targets totaling ten sets; squat's individual prescription contains three sets. The former 1/1 ratio represented existing set rows and painted a complete progress bar. It was misleading for judging the linked plan.

The candidate shows recorded-set counts without a denominator in Today, the session header, and the expanded exercise preview. Today's existing progress region separately identifies the linked plan's total. The active exercise keeps its local prescription beside the table. No compliance percentage is inferred from entered rows.

The set action commits through the existing repository write. A visible Log label is added to the existing numbered control. The bottom whole-workout control shows Save changes only when work is pending and Saved when acknowledgment has cleared it. The session ending control says Finish workout. These changes retain the existing recording, planned-state and after-training persistence semantics.

## Verification

Use native UI sign-in, full restore, export, edit, save, reload, and a fresh account restore. No storage injection or fixture reduction. Keep original failed attempts and their screens. Compare complete parsed native records directly and every original attachment byte; do not add digest machinery.

Check 1440 × 900, 390 × 800, 320 × 800 and a short phone; separately check both 2× text modes from the skill with original/computed font evidence. Operate the controls in the enlarged state and inspect the painted result. Compare planned and completed records before/after the normal edit path, and the restored native bundle in an independent empty account.

## Current disposition

First candidate built after the selected A direction. Final behavior and visual disposition will be recorded in RESULTS.md after operating and viewing it. No score or world-class verdict is assumed.
