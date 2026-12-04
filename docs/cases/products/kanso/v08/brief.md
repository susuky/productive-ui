# Kanso v08 — knowledge desk

Person and goal → daily personal knowledge worker, returning to research and writing.
First action → resume a real note or search across the collection.
Completed result → read, edit, organize, and return with the same query/selection/scroll.
Devices → 1440 × 960, 390 × 844, 390 × 600; keyboard and touch.
Preserve → existing documents, graph, canvas, databases, rich editing, local drafts and sync.

## Baseline
Observed live UI at http://127.0.0.1:4310: three columns; the first desktop visit opens the welcome note, dense sidebar repeats the inbox list, note titles truncate in the narrow middle pane. Editing itself has strong reading measure and reliable existing tools.
Existing uncommitted changes are preserved at /tmp/kanso-v08-baseline-20261204. This pass adds separate components/styles and precise routing changes.

## Competing compositions
A. Reading desk: one actual recent note as a large editorial object, adjacent recent work, followed by an indexed collection with visible excerpts.
B. Catalog: a compact table and persistent collection rail, making maximum rows immediately visible.
Both use the same isolated fixture and viewport. Screenshots and selection rationale follow implementation.

## Direction
A real note dominates a paper-like reading desk. Ink typography, a moss green bookmark, and aligned index rows establish Kanso's own character. Search and resume are visible first actions. The editor retains its current strengths.

## Rendered selection
Compared design-a-desktop.png (reading desk) against design-b-desktop.png (catalog) at 1440 × 960 with identical 14-note fixture. A has a content-led focal object and a clear resume action; B exposes more rows but largely repeats the existing list. Selected A, with B's direct index emerging immediately when searching/filtering. Mobile first pass revealed redundant title bands; the main header now owns the title and the search/create controls share one row.

Reference: Notion Library documentation and illustrated page organization, https://www.notion.com/help/manage-your-library. Extracted mechanism: broad content access plus recent work and filtering in a stable scope. Kanso retains its own readable paper composition, with direct graph access from the featured source.
