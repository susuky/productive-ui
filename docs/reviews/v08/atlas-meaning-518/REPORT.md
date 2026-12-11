# Atlas 518 — clear strength meaning and faster retrieval

## Result

Atlas 518 addresses review 517 findings M1, M2 and L1 through six source owners. The native recording flow and original data remain intact. Tablet history shows six complete sessions immediately, and the phone workout keeps guidance beside its existing identity. Strength summaries now expose their distinct methods, relevant dates and per-hand basis.

## Matched measurements

| Surface | Frozen 516 | Frozen 518 |
| --- | ---: | ---: |
| First history row top, 1024 px | 726 px | 210 px |
| Complete history rows, 1024 px | 1 | 6 |
| Complete history rows, 1440 px | 7 | 7 |
| Active card height, 390 px | 357.453125 px | 318.640625 px |
| Active card height, 320 px | 362.671875 px | 323.859375 px |
| Guidance text block, 390 px | 44 px in separate strip | 18.1875 px within workout identity |
| Primary action top, 390 px | 372.453125 px | 333.640625 px |
| Horizontal overflow, 1440 / 1024 / 390 / 320 px | 0 / 0 / 0 / 0 px | 0 / 0 / 0 / 0 px |

[Matched measurements](../../../../evidence/v08/atlas-meaning-518/MATCHED-MEANING.json) and [exact image pairs](MATCHED-PAIRS.json) retain the source, viewport and native state.

## Meaning of the strength values

Today displays the highest rep-based estimate in the latest recorded session, using the selected formula. The existing progress label names **Session best 1RM · reps · Brzycki**, beside its existing session date.

The automatic workout load reference uses the latest eligible daily median of matching RPE-adjusted Brzycki estimates. Its existing summary names **Daily RPE median 1RM · Brzycki** and displays the actual estimate date. Manual references and current calculator results retain their existing distinct labels.

Matched Bench Press values remain **52.8 kg** on Today and **54.92 kg** in the completed workout. Both native recipients recorded Bench Press **45 × 6 at RPE 8.5** and Row **18 kg/hand × 9 at RPE 8**. The algorithms, eligibility rules, date windows, conversions and stored values are unchanged.

The final unit review follows actual data context. Today derives the per-hand suffix from completed non-warmup sets that contribute the displayed maximum. TrainingPrescription reuses its existing snapshot-aware performance context, which also determines comparable load references. Row displays **23.1 kg/hand** on Today and **24.92 kg/hand** in the workout; total-weight Bench Press keeps kg. [Final units and complete-value recheck](../../../../evidence/v08/atlas-meaning-518/13-PER-HAND-UNITS.json).

## Native work and retained data

Two separate empty recipients imported the original 409 records, seven files and 11 drafts through Bring your history. At 390 × 844, each performed two individual native Logs, Finish once, Back to Today, a normal reload, reopening the visible completed record, and Back to Today.

| Comparison | Actual result |
| --- | --- |
| Initial complete control values | 37 / 37 equal |
| Reopened complete control values | 33 / 33 equal |
| Saved set payloads across versions | 5 / 5 equal |
| Original record identities | 409 / 409 retained |
| Unaffected whole records | 406 / 406 equal after exact owner mapping |
| Previously completed whole records | 3 / 3 equal |
| Original session dates | 24 / 24 retained |
| Original media | 7 / 7 metadata and complete bytes equal |
| Original drafts | 11 / 11 full values, keys and ordering equal after owner mapping |
| Native exports | 710,919 bytes each; each saved through its own OS Save dialog |

The exact recipient mapping is private. Its bounded public scope is record.userId on 409 records, the native/header owner, and the owner segments and fields of 11 drafts. No other fields are normalized. Exactly the finished session and two logged sets changed. Existing ancillary fields and the native newly explicit empty/null fields remain in the comparison. [Complete native comparison](../../../../evidence/v08/atlas-meaning-518/08-NATIVE-EXPORT-COMPARISON.json) · [matched controls](../../../../evidence/v08/atlas-meaning-518/06-MATCHED-NATIVE.json).

After the final unit-label refinement, the existing completed recipient was reloaded and all 409 complete records and 33 complete control values compared again. A third empty recipient restored the original archive for fresh initial-state screenshots and the 37-control comparison. No Log or Finish was repeated during that recheck.

## Adjacent controls

The history disclosure follows the existing 52 rem two-column container threshold. At 1024 and 320 px, Filters and view opens the real calendar and closes again; Exercises → Workouts returns to the same list. At 1440 px, the calendar stays alongside seven complete records. All 24 session titles and their order are retained.

Inactive tab text is light on the dark rail; its count uses dark text on a light badge. Workouts → completed record → Back to list still returns to history; a record opened from Today returns there. [Adjacent observations](../../../../evidence/v08/atlas-meaning-518/10-ADJACENT.json).

## Source, build and review history

[Source map](SOURCE-MAP.json) identifies six changed owners among 1,476 regular files. The public helper recreates every complete source byte from the complete frozen 516 baseline and exact overlays, retaining the original exercise-media target. Normal TypeScript and production Vite build exit 0. [Full replay](../../../../evidence/v08/atlas-meaning-518/SOURCE-REPLAY.json) · [build](../../../../evidence/v08/atlas-meaning-518/03-BUILD.json) · [reproduction](REPRODUCE.md).

Review 517 applies to frozen 516: desktop first 8.2 / try 8.4; phone first 7.8 / try 8.1; daily 8.6 / Yes; world-class 8.0 / No. This author package assigns no independent score to 518. [Original review](../atlas-native-cold-517/REPORT.md).

[First failures](FIRST-FAILURES.md) remain alongside the final observations. [Public manifest](PUBLIC-MANIFEST.json) lists selected screenshots, bounded receipts and source owners. Native archives, complete records, recipient mapping, raw DOM and diagnostics remain private. [Runtime closure](../../../../evidence/v08/atlas-meaning-518/CONTROLLER-CLOSE.json).
