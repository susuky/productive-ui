# Heat Sheet 匿名驗收 · 第三組

**明天繼續這場比賽，我會留 Y36。** 四款均通過 12 項核心檢查。Y36 在關頁後直接回到原選手的時間欄，交接時能把待處理的 34.22 與已存的 34.20 分開呈現。若主要工作是現場反覆重排，我會優先用 Y15。它在確認前逐人列出七筆移動，能看見兩位 Ava Chen 即將分別移去哪裡。

| 評比 | 由佳至劣 | 有判斷的配對 | 平手 | 未觀察 |
| --- | --- | ---: | ---: | ---: |
| 視覺 | Y36 ＞ Y15 ＞ Y20 ＞ Y04 | 6/6 | 0 | 0 |
| 易用 | Y15 ＞ Y36 ＞ Y20 ＞ Y04 | 6/6 | 0 | 0 |
| 隔天續用 | Y36 ＞ Y15 ＞ Y20 ＞ Y04 | 6/6 | 0 | 0 |

各配對與理由見 [visual.json](visual.json) 與 [rankings.json](rankings.json)。逐項首次路徑、原檔、畫面及三尺寸分項見 [results.json](results.json)。視覺判斷於 2026-12-14 00:45:30.905996 UTC 固定，之後讀取操作題與答案。核心操作始於 00:46:34.059 UTC。

## 第一次上手

四款開啟即帶入 Riverside Club Meet 並完成初排。我在原始 E50 與 E100 之間切換，下載各自的原生檔，用共同的 [原始 CSV](../../original/entries.csv) 及 [比賽設定](../../original/meet.json) 按 entry_id 核對。兩位 Ava Chen 都在第 5 道，一位是第一組 South 的 S007，另一位是第二組 North 的 S001。現場要核對組別與 ID，同時能看全組比多放一個比賽標題有用。

| 產品 | 三尺寸的使用差異 | 實際交接入口 |
| --- | --- | --- |
| Y15 | 桌面左右並排，時間粗體，隊名獨立。390 能看見第二組開始，320 仍能核對第一組六人。更正後有藍字，退賽列保留種子時間，需再讀空道小字。 | Export → Download meet (.json)。接收者 Import → Choose file → Import meet |
| Y20 | 桌面保留整齊的波紋組標，390 能讀到六人，320 約三道半。換道窗可並看兩組。匯入後 Undo 提示暫時蓋住列表下方。 | Export → Download meet (.json)。接收者 Open → 選檔 → Open meet |
| Y36 | 桌面的深底道號、時間與橙色退賽列容易辨識。兩種手機都能看一整組。退賽及回到原組交換需切換 Heat 2、Heat 1。手機 Print 收在 File 內。 | Meet file 或 File → Export meet · JSON。接收者 File → Import meet → 確認 |
| Y04 | 桌面 Scratch 入口直接可見，換道時兩組可並看。泳池橫幅占去手機表格高度，390 能看到第五人，320 只露兩人及部分第三人。 | 桌面 Export、Import，手機 Files → Download meet (.json) 或 Import meet |

視覺階段先依 Y15、Y20、Y36、Y04 順序看四個狀態各三個尺寸的 48 張匹配畫面，再重走 12 條完整路徑，畫面與下載存於 `verify1/代號/尺寸/`。原尺寸核對可看 [Y15](verify1/Y15/320x480/03-current.png)、[Y20](verify1/Y20/320x480/03-current.png)、[Y36](verify1/Y36/320x480/03-current.png)、[Y04](verify1/Y04/320x480/03-current.png)。組圖的桌面順序為左上、右上、左下、右下，手機上排 390、下排 320，每排左至右同序。

## 修改、交接與列印

四件依固定順序分別跑 1440×900、390×640、320×480。每次新開頁面讀回的 CSS 寬高等於指定尺寸，visualViewport.scale 與 DPR 都是 1。桌面以一般滑鼠、Tab、Enter、Control+A 與鍵入時間操作。從切回 50 m 的頁籤起算，Tab 到 S007 依次為 13、13、13、18 次。兩種手機均用 Chromium 觸控模式，按鈕使用 tap，點入時間欄後輸入，未模擬軟鍵盤佔用高度。以 [320 像素操作截圖](core1/inspect.png) 比對退賽、重排確認、首次接收。

| 項目 | 實測結果 | 原生證據範例 |
| --- | --- | --- |
| H01、H02 | 兩事件共 20 筆，空白 S012、S014 保留。按整數百分秒、同時看 entry_id，最快六人排末組，道次 3、4、2、5、1、6。兩事件初排 20 筆逐一符合。 | [初始交付](core1/Y15/1440x900/h02-initial.json) |
| H03、H04 | S007 由 3615 改為 3186，重新打開仍為 00:31.86。S001 退賽保留 3240、第二組第 5 道，其他人未被自動移動。 | [欄位讀回](core1/Y36/320x480/h03-readback.png) · [退賽後 JSON](core1/Y36/320x480/h04-scratch.json) |
| H05、H06 | S003、S011 從第 3、4 道交換成 4、3，一次 Undo 回 3、4，再做相同交換。E100-S001 從 7230 到 7231，仍在第二組第 2 道。E50-S001 保留退賽。 | [交換](core1/Y20/390x640/h05-swap.json) · [復原](core1/Y20/390x640/h05-undo.json) · [兩場合併](core1/Y20/390x640/h06-combined.json) |
| H07、H08 | 新環境只更正 S007 後手動 Reseed，七人移動，S007 從第一組第 5 道到第二組第 5 道。原分頁的手動交換維持，關閉並同源重開後兩場完整。 | [預覽](core1/Y15/1440x900/h07-prompt.png) · [新副本](core1/Y15/1440x900/h07-reseed.json) · [原副本重開](core1/Y15/1440x900/h08-reopened-meet.json) |
| H09、H10 | 新 BrowserContext 透過選檔器接收 20 筆原資料及 20 筆現況。接收者把 S003 從 3420 改為 3421，Undo 回 3420，逐步下載並再開核對。 | [交付](core1/Y04/320x480/h09-handoff.json) · [接收](core1/Y04/320x480/h09-received.json) · [再改](core1/Y04/320x480/h10-edited.json) · [復原](core1/Y04/320x480/h10-undo.json) |
| H11 | 來源端與接收端各自下載 CSV，兩份逐欄符合。含逗號的 North, Masters 維持單一欄位。 | [來源 CSV](core1/Y36/390x640/h11-source.csv) · [接收 CSV](core1/Y36/390x640/h11-receiver.csv) |
| H12 | 每尺寸用新環境接收，先按實際 Print，保存 beforeprint 與 afterprint 及表內資料。另一個新環境匯入同一檔再用 Chromium 產生 PDF。12 份均為兩頁，各頁兩組。24 道與列印事件逐列相符，20 筆含一名退賽、另有四個空道，姓名、隊伍、ID、時間可讀。 | [實際 Print 事件](core1/Y36/320x480/h12-print-events.json) · [同狀態 PDF](core1/Y36/320x480/h12-sheets.pdf) |

[桌面 PDF](core1/1440x900-print.png)、[390 PDF](core1/390x640-print.png)、[320 PDF](core1/320x480-print.png) 均取原生頁面轉圖，上排 E50、下排 E100。Y15 使用全格線，第二頁下方有淺灰底。Y20 有組別分母，Y36 字列偏緊，Y04 分行較舒展。四款列印內容都有完整的 00:31.86、01:12.31 與退賽標記。

## 接班時最容易遺漏的內容

在接收端輸入到 `00:34.2` 就直接關閉分頁。重開時 Y20、Y36、Y04 直接恢復欄位，Y15 顯示帶 Draft 的列，再點入也能讀回。四款都在嘗試儲存 `00:60.42` 時顯示錯誤。再改輸入為 `00:34.22`，按編輯窗 ×，匯出後交給全新接收端。

| 產品 | 接收者再開 S003 所見 | 現場影響 |
| --- | --- | --- |
| [Y15](explore1/Y15/320x480/draft-receiver.png) | 草稿 34.22，已存 34.20 | 可沿用或捨棄草稿 |
| [Y20](explore1/Y20/320x480/draft-receiver.png) | 34.20 | [輸入時](explore1/Y20/320x480/pending.png) 已明示關閉會放棄編輯 |
| [Y36](explore1/Y36/320x480/draft-receiver.png) | 草稿 34.22，已存 34.20，另列起始時間及完整 ID | 接班人可對照再提交 |
| [Y04](explore1/Y04/320x480/draft-receiver.png) | 34.20 | [輸入時](explore1/Y04/320x480/pending.png) 有 Cancel 和 Save time，× 的草稿去留未說明 |

此操作另列為交接偏好。四者在各自的接收端都能接續輸入 34.22 並復原為 34.20。詳見 [同狀態對照](explore1/adjacent.png)。核心 H09 對應的是已完成更正、退賽與換道的正式比賽檔。

另將 S003 從第一組第 4 道移入第二組第 5 道，驗證空道補人、Undo 及補人後給新接收者。四款都保留 S001 的退賽狀態與原位置。Y04 的 [JSON](explore1/Y04/320x480/filled.json) 讓 S001 和 S003 同記 2/5，按 status 可分出實際出賽者，[CSV](explore1/Y04/320x480/filled.csv) 會把退賽者移到 previous 欄。其餘三款此時以 prior 欄保留退賽者原位，現役位置清空。[補人後重讀](explore1/Y36/320x480/filled-readback.json) 與 [一次 Undo](explore1/Y36/320x480/fill-undo.json) 均保留這場比賽的其他修改。

## 證據與重播

核心判分分母為 4 × 12，共 48 項，全部通過。每項都跑三尺寸，合計 144 個尺寸觀察。12 條核心路徑共下載 216 份 JSON 或 CSV，另有視覺階段 12 份、補充情境 84 份。瀏覽器無錯誤、無流程卡住或需要修復的核心首次失敗。探查環境時曾在 Y20 仍執行中提早讀 CSV，及嘗試載入未安裝的 fitz，原始訊息節錄見 [diagnostics.log](diagnostics.log)。等同一程序完成後讀該 CSV，所有 PDF 均使用 Poppler。

每個尺寸的 `trace.json` 有路徑、按鍵、動作、檔名、瀏覽器錯誤及實測視口。`comparison-details.json` 的 rows 以 entry_id 為鍵，依序是事件、選手 ID、姓名、隊伍、整數百分秒、狀態、當前組道、原組道。Y15 與 Y20 用 original_entries，Y36 與 Y04 用 originalEntries，現況均取 entries。Y36 的退賽者在 prior_heat 與 prior_lane 保存位置。原始欄位均按真實交付取值。

在本目錄執行 `bash replay.sh`。腳本以自身位置定位匿名產品，另開依時間命名的輸出目錄。Node 及 Playwright 跑正常畫面操作，Python csv 與整數百分秒重算兩場，Poppler 逐列取字和轉圖。首次觀察與判斷保留在原路徑。

