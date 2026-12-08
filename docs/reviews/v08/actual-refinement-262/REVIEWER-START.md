# Candidate 262: independent reviewer entry

Use this file to launch the frozen candidates and import the complete ordinary fixture. The source packages are independent Productive UI copies.

## Frozen materials

| Application | Complete source | Built UI | Standalone source / dist archive |
| --- | --- | --- | --- |
| Training Atlas | `.artifacts/actual-refinement-262/atlas-source` | `.artifacts/actual-refinement-262/atlas-dist` | `.artifacts/actual-refinement-262/atlas-candidate-source-dist.tar.gz` |
| Kanso | `.artifacts/actual-refinement-262/kanso-source` | `.artifacts/actual-refinement-262/kanso-dist` | `.artifacts/actual-refinement-262/kanso-candidate-source-dist.tar.gz` |

Paths are relative to `/home/nvidia/ping/productive-ui`. Each archive contains its application source and distribution plus a small `runtime/` launcher. The Atlas archive includes the complete exercise artwork. It contains one portable relative media link; the Kanso archive has no symlinks. Installed dependencies, browser profiles, authentication, private runtime state, and imported records are excluded.

Extract the archives into the reviewer's own Productive UI work directory. Give each runtime a new private data directory and the reviewer's assigned ports. Keep the frozen 262 trees unchanged.

The existing Node 24 executable on this host is `/home/nvidia/.nvm/versions/node/v24.15.0/bin/node`. Dependencies already installed at `/home/nvidia/ping/training-atlas/node_modules` and `/home/nvidia/ping/kanso/node_modules` can be linked read-only into the corresponding extracted source trees. Run no dependency installation or build through those shared links. The formal application directories remain read-only.

## Launch Atlas

Set `CANDIDATE_ROOT` to the extracted root, `REVIEW_PRIVATE_ROOT` to the reviewer's private directory, and `ATLAS_REVIEW_PORT` to its assigned free port.

```sh
NODE_BINARY=/home/nvidia/.nvm/versions/node/v24.15.0/bin/node \
python3 /home/nvidia/ping/productive-ui/docs/reviews/v08/actual-refinement-262/launch-atlas.py \
  --backend-root "$CANDIDATE_ROOT/atlas-source" \
  --dist "$CANDIDATE_ROOT/atlas-dist" \
  --state "$REVIEW_PRIVATE_ROOT/atlas" \
  --port "$ATLAS_REVIEW_PORT"
```

The launcher starts the backend from the supplied independent source and writes its database, media, backups, exports, and local sign-in file under the supplied state directory. Open its printed local origin. Sign in through the native local sign-in screen using a review account name and the generated `accessCode` in `$REVIEW_PRIVATE_ROOT/atlas/access-private.json`.

Import the fixture through **資料與設定 → 從完整備份還原 → 選擇完整備份 → 確認還原或接續**. The backup switches the restored interface to English.

## Launch Kanso

Set `KANSO_REVIEW_PORT` and `KANSO_REVIEW_PREVIEW_PORT` to the reviewer's assigned free ports.

```sh
DATA_DIR="$REVIEW_PRIVATE_ROOT/kanso" \
KANSO_DIST_DIR="$CANDIDATE_ROOT/kanso-dist" \
PORT="$KANSO_REVIEW_PORT" \
PREVIEW_PORT="$KANSO_REVIEW_PREVIEW_PORT" \
KANSO_ACCESS_TOKEN="" \
/home/nvidia/.nvm/versions/node/v24.15.0/bin/node \
  /home/nvidia/ping/productive-ui/docs/reviews/v08/actual-refinement-262/launch-kanso.mjs \
  "$CANDIDATE_ROOT/kanso-source"
```

Open the assigned local origin. Import the fixture through **設定 → 匯入檔案**. The runtime starts without seed records.

## Complete fixture

Use these native files, copied unchanged from sealed review 258:

| Application | File | Contents |
| --- | --- | --- |
| Atlas | `evidence/v08/actual-refinement-262/inputs/atlas-after-review.atlas` | 91 records and 3 originals, including the unfinished workout |
| Kanso | `evidence/v08/actual-refinement-262/inputs/kanso-after-review.zip` | 12 notes, 10 originals, and one unfinished capture with one file |

Import through each application's UI. The fixture includes full notes, original titles, original media, and unfinished work. No browser-storage or application-state setup is required.

For continuity replay after the builder's ordinary edits, the separate native exports are `evidence/v08/actual-refinement-262/native/atlas-candidate-export.atlas` and `evidence/v08/actual-refinement-262/native/kanso-candidate-export.zip`. Start the independent review with the unchanged fixture files above.

## Viewports and shutdown

The native capture sizes are 1440 × 900, 390 × 844, and 320 × 740. Use the complete working interface at each viewport.

Close the review browser and terminate its own launcher processes with SIGTERM when finished. The launchers close their own child servers. The reviewer owns its imported data and browser profiles.

Source-to-build details are in `SOURCE-BUILD-LINKAGE.md`. Exact changed files, original preimages, and application patches are in `source-map.json`, `atlas.patch`, and `kanso.patch`.
