# Observations retained and corrected

第一眼與普通任務的封存文件保持原文。以下是後續實際操作對原先觀察的更正及確認。

## 產品判斷的更正

| 原始觀察 | 後續證據 | 最終判斷 |
| --- | --- | --- |
| Kanso 頂端「…」在快照中沒有 button 名稱 | 它是原生 SUMMARY，DOM aria-label 為「筆記操作」；鍵盤路徑也讀到此名稱 | 取消「缺少可及性名稱」判斷。原查找類型錯誤，保留原文並更正 |
| Kanso contenteditable.fill 兩行後立即追加，第二行消失 | 真實 clipboard Ctrl+V 貼兩行，立即 Ctrl+End、Enter 追加第三行，保存與 reload 後三行完全一致；其他普通鍵入均留存 | 保留初次異常；本輪未確認普通編輯資料遺失 |
| Kanso 修改後清單仍顯示 01:34 等原時間 | 清單可選「筆記日期」或「最近更新」；選後者，排序與時間正確變為 09:34、09:27、08:49 等 | 取消保存／排序故障推論。預設視圖需要使用者理解其日期含義 |
| Kanso 正向 Tab 到正文的路徑很長 | 13 篇 91 次到標題；等待過場後，14 篇仍 95 次。另測一次 Shift+Tab 即到正文 | 正向焦點順序摩擦成立；同時列出快速逆向路徑。未列為鍵盤阻斷 |
| 春季課程筆記出現「未命名頁面」及 literal #／## | 中性原生輸入本身已有空 noteId／label 的 pageLink、literal Markdown 字元；來源到匯出內容相同 | 不算本輪匯入損壞或資料遺失 |
| Atlas 1RM 第一眼定義不夠明顯 | 展開原生 1RM summary 可讀 RPE load、Daily estimate median 及 Brzycki 相關說明 | 保留首眼需多一步解讀的感受，未判計算錯誤 |

## 放大與焦點測量的修正

- 原生 zoom 初次使用 per-tab；Kanso reload 後 getZoom 變回 1。改為 Chrome 原生 per-origin scope，重載後 getZoom=2、innerWidth=720、DPR=2。有效證據為 kanso-24-native200-reloaded.png。
- 文字放大首輪 inline style 被 Kanso editor reconcile 回 17px。後續測量用 stylesheet 固定實際正文到 34px／59.5px，等待後讀 computed style；以 kanso-29-text200-prose-steady.png 為正文 200% 證據。
- Atlas 首遍 200% 的 Notes 追加沒有保存後完整字串證據；稍後查值時該句不在紀錄。重測在對話框穩定後點入 textarea，輸入「Native 200% confirmed: rack note reviewed.」，保存前後及 reload 後字串相同，原生 zoom 仍為 2。
- Atlas 初次快速 Tab 曾在 Close 與 BODY 回跳。稍待畫面穩定後，以 180ms 間隔可到正文、Save 並保存，焦點回 Notes。這項局部過場觀察保留。
- 數張 Atlas 截圖抓到淡入狀態，包括最初 atlas-01、atlas-10 和還原後 atlas-42。另保存穩定畫面，不以淡入圖評價靜態視覺。還原後採 atlas-44-restored-edited-settled.png。

## 工具定位、解析與流程錯誤

這些失敗保留於原日常文件或 interaction-log.jsonl，沒有把它們當成產品故障。

- 首次 managed exec 使用 absolute cwd，被工具拒絕；改為 project-relative cwd。失敗呼叫沒有啟動程序。
- 最初嘗試把 .atlas 當 UTF-8 JSON，解碼失敗；其實為原生二進位 header 與 records JSONL／media chunks。後續只讀原檔解析供內容與 bytes 比較。
- JS 經 Python 傳送曾有換行跳脫錯誤，該次 UI 程式未執行；改用 raw string。
- 原生 SUMMARY、link、button 的查找類型或可及性名稱一度不符。例：Atlas previous sets 與日期在同一 SUMMARY；Kanso 搜尋可見文字是「搜尋工作區」，可及性名稱是「命令面板」；原始工具清單實際歸屬「現場筆記」。
- Kanso Ctrl+K 搜尋曾保留上一個查詢文字；修正為清空／填入新查詢。一次 ArrowDown 選到第二筆，之後按實際可見選項開啟原目標。
- Atlas Edit set 展開同頁欄位，最初誤等 dialog。Kanso 匯入結果面板與匯出後的設定對話框會關閉，數次後續動作誤等已關閉控制。修正後按當下可見 UI 接續，沒有重播已完成匯入。
- 新空 Atlas 帳戶預設繁體中文；匯入偏好後改為 English。首個英文 locator 未命中，改按實際顯示名稱。
- Atlas Create backup 直接觸發完整原生下載，備份列表沒有新增該項；初次未安裝 download handler。後續再按一次原生 Create backup，保存了完整下載檔，沒有把舊列表的 91-record 檔當成最新輸出。
- 一次 view_image 的 request_id 與既有呼叫碰撞，換用新的唯讀 request_id 後成功，沒有產品副作用。

- 最後報告一次送入 stdin 超過工具長度上限，該次沒有寫入檔案；改以短段傳入既有 worker 後正常寫入。

## 證據保留

PROTOCOL.md、FIRST_LOOK.md、DAILY_USE.md 未修改。主報告只採已確認結果；互動日誌保留各次錯誤及修正前後。原生輸出前後比較、原始檔案 bytes、冷啟與清理狀態各有獨立 JSON。所有新文件及私有 runtime 都位於 actual-cold-236 的三個授權目錄內。
