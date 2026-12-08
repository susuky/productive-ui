# 可直接定位的使用摩擦與畫面

來源固定為 1840bccbc8187fd9e01b4f85d4bf37c6d7bc4ff0。這份索引供修正時定位已觀察狀態，分數仍以 PHASE1／SCORECARDS 為準。所有下列 E 相對路徑均以 `/home/nvidia/ping/productive-ui/evidence/v08/ordinary-cold-224/` 為根。

## 功能／業務優先

| ID | 精確狀態與動作 | 實際摩擦或錯誤結果 | 畫面／完整值位置 | 修正後應達到的結果 |
| --- | --- | --- | --- | --- |
| BOOK-01 | 待預留《把日子摺成一頁》1 本；日期欄填 2026-12-21；提交；成功收據 YB-0008／0009 | 同張成功收據同時寫週一取書和週一休息；客戶收到矛盾到店指示 | E/bookshop/closed-day-pickup-observation.json；E/strict-offline/continued-work.json 的 bookshop.receipt；E/downloads/bookshop-strict-offline-after-next-save.json 的 r-8／r-9。這個失敗保留了完整畫面文字，沒有另停在該收據的新截圖 | 成功取書日與營業安排一致；例外安排在確認前明確呈現，不讓同一收據給出相反指示 |
| BOOK-02 | 書目管理→book-1→note 加最後字串→Save→立即 reload | 完整內容在 bookDraft，books note 為舊值；需接續草稿並完成 Save | E/screens/bookshop-immediate-commit-probe.jpg；E/bookshop/immediate-commit-native-probe.json；完成對照 E/bookshop/immediate-commit-completed.json | 快速離開時的保存進度和最後結果清楚；完成後原生 saved note 包含最後字串。不得把 draft 顯示當成已提交 |
| FRAME-01 | F-0109 note 加 ` | OC224 immediate-commit repeat 字`→Save→立即 reload；strict offline 再做 | saved record 舊、draft 完整；UI 誠實標「未完成編輯 · 草稿已保留」；需要再完成提交 | E/screens/frame-immediate-commit-repeat.jpg；E/frame/immediate-commit-reproduction.json；E/strict-offline/frame-immediate-commit.json | 正常使用者在快速離開時仍能明確知道提交是否完成；saved record／draft 的結果一致可續作 |
| MANRI-01 | 客戶完整 EML 交給攝影師→取 JSON 附件→owner 正常匯入→選 inquiry→寫拍攝安排 | 交接檔資料完整，但每次詢問都需要下載／取附件／匯入；實際時間、雨備與安排依自由文字 | E/screens/photography-client-handoff-desktop.jpg；E/screens/photography-owner-desktop.jpg；E/photography/email-handoff.json；E/photography/owner-work.json | 讓「收到詢問→可開始安排」更短，並讓本次已填日期／時間／雨備能被直接用於當天工作；不必為分數增加一個沒用到的排程頁 |

Frame Save handler 精確路徑：`/home/nvidia/ping/productive-ui/.artifacts/release-integration-223/ordinary-review-source/docs/studies/frame-studio/app.js`，觀察相關行 39／45／48。Bookshop app 入口：`/home/nvidia/ping/productive-ui/.artifacts/release-integration-223/ordinary-review-source/docs/studies/plain-brief-bookshop/refinement-18/app.js`。Reviewer 沒有套修正。

## 第一眼與實際畫面

| ID | 具體畫面狀態 | 我感到的使用摩擦 | 對應畫面 | 可試的設計方向 |
| --- | --- | --- | --- | --- |
| ST-01 | 新開 Stillwork，desktop 1440×900、尚無 native 工作 | 大空白桌面裡浮一張空表單，工作感薄；第一眼只給 6.8／10 | E/screens/stillwork-first-desktop.jpg；對照 E/screens/stillwork-first-320.jpg | 調整開場構圖與表單占幅，讓唯一開始動作更有意圖；保持文字簡單 |
| ST-02 | populated Night Ferry，多則長回覆；再打開 24 節文件 | 每則重複 Saved reply／Download 形成很多相似區塊；長對話／文件編輯需上下捲動 | E/screens/stillwork-strict-cold-initial.jpg；E/screens/stillwork-long-document-desktop.jpg；E/screens/stillwork-long-read-desktop.jpg | 把回覆內容與閱讀位置放在視覺中心；相同次要動作可更靠近該則內容，減少重複標籤的重量 |
| BOOK-03 | 首頁 320 px，主打 featured book 與普通二欄書架並存 | 主打書封變細長裁切，辨識完整插畫不如下面普通書封 | E/screens/bookshop-first-320.jpg；桌面對照 E/screens/bookshop-first-desktop.jpg | 在同一窄版構圖中維持有意圖的書封比例及可辨識性 |
| BOOK-04 | 桌面開 custom 夜渡手記 detail；底部有清單／預留／編輯 | 左下 X 另占一整行，增加視覺高度和退出動作的距離 | E/screens/bookshop-native-detail-desktop.jpg；E/bookshop/book-detail.json | 關閉能融入既有 dialog header 或 action geometry；不用為已有操作再增一列 |
| MANRI-02 | 第一次看公開首頁，尚未建立詢問 | 「詢問草稿」是工具狀態命名，初訪意圖比較像想問拍攝；英文斜體短語和中文主訊息略有競爭 | E/screens/photography-first-desktop.jpg；E/screens/photography-first-320.jpg | 保持攝影主導和清楚中文節奏；入口直接對應當時的詢問意圖 |
| MANRI-03 | owner 已選一筆已排拍 inquiry，320／200%／文字加倍 | 小灰字列表＋長需求／追蹤表單，視覺和工作密度較客戶作品頁普通；320 reload 後先回列表再選記錄 | E/screens/photography-owner-desktop.jpg；E/screens/photography-owner-320.jpg；E/screens/photography-owner-text2x.jpg；E/photography/owner-conditions.json | 讓今天要處理的詢問、下一個動作、已保存工作位置更直接；減少回列表後重新找同一筆的成本 |
| MOR-01 | MP-1044，320 px 或真 200%；正在設定數量／紙張／交期 | 中央大圖在手機退成小縮圖，往下改長規格時缺乏圖稿對照；窄版兩個墨色選項辨識也比桌面稍慢 | E/screens/morrow-320-top.jpg；E/screens/morrow-320-save.jpg；E/screens/morrow-zoom200-top.jpg；E/screens/morrow-first-320.jpg | 保住做印刷判斷時需要的圖稿與墨色關係，降低反覆返回頁頂的成本 |
| MOR-02 | 修改多項規格後想回到前一份設計 | 本次能驗證 native 筆記 Undo，整份規格主要靠重新選值或 Discard | E/morrow/revision-undo.json；E/screens/morrow-revised-breakdown-desktop.jpg | 若增加控制，先解決實際「上一組規格」的返回需求；此項是目前觀察到的控制範圍，不是 advertised Undo 故障 |
| FR-01 | desktop，選中長標題的案件，隊列與 detail 同時出現 | 作品／客戶／狀態兩邊重複，幾個灰色小標較弱；長名增加擁擠 | E/screens/frame-first-desktop.jpg；E/screens/frame-revised-price-desktop.jpg | 在仍可確定選中作品的前提下減少重複資訊，維持材料／價格／原圖的清晰比較 |
| FR-02 | 2x 文字，材料選擇 render 後，長客戶備註 | 字可讀、Save 可用，但長名與筆記拉高內容；此處沒有通行阻擋 | E/screens/frame-text2x-dynamic-save.jpg；E/frame/text2x-dynamic-control-completion.json | 保持當前已驗證的可到達 Save 與材料價格字級，整理密度時不可讓 rerender 後字型退回未放大狀態 |

## 保持的強項

- Morrow：桌面圖稿／規格／估價的三區關係。圖：E/screens/morrow-created-desktop.jpg、morrow-revised-breakdown-desktop.jpg。
- Frame：預覽旁四個有價格的材料選項、完整原圖及報價。圖：E/screens/frame-revised-price-desktop.jpg、frame-original-viewer.jpg、frame-quote-reopened.jpg。
- Bookshop：書封主導、低調操作、可辨識的編輯氣質。圖：E/screens/bookshop-first-desktop.jpg。
- MANRI：攝影與大標的比例、手機作品入口。圖：E/screens/photography-first-desktop.jpg、photography-first-320.jpg。
- Stillwork：長文 Read view／目錄與對話連文件。圖：E/screens/stillwork-long-read-desktop.jpg。

以上都是本 frozen build 的具體觀察。每個改動的完成標準應對應實際工作與畫面結果，Phase 1 評分不隨後續候選修改。
