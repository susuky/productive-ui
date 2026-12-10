# Kanso 472 — collection and action refinement

The frozen implementation changes four existing owners over Kanso 466. Its complete source has **573 files: four changed and 569 unchanged**. The public reconstruction reproduced every source file directly and passed the normal TypeScript/Vite build.

## What changed

The full collection now uses the writing view's prose hierarchy: complete titles, existing excerpts and a distinct notebook/date column. Two actual compositions were built over identical complete native inputs. The selected version places the excerpt directly under its title; the alternative three-column version forced more title wrapping.

At narrow widths, the existing collection menu holds selection, the assistant, templates and sorting. The bottom search action searches the current collection; its duplicate top icon is removed. Templates no longer occupies a separate footer row. The footer's live status remains available to assistive technology. Icon, reorder and note-menu controls remain available while the title receives more width.

The note-actions menu puts Move, Tags, Favorite and Copy link first. Reading/version tools and page/appearance controls use their existing disclosure pattern. Every original action and handler remains available. The new labels have English, German and Finnish entries in the existing catalog.

The full collection has one visible main landmark. Virtual keyboard navigation waits for committed rows and their actual measured height before moving focus. The collection menu scrolls inside the space above bottom navigation at native browser zoom.

## Same complete input, rendered comparison

| Viewport | Complete rows, before → after | Visible excerpt rows, before → after | Row height, before → after |
| --- | ---: | ---: | ---: |
| 1440 × 900 | 9 → 9 | 0 → 9 | 82 → 82 px |
| 1024 × 768 | 7 → 6 | 0 → 6 | 82 → 99 px |
| 390 × 844 | 6 → 6 | 6 → 6 | 106 → 105 px |
| 320 × 568 | 3 → 4 | 3 → 4 | 106 → 105 px |

The 1024px layout uses one fewer complete row to display the excerpts. At 320px, the header changes from 118.6px to 60px; its title has 153px instead of 11px. Note titles have 232px instead of 127px. Existing title, excerpt and metadata strings match between the paired views, with zero horizontal overflow.

The 1,594-character original reading document also matches in full at 1440 and 390px. Its neighboring narrow reading-list behavior was inspected separately from the full collection.

## Actual operated checks

On the final build, native selection of two notes and cancellation, sorting and restoration, templates, search, keyboard opening, browser return, End/Home/Arrow navigation and note-menu Escape all completed. The keyboard target was the actual visible note button after long rows changed the virtual list's row height. Escape restored the visible originating menu control.

The new document disclosures opened the original version-history panel at desktop and 320px. The native English labels rendered, and the language returned to Traditional Chinese. The collection exposed one visible main landmark.

Headed Chrome changed from 1440 × 900 / DPR 1 to 720 × 450 / DPR 2 through native zoom. At 200%, the last collection-menu action was scrolled into view and activated, then the original sort was restored. Its bottom was y=352, above the navigation beginning at y=392. Horizontal overflow was zero.

## Full native preservation

After all operations, the original Settings export control and unmodified Chrome native save picker produced a 912,613-byte workspace archive. Direct native comparison found:

- All 38 original note records retained every field, including full content.
- All 148 original version records and version payloads remained unchanged.
- All 26 original media payloads matched directly, including the unfinished capture attachment.
- All six notebooks, seven links, 75 aliases and the original unfinished capture draft remained unchanged.
- Attachment records changed their installation storage path; their original bytes matched.
- Source-origin and export-time metadata reflect the new installation/export.

The earlier /api/notes comparisons contained list records without full content. They are recorded as list-field checks. Full-content preservation is established by 31-complete-native-preservation.json and its private complete archive comparison.

This author pass retained the original workspace throughout its collection/navigation work. The next independent reviewer receives the complete input for useful new work and an independently operated recipient transfer.

## Sources and reproduction

See SOURCE-MAP.json, SOURCE-DELTA.patch, REPRODUCE.md, BENCHMARK.json and FIRST-FAILURES.md. REVIEWER-START.md contains the neutral first-view and native-use entry. PUBLIC-FILES.json lists the exact publishable paths.

The source and distribution are frozen at .artifacts/kanso-overview-472/a/source and a/dist. Earlier compositions, initial failures and private diagnostic records remain preserved. Previous reviewers' judgments retain their original source association.
