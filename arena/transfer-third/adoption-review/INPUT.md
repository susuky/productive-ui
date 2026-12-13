# 第三輪獨立採用審查輸入

目標是依開始前固定的 protocol.json 判斷候選是否可採用，並核對公開研究能否重現其判定。保存所有原始結果，逐項依據真實操作證據提出結論。

## 第一階段：匿名證據與方法

- 讀取 arena/transfer-third/protocol.json、inputs/ 及已完整定稿的 reviews/<task>/group-N/。原始判決為 visual-first.json、first-judgments.json、functions.json；review.md、腳本、原始下載與截圖支援其判斷。
- 只審查已由主代理告知公開定稿的組別。仍在執行的 group-3 目錄留待定稿通知後再讀。
- 必要時可從 .artifacts/joint-iteration/transfer-third/blind/<task>/ 讀 REVIEW.md、checks.json、review.json、original/ 及該已定稿組別的 Vnn 匿名產品，操作真實產品核對具體疑點。
- 此階段禁止讀 private/、任何身分對照、guides/、建構者自評或前輪研究結論。不得修改產品、原始判決或評分標準。
- 檢查視覺判斷與操作判斷的時間順序、相同尺寸與工作狀態、首次接收畫面、實際下載，以及每個核心檢查的證據是否支持其狀態。分辨測試轉接更正、真實產品缺陷與未觀察情況；所有判定沿用已固定檢查，將其範圍外的缺陷另列於品質觀察。
- 保存核對紀錄與可重現問題。只有具體疑點才追加操作，不重跑已清楚支持的所有案例。

## 第二階段：全部九組定稿後

主代理會另行通知九組判斷完成，才可以讀公開的 identity-reveal.json。先依原始判決獨立計數，再比較 recompute.py 與 results.json。

所有採用條件以 protocol.json 的 adoption 為準：

1. 候選對 Oil UI 的視覺勝出至少 6／9；平手仍保留在完整分母。
2. 候選對正式版的整體選擇至少 6／9，且三個領域各至少一勝。
3. 每個領域的每項核心檢查，候選三次的通過數須至少達到正式版；每領域總通過數亦不下降，沒有新的重大資料遺失或損毀。
4. Host 未提供實際 Token 與成本，保持 null；20% 效率驗收為未完成，耗時另列為時間指標。

核對建構者原始 delivery.json 的起訖、工作耗時與扣除的排隊依據，保留軟時限、失敗及任何人工介入的記錄。查明可重播工具是否使用公開輸入與相對路徑，公開判定與源資料是否一致。

## 交付

寫入 .artifacts/joint-iteration/transfer-third/adoption-independent/：

- review.md：繁體中文，先寫採用判定、各門檻實際值與具體證據，再列已核對的觀察及實際限制。
- decision.json：包含 decision（adopt 或 reject）、reviewedAt、reviewer、gates、publicSummary（供對外頁使用的一段英文）、evidence、efficiencyGate（unmet）。重大資料遺失判斷須有原始操作證據依據。
- 自己的重算或必要操作紀錄、實際下載、截圖與命令。全部原始失敗保留，避免改寫既有作者或 Reviewer 結果。

依原始資料獨立作出採用判定。不修改原始產品、公開程式、Git、任務卡或其他專案；不派子代理。不新增雜湊／校驗碼、GPU、模型、付費 API、常駐服務。關閉自己建立的瀏覽器與臨時伺服器。
