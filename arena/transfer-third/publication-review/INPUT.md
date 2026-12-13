# 第三輪公開研究頁獨立驗收

工作區 /home/nvidia/ping/productive-ui；WebCodex ll1 主卡 1214cc40ec59459d9398ea927fad13c1。只寫 .artifacts/joint-iteration/transfer-third/publication-acceptance/，不修改產品、頁面、原始研究或判斷。

本次需要讓讀者從 Arena 找到三個任務、四個條件、三次首次成品，看到真實偏好、核心功能、失敗、後續風險與原始證據。從實際公開用檔案操作後，再讀其他預審作者的結論。請在桌面、390 px、320 px 真實渲染核對。

入口：docs/arena/index.html、transfer-third-study.html、task-kitchen-batch.html、task-room-ledger.html、task-json-notes.html。
證據：arena/transfer-third/，九組 reviews、36 firsts、identity-reveal.json、results.json、decision.json、adoption-review/、follow-up/、preview-sources.json。
程式：scripts/render-arena-directory.mjs、scripts/render-arena-index.mjs、scripts/arena-run.mjs、docs/arena/arena.js。
目前只需核對本機待發布內容。新的 GitHub/Pages 遠端發布由主代理在通過後完成；網站現行部署是較早版本。請記錄你開始審查時的 git HEAD 及工作區狀態。

請完成：
- Skills 搜尋三個新題名，各能找到實際參與的兩個 Skill；三個題目表各有四條件、每條件三次。Run/Task/conditions/配對/原始程式入口可用，不遺失既有目錄。
- 逐筆核對 36 run 的任務、條件、次數、原始入口、十二項檢查、偏好與時間。保持固定分母、null 用量。逐項自行重算偏好與核心數，再讀已保存結果核對。later follow-up 與原九組分開標示。
- 核對 216 預覽的來源、狀態與尺寸；尤其 Room Ledger 第三組初始是 empty-context，JSON 初始是已載入指定測試文件。抽看可辨內容，保持原始截圖與首次成品不動。
- 後續已知資料風險在 r20、r30 單次結果上可見，原固定十二項計數保留，連結實際說明與原生下載；沒有被標成修好的結果。檢查採用決策的整體結論與後續資料損毀是否一致。
- 原始需求全文、語言、canonical、sitemap、來源與授權連結正確。測 desktop/390/320 的搜尋、選單、深入單次結果及比較入口，紀錄可讀性或溢位。
- 公開 prepare-replay.py 能在新目錄建立匿名產品。follow-up/prepare-replay.py 只調整新副本來源路徑，不覆蓋原始證據；自行重播至少一組 rapid/spaced retry 或所有4例，檢查真實下載。
- 不必重跑無關的所有 Work 或27分鐘套件。保留自己的測試、截圖、原生下載與繁中 review.md，明確分待修項／已核對；若完全通過也列實際核對量與限制範圍。任何真正問題應指出可重現的入口和具體影響。

不用付費API、模型下載、GPU、常駐服務、雜湊或子代理。結束關閉自啟動工具。
