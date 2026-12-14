# SVG-Edit v30 獨立操作審查

**首次儲存選項在三個尺寸都能閱讀與操作。桌面純鍵盤流程有兩項缺陷，v29 與 v30 均可重現。** 手機可透過原生開檔、另存與重新開啟完成編輯。桌面鍵盤能移動物件、復原、重做與按 S 下載，開檔和指定另存仍要點擊選單。

## 先看兩個可重現問題

1. **Shift+Tab 使焦點跳到背景。** 全新 1440 × 900 工作階段，第一個焦點在儲存下拉選單。按 Shift+Tab 會到背景 Main Menu，Enter 可展開主選單，儲存對話框依然開著。再按 Escape 收合主選單，焦點落在 BODY。初始、從核取方塊退回選單、正向繞完一圈後再回退，三種序列在兩版都重現。正向按三次 Tab 到 Cancel 後 Enter 可關閉。第一輪紀錄裡的 cancel 步驟有這項失敗，該步驟保留原名和原始焦點。
2. **主選單 Enter 收合後沒有執行開檔或另存。** 先關閉儲存框，再移到 Main Menu，Enter 展開，方向鍵選到 Open SVG 或 Save as SVG。兩版都量到實際焦點位於目標項目，頂端分別為 74.20 和 139.33 CSS px。Enter 後焦點回到 BODY，分別沒有收到 filechooser 與 download。重新展開並點擊同一項目，兩個事件都出現。S 也會送出下載。

| 1440 × 900 鍵盤對照 | reviewed-v29 | reviewed-v30 |
| --- | --- | --- |
| 首個選單 Shift+Tab → Enter | Main Menu，背景展開 | Main Menu，背景展開 |
| 正向 Tab 三次 → Enter | Cancel 關閉 | Cancel 關閉 |
| Open SVG 焦點 → Enter | 命中，無 filechooser | 命中，無 filechooser |
| Save as SVG 焦點 → Enter | 命中，無 download | 命中，無 download |
| 點擊上述兩項、按 S | 開檔、另存、下載成功 | 開檔、另存、下載成功 |

[焦點跳出後的畫面](focus01/reverse-Enter.png) · [Open SVG 焦點](pass01/1440-key-target-open.png) · [Save as SVG 焦點](pass01/1440-key-target-save-as.png) · [v29 事件](keys-v29/observations-1440.json) · [v30 事件](keys-v30/observations-1440.json)

## 首次開啟

| 實際 CSS 視窗 | 說明區可用／內容高度 | 選單寬 × 高 | 選單右緣 | OK / Cancel 各自高度 |
| --- | --- | --- | --- | --- |
| [1440 × 900](pass01/1440-entry.png) | 83 / 83 | 396 × 36 | 918 | 36 |
| [390 × 640](pass01/390-entry.png) | 116 / 116 | 314.8 × 44 | 352.4 | 44 |
| [320 × 480](pass01/320-entry.png) | 133 / 133 | 250.4 × 44 | 285.2 | 44 |

首次畫面直接截取，頁面捲動皆為 (0, 0)。說明全文、箭頭、記住選擇和兩個按鈕均在畫面內。320 的預設值最後幾個字被截掉，第三項關閉時停在「SVG co…」附近，展開右側末尾仍超出截圖。可縮短選項文案，讓資料保存範圍一次讀完。[320 選項展開](picker-320.png) · [第三項選定](pass01/320-choice-2.png)

三尺寸依序選擇只存偏好、不存偏好或 SVG、同存偏好與 SVG，再關閉和開啟記住選擇。手機取消再重新整理會重現選項。選擇只存偏好、勾選記住並確認後，三尺寸重新整理都直接進入編輯畫面。

## 真實 SVG 往返

輸入為 [trio.svg](trio.svg)，尺寸 180 × 132，含矩形、圓與三角形路徑。HTTP 主機名稱 ui-review.test 僅映射到 127.0.0.1，完整根目錄為 reviewed-v30/site。此來源的 File System Access API 為 undefined。使用者經 Open SVG 觸發原生 INPUT type=file，Playwright 在 filechooser 事件內選取檔案。另存以 Save as SVG 觸發 Chromium download，將收到的位元組原樣保留。用 Python ElementTree 獨立解析後，在全新瀏覽器工作階段以相同原生開檔路徑重開。

| 匯出檔 | 實際變更 | 其餘物件 | 重新開啟 |
| --- | --- | --- | --- |
| [1440-edited.svg](pass01/1440-edited.svg) | Tab 選取三角形後向右 1，第一點 (82,83) → (83,83) | 矩形與圓保留 | 再向下移 1 並復原成功 |
| [390-edited.svg](pass01/390-edited.svg) | 觸控拖曳矩形 (11,14) → (33,44) | 圓與三角形保留 | 再移 (-14,+10) 並復原成功 |
| [320-edited.svg](pass01/320-edited.svg) | 觸控拖曳矩形 (11,14) → (33,44) | 圓與三角形保留 | 再移 (-14,+10) 並復原成功 |

每次首次修改後都先復原再重做，三圖形的畫面座標與匯出解析一致。三檔保留形狀、顏色、ID 與根元素寬高，三角形改以相對路徑序列化，原本同範圍的 viewBox 被省略。另留 [桌面 S 快捷鍵下載](pass01/1440-shortcut.svg)。

## 程式對照與驗收條件

初判寫入後才讀取程式。extensions/ext-storage/storageDialog.html.js 使用受限容器寬度、選單 100% 寬度與粗指標 44 px 下限。Editor.js 第 67545–67558 行的 FocusCaptureMixin 透過文件與內層 shadow root 的焦點判斷首項。實測 select 位在 se-storage-dialog 的 shadow root 之內，反向焦點沒有被攔住。修正後應讓首項反向到 Cancel，末項正向回 select，全程保持背景不可操作。

Editor.js 第 64492、64542–64550 行的 Enter 流程取得選項並關閉彈層，extensions/ext-opensave/ext-opensave.js 第 268–270 行將實際操作綁在點擊。鍵盤選取時需把已選項送進相同操作。驗收時各按一次 Enter，應分別只出現一次開檔及下載事件。

## 操作紀錄與重播

Chromium 159.0.8154.6，en-US，deviceScaleFactor 1。手機使用 Chromium 觸控模擬，介面點按採 touchscreen.tap，拖曳使用 touchStart、touchMove、touchEnd。首次用觸控選擇原生浮窗列時，無頭 Chromium 將第二次點擊送到頁面核取方塊。[首次點擊結果](touch-picker-result-390.png) 已保留。重播以觸控展開，僅原生浮窗的列選擇使用按鍵。第一次在 127.0.0.1 的安全來源開檔時瀏覽器提供 showOpenFilePicker，未發出 input 選檔事件；後續改用上述本機 HTTP 主機，實際走原生 input。首次量測腳本誤讀 deviceScaleFactor 變數，改讀 devicePixelRatio 後取得畫面值。

[原始判斷](preliminary.json) · [結果](results.json) · [主試驗](pass01/observations.json) · [v30 焦點](focus01/keys.json) · [v29 焦點](focus-v29/keys.json)

由儲存庫根目錄執行，需 Node、Playwright Chromium 與 Python 3。預設另建重播輸出目錄，第二個位置參數可指定目的目錄。

~~~sh
F=.artifacts/joint-iteration/transfer-fifth/corrections/f03-focus
S="$F/independent-v30"
node "$S/replay.cjs" "$F/reviewed-v30/site"
node "$S/keyboard.cjs" "$F/reviewed-v30/site"
node "$S/keyboard.cjs" "$F/reviewed-v29/site"
node "$S/compare-keyboard.cjs" "$F/reviewed-v29/site"
node "$S/compare-keyboard.cjs" "$F/reviewed-v30/site"
~~~

主試驗耗時 19.509 秒，三尺寸平行觀察。其他各輪的起訖與實測秒數列於 results.json。Host 請求 gpt-6.3-astra / max。模型自述為 Codex，GPT-6 系列。實際 token 與成本均未回報，記為 null。
