# Training Atlas cold review 82 — preregistration

Registered before the first product navigation. The machine-readable rubric and finite plan are in `preregistered-plan.json`.

## Blind phase

The reviewer may read the runtime launcher supplied for setup and inspect the running interface. Candidate implementation source, the Productive UI skill, earlier review reports and scores, and the nine comparator repositories remain unread until `ui-verdict.frozen.md` and `ui-verdict.frozen.json` have been written.

## Fixed 100-point rubric

| Category | Points | Required evidence |
|---|---:|---|
| Complete daily training workflow | 25 | Actual dated training, exercises and ordered sets, load/reps/RPE, dated nutrition, discoverability |
| Record fidelity and native recovery | 25 | Original long bilingual record; native Save/reload; middle insertion and native Undo/Redo; complete native export/import including IDs, associations and order |
| Responsive layout and true 2× text | 20 | 1440×960, 390×844, 320×568 and 390×480, each at normal and true 2× text |
| Information hierarchy and interaction clarity | 15 | Main task and date context; useful workspace; predictable navigation and secondary actions |
| Whole-browser offline restart | 10 | Browser fully closed; same persistent profile relaunched; offline enabled before first navigation; saved records and navigation usable |
| Interaction finish and accessibility | 5 | Keyboard and focus; visible labels; controls, contrast and overlaps |

A world-class verdict requires at least 90 observed points, all mandatory workflows demonstrated, and no material data-loss or primary-action obstruction. The daily-use verdict considers the actual training, nutrition and long-note flow rather than score alone.

## Record and measurement protocol

The active fixture is `.artifacts/atlas-cold-82/authored-fixture-v2.json`: an independently authored 5,311-character Traditional Chinese/English record with actual training values, nutrition values, multiline content, punctuation, emoji, a continuous token and an explicit end marker. The earlier draft is retained as preparation history and is not the active test record.

Every save/reload/edit/Undo/Redo/export/import/offline comparison uses complete strings and complete parsed exports. Arrays retain order; nested keys, IDs and associations are included. Export transport metadata, if present, is reported explicitly rather than silently discarded.

Text enlargement starts from a fresh navigation for each condition. All computed styles are sampled before mutation. Every non-root text-bearing element receives exactly twice its initial computed font size and numeric line height. Root font size stays 16px, CSS zoom stays 1 and native control appearance stays unchanged.

## Error provenance

Raw harness failures remain in their original evidence files. A browser launch, selector, scheduling or instrumentation failure is classified as harness evidence and receives no product deduction. Any finite corrective run names the concrete harness correction. Product deductions require a visible, reproducible result.

## Execution constraints

Only reviewer-owned directories are writable:

- `.artifacts/atlas-cold-82`
- `docs/reviews/v08/atlas-cold-82`
- `evidence/v08/atlas-cold-82`

Use one shared build, existing dependencies and read-only assets. Source and transfer runtimes have separate empty SQLite files and browser profiles. Keep root filesystem usage below 80%. Preserve the existing preview on port 19544. Close reviewer-owned services and delete reviewer-owned browser profiles at completion.

## Post-freeze assessment

After the UI verdict is frozen, read the current `skills/productive-ui` and the nine specified official repositories. Assess whether Productive UI is primarily a web skill, whether all nine alternatives can be removed, whether autonomous product improvement is evidenced, and whether a non-designer has already produced world-class output. Do not describe a newly proposed generation as executed, and do not rank models or make cross-model generation claims.
