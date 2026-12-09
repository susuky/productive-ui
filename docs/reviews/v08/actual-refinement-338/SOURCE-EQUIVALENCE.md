# Atlas 338 source equivalence

The complete before source is `.artifacts/actual-refinement-338/before/atlas-source`; final source is `.artifacts/actual-refinement-338/frozen/atlas-source`. All comparisons use direct file bytes.

1455 source files; 1449 unchanged; six changed. Working and frozen app source files are equal.

| Changed source file | Before bytes | After bytes |
|---|---:|---:|
| `apps/web/src/App.tsx` | 88688 | 88818 |
| `apps/web/src/components/AthleteProgress.tsx` | 17066 | 17557 |
| `apps/web/src/components/TrainingBench.css` | 20196 | 25097 |
| `apps/web/src/components/WorkoutForm.tsx` | 28374 | 28590 |
| `apps/web/src/components/WorkoutLedger.css` | 18538 | 18545 |
| `apps/web/src/pages/Training.tsx` | 127915 | 127480 |

Full patch: `full-source.patch`. Complete per-file facts: `evidence/v08/actual-refinement-338/source-file-facts.json`.

All API/backend/storage/domain, archive/import/export, media/download/preview, plan persistence, set logging and training input persistence files are byte-identical to 325. The sole persistence branch changed is SessionForm in `WorkoutForm.tsx`: an existing row is reused when submitted scalar changes have no effect, avoiding a no-op write. No new storage format, archive rule or download behavior was introduced.

The static exercise media uses all 2658 unchanged original files (1041328346 bytes), linked to frozen325 and published once in the actual-candidates-341 release.
