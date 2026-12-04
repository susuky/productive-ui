# Margin development notes

- Task first read: 2026-12-04T02:53:18Z.
- Brief: A curious reader → pick a cover or browse a category → discover a book and save it → desktop or phone → the six supplied books and a personal list that survives a later visit.
- Direction A: An editorial shelf on warm paper. Large Georgia type, green ink, restrained vermilion, physical book proportions, original geometric cover art. Browsing starts with an inviting pair of books and continues into a consistent six-book shelf.
- Direction B: A compact dark reading index with a generous featured book and numbered, ruled catalogue. Shown with the same six books in directions.html.
- Chosen: Direction A. The cover objects are the strongest visual element, and the two-column phone shelf makes scanning possible without turning the shop into a long set of forms.
- Stack: Static HTML, CSS and JavaScript; native dialog, localStorage, local SVG cover art. No runtime network dependencies.
- Persistence updates after localStorage succeeds. A failed write preserves the previous list and offers an immediate retry.
- State: Separate shelf/list filters; details use a hash destination, browser Back/Forward, Escape, and return focus.

## Final handoff

- Start ISO: 2026-12-04T02:53:18Z
- End ISO: 2026-12-04T03:06:13Z
- Elapsed from first task read to handoff: 775 seconds (12m 55s).
- Entry file: index.html. Open directly offline, or serve this directory with a standard static server.
- Task success: passed. Visual quality: passed after inspecting actual desktop, phone, details, and short-phone renders.
- Verification: node --check app.js passed; python3 scripts/check.py passed; work/verify.mjs passed in the installed Playwright with /usr/bin/google-chrome.
- Desktop: 1440 × 1000. Phone: 390 × 844. Short phone: 320 × 568.
- auditInterface: default desktop, desktop detail, default phone and phone detail each have zero findings and zero manual flags.
- No browser errors. No external network requests. Offline file reload preserves the full catalogue, cover assets and saved reading list.
- Final desktop-home.jpg is the initial no-fragment page with scrollY = 0 and an empty saved list, matching phone-home.jpg.
- Observed repairs: explicit modal Tab cycle; minimum 24 px title-button height; narrow hero grid sizing prevented mobile layout viewport expansion; the short dialog uses normal block flow; both wordmarks point to index.html for direct-file use.
- Original six book titles, authors, categories and descriptions retained. All seven SVG assets are original.
- No git commit or push.

### Actual operations exercised

- All six original books appear
- Every category filters the six-book catalogue
- Case-insensitive title and author search
- No-results state and clear filters recovery
- Open details, focus containment, save, undo, Escape and return focus
- Reading list survives reload and a new visit in the same browser
- Details browser Back, Forward and close button
- Remove from reading list, empty-list state and undo removal
- Actual failed localStorage write leaves list unchanged; visible retry succeeds
- Phone: browse, category, details, save, close, reading list, reload, remove and return to shelves
- 320 × 568 short phone: no page overflow and detail save/close reachable
- Offline file reload keeps all books, artwork and saved state
- No browser errors or external network requests
- Both home wordmarks return to the offline entry file; final desktop preview has no fragment and scrollY=0

### Preview files

- work/desktop-home.jpg — initial desktop viewport.
- work/desktop-full.jpg — complete desktop page.
- work/desktop-detail.jpg — book details with visible keyboard focus.
- work/desktop-reading-list.jpg — saved reading list.
- work/desktop-empty-search.jpg — empty search and recovery action.
- work/phone-home.jpg — initial phone viewport.
- work/phone-full.jpg — complete phone page.
- work/phone-shelves.jpg — two-column phone catalogue.
- work/phone-detail.jpg — phone detail view.
- work/phone-reading-list.jpg — phone saved list.
- work/phone-short-detail.jpg — successful save at 320 × 568.
- work/directions.html and work/directions.jpg — two materially different composition sketches using the same six books.
- work/browser-results.json — observed checks and rendered audits.
- work/verify.mjs — reproducible main browser journey.

### Workspace observation

At 1440 × 1000 after scrolling the catalogue into view: explicit workspace #catalogue, record selector .book-card, primary text .book-title. measureWorkspace recorded zero horizontal overflow; three of six complete book cards were within the viewport and pointer-reachable. This is the catalogue-scroll state, separate from the initial hero screenshot.
