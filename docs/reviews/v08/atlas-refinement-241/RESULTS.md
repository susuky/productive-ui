# Training Atlas — refinement 241

**交付結論：四檔 source overlay 與最終 dist 已整合到實際 Training Atlas 服務。** 訓練工作區改為與 Today 共用左側基準；實際記錄數與課表數量各自標明；Log、Saved、Save changes 與 Finish workout 對應實際保存狀態。完整原生備份、還原、編輯與媒體往返已完成。本輪不新增冷評分數。

## 整合資料

| 項目 | 位置 |
|---|---|
| 完整四檔 overlay | `docs/reviews/v08/atlas-refinement-241/source-overlay/` |
| 逐字 patch | `docs/reviews/v08/atlas-refinement-241/atlas-refinement-241.patch` |
| Thin source | `.artifacts/atlas-refinement-241/candidate-source` |
| 最終 dist | `.artifacts/atlas-refinement-241/candidate-dist` |
| 最終實際載入入口 | `index-BgJ-ZmRi.js` |
| 同 fixture 前後圖 | `evidence/v08/atlas-refinement-241/comparison.html` |
| 最終截圖 | `evidence/v08/atlas-refinement-241/candidate-publication-2/screens/` |
| 機器可讀結果 | `evidence/v08/atlas-refinement-241/RESULTS.json` |
| App task | `dc58a11ef3884d9ebbb673d2c69adb81` |

Patch 已套用到只有四份基準檔的私有目錄，四個結果檔均與完整 overlay 直接逐 bytes 相等。紀錄：`evidence/v08/atlas-refinement-241/patch-application.txt`。所有非 symlink source 檔與 239 基準比較，實際差異只有下列四檔。

| 檔案 | 改動 |
|---|---|
| `apps/web/src/components/TodayOverview.tsx` | Today 的已記錄組數、完整 linked plan 組數，以及展開動作摘要的記錄文字 |
| `apps/web/src/pages/Training.tsx` | 整堂記錄數、Saved／Save changes 狀態與 Finish workout 文案 |
| `apps/web/src/components/SetLogger.tsx` | 原有組號按鈕的 Log／Save 字樣、記錄 disclosure、Plan 標題 |
| `apps/web/src/components/AtlasVisual.css` | 工作區構圖、字級與線條、手機欄寬、2× 字體的換行與工具列位置 |

Source 共用既有 node_modules；typecheck 共用 239 的 tests fixture symlink。Dist 沿用既有靜態媒體連結。Backend、env、config、actual Git 與實際資料沒有變動。

## 設計決策

### 第一眼與工作區

先親看指定 239 五張圖，再在同一私有基準頁實際呈現兩個不同構圖：

- **A：共用左基準的寬工作區。** 今日總覽與訓練編輯延續同一個工作面，動作框用 cyan 左緣與清楚邊線聚合課表和輸入列。
- **B：左側 session rail。** 左側固定 session 資訊，右側放輸入面；實際渲染會壓縮長課名並分散視線，予以淘汰。

兩個方向的真實截圖保留在 `before-baseline-1/screens/direction-a-wide-workbench.png` 與 `direction-b-session-rail.png`。設計閱讀與參照記在 `DECISIONS.md`，包含實際開啟並擷取的 Pulse 參照；採用的是主要數據與單一強調色的層級關係。

1440 × 900 實測：editor 從 **x=402.5、寬 768px** 改為 **x=236、寬 1101px**。同一組 fixture 的 editor 高度由 **683.97px** 降為 **616.98px**。桌面 Add exercises 與儲存／結束操作共用底部橫列。手機保留原有操作位置。

輔助文字與線條提高可見度；主要數值使用較清楚的字級。手機日期與 Log 最終為 12px。沒有新增說明段落、功能入口或次要功能整列。

### 記錄與計畫數量

原始資料確認：目前主 session 有 1 個已完成 squat set；其 linked plan 有 **4 個動作、共 10 組**。Squat prescription 是 **3 × 60kg × 5 reps**。另一個未完成 session 有 6 個 planned rows。

| 情境 | 239 | 241 |
|---|---|---|
| Today 主卡 | 1/1，填滿的進度線 | **1 set recorded**；**Plan · 10 sets** |
| 整堂訓練 header | 已記錄／已存在輸入列比率 | **1 set recorded** |
| 動作 disclosure | Hide 1 Set | **1 recorded**，保留展開／收合語義 |
| 動作計畫 | Plan 與數值較輕 | **Plan** 與 **3 × 60kg · 5 reps · Rest 180s** |
| 6 行未做的課表 | 既有 planned rows | **0 sets recorded**，6 行仍為 planned |

已記錄數依原有 status !== planned 計算。Today 的 Plan 數量來自 session 所連結的完整 plan version。介面不再用目前輸入列數作為完成比例分母。

### 訓練操作

未記錄組的原有編號按鈕直接帶 **Log**，使用者在輸入列即可找到提交動作。已記錄但待保存的修改顯示 **Save**。原有排序、展開組別設定與右側設定入口保留。

整堂底部在沒有待存內容時顯示 **Saved**；有修改時才顯示 **Save changes**。結束操作使用 **Finish workout**。既有每組保存與整堂保存的方法、事件與資料寫入模型維持原邏輯。

## 完整原生旅程

來源：`evidence/v08/atlas-cold-205/native/clean-authored-full.atlas`，91 records、3 originals。

所有還原、匯出、Log、Save、reload、附件開啟與 Download original 均透過原生 UI。資料比對使用核准 replay helper；僅套用目的帳號 owner mapping。

| 操作 | 實際結果 | 證據 |
|---|---|---|
| 239 baseline 還原、匯出 | 91 records、3 originals 完整相等 | `before-baseline-1/native/` |
| 最終 241 還原與截圖後匯出 | 91 records、3 originals 完整相等 | `candidate-publication-2/native/` |
| Log 第 2 組：62.5kg × 5、RPE 7 | 立即 Saved，reload 保留 | `candidate-verified-1/screens/logged-set-2-390.png` |
| 第 3 組：65kg × 5、RPE 8，Save changes | reload 保留；共 3 sets recorded | `candidate-verified-1/screens/saved-reloaded-390.png` |
| 編輯後完整匯出 | 93 records；原始 91 筆逐欄完全相同，只新增上述 2 sets | `candidate-verified-1/native/final-authored-records.json` |
| 原始 header、plan drafts、未完成課表 | 全部原值保留，6 個 planned rows 仍未記錄 | 同一 authored-records 報告及 `unfinished-plan-desktop.png` |
| 3 種附件入口 | workout／set／exercise 均開啟、下載；名稱、尺寸與原始 bytes 相等 | `candidate-verified-1/originals/` |
| 93 筆備份還原至另一個乾淨私有 runtime | 所有 frames（owner mapping 後）與 3 originals 完整相等 | `candidate-fresh-restore-1/native/full93-fresh-native-roundtrip-comparison.json` |
| 還原後 3 種附件再開啟、下載 | 全部相等 | `candidate-fresh-restore-1/originals/` |
| 還原後把新加的第 3 組 65 → 67.5，Enter 儲存、reload | 仍為 93 筆，僅該 set 一筆變動；其餘資料、header、media 保留 | `candidate-fresh-restore-1/native/continued-edit-differences.json` |

每個 runtime 的 `report.json` 保留原始 checks、pageErrors 與 stages；中途失敗也留存。

## 渲染與字體驗證

前後主要截圖皆使用同一完整 fixture、English、dark theme、2026-12-08；訓練日期是 fixture 的 2026-12-07。Viewport 為 1440 × 900、390 × 800、320 × 800，另檢查展開組別選項的 390 × 480。

最終 Today 與 editor 圖已逐張親看。新組輸入、Log 後、Save 後、未完成課表、2× 文字、短視窗與原始附件圖也已親看。2× 字體使用 productive-ui 的 `text-enlargement.mjs`，包括：

- HTML 16 → 32px 與所有原有文字一起放大。
- HTML 留在 16px，子元素文字獨立放大。
- 捲動及截圖後再量測現存 DOM 的字級、line-height 與 native appearance。

Editor 的 390／320、兩種 2× 模式、待記錄組，以及最終 320 圖，均無 page overflow；對應 font measurement 完整通過。一般 editor 的 rendered audit 與 axe WCAG A／AA 檢查通過。最終 320／390 日期的 clientWidth 與 scrollWidth 同為 64px。

兩項原始工具結果採明確判讀，未刪除失敗紀錄：

1. **組別選項的 7 個 checkbox box 是 20px 寬。** 它們各自關聯完整 label；實測最小 label target 為 **78.56 × 24px**，均可作為 checkbox 的原生點擊區。原始 target-size findings 與 label geometry 都保留在 `candidate-verified-1/audit/`。
2. **Today root 2× 的 helper complete 為 false。** 重排移除了 1 個 chart-axis 節點；仍存在的 **405 個節點全部符合要求字級**，font／numeric line-height／appearance mismatch 都為 0，沒有新增未量測節點。詳見 `today-root-text-resolution.json`。Today 的 rendered audit 無 findings；fixed-root 模式完整通過。

## 首輪問題與修正

| 已保留的觀察 | 修正 |
|---|---|
| 日期、Log 為 11px | 改為 12px；日期增加足夠 specificity |
| 2× root 字體時 topbar 高 89px，workout command bar 的 top 仍是 52px，兩者互蓋 | 窄內容 container 下 command bar 回到文件流，讓放大文字的輸入區取得空間 |
| 日期提高字級後，320px 欄位裁掉最後一碼 | 手機 grid 改為日期 max-content、command minmax(0,1fr)，完整顯示日期 |
| 320px root 2× 的 Use previous sets 按鈕超過卡片邊緣 | 按鈕可換行且最大寬度為所在區域，最終實測 236px／parent 236px |
| 初次 thin source typecheck 缺 tests fixture | 共用既有 239 tests symlink，完整 typecheck exit 0 |

首輪四檔 source 保留在 `evidence/v08/atlas-refinement-241/first-pass-source/`。各次截圖、build logs、測試探針與 selector 修正保留在對應 iteration 目錄及 managed worker log。沒有用覆蓋首輪失敗圖的方式整理結果。

## 建置與交付檢查

- 最終 Vite build exit 0：`evidence/v08/atlas-refinement-241/build-final.log`。
- TypeScript 全 project `tsc --noEmit` exit 0：`typecheck-with-shared-fixtures.log`，exit code 另寫入 `RESULTS.json`。
- Exact patch apply：四個輸出檔與 source overlay 直接相等。
- 最終 dist 實際被私有頁載入：`index-BgJ-ZmRi.js`。
- Source 差異範圍：恰為四檔。
- 實作與 evidence 均在授權的 241 三個目錄內；236、176／177、Kanso、shared19544 與 root worker 均未改動。
- 本代理建立的 browser／server 已關閉；worker 結束結果另記在 `CLEANUP.md`。最後 df 為 **69%**。

本輪實作判斷是：記錄數量、計畫數量與保存狀態已可在同一眼中各自讀懂；桌面從首頁進入訓練時保有一致的工作面。320px 搭配 2× root 字體仍會形成很長的直向頁面，主要輸入與操作以自然換行、捲動維持可讀。評價交付使用真實渲染與完整原生紀錄；封存 236 的獨立評分維持原樣。

## 實際服務更新

Root 已套用四個測過的前端檔案，實際入口為 `index-BgJ-ZmRi.js`。1,236 個其他已捕捉 source 檔逐 bytes 保留；既有服務的 PID 與啟動時間相同。首頁、入口 JavaScript、CSS 與 service worker 的 GET 回應均為 200，完整回應 bytes 與候選 dist 相同。

第一次整合 preflight 將 thin source 共用的 tests 目錄判為缺檔，當時尚未寫入 actual。原始記錄保留於 `actual-deployment.log`；修正檔案列舉後仍逐檔核對完整 actual baseline，再完成整合。最終結果：`atlas-deployment/deployment.json` 與 `actual-deployment-qualified.log`。

公開 gallery 新增五組原始全頁前後圖。每一側保留原始圖高，viewport 相同；圖片沒有裁切或重製。
