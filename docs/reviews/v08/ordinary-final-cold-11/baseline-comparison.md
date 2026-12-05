# Baseline comparison — ordinary-final-cold-11

Phase begun after the interface-only verdict was frozen at **2026-12-05T00:18:42.329Z**. Original delivered apps were opened in separate fresh contexts at approximately 00:19 UTC. The original scores in [first-verdict.md](first-verdict.md) remain unchanged.

## Result

**Refinement-1 creates real gains in all three products, with one introduced enlarged-text regression in A.** B's pending/export inconsistency survives from the original. C's most impressive conflict-cover transaction also existed in the original; C's demonstrated new functional gain is draft retention.

| Product | Strongest observed gain | Preserved behavior | Remaining issue or regression |
|---|---|---|---|
| A — coffee journal | Clear examples on first use; one clear-filter action instead of duplicate controls; more compact own-cup detail | Draft resume, recipe repeat, favorite, archive/undo, complete JSON transfer | The enlarged-text header now wraps the creation button over the notice and Undo |
| B — release queue | Enlarged-text layout reflows; blocked rows are easier to locate; controls feel quieter | Both owner paths, retained pending detail, failed-write retry, archive/undo | Visible pending Nora still exports saved Mina; export scope remains implicit |
| C — MEND rota | Unfinished title/notes survive Escape and reload; all six desktop sessions fit together | Existing notes/history, conflict stay-and-cover operation, CSV/HTML | Retained draft is concealed by “All changes saved”; time inputs still clip at doubled text; dialog name becomes less informative |

## Common conditions

The original paths were:

- A0: `/studies/current-input/new-product/app/`
- B0: `/studies/current-input/existing-product/app/`
- C0: `/studies/current-input/continuation/app/`

Candidates used the corresponding `refinement-1/app/` paths on the existing server at port 5840. Both phases used the same browser, own entered content, and 1440×900, 390×664, 320×568, and 390×400 viewports. Each original had an independent browser context. Text enlargement set computed text font sizes to twice their original values while retaining devicePixelRatio 1 and visualViewport scale 1.

The raw sequence includes ordinary automation corrections. A locator matching two “Clear filters” buttons in A0 exposed a genuine duplicate-control difference; it was corrected with the first matching button. The C0 mobile Export text is visually hidden while the summary retains its “Export schedule” name; a text locator timed out, then export was completed from the visible desktop control. These locator outcomes were not treated as blocked product workflows.

## A — meaningful cleanup with a header regression

I recreated the same two own cups: “週六試飲・紅波旁,” origin 哥斯大黎加, a four-star first cup with 蜂蜜 and 橙花, 18 g / 288 g / 92°C / 3:05, and the same tasting note and pour instructions. The repeat changed the grinder to Comandante 24 and added its own note.

The original already retained a “先放著” draft across reload, resumed it, saved a calculated 1:16 recipe, favorited the cup, copied the recipe into a second cup, archived and restored it, and transferred all eight records through actual JSON export/import. Removing the examples in a fresh import context left the two own cups. This functional completeness deserves preservation; these mechanisms are not new refinement gains.

The refinement clarifies the first-use relationship to example content. The original title showed “06” and disclosed example content in the footer and data menu. The candidate labels the examples at the point of use. The filtered empty original presents two identically named clear-filter buttons, while the candidate provides one. Compare [A0-05-empty-filter.png](A0-05-empty-filter.png) with [A-11-empty-filter.png](A-11-empty-filter.png).

At 390×664, the same saved first cup occupies a 885 px original document and a 825 px candidate document. The reduction removes some framing around the useful cup content; it does not eliminate the long-title orphan beside the illustration. Compare [A0-02-own-cup-mobile.png](A0-02-own-cup-mobile.png) and [A-05-mobile-saved.png](A-05-mobile-saved.png). Both versions still show the final character of 紅波旁 on its own line in a narrow composition.

The text-enlarged comparison is less favorable. Both images below use the same two own notes, the same remove-example notice, and 390×664 at page scale 1:

- [Original enlarged text](A0-10-200pct-text-viewport.png): the new-note button remains in the header; notice and Undo occupy their own area below. Some filter labels clip instead of reflowing.
- [Candidate enlarged text](A-16-200pct-text-viewport.png): heading and filters reflow more naturally, but the new-note button moves into the notice. Notice text and the action overlap, including the Undo area.

**Preference:** candidate for normal-size daily use; its enlarged-text header requires repair before accepting the refinement as complete.

## B — strong text reflow, unchanged data-state gap

The same original owner operations worked: REL-107 Alex→Mina in details, navigation away, reload, and reopening restored the pending assignment. Temporarily throwing from Storage.setItem exposed a retryable save failure while retaining the assignment. Restoring storage and retrying committed Mina. Inline REL-108 Nora→Alex saved immediately and survived reload. Search-empty recovery, blocked filtering, archive and Undo also worked. Evidence: B0-02 through B0-07 and the raw runtime log.

The candidate changes the scan hierarchy. Its release titles and owner controls are calmer; amber edge and background treatments let blocked rows register without making every label equally bold. The original owner selects look more like small boxed forms. I prefer the candidate's overall composition for repeated queue work.

The enlarged-text change is substantial. A final matched replay placed both versions at scrollY 0, with Blocked selected, the same saved owners, the export completion notice, 390×664, and 200% actual text:

| Rendered geometry | Original B0 | Candidate B |
|---|---:|---:|
| Document width | 540 px | 390 px |
| Heading top | −19.89 px | 8 px |
| Heading font size | 42 px | 42 px |
| Heading height | 100.78 px | 100.78 px |
| Page scale | 1 | 1 |

The original fixed header cuts off the heading and its one-line filters overflow. The candidate contains the heading and wraps filters into two rows. Compare [B0-matched-text-top.png](B0-matched-text-top.png) and [B-matched-text-top.png](B-matched-text-top.png). An earlier original capture measured 545 px in an All active state; the table above uses the later matched Blocked state.

The CSV discrepancy reproduces in both versions:

1. Open Mobile session refresh, REL-106.
2. Change Assigned to from Mina to Nora in details.
3. Leave through Queue without pressing Save changes.
4. Observe Nora in the queue owner control.
5. Export CSV.
6. Open the downloaded file: REL-106 still contains Mina. Feedback only says eight releases were exported.

[B0-pending-export.csv](B0-pending-export.csv) and [B-pending-export.csv](B-pending-export.csv) retain the actual output. The candidate screenshot [B-15-pending-closed.png](B-15-pending-closed.png) records the visible pending owner. Returning to detail reveals Unsaved changes, but the closed queue does not mark this distinction. The all-record CSV scope and absence of release notes are also shared.

**Preference:** candidate for visual operation and enlarged text. I would correct the visible/saved/exported ownership relationship before relying on CSV handoff.

## C — continuity improves while the conflict capability is preserved

Both versions start with the entered handover: “Elliot will bring two clamps. Keep the oak stool for the 13:15 collection.” I changed the title to “Chairs & stools — collection desk” and appended the same chair-label instruction.

In the original, Escape followed by reload and reopening returns the original title and notes. The unfinished edit is lost. In the candidate, both unfinished fields return. Saving and reloading, followed by Undo, restores the original title and exact existing handover; another historical Undo remains available. This is the strongest demonstrated product improvement in this comparison.

The original already lets Priya remain on Clothes worth keeping while Tom covers Toasters & kettles in the same save. Both produce six staffed sessions and one remaining Elliot overlap, with unchanged times. Both final CSVs retain all six notes. The candidate adds useful skill descriptions to the available cover choices and improves the local presentation. The underlying coverage transaction should be credited to the original product.

At the same final staffing, titles, notes, scrollY 0 and 1440×900, the candidate saves 23 px per repeated session row:

| Rendered geometry | Original C0 | Candidate C |
|---|---:|---:|
| First row top | 253.69 px | 253.69 px |
| Typical row height | 127.11 px | 104.11 px |
| Sixth row bottom | 1015.34 px | 877.34 px |
| Fully visible sessions | 5 | 6 |
| Document height | 1073 px | 935 px |

The measured gain keeps the entire six-session rota visible in one desktop view without reducing the displayed task facts. Compare [C0-matched-top-desktop.png](C0-matched-top-desktop.png) and [C-matched-top-desktop.png](C-matched-top-desktop.png). An earlier C0 image retained scrollY 25; that image remains as raw evidence but is not used for this table.

The draft gain needs truthful outward state. The candidate says “All changes saved” after closing an unfinished edit, with no visible draft marker. A returning organiser must remember which session to reopen. The original has no retained draft at that point; the candidate introduces a new state that needs a visible representation.

The original native dialog is named by the actual session title. In the candidate the accessible dialog name is “Edit session name,” despite editing volunteers and times. This is a small semantic regression. Both versions' enlarged time inputs squeeze AM/PM text against the native clock affordance; compare [C0-08-200pct-modal-viewport.png](C0-08-200pct-modal-viewport.png) and [C-18-200pct-complete-modal-viewport.png](C-18-200pct-complete-modal-viewport.png).

**Preference:** candidate for ordinary rota management, particularly interruption and resumption. Complete the retained-draft state and enlarged time controls before treating the refinement as finished.

## What the comparison supports

These replays demonstrate an actual experience improvement in C, a substantial accessibility/layout improvement in B, and useful cleanup plus a regression in A. They support a product-engineering approach that preserves strengths and investigates adjacent states. They also reveal exactly where a completion pass should have continued: export semantics, visible pending work, and the header after text enlargement.

No app source was edited or needed for these conclusions. The measurements describe the rendered layouts and completed operations; no task-speed estimate was inferred from geometry.
