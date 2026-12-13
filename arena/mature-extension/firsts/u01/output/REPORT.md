# Markdown Editor 命名版本實測

從 site/index.html 進入。按 Versions，輸入版本名後按 Enter 或 Save 即可繼續寫作。清單由新到舊，v1、v2 等序號區分同名版本。桌面點選或用方向鍵比較，手機點選後進入單欄比較，返回可繼續選取。紅色減號是移除，綠色加號是草稿新增，底色較深處是行內變更。Restore 後直接按 Ctrl+Z 或點 Undo 即可回復草稿。

Browser Save 決定一般重載時的內容。版本清單留在本機同源儲存空間。從 Versions 的 Export 或 Download 的 Draft + versions (JSON) 可帶走目前草稿及所有版本。按 Import 或 Open from Disk 選取 JSON，確認取代範圍後再按 Replace。

## 實測紀錄

以指定的背景 Chromium 和 Node Playwright，從本機 HTTP 的 /example/reports/index.html 直接操作。測試攔下所有外部連線，每支腳本結束時關閉瀏覽器和伺服器。以下路徑相對於 output/。

| 情境 | 實測結果 | 證據 |
| --- | --- | --- |
| 上游開檔與 Browser Save | 原公告重載後修改再 Undo，下載逐字相同。原版會向外取拼字字典 | before.log、before.md、before-320.png |
| 同名版本與還原 | 兩個 Approved 在清單中可個別選擇。比對後原稿未變。還原後焦點回到 CodeMirror，第一個按鍵 Ctrl+Z 即取回原稿，額外捲動、重開、重試皆為 0 | desktop/compare.png、desktop/undo.json、desktop.log |
| 匯入與重載 | 取消及 15 組格式錯誤皆維持原文與版本。確認後重新匯出保留原 ID、建立順序、中文、表情、空行、行尾空白及結尾換行。重載回到目的端原先 Browser Save 的內容 | desktop/transfer.json、desktop/received.json、desktop/received-reload.json |
| 手機接續到桌面 | 空白手機環境匯入，續寫並再存同名版本，傳到另一空白桌面環境，還原最舊版本再 Undo，下載原文逐字符合 | handoff/next.json、handoff/b.json、handoff/after-undo.md |
| 短手機 | 320 × 440 觸控模擬，輸入時縮至 320 × 252 模擬鍵盤。Save 左右內緣、清單、返回、下一處修改、Restore、Undo、取消都用可見座標首點命中。其餘點選使用 Playwright 定位，詳見 phone.cjs | phone.log、phone/reduced.png、phone/diff.png |
| 長名稱與切換 | 36 筆版本用 Tab、Shift+Tab、方向鍵、Escape 和 Enter 操作。選第 10 筆並保留待存名稱，跨 13 個寬度往返至 320 再回桌面，無頁面水平溢出。同源兩分頁同時建立版本，重載共 39 個獨立 ID | stress.log、stress/tabs.json、stress/whitespace.png |
| 舊功能與寫入失敗 | Markdown 和 HTML 下載、冷開分享連結、夜間和閱讀模式、離線拼字切換、原生複製貼上及空白 Browser Save 均通過。560 萬字元測得瀏覽器配額不足，原文、版本、待存名稱均保留，換檔重試成功 | desktop/editor.md、desktop/editor.html、edge1.log、edge1/quota.png |
| 可及性 | 兩種寬度各 7 個狀態，指定區域的畫面稽核與 axe 最終均為 0 項違規。確認、清單、比較部分顏色對比列為 incomplete，另看實際畫面與渲染稽核。根字體同放大、根固定、只放大文字三種 200% 測量均無字級不符。重繪新增元素另存初次觀察與重測 | audit.log、audit/ 下的原始 JSON、畫面與可及性樹 |

## 修正與範圍

首輪空狀態對話框關閉後仍顯示，已限定為開啟時才套用顯示規則。版本按鈕名稱改從可見文字取得，行尾註記調至至少 12px。首輪分享測試沿用同頁網址片段，改由空白分頁冷開。接續測試第一次在下載後直接輸入時焦點留在工具列，重測時先點編輯區。保留 first、second、handoff1、audit1、audit2 等紀錄。

拼字檢查沿用原套件，字典改用 dictionary-en 4.0.0 的 index.aff、index.dic 和 license，來源 https://cdn.jsdelivr.net/npm/dictionary-en@4.0.0/ 。授權在 site/lib/en_US.LICENSE。原版 LICENSE、CodeMirror 與附帶資料保留。此輪使用觸控模擬與縮高度，未操作實體手機輸入法或螢幕閱讀器。
