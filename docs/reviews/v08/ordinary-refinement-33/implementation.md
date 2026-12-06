# Ordinary Refinement 33 — implementation and observed results

## Delivered versions

- Coffee: `docs/studies/current-input/new-product/refinement-15/app/`, copied from refinement 14.
- Gear: `docs/studies/plain-brief-gear/refinement-12/app/`, copied from refinement 11.
- Stillwork: `docs/studies/stillwork/refinement-30/`, copied from refinement 29.

The copies preserve the earlier source versions. Canonical entries, the root marketing homepage, earlier review reports, and the installable skill were not edited by this work. This report records implementation and operated results. Independent review is a separate step.

The frozen preview serves the copied source at:

| Product | Frozen URL |
| --- | --- |
| Coffee | http://127.0.0.1:19311/coffee/ |
| Gear | http://127.0.0.1:19311/gear/ |
| Stillwork entry | http://127.0.0.1:19311/stillwork/ |
| Stillwork Documents | http://127.0.0.1:19311/stillwork/demo/?scene=editor&mode=after |

The [source manifest](../../../../evidence/v08/ordinary-refinement-33/source-manifest.json) names all 26 copied source files and the 11 files changed relative to their previous versions. The complete [source patch](../../../../evidence/v08/ordinary-refinement-33/source-changes.patch) contains those edits.

## Working brief

For a returning coffee journal or equipment ledger user, finish editing at the current record. For a local document writer, make reading and writing available in the document header and keep the working text, caret, and reading position through repeated transitions. Preserve the established warm paper, ink selection, serif reading surface, first-entry composition, existing data model, local persistence, and native formats.

### Coffee

Saving an existing cup now renders its updated detail and records the new, connected Edit control as the dialog's return target. Creation uses the new cup's title as its continuation point.

Actual keyboard Enter on Save returned to “編輯這杯” at 1440×900 normal text and 390×420 true 2× text. The same operated baseline returned to the global New cup button. Creation on a short phone focused the newly created cup title; opening that cup's editor and pressing Escape returned to its Edit control.

Evidence: [desktop keyboard flow](../../../../evidence/v08/ordinary-refinement-33/coffee-after-desktop-normal-keyboard-flow.json), [enlarged short-phone flow](../../../../evidence/v08/ordinary-refinement-33/coffee-after-short-2x-keyboard-flow.json), [creation and Escape](../../../../evidence/v08/ordinary-refinement-33/coffee-new-cup-and-escape.json).

### Gear

The existing save completion function now resolves the saved loan's visible object control after rendering. The keyboard test opened the loan, selected Edit, entered a note, then used the two actual Tab steps from the note field to Discard and Save. Enter on Save returned to that loan's object button. The baseline left focus on BODY.

For populated phone ledgers, the existing heading row carries search and creation. The large introductory question remains the workspace's accessible heading and gives its screen space to the loan. The borrower occupies the full width of its record; the return action aligns with the date. The first-entry sheet retains its original composition.

Matched 390×420 observations with the same original item and borrower:

| Text scale | Version | Item control | Borrower control | Complete loan row |
| --- | --- | --- | --- | --- |
| Normal | Before | Fully visible | Fully visible | Fully visible |
| Normal | After | Fully visible | Fully visible | Fully visible |
| 2× | Before | 1.41 px of its 105.41 px height inside the viewport | Below the viewport | 21.41 px visible |
| 2× | After | All 105.41 px visible, top 243 px | All 55 px visible, top 357.41 px | 197 px visible; date and return remain reachable by scrolling |

The two after controls also passed all 25 sampled pointer locations. These are clipped geometry and sampled reachability measurements; the screenshots were inspected separately.

Evidence: [final enlarged first screen](../../../../evidence/v08/ordinary-refinement-33/gear-final-after-short-2x.png), [matched before](../../../../evidence/v08/ordinary-refinement-33/gear-final-before-short-2x.png), [complete measured bounds](../../../../evidence/v08/ordinary-refinement-33/gear-final-after-short-2x.json), [normal first screen](../../../../evidence/v08/ordinary-refinement-33/gear-final-after-short-normal.png), [empty before](../../../../evidence/v08/ordinary-refinement-33/gear-empty-before-desktop-normal.png), [empty after](../../../../evidence/v08/ordinary-refinement-33/gear-empty-after-desktop-normal.png), [keyboard save](../../../../evidence/v08/ordinary-refinement-33/gear-after-short-2x-keyboard-flow.json).

### Stillwork

The workspace title, visible wordmark, mark, accessible brand name, and standalone package entry use Stillwork. The package root opens its workspace. The separately observed root marketing page retains the title “Productive UI — UI/UX Design Engineer Skill.”

Preview / Write is in the existing document header. On compact screens, the existing Document actions menu contains formatting and Undo. Its SVG menu icon keeps Back, Preview / Write, Save, and Document actions on one header row at 320 px with 2× text.

Mode transitions use the current textarea and preview DOM plus the existing positions Map. The textarea's selection and writing scroll are retained. Markdown blocks expose their existing source offsets for a reading anchor. The outgoing scroll container ends its native keyboard animation before the mode changes; the writing scroll is restored on the next rendered frame. This also handles the exercised PageUp → immediate Write sequence.

Three actual keyboard Preview → Write cycles passed at each of 1440×900 normal and 390×420 true 2×. Preview focused `#document-preview`; Write focused `#note-body`. Every return preserved the exact selection offsets, complete text, and writing scroll. Each draft survived reload before an actual save; the saved result survived another reload and native export.

The separate touch sequence reached the long original reading ending, returned to the original editing caret, and revisited the same reading anchor at source offset 3058. At 390×420 and 2× text, the complete final reading paragraph ended at y=375.33, above the viewport boundary. All ordinary formatting controls were visible and operated: Bold inserted text at the caret, and Undo restored the exact original document.

The 320×740 enlarged header measures 60 px high, with 678 px of document content height. Its four controls are inside the viewport and passed all sampled hit tests. A first header iteration used 108 px because the text ellipsis caused wrapping; that image and measurements are retained.

The visible singular labels are “1 note” and “1 conversation.” Creating a second item produced “2 notes” and “2 conversations.” A second unsaved note survived reload while the first original note remained intact.

Evidence: [repeated desktop transitions](../../../../evidence/v08/ordinary-refinement-33/stillwork-after-desktop-normal-attempt4-flow.json), [repeated enlarged short-phone transitions](../../../../evidence/v08/ordinary-refinement-33/stillwork-after-short-2x-attempt4-flow.json), [touch reading, writing, and formatting](../../../../evidence/v08/ordinary-refinement-33/stillwork-touch-boundaries-and-formatting.json), [actual reading ending](../../../../evidence/v08/ordinary-refinement-33/stillwork-touch-short-2x-reading-end.png), [formatting menu](../../../../evidence/v08/ordinary-refinement-33/stillwork-touch-short-2x-format-menu.png), [final narrow header](../../../../evidence/v08/ordinary-refinement-33/stillwork-final-narrow-2x-header.png), [identity and counts](../../../../evidence/v08/ordinary-refinement-33/stillwork-identity-and-counts.json).

### Existing conversation paths

The copied Stillwork source retains its inline first-conversation form, Conversation actions menu, and conversation scrolling layout. The frozen first-entry smoke run completed the inline form. Additional actual short-phone reply operations are recorded in [reply reachability](../../../../evidence/v08/ordinary-refinement-33/stillwork-short-phone-reply-reachability.json): touch selection, Reply, typed content, scrolling in the thread padding, and Save reply. The original long conversation stays intact.

The subsequent integration gate supplied an additional 768×768 embedded case using `scripts/fixtures/stillwork-workspace.json`. Reply → filling the exact supplied sentence placed Save reply at y=762.72 with height 36, leaving 5.28 px visible. The existing `fitReply` function now reveals the composer bottom when the focused textarea grows; the existing Reply action also calls that function. Save reply then measured y=723.72–759.72. The same operated route passed at 320×568 normal and 390×420 true 2×, with actual Save reply clicks and native exports. No permanent row was added. See [exact gate completion](../../../../evidence/v08/ordinary-refinement-33/stillwork-reply-gate-completion.json) and [the original gate frame](../../../../evidence/v08/ordinary-refinement-33/stillwork-tablet-gate-before.png).

## Data and enlargement evidence

Original native fixtures and every saved, reloaded, draft, and post-operation native file are under [native](../../../../evidence/v08/ordinary-refinement-33/native/).

| Product | Original native leaves compared | Original ID / reference occurrences retained | Save versus reload application values |
| --- | ---: | ---: | --- |
| Coffee | 22 | 1 | Equal |
| Gear | 16 | 3 | Equal |
| Stillwork | 37 | 12, including activity IDs and references | Equal |

All 75 original native leaves were examined with their full before/after values. The deliberate note appendices and export-envelope timestamps account for the changed original values. New Stillwork activity entries record the actual saves. All original IDs and references were retained. The separate Stillwork read/write → Bold → Undo sequence retained all 36 application leaves exactly.

The [native preservation summary](../../../../evidence/v08/ordinary-refinement-33/native-preservation-summary.json) links the complete field comparisons. The [unchanged Stillwork comparison](../../../../evidence/v08/ordinary-refinement-33/stillwork-unchanged-native-comparison.json) includes every original application value.

True text enlargement uses the skill's existing `enlargeText` helper: capture all connected HTMLElements including HTML before mutation; double their original computed font sizes and every numeric line height; retain native appearance. Every fresh snapshot was complete, with zero font, numeric line-height, or appearance mismatches. Original, requested, and actual values are retained per element. Rerender observations, including newly added and disconnected elements, are kept before each fresh snapshot.

See [text enlargement summary](../../../../evidence/v08/ordinary-refinement-33/text-enlargement-summary.json) and its complete per-element records.

## Verification and preserved attempts

- The required project check exited 0. Its full output, including existing historical broken-link warnings, is retained in [project-check.log](../../../../evidence/v08/ordinary-refinement-33/project-check.log).
- All changed JavaScript and service workers passed `node --check`; exact commands and outputs are in [syntax-checks.json](../../../../evidence/v08/ordinary-refinement-33/syntax-checks.json).
- The frozen routes were opened through the browser, and the Stillwork first conversation was created through its visible inline form: [frozen build smoke](../../../../evidence/v08/ordinary-refinement-33/frozen-build-smoke.json). The final frozen Stillwork package was then operated through the exact tablet reply route and native export: [final frozen result](../../../../evidence/v08/ordinary-refinement-33/frozen-build-final.json).
- All 23 test browser contexts were closed and the driver exited 0. The two owned preview servers remain available: [cleanup record](../../../../evidence/v08/ordinary-refinement-33/cleanup.json).
- Failed attempts remain in the evidence set, the [complete failure log](../../../../evidence/v08/ordinary-refinement-33/failed-attempts.jsonl), and the private command history. They include the baseline visibility measurement, baseline menu navigation, the compact export route, the observed unfinished native PageUp animation, the intermediate Gear borrower layout, the first narrow document header, and the reply wheel position over the textarea. Corrected operations and the prior images are retained together.

The private working directory is `.artifacts/ordinary-refinement-33`. The frozen source is `.artifacts/ordinary-refinement-33/frozen`. The exact public file list is `evidence/v08/ordinary-refinement-33/public-manifest.json`.

## Integration details

Canonical integration should use the new version directories. The standalone Stillwork mark is scoped to `refinement-30/assets/mark.svg`; preserve the root Productive UI marketing mark when updating the canonical demo. The new workspace's favicon and service-worker asset path should remain scoped to the Stillwork mark.

No files were staged or committed by this task.
