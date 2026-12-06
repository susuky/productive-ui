# Kanso evolution 89 — implementation and native validation

## Result

**The isolated candidate passed the authorized repair and native journey checks.** The frozen cold-83 score remains **89/100**. This builder run does not issue a new UI score or world-class verdict.

The authoritative input was the complete cold-83 native ZIP: **7 notes, 13,902 characters, 3 authored notebooks plus Inbox**. Every original body, title, tag and notebook assignment was retained after reversible editing and movement checks.

## Repairs

| Finding | Implemented behavior |
|---|---|
| Active identity disappears in long notes | The existing fixed note switcher shows the active title and notebook. Its existing popover retains complete titles and notebook navigation. The duplicate breadcrumb is removed from this same document header. |
| Overview repeats identity and separates controls | The fixed header names the overview. Search, filters and organization share one control band. The phone create action uses the existing dock. |
| Preview ends in cut words or sentence fragments | Shared previews stop at a complete Chinese or English sentence. When a server excerpt has no sentence terminator, the preview stops at a word boundary and explicitly shows continuation. Full bodies remain untouched. |
| Enlarged search loses title and context | Note results use one reading column for full title, matching context and notebook, with normal wrapping and native vertical scrolling. |
| Mobile history requires repeatedly opening More | Undo and Redo remain directly visible in the existing formatting toolbar. Less frequent formatting actions use its existing More panel. |
| Fast tag entry intermittently disappears | Initialization runs on beforetoggle. The deferred open notification no longer clears text already entered. |

Formatting popup labels are real text elements. The earlier CSS-generated labels remained small under element-level resizing; the final labels measure 24px from a 12px baseline. A duplicated data-format-label pseudo label was found during visual inspection and removed. The intermediate screenshots remain in the evidence.

## Composition choice

Two production-built compositions were rendered with the complete dataset at 1440×960 and 390×844. A continuous chronological index was selected over notebook-section cards. The card direction repeated notebook headings, narrowed long titles and left a half-column empty for the one-note notebook. See [composition-decision.md](composition-decision.md) and both retained source variants.

## Validation results

| Journey | Observed result |
|---|---|
| Responsive and true 2× text | 1440×960, 390×844, 320×568 and 390×480; 30 working states; 254 actual popup/action-item measurements; zero reported horizontal action overflow |
| Search | 24 cases: full English title, deep Chinese tail phrase and empty results at every viewport and text size |
| Middle editing | 8 cases: keyboard Undo/Redo, visible toolbar Undo/Redo, native autosave, reload and restoration; complete-string comparisons passed; More remained closed |
| Rapid tags | Baseline immediate sequence failed 6/7; settled controls succeeded. Repaired immediate sequence passed 7/7, plus the phone document-menu path |
| Move | Native move out and back retained the note ID and complete body; notebook identity matched each destination after reload |
| Internal link | Original target ID, full title and complete body were retained before and after transfer |
| Cold offline | Browser disconnected on closure; new browser was offline on about:blank before first navigation; first response was HTTP 200 from Service Worker; all seven full bodies matched |
| Offline edit | Visible Undo/Redo, local save and offline reload matched complete text; reconnect synchronized; original body was restored |
| Fresh native transfer | New empty backend visibly showed zero notes at all four sizes; native file-picker import retained every ID, title, tag list, notebook assignment and full body |
| Native re-export | All data sections and all non-manifest ZIP entry bytes matched, including 12 version records, document binaries and complete Markdown exports |

The transfer contained 7 notes, 4 notebooks and 1 internal link. Both exported native ZIPs were 111,029 bytes. The complete comparison records the two contextual metadata changes:

- exported_at: 2026-12-06T16:18:01.278Z → 2026-12-06T16:18:20.534Z.
- sourceOrigins: the isolated source origin on port 23491 → the isolated fresh origin on port 23489.

The main final matrix and search captures precede the final one-selector removal of a duplicate formatting pseudo label. That affected popup was rechecked at all three phone sizes on `dist-final-2`. All eight native editing journeys, the cold offline flow and the complete fresh-backend transfer then ran on this frozen build.

## Text-resize method

Each state starts from a fresh unscaled page. The measurement snapshots every non-root Element once, then doubles its computed font-size and numeric line-height, including input, select, textarea and button text. The root remains 16px, zoom remains 1 and visual scale remains 1. The script changes only those two properties.

Native appearance, field-sizing and width rules are retained. The document title textarea has an existing em-based minimum height, whose computed pixel value naturally grows with its font. Per-element records and actual control bounds are retained. Popup items were individually scrolled into view and measured; a root-width check was not used as a substitute.

## Retained unsuccessful attempts

- The first isolated build lacked links to existing frontend-imported server utilities; its TypeScript output is retained. Reusing that existing directory resolved the build.
- The first composition capture used an invalid overview query and a missing accessible button name. Completed captures use the product’s existing home query.
- A response-observation formatter called a stored URL string as a function after saving the raw response. The complete response remained intact.
- A mobile tag observer selected the hidden desktop trigger by accessible role. The tag had saved successfully. The observer was corrected and the visible phone flow completed.
- The offline form initially used an ambiguous combobox locator. The named native range control was selected next.
- Pre-fix tag loss, CSS-generated small format labels and the duplicated format label remain documented, together with successful counterexamples and final fixes.
- Connector timeouts and an execution-slot rejection were followed through the same jobs and workers. Unknown execution was not repeated.
- A report-generation call failed at host JavaScript parsing before any remote action; a cleanup call was rejected as INVALID_ARGUMENT. Short, separate closure and cleanup actions then completed.

## Integration package

All paths are under `/home/nvidia/ping/productive-ui/.artifacts/kanso-evolution-89`:

- Exact manifest: `manifest.json`.
- Patch: `candidate.patch`, 23,014 bytes.
- Complete current frontend preimages: `preimages/`, 294 source/build-input files.
- Candidate source: `candidate/`.
- Frozen production build: `dist-final-2/`.
- Unchanged frontend files: 285.

The nine changed files are:

1. `src/components/BlockEditor.tsx`
2. `src/components/CommandPalette.tsx`
3. `src/components/DocumentTags.tsx`
4. `src/components/FormattingMore.tsx`
5. `src/components/KnowledgeDesk.tsx`
6. `src/components/MarkdownToolbar.tsx`
7. `src/components/NoteTabs.tsx`
8. `src/lib/workspaceNotes.ts`
9. `src/workspace-continuity.css`

The complete current frontend snapshot preserves the existing course/mobile concurrent changes. Dependencies, public media and frontend-imported server utilities are reused. The actual daily repository source, Git state, backend configuration and database were not changed.

## Evidence and cleanup

Primary evidence is under `evidence/v08/kanso-evolution-89/`:

- `final-validation-summary.json`
- `baseline-fast-tag-replay.json` and `candidate-fast-tag-replay.json`
- `matrix-progress.jsonl` and per-element/per-action records
- `search-progress.jsonl` and `editing-progress.jsonl`
- `cold-offline-native-validation.json`
- `fresh-native-full-ui-verification.json`
- `native-transfer-full-comparison.json`
- Original, final and fresh-account native ZIPs
- Complete input/body records and action/observation logs

All owned browser contexts are closed. Owned profiles and unused intermediate builds were removed after retaining their source variants, native records and key evidence. Services on 23489–23492 are closed, and all four ports were independently available for binding. Root service 19544 was untouched. Root disk use after cleanup was **76.6046%**.
