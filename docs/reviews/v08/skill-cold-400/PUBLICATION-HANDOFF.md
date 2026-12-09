# 400 發布交接：完整 source、固定 baseline 與證據依賴

**400 的實際固定 baseline 是 392 frozen source。發布完整可執行來源時，需展開現有 overlay 的未變更來源，再保留 400 的五個自有檔案、完整 dist、套件 manifest／lockfile、runtime adapter 和完整 native。**

這份交接只補路徑與發布依賴；原封存標準、報告、分數與 candidate 都保持不變。交接由 file APIs 完成，沒有啟動任何 process。

Repo root：
`/home/nvidia/ping/productive-ui`

以下未寫絕對路徑的項目均相對於此 root。

## 1. 精確 source 與 baseline

| 角色 | 路徑 |
|---|---|
| 400 完整邏輯 source root | `.artifacts/skill-cold-400/candidate/source` |
| 400 built dist | `.artifacts/skill-cold-400/candidate/dist` |
| 400 實際固定 baseline source root | `.artifacts/actual-refinement-392/frozen/candidate/source` |
| 392 原 built dist | `.artifacts/actual-refinement-392/frozen/candidate/dist` |
| 392 runtime adapter | `.artifacts/actual-refinement-392/frozen/tools/review-runtime.mjs` |
| 392 環境來源記錄 | `.artifacts/actual-refinement-392/frozen/environment.json` |

400 source 是一個完整邏輯 overlay。未變更來源沿用固定 392；400 自有的 regular source files 精確如下：

| 相對 source root 的檔案 | 400 bytes | 角色 |
|---|---:|---|
| `src/App.tsx` | 278054 | 關係入口接到既有 secondary/reference editor |
| `src/components/GraphRecommendations.tsx` | 9427 | 關係候選的 reference 開啟行為與可讀控制項資訊 |
| `src/components/NoteConnections.tsx` | 15415 | 關係／提及項目開啟參考，省略零項分類 |
| `src/daily-reading.css` | 8967 | 同列新增筆記／草稿入口與放大文字版面 |
| `vite.config.ts` | 4687 | preserveSymlinks 與自有 cacheDir 的 overlay 執行設定 |

證據：
`evidence/v08/skill-cold-400/runtime-closeout.json` 的 candidateOwnedFiles；
`evidence/v08/skill-cold-400/initial-implementation-files.json` 的 source/base。

Root 產生 400 diff 時應使用上表的 **392 frozen source** 作為左側、400 overlay 作為右側，保留相對 source root 的路徑。

## 2. 現有 patch／portable 入口

400 沒有產生 `source.patch`，也沒有另造完整 source/dist archive 或 portable source 包。既有操作入口為：

`docs/reviews/v08/skill-cold-400/REVIEWER-START.md`

該入口記錄原評閱主機的絕對路徑與共用安裝依賴。公開交付可以新增相對路徑的發行入口，原入口留作當時的執行紀錄。

392 既有 patch：

`/home/nvidia/ping/productive-ui/docs/reviews/v08/actual-refinement-392/source.patch`

實際大小 **24156 B**。392 的 `REVIEWER-START.md` 明列它是相對 frozen379 source 的完整 392 改動。400 的直接 baseline 應仍取 392；這兩段 diff 的起點要分別標明。

## 3. 發布可執行來源所需的內容

### 完整來源與依賴定義

公開 source 應包含完整 400 邏輯樹：展開指向 392 baseline 的來源項目，套用五個 400 自有檔案。完整的 server、shared、public、scripts、設定與應用程式來源都需保留。

依賴定義沿用固定 baseline：

- `.artifacts/actual-refinement-392/frozen/candidate/source/package.json`
- `.artifacts/actual-refinement-392/frozen/candidate/source/package-lock.json` — **444130 B**

400 沒有改 package manifest 或 lockfile。審查使用既有安裝的依賴，Node **v24.15.0**。上兩檔是公開重建依賴的來源；node_modules 的私人安裝 symlink 可由發行環境的正常依賴安裝取代。

實際執行的建置形式：

```text
node <400-source>/node_modules/typescript/bin/tsc --noEmit
node <400-source>/node_modules/vite/bin/vite.js build --configLoader native --outDir ../dist
```

兩次 build 和 typecheck 的原輸出保留於 E400/logs。公開副本可保留這組建置入口，讓 source 與 sibling dist 的配置直接對應已執行方式。

### Runtime adapter

原 runtime adapter 為 15 行；它以 KANSO_REVIEW_ROOT、route 和 DATA_DIR 決定路徑，載入完整 `source/server/index.mjs`，把 KANSO_DIST_DIR 指到 candidate/dist，並以 `seed:false` 啟動。

400 實際啟動的關係：

```text
KANSO_REVIEW_ROOT=<directory containing candidate>
DATA_DIR=<independent writable data directory>
node <published review-runtime.mjs> . <app port>
```

App 在指定 port；preview service 在 port + 1。正常 SIGTERM／SIGINT 會等待 runtime.close。可將同一個 adapter 發布到公開 tools 路徑，提供相對入口。

已確認的 400 自有環境綁定是 `vite.config.ts`：

```text
cacheDir: /home/nvidia/ping/productive-ui/.artifacts/skill-cold-400/vite-cache
```

若 root 在公開副本改為相對 cacheDir，請將它記為發布搬移調整；原固定 400 candidate 保留。D400 的 REVIEWER-START、independent-recipients.mjs 和操作紀錄也有原主機路徑，發行用入口應清楚指向公開位置。

Playwright、Chromium、Xvfb、xdotool 與 axe 是本輪瀏覽器操作／審查環境的依賴。應用程式的套件依賴由 package.json／package-lock.json 定義。這次交接沒有複製 node_modules。

### 完整 native

| 角色 | 原始精確路徑 | Bytes |
|---|---|---:|
| 400 原始輸入，來自 395 | `.artifacts/kanso-cold-395/final-native-output.zip` | 846048 |
| 400 最終完整輸出 | `evidence/v08/skill-cold-400/natives/final-native-output.zip` | 882020 |
| 395 原始輸入，來自 392 | `.artifacts/actual-refinement-392/final-native-output.zip` | 792524 |

最終 400 為 38 notes、144 versions、26 attachments、73 aliases、8 links、1 pending draft。原 846048 B 輸入及七份 E400/natives 輸出都需保持完整。所有本輪 native 的路徑與大小已列於 `docs/reviews/v08/skill-cold-400/NATIVE-OUTPUTS.md`。

公開交付可將原本只在 .artifacts 的 846048 B、792524 B 檔案放到公開證據／輸入位置，另加對照入口。原 JSON 的 source/target 路徑保留當時真實值，公開入口說明對應位置即可。

## 4. D400／E400 對尚未公開 395／392 的依賴

本節 D400 代表 `docs/reviews/v08/skill-cold-400`，E400 代表 `evidence/v08/skill-cold-400`。

| 400 引用者 | 依賴的精確既有項目 | 用途 |
|---|---|---|
| D400/REVIEWER-START.md、CLOSEOUT.md；E400/initial-implementation-files.json | `.artifacts/actual-refinement-392/frozen/candidate/source` | 完整來源的未變更部分 |
| D400/REVIEWER-START.md、independent-recipients.mjs；E400/events.jsonl | `.artifacts/actual-refinement-392/frozen/tools/review-runtime.mjs` | 實際啟動及 empty recipient runtime |
| D400/REVIEWER-START.md、NATIVE-OUTPUTS.md、CLOSEOUT.md | `.artifacts/kanso-cold-395/final-native-output.zip` | 846048 B 全量輸入 |
| E400/compare-input-after-update.json、compare-original-to-source-after-cold.json、compare-original-to-final.json | 同一份 395 完整 native | 比較報告的 source |
| D400/product-outcome-sealed.md；E400/independent-verdict-sealed.json | `docs/reviews/v08/kanso-cold-395/criteria-sealed.md` | 原產品權重及門檻 |
| D400/product-outcome-sealed.md、skill-adoption-sealed.md；E400/independent-verdict-sealed.json | `docs/reviews/v08/kanso-cold-395/phase2-criteria-sealed.md` | Skill／普通 brief 採用門檻 |
| D400/skill-adoption-sealed.md；D400/implementation-note.md 的前階段目錄引用 | `docs/reviews/v08/kanso-cold-395/phase2-ordinary-brief-sealed.md` | Skill 閱讀前封存的 ordinary brief |
| D400/READING-LEDGER.md、skill-adoption-sealed.md | `docs/reviews/v08/kanso-cold-395/phase2-nine-competitors.md` | 九個官方來源的實際閱讀與先前判斷 |
| D400/CLOSEOUT.md，以及其他報告對原判斷的引用 | `docs/reviews/v08/kanso-cold-395/product-review-sealed.md` | 原產品判斷與工作證據的入口 |
| E400 全套 compare-*.json 的產生方法 | `docs/reviews/v08/kanso-cold-395/compare-native.py` | 實際重用的完整欄位／payload 比較程式 |

400 的直接文字方法已存在於 `D400/direct-text-enlargement.mjs`，400 的執行與結果可由 E400 自己的 JSON／screens 閱讀。要追溯「與 395 相同方法」及原扣分，需下列 395 證據：

- `evidence/v08/kanso-cold-395/fixed-root16-text-enlargement.json`
- `evidence/v08/kanso-cold-395/text-enlargement-matrix.json`
- `evidence/v08/kanso-cold-395/screens/fixed-root16-text200-1440x900.png`
- `evidence/v08/kanso-cold-395/screens/fixed-root16-text200-320x640.png`
- `evidence/v08/kanso-cold-395/screens/fixed-root16-text200-390x400.png`

## 5. 若一併發布原 395 判斷，所需的證據鏈

395 的完整封存文件目前共九檔，位於 `docs/reviews/v08/kanso-cold-395/`。保留整個小型文件目錄可讓普通 brief、先設標準、第一印象及原評分的順序完整呈現。

兩份第一印象文件直接引用：

- `evidence/v08/kanso-cold-395/screens/empty-1440.png`
- `evidence/v08/kanso-cold-395/screens/empty-390.png`
- `evidence/v08/kanso-cold-395/screens/empty-320.png`
- `evidence/v08/kanso-cold-395/screens/imported-first-1440.png`
- `evidence/v08/kanso-cold-395/screens/imported-first-390.png`
- `evidence/v08/kanso-cold-395/screens/imported-first-320.png`

395 的 product-review-sealed.md 另依賴原 E395 的完整資料往返、放大、寫作與退出記錄。關鍵原檔包括：

- `compare-A-to-B-restored.json`
- `compare-B-to-C-restored.json`
- `compare-original-to-C-final.json`
- `compare-C-restored-to-C-final.json`
- `final-comparison-summary.json`
- `cold-close-outcomes.json`
- `cold-offline-first-navigation.json`
- `C-root200-touch-work.json`
- `native-200-phone-measurement.json`
- `C-native200-phone-history.json`
- `events.jsonl`
- `product-seal-inventory.json`
- `controller-final-outcome.json`

以上位於 `evidence/v08/kanso-cold-395/`；對應 screens、logs、natives 也在同一目錄。保留完整 E395 可讓原始失敗與後續完成結果一起公開。其 original 比較的上游來源是完整 392 native **792524 B**，路徑已列在第 3 節。

## 6. 400 的公開入口建議

Root 的公開入口可明列：

1. 完整可重建 400 source 與相對 392 的 diff。
2. Manifest、lockfile、Node 版本與已執行的 build/runtime 入口。
3. 完整 846048 B 輸入、882020 B 最終輸出及七份中間 native 的實際公開路徑。
4. D400/E400 原始報告與證據，以及上表必要的 D395/E395/392 依賴。
5. 原主機路徑到公開路徑的簡短映射。

400 的 source、native、原失敗與封存判斷都保持原狀；root 可以在公開副本完成路徑搬移與 Git 同步。此交接不傳送給尚未封存的 fresh reviewer。
