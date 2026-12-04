# Refinement 7 — Queue, Margin and Afterimage

The current Queue continuation, Margin bookshop and Afterimage programme now give more of the selected view to the work at enlarged text sizes. Saved decisions, drafts, filters, recovery and the original artwork remain in use.

[Open the matched visual comparison](comparison.html).

## Current products and preserved baseline

| Product | Before | Current |
| --- | --- | --- |
| Release queue | [Frozen converged-1 source](before-source/queue/) | [New converged-2 candidate](../../../../arena/candidates/queue-v08-productive-ui-converged-2/) |
| Margin | [Frozen source](before-source/margin/) | [Current bookshop](../../../../studies/margin/) |
| Afterimage | [Frozen source](before-source/afterimage/) | [Current programme](../../../../studies/festival/) |

The baseline source was copied before editing. The actual baseline browser storage was captured after visible-control workflows in [before/results.json](before/results.json). Queue converged-1 and the anonymous review panels remain unchanged. Acceptance-5 findings and scores remain as originally recorded; this refinement introduces no replacement score.

The source change is in [source.patch](source.patch), with complete [before-source](before-source/) and [after-source](after-source/) copies. Original book covers and film illustrations are preserved.

## What changed

### Release queue

The contextual position can wrap, including its query and status. Previous, next and back retain 44px targets. Display-title size is moderated while the release note retains its reading size.

The existing selected detail now gives information its own scrollable region and keeps Owner, Save and saved/draft feedback together. At 320px with doubled text, the field and action wrap when their contents need more width. The narrow Back control uses its existing arrow and accessible “Back to queue” name.

Blocked rows expose their actual cause in the ordinary active queue. ID and service typography use the same treatment in the list, selection and continuation cue.

After archiving the last filtered record, the existing desktop detail pane offers the next active release. Opening it keeps the active query/filter and identifies that record as outside the current results. Undo remains visible, restores the edited record and retains its saved owner.

### Margin

Navigation wraps to its available width instead of extending the document. The detail uses an explicit responsive maximum width, avoiding the browser's font-relative default dialog maximum shrinking the sheet during text enlargement.

The existing cover floats beside the first title lines, then the title can use the full width below it. Description and bookseller prose keep their original reading sizes. The content region scrolls while the existing Save action remains available.

A saved list uses a 760px reading column and one deliberate book row. The existing shelves navigation returns to the preserved category and search. Introductory spacing is slightly shorter on phone.

### Afterimage

The phone detail omits the secondary “Make this film part of your day” sentence. Its existing Add/Remove action and real save/recovery feedback retain their place. The film content scrolls within the available region, and the sheet has an explicit responsive maximum width.

Desktop My day is 960px wide, with the original artwork and a stronger time/title hierarchy. The programme's phone introduction is 8px shorter before the first film.

## Matched measurements

Viewport, original fixture, chosen record and control sequence are matched. The supplementary text test uses the same method as acceptance-5: double every rendered computed font size and numeric line height. Native browser zoom was not used.

| Observation | Before | After |
| --- | ---: | ---: |
| Queue, 390×640, doubled text: Save bottom | 696.52px | 567.75px |
| Queue, doubled text: selected title height | 216px | 133.19px |
| Margin, 390×640, doubled text: document width | 587px | 390px |
| Margin, doubled text: selected title height | 312.03px | 181.45px |
| Margin, doubled text: description starts | 558.22px | 418.64px |
| Margin, doubled text: Save footer height | 136.41px | 92.70px |
| Afterimage, 390×640, doubled text: footer height | 281px | 86px |
| Afterimage, 1440×900: one-film planning row width | 1360px | 960px |
| Margin, 390×640: first book starts | 433.36px | 417.30px |
| Afterimage, 390×640: first film starts | 276.38px | 268.38px |

The enlarged primary reading text is unchanged: Queue note **32.01px**, Margin description **44px**, Afterimage synopsis **32px**. Full geometry, reading sizes and automated execution timings are in [comparison.json](comparison.json). Timings record replay execution on this machine.

## Real workflows

The same before/after replay completed **38 of 38 checks**. The final carry-forward and narrow-view replay completed **26 of 26 checks**. Both reports recorded zero application errors.

- **Queue:** Blocked + Billing → assign Mina → Save → immediate reload → return to the same query/filter → Archive → keyboard Undo → reload → download the actual eight-record CSV. A Nora draft was then created and retained separately from saved Mina. The actual baseline storage was reopened in converged-2. The next-record cue opened REL-106 while preserving Billing/Blocked, and Undo restored REL-107 with Mina.
- **Margin:** Essays + Quiet → open the original book → save → reload → close to the same discovery state → open reading list → remove → keyboard Undo → reload. Actual saved-list storage and the Essays/Quiet browsing context were carried forward into the refined source.
- **Afterimage:** Studio → Letters in Motion → add → return with Studio preserved → add The Shape of Everyday → My day shows the exact 11:40–12:10, 30-minute overlap → Keep Letters → Undo → reload restores both films → resolve again → reload retains one 55-minute screening with no overlaps. The captured overlap plan also reopened and resolved in the refined source.

At 320×568 with doubled text, all three primary save actions remained in the viewport and wrote their real saved values. Queue's selected owner now has enough width for its text. Long record and book information scrolls within the existing detail body.

### Queue outcome evaluator

The existing **queue-v1.4.5 11-outcome evaluator passed 11/11**. Its assertions and scoring logic are unchanged. The evidence wrapper only relocates the root, import and output paths so the existing published arena is untouched.

[Evaluator result](arena/runs/queue-v08-productive-ui-converged-2.json) · [Evaluator wrapper](arena-evaluate.mjs) · [Source checks](source-checks.json)

## Remaining composition costs

- Blocked causes make those queue rows taller. At enlarged text, the release information scrolls while Owner/Save remains visible; at 320px that action group uses two lines. The Back label becomes its existing arrow at narrow width.
- On 320px doubled text, Margin's book title fills the initial reading area. The description remains in the same scrollable content region and Save stays visible. Enlarged navigation uses additional height to show its complete labels.
- Afterimage's full synopsis continues below the initial short-phone detail view. Its reading region is 195px less constrained by the footer at the matched 390px enlarged state. The single-film plan is deliberately narrower on desktop.

## Intermediate observations retained

[failed-probes.json](failed-probes.json) records the initial exact-string newline mismatch and command/search issues. It also records two visually observed Queue regressions repaired during this refinement:

1. An inherited auto margin vertically centred the new detail grouping at normal size. The [first-pass-queue](first-pass-queue/) images remain; the final layout is top-aligned.
2. A 320px doubled-text Owner select was squeezed while Save still fit. The [first-pass-narrow](first-pass-narrow/) images remain; the final group wraps and the selected owner's text fits.

The first baseline raw comparison report remains in [before/first-probe-results.json](before/first-probe-results.json). Its two failed exact text comparisons contained a rendered newline before “30 min”; whitespace normalization preserves that raw value and compares the actual overlap consistently.

## Evidence and replay

- [Before raw observations and actual stored states](before/results.json)
- [After raw observations and actual stored states](after/results.json)
- [Carry-forward, next-record and narrow-text checks](continuity/results.json)
- [Original baseline export](before/queue-export-desktop.csv) / [Current actual export](after/queue-export-desktop.csv)
- [Matched workflow replay](replay.cjs)
- [Stored-state and narrow-text replay](continuity.cjs)

From the repository root, with the existing docs server available on port 5840:

~~~sh
node docs/reviews/v08/showcase/refinement-7/replay.cjs before
node docs/reviews/v08/showcase/refinement-7/replay.cjs after
node docs/reviews/v08/showcase/refinement-7/continuity.cjs
node docs/reviews/v08/showcase/refinement-7/arena-evaluate.mjs \
  --candidate docs/arena/candidates/queue-v08-productive-ui-converged-2 \
  --id queue-v08-productive-ui-converged-2 --kind continuation
~~~

The browser is native Chrome through Playwright. Baseline storage came from the prior real workflow; fixture records and application storage schemas were not changed.
