# 第一次操作及驅動錯誤

| 紀錄 | 觀測 | 採計方式 |
| --- | --- | --- |
| 首次探查 | 無 layer 類別時第一層 g 整組被選中。初版 simple 文字編輯按 Escape 後仍在文字工具，接著點方塊時屬性欄不可見。兩次分開 click 或 tap 在選取工具下也未啟動文字編輯。 | 自製測試檔依公開樣本使用 g class="layer"。採用文字工具點既有文字、選取工具明確回畫布，桌面另用 clickCount 2。保留 inspect.log、ui.log、modes.log。 |
| attempt1 | 字尾與新文字正常。逐字定位的 Mint 中央落在字元間隙，Playwright 等候命中該文字超時。 | 點第一個 M 內部，採 attempt3-multiword。 |
| attempt2、attempt3 | 選單收合時立刻點主按鈕，Save As 或偏好設定未開啟。attempt2 的下載 promise 超時。三個平行頁面中，桌面一筆 .717pc 剪貼簿貼上後讀值空白。 | 等選單隱藏再正常點選，等可見後才點選選項。桌面在獨立頁面重新跑 radius 與 prefer，採 attempt7。鍵盤 Ctrl+C、退格與 Ctrl+V 實際回讀草稿。 |
| attempt4、attempt5 | 配色與多選、位置、鍵盤、ID/class 成功。桌面取消後立即開第二份文件遇選單未收合的相同驅動問題。 | 改為等可見狀態後採 attempt7-docs 全尺寸。 |
| panel.log、attempt6、attempt7 | 內外層同名 sidepanel_handle 需要指定宿主。attempt6 立即讀可見性並再次點擊，導致選單關閉。嘗試的群組按鈕 ID 不正確。觸控在新矩形控制點附近開始拖曳線條，實際變更了位置。 | 改為等待選單狀態。讀取可見控制項與實際歷史，改用 tool_group_elements。從遠離既有選取框的空位畫線，實際進入 Create line。 |
| attempt8、attempt9 | 原上游以文字工具點既有文字會建立 svg_1。上游另存後縮排會使文字子節點位置有差異。圖層新增是原生 prompt。 | 上游與 v19 桌面同用雙擊，比對 up-middle、v19-middle 及 repeat。對話框使用原生 accept('Sprig')，採 attempt9-draw。上游原始 original-* 實錄與其主控台訊息保留。 |
| attempt10、attempt11 | 初次想新增純中文文字，點擊位置落在 Nest!，實際為既有文字續寫。上游 bound 在高度變成 1 以後，下一次點擊不易命中。 | 改點空白，確認選中全新 svg_1、初值空白，採 attempt11-newCJK。上游僅採已有的兩步尺寸讀值作補充。 |

每次操作時的截圖、追蹤、驅動錯誤、實際下載及標準輸出各自保留。上游記錄的另存主控台例外為 ext-opensave 讀取 null.name，下載事件仍然送出，原生檔可獨立讀取。正式比較的問題以 results.json 每組 problems 為準。
