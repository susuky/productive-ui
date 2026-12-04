# Blind first verdict — frozen before identity reveal

Frozen after operating anonymous A and B, before reading identities, the design rubric, source, implementation decisions, prior reviews, tests, or any target score.

## Preference

**A is the preferred product for the repair café.** Confidence: high for the supplied event and entered work. A earns the preference through a consequential workflow improvement: an overlapping volunteer can be kept on one of two visible sessions in a focused decision, while both times, the remaining staff, and the possibility of an unstaffed session stay visible. B makes the same correction possible through the general editor, but leaves the user to translate a warning into the appropriate session and checkbox.

Both products are polished, usable event tools. I would use A at the event. Neither reaches my world-class acceptance bar yet. The remaining costs are concentrated in phone interaction density and the general assignment editor, rather than correctness or basic visual quality.

## What I actually operated

- Identical entered-work fixtures, including all six sessions, Elliot on the chair repair, the oak-stool collection note, and one existing undo history entry. Each version used fresh isolated browser contexts. Only the fixture origin was changed to the supplied preview origin.
- First visual inspections at 1440×900, 390×640, and 320×568.
- Volunteer assignment and removal, overlap resolution, the time-shift suggestion, handover note read/edit, immediate reload after Save and Undo, combined volunteer/overlap filters and their empty state.
- A focused active note editor at 390×360, including Save and immediate reload.
- Keyboard tab order, Enter activation, Escape dismissal, and focus return.
- Real CSV and HTML downloads from the product controls. The CSV was parsed with Python csv; the downloaded HTML was opened as a document in the browser. Both included all six sessions, saved quoted/multiline notes, volunteers, and overlap information while the app was filtered to Tom.
- No product source was read or edited. No permanent server was started. All probes exited and the supplied services were left running.

## First visual impression

### A

The green-and-ivory palette, date-led header, serif session titles, thin rules and restrained avatars feel considered and appropriate to a neighbourhood repair café. The desktop arrangement is calm and scannable. On the phone, the same hierarchy survives: date, filters, time, session, place, people. The orange overlap treatment carries real information rather than decoration.

The more explicit overlap line costs vertical space. At 390×640, the third row's Edit control is at the viewport edge; B shows that third control more comfortably. A's first two rows consume about 328 px beneath the filters versus about 302 px in B. At 320 px, a conflict can require two lines and the overview is similarly slower to scan.

### B

B shares the same coherent colour and layout system. Bold sans-serif session titles are strong, legible, and slightly denser than A's softer serif treatment. The first phone viewport is efficient, and controls are generous.

The overlap line looks like a meaningful cross-reference, yet clicking it did nothing. It explains that a person is elsewhere without giving the overlap duration or an immediate way to resolve it. I had to open the other session's general editor to remove the duplicate assignment.

## Practical work comparison

| Work | A | B |
| --- | --- | --- |
| Keep Elliot on chair repair, remove him from lamps | Open the overlap action; the two sessions and staffing consequence are shown; save the default chair choice. Two activations from the conflict. | Open the lamps editor; uncheck Elliot; save. Three activations plus choosing the correct session. |
| Choose lamps instead | A previews that chair repair needs a volunteer, highlights the chosen session, and repeats the staffing consequence beside Save. Times stay unchanged. | General editor can remove Elliot from chairs, but the cross-session outcome must be assembled from separate context. |
| General volunteer assignment | Accurate availability labels; changed assignment survives immediate reload and Undo. | Same behaviour and same editor. |
| Read handover note | One inline Notes disclosure; original oak-stool note is preserved. | Same. |
| Edit handover note | Small dedicated editor; save stays reachable at 390×360; saved line break, quotes, ampersand, and angle brackets survive reopening and export. | Same. |
| Filters | Volunteer + Overlaps combine correctly; clear empty state offers Show all sessions. | Same. |
| Downloads | Real CSV/HTML, six intact rows; mobile HTML has no horizontal overflow. | Same. |
| Keyboard | Named controls, Enter activation, Escape restores focus; overlap action is in the tab sequence. | Named controls, Enter activation, Escape restores focus. |
| Reload / undo | Entered data, existing history, new assignments, notes, and time edits all survived the tested sequence. | Same. |

## Visible costs that remain

1. **The general editor places a time-move suggestion above the volunteer choices.** On the 320×568 chair editor, the second row of volunteers is partly behind the fixed footer until the inner form scrolls. The primary phone assignment work inherits this cost in both products.
2. **Adding another available person can produce a large rescheduling suggestion.** Checking Tom while Elliot remains on chair repair changes the proposed move from 15 minutes earlier to 165 minutes earlier. The amount is plainly shown, but this gives a large schedule change a prominent place before the staffing choice is complete.
3. **A spends extra vertical room on its useful conflict details.** It buys a real action and time context, but the list should retain that information with less repeated row height.
4. **B leaves conflict warnings passive.** The warning click had no effect; the user has to choose and open a general editor.
5. **Desktop note-pencil hit targets are 32×32 px.** Phone note edit targets are 44×44 px. Desktop operation is feasible, but the smaller secondary action is less forgiving than the surrounding controls.

The 390×360 note editor keeps the action footer visible and allows inner scrolling. That is a successful constrained-height treatment. Its native dialog tab sequence cycles via browser chrome rather than reaching background page controls; I did not count the BODY focus sentinel as a product failure.

## Preserved failed probes

The two notes-save assertions in 04-operations.cjs are retained unchanged with their screenshots and state. The data equality assertion had already passed. The follow-on probe assumed Notes was closed after reload, clicked it, and then expected the note to be visible. Both apps had correctly remembered the expanded state, so that click closed it. 05-followup.cjs confirms aria-expanded=true immediately after reload, correct rendered text, exact reopened textarea content, and successful Undo/reload. This was a probe assumption error; no data-loss penalty is assigned.

The B overlap-warning click completed and produced no dialog or other effect. This is retained as an observed interaction cost, not replaced by the successful editor route.

Tool setup failures are separately retained in failed-probes.md.

## Anonymous acceptance

- Preferred anonymous version: **A**
- First visual preference: **A**, modestly; B has a useful density advantage.
- Phone workflow preference: **A**, clearly for conflict work.
- Entered-work preservation: **passes for both observed versions**.
- Consequential improvement visible in the comparison: **yes, A's overlap decision flow**.
- World-class UI/UX acceptance: **no for both**. A is a strong, coherent product with a concrete improvement; completing ordinary assignment on a small phone still carries unnecessary inner scrolling and rescheduling prominence.

This file is the frozen first judgment. Later identity mapping and rubric scoring are recorded in separate files.
