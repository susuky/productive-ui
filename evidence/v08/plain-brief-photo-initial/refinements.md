# First-render refinements

The first render made the image grid and deadline list legible. The selected job had a static note paragraph above its working tab; long authored notes would consume the phone frame. Moved the note to an inline disclosure in the existing metadata group. Raised 11 px secondary text to 12 px and allowed the header and image grid to reflow at enlarged text. Original first-render source is retained in attempts/first-render/.

## First journey finding
The exact-label keyboard path could not locate the nested progress selector because its option text was included in the computed label. Added explicit accessible names to the three state/photo selectors, matching their visible labels. The failed run and screenshot remain in run-01/.

## First audit and second journey
The search placeholder measured 4.38:1 against its tinted surface. It now uses the main secondary-text color. Run 02 completed authored project creation, photo upload, draft restoration, reload and original download. Its next assertion matched both the active feedback list and the hidden, closed viewer; scoped the journey locator to the active detail pane. No product behavior changed for that test correction.

## Fast-input focus finding
Run 03 revealed a real timing bug: delayed requestAnimationFrame focus returned to the first field while the next field was being filled, appending the client name to the project title. Initial focus now completes synchronously with opening the dialog. The screenshot preserves the displaced input and native required-field message.

## Async assertion correction
Run 04 passed the repaired fast-input path. Its reopen-feedback assertion ran before the IndexedDB transaction acknowledgement. The journey now waits for the visible resolved state to clear, and similarly waits for delivered and Undo acknowledgements. This change aligns observation with the product save boundary; no product logic was altered.

Run 05 exposed the same premature observation in the second toggle followed by reload. The replay now observes the saved resolved state before reloading; pending and acknowledged work are recorded separately.

## Active-state visual inspection
The authored-photo viewer preserved the full portrait beside its feedback. The phone showed the authored title, due date, stage, tabs and first feedback without overlap. Inspection also caught ISO timestamps leaking into the short date label; date formatting now takes only the calendar date. At 200% text, controls below the viewport are recorded as not visible before scrolling, then operated after scrolling; the meter exception is preserved rather than mistaken for an application error.

## Populated edit fields
The adjacent replay found that prefilled textarea content was being included in exact-label lookup. Added explicit accessible names matching the visible labels for project notes, feedback and delivery notes. The original edit failure remains in adjacent-01/. Enlarged-text audit also identified the 18 px checkbox target; checkbox targets are now 24 px inside their existing labeled rows.

Adjacent run 02 verified editing, delivery links, photo removal with a retained delivery snapshot, Undo, keyboard tabs and archive recovery. Its note-length assertion used an arbitrary 500-character floor; replaced that assertion with the actual authored text from the downloaded backup. No application change was made for the assertion correction.

## Short-phone failed-save repair
The actual 390 × 480 touch-emulation failure screenshot showed the error text while Retry and Cancel were below the dialog clipping edge. The form now keeps its header and footer visible while its fields scroll inside the available height. The replay explicitly checks Retry and Cancel geometry and pointer reachability before tapping Retry. The delivered-link hit area also increased from 20 px to 40 px after the rendered audit flagged its height.
