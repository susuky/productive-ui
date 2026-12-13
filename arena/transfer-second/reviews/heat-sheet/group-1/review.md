# Heat Sheet 匿名第 1 組

**接續已排好的泳賽，首選 Q10。** 它在重新編組前列出五人各自的新舊道次，能在確認前分清兩位 Ava，匯入後也直接看得到另一項的草稿。**若志工拿到的是原始 entries.csv，選 Q06。** 四份中僅 Q06 從匯入按鈕接受這個檔案。

## 原始判斷

| 面向 | 第一 | 第二 | 第三 | 第四 |
|---|---|---|---|---|
| 畫面 | Q10 | Q06 | Q08 | Q03 |
| 易用 | Q08 | Q06、Q10 並列 | — | Q03 |
| 明天留下哪份 | Q10 | Q06 | Q08 | Q03 |

順序固定為 Q08、Q06、Q10、Q03。先看每份在五種尺寸的初始及短編輯畫面，保存 [視覺首判](visual-first.json)。接著透過介面做退賽與換道的復原、重新編組、關頁重開、實際匯出、跨瀏覽環境接續，保存 [操作與整體首判](first-judgments.json)。此後才讀產品程式並按 [12 項固定條目](functions.json) 核對。兩份首判保持原樣。

- **Q08** 的道號醒目。按 Mila 右側的雙向箭頭，再按 North 的 Ava，兩次觸控就能交換。底端還看得到頂部的復原鈕。重開時直接選取 Liam 的未完成時間。換道後手機訊息短暫蓋住退賽名單，且在 50 公尺看不到另一項的草稿提示。
- **Q06** 把隊名與編號放在姓名下方，時間以等寬數字排列，改時後多出 Edited。換道通知指明 S001。重開可按 Resume draft，移轉確認窗列出 20 筆、1 人退賽及 1 份草稿。手機換道後得回到上方按 Undo。
- **Q10** 的水藍道號欄方便沿列找人，黃色列印入口醒目，手機省去泳者插畫。換道在選手編輯窗裡，兩組並排供選取。換完後 Mila 所在列有綠底及框線。第 1 組第 3 道與第 2 組第 5 道將如何變動，重新編組前就能檢查。
- **Q03** 在桌面為隊名保留獨立欄位，退賽列旁有恢復捷徑，通知本身也有 Undo。手機保留了標題圖與兩排控制，最小尺寸首屏只能完整讀到兩筆。匯入確認有總數，少了退賽與草稿的個別數量。

## 三種取得名冊的方式

| 代號 | 初次開啟 | 在匯入入口選原始 CSV | 匯入完整工作檔 | 12 項結果 |
|---|---|---|---|---|
| Q08 | 內建原名冊 20 筆 | [要求 Heat Sheet JSON](inputs/Q08/csv-result.png) | [換入並還原](restore/Q08/original.json) | 11 通過，1 失敗 |
| Q06 | 讀取隨附的 meet.json 與 entries.csv | [讀入 20 筆](inputs/Q06/entries.csv-prompt.png) | [換入並還原](restore/Q06/original.json) | 12 通過 |
| Q10 | 內建原名冊 20 筆 | [要求完整 Riverside JSON](inputs/Q10/csv-result.png) | [換入並還原](restore/Q10/original.json) | 11 通過，1 失敗 |
| Q03 | 內建原名冊 20 筆 | [要求賽事工作檔](inputs/Q03/csv-result.png) | [換入並還原](restore/Q03/original.json) | 11 通過，1 失敗 |

第 1 項以實際選入給定的原始 entries.csv 評分。先把 E50-S001 改為 00:29.41，再從畫面選檔。Q06 的確認窗列出 20 筆，匯入後回到 00:32.40，兩項報名與原始資料逐欄吻合。其餘三份顯示格式要求，重開再匯出仍為 00:29.41。單獨選原始 meet.json 時，四份都拒收這個僅含賽事設定的檔案。原始名冊包含 14 個泳者編號、兩位 Ava Chen、兩筆空白成績及兩列 North, Masters，四份開場資料均吻合。

第 8 項以各自的完整工作檔移轉到全新瀏覽環境，實際續改與 Undo。第 12 項另開沒有舊儲存資料的環境，從可見匯入按鈕載入已編輯的 current.json，再匯入開場時下載的 baseline.json，兩次各自重新下載、逐筆比對。四份均恢復兩項、20 筆與原道次。完整工作檔的成功記在這兩項。原始 CSV 的失敗保留在第 1 項。

## 兩項賽事的修改、復原及草稿

| 操作 | 獨立對照結果 |
|---|---|
| 初次編組 | 20 個位置全數符合 heat-expectations.json。50 公尺為兩組各 6 人，100 公尺第 1 組僅第 3、4 道有人。 |
| 修改 North 的 Ava | E50-S001 從 00:32.40 改成 00:31.95，仍在第 2 組第 5 道。另試全場最快的 00:29.41 也留在原位，可排除名次剛好相同的情形。South 的 S007 仍為 00:36.15。 |
| 退賽 | E50-S006 留下第 1 組第 2 道空缺，Ethan Lee 的 00:35.60 可查。Undo 後全體位置與成績回到改時後。100 公尺 Ethan 仍在第 1 組第 3 道。 |
| 跨組交換 | Mila 移至第 2 組第 5 道，North 的 Ava 移至第 1 組第 3 道，各出現一次。Undo 同時復原兩人，保留退賽與改時。 |
| 明確選擇重新編組 | 再換一次道，按 Reseed 並確認。依當下 11 人的百分秒、報名編號與道次順序 3、4、2、5、1、6 獨立重算。第 1 組按第 1 至第 6 道依序為 S012、S007、S003、S011、S010、空道。共 5 人移動。Undo 恢復手動安排。 |
| 關閉及重開 | 切至 E100-S004，輸入 01:09.77 後直接關頁。新頁仍在 100 公尺，草稿可取，已存為 01:09.80。50 公尺的改時、退賽與換道完整。 |
| 交給下一位 | 匯入後將 South 的 Ava 改成 00:35.12，再 Undo 回 00:36.15。North 的 Ava 仍為 00:31.95，Liam 的 100 公尺草稿仍在。 |

可對照 [重開畫面](reopened.jpg)、[重編確認](reseed-prompt.jpg)、[匯入結果](imported.jpg)。三張四格圖由左上、右上、左下、右下依序為 Q08、Q06、Q10、Q03。

## 五尺寸與觸控

桌面 1440×900 透過具名控制項的鍵盤焦點及 Enter 操作。手機使用瀏覽器觸控模擬點選與提交，輸入時間使用鍵盤事件。截圖等字型就緒後保留當下捲動與焦點。五尺寸皆完成相同的改時、退賽與跨組交換。畫面內的姓名、隊名、編號與百分秒可讀，暫時通知遮擋情形另列於下。

| 尺寸 | 實際觀察 |
|---|---|
| 1440×900 | 四份都能並排看到兩組 12 個道次。Q06 的 Edited 與退賽狀態可同時核對。 |
| 390×844 | Q10 換道後同畫面能看到退賽列、兩位 Ava 與 Mila。Q08 的固定頂列仍可復原。 |
| 320×568 | Q08、Q06、Q03 的通知位於畫面下緣，Q03 暫蓋末列部分字。Q10 把 Mila 標在可見區底部。 |
| 390×640 | 四份都能讀到換入第 2 組的 Mila。Q06 留下兩行含 S001 的回饋，Q10 以綠框直接標位置。 |
| 320×480 | Q08 的訊息暫蓋退賽者，Q03 暫蓋第 6 道。Q10 選道窗須再往下捲到第 5 道。Q06 退賽標籤折行、識別資料完整。 |

各代號 [Q08](views/Q08-phones.png)、[Q06](views/Q06-phones.png)、[Q10](views/Q10-phones.png)、[Q03](views/Q03-phones.png) 手機圖由左至右依上表的四種手機尺寸，上半為初始，下半為換道後。最小尺寸另見 [Q08 與 Q06](phone/1.png)、[Q10 與 Q03](phone/2.png) 的編輯窗、退賽、選道步驟。40 張原始截圖、同時的可見文字和角色快照位於 views/。

## 實際下載與列印

CSV 用 Python csv.DictReader 讀取。每份 20 筆，兩列帶逗號的隊名均是單一欄位，未給時間者保留空白，原始成績、退賽與位置逐筆吻合。工作檔從下載事件另存，原始檔名在各目錄 downloads.txt。audit/ 逐階段列出解析後的道次、成績、狀態、事件及草稿。

列印測試在全新環境先讀回已短編輯的賽事，再按列印，Q10 明確選 Print both events。每份均輸出兩頁 A4，以 pdftotext 逐列核對，另將八頁轉圖檢視。Q08、Q10 各以第 2 道兩列分示空道與退賽者。Q06 在原列標 SCRATCH，Q03 同列印出 SCRATCH · Vacant。兩項的組別、道號、姓名、編號、隊名及時間都可讀。

| 代號 | 賽事交接 | 匯出名冊 | 實際列印 | 各步資料 |
|---|---|---|---|---|
| Q08 | [JSON](journey2/Q08/handoff.json) | [CSV](journey2/Q08/current.csv) | [PDF](restore/Q08/current.pdf) | [對照](audit/Q08.json) |
| Q06 | [JSON](journey/Q06/handoff.json) | [CSV](journey/Q06/current.csv) | [PDF](restore/Q06/current.pdf) | [對照](audit/Q06.json) |
| Q10 | [JSON](journey2/Q10/handoff.json) | [CSV](journey2/Q10/current.csv) | [PDF](restore/Q10/current.pdf) | [對照](audit/Q10.json) |
| Q03 | [JSON](journey/Q03/handoff.json) | [CSV](journey/Q03/current.csv) | [PDF](restore/Q03/current.pdf) | [對照](audit/Q03.json) |

## 重播與測試修正

在這個目錄執行 `bash replay.sh`。腳本在新的 replay 目錄重播，使用專案現有的 Node.js、Playwright Chromium、Python、Pillow、Poppler 及 ImageMagick。各段自行關閉瀏覽器與本機暫時 HTTP 伺服器。預先保存的主觀排序不會重寫。

1. 最早的 visual-probe.log 及 errors/visual-probe/ 保留 Q06、Q03 選第二人時的逾時。選完來源後，按鈕從 Select 改為 Move to 或 Swap with。edit-probe.cjs 保留最早的定位，edit.cjs 接受對應按鈕。
2. journey-v1.cjs 的項目定位同時命中 Q08 與 Q10 的復原或重做鈕。journey.log 和各自的 failure.png 留存原狀，journey-v2.cjs 限定在 Events 導覽中，兩份第二輪結果位於 journey2/。
3. 最初 Q10 的兩個列印選項讓腳本停在選單，原 PDF 與 print-prompt.txt 保留在 journey/、journey2/。handoff.cjs 與 restore.cjs 改為指定兩項。正式 PDF 皆採 restore/ 下透過列印按鈕產生的結果。
4. 首次隔離重播漏算一層相對路徑，留下 replay-v1.sh 及 replay-ny9IYuYk/views.log。修正相對位置後，replay-PyhBTySh/ 的四份作品各完成 27 組資料對照，原始 CSV 的一份接受、三份拒絕結果均重現。產品和原始輸入皆維持原狀。

實際 Token 與成本均為 `null`。
