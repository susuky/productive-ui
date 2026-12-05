# Atlas21 / Kanso20：凍結後歸因

原始 cold review 在 **2026-12-05T11:07:32.857312Z** 凍結。本文是在凍結後、取得修正授權後閱讀 source 的工作紀錄。原始分數與 first-verdict 檔案保留；修正階段沒有重新評分。

## Atlas 快速輸入：撤回資料損失歸因

原始操作於設定 Save 後立即對背景重量、次數執行 Playwright `fill()`。那時原生 modal 還開著，背景欄位處於 inert 狀態。事件追蹤顯示重量與次數沒有 input 事件；RPE 的 `select_option()` 有派送 input/change，因此原始現象是重量、次數保持原值，RPE 改變。

依真正 pointer click → 鍵盤操作，實際可見欄位保留 **24 kg × 6、RPE 9**。Save、reload，以及另一個無 localStorage／IndexedDB 既存狀態的 context，透過帳號密碼表單登入同一個 fictional 帳號，都讀回相同內容。這條正確路徑在未修改資料邏輯的 Atlas20 已通過。

- 正確操作與 fresh login 的原始事件：`evidence/v08/daily-cold-20-followup/atlas-input-correction-events.json`。
- 已凍結更正：`docs/reviews/v08/daily-cold-20/post-freeze-correction.md`，其證據於 **11:16:46.870522Z** 固定。
- 原始 operations 15、retention 15 與 adoption No 受到這個誤歸因影響。75 分保留為原始紀錄；資料損失歸因撤回。
- Atlas21 沒有為這個測試事件問題修改輸入、同步或儲存資料的邏輯。後來的 Save 留在原頁與新組 Undo 是另外兩個真實操作成本的修正。

## Kanso：畫面裁切的真正原因

三種證據分開讀：

| 層次 | 原始觀察 | 歸因 |
|---|---|---|
| DOM 導覽／縮略標籤 | 可包含縮略與裁切文字 | 只用於確認入口與標籤，未據此判斷原生文字是否保存 |
| Live canvas 與 fresh context 實際 screenshot | 原始文字右端顯示到「22」，完整「:41」被裁掉 | 原生文字框的實際寬度過小 |
| 實際下載 .excalidraw 與 PNG | text/originalText 都是「風聲採樣 B-07\nRain break / 22:41」；PNG 也完整 | 內容存在，live render 的字型尺寸處理有缺陷 |

原生 text object `4eZSQGNQxId6Amcog-r3U` 使用 Excalifont、20px、lineHeight 1.25、自動寬度、無 container。原始 width 是 **148.30078125**；載入 Excalifont 後，瀏覽器對完整英文行的實測寬度是 **182.23983764648438**。高度保持 50。

本機 Excalidraw **0.18.1** 的 `node_modules/@excalidraw/excalidraw/dist/dev/chunk-4FTI6OG3.js`：

- `Fonts.onLoaded` 清除 shape 與字寬 cache，再要求 scene 更新；這段沒有重寫既有 text element 的 width。
- `restoreElements` 的 `refreshDimensions` 分支位於 `repairBindings` 檢查之後。第一次只傳 refreshDimensions 的嘗試沒有改變寬度，其實際下載檔與畫面保留。
- 最終修正在 font ready／loadingdone 時安排下一個 rendering frame，使用原生 restore/measure API 更新未綁定、自動大小文字的 width/height。手動大小文字、綁定文字與筆記卡片不走此路徑。
- 尺寸更新使用原生 `CaptureUpdateAction.NEVER`。真實新增文字、可見 Undo、Redo 與再次 Undo 均通過；沒有用固定延遲掩蓋問題。

最終同一原始白板的 live screenshot、fresh context、實際原生檔重開、PNG 都呈現完整 22:41。原生物件的文字、位置與高度保持，width 修正到 **182.23983764648438**。

主要證據：

- 原始：`evidence/v08/daily-cold-20/kanso-original-board-fresh-context-fit.png`、`downloads/kanso-board.excalidraw`、`downloads/kanso-board.png`。
- 修正後：`kanso20-release-original-board-fresh-context.png`、`kanso20-release-actual-download-reopened.png`、`downloads/kanso20-release-original-board.excalidraw`。
- 自動回歸：`native-font-regression-final/canvas-auto-text.json`，原生 File 匯入 → 實際下載 → fresh context 後，width 與 canvas measureText 均為 182.23983764648438，runtime errors 0。
- 隔離候選的指定驗證：`kanso20-isolated-targeted-result.json` 與其實際下載檔。

以上修正後證據皆位於 `evidence/v08/daily-cold-20-followup/`。

## 其他介面成本的處置

Atlas 的長標題、重複顯示整段筆記，以及隨 root 字體擴大的空白邊距，合力把待填組推到遠處。修正以現有設定入口承載完整標題／筆記、標題讀取時兩行、手機留白與圖示尺寸固定為可用觸控尺寸。真實文字仍按要求放大兩倍。

Atlas「新增組」本來就有直接按鈕；原 ledger 把新增也一起寫成巢狀操作，範圍過大。新組刪除後欠缺復原是真實成本，已在既有新增組同列加入「復原刪除」。已保存的組沿用明確刪除確認。

Kanso 長筆記標題在手機閱讀時限制兩行；聚焦原標題欄就展開全文，離開後回到閱讀高度。文件開啟時收起可切換的列表欄。繪圖工具維持既有單次點擊「繪圖」入口；匯出格式直接放進既有白板選單第一層，移除原本第二層。

## 共同工作目錄與隔離建置

Kanso App.tsx 在本工作進行中出現別人的 expense navigation 修改。這次實際擁有的改動只有將 document 納入 `setDeskReading(true)` 的一行條件。

公開 `kanso-after-source/src/App.tsx` 使用最初 source-before 加上這一行；owned patch 同樣只含這一行。混合的完整 snapshot 與未篩選 diff 已移到私人 artifacts。真 repo 的同期修改保留原樣。

最終 Kanso 候選從 `/tmp/kanso-v08/daily-cold-20-isolated-source` 建置到 **`/tmp/kanso-v08/dist-iteration20-isolated-release`**。原 `dist-iteration20-release` 留為中間混合 build，部署選用隔離候選。相關說明見 evidence 的 `concurrent-source-notes.md`。
