# Atlas 499 — keep the current exercise in view

The native run saved and reloaded all 118 control values with the original note intact. The final 320 px copy-mode image also exposed a stacking collision between the new sticky exercise header and the existing draft menu. That observed regression is retained below with its exact source cause.

## Mechanism and change

The focused native-use findings concerned the exercise being edited. Candidate 495 carries the plan name in the fixed modal heading; it does not track the exercise card.

Each exercise already has a separate native disclosure. The long open form comes from `AdvancedSetFields inline` rendering all its secondary controls at once, followed by side and prescription controls. Candidate 499 keeps the existing card header sticky within that card, presents rest and equipment first, and places the other mounted controls inside a nested native disclosure. Its 44 px more trigger shares the existing summary row.

A second observed branch in the 495 run entered copy mode after a stale-draft conflict. The status asked the user to select Save new plan, while the submit still said Save. Candidate 499 gives the existing submit that name in copy mode and makes the existing status visually hidden.

## Source association

| Role | Path |
| --- | --- |
| Frozen baseline 495 | `.artifacts/atlas-navigation-495/source` |
| Candidate 499 source | `.artifacts/atlas-exercise-context-499/source` |
| Candidate 499 build | `.artifacts/atlas-exercise-context-499/dist` |
| Exact recipe | `docs/reviews/v08/atlas-exercise-context-499/PREPARED.json` |
| Reproduction helper | `docs/reviews/v08/atlas-exercise-context-499/apply-prepared.py` |
| Native operation entry | `docs/reviews/v08/atlas-exercise-context-499/NATIVE-CHECKS.md` |

## Owner changes

| Owner | Change |
| --- | --- |
| `apps/web/src/pages/PlanEditor.css` | Keeps the existing exercise header sticky within the card; places the more icon on the existing options summary row |
| `apps/web/src/components/AdvancedSetFields.tsx` | Adds a group option with **all** as its default; the plan editor can separate rest/equipment from technique controls |
| `apps/web/src/pages/Plans.tsx` | Uses the two groups with shared complete values and callbacks; wraps rarer settings in a native disclosure; labels copy submission Save new plan and uses the existing sr-only utility for its status |

All moved controls remain mounted. The same field names, values, callbacks, conditional fields, draft handling, and submit handling remain in place. SetLogger and CoachDraftFields use the unchanged default group.

## Reproduction

Apply to a fresh copy of baseline 495:

```sh
python3 docs/reviews/v08/atlas-exercise-context-499/apply-prepared.py .artifacts/atlas-exercise-context-499/source
```

The recipe has seven exact replacements and one scoped CSS addition across three owners. The [preparation receipt](../../../../evidence/v08/atlas-exercise-context-499/PREPARED-CHECK.json) records each exact match. [NATIVE-CHECKS.md](NATIVE-CHECKS.md) gives the matched original input, native entry, sticky-context check, complete form/control-value comparison, save/reload flow, and copy-mode branch.

## Observed runtime results

The [build receipt](../../../../evidence/v08/atlas-exercise-context-499/01-builds.json) records typecheck and build exit 0. Two empty native accounts restored the same original 409 records, seven files, and eleven drafts. The matched comparison made no data edits after import ([native inputs](../../../../evidence/v08/atlas-exercise-context-499/02-native-inputs.json)).

The [matched context receipt](../../../../evidence/v08/atlas-exercise-context-499/03-matched-exercise-context.json) records all 23 complete form entries and all 118 native control values equal between baseline 495 and candidate 499. The full 2,264-character original note was exact. Keyboard closing and reopening of the native disclosures preserved the complete values.

| Observation | Baseline 495 | Candidate 499 |
| --- | ---: | ---: |
| Controls exposed by the first card's open secondary group | 12 | 2 |
| Controls still mounted in that group | 14 | 14 |
| Open card height at 320 px | 1,528 px | 419.75 px |
| Open card height at 390 px | 1,507.20 px | 398.95 px |
| Exercise header top during the matched 320 px deep scroll | −90 px | 69 px |
| Horizontal overflow in the measured states | 0 px | 0 px |

At deep scroll, the complete header text remained **Trap Bar Deadlift**. Its 69 px top matched the native scroll surface's content edge: 57 px border top plus 12 px padding. The more control was 44 × 44 px and shared the existing 44 px summary row at both widths.

The author viewed all six matched frames and both subsequent Save/reopen frames directly.

### Native editing, copy mode, and reload

The [native fields and copy receipt](../../../../evidence/v08/atlas-exercise-context-499/04-native-fields-and-copy.json) records changes made through the existing inputs:

- Rest: 210 seconds.
- Equipment: West room trap bar; keep label visible.
- Tempo: 3-1-X-0.

An actual reschedule produced the existing stale-draft conflict. The edited values stayed retained. Choosing the existing copy action exposed the correctly named **Save new plan** submit. Its accessible status remained present, with a measured 1 px height and absolute positioning.

After the native commit, normal reload, and reopen, all 118 complete control values equalled the edited values. The entire original 2,264-character note remained exact.

### Retained driver observation

The first sticky-position check compared the header against the scroll surface's border top. The header was actually aligned to its content edge. The corrected driver used computed padding and retained the 1 px tolerance. Candidate source did not change during that correction.

### Observed draft-menu layering regression

In [the 320 px copy-mode frame](../../../../evidence/v08/atlas-exercise-context-499/frames/a-save-new-plan-320.png), the next exercise heading paints across the open draft menu's Discard draft row.

The new sticky card header uses `z-index:3`; the existing draft-menu popup uses `z-index:2`. This is a product layering regression introduced by the sticky-header rule. The frozen 499 source and original frame preserve the finding. The focused follow-up is to lower the sticky header to `z-index:1`, then repeat the open draft-menu view and its native actions.

## Complete source association

The [source map](SOURCE-MAP.json) records three changed owners and 1,473 unchanged files. The [executed public replay](../../../../evidence/v08/atlas-exercise-context-499/SOURCE-REPLAY.json) returned exit 0 and all 1,476 complete reconstructed source files equal by direct bytes.

This is an author change. The sealed 487 review and the separate 493 review retain their original responses and scores.
