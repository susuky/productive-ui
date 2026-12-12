# Court Score 交接實測

**志工可以在兩次計分後，把剛結束的第一局交給另一台手機改判。** 在此目錄以 `python3 -m http.server 8080 --bind 127.0.0.1 --directory site` 預覽，開啟 [計分板](http://127.0.0.1:8080/productive-ui/apps/court-score/)、[10–10 試打](http://127.0.0.1:8080/productive-ui/apps/court-score/#deuce) 或 [交班說明](http://127.0.0.1:8080/productive-ui/apps/court-score/#handoff)。[英文 README](site/productive-ui/apps/court-score/README.md) 另附單獨下載後的啟動步驟。

## 為何主打交班

2026-12-12 20:22:28 UTC，search_service system2 的三組英語查詢每組前十項都未見官方入口或來源。裝置及地區未揭露。[原始次序、標題和網址](observations/search.json) 與 [編輯前決策](observations/decision.md) 保留。

- `Court Score` 第 2 項指向 [B.K Software 同名產品](https://play.google.com/store/apps/details?hl=en_CA&id=com.court.score)。本頁用運動、賽制、作者和來源區分身分。
- `table tennis scoreboard online` 首項為賽事結果，第 2 項 [UmitApp](https://umitapp.com/online-table-tennis-scoreboard/) 在手機網頁採五局三勝。實測 Léo 先發，10–10 後 Maya 連取兩分，第二局 Maya 先發，撤回到 11–10。
- `how to keep score in a table tennis match on my phone and track who serves` 首項 [1SCOR](https://1scor.com/sports/table-tennis/score/) 已有三局兩勝及同瀏覽器續賽，頁面主推圖像分享。首次密集點擊後撤回重載為 3–2。改用每球間隔 700 毫秒，第二局畫面標示 Léo 發球，Undo 後重載為 11–10。[第一手操作](observations/scor-paced.json) 及 [UmitApp 對照](observations/umit-play.json) 均保留。依 [ITTF 2026 第 2.11.1、2.13.3、2.13.6 節](https://documents.ittf.sport/sites/default/files/public/2026-02/2026_Statutes_v1_consolidated_clean.pdf#page=43)，本例換局應由 Maya 發球。

本地原版已可匯入完整歷史，最值得讓人親自驗證的是換機後的改判。保留三局兩勝單打及原本計分核心，新增可返回實戰的獨立試打、逐球總數與末球得主、交班步驟和實際匯出檔。初始 HTML、分享資訊、軟體資料與 README 同步標示適用情境及作者。

## 前後實測

| 項目 | 原始輸入 | 修改後 |
|---|---|---|
| 同路徑、上限 20 頁 | 1 個 HTTP 200，初始文字 173 字元，停用 JS 只見品牌與三按鈕 | 5 個 HTTP 200，1,452 字元，停用 JS 可讀規則、交班與輸入輸出 |
| 平分與交接 | 先手動記 20 球才到 10–10 | 直達 20 球，點 Maya 兩次即得 22 球，顯示末球得主 |
| 三局賽 | 55 球可完成並跨機撤銷 | 12–10、0–11、10–12，Léo 以 2–1 勝出，兩鍵鎖定。更名、離線重開與撤銷保留 |
| 320 × 480 | 三局結果底部 462.39 px | 仍為 462.39 px，主控項和終局均留在首屏 |

在 320 × 480 開試打，Léo 於 10–10 發球，點 Maya 後 11–10 改 Maya 發，第二次點 Maya 得 12–10，第二局 0–0 由 Maya 先發。Save 後把實際 JSON 用另一個 390 × 640 獨立瀏覽器環境 Open，Undo 回 11–10，改點 Léo 回到 11–11，末兩球由 AA 變 AB，發球回 Léo。另從公開範例下載 [20 球輸入](site/productive-ui/apps/court-score/deuce.json) 與 [22 球輸出](site/productive-ui/apps/court-score/handoff.json) 重新匯入並撤銷。自建第 8 桌 Jo 先發，1–2 暫離打範例，離線返回、重載和再匯入都維持原場次。測試使用 Chromium 159 無頭觸控模擬及 1440 × 900 鍵盤操作。

首次試打深連結停在說明處，320 × 480 的 scrollY 為 679。把錨點移至頁首後回到 0。[初次失敗](observations/try1-practice.json) · [原版](observations/baseline-replay.json) · [完整回放](observations/release-replay.json) · [交接回放](observations/drill-practice.json) · [單目錄啟動](observations/local.json) · [初始稽核](observations/baseline-audit.md) · [交付稽核](observations/release-audit.md)。

## 發布

[線上入口](https://susuky.github.io/productive-ui/apps/court-score/) 與 [來源](https://github.com/susuky/productive-ui/tree/main/docs/apps/court-score) 實測 404，[Work 清單](https://susuky.github.io/productive-ui/work/) 200，20 項中未列本工具。此版僅修改隔離快照，預覽保留線上 canonical。聯合發布時把應用目錄置於 docs/apps/court-score/，加入 Work 清單及專案 sitemap，檢查兩個公開端點、試打與匯入，再以相同三組查詢觀察。索引、Google 排名、AI 推薦與引用均未實測。

