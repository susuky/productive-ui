# Training Atlas

This directory contains the complete application source, built web application, local runtime launcher, native input and browser tooling.

## Start an independent workspace

Use Node 24.15.0 and Python 3. The app declares Node >=22.16. Install dependencies from the lockfile in `atlas-source`, or use an existing compatible dependency directory read only. Select an unused assigned local port and an owned empty runtime directory.

```sh
export ATLAS_REVIEW_ROOT=/absolute/path/to/this/directory
export ATLAS_REVIEW_STATE=/absolute/path/to/owned-empty-runtime
export ATLAS_REVIEW_PORT=26945
python3 "$ATLAS_REVIEW_ROOT/review-tools/launch-atlas.py" \
  --backend-root "$ATLAS_REVIEW_ROOT/atlas-source" \
  --dist "$ATLAS_REVIEW_ROOT/atlas-dist" \
  --state "$ATLAS_REVIEW_STATE" \
  --port "$ATLAS_REVIEW_PORT"
```

Open the reported local address. Choose a local account name. The local access code is stored in `access-private.json` inside the chosen runtime directory. Enter its `accessCode` value in the password field.

For the supplied workspace, open **Data and settings → Restore from complete backup**, choose `inputs/final-workspace.atlas`, and complete the native restore. It contains the complete provided history, original attachments and unfinished drafts. Use a separate empty account when restoring another native input.

The interface includes workouts, plans, health, nutrition and personal records. Explore it through its normal controls and retain your own observations. `PORTABLE.md` contains dependency, static-media and rebuild instructions.

## 獨立工作區

請使用自行分配的本機連接埠、空白 runtime 目錄與瀏覽器設定檔。登入密碼是該 runtime 內 `access-private.json` 的 `accessCode`。完整輸入檔位於 `inputs/final-workspace.atlas`，由產品的原生備份還原入口載入。
