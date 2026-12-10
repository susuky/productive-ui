# Refinement 453 — informed author implementation

**Author mode:** informed by the sealed source review 450. The original **85/100** grade and its replacement decisions remain unchanged.

**Target:** `docs/reviews/v08/skill-refinement-453/candidate`. The 445 candidate and all source-cold-450 records remain intact.

## Application and execution status

The author prepared exact source replacements through file APIs. Root owns their application through the already authorized executor and the actual runtime verification. Existing-file API reads did not return the precondition field required by the replacement API, so the frozen author patches are the concrete application records.

Apply in order:

1. `AUTHOR-PATCH-01.json`, replacing operation index **8** with the `operation` in `AUTHOR-PATCH-01-CORRECTION.json`.
2. `AUTHOR-PATCH-02.json`.
3. `AUTHOR-PATCH-03.json`.
4. `AUTHOR-PATCH-04.json`.
5. `AUTHOR-PATCH-05.json`.
6. `AUTHOR-PATCH-06.json`.
7. `AUTHOR-PATCH-07.json` (Taste's place-page command and this order note).

Match each complete `old_text` once in the current in-memory source, then apply `new_text`. The first correction changes one indentation mismatch in the diagram preparation metadata. The frozen original patch is retained.

The author inspected current primary sources, authored the code and references, and checked replacement regions against the inspected baseline in memory. Python, Node, browser, native and live-service execution are recorded by Root. Source-package acquisition itself reports `runtime_status: not_started`.

## Changed candidate files

| File | Concrete change |
|---|---|
| `SKILL.md` | Actual lifecycle state and the next available action determine information weight. A planned-set count does not prematurely complete a session. Task/state resolve conflicting visual recipes. |
| `scripts/material-system.py` | Separate control-boundary ink; first suitable semantic ink reaching 3:1 against adjacent generated surfaces. Text dimensions use rem. Materials are independent of a record preview. Explicit collection/detail mode requires actual fitting records and state meanings. |
| `assets/production.css` | Controls consume `--color-control-border`; text-field minimum size respects the root font size. |
| `scripts/design-catalog.py` | `materialize --preview collection-detail` is opt-in. Add Hallmark structure acquisition and complete maintained Taste/Impeccable project tool-package acquisition. |
| `scripts/diagram-workspace.py` | `prepare --motion` retrieves the canonical template and animation reference in the package-relative asset tree. |
| `scripts/audit-interface.mjs` | Add a focused non-text boundary finding for the existing generated empty, unfocused text field, using current paint helpers. |
| `references/design-systems.md` | Apply shared materials to the actual document, schedule, comparison, spatial object or transaction. Use the record preview only when it fully represents the object. |
| `references/brand-production.md` | Connect Hallmark material to selected task/page structure; complete the Taste page-production route; document independent materials and explicit preview behavior. |
| `references/publication-diagrams.md` | Motion preparation, canonical controller, actual controls, static/reduced-motion state and exported-result operation. |
| `references/stitch-workflow.md` | Route actual output targets into maintained React component, React/Vite data-workspace and shadcn integration recipes, then back into the real product. |
| `references/live-design.md` | Official Impeccable engine/source acquisition, live event handling, structural variants, parameters, accept/discard, resume and permanent-source cleanup. |
| `references/source-auditing.md` | Connect the existing official npm engine installation to the complete live workflow. |
| `references/apple-guidance.md` | Concrete source-capability audit and existing-cache preparation for offline review. |
| `data/apple-guidance.json` | Three current official-source entries: Apple Pay, PKPaymentButton and PayWithApplePayButton; 26 focused entries total. |
| `data/apple-frameworks.json` | Relevant native and cross-platform payment-control implementation routes. |

Long modified reference files also gain compact section links. No new engine or general verification framework is added.

## Prepared inputs

These original inputs are already written outside the installable candidate:

- `inputs/record-intent.json`: complete collection/detail note records and actual state labels for the preview contract.
- `inputs/native-object-intent.json`: a session timeline whose planned sets are recorded while its explicit session state remains in progress. The object retains its own fields and available actions.
- `inputs/live-source-target/index.html` and `package.json`: a standalone working note page with native editing, Save, Restore, draft/saved state and reload persistence. Stable live selections are `#working-note` and `.note-grid`.

The local live input is an integration target. It is ready for engine selection and source persistence operations.

## 1. Syntax and project checks

Run from `/home/nvidia/ping/productive-ui`:

~~~sh
skill453="docs/reviews/v08/skill-refinement-453/candidate"
output453="evidence/v08/skill-refinement-453"
mkdir -p "$output453"
python3 -m py_compile "$skill453/scripts/material-system.py" "$skill453/scripts/design-catalog.py" "$skill453/scripts/diagram-workspace.py"
node --check "$skill453/scripts/audit-interface.mjs"
python3 scripts/check.py
~~~

Expected: the changed source parses. The existing repository check reports its actual findings. Use the official skill-creator validator on this candidate when its helper is resolved in the execution environment; record that invocation separately from the project check.

## 2. Materials without a record template

~~~sh
python3 "$skill453/scripts/design-catalog.py" materialize --style field-notes \
  --intent docs/reviews/v08/skill-refinement-453/inputs/native-object-intent.json \
  --out "$output453/native-object-materials"
~~~

Expected real output: DTCG tokens, CSS, procedural material, production CSS/motion helpers, intent and DESIGN.md. The result reports `preview: null`; no `material-preview.html` is generated. The intent retains the timeline fields, explicit in-progress session and available actions.

Exercise the model condition directly:

~~~sh
python3 "$skill453/scripts/design-catalog.py" materialize --style field-notes \
  --intent docs/reviews/v08/skill-refinement-453/inputs/native-object-intent.json \
  --preview collection-detail --out "$output453/nonrecord-preview-request"
~~~

Expected: a nonzero result identifying the collection/detail record contract. Apply the first command's material to the native product structure. Preserve the actual session lifecycle and operate Add set or Finish through the existing product owner.

## 3. All twelve control defaults

~~~sh
mkdir -p "$output453/materials"
for style453 in field-notes ink-lab clay-shelf night-observatory signal-red coastal-index carbon-workshop botanical-ledger electric-type museum-card cobalt-civic saffron-table
do
  python3 "$skill453/scripts/design-catalog.py" materialize --style "$style453" \
    --intent docs/reviews/v08/skill-refinement-453/inputs/record-intent.json \
    --preview collection-detail --out "$output453/materials/$style453" \
    > "$output453/materials/$style453.json"
done
~~~

Each directory should contain the explicit `material-preview.html` and a `color.control-border` token consumed by its `.pui-control`.

Use Root's existing preview/browser to open each actual output. Open Components, move the pointer away from the field and keep focus on the dialog's Close control. Read the empty field's computed border/fill and dialog background. Confirm the identifying cue reaches 3:1, and inspect its rendered weight. Run the existing `auditInterface` on this operated state; it should have no `control-boundary-contrast` finding for the corrected input.

Then focus the field, enter text, use validation, select the second note, edit its full multiline content and inspect the narrow layout. The material preview edits its local in-memory sample; the real product replay verifies persistence separately.

## 4. Diagram motion asset tree and actual figure

~~~sh
python3 "$skill453/scripts/diagram-workspace.py" catalog sequence
python3 "$skill453/scripts/diagram-workspace.py" prepare --type sequence --motion \
  --out "$output453/tools/diagram-design"
~~~

Expected actual files include:

- `tools/diagram-design/assets/template-motion.html`
- `tools/diagram-design/references/animation.md`
- `tools/diagram-design/scripts/self_check.py`
- The selected type, shared production references, export scripts and licenses.

Start the real figure from the acquired template and preserve its controller:

~~~sh
cp "$output453/tools/diagram-design/assets/template-motion.html" "$output453/motion-sequence.html"
python3 "$output453/tools/diagram-design/scripts/self_check.py" "$output453/motion-sequence.html"
python3 "$output453/tools/diagram-design/scripts/export_svg.py" \
  "$output453/motion-sequence.html" "$output453/motion-sequence.svg" --system-fonts
~~~

Use the selected reference to replace the complete diagram content for the actual sequence under review. Operate Play, Pause, Previous, Next and Replay; inspect the reduced-motion and complete static frame. Open the exported SVG, then make one meaningful content correction and regenerate it.

The repository-level motion verifier is outside this package tree and is not introduced by this repair.

## 5. Hallmark material plus real page structure

~~~sh
python3 "$skill453/scripts/design-catalog.py" structures document
python3 "$skill453/scripts/design-catalog.py" theme --id almanac --structure 02-long-document \
  --out "$output453/hallmark-almanac"
~~~

Expected: the existing material reference, preview, token CSS and license, plus a `structure/` directory containing the selected macrostructure, anatomy, layout, state/responsive and hero/finish references.

Read the actual visitor job and selected structure. Compose the same complete content in two substantively different arrangements, choose the stronger one and operate its primary action. Preserve the theme's material relationships through active content and phone layout.

For another selected structure, use the current ID returned by `structures`:

~~~sh
python3 "$skill453/scripts/design-catalog.py" structure --id 19-map-diagram \
  --out "$output453/hallmark-map-structure"
~~~

## 6. Taste coordinated production kit

~~~sh
python3 "$skill453/scripts/design-catalog.py" production-kit --source taste \
  --out "$output453/tools/taste"
taste453="$PWD/$output453/tools/taste"
node "$taste453/scripts/start.mjs" types --page place
node "$taste453/assets/layout/deal.mjs" --type place --has photo \
  --history "$output453/taste-layout-history.json"
node "$taste453/scripts/start.mjs" deal --page place --trade cafe \
  --history "$output453/taste-history.json"
~~~

Expected: the maintained package tree, including `assets/starter.html`, layout scripts/fragments, type/palette libraries, photograph and motion tools, selected-family references and license. The three Node commands should return real available type/material/layout results.

The coordinated build then uses those returned IDs and the selected recipe to emit its stylesheet, acquire actual licensed imagery, mount the appropriate in-page fragment and implement the real primary action. Run its current page checks against that built output. The source route contains concrete copy/layout/consistency commands and the existing optional finish workflow.

Acquisition or successful catalog commands establish dependency availability. Record the actual page, asset references, action, phone view and chosen motion operation when the production path is executed.

## 7. Impeccable engine and live source operations

Acquire the source/tool package:

~~~sh
python3 "$skill453/scripts/design-catalog.py" production-kit --source impeccable \
  --out "$output453/tools/impeccable-source"
~~~

Reuse an existing official engine installation when it supplies the current commands. To prepare the primary-source version inspected during this authoring:

~~~sh
npm install --prefix "$output453/tools/impeccable" --no-package-lock --ignore-scripts --no-audit --no-fund impeccable@4.13.1
impeccable453="$PWD/$output453/tools/impeccable/node_modules/impeccable/cli/bin/cli.js"
export IMPECCABLE_SKILL_DIR="$PWD/$output453/tools/impeccable-source"
node "$impeccable453" --version
node "$impeccable453" --help
~~~

The official npm entry resolves the platform engine. Read the acquired `reference/live.md` and boot against the prepared local target:

~~~sh
node "$impeccable453" live --allow-missing-context --dev-url --auto-config \
  --target "$PWD/docs/reviews/v08/skill-refinement-453/inputs/live-source-target"
~~~

Use the returned project root and actual page URL. A static target can return file URLs; follow its actual boot result. Service the actual yielded poll:

~~~sh
node "$impeccable453" live-poll
~~~

Select `#working-note` or `.note-grid` and request structural alternatives with the same note, edit controls and saved result. Add a coarse parameter through the returned current schema. Publish the actual variant files and reply using the event ID. Operate:

1. Parameter change and Accept.
2. The returned permanent-source cleanup, including `live-complete --id EVENT_ID` when requested.
3. Application reload, Save note and Restore saved note.
4. A second variation followed by Discard.
5. `live-status`/`live-resume` after an interrupted session.
6. `live-server stop` when finished.

Expected real artifacts: current event/session records, actual accepted source, completed/discarded receipt, persisted chosen design after reload, and still-operable note editing. Keep a returned unexecuted, failed or unavailable step identified by its real status. Other native/framework adapters remain unexecuted until their actual target is operated.

## 8. Stitch current build route

The candidate's existing service connection discovers real tool schemas. The new target table resolves the selected current React, React/Vite dashboard or shadcn recipe.

Use the connected Stitch service to retrieve an actual screen and DESIGN.md, implement the requested target with real data state, revise the same remote node once and retrieve that revised source. Operate the resulting primary action plus a query failure/recovery. Record actual project/node IDs, returned paths and source edits.

This route remains `service_unexecuted` until those connected operations occur. Local source capture retains its own local execution status.

## 9. Apple source audit and offline articles

~~~sh
python3 "$skill453/scripts/apple-guidance.py" apple pay --framework SwiftUI --format json
python3 "$skill453/scripts/apple-guidance.py" --id apple-pay --article \
  --cache-dir "$output453/apple-sources" --format json
python3 "$skill453/scripts/apple-guidance.py" --id native-payment-button --article \
  --cache-dir "$output453/apple-sources" --format json
python3 "$skill453/scripts/apple-guidance.py" --id swiftui-payment-button --framework SwiftUI --article \
  --cache-dir "$output453/apple-sources" --format json
python3 "$skill453/scripts/apple-guidance.py" --id apple-pay --offline --article \
  --cache-dir "$output453/apple-sources" --format json
~~~

Expected: focused source actions, current source article/API metadata, complete cached article files and an offline result identifying saved access and its original read time.

The native source audit uses the actual project's control or payment SDK wrapper and its supported runtime. Keep native rendering and test-checkout operation `unexecuted` until performed. For a requested broad offline corpus, use the documented existing `--limit 250 --article --cache-dir` route and retain the real per-source outcomes.

## Primary authoring sources

- [Taste production workflow](https://github.com/Leonxlnx/taste-skill/blob/main/skills/taste-skill/SKILL.md)
- [Taste material tool](https://github.com/Leonxlnx/taste-skill/blob/main/skills/taste-skill/scripts/start.mjs)
- [Hallmark anatomy](https://github.com/Nutlope/hallmark/blob/main/skills/hallmark/references/anatomy.md)
- [Hallmark macrostructures](https://github.com/Nutlope/hallmark/blob/main/skills/hallmark/references/macrostructures.md)
- [Impeccable package](https://github.com/pbakaus/impeccable/blob/main/package.json)
- [Impeccable npm entry](https://github.com/pbakaus/impeccable/blob/main/cli/bin/cli.js)
- [Impeccable live workflow](https://github.com/pbakaus/impeccable/blob/main/plugin/skills/impeccable/reference/live.md)
- [Impeccable live setup](https://github.com/pbakaus/impeccable/blob/main/plugin/skills/impeccable/reference/live-setup.md)
- [Diagram package self-check](https://github.com/cathrynlavery/diagram-design/blob/main/skills/diagram-design/scripts/self_check.py)
- [Diagram animation](https://github.com/cathrynlavery/diagram-design/blob/main/skills/diagram-design/references/animation.md)
- [Stitch React/Vite route](https://github.com/google-labs-code/stitch-skills/blob/main/plugins/stitch-build/skills/react-vite-dashboard/SKILL.md)
- [Stitch shadcn route](https://github.com/google-labs-code/stitch-skills/blob/main/plugins/stitch-build/skills/shadcn-ui/SKILL.md)
- [Apple Pay HIG](https://developer.apple.com/design/human-interface-guidelines/apple-pay.md)
- [PKPaymentButton](https://developer.apple.com/documentation/passkit/pkpaymentbutton.md)
- [PayWithApplePayButton](https://developer.apple.com/documentation/passkit/paywithapplepaybutton.md)
- [Apple Pay supplied-mark guidance](https://developer.apple.com/apple-pay/marketing/)

## Remaining evidence owner

Root records actual patch application, syntax/project results, the twelve operated control states, native-object behavior, diagram playback/export and any upstream production/live/service operations. The author has started no executor, controller, browser or native runtime. The cold 450 grade is preserved for a later independent assessment.
