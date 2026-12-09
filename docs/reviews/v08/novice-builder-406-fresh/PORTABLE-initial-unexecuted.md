# PORTABLE — 從公開 400 基底重建固定的 406 candidate

本文件使用已公開的完整 400 source ZIP，加上 406 的六檔 patch，重建 `candidate/source` 與 `candidate/dist`。啟動沿用 400 的相對路徑 launcher。

**本次補件的執行狀態：file-only。** 已核對現有 patch、package／lockfile 與 launcher；以下下載、解壓、套 patch、全新 npm ci、portable 建置、空白 runtime 啟動及瀏覽器匯入命令，尚未在本次補件中獨立執行。原 frozen source、dist、原 patch 與原實測紀錄保持不變。

**Publication pending：** 406 完整交付 ZIP 的公開 URL 已指定，等待本輪正常 commit/push。下列 repo 相對路徑可定位工作區內的原檔；406 新增發布檔案的 raw URL 會隨本輪推送可用。

## 1. 取得完整基底與小型補件

此流程使用 POSIX shell、Node 24、同一套 Node 安裝提供的 npm、Python 3、curl、patch，以及 Chrome／Chromium。

| 檔案 | Repo 相對路徑 | 公開下載 |
| --- | --- | --- |
| 400 完整 source，19092251 bytes | `docs/reviews/v08/skill-cold-400/candidate-source.zip` | [candidate-source.zip](https://raw.githubusercontent.com/susuky/productive-ui/main/docs/reviews/v08/skill-cold-400/candidate-source.zip) |
| 406 六檔變更 | `docs/reviews/v08/novice-builder-406-fresh/candidate.patch` | [candidate.patch](https://raw.githubusercontent.com/susuky/productive-ui/main/docs/reviews/v08/novice-builder-406-fresh/candidate.patch) |
| 本地 cache 路徑補件 | `docs/reviews/v08/novice-builder-406-fresh/portable-cache-path.patch` | [portable-cache-path.patch](https://raw.githubusercontent.com/susuky/productive-ui/main/docs/reviews/v08/novice-builder-406-fresh/portable-cache-path.patch) |
| 相對路徑 launcher | `docs/reviews/v08/skill-cold-400/run-portable.mjs` | [run-portable.mjs](https://raw.githubusercontent.com/susuky/productive-ui/main/docs/reviews/v08/skill-cold-400/run-portable.mjs) |

在新的工作目錄執行：

```sh
mkdir kanso-406-portable
cd kanso-406-portable

KANSO406_RELEASE_BASE=https://raw.githubusercontent.com/susuky/productive-ui/main

curl -fL "$KANSO406_RELEASE_BASE/docs/reviews/v08/skill-cold-400/candidate-source.zip" -o candidate-source.zip
curl -fL "$KANSO406_RELEASE_BASE/docs/reviews/v08/novice-builder-406-fresh/candidate.patch" -o candidate.patch
curl -fL "$KANSO406_RELEASE_BASE/docs/reviews/v08/novice-builder-406-fresh/portable-cache-path.patch" -o portable-cache-path.patch
curl -fL "$KANSO406_RELEASE_BASE/docs/reviews/v08/skill-cold-400/run-portable.mjs" -o run-portable.mjs

python3 -m zipfile -e candidate-source.zip .
```

解開後 source 根目錄是 `candidate/source`，其中包含 package.json、package-lock.json、server、scripts、public 與 src。保留這份完整基底。

## 2. 按相對路徑套入六個改動檔

`candidate.patch` 的路徑前綴是 `before/`、`after/`；在 `candidate/source` 使用 `-p1` 便會對應到下表路徑。兩個新增檔案也由同一份 patch 建立。

| Source 根目錄下的相對路徑 | 對應重建位置 |
| --- | --- |
| `vite.config.ts` | `candidate/source/vite.config.ts` |
| `src/App.tsx` | `candidate/source/src/App.tsx` |
| `src/components/NoteSurface.tsx` | `candidate/source/src/components/NoteSurface.tsx` |
| `src/components/DocumentFind.tsx` | `candidate/source/src/components/DocumentFind.tsx` |
| `src/components/DocumentFind.css` | `candidate/source/src/components/DocumentFind.css` |
| `src/lib/i18n-catalog.json` | `candidate/source/src/lib/i18n-catalog.json` |

在剛解開的完整 400 基底上，依序執行：

```sh
patch -p1 -d candidate/source < candidate.patch
patch -p1 -d candidate/source < portable-cache-path.patch
```

第二份小型 patch 將重建副本中的原主機絕對 `cacheDir` 改成 `.vite-cache`，由 Vite 依 source root 解析。它只套在下載後的副本。

若使用工作區內已存在的六個完整改動檔，來源根目錄為：

`/home/nvidia/ping/productive-ui/.artifacts/novice-builder-406-fresh/candidate/source`

將上表六個完整檔逐一覆蓋到解壓後的相同相對路徑，即可完成六檔套入；接著套用 `portable-cache-path.patch`。完整檔覆蓋與 `candidate.patch` 是同一階段的兩種套入方式，選一種執行。

## 3. 以 Node 24 安裝與建置

先讓以下 `node --version` 顯示 `v24.x`，npm 使用同一套 Node 24 安裝：

```sh
node --version
npm --version

cd candidate/source
npm ci
node node_modules/typescript/bin/tsc --noEmit -p tsconfig.json
node node_modules/vite/bin/vite.js build . --config vite.config.ts --outDir ../dist --emptyOutDir
cd ../..
```

建置輸出指定為 `candidate/dist`，與 launcher 的相對路徑一致。source 的既有 package-lock.json 提供相依套件版本；這次重建自行安裝 node_modules。

## 4. 完整 input 與交付入口

| 用途 | Bytes | Repo 相對路徑 | 公開入口 |
| --- | ---: | --- | --- |
| 406 原實作使用的完整 400 延續 input | 860894 | `evidence/v08/skill-cold-400/natives/before-whole-cold-return.zip` | [完整 input ZIP](https://raw.githubusercontent.com/susuky/productive-ui/main/evidence/v08/skill-cold-400/natives/before-whole-cold-return.zip) |
| 接續日常使用的 406 完整交付 | 900101 | `evidence/v08/novice-builder-406-fresh/natives/final-complete-workspace.zip` | [完整交付 ZIP — publication pending](https://raw.githubusercontent.com/susuky/productive-ui/main/evidence/v08/novice-builder-406-fresh/natives/final-complete-workspace.zip) |

兩個入口都是完整 native workspace ZIP，包含筆記、附件、歷史與草稿。以完整交付檔接續工作；需要從 406 原始工作起點重播時，選完整 400 input。

可在啟動服務前將檔案下載到本地：

```sh
mkdir inputs

curl -fL "$KANSO406_RELEASE_BASE/evidence/v08/skill-cold-400/natives/before-whole-cold-return.zip" -o inputs/complete-continuation-input.zip

# 本輪 publication 完成後執行：
curl -fL "$KANSO406_RELEASE_BASE/evidence/v08/novice-builder-406-fresh/natives/final-complete-workspace.zip" -o inputs/final-complete-workspace.zip
```

目前工作區中交付檔的完整位置是：

`/home/nvidia/ping/productive-ui/evidence/v08/novice-builder-406-fresh/natives/final-complete-workspace.zip`

## 5. 建立真正空白的 runtime 與瀏覽器 profile

在 `kanso-406-portable` 根目錄建立新的資料位置並啟動服務。此例使用 27610／27611：

```sh
KANSO406_RUN_DIR=$(mktemp -d "$PWD/runtime-406-XXXXXXXX")
node run-portable.mjs 27610 "$KANSO406_RUN_DIR/data"
```

launcher 從它自己的目錄解析 `candidate/source`、`candidate/dist`，並以 `seed:false` 啟動。看到終端機輸出的 URL 後，再開啟瀏覽器。

另開終端機、切到相同的 `kanso-406-portable` 目錄，建立獨立的新 profile。以下以 Linux 的 `chromium` 執行檔為例；使用 Chrome 時換成實際的 Chrome executable：

```sh
KANSO406_PROFILE_DIR=$(mktemp -d "$PWD/profile-406-XXXXXXXX")
chromium --user-data-dir="$KANSO406_PROFILE_DIR" --no-first-run http://127.0.0.1:27610/
```

這次啟動使用新建的 data 目錄和新瀏覽器 profile。進入空白首頁後，從「設定 → 匯入檔案」選擇 `inputs/final-complete-workspace.zip` 或完整 input ZIP，等匯入完成便可使用。

要在同一個 profile 中準備離線使用，從「設定 → 離線下載 → 完整工作區 → 下載」操作，等畫面顯示「已下載」。結束服務時在 launcher 終端機按 Ctrl+C，由 launcher 正常關閉。

## 本補件範圍

本次新增 `PORTABLE.md` 與一份小型 `portable-cache-path.patch`；沿用已公開的 400 完整 archive 和 launcher，以及既有 406 patch。本文命令的獨立下載／重建／啟動狀態如開頭所列，原 frozen candidate 與原始實測紀錄未變更。
