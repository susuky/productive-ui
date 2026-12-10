# Cue Desk423 — targeted author refinement

Task:6a93092a4fdb493ab3b00a8908fdef22. Status: file-only preparation; awaiting explicit managed-slot allocation.

## Goal and existing observations

Improve the complete ten-show roster: its228px desktop rail makes ordinary long show names wrap, allocates the generous working area unevenly, and can leave the imported selected show below the visible roster. PRODUCT4118.73/10 and Skill4168.70/10 remain immutable prior judgements.

Source: docs/reviews/v08/actual-refinement-411/candidate, read completely. Native input: evidence/v08/cue-cold-418/downloads/28-touch-continued-complete-native-final.json, all2228lines retrieved and parsed. It contains10shows,32tasks,133history records and3drafts, plus view, Undo and Redo. All original records, complete text, IDs, order fields and draft metadata remain the input.

Apply Productive UI416's targeted refinement workflow: observed user cost, a concrete composition/navigation change, matched complete-content comparison, ordinary use and relevant adjacent-state replay. No other reviews or novice419 were read.

## Prepared change

Use a wider desktop roster with a narrow date/time column and a full show title/metadata column. The date block carries temporal scanning; the title gets uninterrupted horizontal space. The row keeps every full title, lead, pending count and draft count. No line clamps, shortened records, placeholder data or new secondary toolbar row.

The roster becomes an independently scrollable sticky pane on desktop. The mast's actual height determines available height. A selected item is revealed on entry/import/selection and a viewport change. Ordinary task re-renders retain the user's roster scroll. Back to the phone roster reveals and focuses the show just left. Search resets to matching results; clearing search and changing archive scope can reveal the selected show when it belongs to the list.

Cue state/editing, native input nodes, draft persistence, save/history semantics, export/import and task operations retain their existing source. Candidate assets use release423. The unchanged25KB font will be included once when the allocated controller starts.

## Decision to inspect on real content

Compare the existing228px roster with the prepared wider date-column route. Also inspect one wider stacked-row alternative using the same complete records; choose based on title reading, selected context, number of usable entries and main cue space. Keep these development comparisons outside product UI.

The date-column route trades a modest part of the very broad desktop work surface for legible show identity. It may need a narrower rail at901–1100px. The existing single-pane breakpoint remains900px. Phone back-navigation and a short active editor need replay because they touch selection/reveal behavior.

## Planned evidence after allocation

1. Import the exact complete418 native input into411 and423 through visible controls; capture the matched1440×900 baseline and candidate, plus the complete roster extent needed to show wrapping and selection.
2. Record actual local date, viewport, title-line counts, selected visibility, roster/work widths and scroll position.
3. Select a lower show; use a full-content search and clear it; switch archive scope; return to the phone list. Check meaningful scroll/focus behavior through visible controls.
4. Correct a real cue, retain a pending draft, replay native Undo/Redo and app Undo/Redo, save/reload, and exercise the relevant cue completion/order/cancel path. Use a390×400 active editor for the consequential phone state.
5. Download complete native work, compare retained fields/records directly and import into a fresh recipient. Add useful continuation work and retain the complete output.
6. Syntax-check changed JavaScript. Run the required project check from the same controller as appropriate for root's publication gate. Record first failures before correcting attribution.
7. Close the own browser/servers, observe managed controller exit0 and drain. Remove own rebuildable runtime material; retain source and original evidence.

## Runtime allocation

No exec, server, browser or display has started. Planned single stdin-capable controller: docs/reviews/v08/actual-refinement-423/controller.mjs. Ports28600–28619; before28600/after28601. Headless operation is planned; X423 remains reserved if a headed state becomes necessary. No secondary managed exec while the controller is live.

Scopes: docs/reviews/v08/actual-refinement-423; evidence/v08/actual-refinement-423; .artifacts/actual-refinement-423. Root publishes. Formal repositories and other people's artifacts stay read-only. Root disk must stay below80%; no package/media/runtime-tree duplication.

## Preparation observation

The source-only transform successfully parsed app.js and sw.js. Its final console-summary expression referenced an undefined orchestration variable (native). The prepared strings were already stored; no target runtime or product data had been touched. The summary was corrected by reading the existing stored input. This is an automation reporting error, retained in FIRST-FAILURES.json.

Candidate source is prepared and unrendered. Visual and functional decisions remain pending the allocated session.
