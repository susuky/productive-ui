# Authored HTML/SVG inspection — release 86

The installable reader now accepts a directly authored HTML or SVG diagram and uses the existing geometry review. Arbitrary source files can supply a sidecar with real DOM selectors and explicit relationships; new diagrams can use data attributes. The authoring file remains unchanged.

## Operated result

Five actual Chromium regressions passed in 2.906 seconds:

| Input | Result |
| --- | --- |
| Original annotated SVG, four nodes and four transitions | Complete source and original SVG retained; all four routes measured; no findings in the declared checks. |
| The same SVG with deliberate defects | Detected missing endpoint, overlapping nodes, labels outside their nodes and a route through an unrelated node. |
| Unannotated HTML with explicit mapping and a 0.75 CSS transform | HTML nodes and SVG routes measured in the same CSS-pixel coordinates; all relationships retained; no measured findings. |
| Unannotated HTML without a mapping | Partial semantics, with unavailable geometry verdict. |
| A mapping naming a missing element | Partial geometry with the precise unmeasured node and unmatched selector. |

The final rendered SVG and HTML were opened and visually inspected. The publication example preserves Draft → Review → Published and Review → Changes → Review, including its distinct outgoing and returning routes.

## Observed repair during implementation

The first run passed the three HTML cases. Both direct SVG cases extracted the expected records and geometry, then hit Chromium's full-page screenshot timeout. The helper now captures the actual SVG canvas bounds for a direct SVG document. The second complete run passed all five cases. The initial output remains available.

## Source and rerun

- [Installed workflow](https://github.com/susuky/productive-ui/blob/main/skills/productive-ui/references/editorial-diagram.md)
- [Browser adapter](https://github.com/susuky/productive-ui/blob/main/skills/productive-ui/scripts/read-editorial-diagram.mjs)
- [Five browser regressions](https://github.com/susuky/productive-ui/blob/main/scripts/read-editorial-diagram.test.py)
- [Original SVG](https://github.com/susuky/productive-ui/blob/main/scripts/fixtures/diagram-adapters/editorial-publication.svg)
- [HTML source](https://github.com/susuky/productive-ui/blob/main/scripts/fixtures/diagram-adapters/editorial-publication.html) and [explicit mapping](https://github.com/susuky/productive-ui/blob/main/scripts/fixtures/diagram-adapters/editorial-publication.map.json)
- [Final test log](https://github.com/susuky/productive-ui/blob/main/evidence/v08/release-checks/integration-86/editorial-tests-final.log)
- [Original failed run](https://github.com/susuky/productive-ui/blob/main/evidence/v08/release-checks/integration-86/editorial-tests.log)

```sh
python3 scripts/read-editorial-diagram.test.py --output /tmp/pui-editorial-review -v
```

The browser dependency resolves from the repository's existing Playwright. The adapter reuses the current reference, overlap, containment and sampled-route checks. It reports the actual viewport and unmeasured geometry. Visual hierarchy, readability, clipping masks and contrast remain explicit parts of rendered inspection in the workflow.

This implements the authored-source adapter raised by ordinary cold81. Its sealed review and scores remain attached to the original assessed inputs.
