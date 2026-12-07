# Publication evolution 217

## Ready for root review

The helper adds the deployed integration-213 Atlas and Kanso pairs to the existing case viewer and gallery. Its editable inputs are in [publication-inputs.json](publication-inputs.json); its implementation is [promote_cases.py](promote_cases.py).

The prepared manifest remains bound to **Atlas index-D3Ba9NyV.js** and **Kanso index-Blfb4OIZ.js**. Root can update the input paths and module after a later implementation completes its own native replay and deployment.

## Run

From the Productive UI repository:

```bash
python3 -m py_compile docs/reviews/v08/publication-evolution-217/promote_cases.py
python3 docs/reviews/v08/publication-evolution-217/promote_cases.py
```

The default run writes the proposed text diff and exact source-to-destination image list to:

- `evidence/v08/publication-evolution-217/proposed.patch`
- `evidence/v08/publication-evolution-217/planned-files.json`

After reviewing that diff and the paired images, apply the same inputs:

```bash
python3 docs/reviews/v08/publication-evolution-217/promote_cases.py --apply
```

The apply run first copies the four existing publication files into `evidence/v08/publication-evolution-217/before/`, then writes the reviewed text and copies the eight original PNGs. It records the exact input manifest and applied file list beside the preview.

## Publication changes

| Existing file | Change |
| --- | --- |
| `docs/cases/product-data.js` | Prepend two views per product and add a currentPublication object to Atlas and Kanso. |
| `docs/cases/products.js` | Select the current defaults and apply current metadata only when its matching new view is selected. |
| `docs/cases/index.html` | Update the initial Atlas view, existing findings/evidence elements and the two no-script report links. |
| `docs/work/index.html` | Point the existing Atlas and Kanso posters at their new original desktop images and update dimensions/alt text. |

Two new case directories contain four images, a concise README and a paired-view record each:

- `docs/cases/products/training-atlas/v08/iteration-213/`
- `docs/cases/products/kanso/v08/iteration-213/`

The initial data has 230 Atlas views and 221 Kanso views. Their objects, historical metadata, reports and scores remain attached to their existing views. The new publication reports its own replay and deployment status with an unassigned independent UI score. An existing evidence link opens the preceding publication. The current viewer layout and gallery card structure remain in place.

## Exact source selection

Atlas uses the original integration-213 before-home desktop/390 images and the final atlas-native-final after-home desktop/390 images. The pair is 1440 × 900 and 390 × 844, with the same original 91-record native workspace and theme.

Kanso uses the settled kanso-native-clean before/after captures at 1440 × 1000 and 390 × 844. Its visible-row statement uses the observed **unobscured** full rows: 7 → 7 and 4 → 6. The 320 px view is outside this four-image publication.

The Atlas public-browser record confirms its public asset entry. Kanso's supplied browser record operates the actual service at localhost; its evidence link is labeled **Actual-service browser verification**.

## Input requirements

Both products require a complete native-proof record whose entry matches the configured module, a deployment receipt for that module, and a successful served-browser record with the exact entry loaded and no page errors. Kanso additionally requires the complete settled-capture record. PNG dimensions supply the published width and height; paired frames must match.

The helper reads only the four publication sources, the configured evidence and the configured image pairs. Application, Git, backend, environment and database work remains with root.

## Static verification completed

The file-tool readback confirms the saved helper and valid JSON input. The existing renderer has exactly one render anchor and two default-view anchors. Every targeted case element occurs once; the existing no-script index and each targeted gallery card occur once. The manifest selects two products and eight original images.

Root runs the Python syntax check, preview, apply, original project checks and rendered desktop/phone verification. Check one current view and one historical view per product so report and review metadata follow the selected image.
