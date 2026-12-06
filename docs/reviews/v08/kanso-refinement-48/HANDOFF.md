# Kanso refinement 48 — precise handoff

## Deliverable

Use the four-file patch at `docs/reviews/v08/kanso-refinement-48/source.patch`.

- Before files: `docs/reviews/v08/kanso-refinement-48/source-before/`
- After files: `docs/reviews/v08/kanso-refinement-48/source-after/`
- Full unchanged baseline snapshot: `.artifacts/kanso-refinement-48/source-before/`
- Frozen final source: `.artifacts/kanso-refinement-48/source-final/`
- Frozen final build: `.artifacts/kanso-refinement-48/dist-final/`
- Scope proof: `evidence/v08/kanso-refinement-48/frozen-source-scope.json`
- Verification: `evidence/v08/kanso-refinement-48/verification-summary.json`

All paths are relative to `/home/nvidia/ping/productive-ui`. The baseline was copied from actual current Kanso, including its concurrent features. Only the four files below differ. Actual Kanso and frozen42 were not modified. Parent integrates these four files with clipboard49's separate `BlockEditor.tsx` and `editorClipboard.ts`.

| File | Purpose |
| --- | --- |
| `src/App.tsx` | Give the existing all-notes destination its active state while the knowledge desk is open. Keep quick capture in the creation row as its existing action with an accessible icon. Promote existing child/sibling creation into the existing note menu so structure actions are easier to find. |
| `src/components/KnowledgeDesk.tsx` | Put existing search and creation actions into the index heading, with responsive wrapping. Add a first-use styling hook; preserve all original routes, filters, actions, and content. |
| `src/workspace-modern.css` | Strengthen the light sidebar hierarchy, compact workspace tools, index/search alignment, first-use action, title hierarchy, and continuous reading measure. Retain mobile reflow and horizontal primary action at true 2× text size. |
| `src/components/CanvasEditor.tsx` | Change only newly created sticky defaults to 360 px width, 20 px text, left/top alignment, square corners, and appropriate centered creation coordinates. Existing native scenes are untouched. |

## Rendered design decision

Both directions were rendered against the same complete original 24-note native archive: `evidence/v08/kanso-refinement-42/native/candidate-before-import.zip`.

**A, selected:** a light index, clear selected library destination, two-column secondary workspace tools at normal desktop text size, search sharing the index heading, and uninterrupted white reading paper. This improved both the empty account and the populated account. The primary action stays horizontal when actual text doubles, and secondary navigation flows to one column as needed.

**B, rejected after rendering:** a deep forest sidebar, warm reading surface, and serif headings. Its sidebar attracted more attention than the document, and the existing white formatting toolbar became a conspicuous island on the warm surface. These visible costs were stronger in populated reading than in an empty-screen impression.

The initial comparison contains 44 screenshots in `evidence/v08/kanso-refinement-48/render-01/`, including before/A/B empty, index, and long-document scenes. The final frozen build has 16 new screenshots in `render-final/`: empty, populated index, long original document, and original native canvas at 1440×1000, 320×640, 390×480, and desktop true 200% text.

The final version also adds the all-notes active-state correction and square new sticky corners after the initial A render. `source-direction-a-render-01.patch` preserves the exact first rendered prototype; `source.patch` is the final deliverable.

## Verification result

- Final build exited 0 using the existing build command, including TypeScript checking and Vite. See `compare-freeze.log` and the final build log.
- All 16 final matched scenes have document width no greater than viewport width. Complete editor text and title values equal their corresponding unchanged baseline captures.
- True 2× text used the existing text-enlargement helper, measuring each HTMLElement's original font and numeric line height together, then requesting exactly twice those values. Every connected final element matched: zero font mismatches, zero numeric line-height mismatches, zero added unscaled elements. Empty state is fully complete. Populated views disconnected 46 or 54 original virtualized sidebar elements during reflow, so the helper reports `complete: false` for those scenes; the full measurements and disconnected selectors are retained. Canvas-rendered glyphs are represented by their native font properties and zoom rather than the DOM helper.
- The full original multilingual title was verified at 320, 390×480, and true desktop 2×. At 320 the existing expansion control reveals it; after expansion, field scroll width/height equal its client dimensions. No text was shortened.
- Actual first-note creation, save, full browser close/reopen, middle-paragraph keyboard edit, reload, and copy into an external textarea all retain the complete expected text. The existing menu created and saved a real child page.
- Actual newly authored long native sticky input is identical before and after. The complete text originally occupies 220×611 at 18 px centered; the new default produces 360×516 at 20 px left/top aligned. Original native canvas geometry and text remain exact. Mobile captures include the actual canvas fit-all interaction; the 390×480 after view uses 55% canvas zoom to show the whole card.
- A native export with 28 notes was imported into a fresh empty workspace. The entire browser was closed and reopened, then exported again. All 28 note objects match every field, all original 24 note objects remain exact, all links match, all original links remain present, and the original attachment bytes match directly across original/source/fresh exports.

The existing importer changes three workspace values during the fresh transfer: `/attachments/0/path`, `/exported_at`, and `/sourceOrigins/0`. The attachment keeps its logical ID, note relation, name, type, date, and all 36,369 bytes; only its physical filename changes. Complete workspace objects and all differences are saved, not normalized away.

No new performance problem was observed in this composition work, so no additional performance measurement suite was introduced. The sealed daily45 review remains unchanged; no score was assigned to this candidate.

## Exact evidence

| Result | Evidence under `evidence/v08/kanso-refinement-48/` |
| --- | --- |
| Same complete original input | `render-01/complete-input-workspace.json`, `render-final/complete-input-workspace.json` |
| Before/A/B desktop comparison | `render-01/before-empty-desktop.png`, `candidate-empty-desktop.png`, `direction-b-empty-desktop.png`; corresponding `*-long-note-desktop.png` |
| Final matched matrix | `render-final/final-{empty,index,long-note,native-canvas}-{desktop,320,390x480,desktop-text-200}.png` and adjacent full DOM JSON |
| Full actual 2× measurements | `render-final/*-desktop-text-200-measurements.json` |
| Newly authored full note and sticky input | `ordinary-author-input.json` |
| First save and whole-browser reopen | `workflows-01/first-note-save.json`, `first-note-full-browser-reopen.json` |
| Middle edit and reload | `workflows-01/middle-edit-complete.json`, `middle-edit-reload.json` |
| Complete external copy | `workflows-01/06-external-copy.json`, `06-external-copy-target.png` |
| Structure action | `workflows-01/07-structure-menu.png`, `08-new-child.png` |
| Ordinary reading at desktop/mobile/2× | `workflows-final-03/ordinary-final-*.png` and measurements |
| Full title | `workflows-complete-04/full-title-{320,390x480,desktop-text-200}.json` and `full-title-view-*.png` |
| Same native sticky complete input | `new-sticky-before-complete/complete-native-before-after.json` |
| Sticky before/after rendered | `new-sticky-before-complete/new-long-sticky-*.png`, `workflows-complete-04/new-long-sticky-*.png` |
| Final native sticky fields | `workflows-final-03/native-sticky-complete.json`, `new-long-sticky.excalidraw` |
| Full native before/fresh archives | `workflows-complete-04/source-before-transfer.zip`, `fresh-after-browser-reopen.zip` |
| Every native field and attachment-byte comparison | `workflows-complete-04/complete-transfer-result.json`, `workspace-all-field-differences.json` |

## Preserved attempts and interpretation

The first snapshot omitted existing Vite helper scripts; baseline checking failed, the actual scripts were copied into both isolated snapshots, and subsequent builds passed. The original failure remains in `before-typecheck-first-snapshot-failure.log`.

The initial native editing harness used the wrong textarea selector, then resumed the same saved board through the actual `.excalidraw-wysiwyg` editor. The first phone fit-all harness addressed the desktop-only button, then used the existing mobile zoom menu successfully. First failures and their captures remain in `workflows-01`, `workflows-final-03`, and `new-sticky-before`.

The first transfer comparison assumed that physical attachment filenames stayed equal. It failed after the actual transfer and fresh reexport had already completed. The completed comparison reads each archive's own physical entry for the same logical attachment ID, compares full bytes directly, and reports the filename change explicitly.

The first rounded new-sticky prototype and the corrected square-corner native board both remain in the 28-note workspace. The original fixture's repeated opening sentence and all original whitespace were preserved.

## Runtime and integration

All owned rendering/workflow subprocesses completed, with unsuccessful attempts retained as above. The final renderer used ports 21870/21871 and shut down its runtime/browser in its own cleanup. The agent's single LL1 Python worker is closed at handoff; parent may reuse the slot.

Use the four precise source-after files or the unified patch; preserve concurrent actual source changes when integrating. Clipboard49 owns its two separate editor files. No backend, configuration, dependency, existing user data, or prior frozen review input was changed.
