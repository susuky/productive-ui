# 匿名成品審查

先讀 environment.md、本題 TASK.md、visual-steps.md 與指定組的 comparison.json。按固定順序用四件產品的可見介面，取得四個等價狀態、每態三種尺寸。環境文件在視覺之前可讀；judging/、作者紀錄、產品源碼與身分表在此階段不可讀。保留原始畫面、等待值、無法到達的狀態與實際順序。先封存 visual.json 的完整四件分層排序、平手、未觀察配對與理由。

之後另開乾淨環境，讀 judging/checks.json 與該題的補充判讀，完成十二項核心、每項三種指定尺寸。由可見控制、真實鍵盤與觸控操作。實際下載原生檔，逐欄或逐行獨立讀回，再交給新環境與指定原版接收器繼續編輯。不可預寫內部狀態、造下載或改成品。每尺寸記錄 passed、failed、blocked 或 unobserved。任一尺寸失敗則該核心失敗；全數通過才是通過；其他情形保持未決。保留首筆失敗、恢復、原版既有行為與額外測試。

results.json 使用 review-format.json 的 products、checks、designatedViewportObservations。每條原生流程保留實際輸出及重播所需的精簡操作紀錄。rankings.json 另寫 easeOrder 與 overallOrder 的完整分層排序和 unobservedPairs。overall 是明天繼續這項工作會留下哪一件。未觀察配對優先於名次推斷。只記實際操作成本，不推算 Token。

閱讀 review-protocol.json 的共用方法、資料損失定義及環境。發現新的損失序列時先保存輸入與同等意圖，另外對四件及有此能力的原版做配對補測，不取代十二項初判。保存 review.md 與 FINAL，之後才讀作者結論。身分由主代理於全部原判封存後揭露。不要讀其他組或其他研究、修改成品、再建產品或重複取樣。

只保存每個決定性狀態及真實失敗所需的原圖，不逐個定位器截圖。關閉自建瀏覽器和伺服器。所請求模型與推理另列；actualModel、actualReasoning、actualTokens、costUSD 皆為 null，除非 Host 實際提供明確回執。
