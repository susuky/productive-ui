# MEND 獨立複核

**最終裁定　需要修正。** 指定的先留便箋再改時間、兩種儲存與捨棄順序、移轉、跨頁、Undo、鍵盤與觸控測試皆通過。追加測試發現，使用者在班次編輯器碰過另一個備註欄位後，按 Discard 會連獨立便箋草稿一起刪除。這與產品對 Discard 的明文說明衝突。損失發生在草稿層，六筆正式資料與歷史維持原樣。

版本 `fdcc3816fc7300deeee5c136e2c704388a493736`。以 git archive 取出 docs/apps/mend 和 docs/assets/fonts，在獨立 loopback HTTP 站點執行。操作 Chromium 的真實頁面與檔案選擇器，資料取自介面下載。首判在閱讀原碼與文件之前保存於 first-judgment.json 與 first-judgment.zh-Hant.md，保留原文。

## 可重現的問題

1. 在 Chairs, stools & small fixes 的鉛筆輸入 HOLD 和兩行繁體中文，按 Esc。
2. 同一列按 Edit，Starts 改為 12:38，按 ×。頁首顯示兩份草稿。
3. 按列上 Resume，展開 Session details & notes。在 Session notes 輸入 TEMP，按 Discard。
4. 重整後按便箋鉛筆。預期仍有 HOLD，實際只見正式便箋「Elliot will bring two clamps. …」。下載的 sessionDrafts 與 noteDrafts 皆為空陣列。這一次操作沒有新增 Undo 記錄。

| 分支 | 捨棄班次後的獨立便箋 | 原始下載資料夾 details5 |
| --- | --- | --- |
| 展開詳細資料，未改備註 | HOLD 與繁中兩行 | view-only-before.json、view-only-after.json |
| 改了備註 | 消失 | edit-details-before.json、edit-details-after.json |
| 改了備註又改回原文 | 消失 | edit-restore-before.json、edit-restore-after.json |

重播使用 details5.cjs。三組重整後鉛筆截圖均在 details5 內，檔名以 -reopened.png 結尾。details5-contact.png 上列為僅展開，下列為改回原文。各組正式資料與原歷史均逐欄相符。

## 用途、入口與資料

- 只有獨立便箋時，頁首「1 draft」與鉛筆可以續寫 HOLD，同列「Edit」開啟原班次時間。輸入 12:38、按 ×、重整後有兩份草稿。列上「Resume」與頁首會開 12:38，鉛筆會開 HOLD。列表繼續顯示正式內容。雙稿時，頁首字樣只顯示數量，無法從文字預知先開時間。
- 在全新瀏覽器環境匯入 data1/two.json。兩份草稿分別續寫成 12:39 與繁中第四行。兩種 Discard 順序各只刪除所選草稿。兩種 Save 順序都能保存另一份未完成的草稿。前述分支都只改 Starts 與獨立便箋。
- 兩次 Undo 各回到上一個正式狀態，回到六筆原班次、s4 的 p4、原便箋與一組既有歷史。第三次回到原有歷史資料，s4 志工清空，原歷史的便箋為 Wood glue, clamps and a selection of screws.另核對 sample.json 的六筆與歷史。
- 兩頁先開。A 把 HOLD 續寫為 FINAL 並存檔，B 只改時間為 12:41。B 分別在 A 存檔之前及之後開啟編輯器。另以首尾空白、空行、縮排與繁中驗證。兩組時序的 B、舊頁 A 與新頁 C 下載一致。見 data1、after3 內的 HOLD-final 與 padding 系列。

## 視覺、直覺、鍵盤與觸控

桌面 1440×900 使用 Tab、Shift+Tab、Enter、Esc、方向鍵和數字鍵完成時間修改、建議與儲存。焦點在對話框關閉與更新後回到列上的對應入口。手機以 Chromium 390×844 及 320×480 模擬觸控，實際在畫面座標點選。Notes 展開便箋，Edit 與 Resume 在時間下方。Move 與 Starts 同列，底部 Discard 和 Save 未遮住時間。將 12:38 套用 Move 12:23 後變成 12:23–13:30，返回鉛筆仍有 HOLD。兩次儲存及兩次 Undo 通過。實際對照 opening.png、view320.png、view390.png、raw-touch.png、data1/pencil-resume.png、details5-contact.png。

保留第一次 mobile.log 的定位失敗，手機要先展開 Notes。interaction1 使用 locator.tap 點黏性頁首，三個入口的首次位置檢查落在視窗邊緣或外面。timing4.log 對照顯示，320 的 locator.tap 把 scrollY 從 608 變成 356，390 從 284 變成 0。直接點擊螢幕座標分別維持 608、284，rawtouch2 全程無需額外捲回。兩個原始測試的結果完整保留。

## 程式與文件

- assets/app.js 第 42、49–50、149–165、236–251 行將列上動作與獨立便箋分開，頁首累加兩類草稿並先選班次。README.md 第 19 行描述便箋續寫入口，未說明雙稿優先次序。
- 第 187–195 行在 Session notes 欄位有差異時，立即刪除同一班次的獨立便箋並寫回兩種草稿。第 251 行放棄班次時只清班次草稿，HOLD 此時已遺失。README.md 第 19 行和 handover.html 第 38 行清楚承諾班次 Discard 會保留獨立便箋。
- 第 252–266 行正式儲存班次時，先對照開啟時的欄位，再套到最新正式資料。第 285–324 行處理獨立便箋。第 264–265 行和第 324 行另有交叉清除備註的邏輯。這兩條對同時編輯兩種備註的 Save 行為屬原碼觀察，本次額外反例實測的是 Discard。
- 第 268–275、444–490 行分別處理復原與工作區匯入、匯出。data1、after3、rawtouch2、details5 內的 observations.json 各記錄動作與結果，原始下載另存為同目錄其他 JSON。

## 重播

在此目錄執行 `bash replay.sh`，或只執行 `node details5.cjs repeat-details` 以重現缺陷。每次指定新的輸出目錄以保存前次結果。runner.cjs 借用專案已安裝的 Playwright，僅服務本目錄的 site/docs，個別腳本結束即關閉瀏覽器與伺服器。重播判讀請查看各輸出的 observations.json 和事件紀錄，details5 的 edit-details、edit-restore 會記為 issue。
