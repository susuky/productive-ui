# MEND 獨立實測審查

**裁定為 FAIL。阻斷原因是兩頁近乎同時提交不同欄位時，可能整筆遺失便箋。** 第 2 次滑鼠案例的三個分頁都顯示「Saved on this device」，正式資料、兩類草稿與完整 Undo 歷史卻都沒有新便箋。

受測版本為 `3c6714e1ae601c4e211e241a59f62943a2df6cde`。以 Git archive 僅取 `docs/apps/mend` 與 `docs/assets/fonts`，在隔離目錄啟動本機 HTTP 入口。使用 Playwright Chromium 159.0.8154.6、en-US。全程透過介面輸入、真實下載與選檔匯入。初步判斷保存於 [first-judgment.json](first-judgment.json)，之後才閱讀固定版 README 與 app.js，並補測跨班次與沒有新變更的 Save。

## 最短失敗重播

1. 開啟同一瀏覽器環境的三頁。A 篩選 Elliot Green，B 選 Overlaps，C 篩選 Priya Shah。
2. A 編輯 Chairs 的 Starts 為 12:33。B 開啟同班次的獨立便箋，輸入兩個前導空白、相鄰儲存 2、換行、兩個空白、café、兩個結尾空白。C 下載 [提交前 JSON](clicks1/click-02-ready.json)，可見兩筆草稿並存。
3. 將滑鼠指向 A 的 Save 與 B 的 Save note 中央，在同一輪發出兩次座標點擊。兩個對話框關閉。參見[班次編輯畫面](clicks1/click-02-before-A.png)、[便箋編輯畫面](clicks1/click-02-before-B.png)、[B 的儲存狀態](clicks1/click-02-after-B.png)與[事件時間及座標](clicks1/events.jsonl)。
4. 分別下載 [A](clicks1/click-02-closed-A.json)、[B](clicks1/click-02-closed-B.json)、[C](clicks1/click-02-closed-C.json)。三頁共同內容一致，各自視圖仍在。時間是 12:33，便箋只剩原始英文，兩類草稿均空。歷史只從 1 層增至 2 層，應有 3 層。
5. C 按 Undo 回到初始排班，B 再按 Undo 已退到舊歷史。詳見[第一次還原](clicks1/click-02-undo1-A.json)與[第二次還原](clicks1/click-02-undo2-B.json)。任何一步都沒有復原新便箋。

## 結果

| 測試 | 實際結果 | 原始證據 |
| --- | --- | --- |
| 獨立便箋和班次草稿 | 82 項比對通過。包含重開、TEMP 改回原文、不同文字保留、相同文字清除、前後空白與空行、八種先後和儲存捨棄組合、完整六筆及原有歷史 | [13 次全新環境匯入](basic1/events.jsonl)／[交接檔](basic1/handover.json) |
| 三頁連續儲存 | 11 組、293 項比對全部通過。A 仍開著班次或便箋，B 存 HOLD 再存 FINAL。A 跟上 FINAL，Save、改為 12:39 後 Save、Escape、× 都保留預期資料；不同文字仍可續寫。每次跨頁 Undo 都重比三份完整匯出與各自視圖 | [時序](triples1/events.jsonl)／[即時畫面](triples1/A-session-matched-retime-live.png)／[A 重設時間後](triples1/A-session-matched-retime-closed-A.json) |
| 同班次兩頁相鄰按 Enter | 12 組有 4 組漏掉一次提交，遺漏的文字或時間仍在草稿。發生於第 1、2、3、5 組 | [時序及實際鍵盤呼叫時間](rapid1/events.jsonl) |
| 同班次兩頁座標點擊 | 8 組有 6 組漏掉一次提交。第 2、5、6 組的文字完全消失。第 1、3、4 組退回草稿。另兩組刻意間隔 40 毫秒的對照皆通過 | [時序及各頁下載](clicks1/events.jsonl) |
| 不同班次同時按 Save | A 改 Chairs、B 改 Lamps。無刻意間隔 5 組都只提交一筆，另一筆退回草稿。間隔 55 毫秒的 2 組通過 | [補測時序](extra1/events.jsonl)／[不同班次樣本](extra1/separate-1-closed-A.json) |
| 鍵盤、觸控與 Move | 22 項比對通過。桌面以 Tab、Enter、方向鍵、Escape 完成，手機以座標點按並使用文字與時間控制項。12:38 PM、01:45 PM 與 Move 12:23 PM 皆可見。320 像素下 Move 換兩行。兩種寬度均可點 Move 將原始班次移至 12:15–13:30 並儲存 | [1440×900](interactive3/desktop-time.png)／[390×844](interactive3/phone390-time.png)／[320×480](interactive3/phone320-time.png)／[觸控座標](interactive3/events.jsonl) |

上表的間隔是腳本設定。實際發送時間記在各組事件檔。併發測試以每組結果計數，單一失敗會連帶影響多個分頁及後續 Undo 的比對。兩個順序都允許，驗收依據是兩筆各自提交、歷史完整且能逐筆撤銷。

## 實作定位與修正目標

[固定版 app.js](build/docs/apps/mend/assets/app.js) 的第 275–290 行和 335–350 行分別讀取排班、建立快照、套用修改，再由第 22 行整份覆寫 sessions 和 history。兩頁可在同一份舊快照上各自完成修改，後寫入的一份只含其中一頁的結果。第 172–180 行的草稿另行寫回，兩個提交各自清除草稿時，丟失的內容也可能一起消失。第 207–210 行的 storage 事件會讓三頁跟隨最後寫入的內容，因而三頁匯出一致時仍可能漏掉一筆。

建議在共用的寫入區段內依序完成讀取最新資料、套用變更、更新 Undo、清理對應草稿。班次、便箋、Undo 和其他會重寫排班的操作要遵循同一順序。驗收可直接重播 rapid.cjs、coordinates.cjs 和 extra.cjs，檢查每次都有兩筆可獨立 Undo 的提交。

另有一個低優先度的 Undo 問題。A 只有 Session notes = HOLD，B 用便箋依序存 HOLD、FINAL。A 顯示 FINAL 後按 Save，第 286 行把完全相同的排班再次推入歷史。歷史長度從 3 變 4，第一次 Undo 還是 FINAL。可在沒有實際修改時略過新增歷史。比較 [Save 前](extra1/no-local-time-change-before.json)、[Save 後](extra1/no-local-time-change-after.json)、[Undo 後](extra1/no-local-time-change-undo.json)。

## 重播與首輪保留

在本目錄執行 `bash replay.sh`。腳本重新擷取指定版本，產出獨立的 replay 目錄，將所有測試跑完後以結束碼呈現結果。只重播滑鼠案例可用 `EVIDENCE="$(mktemp -d "$PWD/click-replay.XXXXXX")" node coordinates.cjs`。各套測試會自動關閉自己的瀏覽器與 HTTP 伺服器。

最初操作記錄和實際截圖在 [evidence](evidence/)。首次啟動以絕對工作目錄遭拒，改用專案相對位置。手機初測沿用桌面鉛筆定位器，兩個寬度都需先展開 Notes。[首輪紀錄](interactive1/run.log)與 [原始腳本](interactive.cjs)已保留。第二輪以一般空格比對 Move，實際為 U+00A0，詳見[第二輪紀錄](interactive2/run.log)。[第三輪](interactive3.cjs)改用實際標籤後 22 項全通過，便箋與班次備註始終逐字比對。

actualTokens = null，costUSD = null。

