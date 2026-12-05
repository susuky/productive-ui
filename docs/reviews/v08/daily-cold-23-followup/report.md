# 日常工作追蹤：Training Atlas 24 / Kanso 23

本次交付已凍結：Atlas 6 個檔案、Kanso 7 個檔案的窄幅修改，兩份 patch 在凍結當下對實際專案執行唯讀 `git apply --check` 均為 exit 0。這 13 個實際檔案當時仍與保留的來源基準逐位元相同；實際專案既有的 expense、backup、workspace 修改都已納入基準。[整合資料](files/freeze.json) · [Atlas patch](files/patches/atlas.patch) · [Kanso patch](files/patches/kanso.patch)

原始獨立評閱維持 Atlas **92**、Kanso **91**，每日採用皆為 **Yes**、世界級皆為 **No**。本頁記錄封存後的建置與驗證；沒有追加評分。[原始封存](../daily-cold-23/phase1-seal.md)

## 修正與實際結果

| 原始扣分或具體觀察 | 修改 | 已看到的結果 |
|---|---|---|
| Atlas 記完唯一一組後，「新增組」隨群組收起 | 保留原按鈕於收合標頭同一列，使用既有 DOM | 直接記第二組、建立第三組草稿、重新整理，最後記完三組；每組之後仍能直接新增 |
| 已有資料的 Atlas 登入瞬間出現初次使用引導 | 等首次紀錄同步完成才判定新手空狀態 | 新瀏覽器實際登入的 DOM 變更記錄沒有錯誤引導閃現 |
| Atlas 離線回顧顯示 Failed to fetch | 原錯誤位置顯示「目前離線，連線後重新整理回顧。」 | 離線筆記寫入、離開、回到原訓練與重新連線儲存均保留原文 |
| Atlas 同步狀態字小且斷行 | 既有頁尾顯示短狀態、13px、不拆字；完整狀態保留於 accessible label / title | 正常及兩倍字級的首頁檢查可讀、可操作 |
| Atlas 109 字長標題主導首頁 | 首頁長標題摘要縮為三行；原值與既有完整編輯入口保留 | 同一份輸入的桌面卡片 611→406px，標題區 299→94px |
| 前蹲在首頁變成 Front Squat | 首頁與記錄頁共用既有動作名稱轉換 | 首頁預覽也顯示「前蹲」 |
| Kanso 特色卡與工作清單的接續入口不夠清楚 | 「繼續 →」放在既有特色標題旁 | 同一列即可辨識繼續工作；沒有新增功能列 |
| Kanso 第一次 Ctrl+A 只選目前區塊 | 內容編輯器的 Ctrl/Meta+A 選取整份目前文件 | 一次按鍵選到完整文件；原生標題文字欄維持原有全選行為 |
| Kanso 短手機在正文取得焦點時隱藏整個標題 | 移除該隱藏規則，讓標題留在正常捲動流程 | 正文編輯與 Undo 後標題仍存在 |
| Kanso 長標題在正常／兩倍字級佔據多個畫面 | 完整原生 textarea 以有限可見高度、原生內捲動呈現 | 320×568 的正常標題 350→59px；兩倍字級 1,400→119px |
| Kanso 清單摘要偏小、偏淡 | 摘要 14px 並提高前景色強度 | 正常工作清單保有同樣列結構，摘要更易辨識 |

上述比較保留相同原始長標題與內容。[修改前量測](files/matched-before.json) · [修改後量測](files/matched-after.json) · [原始輸入](files/original-inputs.json) · [Atlas 操作結果](files/atlas-validation-v2.json) · [新登入與資料讀回](files/fresh-context-checks.json)

### 首頁最後調整

Atlas 的資料模型本來就提供上次恢復分數與實際日期。今天的讀數尚未到達、且有上次讀數時，首頁現在直接顯示 **74 /100**，並在原有日期位置標明 **「上次 12/04 · 今日待同步」**；點擊連到 12/04 的紀錄。當日有讀數時顯示當日數字；沒有可用讀數時保留空值。

短標題、尚未加入動作的桌面訓練卡，改用較短的既有網格配置，卡片由約 361px 降為 **287px**。手機沿用原有單欄排列與靠前的主要動作。[20 個短／長標題首頁狀態](files/final-atlas-home-validation.json) · [恢復狀態檢查](files/recovery-state-validation.json)

Kanso 的渲染稽核另指出 11px 導覽／章節文字、18px 樹狀展開按鈕與 320px 畫面「整理」對比 4.4:1。已把相關文字調為 12px、展開按鈕調為 24px 並沿用原列高度、將「整理」改為正文色。實際展開／收合後，焦點還揭露 13px 拖曳把手與 23px 更多按鈕，兩者亦在既有列內調至至少 24px。最後 10 個導覽狀態與 2 個受影響編輯狀態通過。[原始稽核](files/interface-audits.json) · [焦點後的原始發現](files/focused-navigation-before-final.json) · [最後導覽與編輯檢查](files/final-kanso-focused-validation.json)

## 完整長標題確實可讀

除了比對欄位值，也實際以原生文字操作走過完整標題：

- Atlas：點入既有標題欄，Home、連續 ArrowRight、End。每個可見捲動位置留圖，讀到最後的日文結尾。
- Kanso：點入原生 textarea，Control+Home、連續 ArrowDown、Control+End。逐段保留重疊的可見文字與末尾畫面。
- 每個產品各涵蓋五種尺寸的正常與兩倍字級，共 **20 組完整閱讀軌跡**。另外實際追加文字再 Undo，原始 109 / 110 字標題仍完整。
- 一般短標題另有桌面與手機畫面，讓日常比例可與壓力輸入一起檢視。

[完整可見閱讀圖序](title-reading.html) · [Atlas 最後閱讀軌跡與實測字級](files/atlas-validation-v2.json) · [Kanso 閱讀軌跡](files/title-reading-traces.json)

## 真實日常流程

### Training Atlas

以原始長標題、452 字多語筆記與 62.5×8、65×7、60×10 三組資料操作。第一組後直接新增第二組，第三組保留草稿後重新整理。離線追加原始離線段落，從今日頁回到原訓練，確認筆記後重新連線儲存。用全新的瀏覽器工作階段，從帳號／密碼表單登入，讀回完整標題與筆記。

使用可見下載按鈕取得 Strength Level CSV，再透過原生檔案選擇器載入。畫面顯示 133 個有效資料列、3 個新增組數與 130 個待確認組數，並完成確認匯入。格式欄位差異與略過項目保留在產品原有預覽中。[實際 CSV](files/atlas-training-export.csv) · [匯入預覽](after-atlas-native-csv-preview.png) · [首次載入變更記錄](files/initial-records-load.json)

### Kanso

以原始 110 字標題與多語長文續寫；離線回到探索區再開啟文件、離線重新整理、連線後重新載入，都保留原文與新增段落。下載 Kanso JSON、以原生檔案選擇器匯入，再用新瀏覽器工作階段讀回，標題與渲染正文逐字一致。

白板使用原始下載的 .excalidraw 檔案經可見匯入入口建立工作副本，實際選取文字物件、拖曳移動、Undo、雙擊編輯末句、使用手形工具平移。下載前後原生檔案比對物件 ID、位置、尺寸及原文；Undo 回到原座標，平移保留物件座標。編輯後的原生檔再匯入、換新瀏覽器工作階段讀回，物件內容與幾何一致。[筆記 JSON](files/kanso-note-native.json) · [白板原始檔](files/kanso-canvas-before.excalidraw) · [移動](files/kanso-canvas-moved.excalidraw) · [Undo](files/kanso-canvas-undo.excalidraw) · [編輯後](files/kanso-canvas-edited.excalidraw) · [新工作階段](files/kanso-canvas-fresh.excalidraw) · [白板結果](files/canvas-validation.json)

## 尺寸、文字放大與狀態方法

固定尺寸為 **1440×900、1024×768、390×844、320×568、390×420**。文字放大先讀取每一個當前 HTMLElement 的 computed font-size 與數值 line-height，包含 HTML root，再各別施加 2× CSS 規則；保留非數值 normal 行高。操作後對新建／替換節點重新取得基準，確認實際大小、節點數與比例。最後結果的 root 為 32px，差異與未涵蓋節點均為零。沒有以整頁縮放或只改 root font-size 充當個別字級放大。

Atlas 編輯欄、Kanso 文件與白板都完成五尺寸的實際操作。白板另在三個手機尺寸建立 has_touch/is_mobile 新工作階段，以兩個真實 CDP 接觸點把距離由 70 增至 170；瀏覽器 visualViewport.scale 維持 1。[手機觸控記錄](files/canvas-touch-validation.json)

恢復資料分支採用新瀏覽器工作階段的固定客戶端日期：2026-12-04 對應 fixture 中已存在的當日讀數；2020-01-01 早於所有 fixture 讀數。儲存紀錄不變；正常時鐘驗證今日待同步。日期控制與各狀態可見文字逐項保存在檢查檔。

最後 CSS 調整後，只重查受影響的導覽、手機與編輯區；較早完成的原生檔案流程、白板操作與五尺寸完整檢查保留。導覽資料中的 build 欄位記錄檢查所用版本。

## 保留的失敗與修正

1. 初次隔離來源複製漏掉五個被名稱篩選排除的巢狀 runtime JSON；補回來源基準與候選樹，初次 fixture 啟動失敗保留。
2. 第一次候選 build 的動作名稱 import 來源及組字判斷 import 有誤；修正後建立新的 build log，原失敗 log 保留。
3. 同一 hash 路由沒有真正重新載入，保留了上一個對話窗與測試字級樣式；改為每種尺寸明確 reload，初始結果與最後結果分開保存。
4. 在短畫面兩倍字級、標題取得焦點時，筆記欄位位於捲動區下方，量測工具回報不可見；保留開啟時狀態，實際點入筆記欄後再量測可到達的書寫區。
5. 手機導覽第一次 CSS 文字替換誤改到 save-status；還原該檔來源基準，針對 mobile-dock 的完整規則修改，保留失敗手機稽核。
6. 原生 modal 背後的不可操作元素所產生的幾何警告，依實際前景焦點與操作範圍判讀。

[完整動作與錯誤記錄](files/actions.jsonl) · [初始稽核](files/interface-audits-initial.json) · [第二次局部稽核](files/interface-audits-v2-partial.json) · [手機失敗狀態](files/final-kanso-navigation-failed-state.json)

## 凍結與整合

| 項目 | Atlas | Kanso |
|---|---|---|
| 候選來源 | /tmp/atlas-v08/daily-cold-23-followup-source | /tmp/kanso-v08/daily-cold-23-followup-source |
| 最後靜態輸出 | /tmp/atlas-v08/dist-iteration24-candidate-final | /tmp/kanso-v08/dist-iteration23-candidate-frozen |
| 修改檔案數 | 6 | 7 |
| Build | exit 0 | exit 0，含 TypeScript |
| 額外 TypeScript 檢查 | npm run typecheck → tsc --noEmit，根目錄 tsconfig.json，exit 0 | 由 build 執行 |
| 實際來源上的唯讀 patch 檢查 | exit 0 | exit 0 |

[Atlas 最後 build](files/atlas-candidate-build-v3.log) · [Atlas 最後 typecheck](files/atlas-typecheck-v2.log) · [Kanso 最後 build](files/kanso-candidate-build-v5.log) · [整合說明](integration.md)

後續實際來源套用與部署由 root 負責。本工作者保留獨立來源、假資料庫、瀏覽器與程序，沒有 stage 或 commit。公開檔案清單排除 private profile、資料庫及憑證。[精確公開清單](public-manifest.json) · [清理記錄](files/cleanup.json)
