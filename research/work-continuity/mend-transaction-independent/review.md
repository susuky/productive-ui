# MEND 獨立驗收

**最終判定為失敗。** 同一場活動預先開了兩個 Session 編輯器時，第二人修改工作台會刪掉第一人尚未提交的開始時間。兩人都按 Save 時，時間與工作台則能各自保存並依次復原。

固定版本 `df4704cda175daaccc944a9a42331c7d8a996340`。首輪讀過公開 README、sample.json 和入口 HTML，先在 `test-intent.md` 列出驗收條件，再以 localhost 及 Playwright Chromium 159.0.8154.6 操作。所有資料由介面建立或匯入實際下載的檔案。首輪 62 案全數通過，判斷保存在 `first-judgment.json`。查閱產品程式後增加 9 案，其中 2 案失敗。合計 69／71 案通過，397 份工作區下載，48 張截圖。獨立目錄重播的 9 案另計。

## 可重現的草稿遺失

1. 用相同瀏覽情境開 A、B、C 三頁。在 A、B 同時預先開第一場 Toasters & kettles 的 Edit。B 展開 Session details & notes。
2. A 把 Starts 從 09:30 改為 09:14，再移出欄位。C 用 Files → Save workspace 下載。在 `A-typed.json` 可見 s1 草稿的 start 為 09:14。
3. B 將 Workbench 改為 Bench B，再移出欄位。C 再下載。在 `B-typed.json` 只剩 station 為 Bench B。此時 A 仍顯示 09:14。
4. A 按 ×，B 按 × 或 Save。C 重載後下載 `after-reload.json`，再打開第一場。兩種路徑都顯示 09:30。B 按 × 的路徑僅存工作台草稿，按 Save 的路徑工作台已提交且草稿已空。

兩組原始證據分別在 `post/extra-shared-session-draft-close/` 與 `post/extra-shared-session-draft-save/`。各有三個實際下載、`pending-time.png`、`pending-bench.png`、`reopened-session.png` 和 `checks.json`。A 的草稿在 B 輸入時就遺失，兩頁關閉只是讓問題浮現。

**原因與過關條件。** `docs/apps/mend/assets/app.js` 第 298–305 行以當頁 editorBase 算出該頁變更。第 224–228 行按活動 ID 將整個草稿換成這次的值。B 的差異只含 station，於是先前的 start 消失。修正後，兩頁按 × 應恢復兩欄。B 單獨提交時應保存工作台，且 A 的時間仍可 Resume。使用者把自己改過的欄位改回原值時應能清除該欄草稿。

## 其餘結果

| 驗收項目 | 通過 | 結果 |
|---|---:|---|
| 同場時間與交接便箋 | 20／20 | 滑鼠 8 次，Enter 12 次。先交時間 8 次，先交便箋 12 次。兩種先後都保存兩筆完整歷史。 |
| 跨場時間與便箋 | 4／4 | 滑鼠及 Enter 各兩次。C 讀取當前資料，三頁重載後一致，A 與 B 依次 Undo 回原值。 |
| 相同與不同文字草稿 | 8／8 | 兩種編輯器都可關閉恢復。任一 Discard 只清該編輯器。Save 保留另一份異文，已提交的相同文字會清除。 |
| HOLD → FINAL | 4／4 | A 已同步後直接儲存、另改時間、原本空手開啟及交換編輯器，均保留 FINAL。未改直接 Save 後 Undo 回 HOLD。 |
| 立即重載與關頁 | 10／10 | 兩種輸入方式，各測兩種表單的立即重載、立即關頁，以及同步提交後全關重開。資料、草稿和 Undo 正確。 |
| 分工、Undo、匯入並行 | 12／12 | 各四次。分工與便箋都保存。Undo 和匯入依實際先後順序符合預期。 |
| 編輯六場及交接 | 4／4 | 六場各改時間、分工與便箋，12 筆修改可逐筆還原。1366、390、320 各以新情境匯入，核對兩種草稿、歷史、該頁檢視和 Resume。 |
| 額外雙頁提交、跨場草稿 | 7／7 | 兩個 Session 明確提交同場不同欄、兩個 Session 或兩個 Note 提交不同場，均保留逐筆歷史。兩場同時各留兩種草稿可恢復。 |
| 同場同種編輯器未提交時間 | 0／2 | B 改工作台時已把 A 的時間草稿覆蓋。 |

每輪並行儲存由兩頁預先定位滑鼠或聚焦各自的提交鈕，同時送出滑鼠按下與放開或 Enter。首輪同場指令在驅動端的啟動間隔最長 0.227 毫秒內。每輪以完整六場內容比對兩種可能的歷史，排除各頁個人的 view。新開瀏覽情境匯入時另逐欄核對 view。初始範本本身帶有一筆 Undo 歷史。

匯入預覽明示整本取代。四次並行匯入中，三次便箋先儲存，隨後被匯入工作區取代。一次便箋後儲存，保留在匯入的活動及歷史中。對應 `first/import-*/live.json` 和 `first/import-mouse-A-first/replacement-warning.png`。

桌面同列可直接點便箋。手機把 Notes 放在工作台旁，Edit 在時間下面，草稿數與 Files 都在頁首。320 像素的 Move 建議時間會折行，詳細內容可捲動，兩個對話框下方的 Discard 與 Save 可見且可觸控。實際畫面在 `first/transfer-320/`、`first/transfer-390/` 和 `first/transfer-1366/`。尺寸採 Chromium 觸控模擬 320×640、390×844 與桌面 1366×900。

程式第 164–178 行在同一個 Web Lock 內重讀資料，第 237–254 行對已提交資料合併變更欄位，內容相同直接結束。歷史保留最近 20 筆。第 150–162、290–296、540–547 行處理離頁時仍在等候的命令。第 266–289 行更新已開啟且未被另改的欄位。第 550–560 行按當頁檢視匯出 JSON。

## 重播

執行環境需有含指定 Git 版本的專案、Node、已安裝的 Playwright 和 Chromium、Git 及 tar。將 `replay.sh` 與相鄰的 `.cjs` 檔放在同一個資料夾，腳本會自行從固定版本解出產品並啟動暫時的本機伺服器。從此目錄執行下列命令。

```bash
bash replay.sh core
bash replay.sh extensions
bash replay.sh all
```

腳本在專案之外時，執行 `MEND_REPO=/path/to/productive-ui bash replay.sh all`。每次寫入新的 `replay-*/`，含機器判定和個案證據。若有失敗回傳 1。首次補測的兩個失敗已在 `relocated/` 下空白目錄重新解出產品並重現。各組關閉瀏覽情境，結束時關閉 Chromium 和本機伺服器。
