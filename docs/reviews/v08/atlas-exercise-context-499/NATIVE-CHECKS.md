# Atlas 499 — exercise editing context

## Native entry

Use the same original input as 495: `evidence/v08/release-checks/current-refinements-456/natives/atlas463/441-original-active.atlas`. Import through the existing native restore UI into fresh accounts for baseline 495 and candidate 499.

Open **Plan library → December Base — three calm mornings → Week 1 → Saturday — west room equipment plan → Edit plan**. Use the first exercise, **Trap Bar Deadlift**, for the matched secondary-field view.

Start with 320 × 568, then spot-check 390 × 844. Compare the same note disclosure state, selected exercise, values, and scroll position.

## What changes

The plan-level heading from 495 remains. The existing exercise card header now sticks to the top of `.plan-form-scroll` while its own card passes through that scroll surface.

Each exercise already has its own `.plan-target-options` native details. The initial open state now exposes rest and equipment. A 44 px more control occupies the right end of that existing summary row; its native `.plan-target-more` details contains the existing technique, velocity, side, and prescription fields.

## Context and layout checks

1. Open the first card's **Rest, equipment and more** disclosure.
2. Confirm rest and equipment are immediately visible; the more control shares the summary row.
3. Scroll the card's secondary fields. Read the existing `.plan-target-card > header h3` and confirm it names the current exercise.
4. Open **Technique and prescription settings** through the more icon. Scroll farther into those fields; the same header remains visible.
5. Continue into the next card. Its own header takes over as the preceding card leaves the scroll area.
6. Use keyboard activation on both native summaries and confirm their focus outline remains visible. Close and reopen the disclosures.
7. Check the sticky header, the card's existing action menu, the modal heading, and fixed Save together at 320 and 390 px.

Record actual rectangles for the scroll surface, card header, summary, more control, rest/equipment fields, and Save. Read `h3.textContent` as a complete value. Compare the sticky position with the scroll surface's border top plus its computed padding-top. The existing header should occupy one normal layout row and stick within its card; the more control should add no row.

## Mounted fields and complete values

Before editing, compare the full baseline/candidate form entries and all native control values. Capture controlled advanced inputs by their accessible label as well as their DOM value; those inputs use the existing `values/onChange` state and do not all have a form name.

- Every optional control rendered by the baseline's existing conditions stays mounted while either disclosure is closed.
- Rest/equipment and the rarer group receive the same complete `entry.advanced` value and the same callback.
- The original field names, full values, selected options, and disabled conditions stay equal.
- Open and close both disclosures without typing, then compare the complete values again.
- Enter a deliberate rest/equipment change and a rare-field change through the native controls. Save, reload, reopen the same plan, and compare complete saved target and note values.
- Compare all untouched original values directly. Keep full private diagnostics out of the public receipt; publish the bounded counts and equality results.

The default `AdvancedSetFields` group remains **all** for SetLogger and CoachDraftFields. The existing velocity-dependent conditions remain in place.

## Existing copy-conflict branch

495's actual run reached the existing stale-draft conflict after rescheduling the original plan. The old UI offered **Save as new plan** in the draft menu, switched to copy mode, and then still labelled the submit button **Save**.

Use that same native path when checking the 499 label:

1. Preserve the actual conflict and complete edited text.
2. Choose the existing **Save as new plan** action.
3. Confirm the existing submit now reads **Save new plan**. Keep the draft menu open and inspect its text against every visible exercise header. The original 499 frame records a sticky header painting over this popup; retain that frame when checking a later layering correction.
4. Confirm the existing copy status remains available to assistive technology and adds no visible row.
5. Submit with **Save new plan**, read the complete new plan and version, and reload normally.
6. Confirm ordinary non-copy editing still labels the submit **Save**; the saving state keeps its existing progress text.

The copy-mode action, draft persistence, and actual submit handler are unchanged by this patch.
