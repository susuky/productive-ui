# 匿名第三組操作

依 comparison.json 的 group 3 順序操作 Y12、Y29、Y28、Y09。只讀本題 TASK.md、visual-steps.md、REVIEW.md、review-protocol.json 與 capture-layout.md，先操作四種產品、三種尺寸的四個指定視覺場景，保存 visual.json 後才讀 judging/ 中的答案並進行固定核心驗收。不要讀其他組、父層研究、guides、身分對照或作者結論。

所有輸出放在本目錄。視覺圖片與 observed.json 放在 visual/ALIAS/WIDTHxHEIGHT/。使用原始操作；受阻時保存 first-blocked.png 與原因，不製造後續畫面。輸入只可透過產品可見控制、原生匯入、鍵盤與觸控；可唯讀解析 DOM、下載 JSON/CSV 及量測幾何。固定產品不得修改。

visual.json 使用 order 為前佳後差的分層陣列，例：[["A"],["B","C"],["D"]]；名稱只可使用本組實際匿名代號。無法比較的配對列於 unobservedPairs，並保存理由、時間、環境、實際模型自述及 null 使用量。rankings.json 的 ease、overall 各使用同格式分層陣列，unobservedPairs 分別按維度記錄。不要把例子名稱或順序抄入實際判斷。

results.json 按 review-format.json，task=tool-loans，group=3，四產品各12固定檢查、每個指定尺寸都有真實觀察。desktop 的01至10，加390與320完整手機工作流的11、12。核心各尺寸可記 pass、fail、blocked 或 unobserved；只能把實際操作與輸出當證據。保留第一個真實失敗與後續恢復，原判完成後不改寫成修正版本。

按照 REVIEW.md 與 review-protocol.json 完成獨立視覺、易用與整體續用判斷。結束保存繁中 review.md 與 FINAL、關閉自己的暫存程序。身分本輪保持隱藏到九組都完成。

升級資料驗收須在同一個 browser context、相同 origin 與 pathname，依序提供 original 與候選版本；原產品儲存鍵包含 pathname。先用原產品正常操作保存，再切換伺服器提供的根目錄。
