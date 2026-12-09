# Kanso review 371 — neutral entry

This package contains a fixed Kanso candidate, complete supplied material, the results of two ordinary planning tasks, and a recorded review sequence. Start with the candidate and full input to make a fresh assessment. Sealed review conclusions are in separate files.

## Candidate and material

All paths below are relative to the extracted project root.

| Item | Path |
|---|---|
| Complete supplied package | `.artifacts/kanso-cold-371/complete-input-package.tar.gz` |
| Unpacked supplied package | `.artifacts/kanso-cold-371/bundle/kanso365-review/` |
| Selected source | `.artifacts/kanso-cold-371/bundle/kanso365-review/route-a/candidate/source/` |
| Selected build | `.artifacts/kanso-cold-371/bundle/kanso365-review/route-a/candidate/dist/` |
| Complete starting native workspace | `.artifacts/kanso-cold-371/bundle/kanso365-review/frozen/native/final-native-output.zip` |
| Complete final native workspace | `evidence/v08/kanso-cold-371/downloads/final-native-output.zip` |
| Review procedure and action index | `docs/reviews/v08/kanso-cold-371/REPLAY.md`, `REPLAY-INDEX.md` |
| New work as standalone files | `.artifacts/kanso-cold-371/new-work/` |

The starting input contains 24 notes, 83 complete versions, 18 attachments, six notebooks, three links and one unfinished capture with its file. The final native workspace contains 26 notes, 93 versions, 20 attachments, the same six notebooks and three links, and the continued unfinished capture.

The portable review archive embeds the original supplied tar archive once, avoiding a second copy of the same material. In a newly extracted review folder, unpack that embedded archive before launching:

```sh
mkdir -p .artifacts/kanso-cold-371/bundle
tar -xzf .artifacts/kanso-cold-371/complete-input-package.tar.gz -C .artifacts/kanso-cold-371/bundle
```

The live review workspace already has this bundle unpacked.

## Launch the fixed build

Use a fresh data directory and an empty browser profile for a new evaluation. The existing formal dependency symlink points to `/home/nvidia/ping/kanso/node_modules` and remains read-only. The launcher uses the prebuilt candidate and its native config loader.

```sh
mkdir -p .artifacts/kanso-cold-371/replay-runtime
KANSO_REVIEW_ROOT="$PWD/.artifacts/kanso-cold-371/bundle/kanso365-review" DATA_DIR="$PWD/.artifacts/kanso-cold-371/replay-runtime" node .artifacts/kanso-cold-371/bundle/kanso365-review/tools/review-runtime.mjs route-a 27120
```

Open `http://127.0.0.1:27120` in an empty browser profile. To repeat the review from its full starting point, first export the empty workspace from Settings, then use **匯入檔案** to import the complete starting native workspace. To inspect the two completed planning tasks, import the complete final native workspace into a separate empty account.

The fixed candidate source is unchanged. Build and runtime output should remain in an owned location. Stop the launcher with SIGINT and wait for `REVIEW_RUNTIME_CLOSED`.

## Ordinary review sequence

Read the workshop and reading-group material, including earlier versions and original attachments. Continue the unfinished capture. Write a useful plan with a real attachment, exercise native Undo/Redo, reload, history comparison and restore. Use phone/touch/keyboard and enlarged text. Download the full workspace through the product's offline controls, close the entire browser/server, relaunch offline before the first app navigation, and perform real offline work and native export.

Restore into a genuinely empty account before making a second useful work product. Then restore the combined output into another genuinely empty account. Export each empty account before importing. Preserve all original material.

The exact recorded sequence, first failures, runtime lifecycle and evidence locations are in `REPLAY.md` and `REPLAY-INDEX.md`. The raw actions and screenshots are available independently of the review conclusions.
