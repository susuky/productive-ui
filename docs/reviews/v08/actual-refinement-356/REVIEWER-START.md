# Kanso 356 — independent reviewer start

Start with the running product and the complete native input. Record your own empty and populated first impressions before opening the author report, comparison gallery, or prior review files.

## Candidate and data

The selected implementation is packaged at `.artifacts/actual-refinement-356/frozen/kanso356-source-dist-tools-config.tar.gz`. It extracts a `candidate/` directory containing the complete source, built dist, launch tools, package manifests and owned Vite configuration. Dependencies are supplied through the source package-lock or a read-only symlink to the installed dependencies on this host.

Use `frozen/native/export-B-after-real-work.zip` for the initial populated review: 20 notes, 59 versions, 14 attachments, 6 notebooks, 3 links, and the pending capture draft with its original file. `restored-B-readback.zip` is the accompanying original native readback.

The terminal author output is `frozen/native/final-native-output-verified.zip`. The full native source used for its final restore is `repair-cold-after-real-work.zip`. Both contain the accumulated writing and attachments from this run. Count their records from workspace.json or through a fresh native export.

The alternative complete Editorial composition is in `kanso356-alternative-editorial-source-dist-tools-config.tar.gz`. The original 344 source/dist/tools/config archive is retained alongside it.

## Launch in an owned copy

Use a new runtime and browser profile in the reviewer's assigned directory and port pair. Keep /home/nvidia/ping/kanso and training-atlas read-only. The commands below assume KANSO_REVIEW_DIR, KANSO_REVIEW_PORT and KANSO_REVIEW_PREVIEW_PORT are already set to the reviewer's owned locations.

```sh
mkdir -p "$KANSO_REVIEW_DIR"
tar -xzf .artifacts/actual-refinement-356/frozen/kanso356-source-dist-tools-config.tar.gz -C "$KANSO_REVIEW_DIR"
cd "$KANSO_REVIEW_DIR/candidate"
ln -s /home/nvidia/ping/kanso/node_modules source/node_modules
DATA_DIR="$KANSO_REVIEW_DIR/runtime" \
KANSO_DIST_DIR="$PWD/dist" \
PORT="$KANSO_REVIEW_PORT" \
PREVIEW_PORT="$KANSO_REVIEW_PREVIEW_PORT" \
APP_ORIGIN="http://127.0.0.1:$KANSO_REVIEW_PORT" \
CODEX_ENABLED=false \
/home/nvidia/.nvm/versions/node/v24.15.0/bin/node tools/launch-kanso.mjs source
```

For another host, install the source dependencies into the owned copy using its package-lock and use a compatible Node 24 runtime. The server launcher takes the source directory as its argument and starts with seed:false.

## Review sequence

1. Open the empty runtime in a new profile. Save its native export before import. The app creates its default workspace and notebook; notes, versions, attachments, links and capture drafts should be zero.
2. Record the empty first impression, import the complete initial native archive, and record the populated first impression.
3. Use actual content at desktop, 390 px, 320 px, root text enlargement 200%, fixed-root text enlargement 200%, and native browser zoom 200%.
4. Write a note and insert a local file from the writing controls. Complete the insertion, download it, undo and redo an edit, create and read versions, use differences and restore, search, and return to the pending draft.
5. Read the original notes and their full histories. Include the 49-block version of 春季修繕課程｜六月工作方案. Preserve the whole input and any first failures.
6. Download the complete workspace, close the entire browser and all owned app servers, set the new browser offline before its first navigation, and continue real work.
7. Restore complete native output into two fresh profiles and empty runtimes. Export native zero before each import, and perform real work between the two restores. Compare all business values and original member bytes directly.
8. Seal your observations and score before reading the author narrative or the earlier review. No author acceptance score is provided.

## Later inspection

The complete design skill used for the implementation is the unchanged 60-file 352/after package in frozen/skill-used. Author decisions, raw browser request/result logs, actual screenshots, native comparisons, failures, and cleanup records are under docs/reviews/v08/actual-refinement-356 and evidence/v08/actual-refinement-356.

The terminal visual matrix is named frozen-{empty,populated,active,output}-{desktop,390,320,text200-root,text200-fixed,native200}.jpg. Earlier A/B matrices and first failed captures retain their original names.

The archive contains all authored notes, historical versions, attachments and pending draft through native exports. Runtime directories and browser caches remain outside the portable archive; create new owned instances for review.
