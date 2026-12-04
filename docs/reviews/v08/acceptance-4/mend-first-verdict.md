# MEND first artifact judgment

Frozen after actual before/after operation and before implementation/provenance reading.

## Judgment

The fourth build is a consequential phone improvement. I would choose it over the supplied continued build for event use. The main gain is a direct notes workflow, backed by a much shorter normal entry header. It preserves entered work in the tested operations. The craft is coherent and pleasant, though the longer assignment-editor title and looser desktop rows introduce costs.

## Visible evidence and operation

At 390×640 the first queue row starts around y=182 in the fourth build, versus y=282 in the continued build. The date moves into the green app bar and the six-session/four-volunteer summary leaves the phone entry. The fourth build shows three complete early sessions where the earlier build shows two and the beginning of a third. Its header remains visible while reading notes farther down the list. Evidence: mend/before-normal-phone.png, after-normal-phone.png, after-notes-read.png.

Both loaded the supplied entered-work fixture with Elliot assigned to Chairs, stools & small fixes and the note about two clamps and the 13:15 collection intact. Both exposed the conflicting Lamps assignment and offered the same 12:15–13:30 move, preserving the 75-minute duration. I used that action, saved and reloaded; the conflict count fell from two to one, the new time and original note persisted. This conflict remedy already existed in the before build.

The fourth build adds a pencil beside the expanded reading note. It opens a focused, single-field note editor, with Save note visible at 390×640, 320×568 and the 390×360 active-editor viewport. The prior build requires opening the full session editor and expanding Session details & notes. In its short viewport the session-name/workbench area occupies the visible editor body before the note. Evidence: before-notes-editor-short.png, after-notes-editor-phone.png, after-notes-editor-small.png, after-note-focused-short.png.

I appended a collection-label sentence, saved, reloaded, read it, then Undo/reloaded to restore the original. Both versions preserved the entered note and successfully restored it. The initial visibility probe toggled an already expanded note closed after reload, producing a false savedAfterReload=false observation in note-results.json. That raw observation is retained. I inspected aria-expanded and the actual screenshots, corrected the reading step, and obtained savedAfterReload=true and undoRestored=true for both in note-confirmed-results.json. No product data-loss failure was observed.

Assignment was also exercised: Elliot to Marta on the moved chair session, Save/reload, then Undo/reload back to Elliot. The entered note and moved times survived the assignment change. Keyboard Tab reached Save changes/Save note and Enter submitted the form. The native images and action transcript preserve this sequence.

The Priya+Overlaps filter displayed the two overlapping morning sessions. Actual HTML and CSV downloads were taken from that filtered state; both exports retained all six sessions, the moved chair time, and the entered note. Both downloaded HTML files were opened and read. The fourth build's exported phone header is also substantially more compact. Evidence: export-results.json, before-download.html/csv, after-download.html/csv and *-download-html-open.png.

## Costs and limits visible in these artifacts

The fourth assignment editor wraps the chair-session title to two lines at 390 px; the older editor kept it on one. The details/notes disclosure is consequently below the visible 640 px editor body until scrolling. The dedicated note editor solves the frequent note-editing task well, but the full session editor remains vertically crowded. Larger desktop rows offset much of the header saving: the last row's note is below the 900 px viewport, whereas the earlier normal desktop image included it. Mobile Undo/export are now icon-only; their accessible names exist, while the old header provided written labels.

The normal fresh-context after entry already contains the supplied entered-work chair assignment/note; the normal fresh-context before entry has an unassigned chair session. This difference was observed before fixture loading and recorded without inferring its cause.

I see a useful, careful improvement, with a recognizable visual identity. I do not call the appearance a decisive best-in-class scheduling reference: the schedule is still a list with repeated Edit/Notes controls, and overlap relationships are communicated through repeated text rather than a shared time space. The direct conflict remedy and note-preservation behavior are stronger than that visual limitation.
