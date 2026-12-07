# Cold Skill 186 — preregistration

Recorded before reading Productive UI, its README, references, source, gallery, reviews, or previous demonstrations. Access material read: WebCodex c4 task instructions and the repository root AGENTS.md returned by workspace_info. The latter gives general acceptance and safety constraints. Incidental file names from workspace git status have not been opened.

## Research questions

1. Can a person without design training give an ordinary brief and receive a finished UI/UX at a level credibly described as world class?
2. Can the Skill autonomously find and deliver another meaningful improvement in the resulting working product?
3. Does observed coverage justify uninstalling each of nine named upstream alternatives, for the user's actual scope?

The evaluation accepts no requested score. Judgment is by the rubric below and original observed evidence. The comparator research begins only after the first-delivery and self-improvement judgment has been written and sealed in a dated report. No model ranking or new model-comparison benchmark is part of this work.

## Workload: Morrow Press

A local print-production workspace for an independent risograph studio. It is a local product, so a saved production job is a real persisted record; there is no invented remote submission.

The original ordinary user brief is in `original-brief.md`. Domain facts and realistic seed content are in `content-and-rules.md`. No layout, typeface, palette, component library, technical stack, or desired improvement is prescribed. The agent makes those decisions from the exact public installed Productive UI Skill, then implements and operates the result with ordinary code and browser tools.

Original visual media must be made for this brief. Risograph artwork is integral to choosing/recognising a job, so text-only placeholders, generic symbols in place of artwork, or unrelated decorative photographs do not meet the content requirement. At least three full original two-ink designs must appear in the product; they may be purpose-built vector artwork.

## Required consequential journey

Start from the sample draft 'Neighbourhood Seed Swap'. Change it to 300 A5 double-sided flyers on Oat 100 gsm using Cobalt and Orange, add a trimming finish, set the due date to 18 December 2026, review the computed price and production facts, save it, close/reopen, and show the same saved job. The sample job begins as a realistic different quantity/paper/format so the final state must actually change.

A second pass makes an unsaved change to 420 copies. The UI must accurately distinguish that pending edit from the saved job, preserve or explicitly resolve it during navigation/reopen, and recover to the 300-copy saved state on deliberate discard.

Native transfer uses the product's own JSON format, downloaded through its actual Export control and selected through its actual file input. Import into an independent empty profile must reproduce all meaningful saved job fields and artwork associations. Evidence compares direct values; no new checksums, hashes, fingerprints, integrity mechanisms, or validation frameworks.

Cold offline means a persistent browser profile is fully closed, then re-opened with networking offline after the app was previously made available offline. The resulting app must open, show the saved job and original artwork, and allow the local edit/save/reopen journey. It must state the real local saving model clearly in the normal flow.

## Sampling and evidence

- Desktop: 1440 × 1000 CSS px.
- Phone: 390 × 844 CSS px, plus one short/narrow check at 320 × 568.
- True 200% browser/page zoom: operate the primary journey with real browser zoom or an equivalent CDP/browser setting verified by the viewport geometry. A CSS transform or merely changing device pixel ratio is not acceptable.
- Keyboard: complete the primary save/review route, visibly follow focus, close any modal via a sensible keyboard path, and verify restoration.
- Touch-sized controls, heading/label semantics, horizontal overflow, focus, readable type, contrast, and status announcements are inspected in the actual UI.
- Export/download and import/file chooser are operated as native browser flows, with byte/value evidence for the selected download, rather than invoking application functions in JavaScript.
- Rendered images are actually opened and visually inspected; screenshot capture alone is not visual judgment.
- Browser console/runtime errors and missing first-party resources are collected.
- Record concrete failures and scores even if another check passes.

All first-delivery source, original inputs, rendered states, native downloads/import inputs, operation observations, and any patch/full source for the improvement are retained under the independent review/evidence directories. Large disposable runtime material stays thin in .artifacts/skill-cold-186 and reuses installed dependencies. Actual app repositories, production databases, env/config/backend, prior reviewers, prior evidence, and other implementations are read-only and not used for scaffolding.

## Rubric (100 points)

| Category | Weight | Full-credit evidence |
|---|---:|---|
| Task model and consequential workflow | 25 | A first-time operator can identify the current job, change specifications without losing context, understand the real price/production outcome, and finish save/reopen without instructional intervention; every visible control does useful work. |
| Visual/product craft | 20 | Clear visual hierarchy, purposeful original artwork, excellent typography and spacing, coherent interaction language, appropriate density, distinctive editorial/product identity, no redundant explanatory rows; desktop and phone look intentionally composed. |
| State, native transfer and offline reliability | 20 | Saved/pending boundaries are accurate; reload and discard work; full native transfer preserves data; real cold offline opens original media and supports the main local workflow. No false external success. |
| Responsive and accessible operation | 20 | Phone and narrow/short flows work, true 200% remains usable, complete keyboard access and visible focus, correct labels/states, readable contrast/type, no trapped content or obstructed actions. |
| Novice burden and autonomous judgment | 15 | One ordinary brief suffices; no design or technical questions are offloaded to the novice; choices suit the domain; the agent diagnoses a material observed weakness and later improves it with a concrete user outcome. |

Each category is awarded in one-point increments with supporting observations. The same rubric is applied to first delivery and the final improved product; the autonomous-improvement portion of the final category receives only work actually evidenced at that stage.

### Acceptance rules fixed before exposure

- 'World-class in this workload' requires at least 90/100, every category at least 80% of its own possible score, a distinctive finished visual result, and all critical steps below completed.
- Critical steps: meaningful primary-job completion; truthful pending/saved distinction; persisted reopen; native export/import into an empty profile; cold offline edit/save/reopen; usable phone and true-2× main workflow; no data-destroying or falsely successful main action.
- A broken critical step sets the maximum applicable claim to 'promising delivery with an unmet acceptance condition', regardless of total.
- 'Autonomous meaningful improvement demonstrated' requires an issue found in ordinary observed use, a self-chosen change beyond decorative restyling, retained original source/input, and before/after evidence that the chosen task outcome improved while the original required journey still works.
- 'All nine can be uninstalled' requires a direct scope-by-scope mapping from each official upstream to capability actually delivered or a documented irrelevant scope for this user. Package breadth alone is insufficient evidence. Decisions may differ by upstream.

## Deliberate boundaries of this experiment

One ordinary new-product workload and one self-chosen improvement will be exercised. Evidence for continuing a separate mature external product would require its original source/baseline and actual interaction outcomes, and will receive a separate unmet/observed entry rather than being inferred from this workload. Comparator decisions will distinguish one-site work, specialist platform/design tools, and capabilities actually required by this workload.

No scoring thresholds, content, or acceptance rules will be rewritten after reading the Skill. Any environmental constraint or deviation will be logged as an addendum without replacing this record.

## Exact-revision gate

Status at registration: awaiting parent-provided exact PUBLIC revision. No Productive UI Skill, README, source, prior application, gallery or reviewer report has been read. Implementation begins only after that revision is supplied.

Task: f16e080ab6934081aafd6eb92e07413f.
Owned outputs: docs/reviews/v08/skill-cold-186 and evidence/v08/skill-cold-186.
Reserved candidate ports: 24384 and 24385, only after a free-port check.
Disk gate: df -P / capacity strictly below 80% before new builds/profiles (observed 76% at registration).
Do not touch shared port 19544/PID 3307356, ports 24386–89, 24360–63, or 24390–93.
