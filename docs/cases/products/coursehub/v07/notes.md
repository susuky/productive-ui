# Course Hub · v07

## What changed

The saved source title leads the daily workspace, wraps in full and pairs with its actual saved page position and resume route. Visited catalogue entries show the recent page and saved position; their main link resumes that page while the directory remains in the same entry. Completed pages are labelled **這篇已讀**.

On phones, 教材, sorting and search share one row. Search expands into that row; Escape clears the query, closes the field and returns focus. The full-text search action stays inside the query field. Categories have a directional scroll button when they overflow, and keyboard focus scrolls the focused category fully into view.

The 320px first course is now fully visible: the compact heading recovers approximately 64px compared with the first v07 review. The blue identity, categories, sorting, notes and Course Agent entry remain recognizable.

## Source and comparison

Baseline: the current on-disk application at C:\Users\hpisj\course-hub, copied into an isolated before directory on 2026-12-04. Its existing dirty work was included. The original working-tree status remained unchanged. The Windows application supplied the implementation baseline.

Changed files:

- web/course-learning.js
- web/hub-ui.css
- web/course-library.js

The screenshots use the original public goal, source title and catalogue fixture. The extra recent-page records are demonstration data saved through the real store: 38% and 62% page positions, plus one completed page. Catalogue titles map to stable course IDs. Each viewport starts with the default server order, so a reorder test cannot change a later screenshot.

Matched viewports: 1440×1000, 390×844 and 320×568. Before images remain the original comparison; current images were recaptured after the independent review.

## Checks

Seven focused browser journeys passed, with zero browser errors:

- All three widths: complete title, saved position, category selection, real System Design chapter resume, return, and server-backed progress refresh.
- Desktop: reorder, reload persistence, Escape cancellation and focus return.
- Phone: full-text search in the existing field, real DSA result and opening its reader.
- Both phone widths: full first-course visibility, last-category keyboard activation, available scroll affordance, search expansion and Escape focus return.

The exact incremental patch passes git apply --check against the isolated baseline. Original mixed line endings are preserved.

## Reproduce

Use the recorded source in matching before/ and current/ folders under an isolated root; apply change.patch in current/coursehub. The browser script requires the application Python dependencies, Playwright and Chrome.

Run from Productive UI:

    python scripts/verify-learning-refinements-hub.py <isolated-root> current --verify

Use --chrome to select Chrome. Public fixture screenshots are written under the isolated root's evidence/coursehub folder.
