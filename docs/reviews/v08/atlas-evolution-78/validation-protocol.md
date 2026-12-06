# 驗證條件

- Before 固定為 `.artifacts/atlas-evolution-67/dist-integrated-actual`。
- Candidate 為唯讀複製 `/home/nvidia/ping/training-atlas` 的必要 source 後，在 own scope 修改。Runtime 使用 own empty SQLite 與 synthetic login；沒有接觸 daily service、真實資料、backend/config、deploy 或 git。
- Viewports：1440×960、320×780、390×480、390×844。每個狀態、每個字級都先 fresh reload。
- 2×字體取每個直接承載文字的 HTML 元素和原生 input/textarea/select/option 的原始 computed font size，一次設為原值兩倍。html/#root 的 font size 與 zoom 保持原始值。新一鍵重播還觀察同步或儲存後替換的文字節點，依原字級處理新節點；不將已放大的祖先再乘一次。量測保留 before/after/ratio，原生編輯前後另讀實際 font size。
- 不改產品 layout CSS 作測試、不使用 forced click。中段編輯使用原生 textarea 的 selection range、keyboard insertText、Control+Z / Control+Shift+Z；Save 透過可見按鈕。
- 40 個主要畫面：首頁、完整 session、session note、nutrition、meal note，各四 viewport × 正常/2×；另有 8 個首次使用畫面與 planned workflow 的四 viewport × 正常/2×。
- 畫面記錄包括完整頁面與 viewport PNG、ARIA、元素矩形、局部品牌/h1 overlap、側欄同步列、每個原生欄位全值/font/appearance、dialog 邊界與 textarea caret/scroll。
- 原檔 `evidence/v08/atlas-evolution-67/originals/complete61-source.atlas`：16 records、24 relationships、2,785 leaf fields；四份完整 notes 與六組保留。
- 比較每個 record 的全部巢狀欄位與非 record header，逐一列出原生關係及 target。只將 userId、createdAt、updatedAt、revision 分列為 metadata；完整差異仍保存在 JSON，沒有用摘要代替欄位比較。原生 archive 自己的格式欄位照原格式讀取，未新增 hash/fingerprint。
- Full-browser restart 先關閉 persistent context，驗證舊 browser 已斷線；離線案例在新 browser 的 about:blank 時設定 offline，再做第一次導航。離線中段 note 編輯實際保存，完整關閉並離線重開確認全值。
- 移轉使用不同 empty runtime、不同瀏覽器 profile，透過既有 UI import/export。第二個 runtime 沒有讀寫第一個 runtime 的資料庫。
- Planned/partial Finish 使用第三個獨立 empty runtime，從首頁開始建立訓練與動作，記錄一組，其他組保留 planned，實際 Save、完整 browser 重開、提前 Finish，再比較全部 native fields。這個新流程與 16-record 原始資料驗證各自保有完整 archive。
- 每個有限批次都關閉自己的 browser/runtime。`replay.py` 完成後保留 archives、expected records、全部畫面及 stdout，清理自己的 runtime DB/profile；source 與 frozen build 持續可供獨立 reviewer 使用。

原 cold73 封存 UI 分數維持 84/100。Evolution78 是後續實作輸入，最終體驗由新的獨立 reviewer 驗收。
