# Canonical entry proposal

These are integration changes for the root agent. They have not been applied in this delivery.

| Existing publication | Proposed integration |
|---|---|
| `docs/studies/current-input/index.html`, the `Use current 借光` link | Change `../plain-brief-gear/refinement-10/app/` to `../plain-brief-gear/refinement-11/app/`. Preserve the explicitly historical first-delivery links. |
| `docs/demo/demo.js` | Copy `docs/studies/stillwork/refinement-29/demo/demo.js`. |
| `docs/demo/v08.css` | Copy `docs/studies/stillwork/refinement-29/demo/v08.css`. |
| `docs/demo/index.html` | Copy `docs/studies/stillwork/refinement-29/demo/index.html`; this selects the v29 asset queries. |
| `docs/demo/sw.js` | Copy `docs/studies/stillwork/refinement-29/demo/sw.js`; the existing cache naming sequence advances to 29. |

The four current `docs/demo` files and `finish.css` were compared directly with the frozen Stillwork 28 originals and were equal when this proposal was prepared. `finish.css` and the font assets have no changes. The current site already links to `demo/?scene=inbox&mode=after`, so its main entry and site script can retain their existing URL. The versioned Stillwork 29 tree is an independently operable snapshot.

Gear retains its existing local storage key and native backup format. Stillwork retains its existing local storage key and workspace schema. Publication under the same site origin therefore continues using the existing records. The full input/transfer observations are linked from the implementation report.

The root agent can review and publish only the paths in `evidence/v08/ordinary-refinement-30/public-manifest.json`, then apply these five canonical integration changes in its own publication commit. The delivery does not modify the main index, catalogue, README, skill, original sealed review, or original product iterations.
