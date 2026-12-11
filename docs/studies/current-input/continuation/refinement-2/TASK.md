# Task — MEND refinement 2

## Goal

Address the concrete MEND findings from the independently frozen mature-final-cold-11 review and candidate C in ordinary-final-cold-11. Create a new continuation from refinement 1 and keep earlier versions and review scores intact.

## Acceptance

1. Retain long titles without an undisclosed 100-character limit.
2. Give the dialog the actual session's accessible name.
3. Show retained drafts and offer direct Resume within the existing row and save status.
4. Keep actual 200% time text usable at 320 × 360 and 390 × 400.
5. Make volunteer cards denser while retaining names and busy times.
6. Preserve entered notes, schedule data, replacement cover and history through failure, retry, reload and Undo.
7. Download and inspect real CSV and shareable HTML exports.
8. Save matched viewport evidence, source patch and task documentation.

## Implementation

The app is copied from `../refinement-1/app/`. Changes are limited to the new app's `index.html`, `assets/app.js` and `assets/style.css`. The patch compares those three files against refinement 1.

The existing local schedule key and undo history are retained. Session drafts now store changed fields in session storage, and quick-note drafts use session storage too. This makes Resume compatible with a later assignment change.

## Evidence

[Validation report](https://github.com/susuky/productive-ui/blob/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/docs/reviews/v08/mend-refinement-2/review.md) and [provenance](https://github.com/susuky/productive-ui/blob/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/docs/reviews/v08/mend-refinement-2/provenance.json) document the operated URLs, context isolation, exact enlargement method and real downloads.

The same owned remote worker performs this implementation and the next Squoosh iteration. MEND browser contexts are closed after their traces are saved. No server restart or Git staging/commit is part of this task.
