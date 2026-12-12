# MEND 獨立首判

**不通過，P0。** 兩頁編輯不同紀錄時，草稿能共存。先後按下正式儲存後，第二頁會覆蓋第一頁已存的內容。四組操作全都發生，第一筆亦無法由 Undo 恢復。

固定版本 `1b0055f1dd81199885d01ebc66526004ba8fe4cd`。以 git archive 取得 docs/apps/mend 與 docs/assets/fonts，從獨立 HTTP 入口 /apps/mend/ 操作。Chromium 159.0.8154.6、Playwright 1.65.2，桌面 1440×900。首判只讀取 UI、無障礙樹、瀏覽器儲存及下載內容。

## 阻斷重現

1. A、B 兩個分頁先後開啟同一工作區。兩邊的編輯器都打開後，A 改 Toasters & kettles 便箋，B 改 Bikes back on the road 工作站。A 再補驚嘆號。第三頁兩個 Resume 都在。
2. A 按 Save note，畫面顯示綠色已儲存勾號，便箋為「週六 09:10，帶備用電池。A!」，另有一筆草稿。見 screens/07-A-saved.png。
3. B 按 Save，再開新頁。工作站為 Courtyard gate B，便箋回到 Bring the multimeter and spare fuses.，沒有剩餘草稿。見 screens/08-after-two-saves.png、raw/note-shift-saved-download.json。
4. 原始歷史一筆，兩次正式存檔後應有三筆，實得兩筆。一次 Undo 讓兩項都回到原值。反轉操作先存班次再存便箋、兩便箋、兩班次的結果相同，都是先存者消失。raw/ 下各組 *-result.json 保留檢核與各階段資料。

**P1 工作區移轉。** A 下載時可收到 B 的草稿。B 把草稿存成正式資料後，A 再下載，該筆已沒有草稿，工作站卻仍為 Courtyard，歷史僅一筆。比對 raw/older-download-saved.json 和 raw/older-download-saved-native.json。

**P1 棄稿文字。** 既有便箋 Resume 後按 Cancel 會直接刪除草稿。右上 × 和 Esc 保留。班次按鈕明示 Discard。兩者都只移除選定的一筆，另三份與完整正式資料保持一致。見 screens/discard-note-before.png 與 raw/discard-note-reload.json。

## 畫面與驗證

- 兩頁先打開不同編輯器，便箋與班次正反順序、兩便箋、兩班次，依序寫 A、B、A 後兩份草稿及六筆正式資料和歷史完整。
- 兩舊頁各一便箋和一班次，以 UI 產生的原始陣列字串還原，兩次相反順序升級，關閉重開可續寫四筆。
- 兩編輯器開啟中退出持久 Chromium 再重啟，兩筆草稿正確。
- Discard、便箋 Cancel 皆僅清所選，保留另外三份及正式資料。跨頁 Discard 保留另一頁草稿。
- 單頁真實 JSON 下載與乾淨環境匯入後能續寫、正式儲存、連續復原至原六筆與歷史。
- 1440×900 鍵盤，390×844、320×640、320×480 模擬觸控。

手機主畫面透過 Notes 展開便箋，首次腳本沿用桌面直接尋找編輯鍵，原始錯誤留在 mobile.cjs 與 raw/mobile-*-result.json。依畫面點開 Notes 後，touch.cjs 完成三種尺寸，皆可看到並點擊底部動作。320×480 工作站欄取得焦點時，表單上半部捲出畫面，兩個底部按鈕完整保留。匯入預覽能看見列出的四份草稿、覆蓋提醒與確認鍵。觸控採 Chromium 模擬，無實機軟鍵盤。

## 十面向

| 面向 | 結論 | 依據 |
| --- | --- | --- |
| 實際使用價值 | P0 | 分頁先後存檔可能丟掉前一筆。 |
| 原始功能與資料保存 | P0 | 草稿與原始資料皆保留，跨頁正式儲存覆蓋新變更。 |
| 視覺及互動品質 | P1 | 儲存成功的綠色勾號出現後資料仍被另一頁抹除。 |
| 首次使用的直覺程度 | P1 | 兩編輯器棄稿用詞不同，便箋 Cancel 將刪掉既有草稿。 |
| 不同螢幕尺寸的可讀性 | 通過 | 短螢幕表單可捲動，下方操作鍵可見。 |
| 鍵盤與觸控操作 | 通過 | 桌面鍵盤與三個行動尺寸模擬觸控完成操作。 |
| 修改、復原及錯誤恢復 | P0 | 單頁 Undo 可復原，跨頁後第一筆已從歷史消失。 |
| 公開安裝與產品入口 | 部分覆核 | 固定版本入口可直接開啟，公開部署與安裝未覆核。 |
| 實驗及證據的真實性與可重現性 | 通過 | 保留可重播腳本、畫面、逐步儲存與 ARIA、原始下載與早期定位錯誤。 |
| 程式碼、文件及交付品質 | 未覆核 | 首判完成前未閱讀實作與文件。 |

## 重播

從專案根目錄進入 `.artifacts/joint-iteration/mend-tabs-independent/`。依序執行 `node tabs.cjs`、`node legacy.cjs`、`node restart.cjs`、`node transfer.cjs`、`node keyboard.cjs`、`node touch.cjs`、`node stale.cjs`。各腳本只使用此處的固定站台並自動關閉測試伺服器與瀏覽器。touch.cjs 讀取 transfer.cjs 產出的 raw/workspace-native.json。重播會重新寫入對應的 raw/ 與 screens/。每組的 pass、checks 和 errors 皆寫入 raw/*-result.json。
