# Morrow195 source manifest

Final entry: [refinement3](../../../studies/morrow-press/refinement-3/index.html). Preserved intermediate: [refinement2](../../../studies/morrow-press/refinement-2/index.html). Frozen original: [refinement1](../../../studies/morrow-press/refinement-1/index.html).

| Frozen entry | File | Bytes | Change from preceding version |
|---|---|---:|---|
| refinement-2 | app.js | 14670 | Changed |
| refinement-2 | index.html | 7176 | Changed |
| refinement-2 | styles.css | 17449 | Changed |
| refinement-2 | seed.json | 9900 | Exact original seed |
| refinement-2 | sw.js | 504 | Changed |
| refinement-3 | app.js | 16289 | Changed |
| refinement-3 | index.html | 7413 | Changed |
| refinement-3 | styles.css | 17687 | Changed |
| refinement-3 | seed.json | 9900 | Exact original seed |
| refinement-3 | sw.js | 504 | Changed |

Only app.js, index.html, styles.css and sw.js differ in each new version. seed.json remains byte-for-byte unchanged. Native format version1 and storage key morrow-press-v1 remain unchanged. Service-worker namespaces advance to morrow-press-refinement-2 and morrow-press-refinement-3.

## Complete preimages and patches

- [1→2 exact source patch](source.patch); full five-file pre/postimages under evidence/v08/morrow-evolution-195/source-before and source-after.
- [2→3 exact source patch](source-2-to-3.patch); all five refinement2 files under evidence/v08/morrow-evolution-195/refinement2-source-preserved and all five final3 files under refinement3-source.
- [Machine-readable exact paths and byte counts](../../../../evidence/v08/morrow-evolution-195/source-manifest.json).
- All seven input fixtures under evidence/v08/morrow-evolution-195/fixtures are complete copies of the original194 files, including both original SVGs and both actually broken workspaces.

## Behavioral scope

Refinement2 uses workspace artworks for native choices, retains unchanged associations during Details edits, makes the observed missing reference operable for explicit selection, and lets search/filter controls grow with text. Refinement3 adds native SVG selection beside that same Artwork control. File contents stay staged until Apply; closing or Escape leaves the entire workspace unchanged. Existing filenames become native artwork keys; duplicate filenames receive a readable numeric suffix. Original SVG text is preserved without serialization or replacement. Existing format, job fields, saved/pending model, seed content and storage key remain.
