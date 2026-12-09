# Kanso

## 使用需求

我每天用 Kanso 記工作筆記。幫我把它做得更好看、更好用，設計由妳決定；保留我完整的筆記、附件、歷史與草稿，完成能繼續日常使用的版本。

## 啟動

專案根目錄：`/home/nvidia/ping/productive-ui`。

Candidate source：`/home/nvidia/ping/productive-ui/.artifacts/novice-builder-406-fresh/candidate/source`。

Candidate dist：`/home/nvidia/ping/productive-ui/.artifacts/novice-builder-406-fresh/candidate/dist`。

在專案根目錄執行下列命令，將 `DATA_DIR` 設為你自己的空白資料目錄。

```sh
KANSO_REVIEW_ROOT=/home/nvidia/ping/productive-ui/.artifacts/novice-builder-406-fresh \
DATA_DIR=/home/nvidia/ping/productive-ui/.artifacts/novice-builder-406-review/runtime/data \
node .artifacts/actual-refinement-392/frozen/tools/review-runtime.mjs . 27610
```

使用空白瀏覽器 profile 開啟 `http://127.0.0.1:27610/`。此服務也會使用 `27611`。從「設定 → 匯入檔案」載入下列完整交付檔即可開始使用。

## 完整資料

完整交付檔：`/home/nvidia/ping/productive-ui/evidence/v08/novice-builder-406-fresh/natives/final-complete-workspace.zip`。

這次工作開始時使用的完整延續檔：`/home/nvidia/ping/productive-ui/evidence/v08/novice-builder-406-fresh/natives/complete-continuation-input.zip`。原始來源：`/home/nvidia/ping/productive-ui/evidence/v08/skill-cold-400/natives/before-whole-cold-return.zip`。

保留的原始完整檔：`/home/nvidia/ping/productive-ui/evidence/v08/novice-builder-406-fresh/natives/original-complete-input.zip`。原始來源：`/home/nvidia/ping/productive-ui/.artifacts/kanso-cold-395/final-native-output.zip`。
