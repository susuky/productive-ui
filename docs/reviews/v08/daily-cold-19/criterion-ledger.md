# Daily cold 19 — frozen criterion ledger

Freeze time: **2026-12-05T09:57:06.568720+00:00**. Rubrics were declared before the first browser view.

## Atlas — 83 / 100

| Criterion | Maximum | Awarded | Deduction and concrete evidence |
|---|---:|---:|---|
| First-glance visual hierarchy and craft | 18 | 18 | No deduction. Active workout dominates appropriately; restrained dark olive and pale green hierarchy. atlas-first-1440.jpg |
| Information density and next action | 18 | 14 | −4. Authored title and full note push the first pending Record button to y=1238.05 at 390×640 and y=1513.69 at 320×568. atlas-next-action-390/320.jpg and corresponding JSON |
| Session editing correctness | 24 | 18 | −6. New rowing row 5 remains visibly pending after 2.5 kg / 3 reps / RPE 5 entry. Save without Record changes rowing 3/5→4/5 and overall 7/13→8/13. atlas-probe-new-filled-unrecorded, atlas-probe-save-without-record, atlas-probe-reopen |
| Persistence, recovery, and offline use | 16 | 13 | −3 for recovery. Ctrl+Z does not undo an intentional mistaken Record; the inspected result menu has completed/failed/partial and no planned state. Delete/add/re-enter/reorder/Save also fails to restore pending state. Offline Record and server synchronization pass and receive full credit within this criterion. |
| Responsive layout and 2× text | 14 | 10 | −4. Valid fresh history test at 320×568, all 388 samples doubled, produces scrollWidth 481. Primary New training record control extends to x=480.88 and exercise library to x=395.95. atlas-history-text2-css-320 |
| Keyboard and focus | 10 | 10 | No deduction. Weight→reps→RPE keyboard sequence works; the focused field has a visible 2 px outline; 320 px doubled-text edits save. Repeated labels were resolved within their exercise region. |
| **Total** | **100** | **83** | **17 points deducted across four distinct consequences.** |

Adoption: **No**, because Save changes the performed/pending meaning of a newly added row without Record. World-class outcome: **No**.

Existing prescribed rows are distinguished correctly: five initial recorded sets, six after an actual offline Record, and a later edited existing planned row staying planned. The deduction concerns the independently observed new-row path.

Final fictional session at freeze: **8 recorded / 5 pending (13 total)**. The failed reconstruction and final independent probe are preserved. All long title/note content remains, and the recorded offline row still has 47.5 kg / 9 reps / RPE 8.

## Kanso — 98 / 100

| Criterion | Maximum | Awarded | Deduction and concrete evidence |
|---|---:|---:|---|
| First-glance visual hierarchy and craft | 18 | 18 | No deduction. Editorial entry screen, coherent green accent, readable note and canvas surfaces. kanso-first-1440.jpg |
| Information density and next action | 16 | 14 | −2. Mobile multi-tab editing shows a count (“3”) in place of the current note identity once scrolled into content. kanso-mobile-two-tabs-identity.jpg / .json |
| Native editing and authored work | 26 | 26 | No deduction. Original long bilingual title/prose, native text and rectangle, Undo/Redo, autosave, camera changes, reload, and 320 px drawing/Undo succeed. |
| Persistence, recovery, export and import | 18 | 18 | No deduction. Actual exported .excalidraw file has four elements and authored text; import into a newly created board in a new context survives reopen. Offline note edit survives offline reload and reconnect. Actual note JSON export contains authored text. |
| Responsive layout and 2× text | 14 | 14 | No deduction. Required viewports tested. Authoritative CSS-only text enlargement doubles all samples, root included, without page width overflow: note 271, board 283, mobile drawing 416. |
| Keyboard and focus | 8 | 8 | No deduction. Rich text keyboard entry, native editing, Ctrl+K search, empty query state and Enter navigation are functional. |
| **Total** | **100** | **98** | **Two-point deduction for mobile document identity.** |

Adoption: **Yes**. World-class product outcome for the evaluated daily note and board workflows: **Yes**.

## Attribution rules

- Wrong canvas coordinates initially landed in the property panel; they did not create a rectangle or text. Undo was consequently disabled. Corrected coordinates created native objects and enabled Undo. This is retained as an operator failure, with no product deduction.
- Exact label lookup for Atlas's populated note field timed out; role=textbox with the observed accessible name worked. It receives no product deduction.
- Unscoped duplicate labels and export text were corrected using exercise and menu scopes. No product deduction.
- A Delete confirmation intercepted a subsequent Add click. The explicit confirmation was then completed. This is an operator sequencing failure.
- Direct style/attribute enlargement in the rich editor caused node replacement and incomplete sampled doubling. Those results are excluded from scoring. CSS-only structural-selector runs sampled all visible elements first and then doubled absolute pixel values, with no editable-node attribute change.
- atlas-text2-css-320-save-plan-six captures a route transition under the preceding screen's structural test styles. It is excluded. The reloaded history screen was tested independently, producing the same 481 px overflow under its own fully valid sample set.
- Screenshot names describe attempted actions; they are not pass assertions. In particular atlas-final-restored-session records a failed attempted restoration (7/12), not a successful restore.
