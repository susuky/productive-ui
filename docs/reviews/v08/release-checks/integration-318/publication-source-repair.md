# Complete the published six-product source

## Observed publication defect

The first direct HTTP comparison of release `ac4e52d73f051739660d4f0d8d40d1c0583f7c00` requested 273 public resources. It found 255 exact responses and 18 URL mismatches. Those mismatches were 11 distinct runtime files, including repeated cache-versioned and unversioned URLs. Every response had HTTP 200; the mismatched response bodies were older published source.

The 26 sitemap entries, 21 current matched case views, current page assets, two new applications, the six maintained applications, selected archive browser files and fixed-revision replay material were included. The first results are retained without rewriting:

- [273 original HTTP observations](../../../../../evidence/v08/release-checks/integration-318/public-http-navigation-release.json)
- [Original request manifest](../../../../../evidence/v08/release-checks/integration-318/public-http-navigation-release.manifest.json)
- [Published Git source versus all 71 candidate runtime files](../../../../../evidence/v08/release-checks/integration-318/public-source-first-comparison.json)

## Cause and repair

The promotion script selected the 319 iteration's changed-file list. Eleven files were unchanged between its before and after candidates, but contained earlier candidate improvements that had not reached the maintained main-branch paths. The prepared preview used the complete 71-file candidate; the published source omitted these inherited improvements.

The repair copies all 11 missing files directly from the already tested, frozen 319 source. All 71 maintained runtime paths then equal that full candidate. Each corrected working-tree file was equal to its published Git version before replacement, so unrelated working edits were preserved. The promotion script now selects the full runtime inventory, including unchanged dependencies.

- [Exact repair diff](../../../../../evidence/v08/release-checks/integration-318/publication-source-repair.patch)
- [Frozen complete source](../../interface-refinement-319/source/after/)
- [319 native before/after and behavior evidence](../../interface-refinement-319/README.md)
- [Public response comparison program](verify-publication-http.py)

This repair publishes the existing tested implementation. The original HTTP failure, original source-selection manifest and prior Git revisions remain available. It does not introduce a new visual candidate or reassign any independent review score.
