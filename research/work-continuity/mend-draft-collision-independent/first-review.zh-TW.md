# MEND 獨立審查　第一判決

審查版本為 `a0386a5e6f8831c294352233bbe2528e7772838d`。在讀取任何產品原始碼前，以獨立的 Chromium 操作固定版本並檢視下載結果和畫面。此階段的判決為 **需修正**。正式執行包括 34 組案例，25 組全數通過。另 9 組的 26 處差異可歸納為下列兩個問題。

## 同一班次的兩個草稿互相影響

**高優先。** 在 s4 先以班次編輯器把開始改為 12:38，按 ×。再以獨立的便箋編輯器輸入「HOLD / 保留在便箋編輯器」，按 Escape。下載工作區時，班次草稿和便箋草稿分別存在。此時使用者有下列選擇。

| 操作 | 實際結果 | 下載檔或畫面，均在 final/ |
| --- | --- | --- |
| 班次 Resume，直接 Discard | 連同便箋草稿一起刪除，再開便箋顯示原正式內容 | shiftFirst-initial.json、shiftFirst-after-discard.json、shiftFirst-retained-note.png |
| 班次 Resume，直接 Save，未展開詳情 | 將獨立便箋草稿一併寫入正式班表 | saveShift-shift.png、saveShift-after-save.json |
| 班次 Resume，按 × 或 Escape | 便箋草稿搬進班次草稿。再開獨立便箋只看到舊正式內容，按 Discard 後再存班次仍會送出該便箋 | cross-after-close.json、escape-after-close-then-open-note.png、escape-after-note-discard.json、escape-after-shift-save.json、escape-final.png |
| 反向先捨棄便箋 | 班次草稿繼續存在，儲存只改時間 | notesFirst-pruned.json、notesFirst-posted.json |

單一分頁即可重現，原始下載為 final/single-tab-both.json 與 single-tab-discarded.json。也驗證了兩個預先開好的分頁各留一份草稿、第三頁重新進入。整個瀏覽器重啟後，下載檔裡仍有兩筆草稿。重啟後的第一個變化發生在重新進入班次編輯器，並非資料寫入磁碟時遺失。通過標準為獨立便箋在未選擇捨棄或儲存該便箋時繼續可由原入口編輯。班次的儲存或捨棄不應改變另一份未觸碰的便箋。

## 短手機的時間提示互疊

**視覺問題。** 寬 320 的兩種高度，s4 的開始欄旁出現建議時間時，「Move 12:20 PM」和「Ends」文字互疊。文字範圍在 320 寬重疊 4.06 CSS px，390 寬相隔 18 CSS px。觸控編輯與底部 Discard、Save 仍可操作。比較 final/phone-short-time.png、final/phone-320-time.png 和 final/phone-390-time.png。建議移動時間提案改用可換行的排列，並保留結束時間標籤的空間。

## 草稿、轉移及歷史的正向證據

- 從兩頁的真實 UI 製作兩份班次與兩份便箋草稿陣列，以原樣交給新的瀏覽器環境，兩頁分別再加入一筆，六筆共存。捨棄指定兩筆後剩四筆。見 final/legacy-ui-source.json、legacy-combined.json、legacy-fresh.json。
- 四個不同班次的草稿，兩個編輯器還開著時關閉整個瀏覽器，再用同一個設定檔重開。逐一讀回和捨棄，每回只少一筆。見 final/distinct-pending.json、distinct-restored.json 與 distinct-removed-*。
- 390×844 用最早的頁面下載，乾淨環境經 Files 讀入。正式班表、歷史、兩份草稿、Elliot Green、衝突篩選、s1、s5、s4 展開狀態均相符。便箋與班次各續寫、儲存、復原，再撤回原先兩次儲存和舊有歷史。見 final/transfer-*。

## 實際覆核範圍

| 面向 | 判決與證據 |
| --- | --- |
| 實際用途 | 不同筆同時儲存及同筆分欄儲存可用，同班次雙草稿的獨立取捨有風險。 |
| 原功能資料 | 原六班、2 組衝突、原 s4 的 Elliot Green 與 13:15 取物便箋均存在。第三次 Undo 會回到既有未排志工與木膠便箋。 |
| 視覺互動 | 桌面欄位、衝突與按鈕可辨。班次摺疊的詳情藏著會被寫入或清除的便箋。 |
| 首次直覺 | 桌面鉛筆與手機 Notes 能進入便箋。兩份草稿共存時，Resume 未讓人知道操作範圍包括另一個編輯器。 |
| 尺寸可讀 | 1440×900、390×844、320×680、320×480 實際截圖。320 寬有前述時間標籤問題。 |
| 鍵盤觸控 | 桌面 Enter、Escape、滑鼠與手機觸控模式的關閉、儲存、捨棄、復原均操作過。 |
| 修改復原 | 14 組正式儲存均完整通過。按送出順序比對兩次 Undo 及原歷史，逐欄核對六筆班次。另見雙草稿的問題。 |
| 公開入口 | 在固定版解出的本機 /productive-ui/apps/mend/ 操作，含 Guide 往返，覆核範圍止於封存網站。 |
| 證據可重播 | replay.cjs、server.cjs、revision.txt、final/results.json、events.jsonl、每次原始下載和畫面均有保存。 |
| 程式文件 | 獨立第一判決封存後，另作來源覆核。 |

## 重播

從本資料夾用本專案安裝的 Playwright 執行 `node replay.cjs rerun`。輸出資料夾需使用新名稱，保留舊結果。只重播雙草稿失敗可用 `node replay.cjs repeat1 extra shiftFirst`，只重播正式儲存可用 `node replay.cjs repeat2 matrix`。程式啟動只讀的本機測試網站，結束時關閉伺服器和瀏覽器，刪除臨時瀏覽器設定檔。失敗會傳回非零狀態。用 `git archive a0386a5e6f8831c294352233bbe2528e7772838d docs/apps/mend docs/assets/fonts` 可由同一專案再次取出來源。

先前探索資料保留原檔。first/ 首次腳本的標題定位過寬，drafts/ 的手機檢查誤用桌面標題，reviewed/ 遺漏先編輯 s1 時展開的便箋。正式測試以所有尺寸可見的 Repair sessions 區域定位，並在清除篩選後實查 s1 原有展開狀態。上述定位與預期修正不列入產品問題。

