# First usability verdict — cold review 9

Frozen at 2026-12-04T21:21:41.088Z.

## Separation of evidence

This document was written after direct browser operation and screenshot inspection, before reading the shipping Productive UI skill, its references, any rubric, historical reviews, rankings, scores, implementation notes, or upstream comparison skills. The task progress response was stored without displaying its summary or history. Source inspection before this document was limited to locating runnable paths. A parent message supplied the fifth MEND URL and identified it as a historical ordinary-generation output; its run provenance has not yet been read.

Browsers used fresh, isolated headless Chromium contexts through the repository Playwright installation. Existing server: http://127.0.0.1:5840/ (docs root). No server or product files were modified. Atlas and Squoosh were excluded because another worker was changing them.

## First visual reaction

The homepage looks like a designed product, not a generic component catalogue. Its cream/forest-green/orange palette, oversized mixed serif/sans headline, book artwork and compact project strip establish a coherent identity. The phone version keeps the project image and installation action useful in the first screen.

Afterimage is the strongest visual specimen: the large orange masthead, outlined wordmark and asymmetric film programme feel editorial and authored. Its selected-day screen becomes a compact practical itinerary rather than preserving decorative bulk.

MEND reads immediately as a working rota. Time, repair name, volunteer assignment and overlap warning are grouped where decisions happen. The current seventh version's readable notes and direct note-row edit affordance are materially better than the historical fifth version's smaller note text and separate 32 × 32 px pencil control.

Release queue is deliberately conventional but clear. It keeps the list and selected record side by side on desktop; on phone it switches to one task at a time. The sparse detail pane has useful restraint, although it is not the sample that establishes exceptional art direction.

## Provisional adoption decision, from operation alone

I would make Productive UI a serious candidate for my default web design engineer. The samples cover branded editorial work and operational interfaces without forcing them into one visual template, and the interactions I used were unusually complete.

I would not uninstall every specialist skill on this evidence. Native Apple interfaces, technical diagrams, and current browser-platform guidance are concrete needs outside the workflows operated here. Upstream capabilities will be checked after this document is frozen.

For an ordinary-prompt acceptance decision, the fifth MEND output is a strong, usable prototype with good product reasoning. I would not yet describe ordinary-prompt world-class UIUX as an established repeatable result. The single historical ordinary-generation specimen still has a smaller note-edit target and less legible secondary information than the later refined specimen. The outstanding question is whether the current shipping instructions independently close that gap across new briefs. The polished homepage and later refinements will not be counted as fresh ordinary generation.

The operated artifacts do improve meaningful product experience while preserving entered work. That conclusion is about the observed artifacts; attribution to autonomous generation and to a specific shipping revision requires the run provenance that is still unread.

## Exact observed operations

### Homepage

- Opened at 1440 × 1000 and 390 × 844; phone document width equals viewport width (390 px).
- Used Afterimage preview, then focused Stillwork and pressed Enter. The preview text and destination changed correctly.
- Copied installation command and read the browser clipboard. It contained `npx skills add "susuky/productive-ui#skill" --skill productive-ui`; the button changed to “Copied”.
- Traversed ten controls with Tab. Skip link, navigation, preview buttons, project link and copy action all had visible 3 px focus outlines.

### Current MEND — /studies/repair-cafe/seventh/

- Opened a handover note using Enter, entered a new brake-cable note, saved via Enter, reloaded and observed the exact note.
- Opened session editing and pressed Escape. Dialog closed and focus returned to the “Edit Bikes back on the road” trigger.
- Opened Priya's overlap resolver. It names both sessions and offers a direct assignment choice while retaining session times.
- At 390 × 844 the overlap dialog measured x=18, width=354, height≈472; it fit the viewport and the page had no horizontal overflow.
- Inspected the phone rota and full desktop rota; the current note row is an entire 44 px-high button.
- Tab traversal reached all used control families with visible 3 px outlines.

### Historical ordinary-run MEND — /studies/repair-cafe/fifth/

- Opened Bikes with Enter; expanded details; entered “Cold9 ordinary run note — keep the brakes sample.”
- Changed end time from 12:30 to invalid 10:30, then attempted Save. The dialog displayed “Choose an end time after the start time.” and retained the exact note.
- Corrected end time to 12:45, saved, reloaded, reopened, and observed both the corrected time and exact note.
- On phone, used Priya's overlap resolver via Enter. Overlap count changed 2 → 1. The success dialog offered Undo and Done. Closed Done, then used global Undo; count returned to 2.
- Opened a phone notes disclosure. Tested the session editor at 390 × 667; the whole dialog, including Save and Cancel, fit (x=18, y≈60, width=354, height≈547).
- Tab traversal showed visible outlines. The desktop note pencil's measured target was 32 × 32 px; seventh's equivalent note row is 44 px high.

### Afterimage — /studies/festival/

- Opened first-film details with Enter; Escape closed it and returned focus to the same film button.
- Added The Shape of Everyday and Letters in Motion; My day displayed the exact 11:40–12:10, 30-minute overlap.
- Reloaded and observed both selected films.
- On phone, kept Letters in Motion; the itinerary became one 55-minute screening with no overlaps. Undo restored both selections and the overlap.
- Filtered programme to Studio; the two Studio films remained visible.
- Phone document width equals viewport width (390 px); itinerary actions and programme cards were visibly usable.
- Tab traversal showed visible outlines for the controls used.

### Release queue — /arena/candidates/queue-v08-productive-ui-converged-2/

- Changed REL-107 owner from Alex to Mina without saving; switched records and returned. Mina remained selected, and the list marked an unsaved owner change.
- Reloaded before saving; Mina remained selected.
- Saved with Enter; archived the release; used Undo. The release returned to Blocked with Mina retained.
- On phone, “/” focused search. Searched “billing”, opened the result, changed owner, returned to the queue, reopened it and observed both the retained search and retained draft.
- Saved on phone and exported CSV. Download contained all eight releases and REL-107 owner Mina.
- The phone layout had no horizontal overflow. Visible focus outlines appeared throughout Tab traversal.

## Failures and immediate correction opportunities

No product-breaking failure was observed in the completed workflows above.

Two test scripts made incorrect assumptions and were corrected:
1. The fifth overlap dialog intentionally remains open in a success state after Save. The valid next operation is its Done button or its in-dialog Undo; the initial script tried to click global Undo through the modal.
2. A desktop-to-phone resize after queue undo can show the queue list rather than its detail page. The corrected phone test started at phone width and opened the visible result before using Back.

The historical fifth MEND note-edit target is the concrete refinement opportunity: clicking its 32 px pencil is unnecessarily precise. The current seventh artifact already demonstrates the correction: make the visible note text and edit affordance one 44 px-high button. Its larger note/overlap copy also improves scanning. This is not filed as an unfixed failure in the current seventh build.

## Evidence files already captured

- home-desktop.png; home-phone.png; home-phone-stillwork.png; home-copy.json
- mend-desktop.png; mend-phone.png; mend-overlap-desktop.png; mend-overlap-phone.png; mend-initial-operations.json
- mend-fifth-desktop.png; mend-fifth-phone.png; mend-fifth-phone-notes.png; mend-fifth-success-phone.png; mend-fifth-editor-short-phone.png; mend-fifth-operations.json; mend-fifth-operations-2.json
- afterimage-desktop.png; afterimage-my-day-desktop.png; afterimage-my-day-phone.png; afterimage-phone.png; afterimage-operations.json; home-festival-operations-2.json
- queue-desktop.png; queue-dirty-switch.png; queue-phone.png; queue-phone-filter.png; queue-phone-detail.png; queue-operations-1.json; queue-operations-2.json; queue-phone-operations.json; queue-export.csv
- keyboard-operations.json and per-sample *-keyboard.png
