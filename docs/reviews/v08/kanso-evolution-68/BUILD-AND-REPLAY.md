# Build and replay Kanso evolution 68

All commands below run from `/home/nvidia/ping/productive-ui`.

## Frozen review build

`/home/nvidia/ping/productive-ui/.artifacts/kanso-evolution-68/dist-final` is the build-05 candidate. Its source is `/home/nvidia/ping/productive-ui/.artifacts/kanso-evolution-68/candidate`. The unchanged copied source is `/home/nvidia/ping/productive-ui/.artifacts/kanso-evolution-68/source-before`.

The isolated candidate links the existing Kanso `node_modules`; it does not change dependencies. To rebuild the candidate:

```bash
npm --prefix .artifacts/kanso-evolution-68/candidate run build
```

This writes `candidate/dist`. Keep `dist-final` frozen for the supplied evidence.

## Start a fresh review account

The following workspace path is reserved for root's review and has not been created. The launcher creates an empty isolated database with seeding disabled. It serves the supplied dist and the existing review42 backend. Both comparison arms use that same backend. Ports 22668–22675 were owned by this replay and are released at completion.

```bash
/home/nvidia/ping/markword/.venv/bin/python \
  docs/reviews/v08/kanso-refinement-42/start-review-runtime.py \
  --workspace /home/nvidia/ping/productive-ui/.artifacts/kanso-evolution-68/rootreview-empty \
  --port 22668 \
  --preview 22669 \
  --dist /home/nvidia/ping/productive-ui/.artifacts/kanso-evolution-68/dist-final
```

Open `http://127.0.0.1:22668/`. Import `evidence/v08/kanso-evolution-68/kanso-native-source-final.zip` through Settings → 匯入檔案. This is the complete sealed61 native source, including all three full notes, multilingual titles, notebook, tags, revisions and the internal link. It includes the sealed61 first-note final1602-character body. The companion original and expected JSON files preserve the complete authored text, not excerpts.

For the frozen before frontend use `.artifacts/kanso-refinement-59/dist-integrated-actual` and another new workspace path. Do not reuse a profile across dist changes when checking offline packaging.

## Run the complete before/after replay

```bash
/home/nvidia/ping/markword/.venv/bin/python -u \
  docs/reviews/v08/kanso-evolution-68/replay.py \
  --run root-replay-01 \
  --port 22668
```

The name must be new. The command uses ports `--port` through `--port+7`, four isolated empty runtime data folders and four persistent browser profiles under `.artifacts/kanso-evolution-68/<run>`. It fails if a requested port is listening. It uses the installed Chrome executable and Playwright package. Native browser control was unavailable in this Chat context, and ll1 had no installed browser plugin; the fallback is recorded in the report.

Output is written to `evidence/v08/kanso-evolution-68/<run>`. `verification.json` records the final outcome, geometry and workflow results. Each export has the full ZIP and extracted `workspace.json`. Recursive comparisons retain all differing paths and values, with only export time and source origin classified as envelope changes. All other ZIP entries are compared directly. No digest or integrity mechanism is introduced.

Every create, edit, move, import, export, offline download and continuation uses the native UI. Read-only API requests observe empty state, saved tags and location. The script never injects a database or modifies the actual Kanso source/account. It closes each browser context and its owned runtime process groups in a `finally` block.

## Merge scope

Use `evidence/v08/kanso-evolution-68/source.patch` against the exact copied `source-before`. The portable `source-before/` and `source-after/` folders under the same evidence directory contain only the five affected paths. `DocumentTags.tsx` is new and exists only in `source-after`.

| Path | Change |
| --- | --- |
| `src/App.tsx` | Toolbar tag entry, existing tools menu, full context passed to the tab picker |
| `src/components/DocumentTags.tsx` | New chip authoring component using the existing string-array data model |
| `src/components/WorkspaceNavigation.tsx` | Intrinsic virtual row sizing and full context disclosure |
| `src/components/NoteTabs.tsx` | Labeled existing note picker and full notebook/note context |
| `src/workspace-modern.css` | Daily writing hierarchy, wrapping, responsive title cap and popover presentation |

`exact-touched-paths.json` and `source-scope.json` record the comparison. SearchPanel, RecordProperties, editorClipboard, ReferenceBlocks and KnowledgeDesk remain byte-identical to the copied current source. Preserve concurrent actual-project work when integrating. No integration, commit or deployment was performed by this task.

## Expanded-state snapshots

The final native data and geometry run is `native-final-04`. The authoritative expanded-tag/title snapshots are `controls-final-05`. They begin each expanded state from a fresh native page and apply one 2× enlargement. This avoids recapturing already enlarged paragraph measurements after a React DOM update. The full replay now uses this same corrected sequence.

```bash
/home/nvidia/ping/markword/.venv/bin/python -u docs/reviews/v08/kanso-evolution-68/replay-controls.py --run controls-review-01 --port 22668
```

The targeted control replay also exports the cancelled UI edits and compares every field and ZIP entry to the source archive.
