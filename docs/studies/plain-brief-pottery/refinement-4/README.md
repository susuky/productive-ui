# Tujian — refinement 4

Ready: http://127.0.0.1:5840/studies/plain-brief-pottery/refinement-4/app/

Attendee rows now show a three-line note preview. Name, phone and note begin at the top of their cells. The complete note remains in the existing registration editor and all exports. No additional permanent action row was added.

## Observed before and after

Both versions imported the actual ordinary-cold-19 course backup. Its long bilingual attendee note made the original desktop row 509.5 px high and placed the waiting-list heading at y = 965.06. The same row is now 101.5 px high, with the waiting-list heading at y = 557.06. The name and phone sit beside the beginning of the preview. The row's full source text is retained.

At 2× typography, the desktop row changes from 1708 px to 178 px. On 390 px phones it changes from 2150 px to 365 px; at 320 px it changes from 2861 px to 413 px. The text remains enlarged, with the preview taking three lines and the full note accessible from the existing menu.

Matched viewports are 1440 × 900, 390 × 640, 320 × 568 and 390 × 480. The original cold19 method snapshots body and every descendant, then assigns exactly twice each computed font size and resolved line height in px. Before: 256/256 exact fonts. After: 258/258 exact fonts; the two added spans wrap the previews. One native SELECT reports computed normal after inline doubled line height. No page-width overflow occurred. The actual short-phone note editor was also operated at 292/292 exact font enlargement, including keyboard movement to the final paragraph.

## Operated continuity and files

The existing menu opens the complete authored note. Edit/save/Undo restored it exactly; cancellation/Undo and waitlist promotion/Undo retained notes, phone numbers and queue state. Keyboard Tab moves from name to phone, and touch opens the original menu and editor.

The actual JSON download contains all seven classes and their people with exact field equality. A new context imported that downloaded file and restored all classes and attendees. The actual CSV roster was downloaded and parsed; both the substantial attendee note and the waiting attendee's note match the original text exactly, including paragraph breaks.

The documented detail-pane audit reported zero findings. The final portable meter uses explicit selectors, the same imported class, 1440 × 900 and zero page scroll: fully visible rows improve from 0/2 to 2/2. Geometry and 5 × 5 pointer sampling are recorded separately. Changed JavaScript syntax and the repository check passed.

Source changes: app/app.js (preview wrapper) and app/styles.css (top alignment and three-line preview). source.patch, verification.json and provenance.json are frozen alongside this report. Raw evidence: evidence/v08/plain-brief-pottery-refinement-4/. All attempts and actual JSON/CSV files are retained. P3 and its original verdict remain unchanged; no new score, commit or push was made.
