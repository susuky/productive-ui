# Frozen rubric review — anonymous A and B

**B: 84/100. A: 78/100. B is preferred for daily live-event phone use.** Scores were frozen after the independent first verdict and before identity or implementation source was disclosed.

## Review record

- Reviewer: independent agent in a fresh context; not a human review.
- Brief: use a repair-café planner mainly on a phone to assign, edit, reschedule, resolve overlap, retain handover notes, return and export.
- Entries: http://127.0.0.1:5840/reviews/v08/blind-mend-sixth/A/ and /B/.
- Revision: anonymous registered panel dated 2026-12-04. Each candidate used its own supplied entered-work.json in an isolated browser context.
- Viewports: 1440×900, 390×640, 320×568 and 390×480. Active/recovery keyboard route was exercised at 390×480.
- Comparison: the matched anonymous alternative. No external website or visual reference was added.
- Source, prior reviews and identity remained unread through score freeze.

## Scores

| Criterion | A | B | Evidence, consequence and correction |
|---|---:|---:|---|
| First impression | 4 | 4 | A/B 390×640 and 1440×900 entry frames show a distinctive cream/green, serif-led time-first rota and visible Edit controls. **A:** The mobile masthead plus filter band consumes about the first 180px before useful session content; only about two complete sessions fit at 390×640. **B:** Same mobile entry structure and first-screen cost. **Refinement:** Compact the phone date/masthead slightly so another session becomes visible sooner. |
| Composition | 3 | 4 | A-edit480.png and B-edit480.png, same conflicting Toasters session. **A:** A's full rescheduling recommendation precedes volunteers and pushes the second volunteer row below the short viewport. Rapid reassignment requires extra vertical exploration. **B:** All four volunteers fit first, but the alternative-time action requires a lower disclosure and one extra action. **Refinement:** Keep the people grid immediately usable and place a compact alternative-time action adjacent to the time fields. |
| Typography | 4 | 4 | Entry screenshots at 320×568 and 390×640; notes editor at 390×480. **A:** Session titles and clock values read well, while 12px-class station/conflict/availability text carries important operational detail and feels small on the phone. **B:** Same small contextual text despite strong title/control hierarchy. **Refinement:** Raise critical conflict and availability text to a comfortable 13–14px while preserving wrap behavior. |
| Assets and character | 4 | 4 | A/B desktop and mobile overview frames. **A:** The monogram, serif titles, dark green, cream and muted people colours cohere, but the central mark has little repair-specific character beyond the name. **B:** Same visual identity; there is no new distinctive asset advantage over A. **Refinement:** Refine the small existing mark with a repair-specific detail; retain the sparse functional surface. |
| Finish across states | 4 | 4 | A/B-invalid480.png; A-overlap-result480.png; note-keyboard480.png. **A:** Invalid time guidance moves to the footer while the fields remain near the top, separating the correction from its cause. **B:** Inline error is better placed, but focus-driven inner scrolling in the short invalid editor partly clips the top contextual station line. **Refinement:** A: put time validation next to the time fields. B: retain the compact dialog context while the body scrolls. |
| Discovery and completion | 4 | 4 | Completed assignment, suggested reschedule, overlap resolution, notes and both download controls. **A:** The notes path needs Notes disclosure then a separate pencil/edit control; the rescheduling route and overlap route expose different options. **B:** The same notes cost remains, and Find another time introduces a fourth action for the observed suggested move. **Refinement:** Make the displayed note itself a direct edit entry and expose a compact suggested-time action where time is edited. |
| Continuity and control | 4 | 5 | A/B-retention-corrected.json: exact updated note survived reload; Undo restored exact entered note. B-flows-phase1.txt shows task-specific status plus Saved mark and direct return. **A:** Save assignment leaves a resolved modal requiring Done; ordinary saves use a generic status without a localized changed-row mark. **B:** B completed save→return→reload→Undo with exact preserved notes and retained the changed context on the rota. It saves the extra Done action required by matched alternative A. **Refinement:** A: return directly to the rota with local saved feedback and readily available Undo. |
| Responsive and accessible interaction | 4 | 4 | 1440×900, 390×640, 320×568, 390×480 screenshots; notes keyboard sequence; contextual accessible names. **A:** Short-height notes footer and keyboard save work, but the inline Notes/pencil affordance is visually much smaller than the 44px edit/footer buttons. **B:** Same smaller inline notes affordance; edit controls and footer remain usable. **Refinement:** Give the existing Notes and pencil affordances a full touch-height hit area without adding a row. |
| Frontend behavior | 4 | 5 | Actual six-row CSV and file-rendered HTML; corrected note retention/Undo; blank and reversed-time recovery. **A:** When start is later than end, the volunteer cards still show Available while the form simultaneously reports an invalid interval. **B:** B hides availability assertions in the invalid interval state, rejects both incomplete and reversed time input, recovers successfully, preserves notes through reload/Undo and exports the actual edited schedule. These difficult-state results were operated, including real downloads. **Refinement:** A: suspend availability assertions until the time interval is valid. |
| Fit to the brief | 4 | 4 | Equivalent live-event assignment, reschedule, overlap, note, return and export paths. **A:** The extra result-screen dismissal is recurring overhead for a live-event operator, although the immediate time suggestion is useful. **B:** B matches rapid reassignment/return better, while the suggestion needed for rescheduling is farther down and disclosed. **Refinement:** Combine B's direct return and volunteer priority with a compact, immediate reschedule option. |

Totals: A 39/50 × 2 = 78/100; B 42/50 × 2 = 84/100.

Every visual score is below five. The evidence shows strong craft but no exceptional visual advantage of either nearly identical entry over the matched alternative. B's two fives rest on completed difficult-state behavior and a specific advantage over A, recorded above.

## Completion and retained evidence

Both candidates retained required features and entered details, produced correct edited assignments/times, reduced overlaps to zero, recovered from blank and reversed time entry, and saved notes through reload. Undo restored the exact original oak-stool collection note. Each downloaded a 966-byte CSV with six data rows and a 2250-byte standalone HTML that opened locally and rendered the edited schedule. Byte sizes describe the observed files; no checksum or integrity mechanism was added.

The keyboard route was textarea → Cancel → Save note → Enter at 390×480. Footer targets were 44px high with a visible focus ring. Contextual accessible names identify the session being edited. Text enlargement, a full screen-reader session, real mobile software-keyboard occlusion and build commands were not exercised; no claim of passing those specific checks is made.

A's saved assignment result is correct and includes Undo; its additional Done action is a workflow cost. A's invalid-interval availability labels are an observed feedback weakness. B removes those labels while input is invalid. Both block invalid saves and recover with corrected time.

Initial failed probes remain in .artifacts/v08/mend-sixth-cold/failed-probes.txt and the phase logs. Corrected note proof is in A-retention-corrected.json and B-retention-corrected.json. The early false note checks came from collapsing already-expanded notes after reload; exact textarea values prove retention and Undo. No initial failure was erased.

## Representative views

- [A phone overview](exhibits/A-390x640.png) and [B phone overview](exhibits/B-390x640.png)
- [A conflicting editor at 390×480](exhibits/A-edit480.png) and [B conflicting editor](exhibits/B-edit480.png)
- [A invalid time state](exhibits/A-invalid480.png) and [B invalid time state](exhibits/B-invalid480.png)
- [A overlap saved result](exhibits/A-overlap-result480.png)
- [B keyboard save at short height](exhibits/B-note-keyboard480.png)
- [B exported standalone HTML](exhibits/B-exported-html390.png)

## Decision

Keep B's volunteer-first editor, adjacent validation, local saved feedback and direct return. A's immediate alternative-time action is worth carrying forward in compact form. This is the independently observed product preference; generation provenance is a separate next step.
