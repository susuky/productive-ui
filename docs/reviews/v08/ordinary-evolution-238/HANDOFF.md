# 238 — 四產品 UX 修正交接

基準 `f1f5592c365a072e3ba34bb1dac43e32e75aaa1a`。完整候選只包含 13 個檔案，對應 Stillwork、MANRI、Morrow 與 Frame。canonical 由 root 整合；本次準備與修正全部留在 238 目錄。13 個產品檔案、完整 source.patch 與 runner 已凍結。

八個最終候選流程完成，共 210 個 checks；各 case 的 axe findings 與 pageErrors 均為空。Morrow 桌面 200% 的最後截圖仍有筆記被儲存區覆住的部分，實際觀察與後續操作點列在下方，保留原圖。

## 最終來源與完成輪次

下表的 case 目錄均位於 `evidence/v08/ordinary-evolution-238/`。每列的 `result.json` 記錄完整斷言與原始結果；該 run 的 `source-overlay/` 保存實際執行的來源。

| 最終 case | 成功 run | Checks | Axe findings | Page errors |
|---|---|---:|---:|---:|
| after-stillwork-1440 | runtime-2-stillwork | 24 | 0 | 0 |
| after-stillwork-320 | runtime-2-stillwork | 24 | 0 | 0 |
| after-photography-1440 | runtime-2-other-products | 33 | 0 | 0 |
| after-photography-320 | runtime-2-other-products | 33 | 0 | 0 |
| after-morrow-1440 | runtime-3-morrow-desktop | 22 | 0 | 0 |
| after-morrow-320 | runtime-2-other-products | 22 | 0 | 0 |
| after-frame-1440 | runtime-1-other-products | 26 | 0 | 0 |
| after-frame-320 | runtime-1-other-products | 26 | 0 | 0 |

同產品 source 對應如下：Stillwork 三檔採 `runtime-2-stillwork/source-overlay/docs/demo/`；MANRI 五檔採 `runtime-2-other-products/source-overlay/docs/studies/plain-brief-photography/`；Morrow 兩檔在第二、三輪來源相同，手機結果採第二輪、桌面結果採第三輪；Frame 三檔採 `runtime-1-other-products/source-overlay/docs/studies/frame-studio/`。目前完整 overlay 包含這四組產品來源。第三輪只修觀察器，不改任何產品 source。

### Morrow 桌面 200% 最後截圖的實際可見範圍

第三輪 `after-morrow-1440/print-large-root2x-scrolled.jpg` 顯示筆記 top=774.5625、height=181.78125；儲存區約從 y=791 開始。畫面露出筆記上緣，下半部被儲存區覆住。既有可達性 gate 的 125.4375 px 是 viewport 交集，其 `uncovered` 只檢查可見區其中一個點，故此 case 的完成結果未量出整個未遮擋高度。

`print-large-root2x-wheel-origin.json` 已確證 pointer (558,650) 落在右側 work-body；該容器 clientHeight=439、scrollHeight=1943。四次 native wheel240 後 notes 的 y 依序為 1494.5625、1254.5625、1014.5625、774.5625；右側確實每次捲動 240 px。當前容器仍有約 544 px 可捲動。下一位 reviewer 可在相同畫面再向下捲一次，直接確認整個 notes 與儲存區的相對位置。產品來源保持第二輪原文，沒有為此改小字級或修改排版。

這份交接把「210 個既定斷言完成」及上述實際畫面分別記錄。原始照片、geometry、每個 wheel 步驟完整保存。

## 產品決策與實際結果

| 產品 | 明確構圖決策 | 普通使用者可完成的結果 |
|---|---|---|
| Stillwork | 空白狀態改為完整書寫面；主標直接表達開始動作。回覆以全文和細分隔線組織，下載入口放在每則文字旁。 | 建立並保存完整對話；逐則下載；開啟含原圖的長文件，在 Station 17 由 Read 切回 Edit；原生 Undo／Redo、保存、離線草稿恢復。 |
| MANRI | 中文與攝影為首頁主角，英文降為短註；桌面安排筆記與完整客戶需求並排。窄字級空間讓姓名用滿寬、原生日期單獨換欄。 | 客戶下載 app 原生 EML，攝影師從既有匯入入口直接接續，保留全部欄位與原圖；手機重載返回選中的案子與未完成筆記。 |
| Morrow | 手機長表單保留既有原稿比較區；窄字級空間的編輯狀態使用原圖＋Details，完整身份在非編輯時滿寬呈現。 | 編輯長規格／備註時可看原圖、打開完整圖；修改墨色與所有規格、使用既有 Discard、文字 Undo／Redo、保存與離線草稿恢復。 |
| Frame | 可編輯作品名與動作合併為主標頭；客戶／編號／狀態／日期收進既有身份列，減少上方重複層級。 | 長作品名、完整原圖、尺寸、四個材料價格與總價同屬工作面；正常 Save 完成後重載，及離線未完成草稿都恢復。 |

### 已親看且成立的視覺結果

Stillwork 第二輪桌面主標為 44 px，回覆與正文同起點 x=597；第一輪誤留的灰底及向左偏移已修正。320 px 首屏保留所有輸入欄位與保存動作，Station 17 長文切換留在當前段落。這次回覆串的差異能由同一完整內容直接看出。

MANRI 首頁的英文從競爭主標的尺寸改成桌面約 21.6 px 的次要短註；中文與原攝影構圖保留。此層級變化以桌面配對圖為依據。手機原版已隱藏該英文，所以手機改善來自詢問入口詞彙、選案恢復及工作區排版。

Frame 桌面原圖及材料工作區上移約 46 px。320 px 的尺寸、四種材料價格與 1,696 總價仍可見。兩種 200% 文字 focus 圖中完整筆記與儲存列可到達；動態重繪材料後字級保持 200%。

Morrow 第一輪普通 320 px 長備註圖已能同時看原稿。親看 200% 圖後發現黏住的身份標題過高，第二輪改成編輯中比較區。實際 root2x 手機畫面的標題區高 170.21875 px，原圖高 118.03125 px；筆記字級 30 px，完整字串保留。MANRI 手機 root2x 的原生日期欄落在 x=32..288、寬 256 px；頁寬回到 320 px，姓名正常分行，狀態提示回到文流。

## 修改範圍

完整檔案位於 `evidence/v08/ordinary-evolution-238/overlay/`，路徑相對 canonical 相同。

| canonical 路徑 | 行數 | 內容 |
|---|---:|---|
| docs/demo/demo.js | 979 | 開場詞彙、回覆標記、Read／Edit 位置轉換 |
| docs/demo/refinement-214.css | 53 | 開場書寫面與回覆組織 |
| docs/demo/sw.js | 5 | 此版離線 shell cache 名稱 |
| docs/studies/plain-brief-photography/app.js | 529 | 詢問詞彙、原生 EML 附件匯入、選案恢復 |
| docs/studies/plain-brief-photography/index.html | 94 | 詢問入口、owner 匯入接受 EML |
| docs/studies/plain-brief-photography/evolution.css | 236 | 首頁中文／英文層級 |
| docs/studies/plain-brief-photography/studio.css | 51 | 桌面需求與安排並排、放大欄位重排 |
| docs/studies/plain-brief-photography/sw.js | 5 | 此版離線 shell cache 名稱 |
| docs/studies/morrow-press/styles.css | 132 | 手機原稿比較區與放大排版 |
| docs/studies/morrow-press/sw.js | 1 | 此版離線 shell cache 名稱 |
| docs/studies/frame-studio/app.js | 66 | 主標頭／身份結構、Save 進行中及完成回饋 |
| docs/studies/frame-studio/style.css | 149 | 主工作面層級、清單可讀性 |
| docs/studies/frame-studio/sw.js | 5 | 此版離線 shell cache 名稱 |

`source.patch` 為這 13 檔相對 f1 的完整 331 行 patch。Morrow 的產品 JavaScript 沿用 f1。Frame 原寫入流程與 transaction 順序沿用 f1；正常保存未重現持久化遺失，因此修改止於真實 busy／完成回饋。

## 完整輸入與產物

`inputs/` 中的五份檔案原樣取自 224 最後完成的 native 匯出：

| 原生輸入 | 保留內容 |
|---|---|
| stillwork.json | 1 則完整對話、9 則完整回覆、2 份文件、另一份既有未完成草稿；24 個站點長文與原圖 |
| photography.json | 所有客戶欄位、2 個作品參考、2 張完整原圖 |
| photography-owner.json | 4 筆詢問、完整客戶資料、歷程與原選中案 |
| morrow.json | 6 筆印件、6 張完整原始 SVG、既有另一筆 draft |
| frame.json | 9 件作品、完整原圖／metadata、既有另一件 draft、順序與工作室設定 |

重播從 native 匯入入口開始，從原生匯出／下載入口讀回產物。每一欄完整比較，圖片下載用原始 bytes 比較。重播只在允許更動的筆記、規格、時間或新增詢問處更新預期值；沒有縮短 fixture、移除原圖或清掉既有草稿。MANRI EML 直接取該 app 剛產生的完整郵件檔，沒有寄信。

## 重播方式與原始資料

準備器 `runner/prepare-and-replay.py`（71 行）建立新的 runtime 與私人工作樹，保存該次完整 overlay／runner／patch／inputs；before 由精確 f1 git archive 取得，after 疊相同候選。兩個版本的 viewport 為 1440×900、320×740，各 case 使用獨立 browser context。browser executable 固定為 parent 授權的 chromium-1255。

最新 `runner/replay.mjs` 為 623 行。`runtime-3-morrow-runner.patch` 記錄第三輪相對第二輪的最小 observer 差異。

`runner/text-enlargement.f1.mjs`（132 行）取自 f1。兩種 200% 文字測法分別包含與不包含 root；記錄每個原字級與實際字級、line-height、原生 appearance。動態材料重繪後另比對新節點字級。每個 case 保存所有完整原生匯出、下載原圖、配對 screenshots、geometry、字級 measurements、axe 結果和 result.json。

原始輪次全部保存：
- `runtime-1-stillwork/`：初始配對與手機 Transfer 觀察器錯誤。
- `runtime-2-stillwork/`：手機先經既有返回入口再開 Transfer；桌面三個 CSS 實際問題修正。
- `runtime-1-other-products/`：12 案原始結果。Morrow 與 Frame 四案均完成；MANRI 桌面完成，320 的 f1 與初版候選 root2x 均在 375 px 溢出處停止。
- `runtime-2-other-products/`：同完整資料的 MANRI 兩案及 Morrow 手機完成；Morrow 桌面在 wheel 指向左側清單的觀察器錯誤停止。
- `runtime-3-morrow-desktop/`：只修 wheel x 的 viewport 限制；產品來源未改，桌面流程 22 checks 完成，最後實際截圖的可見範圍如上。

最終結果以同一產品來源的完成輪次組合判讀，保留所有前輪失敗與截圖。整體 patch 不會把未重新執行的其他產品宣稱為第二輪重跑。

## 224 條目處置

ST-01／ST-02、MANRI-01／02／03、MOR-01、FR-01／02 對應上方實際修改與原生流程。MOR-02 使用產品已有的完整 Discard 及文字 Undo／Redo。FRAME-01 驗證正常 Save 完成再重載；保存期間極短時間 reload 未作為新持久化機制的理由。

## 配對畫面入口

以下均使用同一完整 native fixture、相同 viewport 與操作階段，路徑相對 `evidence/v08/ordinary-evolution-238/`：

| 視覺決策 | Before | After |
|---|---|---|
| Stillwork 桌面空白書寫面 | runtime-2-stillwork/before-stillwork-1440/01-empty-first.jpg | runtime-2-stillwork/after-stillwork-1440/01-empty-first.jpg |
| Stillwork 完整回覆組織 | runtime-2-stillwork/before-stillwork-1440/02-full-conversation.jpg | runtime-2-stillwork/after-stillwork-1440/02-full-conversation.jpg |
| Stillwork 320 長文切換 | runtime-2-stillwork/before-stillwork-320/05-station17-edit.jpg | runtime-2-stillwork/after-stillwork-320/05-station17-edit.jpg |
| MANRI 首頁層級 | runtime-1-other-products/before-photography-1440/01-home-first.jpg | runtime-2-other-products/after-photography-1440/01-home-first.jpg |
| MANRI 需求與安排 | runtime-1-other-products/before-photography-1440/03-owner-selected.jpg | runtime-2-other-products/after-photography-1440/03-owner-selected.jpg |
| MANRI 320 放大原生欄位 | runtime-1-other-products/before-photography-320/owner-large-root2x-focus.jpg | runtime-2-other-products/after-photography-320/owner-large-root2x-focus.jpg |
| Morrow 320 長備註比較原稿 | runtime-1-other-products/before-morrow-320/03-long-note-with-artwork.jpg | runtime-2-other-products/after-morrow-320/03-long-note-with-artwork.jpg |
| Morrow 320 放大編輯 | runtime-1-other-products/before-morrow-320/print-large-root2x-scrolled.jpg | runtime-2-other-products/after-morrow-320/print-large-root2x-scrolled.jpg |
| Frame 桌面工作面 | runtime-1-other-products/before-frame-1440/02-complete-selected-work.jpg | runtime-1-other-products/after-frame-1440/02-complete-selected-work.jpg |
| Frame 320 工作面 | runtime-1-other-products/before-frame-320/02-complete-selected-work.jpg | runtime-1-other-products/after-frame-320/02-complete-selected-work.jpg |

另已親看 Frame 320 的 `frame-large-descendants2x-focus.jpg` 與 `frame-large-root2x-focus.jpg`，以及對應材料重繪後的 scrolled 圖。所有截圖保留原始 runtime 檔名。

## root 整合

核對 13 個 canonical preimage 仍為 f1 對應來源後，可套用 `source.patch` 或逐檔複製完整 overlay。原始 source snapshot 為 `f1-source.json`（21 個明確來源檔案）。Bookshop、234 shipping 與其他研究產物未在這個 patch 內。

本交付是 builder 238 的來源與實測交接；232 採用分數與結論維持其封存版本。
