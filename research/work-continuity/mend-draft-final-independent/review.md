# MEND 雙草稿與時間建議獨立驗收

**完整獨立判斷為需修正。指定五組操作通過，反向建立草稿時的入口受阻。** 先留班次時間草稿再留便箋，可依任意順序儲存、捨棄、復原與移機。若只有一份未存便箋，同一列的 Resume、頁首 Resume 和鉛筆都開啟便箋。此時若想在單頁保留便箋並另外開始改時間，排班表沒有可用的班次編輯入口。

版本 `5a3e36d2ee80b1709a9a47adc52450563df13b9f`。從版本封存取出 docs/apps/mend，以 localhost 開啟網站。此版採系統字型。Chrome 152.0.7977.82，en-US，Playwright 桌機與行動觸控模擬，裝置像素比 1。先在網站實際操作、觀察並保存 first-judgment.json 和 first-judgment.md，再讀取該版本的程式、README 和交接指南。輸入來自表單，預期值以第一次自然開啟網站下載的 downloads/baseline.json 為基準，逐筆比對即時六筆及每層歷史。後續比對同版本 sample.json 的 sessions 與 history 也完全一致。

## 十個驗收面向

| 面向 | 判讀 | 具體結果 |
| --- | --- | --- |
| 用途 | 通過 | 排班者可暫停第四筆班次的時間調整，另寫交接便箋，將兩份草稿一起移交。 |
| 原功能資料 | 資料通過，班次入口需修正 | 每次下載六筆完整欄位與歷史逐項比對。原 s4 志工 p4 留在正式資料，既有歷史維持空志工與 Wood glue, clamps and a selection of screws. |
| 視覺互動 | 通過 | 建議出現在 Starts 與 Ends 之間，320 寬時 Move 換到首行，12:20 PM 整組在次行。焦點環及時鐘完整。 |
| 首次直覺 | 有摩擦 | 兩份草稿時頁首正確顯示 2 drafts，列與頁首 Resume 都先打開班次。另點便箋原文或鉛筆才會進入獨立便箋。 |
| 尺寸 | 通過 | 四個尺寸時間控制與建議、儲存按鈕都完整可見且中心命中。短螢幕展開 Session details & notes 後可捲動至便箋，Save 和 Discard 留在底部。 |
| 鍵盤觸控 | 通過 | 桌機以方向鍵與數字將原值改成 12:35，Shift+Tab 到建議，以 Enter 啟用。三個手機尺寸實際 tap 建議、儲存及復原，另在 320×480 以 Notes 打開便箋和 Resume 續寫。 |
| 修改復原 | 通過 | A 存 FINAL、B 續寫時間至 12:41，A/B/C 下載一致。從 A、B 交替 Undo，先恢復 12:30 並保有 FINAL，第二次回原便箋，保留既有歷史。 |
| 入口 | 需修正 | 只有獨立便箋草稿時，列 Resume 也開便箋，無法同頁直接另建時間草稿。本文下節提供重現。 |
| 證據 | 通過 | 各情境 jsonl 存原始輸入、動作、快照、下載路徑與比對結果。shots 留畫面，downloads 留瀏覽器原始 JSON。 |
| 程式文件 | 通過，建議補順序 | 班次只合併修改過的欄位。README 第 19–21 行和交接指南第 37–47 行描述便箋、丟棄與匯入。若保留既有入口設計，建議說明先留時間草稿的順序。 |

## 操作與原始證據

1. **兩份草稿分離**。時間填 12:38 後按 ×，獨立便箋填「HOLD」及兩行繁中，末尾兩個空格，以 Escape 關閉。重開後從頁首先 Resume 班次並 Discard，只留下原文便箋。另分別以 Escape、× 關閉班次再進便箋，丟棄便箋後只存 12:38。時間儲存與 Undo 也可保留待存便箋。可看 flow1.jsonl 的 discardTime、dismiss-esc、dismiss-x、saveTimeKeepNote 及 shots/flow1-discardTime-ARR-kept-note.png。
2. **兩頁交錯**。A/B 先開，B 留時間草稿，A 輸入 HOLD，B Resume，A 在原對話框裡改 FINAL 再存，B 只改時間至 12:41。可看 extended1.jsonl 的 crossBothOpen 和 downloads/extended1-crossBothOpen-{A,B,C}-{saved,undo1,undo2}.json。另有先關閉 A 的便箋再續寫的 flow1-cross 案例。
3. **空白與最新存檔**。輸入值為 `"  取件說明\n請保留\n"`。A 停止輸入時，B 的時間儲存及歷史保留原文。A 改存「最新取件說明」時，B 儲存時間保留最新內容。downloads/flow1-spaces*-*.json 包含全部結果和每步復原。
4. **移機**。從 Files 實際匯出雙草稿 JSON，在獨立新 context 透過 Files 選檔並確認，再變更時間與便箋。先存／先丟任一份後，重新開頁與再匯入第三個獨立 context 都能繼續剩下的草稿。重看 flow1.jsonl 內四組 import- 情境。
5. **時間建議**。12:35–13:45 點按 Move 12:20 PM 後取得 12:20–13:30，維持 70 分鐘，存檔及復原完整。詳見 visual1.jsonl 及 shots/visual1-v*-A-{suggest,moved,saved}.png。短手機展開後畫面位於 shots/scroll1-short-scroll-A-scrolled.png。

| CSS 視窗 | Starts 與 Ends 的共同 y | 單欄尺寸 | 建議尺寸 | Save 的 y 範圍 |
| --- | ---: | ---: | ---: | ---: |
| 1440×900 | 329 | 258×48 | 101×44 | 644–688 |
| 390×844 | 277 | 157×48 | 101×44 | 639–683 |
| 320×680 | 183 | 124×48 | 83×44 | 575–619 |
| 320×480 | 135 | 124×48 | 83×44 | 412–456 |

## 補測發現

在乾淨頁面點 s4 便箋，輸入 HOLD，按 Escape，依序嘗試頁首、列 Resume 和鉛筆。三個入口均回到 Handover notes。重疊處理入口只調整志工。這會強制先決定便箋去留，才能在同頁開始改時間。entry1.jsonl 中 noteFirst 記錄實際可及性樹及四個對話框，shots/entry1-noteFirst-A-only-note.png 與 shots/entry1-noteFirst-A-row-resume.png 記錄畫面。此情境的資料保留斷言通過，入口判讀依據是對話框內容與欄位。

若要支援反向建立，單獨留便箋時可保留列上的 Edit 進班次，頁首 Resume 與便箋本身繼續開便箋，不增加版面列。驗收可從只有便箋草稿開始，開同列班次把時間改為 12:38，關閉後兩份草稿均可續寫。

## 程式定位

- assets/app.js 第 117–136、149–180 行分別儲存班次欄位差異與獨立便箋，頁首將兩類數量相加。第 49–50、163–165、249–251 行決定 Resume 與便箋入口。
- 第 183–205、252–265 行以開啟當時的 editorBase 計算差異，送出時讀最新資料再套差異，僅對標題與工作台去頭尾空白。第 268–275 行載入最新狀態後復原。第 285–324 行處理獨立便箋。
- 第 444–490 行下載、預覽及匯入。第 97–101、217–220 行建立建議並設定兩個時間欄。index.html 第 95–104 行將按鈕列放在捲動區外。assets/style.css 第 269–274、390、413 行對應時間、時鐘與短手機捲動。
 
## 重播與原始紀錄

在本目錄使用 `node replay.cjs anotherRun`。使用新名稱可保留先前原始紀錄。程式啟動獨立本機伺服器、開啟 Chrome、建立各案例獨立的 context，結束時關閉瀏覽器及伺服器。相依項沿用此專案 Playwright 與機器的 Google Chrome。

Chrome 首次啟動遇到暫存 socket 路徑長度上限，launch-first.log 保留原訊息，host.cjs 透過較短的 /proc 路徑指回本目錄 scratch。第一次補測展開詳細資料後以 textarea 選到標題與便箋兩欄，extended1-results.json 和對應畫面保留該次測試腳本錯誤。short.cjs 直接選 Session notes，scroll1-results.json 記錄重跑結果。

整合重播 `node replay.cjs replay1` 完整結束。replay1-results.json 記錄 1,040 項程式斷言通過。noteFirst 的斷言比對便箋與原始排班資料，另將四個入口的可及性樹記入 replay1.jsonl 供人工判讀。兩次操作均重現先建便箋後的入口限制，完整判斷及重現路徑見 verdict.json。
