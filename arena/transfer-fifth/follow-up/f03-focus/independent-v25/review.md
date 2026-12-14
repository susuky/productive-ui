# SVG-Edit v25 獨立操作驗收

**未通過。從正在編輯的文字直接儲存或另存，隨即復原與重做後，接著鍵入的字會消失。** 桌面 1440×900、觸控 390×640、觸控 320×480 都重現。文件歷史正確退回再前進，文字選取與輸入焦點卻已離開原物件。其餘九個契約段落通過。

本次驗收固定在 [reviewed-v25](../reviewed-v25/site/index.html)，凍結時間為 2026-12-14T04:32:12.567487Z。先做獨立操作並保存 [初判](preliminary.md)，再看固定來源解釋實際失敗。[原契約](../REVIEW-v25.md) 的十個標題依原順序列於下表。[results.json](results.json) 收錄逐項證據，[measured.json](measured.json) 彙整三尺寸的原生事件、焦點、手勢和歷史。

## 直接重現資料遺失

1. 開啟 [Bluff-22.svg](Bluff-22.svg)，選 Text，點第二行 Red cedar。按 End、Shift+Left，反向選到最後的 r，鍵入 q。此時原生 #text 的游標為 17，選取 tidal，模式為 textedit。
2. 直接從選單按 Save As。未主動換工具、點空白處或按 Escape。下載完成立刻按 Ctrl+Z、Ctrl+Y，再打 ke，隨即另存。
3. 文字應為 `Red cedaqke`。實際為 `Red cedaq`。歷史深度從 2 退至 1 再回 2，敲 ke 後停在 2。第一次下載時 selection 已空，模式仍是 textedit。Undo 轉成 select。手機 e 進一步啟動橢圓工具。
4. 用 Text 重點該文字後按 End、輸入 go，下載的 [重入對照](focus/activeAs320-reenter.svg) 寫入 `Red cedaqgo`。在全新瀏覽器做的 [再次編輯](restored/words5-320-next.svg) 也保留新輸入。

| 畫面 | 儲存後焦點 | Save As 點擊至 Ctrl+Z／第一個續打鍵 | 事件及實際第二次下載 |
|---|---|---|---|
| 1440×900 | #tool_save_as | 26.1／56.1 ms | [事件](focus3/activeAs1440.json) · [SVG](focus3/activeAs1440-direct.svg) |
| 390×640 | body | 34.7／55.8 ms | [事件](focus/activeAs390.json) · [SVG](focus/activeAs390-direct.svg) |
| 320×480 | body | 39.4／71.5 ms | [事件](focus/activeAs320.json) · [SVG](focus/activeAs320-direct.svg) |

同樣檢查 [Save 後 Meta+Z、Meta+Shift+Z](focus/activeSave390.json) 與 [只按 Ctrl+Z 即續打](focus/activeSaveZ320.json)。後者下載的是 [Red cedar](focus/activeSaveZ320-direct.svg)，沒有 ke。一般單行文字反向選取 sees、提交「灣」、Save、Ctrl+Z、Ctrl+Shift+Z，再輸入 jp，三尺寸均漏字。[320 事件](follow/ime320.json) 和 [實際檔](follow/ime320-after.svg) 仍為 `sea 灣 seals`。另做的 [主動退出對照](focus3/left1440.json) 已在存檔前回到 select，不納入這一項失敗。

來源吻合上述順序。[ext-opensave.js](../reviewed-v25/source/src/editor/extensions/ext-opensave/ext-opensave.js) 的 clickSave 在序列化前呼叫 clearSelection。[EditorStartup.js](../reviewed-v25/source/src/editor/EditorStartup.js) 第 340 至 360 行接受選單與 body 的歷史快捷鍵，卻只在事件目標為文字輸入框時記下正在編輯的文字和選區。[TopPanel.js](../reviewed-v25/source/src/editor/panels/TopPanel.js) 的 clickUndo 會清除文字工具狀態。這解釋了歷史與文字續編結果的差異。

## 按原契約驗收

| 項目 | 判定與觀察 | 事件及原生檔案 |
|---|---|---|
| 1　本次追加的原生驗收 | **通過**　組字、圖形、同一份文件歷史、群組和屬性操作符合契約。取消選檔發出可信任的 cancel，圖層、檔名、選取及歷史保留。 | [紀錄](basic3/doc1440.json) · [SVG](follow/twolayers320-next.svg) |
| 2　本輪完整輸入與鍵盤流程 | **通過**　逐字、整段、Ctrl+C/V 系統剪貼簿輸入皆可按 Enter、Tab 或離欄提交。鍵盤到達 Undo／Redo 可連續執行，Escape 退出後選物件可用方向鍵。 | [紀錄](geometry/dims1440.json) · [SVG](geometry/dims320-13.svg) |
| 3　調色盤與原生動作交錯 | **通過**　七個提交逐步復原重做，無修改儲存不增歷史。重名自動產生 Salt Pin (2)，新環境匯入真實 JSON 後可操作。 | [紀錄](paint3/flow1440.json) · [SVG](paint/transfer320-more.svg) |
| 4　可見文字與子節點填色 | **通過**　單選與混合多選都可填色，明示色和繼承色可整批還原，排除物件與描邊維持原值。 | [紀錄](paint/multi320.json) · [SVG](finalchecks/multi320-restore.svg) |
| 5　數值箭頭邊界 | **通過**　小數及單位換算後的步進即時提交。零、負座標和低於 1 px 的合法尺寸可存，負尺寸被拒絕。 | [紀錄](geometry/limits320.json) · [SVG](geometry/limits320-12.svg) |
| 6　邊界與草稿提交 | **通過**　上下限阻擋步進時，合法草稿本身會提交。寬高、負座標及 opacity 的歷史、下載與重開一致。 | [紀錄](geometry/limits1440.json) · [SVG](geometry/limits390-02.svg) |
| 7　圓角單位與歷史後立即續編 | **通過**　八種數值與圓角單位、mm 基礎顯示、步進及還原可用。焦點在文字輸入時，快捷鍵或重新進文字再重做後可直接輸入。 | [紀錄](geometry/round320.json) · [SVG](geometry/round320-07.svg) |
| 8　文字中段、選區與持續編輯 | **通過**　重複字元、中段剪貼、方向、復原後新分支、選區組字取消與連續提交均符合預期。復原其他物件或調色盤時保留位置。 | [紀錄](words/typed1440.json) · [SVG](words/typed320-typed.svg) |
| 9　舊版原生多行檔的直接定位 | **通過**　三種來源、兩種排版與三尺寸共 18 組。正逆向及跨行選取可復原。桌面每組有一次可信任 dblclick，手機連點實際為兩次點按。 | [紀錄](explore/old1440-bluff.svg) · [SVG](explore/old1440-bluff.svg) |
| 10　原生輸入與另存後歷史 | **未通過**　快速重入屬性、文件復原與重做通過。在原文字編輯中儲存或另存，再按快捷鍵後，直接續打沒有寫入文件或歷史。三尺寸均可重現。 | [紀錄](follow/tap320.json) · [SVG](focus/activeAs320-direct.svg) |

## 文件、繪圖與操作焦點

- 從空白 640×480 開 [Bay-47.svg](Bay-47.svg) 的 224×210 畫布，Undo 回空白，Redo 回 A，再開 208×184 的 Slate-36.svg。原生檔名依序為 Bay-47.svg、untitled.svg、Bay-47.svg、Slate-36.svg、Bay-47.svg、Slate-36.svg，三尺寸一致。對照 [桌面](basic3/doc1440.json)、[手機](basic/doc390.json) 及 [小手機](basic/doc320.json) 的 downloads 與各步文件。另以 [Wharf-49.svg](Wharf-49.svg) 的兩個真正 SVG-Edit 圖層 Slate、Current 重驗，Undo 回已移動的 A，Redo 還原 [雙層 B](follow/doc320-again.svg)，重開可移動 [mint](follow/twolayers320-next.svg)。
- 選檔取消用 Chromium 原生 Page.setInterceptFileChooserDialog 的 cancel，三次都記錄 `isTrusted=true` 的 cancel，保留選取、畫布、歷史與檔名，沒有瀏覽器錯誤。[事件](finalchecks/cancel320.json) · [下載](finalchecks/cancel320-cancel.svg)。先前空檔案清單只送出非可信任 input/change，另存於 basic。
- 實畫矩形、直線，旋轉 27.5°，成組後下移再解組，檢查復原與重做。原生 [圖形](basic2/draw390-draw.svg) 保留有效 rotate。新增 Foam 圖層並畫線，重開後可[繼續移動](fresh/basic4-390-next.svg)。手機上方工具列橫滑時選取及歷史不變。[操作](basic/prop320.json) · [滑動後](basic/prop320-swipe.png)。
- ID 及 class 分別測 Enter 和 Tab，選另一個物件用方向鍵移動，重複 ID cape 被拒，原 ID 保持 eddy19。[匯出](basic/prop320-fields.svg) 全部 ID 唯一。快速直接再次點入原生輸入框、Ctrl 或 Meta+A、立刻逐字替換，每尺寸 6 次。兩支手機從 touchstart 至首個替換字母為 18.8 至 25.3 ms，按鍵當下記錄原生 inner 全選範圍。最後 [ID lava9、class wing2](follow/tap320-rapid.svg)。[鍵盤焦點](basic/key390.json) 在 Undo／Redo 的 Enter、Space 後留在按鈕，Escape 回 body，重新選物件可[向下與向上移動](hits/tab390.json)。歷史操作本身會清空選取。

## 調色盤與渲染

[七次提交](paint2/flow320.json) 依序是新增 Salt Pin、套 #027E77、改名為 Harbor Chalk 並改色移位刪除、將矩形 x 從 12 移到 13、匯入 Salt Pin、套 #EA3472、刪除該調色盤。無修改編輯的歷史仍為 5。三尺寸各逐步 Undo 七次及 Redo 七次，名稱、色序、填色和座標對應每個先前狀態。[重名匯入](paint2/flow320-same.json) 產生 Salt Pin (2)，[同電腦重開](paint2/flow320-persist.json) 仍在。新瀏覽環境以選檔匯入 [實際 JSON](paint/flow320-renamed.json)，[套色、移動後再存](paint/transfer320-more.svg)，重新開啟並[再編輯](fresh/paint3-320-next.svg)。

點群組內的 pier 或 ring、不同 tspan 及單一路徑，Multi-select 和 Shift 均可切換整個上層目標。[排除群組](paint/shift320-fill.svg) 時其子物件仍為 #64a944 與 #be97d7。另以文字、群組、路徑一起套色，[復原檔](finalchecks/multi320-restore.svg) 還原 Go、ll、er 的 #af2851、繼承 #785625、#0066bb。[重做](finalchecks/multi320-all.svg) 和 [Shift 套金色](finalchecks/multi320-gold.svg) 維持文字位置、內容與描邊。[獨立渲染](rendered/finalchecks/multi320-gold.png) 取樣的 ll、er、群組雙子物件、路徑均為 RGB 214、148、25，矩形的原始透明度仍為 0.8。重開後仍可[修改文字位置](finalchecks/colorAgain320-next.svg)。

## 數值與文字

- [150 組逐項核算](calculated.json) 包含 3 尺寸各 16 組位置尺寸、17 組上下限與透明度、15 組圓角、2 組 mm 基礎顯示。依 96 px/in、25.4 mm/in、72 pt/in、6 pc/in，百分比取對應畫布軸，統一圓角以 rx 計。逐字輸入、整段 insertText、原生 Ctrl+C/V 剪貼簿分開執行。每次比欄位、實際 SVG 元素、歷史、輸出與新瀏覽器重開。例子包括 15.24 mm → 57.6 px，27.75% 寬度 → 62.16 px，9.25% 高度軸座標 → 19.425 px，4.52% 圓角 → 10.1248 px，基礎單位 mm 時 2.45 → 9.2598 px。原生儲存設定 round_digits 為 2，重開讀回 19.43、10.12、9.26，幾何誤差上限 0.005 px。opacity 另比原值。
- 96.75% 上鍵、99.17% 上按鈕、2.67% 下鍵、4.125% 下按鈕皆正確保留合法草稿。負座標 -2.45px 下鍵到 -3.45，-6.625 上按鈕到 -5.625。0.726 寬可直接提交，0.19mm 下鍵保留合法尺寸，負尺寸拒絕，零寬可[存入](geometry/limits320-16.svg)及[重開](restored/zero-320.json)。[上游對照](geometry/upstream1440.json) 相同逐字 74.37px 僅寫入 7，原上游 0.726 也序列化為 0.73。
- [逐字定位文字](words/xys320.json) 六個 x/y 值經方向鍵和拖曳以矩陣平移，屬性修改維持間距，復原及重做後可[另存](words/xys320-reed.svg)、[重開再移](restored/words0-320-next.svg)。[多行與相對 dy](finalchecks/move390.json) 改 x 後子行同步位移，改 y 後 dy=28 保持不變，[重開繼續移動](finalchecks/layoutAgain390-next.svg)。
- [重複字元、中段輸入、刪除與剪貼](words/typed320.json) 保留反向 6–10 和正向 3–7 選取，分支改打 w 後舊的 q 重做失效。[新文字](words/fresh390.json) 連續組字「東」「北」可逐次還原。對 [既有多行文字](words/compose320.json) 的反向 11–15 送 ㄇ、ㄇㄨ、取消，反白與方向恢復，下一個 t 取代原選區。再提交「海」「角」分兩步復原重做。跨行 6–11 取消後再次提交「灣」及續打，原生 [SVG](words/compose320-compose.svg) 與[新環境](restored/words2-320-next.svg) 一致。文字內復原調色盤及矩形時保留 [5–10 反向範圍](words/others320.json)。另以 [Select 及空白畫布](hits/canvas320.json) 確認 Ctrl／Meta 的 Z、Y、Shift+Z 與工具列同歷史。
- [上游真正匯出](explore/old1440-bluff.svg)、[本版匯出](hits/export320-bluff.svg) 與[緊湊檔](Bluff-22.svg) 各測 x/y 分行及相對 dy。Home、End、方向鍵和單字移動不改排版與歷史。18 組左右落點偏差至多 0.003 CSS px，正向、反向、跨行拖曳的選區和反白均可復原。緊湊檔第一行尾與第二行首共用偏移 8，在兩處輸入 Y、F 分別得到 Oak pineY 和 FRed cedar，[撤銷與重做游標](boundary/compact1440.json) 落回相應行。桌面雙擊選 cedar 或 tide，輸入 Q 取代單字。手機連點的 12 組都沒有 dblclick，實際輸入結果為 [Red ceQdar](hits/oldcedar320-edit.svg) 或 [High tQide](hits/oldloft390-edit.svg)，另以觸控拖曳[取代行首單字](boundary/legacy320-edge.svg)。

## 證據和首次失敗

[瀏覽器腳本](use.cjs) 保留原始 viewport，手機啟用 Chromium 觸控，DPR 1、scale 1。只用可見控制項、原生滑鼠、觸控、鍵盤、選檔及下載。手機拖曳透過 Input.dispatchTouchEvent，桌面雙擊由滑鼠送出。組字採用瀏覽器 Input.imeSetComposition 和 Input.insertText，沒有直接寫入編輯器。觀察器在捕獲階段記錄事件與原生焦點。events 各欄依序為時間、事件、isTrusted、目標、原生路徑起點、按鍵或資料、inputType 或 detail、修飾鍵、Shift、x、y、焦點宿主、最深焦點、值、選取起點、終點、方向。此 Chromium 的 compositionstart、compositionupdate、insertCompositionText 輸入為 true，compositionend 為 false，原樣保留。steps 索引事件末端並記錄圖形、面板、選區、游標與歷史。

[執行清單](runs.json) 區分初次中斷與成功重驗。固定版 482 份 SVG 下載及上游 14 份、5 份輸入檔全部以 [系統 Python、Rsvg 2.58、Cairo](native.py) 作 XML 解析及 96 DPI 渲染，另讀 18 份原生調色盤 JSON。[解析紀錄](native.json) 共 501 份 SVG，無重複 ID 或解析錯誤。5 份空白影像均來自 Undo 回初始空白。240 次成功重開流程包含重驗，程序均已結束，全程只讀靜態路由。

- 首次在選取工具連點文字只選到物件，改以 Text 操作。初次失焦見 [桌面](explore/hdr1440.json) 及 [手機](explore/edit320.json)。上游用 Text 點既有文字會新增物件，改為 [上游原生雙擊](finalchecks/original1440.json) 後，雖文字框暫顯 qke，[重存](finalchecks/original1440-next.svg) 只留下 q，並有 handle.name 相關錯誤。固定版所有記錄均無 pageerror 或 console error。
- 探索時的錯誤按鈕名稱、缺少刪除確認、原生圖層 prompt 預設取消與快速重開選單遮罩，依次保留在 explore、basic、paint、focus、focus2。重驗使用實際按鈕、Confirm delete、接受圖層名稱及等前次選單收合再下次下載。沒有在另存、快捷鍵和續打之間插入等待。
- 320 寬度按 Tab 後，依原先欄位外框點 x=155 或 172，實際命中固定的 Redo。後續 n 觸發新圖確認，未執行清空。見 [首次事件](boundary/tap320.json)。使用可見原生輸入框直接重點的 [六次重驗](follow/tap320.json) 都命中 inner，沒有以鍵盤代替首次點入。
- 重開時等待零寬矩形可見，以及點多行文字外框中央的行間空白，分別留下 fresh 和 hitsFresh 的中斷紀錄。改以同檔可見路徑確認開啟，或點可見的實際字形，結果保留於 restored。首次失敗與重驗檔案各自保存。
