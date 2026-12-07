# Verification methods and results

## Frozen source/build

`source-freeze/postimages/` contains the seven final changed sources. The unified patch is 208 lines. These files produced `.artifacts/kanso-evolution-155/dist-final2`, with TypeScript and Vite exit 0. Evidence prefixes 30–34 and all `native-final2-*` files belong to this exact build.

The baseline is `.artifacts/release-integration-143/dist-integrated-actual` (actual140), with the existing cold135 launcher and the neutral runtime approach documented by evolution140.

## Native data comparison

`scripts/native-diff.py` reads both unmodified native ZIPs. It recursively compares every JSON field, type, array position, and value. ZIP member order, every member's byte length, and direct byte equality are recorded. Changed JSON and Markdown members include complete unified diffs. Attachments are additionally associated by their native ID to compare their original bytes across native storage-path remapping. Both original path differences and added/removed ZIP members stay in the raw report.

| Raw comparison prefix | Manifest differences | Versions before → after | Both PNGs |
| --- | ---: | ---: | --- |
| `final2-initial-import` | 4 | 23 → 23 | Exact bytes |
| `final2-online-edit` | 5 | 23 → 24 | Exact bytes |
| `final2-online-roundtrip` | 4 | 24 → 24 | Exact bytes |
| `final2-offline-edit` | 4 | 24 → 24 | Exact bytes |
| `final2-offline-fresh-restore` | 4 | 24 → 24 | Exact bytes |

The import/export differences are source origin, export time, and two attachment storage paths. The exported Markdown's two image links change to those paths. Native content IDs and block attachment URLs remain preserved. Edit differences are the selected paragraph sentence, its note's updated_at/list_updated_at, export time, and the online edit's new automatic version. Full before/after strings and the automatic version body are retained in the raw reports.

The original and imported archives contain 62 members; the edited archives contain 63. A union of renamed paths has 64 or 65 entries in a comparison report. This union count is separate from each ZIP's actual entry count.

## Meaningful native edits

The edited block is `bcda173e-8610-47ea-a063-059e299df0d0` in the middle of the main manuscript.

Original sentence: “Blaming individuals would miss the spatial failure.”

Online replacement: “The equipment bay belongs in the design brief because this obstruction recurs during ordinary maintenance.”

Offline replacement: “The equipment bay belongs in the design brief; a dedicated stopping place would keep the shaded walking line open during maintenance.”

The block was clicked, the sentence was selected with a DOM Range, and replacement used native keyboard input. Undo and Redo used keyboard shortcuts; Save and Reload used the existing application/browser behavior. No editor state or storage was directly mutated. The online whole-editor text was 13,623 characters before and 13,678 after; Undo equaled the complete before string, and Redo/Reload equaled the complete after string. The offline result was 13,705 characters and matched after Save/Reload and fresh restoration.

## Cold offline proof

`32-whole-browser-runtimes-closed.json` records no remaining contexts or owned runtimes and refused connections on all owned ports. The final candidate profile was retained. `32-before-first-navigation.json` records about:blank, navigatorOnline false, and all owned ports closed before the app was opened.

`32-cold-offline-full-read.json` contains native navigation through all 18 notes, all complete titles, and all 97 block reads against the native online export. All 18 titles match, all block text comparisons match, and every read reports offline. The later native offline export is the actual source for the fresh restore test. Both images were visibly rendered offline at their original 760×360 dimensions; direct bytes remained 8,433 and 7,664.

## Real 2× text method

`scripts/text200.js` uses a single stylesheet. It keeps the root at 16px and zoom at 1, measures each element's natural computed font and line height, and requests exactly double those values. When natural line-height is `normal`, its finite requested baseline is font-size × 1.2. Virtual navigation rows are enumerated at natural size first and matched by stable existing tree IDs and scoped selectors. The original rail scroll position is restored.

No inline style is repeatedly stamped onto descendants, no editor attributes are added, and no MutationObserver is used. Mounted dialogs, menus, and search are scaled from their own natural baseline. Rendering checks use checkVisibility plus positive bounds, so content inside closed details is excluded.

`font-audit.js` records requested values, actual computed fonts/line heights, and uncovered rendered elements. `final-font-derived-validation.json` independently reads the retained raw numeric line heights and checks all of them, including those whose original value was normal. Every final numeric value matches. The one desktop native select returns computed line-height `normal` despite the finite requested value; its raw result and 46px rendered height are retained. All mobile, final search, and final navigation rows have finite numeric computed line heights.

The original font index incorrectly counted older rows with a missing finiteActualLineHeight property as native-normal. That derived index is preserved as `font-verification-index-initial.json`; the final index counts the actual recorded line-height value. Raw audits are unchanged.

## Visual and interaction checks

All final normal/2× viewport frames were directly viewed. The full original manuscript remains the first-sight content. Horizontal document overflow is 0px in every final frame. Search ArrowDown selects the next complete result, and Enter opens the Week 19 note. The original location popover exposes complete notebook hierarchy and open-note names. The native menu and scheduling dialog were opened and scrolled at 390×480 true 2×. The final offline navigation drawer was opened at 320×568 true 2×.

Final2's last source change concerns tree ancestor disclosure; the location/menu/scheduling/search-options source and CSS are byte-identical to their retained prefix19–20 interactive checks. Final2 repeats the main matrix, search/keyboard, list persistence, fresh tree selection, offline navigation, and full native lifecycle.

All pageerror observations throughout the builder session are empty. Harness errors and invalid attempts remain recorded in the original operation log and complete driver console.
