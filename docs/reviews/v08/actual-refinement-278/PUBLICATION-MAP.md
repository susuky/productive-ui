# Publication map — 278

## Public review material

| Material | Exact scope |
| --- | --- |
| Scoped source overlay | `docs/reviews/v08/actual-refinement-278/atlas.patch`, `kanso.patch`, `278-scoped.patch`, `source-map.json`, `source-map.tsv` |
| Review pages | `HANDOFF.md`, `SOURCE-BUILD-LINKAGE.md`, `REVIEWER-START.md`, `gallery.html`, `gallery-pairs.json`, this map |
| Native images and UI states | `evidence/v08/actual-refinement-278/captures/` — complete untouched PNGs and their text states, including retained first failures |
| Complete synthetic starting inputs | Entire `evidence/v08/actual-refinement-278/inputs/`: original 91-record/12-note inputs, 264 intermediate outputs, and 264 final 108-record/14-note outputs |
| Complete synthetic native replay outputs | `downloads/before-pending61.atlas`, `candidate-pending61.atlas`, `candidate-complete.zip`, `fresh-next-edit.atlas`, `fresh-next-edit.zip` |
| Original synthetic file exports | Named `atlas-original-*`, `kanso-original-*`, `offline-*`, `fresh-*` files under downloads, plus `original-unsaved-draft-attachment.txt` |
| Native proof receipts | The four candidate/final comparison JSONs; native, offline, and fresh originals byte-comparison JSONs; draft-file proof; two-record and fresh-next-edit JSONs; final target geometry; patch-check JSON/log; final build result JSON/logs; training-save-tests-final.log; cleanup.json |

Public overlay means the scoped patches above. The complete fixture content and original attachments remain present; no shortened screenshot dataset is supplied.

## Keep local

| Material | Local-only scope |
| --- | --- |
| Complete source/frontend packages | `.artifacts/actual-refinement-278/frozen/atlas278-source-dist.tar.gz` and `kanso278-source-dist.tar.gz` |
| Full source, frontend, and full-file overlays | All source/dist directories, `overlay/`, `patch-check/`, media/dependency links, and private build caches under `.artifacts/actual-refinement-278` |
| Full preimages | `evidence/v08/actual-refinement-278/preimages/` |
| Runtime and authentication | Entire `.artifacts/actual-refinement-278/private/`, including databases, attachment stores, backup stores, access-private.json, browser profiles, caches, and temporary files |
| Execution infrastructure | Worker, private launch/build/package helpers, all raw runner code/results, Chrome/runtime logs, runtime-events.jsonl, and native-N download working directories |

The source-map paths identify local review sources as well as public patch artifacts. Root selects and performs public integration. No publication, deployment, commit, or push was performed by this task.
