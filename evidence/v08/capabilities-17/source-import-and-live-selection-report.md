# Source import and live selection — completed capability work

Owner: independent reviewer/build agent `ordinary_pottery_cold_16`  
Dedicated task: `8a5a9998107d4a47ba81199ade7ee247`  
Project: `/home/nvidia/ping/productive-ui`  
First recorded setup: 2026-12-05 06:32:20 UTC  
Freeze time and complete file inventory: `source-import-and-live-selection-freeze.json`

## Delivered package files

| File | Implemented behavior |
| --- | --- |
| `skills/productive-ui/scripts/read-diagram.py` | Portable stdlib Python extraction of ordinary/compressed draw.io pages and common embedded SVG/PNG diagram data. |
| `skills/productive-ui/references/diagram-import.md` | Explicit page selection, source semantics, content-change ledger, destination composition and actual export inspection. |
| `skills/productive-ui/scripts/select-design.mjs` | Temporary browser element picker, real CSS variants, Original/Accept/Cancel, concrete DOM result and cleanup API. |
| `skills/productive-ui/references/live-design.md` | Joint design choice when requested, agent source mapping/editing, reload and retained work. |

No core Skill or other chapter was edited. Root owns integration, package validation, commit and publication.

The existing installation command remains:

```sh
npx skills add "susuky/productive-ui#skill" --skill productive-ui
```

These changes are workspace additions for root to integrate into that branch. No extra installed Skill, server, framework or library is required by the two package scripts. The diagram reader uses Python's standard library; the browser helper runs in the existing page/tool environment.

## 1. Existing multi-page diagram → document and slides

Original fixture: `docs/studies/source-import/source/workshop.drawio`. It is an original two-page repair-workshop handoff drawing with explicit ownership groups and two recovery loops.

The extractor ran on ordinary and compressed mxfile, a bare mxGraphModel, embedded SVG and PNG tEXt/zTXt/iTXt fixtures. It retains source IDs, raw/readable labels, edge endpoints/arrows, parent/ancestor/group membership, wrapper properties, hidden ancestry, attached edge labels and useful geometry. Multi-page selection is explicit; names that match several pages produce an ambiguity error. Page IDs remain local to their page.

Actual commands:

```sh
python3 skills/productive-ui/scripts/read-diagram.py docs/studies/source-import/source/workshop.drawio --list
python3 skills/productive-ui/scripts/read-diagram.py docs/studies/source-import/source/workshop.drawio --page id:intake --output intake.json
python3 skills/productive-ui/scripts/read-diagram.py docs/studies/source-import/source/workshop.drawio --page 0 --page 1 --output selected.json
python3 skills/productive-ui/scripts/read-diagram.py docs/studies/source-import/source/workshop.drawio.svg --page all --output all-pages.json
```

The replay rendered labels and relationships from the extracted JSON into two document SVGs, a document HTML page and two 1600×900 SVG/PNG slides. A fixture-specific coordinate map supplies the composition; it is not a new general layout engine.

All 11 task nodes, 11 directed relationships and 4 responsibility groups remain, with the original labels, endpoints and ownership. Both pages remain separate. The content-change ledger records presentation changes and zero semantic omissions/renames/merges/invented relationships.

The document was inspected at 800px graphic width and both slides at 1600×900. The first intake-slide rendering put Read request across a return connector; the label positions were corrected. Original screenshots remain. The final document and slides were visually inspected after that correction.

The public study route, images and actual downloads were operated. The original-source download was read by the installed extractor and returned both expected page IDs and task node IDs. The offered intake PNG downloaded as an actual 1600×900 file.

**Validation:** 18 recorded CLI cases passed; the extractor also ran under `/usr/bin/python3`. Invalid compression, missing embedded diagram data, ambiguous page names and a missing requested page returned actual error messages. Semantic cases include nested/hidden groups, wrapped HTML labels, attached edge labels, reverse arrows, a free endpoint point and a missing referenced endpoint warning.

**Native editor limitation:** official `embed.diagrams.net` returned HTTP 403 in the host and Chromium; standard `app.diagrams.net` also returned HTTP 403. No editor init/load event occurred. Native edit → Undo → Save was not executed. The native-host HTML and the actual opening probe remain, together with the requests, responses and screenshots. The original editable file is retained and downloadable.

The embedded format fixtures display the reflowed intake preview while their metadata preserves both original source pages and original geometry. The destination document/slide SVGs contain the new geometry. This distinction is explicit in the content-change ledger and study README.

## 2. Visible selection → variants → accepted source → reload

A working original local app at `docs/studies/live-selection/app/` contains three editable handoffs, search, Save and locally retained drafts.

The final replay performed these operations through visible controls:

1. Entered an 893-character note, saved and reloaded it.
2. Extended it to a 1,057-character draft, searched another record and returned.
3. Clicked the visible `#workspace` padding to select the actual container.
4. Previewed List + editor: queue left, editor right, 350px note height.
5. Returned to Original with all input retained.
6. Previewed Focus first: editor left, compact queue right, more actual writing width.
7. Pressed Accept and retained the exact selection/CSS decision.
8. Paused for the agent to inspect the known HTML/CSS mapping; the existing worker then performed an ordinary fixed-path file edit to `app/style.css`.
9. Removed overlay, marker and preview stylesheet; hard-reloaded the real source and restored normal cache behavior.
10. Verified all three records, form values and the 1,057-character draft survived.
11. Searched, switched records, returned, saved the draft and performed an ordinary reload.
12. Operated the actual open picker at 320×480, changed its real row order and cancelled; used keyboard Enter to select the Owner input and Escape to clean up.

At 320×480 all seven picker controls were fully visible and center-hit-testable, with 44px control height. The final phone test also checks queue/editor geometry before and after Cancel.

The helper exposes `window.__puiDesign.getState()`, `preview(id)`, `original()`, `selectParent()`, `pickAgain()`, `accept()`, `cancel()` and `dispose()`. Selection returns selector, shadow-host chain, tag/id/classes, label/name, visible text, bounds and computed styles. Accepted CSS uses `$target`.

Source mapping was the agent's actual source inspection and ordinary editor work. The helper performs no filesystem access or universal AST mapping. Previews preserve the existing DOM/form controls.

**Retained failures and corrections:**

- The first probe measured the outer editor box instead of the writing area; divider padding made that comparison misleading. It now measures the textarea and retains independent layout-order assertions.
- A soft reload reused the static server's cached CSS. The edited file and a fresh browser were correct. The final run hard-reloads after editing, restores normal cache behavior and verifies subsequent ordinary reload.
- A later preview lost to the accepted source's ID selector. Visual inspection caught this despite successful control hit tests. Preview now uses the real selected selector plus its temporary marker; the phone test checks the actual applied row order.

Final successful replay finished **2026-12-05 06:58:32.675 UTC** on Node 24.15.0 / Chromium 159.0.8154.6. The diagram/browser export runtime used Python Playwright / Chromium 143.0.7499.4.

## Study routes and evidence

Local routes, all observed HTTP 200:

- `http://127.0.0.1:5840/studies/source-import/`
- `http://127.0.0.1:5840/studies/live-selection/`
- `http://127.0.0.1:5840/studies/live-selection/app/`

Public route entries for root integration:

- `/studies/source-import/`
- `/studies/live-selection/`
- `/studies/live-selection/app/`

Source-import evidence: `evidence/v08/capabilities-17/source-import/`.  
Live-selection evidence: `evidence/v08/capabilities-17/live-selection/`.  
Public routes and downloads: `evidence/v08/capabilities-17/public-routes-and-downloads.json`.

Both studies include English and Traditional Chinese READMEs. The final source-import replay is `replay.py`; the native opening probe is `native-replay.py`; the live app replay is `replay.mjs`. The live replay's stdin `writeback` step is a fixture-specific file edit performed after source inspection. The browser helper itself has no file-writing API.

## Provenance and cleanup

The complete skill-creator instructions and applicable workspace AGENTS.md were read before implementation. A research delegation attempt hit the agent thread limit; this agent completed the work. Official format/API documents informed an original implementation. No third-party code was copied.

All work used the dedicated task, with at most one captured worker live at a time. Failed workers were drained before replacement. All created browser contexts and browsers were closed. The live run's stdin was explicitly closed once, and the replay now pauses stdin itself after the editor command. The final captured runs exited. The existing docs server stayed running.

No whole-repository gate, commit or publication was run. No review16 file, other product source, normal Atlas data or normal Kanso data was changed.

## Official sources actually read

- https://www.drawio.com/docs/reference/file-format/
- https://www.drawio.com/docs/reference/diagram-generation/
- https://www.drawio.com/docs/reference/embed-mode/
- https://www.drawio.com/docs/reference/supported-url-parameters/
- https://github.com/jgraph/drawio/wiki/File-Format
- https://github.com/jgraph/drawio/wiki/Embedding
- https://pillow.readthedocs.io/en/stable/handbook/image-file-formats.html#png
- https://playwright.dev/docs/evaluating
- https://developer.mozilla.org/en-US/docs/Web/API/Event/composedPath
