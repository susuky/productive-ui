# Work release evidence · 12 December 2026

Scope, Recall and Loomlet were operated by independent reviewers, repaired, replayed and published in commit `2b7998a3cf489ccecf94e2f1c4926685d402f78e`. The published skill contains core revision `40d02faa06a3be230b028105420b062a2ef471ec`.

| Evidence | Observed result |
| --- | --- |
| [First independent review](first-review/findings.md) | Original defects, complete operating notes, screenshots and downloaded data retained |
| [Second independent review](final-review/report.md) | Scope's native PDF, persistent error message and short-phone copy feedback still required correction; Recall, Loomlet, Work and Install flows passed |
| [Independent Scope recheck](final-review/recheck/report.md) | All three remaining defects replayed successfully at 1440×900, 390×640 and 320×480 |
| [Published desktop journey](published/edge-1440/journey.json) | Same original/copy records, corrected total USD4,146.90, invalid-price print correction and no browser errors |
| [Published phone journey](published/edge-390/journey.json) | Same complete journey and records on 390×640 |
| [Published short-phone journey](published/edge-320/journey.json) | Same complete journey and immediately visible client input on 320×480 |
| [Fresh public installation](published-install.json) | Official skill-branch install succeeded; entry matches published source; 35 reference files, 798697 installed bytes |

The three sets of Scope PDFs and exported JSON live beside each journey. The first failures remain intact. Final-review folders also preserve Recall CSV import, answer correction, retry and offline reload; Loomlet pattern editing, transfer and progress; keyboard traversal; and Work/Install navigation.

Published Scope was replayed against https://susuky.github.io/productive-ui using the independent review's original actions. Only the runner base URL changed. All three viewports retained the original Morrow Coffee price600/quantity1 and the copied Red Sun Tours price123.45/quantity2. Native print while123.456 is invalid contains correction instructions instead of a quote.

The independent review scripts use the repository's installed Playwright and Chromium. Run them from the repository root. Width-specific artifacts record what was actually observed; mobile observations use browser touch emulation.

This evidence covers the released product flows. The separately frozen Arena cohort and discovery study retain their own conditions and outcomes.

## Published Recall and Loomlet

The published Recall journeys ([desktop](published/recall-1440/journey.json), [phone](published/recall-390/journey.json), [short phone](published/recall-320/journey.json)) preserve a bilingual CSV draft, correction, retry queue, undo, offline reload and all-deck backup. Ratings fit on each stated viewport.

Loomlet passed pattern edits, resize undo, progress, offline reload, transfer into a fresh browser context and completion on [phone](published/loomlet-390/journey.json) and [short phone](published/loomlet-320/journey.json). The [first desktop observation](published/loomlet-1440/journey.json) timed out after3seconds while navigating the separate import context. A [separate desktop replay](published/loomlet-desktop-replay-1440/journey.json) gives that public navigation15seconds and completes the same workflow. Action timeouts and expected records are unchanged. The sample journey explicitly opens the existing disclosure before selecting its sample. No product source changed for this replay.

[Original local captures](https://github.com/susuky/productive-ui/tree/452f3d3696673053f43c73449dd7a032d1033ee0/evidence/work-release-2026-12-12/final-review) include the complete screenshot sets for the second review and Scope recheck. First-review files, defect examples, recorded journeys and published captures remain here.
