# Final release gates — exact existing commands

Working directory: /home/nvidia/ping/productive-ui. Execute children through the existing owned controller. This file creates no controller or runtime.

## Independent Skill and maintained-link gate

~~~sh
python3 scripts/check.py
~~~

The shipping 496 source passed this normal check with exit 0. Its exact receipt and first full log are evidence/v08/skill-replay-496/PROJECT-CHECK.json and PROJECT-CHECK.log. The earlier 486, 489 and 494 source checks remain historical. Existing archived-snapshot broken-relative-link warnings remain in their original logs; the selected current/scoped pages use their final link gates below.

The exact current shipping receipt is evidence/v08/skill-replay-496/SHIPPING.json: 68 complete source files and 799,148 bytes, with one capture helper changed over 494 and 67 unchanged files. The public package contains the original failed replay receipts and the final verified replay.

## After the final gallery and landing edits

Apply 49-integrate-selected-products.mjs with the completed FINAL-PRODUCT-SELECTION.json, then 37-promote-selected-landing.mjs and 52-update-selected-public-text.mjs. Complete the final source-specific review additions before the final link gate.

Run the normal syntax checks for the changed maintained JavaScript:

~~~sh
node --check docs/site.js
node --check docs/cases/product-data.js
node --check docs/cases/products.js
node --check scripts/render-product-studies.mjs
node --check skills/productive-ui/scripts/together-image.mjs
python3 scripts/check.py
~~~

Use the normal current-case renderer against a source docs server owned by the same controller. The exact server command is python3 -m http.server 30120 --bind 127.0.0.1 --directory docs; first observe that the port is free, start it as an owned child, and close/drain that child after the renderer:

~~~sh
node scripts/render-case-index.mjs \
  http://127.0.0.1:30120 \
  docs/reviews/v08/release-checks/current-refinements-456/50-render
~~~

This existing renderer writes docs/cases/index.html and the current static product studies, and records its JavaScript/no-JavaScript observations in 50-render/static-case-render.json.

## Target only newly integrated gallery views

The local full-view proof already exists at evidence/v08/release-checks/current-refinements-456/16-maintained-gates.json, followed by the 18-view result at 28-new-history-viewer/results.json. scripts/verify-products.mjs traverses every view in the dataset. Keep those completed local results and operate the explicitly added views with the existing targeted runner:

~~~sh
python3 docs/reviews/v08/release-checks/current-refinements-456/38-run-targeted-views.py \
  38 docs/reviews/v08/release-checks/current-refinements-456/TARGETED-VIEWS-FINAL.json
~~~

The runner checks X456 and ports 30120–30139 before starting its owned display/server children, uses headed Chrome, and closes them in its finalizer. It also invokes the existing 25-refresh-scoped-pages.py for tag 38. Do not separately invoke that refresh with tag 38 before this command.

The browser check verifies every queued view's source publication, image, mode switching, reload, report and evidence links, geometry and current defaults. The completed 559-view and later 18-view runs are outside this queue.

## Prospective public Pages and final selected pages

The existing complete build is retained at .artifacts/current-refinements-456/built-site/productive-ui; its source snapshot is .artifacts/current-refinements-456/scoped-source. The targeted refresh reuses scripts/build-pages.py's exact runtime/archive discovery and transformations while copying only changed selected files. It creates no duplicate complete site tree.

After the refresh, check the actual prospective public source:

~~~sh
python3 .artifacts/current-refinements-456/scoped-source/scripts/check.py
python3 docs/reviews/v08/release-checks/current-refinements-456/39-run-selected-pages.py 39
~~~

39 runs the actual built /productive-ui/ studies and home at 1440, 390 and 320 px, each with JavaScript and with page JavaScript disabled. It checks selected-source images, canonical/robots, static content, visible/structured citation equality, cell text, all three home stages, copied install command, cited metric in the first viewport and retained explicit legacy work URLs. Its own tag-39 refresh is part of the wrapper.

The standard full builder command is python3 scripts/build-pages.py --destination NEW_DESTINATION --revision main. The existing retained full build plus targeted refresh supplies this local release; no second full site copy is needed.

## Required remote workflow results and public install

The normal scoped main commit/push triggers these existing workflows:

| Workflow file | Workflow name | Required observed result |
| --- | --- | --- |
| .github/workflows/check.yml | Check | Success; its normal npm test includes the standard full product verifier |
| .github/workflows/pages.yml | Publish site | Successful build and deploy; its existing test-build-pages.py and build-pages.py steps pass |
| .github/workflows/publish-skill.yml | Publish install branch | Success; normal branch update to skill |

The install workflow's owner is skills/productive-ui. It copies that directory and the existing repository license to the install branch. After the workflows complete, perform the real public install from susuky/productive-ui#skill into a new isolated installation location and compare the complete installed 68 files directly against FINAL-SKILL496-INPUT.json. Observe the public home, selected studies, images, robots/sitemap and source URLs through actual HTTP responses.

Preserve the exact staged file list and staged diff, normal push result, workflow run identities, actual install result and public HTTP receipts. Current product/source verdicts and archived first failures retain their original association.
