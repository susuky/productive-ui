# Atlas set-entry source map

The frozen source root is `.artifacts/actual-refinement-384/after/atlas-source/apps/web/src`.

| Surface | Source |
|---|---|
| Exercise block, set table, mobile input labels, logged-set toggle | components/SetLogger.tsx; components/SetLogger.css |
| Rest control and stopwatch | SetRestStopwatch within components/SetLogger.tsx |
| Previous button | bringPrevious within components/SetLogger.tsx; stagePreviousSets in lib/training.ts |
| View N previous sets | details.previous-history within components/SetLogger.tsx |
| Estimated 1RM and load forms | components/TrainingPrescription.tsx; components/TrainingPrescription.css |
| Outer workout composition and visual overrides | components/TrainingComposition.css; components/TrainingIdentity.css |

The Previous button has the accessible label “Use previous sets”. It calls bringPrevious, stages the reference sets against the current sets and input state, then updates the current draft. If more than five new sets would be added, its existing confirmation applies.

The lower “View N previous sets” control opens a details element. It displays the previous session date and a list of each set's summary and annotation. It reads history without staging values into the current workout.

These are two operations on the same reference data: applying values and reading the historical record. This source map was prepared for the parent's next visual pass. The candidate was not changed for that later request.
