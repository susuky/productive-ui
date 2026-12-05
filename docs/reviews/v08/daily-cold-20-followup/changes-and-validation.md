# Atlas21 / Kanso20：修正與實測交付

## 正式候選

| Product | Frontend build | Release metadata | Neutral fixture setup |
|---|---|---|---|
| Training Atlas21 | /tmp/atlas-v08/dist-iteration21-release | docs/cases/products/atlas/v08/iteration-21/release-metadata.json | docs/cases/products/atlas/v08/iteration-21/fixture-setup.md |
| Kanso20 | /tmp/kanso-v08/dist-iteration20-isolated-release | docs/cases/products/kanso/v08/iteration-20/release-metadata.json | docs/cases/products/kanso/v08/iteration-20/fixture-setup.md |

Kanso 的 `/tmp/kanso-v08/dist-iteration20-release` 是曾包含同時進行的 expense 修改之中間 build，**不部署**。正式候選的 App.tsx 使用初始 source-before 加本次一行閱讀版面修正。真 repo 的同期工作保留。

原始 cold review 分數為 Atlas20 **75**、Kanso19 **85**。Atlas 快速輸入的資料損失歸因已更正，詳見原目錄的 post-freeze-correction.md；本文沒有修後分數、採用評分或世界級評分。

## 具體改動及結果

| 原始觀察 | 本次改動 | 實際結果 |
|---|---|---|
| Atlas320×568、文字2×，首待填欄位需 scrollY5091 | 長標題兩行；完整筆記放回現有設定入口；手機圖示、空白邊距維持合理 px 尺寸 | 最終相同 authored session 的首待填欄位 scrollY **728**，document scrollHeight3766 |
| Atlas長筆記占滿首屏 | 移除設定入口外的整段重複展示 | 完整 title/note 經設定表單與 fresh login 再讀仍完全相同 |
| Atlas設定標題在320px／2×換成四行 | 縮小空白邊距、保留關閉按鈕44px | 同尺寸、同文字放大，設定標題一行；Cancel可用 |
| Atlas Save 把尚有待記錄組的使用者帶回 history | 一般 Save 留在目前訓練，顯示保存與剩餘組數 | 真手機尺寸操作顯示「已儲存，3組待記錄」，URL保持；reload資料完整 |
| Atlas新加未保存組刪除後沒有可見Undo | 在既有新增組同列顯示「復原刪除」 | 真 click→鍵盤輸入25.5×5/RPE7.5與筆記，刪除、Undo、Save、reload、fresh login全部保存 |
| Kanso長note標題在手機2×占滿首屏 | 閱讀時兩行；聚焦原欄位展開；離開恢復閱讀高度 | 390×640／2×首屏有正文；點標題編輯與Enter回正文已測 |
| Kanso文件保留列表欄壓縮閱讀面積 | document 與 canvas 都以閱讀版面開啟；保留原列表切換 | 1440×900文件初開 list visible=0；完整title/離線段落仍在 |
| Kanso白板22:41在live/fresh畫面被裁切 | 字型完成載入後使用原生API重算自動文字尺寸 | width148.30078125→182.23983764648438，live、fresh、native file與PNG一致 |
| Kanso匯出需進入第二層選單 | 原白板選單第一層直接顯示格式 | 320×568／2×實際下載成功；選單在viewport內；沒有新增工具列控制或整列 |

Atlas Save 從分析等頁面進入時仍使用明確的 returnTo；「結束訓練」仍回歷史頁。已保存組使用既有刪除確認。本次 Undo 對象是原扣分案例中的新加未保存組。

日常工作持續新增內容，因此最終 Atlas 是10個已記錄／13組，包含本次 Undo 保存的新組；長title與完整訓練note沿用獨立 authored fixture。首待填數據的原始與最終 snapshot 都保存。

## 真實資料保存

Atlas 的最終新context在登入前為 cookies=[]、origins=[]，透過可見帳號／密碼表單登入同一fictional帳號：

| 內容 | 保存讀回 |
|---|---|
| 正常快速鍵盤輸入 | 24kg ×6、RPE9 |
| 離線記錄、恢復連線 | 52kg ×8、RPE7 |
| 新組刪除後Undo | 25.5kg ×5、RPE7.5，完整自創筆記 |
| 長訓練名稱及長note | 與原始輸入完全相同 |

證據：`atlas21-final-fresh-login-result.json`、`atlas21-final-fresh-login-undo-readback.png`、`atlas21-release-save-stays-on-workout.png`。

Kanso 在原始自創白板增加原生文字「交接檢查 / 23:07」，可見Undo移除、Redo恢復、再Undo回到原白板。實際下載原生檔與PNG後，在新context重開，原物件完整22:41、相同字框寬度。新context也讀回長note與離線段落。

證據：`kanso20-release-actual-download-reopened.png`、`downloads/kanso20-release-actual-download-reopened.excalidraw`、`downloads/kanso20-release-original-board.png`、events.jsonl的native_undo_redo與final_native_workflow。

## 字體放大矩陣

測量所有有實際rendered geometry的DOM元素與HTML root，包括可滾動到的內容。先保存所有baseline，再將每個fontSize及numeric lineHeight改為絕對px×2。line-height:normal保留normal。使用test-only stylesheet停用transition／animation。原生canvas文字屬scene內容，另以原生尺寸與實際像素驗證。

| Viewport | Atlas最終session samples | Kanso note samples | Kanso最終board samples | 最終倍率錯誤 |
|---|---:|---:|---:|---:|
| 1440×900 | 489 | 596 | 663 | 0 |
| 1024×768 | 482 | 595 | 615 | 0 |
| 390×640 | 450 | 263 | 280 | 0 |
| 320×568 | 450 | 263 | 279 | 0 |
| 390×420 | 450 | 263 | 280 | 0 |

Atlas HTML root 是16→32px，numeric lineHeight25.6→51.2px。Kanso HTML root16→32px、lineHeight normal。1024白板的responsive toolbar會替換DOM，首輪51個失配留在raw；用目前節點路徑重新取得未放大的baseline後，最終615個樣本全部正確。

報告檔：`atlas21-final-session-matrix-report.json`、`kanso20-release-note-matrix-report.json`、`kanso20-delivery-board-font-report.json`，每個條件都有normal／2× screenshot與raw samples。

## 測試與隔離候選確認

- Atlas final build-v3：exit0。
- Atlas TypeScript：exit0。
- Atlas保存與Undo回歸：15 pass、0 fail，涵蓋planned／recorded狀態、reload、明確Finish與returnTo。
- Kanso原生font browser regression final：exit0，真UI建立白板、原生檔匯入、實際匯出、fresh backend readback，runtime errors0。
- Kanso隔離build-v2：TypeScript＋Vite exit0。
- 隔離候選指定驗證於 **2026-12-05T11:59:08.125295Z** 通過：兩個無storage新context、同一原始長note與白板、native／PNG實際下載重開；263個note樣本與279個menu樣本全部精確2×；runtime errors0。320px選單x75.171875、width244.828125，right320；y100、height358，bottom458。

隔離候選的note/canvas/export source與上述已驗證的owned source相同；App.tsx回到初始baseline加reading-layout一行。完整過程在 `isolated-build-events.jsonl`、`kanso20-isolated-targeted-result.json`、`kanso20-isolated-build-v2.log`。

## 保留的失敗與方法修正

所有原始截圖、實際下載、事件與失敗保留，包括：

- Atlas20原始背景fill未送出input的誤歸因與正確click／keyboard對照。
- private Atlas restart曾使用不同DEV_AUTH_SECRET，恢復同一fixture的原secret後新登入完成。
- 初次Kanso尺寸修復缺少repairBindings，native寬度仍舊，已保留下載。
- 新文字試點擊落到原生色盤，hit-test原始DOM結果保留；改點真正canvas並等待native textarea可見後，正常輸入與Undo／Redo通過。
- 初版新增export圖示擠出390px／2×工具列，改用既有選單第一層；失敗圖保留。
- 回歸測試「已儲存」文字同時對到可見按鈕及隱藏popover，改為可見role button。
- 隔離建置第一輪漏複製前端引用的server/shared來源，補齊後build0；首輪錯誤log保留。
- 隔離測量初版保留舊DOM reference，responsive換節點後報錯；改用目前路徑，保存每輪raw，最終0 mismatch。

## 清理與交付範圍

原主worker關閉10個contexts及其browser／fixture children，exit0並drain完成。隔離候選兩輪各自關閉其contexts與fixture，最後成功輪也已exit0、drain。3001、3015、4310、5840、5944、5954、5964全部仍監聽。詳見 `cleanup.json`、`isolated-cleanup.json`。

本工作沒有stage、commit、push或修改Skill。公開source-before／source-after與owned patch位於本次evidence目錄。精確可stage清單見本目錄 `staging-manifest.txt`。正常服務的前端部署由父工作者使用上方正式候選執行。
