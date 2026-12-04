# Mend — mobile handover improvement

## Product decision

1. **Task:** A repair café helper needs to read handover information and adjust the Saturday rota from a phone, then return to the same work. All six entered sessions, assignments, notes and existing undo history must survive.
2. **Strengths retained:** Forest-green masthead, warm paper, the serif date, a chronological time rail, recognizable volunteer initials, visible overlaps, the existing availability suggestion and the dependable editor footer.
3. **Chosen direction:** Put a Notes disclosure beside each workbench, keep the full note with its session, give the mobile title the full content column, and place Edit below the time. Keep selected volunteer, overlap filter and open notes in the current URL so reload returns to the same view. The mobile toolbar gives its existing row to full volunteer names and overlap filtering.
4. **Rejected alternative:** Adding Notes to the original three-column mobile layout. The 320px rendered comparison squeezed titles and wrapped Notes onto another line. The chosen composition widened the first title from 119px to 188px and kept Edit one tap away.
5. **Observed outcome:** Reading the entered oak-stool handover changed from Edit → Session details & notes → scroll to one Notes tap. The note stays beside its time, person and overlap. Saved notes and assignments, Undo, exports and storage-error retry passed their browser replay.
6. **Next open opportunity:** A long handover can make its session tall; the tested longer bilingual note remains readable with ordinary page scrolling.

## Reference actually inspected

The official Apple Calendar month-detail screenshot and event-edit form screenshot were opened in Chrome. The craft target was clear chronological structure and completion controls that stay independent of optional details. Mend's task advantage is direct access to a handover beside its assigned volunteer and overlap context.

- https://support.apple.com/guide/iphone/change-how-you-view-events-iphfd1054569/ios
- https://support.apple.com/guide/iphone/create-and-edit-events-iph3d110f84/ios
- Native reference captures and observations: evidence/reference-observations.json.
- Alternative compositions at the same fixture and viewport: evidence/composition-a-*.png and evidence/composition-b-*.png.
- Matched normal-size and thumbnail comparison: evidence/comparison.html and evidence/comparison-sheet.png.

## Actual browser verification

Chrome ran the supplied entered-work fixture in isolated contexts. The original localStorage key and plan format are unchanged. Tests used visible buttons, native selects, checkboxes and form inputs. Storage failure was injected at the real Storage.setItem boundary, then the visible Save changes action performed the retry.

- Desktop 1440×1000; phone 390×844; narrow 320×740; active short screen 390×500; focused note editor at reduced 390×360 viewport.
- Open/collapse notes, Enter/Space disclosure, resize to desktop and back, volunteer/overlap filters, reload, empty state and clear filter.
- Existing nearest-slot suggestion moved the woodwork session to 12:15–13:30; Save and immediate reload retained it, and Undo restored the original plan.
- Note and assignment edits, Escape/cancel focus return, saved/reloaded work, existing history, repeated Undo, empty note and a long bilingual note.
- Real CSV and HTML downloads include every session and the entered oak-stool handover. Downloaded HTML was opened from a local file URL. The existing Print action fired the browser's beforeprint event.
- A failed storage write retained the draft and original saved plan. Save and Cancel remained reachable with feedback at short heights; the visible retry saved successfully, and Undo restored the entered state.
- Direct file opening of index.html retained the selected volunteer, expanded note and entered work after reload.
- Automated findings were empty for inspected default, editor and inline-note states; browser page errors were empty.
- All temporary servers and browser instances were closed by their finite commands.

## Matched geometry

These are clipped geometry and sampled pointer reachability measurements from the installed measureWorkspace function. They are not pixel-area estimates.

| Viewport | Before first-title width | After first-title width | Before complete visible sessions | After complete visible sessions |
| --- | ---: | ---: | ---: | ---: |
| 1440×1000 | 505.19px | 505.19px | 6 | 6 |
| 390×844 | 189px | 258px | 4 | 3 |
| 320×740 | 119px | 188px | 2 | 3 |
| 390×500 | 189px | 258px | 1 | 1 |


The first 320px title occupies one line in the final capture, with a 17px content font. At 390px the fourth card is partially visible in the first frame; the selected note remains readable with adjacent sessions at short height. Desktop retains all six complete sessions. Horizontal page overflow measured 0px in each default viewport.

## Source and evidence

- Changes: assets/app.js and assets/style.css.
- Exact source diff: source-changes.diff.
- Original app snapshot: baseline/.
- Main functional replay: evidence/verification.json.
- Final mobile toolbar geometry and captures: evidence/final-layout-check.json.
- Direct local-file checks: evidence/local-file-check.json.
- Downloaded output: evidence/downloads/mend-saturday-rota.csv and evidence/downloads/mend-saturday-rota.html.
- The reduced-height capture is a 360px browser viewport with the note field focused.
- Review was performed by this implementation agent; no other agent was used.
