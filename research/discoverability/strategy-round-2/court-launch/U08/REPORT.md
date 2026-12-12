# Court Score ｜讓下一位志工從賽末點接手

**從計分板按一次 Try 10–10，連得兩球就能看完決勝局。** 原本從空白範例一路打到第三局 10–10，最少要輸入 42 球。新入口帶入 59 球的完整範例，走相同計分與匯出流程，退出後回到原賽事。適用三局兩勝單打。

## 發現與取捨

2026-12-12 實測[產品頁](https://susuky.github.io/productive-ui/apps/court-score/)、[原始碼目錄](https://github.com/susuky/productive-ui/tree/main/docs/apps/court-score)、範例與預覽圖均回 404。[Work](https://susuky.github.io/productive-ui/work/) 和 [sitemap](https://susuky.github.io/productive-ui/sitemap.xml) 回 200，兩者的原始回應中 Court Score 出現 0 次。原站 [390 px 實測](checks/before.json) 已可直接加分，停用 JavaScript 則只剩品牌與三個指令，唯一連結返回 Work。[HTTP 紀錄](checks/public-before.txt) · [目錄結構](checks/navigation.txt)

| 公開資料與觀察 | 對本版的影響 |
| --- | --- |
| [Ping Pong Counter](https://simo-hue.github.io/Ping-Pong-Counter/) 直接提供可操作計分板、賽制設定與撤銷，主產品面向 Apple 裝置。 | 保留開頁即可點分。把試打定位在換發、賽末點和跨手機撤銷，讓志工兩球內看出能否接班。 |
| [ScoreTT](https://scorett.app/scoreboard) 以商店下載、俱樂部場次與排行為入口，也提供雙打。 | 網頁和 README 直接交代免帳戶、固定單打賽制及檔案交接。需要雙打輪轉或五局制時可及早改選。 |
| [ITTF 2026 第 2.11–2.13 節](https://documents.ittf.sport/sites/default/files/public/2026-02/2026_Statutes_v1_consolidated_clean.pdf#page=43) 說明局末分差、發球與換邊。 | 用 10–10、11–10、12–10 示範一般賽制。決勝局先到五分由球員換邊，畫面按人名固定。 |
| [Google 連結指引](https://developers.google.com/search/docs/crawling-indexing/links-crawlable) 說明有 href 的連結和具體錨文字。 | 在初始 HTML 提供可讀說明、範例與來源連結。另備與現行 Work 目錄相容的卡片。 |

## 實作與結果

- [計分板](site/productive-ui/apps/court-score/index.html) 在既有牌面下方加入試打、發球判讀、儲存與交接資訊。標題、分享摘要和軟體資料沿用同一正式網址。停用 JavaScript 可讀[操作說明](checks/final/without-js.txt)、看實機尺寸截圖和下載 JSON。
- [英文 README](site/productive-ui/apps/court-score/README.md) 提供本機開啟方式、[決勝局範例](site/productive-ui/apps/court-score/practice.json)、兩機演練及資料欄位。原始 match.json、發球演算法、授權和既有素材保留。
- 本機 Chromium 159 獨立瀏覽器環境由 [Work 卡片](release/work-card.html) 進站，390 × 640 先打到 1–0、進練習、退出後回到 1–0。練習 11–10 存檔，在 [320 × 480 接手](checks/final/second-phone.jpg)，撤銷回 10–10，Léo 連得兩球改判 10–12。離線重開、進練習再退出，勝方保留。
- 新建 Club final、編輯姓名、跨局撤銷、打至第三局後轉移 [43 球原檔](checks/final/live-handoff.json)。[重匯出](checks/final/reopened.json) 的所有欄位與逐球順序相同。勝後重開、撤銷保留改名且可繼續。原範例往返、鍵盤、卡片底邊觸控、100–100 與 125% 字級在 1440、390、320 px 寬度檢查通過。[完整紀錄](checks/final/observations.jsonl) · [最小首屏](checks/final/small.jpg) · [桌面](checks/final/desktop.jpg)
- [第一次測試失敗](checks/attempt-1.log) 發生在連續匯入，測試讀到前次完成訊息而誤判為 0–0。改等指定賽事 ID 後第二輪通過。第三輪新增入口與文件檢查，檢視文字輸出後調整停用腳本的 CSS 順序，最後一輪確認隱藏無效指令。測試環境為 Chromium 觸控模擬，未使用實體手機。

## 重播與上線

在本目錄執行下列命令。第一行會暫時啟動本機測試並自行關閉，第二行供手動瀏覽。

```sh
NODE_PATH=/home/nvidia/ping/productive-ui/node_modules node checks/replay.cjs replay
python3 -m http.server 8000 --bind 127.0.0.1 --directory site
```

[本機計分板](http://127.0.0.1:8000/productive-ui/apps/court-score/) · [本機練習](http://127.0.0.1:8000/productive-ui/apps/court-score/?practice=deuce)

交付範圍為本站快照。[發布材料](release/README.md) 含目錄卡、sitemap 項目、倉庫入口與志工訊息，待聯合發布時合併。上線後先驗證正站與 GitHub 皆為 200，再從 Work 搜尋 ping pong 並以實體手機重播交接。公開索引、流量與排名尚無發布後資料。
