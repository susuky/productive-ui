# Atlas 495 — program actions, calendar actions, and editing context

## Change

Atlas 495 addresses three concrete workflow costs observed during native use: program management buttons compress the date metadata at 320 px, Calendar gives Skip a separate row on every planned card, and a long scrolled plan note loses the current plan's name.

The candidate moves program management into the existing page overflow, groups Calendar's secondary actions into the existing ActionMenu component, and uses the existing fixed modal heading for plan identity when the name field scrolls out of view.

This is an author change. The independent 487 review, first responses, scores, and publication manifest remain fixed.

## Source association

| Role | Path |
| --- | --- |
| Frozen baseline 492 | `.artifacts/atlas-density-492/source` |
| Candidate 495 source | `.artifacts/atlas-navigation-495/source` |
| Candidate 495 build | `.artifacts/atlas-navigation-495/dist` |
| Exact preparation recipe | `docs/reviews/v08/atlas-navigation-495/PREPARED.json` |
| Reproduction helper | `docs/reviews/v08/atlas-navigation-495/apply-prepared.py` |
| Native operation entry | `docs/reviews/v08/atlas-navigation-495/NATIVE-CHECKS.md` |

The preparation read the complete relevant owner contents and existing component APIs through FILE/API. It started no controller or executable process.

## Owner changes

| Owner | Result |
| --- | --- |
| `apps/web/src/components/TrainingProgram.tsx` | Exports the existing program management actions for the page toolbar; removes the management group from the saved program heading |
| `apps/web/src/components/TrainingProgram.css` | Gives that saved-program heading one natural-width column and keeps its metadata readable |
| `apps/web/src/pages/Plans.tsx` | Places Program notes, Edit program, and Delete program in the existing page tools; tracks the current name and its visibility using the existing modal-title API |
| `apps/web/src/pages/PlanEditor.css` | Keeps the fixed heading to one visual line with the full current name retained as its text |
| `apps/web/src/components/PlanSchedule.tsx` | Keeps Use workout and Reschedule visible; moves Replace and Skip into ActionMenu with the existing handlers and disabled conditions |
| `apps/web/src/components/PlanSchedule.css` | Fits the two direct actions and a 44 px overflow control onto the same narrow-card row |

Program note conditions and content use the existing rule renderer. The native long-note textarea, its initialization callback, draft persistence, form extraction, and save behavior are unchanged. The fixed Save area remains in its existing place.

## Reproduction

Start from a fresh copy of the frozen 492 source, then apply:

```sh
python3 docs/reviews/v08/atlas-navigation-495/apply-prepared.py .artifacts/atlas-navigation-495/source
```

The helper uses the exact before/after strings in PREPARED.json. It applies 16 replacements and three scoped CSS additions across six owner files.

Use the candidate's existing typecheck and build workflow. [NATIVE-CHECKS.md](NATIVE-CHECKS.md) gives the original native input, normal navigation entry, matching viewport/state, menu operations, complete-note save/reload check, and expected structural changes.

## Preparation result

The [preparation receipt](../../../../evidence/v08/atlas-navigation-495/PREPARED-CHECK.json) records that every replacement matched the frozen owner text exactly once. The recipe was reviewed against the actual ActionMenu and useModalTitle APIs.

## Observed runtime results

The [build receipt](../../../../evidence/v08/atlas-navigation-495/01-builds.json) records typecheck and build exit 0. A fresh account restored the original native input with 409 records, seven files, and eleven drafts. The matched state moved December 5 to December 19 with following sessions kept in place, then reloaded normally ([native input receipt](../../../../evidence/v08/atlas-navigation-495/02-native-input.json)).

The [matched navigation receipt](../../../../evidence/v08/atlas-navigation-495/03-matched-navigation.json) contains six before/after pairs and twelve frames:

| Surface | Baseline 492 | Candidate 495 |
| --- | --- | --- |
| Program, 320 px | Metadata width 104.86 px; heading height 163.69 px | Metadata width 273 px; heading height 126.69 px; first session begins 41 px higher |
| Program, 1440 px | Metadata width 811.86 px | Metadata width 1024 px |
| Calendar, 390 and 320 px | Planned-card actions use 96 px of height | Actions use 44 px; secondary menu stays within the viewport and closes with Escape |
| Long note, 390 and 320 px, scroll position 600 | Fixed heading says Edit plan | Fixed heading contains the current plan name; scrolling back to the top restores Edit plan |

The full 2,264-character original note value was equal in the matched editor states. Save retained its existing fixed position: y = 784 at 390 × 844 and y = 508 at 320 × 568, with a 48 px height. At 320 px the current plan name is visually ellipsized on one line; its full text remains in the existing heading.

The author directly viewed all twelve matched frames, the three menu frames, and the original conflict frame. These images show the widened metadata, shorter action area, and existing fixed heading and Save placement.

### Complete data at the matched reschedule checkpoint

The [complete data receipt](../../../../evidence/v08/atlas-navigation-495/04-complete-data-preservation.json) compares full values. In both matched accounts, 408 of 409 original record values stayed exact; the remaining record changed only the intended schedule date from December 5 to December 19. Original program data and all 26 original plan-version values stayed exact. The two matched complete datasets are equal.

The [source replay receipt](../../../../evidence/v08/atlas-navigation-495/SOURCE-REPLAY.json) records all 1,476 reconstructed source files equal by direct bytes, with six changed owners and 1,470 unchanged files.

### Native actions and the saved continuation

The [native action receipt](../../../../evidence/v08/atlas-navigation-495/05-native-actions-and-note.json) records Program notes, Edit program, Delete program, and Replace workout reaching their normal dialogs and closing through Close. The delete operation was cancelled.

The first continued-note Save reached the existing PLAN_CHANGED branch after the original plan had been rescheduled. The [original bounded observation](../../../../evidence/v08/atlas-navigation-495/PUBLIC-CONFLICT-OBSERVATION.json) retains the exact alert:

> Plan changed. Your draft is kept. Save it as a new plan.

All 2,362 characters remained in the native draft, with no invalid fields. The existing draft action **Save as new plan** prepared a new draft; the subsequent **Save** committed it. After a normal reload, **Day templates → new plan → Edit** reopened the complete saved note, equal to the original 2,264 characters plus the 98-character addition.

The saved destination was a new plan and its version. The original 409-record dataset retained 408 complete values; its one intentional changed record kept the December 5 → December 19 schedule change. All 26 original plan versions remained exact. The candidate source stayed frozen throughout this branch.

The copy-mode status asked for Save new plan while the actual submit still said Save. That observed naming mismatch is carried into the separate 499 author patch.

### Retained driver observations and framing

The [first observations](FIRST-FAILURES.md) retain the initial menu-state driver failure: an unconditional click closed a menu that was already open. The corrected step observed its existing state before opening it.

For a direct closed-menu Calendar comparison, use the 390 px pair. The retained 320 px after frame positions the target action row below the fixed bottom navigation; the 320 px open-menu frame shows the target actions and popup clearly. The measured action height remains 44 px at both widths.

This author report assigns no independent product score. The sealed 487 responses and scores remain fixed.
