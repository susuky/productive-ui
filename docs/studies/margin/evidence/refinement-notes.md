# Margin: reading-list continuity

Start: 2026-12-04T03:07:32.040508+00:00

## Working brief

A returning reader → reopen their saved shortlist → review each book and decide what to read → desktop and phone → preserve the six books, illustrated covers, paper/forest/red palette, serif editorial rhythm, discovery, search, details, saving, removal, undo and offline use.

## Baseline observed through visible controls

Browsers: installed Playwright with /usr/bin/google-chrome; headless Chromium; 1440 × 1000 desktop and 390 × 844 touch phone; device scale 1, reduced motion. Each context starts empty.

Preparation: save The Shape of a Quiet Day, The Last Lightkeeper, and Notes from the Night Train; open Reading list; search “the”; open the first book, read it, then close.

Measured returning journey: reload → Reading list → type “the” → open Quiet Day → close → open Lightkeeper → close → open Night Train. **8 deliberate actions** (reload included; one typing sequence counts once). All saved books survive; active list view and query are lost. Three book descriptions are read, with Night Train left open. Same outcome on desktop and phone; no browser page errors.

Evidence: before-journey.json and before-{desktop,phone}-{home,list,detail}.png. Browser/source script: baseline.cjs.

## Hypothesis

For repeated reading-list review, retain the current list/search/category and let the reader move directly between the filtered saved books, so re-entering context and repeatedly closing/reopening details disappear while Margin’s existing composition remains.

Reject the change if it alters saved IDs, makes discovery harder, loses a filter when closing details, breaks Back/Forward, or clips the phone journey.

## Alternatives

A. Put Previous / position / Next in the existing detail-hint area after the reading and save action.
B. Put the same controls above the category, before the title.

Both use the same Quiet Day detail, saved set, and 390 × 844 viewport; rendered in alternative-a-footer-phone.png and alternative-b-header-phone.png.

Other direction considered: convert saved cards into dense synopsis rows. That changes the cover-led character and adds reading material throughout the list; the direct review mechanism addresses the observed interruption locally.

## Decision

Selected A after viewing both rendered alternatives. It keeps the title and bookseller voice uninterrupted; Next appears where the reader finishes the current book. The navigation replaces the existing detail hint while reviewing multiple saved books. The original cover grid, type, palette and shelf composition remain.

The current view, independent shelf/list query and category are retained locally. Active context is also encoded in the URL so reload, Back/Forward and a copied detail URL keep the intended selection. Home explicitly opens the shelves. Previous/Next stays within the filtered saved list; switching details replaces the current detail history entry so one Back returns to the list.

A removed book remains readable; its detail action becomes Save, the position says Removed, and the remaining review neighbors remain available. Undo uses the existing saved-list write boundary.

Prototype run note: the first alternative screenshot script attempted to dismiss the underlying page toast after opening the native modal; the dialog correctly blocked that background click. Moved toast dismissal before opening the modal, then both prototype screenshots completed.

## Verified result

| Matched journey | Before | After | Context after reload |
| --- | ---: | ---: | --- |
| Desktop, 1440 × 1000 | 8 actions | 4 actions | Reading list, “the” query, same three books |
| Phone, 390 × 844 | 8 actions | 4 actions | Reading list, “the” query, same three books |

After: reload → open Quiet Day → Next to Lightkeeper → Next to Night Train. The final title, saved set, selection scope, viewport, zoom and content match the baseline. The deliberate action count falls by four (50%). No elapsed-speed claim is made.

The active category survives reload. Shelf and list searches are remembered independently; a new page opened at the bare site address resumes the last view/query. A copied or reloaded detail URL keeps the view, search/category and selected book. One browser Back closes the review; Forward reopens its last reviewed book. Close/Escape returns focus to the currently reviewed card.

## Actual checks

Final command: node .artifacts/forward-v05/bookshop-refined/work/verify.cjs — exit 0.
- desktop all six books and discover hero: pass
- desktop retained list, query and saved IDs after reload: pass
- desktop four-action repeated review and end boundary: pass
- desktop keyboard Previous and Escape restore the selected card: pass
- desktop browser Back/Forward and reload retain selected detail context: pass
- desktop fresh page revisit restores context without an explicit route: pass
- desktop category persists and filtered-empty recovery clears selection: pass
- desktop independent shelves/list searches and home destination: pass
- desktop remove in review, Undo, and save state agree: pass
- desktop actual failed storage write, retained UI and successful retry: pass
- desktop empty list, single-book review and undo: pass
- phone all six books and discover hero: pass
- phone retained list, query and saved IDs after reload: pass
- phone four-action repeated review and end boundary: pass
- phone keyboard Previous and Escape restore the selected card: pass
- phone browser Back/Forward and reload retain selected detail context: pass
- phone fresh page revisit restores context without an explicit route: pass
- phone category persists and filtered-empty recovery clears selection: pass
- phone independent shelves/list searches and home destination: pass
- phone remove in review, Undo, and save state agree: pass
- phone actual failed storage write, retained UI and successful retry: pass
- phone empty list, single-book review and undo: pass
- phone short viewport review remains operable without horizontal overflow: pass
- no browser page errors: pass

Additional checks:

- node --check .artifacts/forward-v05/bookshop-refined/app.js — exit 0 after the last source edit.
- Direct file:// opening in installed Chrome: six books render, saving works, Reading list works, author search produces the expected book, no page errors. Evidence: offline-probe.json.
- auditInterface ran on home, populated list and active details at both viewport sizes: zero findings.
- Audit manual paint cases: 0.

- measureWorkspace ran with explicit selectors #book-grid / .book-card / .book-title and #book-dialog / #detail-description. Raw clipped geometry and sampled reachability are in after-verification.json; no pixel-coverage or workspace-size improvement is claimed.
- The storage failure test replaces the actual Storage.setItem boundary with a throwing write, clicks the visible remove control, confirms the list and saved indicator remain unchanged, restores storage, then activates the visible Try again and Undo actions.
- The 320 × 568 phone check scrolls the native detail dialog to its visible controls, advances through the saved books and closes it. Horizontal overflow is zero.

## Rendered finish

Task success: pass. Visual quality: pass.

Reviewed the actual before/after desktop detail and final phone list/detail screenshots at normal size. The existing illustrated covers, cream paper, green ink, red accent, serif title hierarchy and two-column phone book grid survive. The previous hint line becomes the review controls only when that selection offers multiple books. The new navigation follows the description and saved state without inserting another permanent list toolbar.

At 390 × 844 the complete Quiet Day detail, save control and Previous/Next fit. At 320 × 568 the native dialog scrolls; the reading controls remain reachable and no content is horizontally clipped.

Evidence: before-journey.json; after-verification.json; before/after-{desktop,phone}-{home,list,detail}.png; after-phone-short-detail.png; after-{desktop,phone}-{removed,save-error}.png. Alternative screenshots remain under work/.

## Repairs made during verification

Removing then undoing a book re-created its list card. The old return-focus node was disconnected; rendering now rebinds the current detail to the restored card. The focused regression check waits for the native asynchronous close event and verifies focus returns to Lightkeeper, rather than the first card.

The first test harness treated an absent body class attribute as an empty string; its assertion now checks the actual list-view state. Focus assertions were updated to wait for the native dialog close event rather than reading the intermediate native opener restoration.

## Handoff

Production files changed: app.js, index.html, styles.css. All six book records and assets are unchanged. All scripts, screenshots, alternatives, measurements and these notes are under work/. No commit or push.

Every browser script closes its own Chrome instance and transient HTTP server in finally; all recorded processes have completed. The repository-wide scripts/check.py gate is being handled by the parent alongside the other project deliverables.

End: 2026-12-04T03:21:56.795234+00:00
Elapsed: 864.755 seconds (14.41 minutes).


## Independent-review repair: keyboard focus at state transitions

The independent reviewer reproduced two failures after the original handoff:

1. With three filtered saved books, activate Next by keyboard from book 2 to book 3. Next becomes disabled and browser focus drops to BODY after two animation frames.
2. Remove a book in the dialog, reach Undo by keyboard and activate it. The toast action disappears as the message changes to “Change undone.”; focus drops to BODY.

### Cause and focused change

The activated navigation control becomes disabled during syncReview. reviewBook now remembers that control before updating the selection, then focuses the enabled opposite navigation control when an endpoint disables the original one. At the last book, focus moves to Previous; at the first book, focus moves to Next.

Undo re-renders the saved state and showToast updates/reparents the notification before hiding its now-completed action. showToast now captures when its active dialog action is about to disappear and focuses the current book’s save control after updating the message.

Only app.js changed in this repair. No markup, CSS, book data, route behavior or new UI was added.

### Actual retest

Command: node .artifacts/forward-v05/bookshop-refined/work/focus-regression.cjs — exit 0.

At both 1440 × 1000 desktop and 390 × 844 phone, with the original three-book “the” selection:

- desktop: Next endpoint keeps keyboard focus on Previous — pass.
- desktop: Previous endpoint keeps keyboard focus on Next — pass.
- desktop: Keyboard Remove keeps focus on book save action — pass.
- desktop: Keyboard Undo returns focus to saved-book action — pass.
- desktop: Escape returns to restored Lightkeeper card with query — pass.
- desktop: Same reload/open/Next/Next revisit remains four actions — pass.
- phone: Next endpoint keeps keyboard focus on Previous — pass.
- phone: Previous endpoint keeps keyboard focus on Next — pass.
- phone: Keyboard Remove keeps focus on book save action — pass.
- phone: Keyboard Undo returns focus to saved-book action — pass.
- phone: Escape returns to restored Lightkeeper card with query — pass.
- phone: Same reload/open/Next/Next revisit remains four actions — pass.

All 12 focused checks passed. Focus was inspected after two requestAnimationFrame callbacks, and each relevant target was confirmed enabled and inside the open dialog. Keyboard Undo was reached using Tab from the save action, then activated with Enter. Browser page errors: 0. Final app.js syntax check: pass.

Reviewed repair-desktop-next-endpoint.png and repair-phone-undo.png: the existing red focus indicator is visible on Previous and on the saved-book action respectively. Screenshot evidence also includes the corresponding phone endpoint and desktop Undo states.

Evidence: work/focus-regression.cjs, work/focus-regression.json, work/repair-{desktop,phone}-{next-endpoint,undo}.png.

The test closed its own browser and temporary server. The parent was notified as soon as app.js was ready for copying and independent rerun. No commit or push.

Repair start: 2026-12-04T03:26:08.867202+00:00
Repair end: 2026-12-04T03:28:18.259086+00:00
Repair elapsed: 129.392 seconds.
