# Markdown Workbench 第 1 組匿名操作評審

**攜帶講義與書籤換裝置，我會選 M08。** 它在 320×480 同時顯示七章，唯一保留混合換行編輯檔的每個原始分隔符。用鍵盤頻繁在正文與目錄間切換，M03 從編輯器直接叫出搜尋最順，但下載 HTML 會丟掉一個勾選。M04 的行號、樹線與閱讀高亮最適合逐段校對。

## 1. 實際用途與先判決

先以同一份 [講義](inputs/handout.md) 按 M01、M03、M08、M04 順序操作。逐站打開檔案，先後選上午及傍晚的 Notes，在第 35 行建立 South gate · 17:00，讀完回來在第 36 行輸入 Checked at 17:00.。完成 20 組畫面檢視後封存 [原始判決](first-judgments.json)，再查閱程式與操作下載。兩個排序均無平手。

| 判斷 | 第一 | 第二 | 第三 | 第四 |
| --- | --- | --- | --- | --- |
| 視覺品質 | M04 | M03 | M08 | M01 |
| 原始任務操作容易度 | M08 | M03 | M04 | M01 |

## 2. 功能與資料

依 [13 項共同條件](../../checks.json) 每份獨立執行。總計通過 48 項、失敗 4 項、受阻 0 項。[逐項判決](functions.json) 保留 checks、額外分項 detail 與 adapterFailures。第 8 項要求標準講義及混合換行樣本皆逐位元組一致。第 9 項看即時預覽，第 10 項含另開已下載的 HTML。章節快捷鍵在 detail 單列。

| 代號 | 通過 | 共同項目失敗 | 編輯後混合換行，預期 70 位元組 | 重開 HTML 兩個核取方塊 | 工作區下載 |
| --- | ---: | --- | --- | --- | --- |
| M01 | 12/13 | 8 | [72](run-1/M01/mixed-edited.md) | [空、勾](run-1/M01/main-html.png) | [1213 位元組](run-1/M01/workspace.json) |
| M03 | 11/13 | 8、10 | [72](run-1/M03/mixed-edited.md) | [空、空](run-1/M03/main-html.png) | [1233 位元組](run-1/M03/workspace.json) |
| M08 | 13/13 | 無 | [70](run-1/M08/mixed-edited.md) | [空、勾](run-1/M08/main-html.png) | [1261 位元組](run-1/M08/workspace.json) |
| M04 | 12/13 | 8 | [72](run-1/M04/mixed-edited.md) | [空、勾](run-1/M04/main-html.png) | [1241 位元組](run-1/M04/workspace.json) |

四份都保有上游 CodeMirror 5.1.1。目錄行號為 1、5、14、18、31、35、39，排除範例第 26、27 行。兩個 Notes 分別落在 north gate 與 south gate 段落前。表格仍有兩次 20 分鐘觀察，起點為 07:30 和 17:00。即時預覽皆保有正確勾選、程式範例和註腳。

- **原稿與裝置轉移。** 功能輪在第 36 行插入「Checked at 17:00. 南門，Léo」。四份桌面下載及匯入後在新 320×568 瀏覽器下載的共八份 Markdown 均與 [869 位元組參考稿](inputs/reference.md) 相同。四個新環境的 content 起初皆為 null。工作區匯入後兩筆名稱、完整正文與第 14、35 行的實際跳轉都一致。每份 main.json 有 beforeImport、imported、jumpTransferAM、jumpTransferPM 與檔案路徑。
- **混合換行。** [原檔](inputs/mixed.md) 60 位元組，四份未編輯時下載均一致。只在第 7 行末加「 New text.」後，M01、M03、M04 把第 3、4 行 LF 改為 CRLF，各多兩個位元組。M08 與 [預期檔](inputs/mixed-edit.md) 一致。
- **HTML。** M03 [下載檔](run-1/M03/rendered.html) 第 32、33 行兩個 input 都缺少 checked。重開後 Mark the starting point 變成未完成。原始 Markdown、工作區及即時預覽仍保留勾選。

## 3. 視覺互動

[桌面 M01、M03](sheets/large0-initial.png) 與 [桌面 M08、M04](sheets/large2-initial.png) 可直接對照。M04 原稿行首、側欄和閱讀高亮都能核對同一個位置。通欄表格及襯線標題把預覽和編輯分開。M03 把程式範例染成淺灰底，範例中的 # 維持一般字級，四份中最容易辨認。M08 的章節與書籤分頁清楚，範例中的標題在原稿中仍很大。M01 暗色工具列與青色導覽清楚，但書籤空狀態先占一列新增，再排章節。

## 4. 初次使用

M01、M08 初啟顯示新文件，M03、M04 已載入講義。首屏保存在 explore/ 各代號的 1440、320 圖。各站之後一律另用 Open 選取上游共同檔。M03、M08 把 Chapters 寫在手機工具列，M01、M04 需認側欄圖示。M01 已有書籤的鉛筆同時藏著刪除。M08 的書籤卡直接列出工作坊、Notes 和行號，適合多個同名標題。M03 的行與欄對逐字校對最有用。

## 5. 尺寸與可讀性

| 尺寸 | 初始 | 新增書籤後 | 修改原稿後 |
| --- | --- | --- | --- |
| 1440×900 | [前兩份](sheets/large0-initial.png) · [後兩份](sheets/large2-initial.png) | [前兩份](sheets/large0-bookmarks.png) · [後兩份](sheets/large2-bookmarks.png) | [前兩份](sheets/large0-text.png) · [後兩份](sheets/large2-text.png) |
| 390×844 | [原稿](sheets/390x844-initial.png) | [書籤](sheets/390x844-bookmarks.png) | [改後](sheets/390x844-text.png) |
| 320×568 | [原稿](sheets/320x568-initial.png) | [書籤](sheets/320x568-bookmarks.png) | [改後](sheets/320x568-text.png) |
| 390×640 | [原稿](sheets/390x640-initial.png) | [書籤](sheets/390x640-bookmarks.png) | [改後](sheets/390x640-text.png) |
| 320×480 | [原稿](sheets/320x480-initial.png) | [書籤](sheets/320x480-bookmarks.png) | [改後](sheets/320x480-text.png) |

[320×480 目錄](sheets/320x480-chapters.png) 中 M08 七章全見。M03 第二個 Notes 在固定書籤區上方，Handoff 要捲動。M01 與 M04 都要捲到第二個 Notes。M04 格式工具獨占一列，正文起點較低。M03 的保存提示在短手機上會短暫遮住書籤名稱的一部分，[長文畫面](run-1/M03/long-320x480-bookmarks.png) 仍可點選。四份五尺寸中，初始、跳章、直接新增、書籤跳轉、閱讀返回共 100 個編輯狀態皆可命中正文中心，頁面寬度均與視窗相同。

## 6. 鍵盤與觸控

初判在剛開檔後開始，功能輪另把四站焦點都放到第一個 Notes 第 14 行。M08 的兩個起點有不同結果，原判保留。

| 代號 | 剛開啟講義 | 第 14 行正文已有焦點 |
| --- | --- | --- |
| M01 | [Alt+O 後仍在原稿](run-1/M01/keyboard.json) | [Tab 寫進標題](run-1/M01/editor-keys.json) |
| M03 | [Alt+O，六次 Tab，Enter 到第 35 行](run-1/M03/keyboard.json) | [同樣到第 35 行，原文不變](run-1/M03/editor-keys.json) |
| M08 | [焦點在 Open，Alt+O 後能到第 35 行](run-1/M08/keyboard.json) | [Alt+O 後 Tab 寫進標題](run-1/M08/editor-keys.json) |
| M04 | [Alt+N 後仍在原稿](run-1/M04/keyboard.json) | [Tab 寫進標題](run-1/M04/editor-keys.json) |

三份插入 Tab 的情境都按 Ctrl+Z，逐一比對已還原。各產品的 Ctrl+B、I、K、L 皆能對所選 Gate 套用粗體、斜體、行內程式碼及 kbd。桌面共同測試以控制項聚焦後按 Enter 執行，快捷鍵測試從實際焦點鍵入。手機用 Chromium 觸控模擬，對按鈕實際 tap，文字由測試程式輸入。320×480 四份都能將長文書籤改為 Evening return，點回第 563 行再移除。

## 7. 儲存與復原

四份以原始上游開啟 [舊稿](inputs/previous.md)，按 Browser Save，隨後在同一環境載入受測產品，保留含「山」的舊內容。零位元組檔案儲存後重整仍空白，再打入二級標題，目錄更新為第 1 行。文首插入兩行後，Return 書籤由第 35 移至 37 行，復原後回到第 35 行。正文第 37 行、行內位移 43 處切換閱讀後返回，四份位置均相同。

M01、M03 刪除前可取消。M08、M04 刪除後可 Undo。各自實際演練取消或還原，再刪除 Temporary 並重載。兩個保留書籤都可跳轉。[16 份串接的講義](inputs/long.md) 產生 112 章，五尺寸、四份產品都能從第 26 個 Notes 跳到第 563 行，在閱讀畫面看到 Session 13 evening route 並返回同一行。

## 8. 操作入口

桌面 Open 可載入 Markdown 或下載的工作區 JSON。Save 寫入本機瀏覽器。Download 可分別選 Markdown、HTML 和 Workspace。手機 Open 位於 More，M08 有直接下載圖示，其餘由 More 進入。M03、M04 在下載選單先列 Workspace，M01、M08 先列 Markdown。四份都能從頂列直接新增書籤與切換 Read / Edit。檔案的原始下載名稱記在各份 main.json 的 name。

## 9. 證據與重播

從專案根目錄執行以下指令。使用既有 Playwright、Chromium、Python 與 Pillow。

```bash
bash .artifacts/joint-iteration/arena/blind/markdown-workbench/review/group-1/replay.sh
```

預設 ROOT 指向匿名比較資料夾，OUT 在本資料夾新建 replay-UTC時間。亦可指定 ROOT 和 OUT。重播會重新生成操作證據與功能結果，保留原始判決。每一個 main.json 記錄實際檔案、編輯位置、預覽、工作區、HTML 重開、瀏覽器重載、跨環境匯入狀態。

- [M01 主流程](run-1/M01/main.json) · [M03 主流程](run-1/M03/main.json) · [M08 主流程](run-1/M08/main.json) · [M04 主流程](run-1/M04/main.json)
- [五尺寸操作](visual.cjs) · [控制項操作](ui.cjs) · [下載及內容觀察](tech.cjs) · [開啟與轉移](main.cjs) · [舊資料、換行、快捷鍵、復原](edges.cjs) · [編輯器內按鍵](editor-keys.cjs) · [長文](long.cjs) · [逐項判定](assess.cjs)
- visual/ 有 220 張原始畫面。run-1/ 有 228 張功能畫面，每份保留實際下載檔。explore/ 保留最初的焦點序列與試按畫面。全部功能流程均跑至結尾，無適配器例外。M01、M04 首輪按鍵止於第 1 行的紀錄在 explore/，同起點重驗在 run-1/。兩組結果分開保存。

## 10. 程式與文件

四份延續上游 CodeMirror、Markdown-it 和 ISC LICENSE。目錄由解析後的文件結構建立，定位使用 CodeMirror 書籤。M08 的 index.js 第 502 行依各行分隔符輸出。M01 第 449 行、M03 第 464 行、M04 第 147 行在有修改時採整份同一種換行，與三份各增加 2 位元組相符。M03 第 154 行設定核取方塊 checked 屬性值，HTML 匯出第 581 行起複製並序列化內容，檔案未保留第二格勾選標記。

各版 docs.json 均記錄 LICENSE、README.md 與上游逐字相同。現有 README 描述原編輯器及授權。新功能的工作區交接方式、鍵盤起點與書籤復原操作主要依賴介面。
