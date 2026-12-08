# Running the independent product

Final reviewed app: .artifacts/sole-skill-cold-240/v4/index.html

From the repository root:

```sh
/home/nvidia/ping/markword/.venv/bin/python -m http.server 24724 --bind 127.0.0.1 --directory .artifacts/sole-skill-cold-240
```

Open http://127.0.0.1:24724/v4/ in Chrome. Stop that server when finished.

The app loads the eight fictional tools from ../fixture.json on first entry. It stores work on this browser/device and includes an offline app shell. Use 資料 → 匯出此裝置資料與草稿 for the full native workspace file, and 資料 → 還原資料 to import it. The import confirmation explicitly replaces the current workspace.

## Preserved versions

- v1: original working render and first ordinary task run.
- v2: recovered vertical space, direct record actions, bounded editor scrolling, lower DOM churn for native Undo, stronger placeholder contrast.
- v3: row accessible name supplied by complete native content.
- v4: final touch-target correction after observing the post-export state.

All versions reference the same generated ../brand/design-system.css and ../fixture.json. Keep the parent brand folder and fixture with the version folders.

The final source is not a build output requiring framework installation. The test runners use the repository's installed Playwright, axe and package scripts. Full native task evidence is in evidence/v08/sole-skill-cold-240/v2-run1/, supplemental Undo/focus evidence in v2-supplement/, and final targeted verification in v4-targeted/.

No external photographs or visual assets are required. The mark is native text/CSS, and the generated material system is recorded in the experiment's brand/ directory.
