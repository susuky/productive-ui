# SVG-Edit v12 獨立操作審查

**FAIL。** 可重現的阻斷項目是貼上帶單位的合法長度後，欄位悄悄退回舊值，下載檔也保留舊值。三個螢幕寬度的兩組剪貼簿對照皆證實上游支援這項操作。另有鍵盤操作工具列後，焦點留在按鈕的現象。

受測版本為 `../reviewed-v12/site` 的 `document-history-v12`，依據 `../REVIEW-v12.md`。在讀取來源、作者驗收和上游對照前已將獨立初判寫入 `preliminary.md`。這份報告保留原始失敗，後續判讀分列測試假設、實際使用影響及上游對照。

## 可直接重現的資料遺失

1. Open 本目錄的 `jewel.svg`，選取右上角紅色矩形 `lark`。原寬度為 44，X 為 161。
2. 在 class 欄逐字輸入 `42px`，Ctrl+A、Ctrl+C、Escape，於寬度欄 Ctrl+A、Ctrl+V。輸入框顯示完整的 `42px`。
3. 按 Enter，寬度回到 44，文件歷史增量為 0。由選單 Save as SVG，原生下載中的 `lark` 仍寬 44。
4. 另開相同原始檔，用相同剪貼簿操作把 `35mm` 貼到 X，按 Tab。v12 的 X 仍是 161。上游按相同順序操作，每案新增一次歷史，原生下載寬度為 42，X 為 132.28。

下表為三尺寸逐案另開新環境的結果。每個值都取自下載檔的獨立渲染。逐字輸入與整串貼上分開比較，以免將上游逐字輸入時已存在的問題混入回歸判斷。

| 欄位與操作 | 正確渲染值 | 上游 | v12 | v12 歷史增量 |
| --- | ---: | ---: | ---: | ---: |
| 寬度貼上 42px，Enter | 42 | 42 | 44 | 0 |
| X 貼上 35mm，Tab | 132.28 | 132.28 | 161 | 0 |
| 寬度逐字 42px，Enter | 42 | 4 | 44 | 0 |
| 高度逐字 0.25in，Tab | 24 | 0 | 28 | 0 |
| X 逐字 35mm，Enter | 132.28 | 3 | 161 | 0 |
| Y 逐字 0.5cm，點其他物件 | 18.90 | 0 | 10 | 0 |
| 寬度逐字 27pt，Tab | 36 | 2 | 44 | 0 |
| 高度逐字 2pc，Enter | 32 | 2 | 28 | 0 |
| 純數字寬度 039，Enter | 39 | 39 | 39 | 1 |

單次整串 `keyboard.insertText` 同樣在上游成功、v12 失敗。所有 6 例真實 Ctrl+C／Ctrl+V 對照均檢查提交前的內容、提交後的幾何、歷史增量及檔案。上游另有 `ext-opensave.js` 讀取 null.name 的 console 記錄，故以瀏覽器錯誤也視為失敗的通用腳本統計時，上游完整案例狀態呈現失敗。上游剪貼簿 30 項數值、格式與檔案檢查全部通過，兩組原始下載可直接開啟。

- `v12-paste/320-unit-42px-paste-1-typed.png`、`v12-paste/320-unit-42px-paste-2-committed.png` 為貼上後與提交後的畫面。
- `upstream-paste/320-unit-42px-paste-observed.svg` 與 `v12-paste/320-unit-42px-paste-observed.svg` 為寬度對照。X 的檔名將 `42px` 改為 `35mm`。每一檔附 `.svg.json` 讀值及 `.svg.png` 異頁渲染。
- `upstream-fresh/`、`v12-fresh/` 為每案新環境的逐鍵和整串對照。較早的 `upstream/` 連續試驗在高度變成 0 後失去可點擊物件，已完整保留。

## 鍵盤焦點

Tab 到 Undo 按 Enter，Tab 到 Redo 按空白鍵，各完成正確的一次歷史操作。三尺寸皆在按鍵後保留 `tool_undo` 或 `tool_redo` 焦點，Escape 後相同。針對「鍵盤返回畫布」的立即焦點檢查有 6 個失敗，詳 `acceptance/*-tab-history.json` 與 `keyboard-evidence/*-keyboard-return.json`。滑鼠及觸控按鈕會釋放焦點。實際點回畫布選取路徑後，方向鍵可直接移動。按 Enter 復原後立刻使用 Ctrl／Meta 搭配 Y 或 Shift+Z 的 12 個案例都能重做，詳 `tab-shortcuts/`。這個差異影響自動焦點返回，文件歷史命令本身正常。

## 通過的操作

| 範圍 | 已檢查的行為 | 證據範例 |
| --- | --- | --- |
| 命名色盤 | 新增 Mica，排序、刪色、改名 Harbor、刪除色盤、保存原生 JSON。1440 → 390 → 320 → 1440 在新環境匯入，保留三色及順序 | `acceptance/390-Harbor.json`、`acceptance/320-transfer.json` |
| 多選與套色 | 點 rect 加入群組、點另一個 circle 移除，以不同 tspan 加減文字，加入與排除單一路徑。觸控 Multi-select 與 Shift 滑鼠皆驗。逐個核對排除物件的填色，多個目標共用一筆歷史 | `acceptance/320-palette.json`、`acceptance/1440-shift.json` |
| 文字與中文輸入 | 新舊文字快速鍵入、游標中插、注音取消、海／鹽與雞／月連續提交、逐次復原重做。重新進入文字欄後再測各 Ctrl、Meta 組合，畫布與工具列分別操作 | `acceptance/390-ime.json`、`keyboard-evidence/320-ime-new-shortcuts.json` |
| 文字排版 | tspan 固定座標、相對 dy、逐字 x/y 三種版型。原生另存、全新環境重開、Home／End／方向鍵純導覽無新增歷史，追加內容可復原。移動、拖曳、屬性與矩陣對應到畫布字元位置 | `acceptance/320-coordinates-positions.svg`、`acceptance/390-multiline-move.json`、`acceptance/1440-edit-east.json` |
| 屬性 | 重複 ID 保留原值，改名 kite-47，class 設 fin east2，Undo、Redo、另存及續編。純數值 x、y、寬、高多位數只提交一次，旋鈕方向鍵、Escape、旋轉與切換目標正常 | `acceptance/390-identifier-labels.svg`、`acceptance/320-numbers.json` |
| 文件 | 空白至 A、A 至 B 的 Open、Undo、Redo，選檔器零檔案取消，New 取消與確認，Save、Save As、重開續改。檔名、240×180 與 210×145、圖層、物件和下載逐一比對 | `acceptance/1440-documents.json`、`acceptance/320-new.json` |
| 宿主操作 | 在 Dunes 新圖層繪製矩形與線，旋轉 23 度，組合矩形與路徑、移動、解散並匯出。手機橫滑工具列有位移，歷史、選取及模式不變 | `acceptance/320-host-drawn.svg`、`acceptance/390-group.json`、`acceptance/320-history.json` |

## 實測方式與紀錄範圍

Playwright 搭配 Chromium，1440×900 使用滑鼠，390×640 與 320×480 使用行動裝置模式及觸控，CSS 寬高逐頁檢查。手機多選用原生觸控。Shift 另接滑鼠和鍵盤於三種尺寸操作。拖曳採原生指標或 CDP touch 序列，注音合成使用 Chromium Input.imeSetComposition 與 Input.insertText。文字輸入無刻意延遲。編輯器內的 evaluate 只讀取幾何、選取、焦點及歷史。下載由瀏覽器事件保存，Python ElementTree 獨立解析並檢查 SVG 根元素及 ID 唯一性，再由隔離的 Chromium 頁面直接開啟下載原檔、取值、截圖。

整合驗收 `acceptance/` 有 57 個跨尺寸案例、749 項檢查，48 案完整通過，33 個未通過的檢查分為單位相關 27 項與自動焦點 6 項。另有鍵盤、上游與單位獨立重播。彙整 `results.json` 中 v12 共 108 案、980 項檢查、108 份原生 SVG，零瀏覽器錯誤與腳本例外。額外上游 33 案另列。相同問題的不同尺寸和輸入方式各自計數。

首輪原始結果依序為 `first/`、`second-pass/`、`third-pass/`、`fourth-pass/`、`fifth-pass/`、`sixth-pass/`，對應 initial.cjs 至 sixth.cjs。初始 Shift 座標偏移、次輪變數、局部坐標與畫布矩陣、歷史命令清空選取後需要重新點選、選單未關閉的檔案選擇器等待等差異及修正記在 preliminary.md。第五輪桌面分支於等待檔案選擇器時中止，手機成功結果保持原狀，修正為等候選單確實收起後在第六輪重播。完整重播不改寫前一輪資料。

## 初判後的來源核對

`../reviewed-v12/source/src/editor/components/seSpinInput.js` 的 #isValidValue 直接使用 Number(normalized)，帶單位字串得到 NaN，#commitValue 進入 #revertValue。相較上游，v12 在捕獲階段先標記 manualEdit，抑制提早提交的 change。這修正了多位數的中間值，也使整串貼上無法經既有長度換算。建議先讓允許長度的欄位解析合法 SVG 單位，再按既有歷史路徑一次提交。許可條件為同一輸入用逐字、整串及剪貼簿三種方式，實際尺寸相同，Undo 一次還原，Redo 和下載一致。

`../reviewed-v12/source/src/editor/panels/TopPanel.js` 的 Undo／Redo click 處理器只在 event.detail > 0 時 blur，鍵盤按鈕的 click 會留下焦點。作者 `../output/v12/native/accepted-readback.json` 記錄 87 案、345 個檢查，`atomic-fields.cjs` 的寬度和定位採用純數字。獨立測試補入合法長度貼上和換算的具體失敗。

## 重播

在 independent-v12 目錄執行以下任一命令。省略輸出參數時會新建一個帶時間的目錄。傳入已存在的目錄會直接停止，舊證據原樣保留。

```sh
node replay.cjs fresh-review
node replay.cjs fresh-clipboard clipboard
```

完整入口依序執行主測、補充鍵盤、獨立數值與剪貼簿對照。只重播剪貼簿可快速確認最小失敗。環境使用既有 Playwright、Node.js、Python 3 與 Chromium。可設定 CHROME、UPSTREAM_EDITOR、REVIEWED_EDITOR 分別指定瀏覽器及兩個站根目錄。重播檢出不合格項目會輸出結果並回傳 1。
