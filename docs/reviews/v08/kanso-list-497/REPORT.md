# Kanso 497 — keep list separators below metadata

## Change

The narrow 280 px desktop list pane showed a separator through the category and time beneath wrapped note titles. Candidate 497 changes one declaration in `src/workspace-modern.css`:

```css
.notes-pane .note-row { padding-block:0; }
```

The previous value was 13 px. The virtual row height already includes the measured copy and the open button's vertical padding. The additional outer row padding shifted the copy down without increasing the virtual placement height. Removing that outer padding makes the rendered content use the height the list already measures.

## Source association

| Role | Path |
| --- | --- |
| Frozen baseline 490 | `.artifacts/kanso-reading-490/source` |
| Candidate 497 source | `.artifacts/kanso-list-497/source` |
| Candidate 497 build | `.artifacts/kanso-list-497/dist` |
| Exact recipe | `docs/reviews/v08/kanso-list-497/PREPARED.json` |
| Reproduction helper | `docs/reviews/v08/kanso-list-497/apply-prepared.py` |
| Native entry and selectors | `docs/reviews/v08/kanso-list-497/NATIVE-CHECKS.md` |

The visual observation was read directly from `evidence/v08/daily-products-cold-493/screens/kanso-overview-desktop.png`, a 1440 × 900 screenshot with the original December workshop plan open beside All notes. This author preparation used that image and the frozen owner code.

## Reproduction

Apply the exact recipe to a fresh copy of baseline 490:

```sh
python3 docs/reviews/v08/kanso-list-497/apply-prepared.py .artifacts/kanso-list-497/source
```

The helper changes one owner declaration. [NATIVE-CHECKS.md](NATIVE-CHECKS.md) provides the route, matched desktop state, precise selectors, and normal scroll/open/reload checks.

## Preparation result

The [preparation receipt](../../../../evidence/v08/kanso-list-497/PREPARED-CHECK.json) records one exact match in the frozen owner. The component's existing ResizeObserver, virtual row placement, content, and note handlers remain in place.

## Runtime results

The [build receipt](../../../../evidence/v08/kanso-list-497/01-build.json) records build exit 0. Both comparison accounts began empty and imported the same 38-note original workspace through the native UI ([input receipt](../../../../evidence/v08/kanso-list-497/02-native-inputs.json)).

The [matched list receipt](../../../../evidence/v08/kanso-list-497/03-matched-list.json) records the same 1440 × 900 viewport, a measured 277 px client width, nine first-screen rows, and ordinary wheel scrolling through the whole list:

| Observation | Baseline 490 | Candidate 497 |
| --- | ---: | ---: |
| Minimum metadata-to-separator gap | −3.796875 px | 9.203125 px |
| Rows observed with metadata crossing the separator | 35 | 0 |
| Distinct original notes reached | 38 | 38 |
| Complete original list order retained | Yes | Yes |
| Bottom reached | Yes | Yes |
| Horizontal overflow | 0 px | 0 px |

The first-screen and end-of-list before/after images were each viewed directly. Metadata sits above the separator in the candidate at both ends of the list. The main original document remains open beside the list.

An initial driver attempt entered the route directly while the list pane remained hidden. Clicking the existing All notes navigation entry produced the matched state. The candidate source was unchanged during that correction.

The [source association](SOURCE-MAP.json) and [replay receipt](../../../../evidence/v08/kanso-list-497/SOURCE-REPLAY.json) record 573 complete source files: one changed CSS owner, 572 unchanged files, and 573 reconstructed files equal by direct bytes. The public owner is included with the exact recipe and two reproduction helpers.

The [primary original receipt](../../../../evidence/v08/kanso-list-497/PRIMARY-ORIGINAL.json) records the complete 1,594-character original note text equal at both 1440 × 900 and 390 × 844. Both primary images were viewed directly, including the mobile reading surface. The [overview receipt](../../../../evidence/v08/kanso-list-497/PRIMARY-OVERVIEW.json) records list widths of 1,214 px at 1440 × 900 and 389 px at 390 × 844, with zero horizontal overflow in both. Both overview images were viewed directly; the mobile list preserves readable titles, excerpts, categories, and times.

This is an author patch. The sealed 487 first responses, independent scores, and manifest remain fixed.
