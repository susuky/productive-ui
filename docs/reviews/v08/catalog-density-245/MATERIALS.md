# Material preview and print-workbench query

## Rendered result

The supplied `layout` now controls the actual list/detail workspace. Selected-record metadata inherits the already readable selection foreground inside that record, while unselected metadata keeps its existing muted role.

The same complete cold242 pickup inputs were generated before and after. The native browser checked both layouts at **1440 × 960** and **390 × 960**, giving eight matched states. All supplied record text and form values remained equal. All eight states had zero horizontal overflow and zero page errors.

| Same content | Before | After |
|---|---|---|
| Desktop split | 840 px + 384 px columns | Same |
| Desktop stack | Still 840 px + 384 px columns | One 1,280 px column; detail follows the complete list |
| Phone split / stack | One 358 px column | Same narrow composition; supplied layout value retained |
| Selected metadata | rgb(85, 111, 103), one axe color-contrast violation in each state | rgb(23, 60, 53), zero axe color-contrast violations in each state |

The original contrast finding and all original screenshots remain available. The reviewer's original Skill and product scores remain sealed.

## Print query

Cold242's ordinary `print production workbench` query produced no results. The catalogue already contained applicable technical and industrial directions; their task vocabulary omitted these words. Ink Lab now declares print, production and workbench; Carbon Workshop declares production and workbench; Signal Red declares print.

The same real CLI query now selects Ink Lab with all three words matched and no unmatched terms. The complete outputs are retained beside the earlier empty result. `operations compact` and `editorial --density airy` were also repeated as controls; their ranked results and non-keyword fields remain unchanged.

## Source and native evidence

- [Exact material patch](material-preview.patch)
- [Exact catalogue vocabulary patch](print-workbench.patch)
- [Original generation commands](../../../../evidence/v08/catalog-density-245/materials/generation-runs.json)
- [Eight rendered states and complete native observations](../../../../evidence/v08/catalog-density-245/materials/rendered-results.json)
- [Original screenshots, axe output and both authored intents](../../../../evidence/v08/catalog-density-245/materials/)
- [Complete generated before/after sources](../../../../evidence/v08/catalog-density-245/materials/source/)
- [Print query and both controls, before and after](../../../../evidence/v08/catalog-density-245/print-workbench/)
- [Native browser runner](native-material-check.mjs)

Run `node docs/reviews/v08/catalog-density-245/native-material-check.mjs` from this repository with its Playwright and axe dependencies installed. The archived runner uses the archived generated sources. Its executable Chrome path and original loopback port are explicit in the runner. The first run used the identical generated files in the original working directory; that runner is also retained as `materials/native-material-check-original.mjs`.

These changes affect the layout contract and selected-state readability. The original material preview remains a material demonstration; its generic form and composition copy are visible in the retained images and are addressed separately by subsequent product-content work.
