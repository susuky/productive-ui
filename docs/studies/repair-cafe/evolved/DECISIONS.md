# Mend · next-café refinement

Person and goal → a volunteer coordinator correcting overlaps → open the affected session → keep the team and move to the nearest shared free slot → desktop and short phone → every title, station, note, assignment, export and Undo must survive.

## Observed opportunity
The existing rota makes overlaps obvious and reliably persists edits. The editor only named busy times; the coordinator had to infer the other session, calculate a duration-preserving move, and edit both times. On a 390 × 664 phone, volunteer choices started at y=401.67. Introducing useful conflict details into that field-first form pushed choices below the scroll area.

## Decision
Keep the green/paper identity and schedule list. Put session times, named conflicts, a nearest-free-slot action, and volunteer choices together. Put name, station and notes behind one native “Session details & notes” disclosure. Suggestions consider every selected volunteer and retain duration within the existing café day. Choosing a suggestion updates the draft; Save confirms it, Undo restores it.

Rendered alternatives with identical entered work: evidence/alternative-refinement.png retains the original field order and inserts a suggested move; evidence/alternative-availability-first.png leads with the active scheduling decision. The latter keeps all four choices and the action in the first short-phone frame. The former cuts off the choices. Chosen: availability first.

## External interaction anchor actually observed
Google Calendar's official screen-reader guide, “Use suggested times”: https://support.google.com/accessibility/answer/6101541?hl=EN (read 2026-12-04). It describes selecting a shared available time, updating event times, then saving. The craft standard is a keyboard-usable suggestion that changes the draft before commit. Mend's task advantage is offering the nearest move directly beside the exact conflicting repair, retaining duration and all entered work. This was documentation inspection, not a live Calendar session.

## Preserve
The schedule's typography, visible notes on desktop, overlap indicators, volunteer filter, native modal, synchronous storage boundary, failure retry, Undo, CSV/HTML exports, print and local entry point.

## Next opportunity
A volunteer-specific event-day handout could make the existing export more useful; it is outside this focused scheduling change.

## Observed result
The recorded same-fixture correction changed from four high-level control operations (open, fill start, fill end, save) to three (open, apply suggestion, save). No timing claim was made. The corrected session remained 75 minutes, with Elliot and the full entered collection note intact after reload. Both fixture overlaps were resolved through actual controls; the final schedule and exports retain all six sessions and all original notes and volunteer memberships.

At 390 × 664, the original editor content had 122 px of internal overflow; the new editor has none while adding the named conflict and suggested move. Volunteer choices begin at y=367.75 instead of y=401.67, and all four are fully visible. At 390 × 568, all four choices fit the first conflict frame; the save-error state retains a reachable Save button. The desktop schedule geometry is unchanged.

Manual visual review kept the original paper/green identity and schedule density. It selected the availability-first prototype because the focused alternative buried volunteer choices. The short-phone review found a clipped lower choice, fixed with compact spacing. A long-name review found live heading growth moved the active text field; keeping the heading stable while editing and limiting the phone heading to two lines corrected it. Full title editing remains available in Session details.

Actual checks: saved reload; Undo and reload; cancel; keyboard suggestion and Escape return; two-volunteer nearest slot; real storage write exception and retry; no available slot; invalid time; hidden required title auto-opens its disclosure; long CJK title editing/save/Undo; filters and empty results; HTML/CSV downloads; six-session exported HTML; print invocation; local file entry save/reload. Browser page errors: zero. Audits recorded no findings in default, active, short conflict and failed-save states.
