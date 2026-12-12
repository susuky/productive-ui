# MEND 獨立操作審查

**裁定 FAIL，P1。** 34 條路徑中 29 條通過，5 條重現同一個跨頁問題。兩份草稿的文字在另一頁完成儲存後，舊視窗仍把相同文字視為未完成。後續按 Save 可能覆寫新便箋，按 Escape 會重新建立已完成的草稿。建議修正後再交付。

固定版本 `e2a92379ca20ae3b036f284161929e346ef81929`。測試者先讀需求，從 Git archive 取出 MEND 和字型，只經由頁面和下載檔操作。首判保存在 [first-judgment.json](first-judgment.json)。存檔後才讀取固定版本的程式與說明。未修改產品、Git、既有測試或其他審查。

## 最短重現步驟

1. 同一瀏覽器開 A、B 兩頁。B 在 Chairs 的便箋輸入以下三行並按 ×。

   ```
   HOLD
   先留一張便箋。
   還在等下一位。
   ```

2. A 選 Chairs 的 Edit，將 Starts 改成 12:38。展開 Session details & notes，在 Session notes 貼上完全相同的三行。保持編輯器開啟。
3. B 由便箋鉛筆開啟 HOLD，按 Save note。再開便箋改成 FINAL，按 Save note。此時 B 的 [JSON](10-repro-evidence/TC16-save-later.json) 顯示正式便箋為 FINAL，班次只剩開始時間的草稿。
4. A 不改文字，按 Save。預期正式時間為 12:38，便箋為 FINAL。實際三頁下載都變成 12:38 和 HOLD。最後一筆 Undo 歷史中留有 FINAL。

[按 Save 前的 A](10-repro-evidence/TC16-save-stale.png) · [儲存後的 B](10-repro-evidence/TC16-save-failure1.png) · [A 下載](10-repro-evidence/TC16-save-latest-A.json) · [B 下載](10-repro-evidence/TC16-save-latest-B.json) · [新開 C 下載](10-repro-evidence/TC16-save-latest-C.json)

## 五條反例

| 案例 | 觸發條件 | 預期 | 實測 |
|---|---|---|---|
| TC13-live-same | A 先輸入時間與 HOLD，B 存相同文字，再存含首尾空白、換行的 FINAL | A 只存時間，保留 FINAL 原文 | A 蓋回 HOLD。[提交前](09-close-evidence/TC13-live-same-later.json) · [提交後](09-close-evidence/TC13-live-same-committed-A.json) |
| TC16-save | B 先留 HOLD，再依上列步驟操作 | 12:38、FINAL | [12:38、HOLD](10-repro-evidence/TC16-save-latest-A.json) |
| TC16-escape | 步驟 4 改按 Escape | 正式為 FINAL，草稿只含 12:38 | 正式仍是 FINAL，班次[復活 HOLD 草稿](10-repro-evidence/TC16-escape-latest-C.json) |
| TC16-change-time | A 只把時間再改到 12:39，然後 Save | 12:39、FINAL | [改時間即復活 HOLD](10-repro-evidence/TC16-change-time-updated.json)，[儲存後正式為 HOLD](10-repro-evidence/TC16-change-time-latest-B.json) |
| TC17-reverse-live | A 便箋視窗保持開啟，B 從班次存入相同的 HOLD，再把便箋改成 FINAL，A 按 Save note | 保留 FINAL 和原有歷史 | [增加一筆覆寫](10-repro-evidence/TC17-reverse-live-latest-C.json)，FINAL 變回 HOLD |

對照組 TC16-close-tab 直接關掉 A 的分頁並重開，下載只剩 12:38 草稿且正式為 FINAL。TC05 的兩種順序也都通過。問題集中在另一頁存入相同文字後，原編輯視窗持續開啟的情況。

## 其餘測試

| 測試 | 結果 | 驗證內容 |
|---|---|---|
| TC01、TC02 | 2/2 | HOLD 關閉、Edit 改 12:38、重新開頁、Resume 及便箋入口、TEMP 與還原原文後的 Discard |
| TC03、TC04 | 8/8 | 本機及實際下載後匯入新環境，各做先存班次、先存便箋、先捨班次、先捨便箋，再處理另一份草稿和 Undo |
| TC05 | 2/2 | 關閉的編輯器中相同文字只存一次，另一份草稿的時間繼續保留，新便箋不會帶回舊文 |
| TC06、TC07 | 6/6 | 兩種先開視窗順序，修改時間早於或晚於 FINAL，兩份不同內容的草稿各自儲存。A、B、新開 C 的 JSON 完全相同，異頁 Undo 回復最新正式變更 |
| TC08 | 1/1 | 開頭空白、空行、末端空白與換行逐字保留 |
| TC09 | 1/1 | 1440×900 桌機從頁首用 Tab、Shift+Tab、Enter、Escape 和方向鍵完成雙稿流程，回到來源後可直接進入下一個操作 |
| TC10 | 2/2 | 390×844、320×480 座標觸控開便箋、續稿、捨棄、儲存、Move、Undo。兩尺寸各 25 次點按 |
| TC11 | 3/3 | 三種尺寸各六筆班次的 Starts、Ends 和顯示中的 Move 提示均可讀。手機額外 24 次點按 |
| TC12、TC14、TC15、TC16-close-tab | 4/4 | 尚在輸入時直接關頁、TEMP 改回原文後另一頁存 FINAL、含兩層歷史的 JSON 交接並一路 Undo、相同內容存妥後直接關閉分頁 |

[鍵盤修改時間](08-controls-evidence/TC09-keyboard-time.png) · [390×844](08-controls-evidence/TC10-390-time.png) · [320×480](08-controls-evidence/TC10-320-time.png) · [320×480 展開班次備註](08-controls-evidence/TC10-320-nested.png) · [匯入預覽](05-flows-evidence/TC04-note-save-preview.png) · [雙稿下載](05-flows-evidence/TC01-nested.json) · [匯入後一路 Undo](09-close-evidence/TC15-import-after-history-undo-original.json)

## 原因與修正驗收條件

- [app.js 第 127–137、183–186 行](extracted/docs/apps/mend/assets/app.js#L127) 讀取最新資料時剔除已存的相同文字。跨頁通知會更新資料和草稿清單，開啟中的表單欄位與編輯起點保持原值。
- [第 187–199、230、250–258 行](extracted/docs/apps/mend/assets/app.js#L187) 班次表單按最初的 editorBase 判斷哪些欄位曾修改。Escape、× 和再次改時間會重建已完成文字，Save 則把該欄位套到最新正式資料上。
- [第 284–291、310–317 行](extracted/docs/apps/mend/assets/app.js#L310) 便箋的 Save note 直接將舊輸入框的值與最新正式值比較，導致相同問題出現在反向操作。
- [README 第 19 行](extracted/docs/apps/mend/README.md#L19) 說明匹配的文字已完成儲存。驗收時，已完成欄位應跟隨新正式值，未完成的時間或不同文字應繼續留在表單。重測本報告五例、直接關頁對照組和原本通過的操作。

## 證據與重播

Node 24.15.0、Playwright 1.65.2、Chromium。桌機鍵盤外，兩種手機尺寸使用觸控模擬，點按前驗證實際座標命中。時間欄透過觸控選取並填入，文字由鍵盤輸入。各測試在新瀏覽器環境執行。重開使用同一環境的全新分頁，交接使用另一個環境的 Files 選檔及確認。測試只讀取介面、下載檔與可見元素幾何資訊，沒有注入應用儲存。預期值從未編輯的下載檔建立，逐步核對正式六筆、完整歷史、兩類草稿和視圖。

正式套件保留 181 份流程下載、5 份基準下載、77 張截圖、74 次觸控，另有首次探索腳本和輸出。TC16-change-time 的 updated 檔是中間觀察值，結案使用完整 JSON 比對。每組結果保留實際失敗訊息，未降低判準或調整定位器。最初將遠端工作目錄設為絕對路徑時遭拒，改用專案相對路徑。讀碼時兩次達到執行數上限，稍後同一讀取成功。這些環境事件未啟動產品測試。

[操作流程](05-flows-results.json) · [跨頁](06-tabs-results.json) · [鍵盤與觸控](08-controls-results.json) · [關頁與歷史](09-close-results.json) · [反例](10-repro-results.json) · [重播腳本](replay.sh)

在此資料夾執行以下指令，每次寫入新的 replay 子目錄並在結束時關閉測試伺服器與 Chromium。發現失敗時回傳代碼 1。第一行重播 34 條，第二行重播 9 條含反例與對照組。預設固定原版本，可透過 REVIEW_VERSION 指定修正後版本。

```bash
bash replay.sh
bash replay.sh blockers
```

已於 [獨立重播目錄](replay-0QIW0y/) 重新解出相同版本並執行 blockers。五項失敗與四項通過皆與首判一致。重播腳本依預期回傳 1。
