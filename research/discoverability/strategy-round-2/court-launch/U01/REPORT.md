# Court Score 交付紀錄

**主打「決勝局換手機，下一位志工還能撤回上一球」。** 原版已有可靠的計分與檔案交接。新版把這條路徑放進公開 HTML，按一次 **Try 10–10** 就能從第三局平手開始，試打時保留正式比賽。這項變更將重現 10–10 所需的手動計分從 53 球降到 0 球。

## 判斷依據

2026-12-12 UTC。搜尋服務三次獨立英文查詢的前十筆標題與網址保存在 [search.json](evidence/search.json)。品牌詞 `Court Score table tennis scorekeeper` 前三筆是另外兩款商店產品的頁面，故標題明示 Productive UI、桌球單打與免費網頁計分，頁內列作者、MIT 和計分原始碼。類別詞 `table tennis scoreboard online phone deuce serve` 第三、四、六筆是下列三個工具。任務詞 `table tennis scoreboard offline save match continue on another phone` 首筆 [UmitApp](https://umitapp.com/online-table-tennis-scoreboard/) 官方頁說明瀏覽器版五戰三勝、同機續打。第五筆 [MatchHub](https://apps.apple.com/la/app/matchhub-table-tennis-scorer/id6806114957) 開發者列出歷史 JSON 與賽後 QR 轉存。這兩項取自產品說明。

| 同一組 390 × 640 觸控操作 | 直接觀察與選擇 |
|---|---|
| [1SCOR](https://1scor.com/sports/table-tennis/score/) | 選三戰兩勝後，首輪快速點擊 22 次畫面僅記 6–0。[原紀錄](evidence/scor-deuce.json)保留。每球間隔 480 ms [重跑](evidence/scor-paced.json)到 10–10、11–10、第二局 0–0，撤回至前局 11–10。頁面說明同瀏覽器續打、分享賽果圖片。 |
| [SCOREBOARD POP!](https://tools.shinblog-life.com/scoreboard/en/table-tennis/) | [重播](evidence/pop-play.json)顯示 10–10 A 發球、11–10 換 B，12–10 結束後開始第二局，Undo 可跨局，能儲存 PNG。 |
| [Image Online](https://imageonline.io/table-tennis-scoreboard/) | [重播](evidence/imageonline-deuce.json)同樣到第二局並撤回。入口即交代 11 或 21 分與 3、5、7 局賽制。 |

三款皆能處理延長與跨局撤回，因此優先呈現決勝局交接。保留原有三戰兩勝規則與直接點分動線，增加真實可匯入的 53 球起點與 54 球交接檔。公開說明清楚區分同瀏覽器續打和手動傳檔，讓使用者判斷適用賽制。

## 實測

| 觀測 | 修改前 | 本機交付 |
|---|---|---|
| [入口原始 HTML](evidence/before.json) | HTTP 200，173 字元，H1 空白。停用 JS 僅剩品牌與三個操作名稱 | [同設定](evidence/final.json) 200，1,593 字元，H1 有產品與運動。停用 JS 可閱讀規則、交接、作者與下載樣本 |
| [完整比賽](evidence/baseline-replay.json) | 原始範例可打完、跨局撤回與轉移 | [重跑](evidence/final-replay.json)三局 12–10、0–11、12–10。勝者鎖分，離線重載再 Undo 保留更名。新賽事用鍵盤得分重載 2–0 |
| [試打](evidence/finaltest-trial.json) | 從空白範例點 53 球 | 一按即第三局 10–10。獨立 Chromium 觸控環境 390 × 640 匯出，320 × 480 匯入並完整重匯 54 球。撤回精確回到 53 球，Léo 發球。原頁回到 0–1 |
| [可見範圍](evidence/finaltest-guide-320.jpg) | 原有主計分板 | 三種標準視窗的試打入口都在首屏，卡片尺寸及位置維持。320 × 480 決勝局結束後需下捲查看返回按鈕。含 1440 × 900 在內三尺寸與 100%、125%、150% 字級均無整頁水平溢出 |

[路徑與資產](evidence/route.json) 17 項 HTTP 200，離線下載 11–10 檔再開啟、撤回成功。[擴充抓取](evidence/release.json)六個頁內目的地含入口，全部 200。canonical、Open Graph 與 JSON-LD 一致指向正式域名，故預覽稽核提示跨來源。測試採 Playwright 與無頭 Chromium 159.0.8154.6，分開的瀏覽器環境模擬兩支手機。首次 [試打測試](evidence/trial1.log)定位到同名說明與按鈕，改用按鈕角色後通過。[本機說明](evidence/local-check.log)首次啟動 8000 埠遭占用，[改用 45688](evidence/local-retry.log) 實測成功。

## 發布與曝光

[正式入口與來源](evidence/urls.json)均回 404。專案 sitemap 和 Work 目錄回 200，均未列 Court Score。共同發布時同步加入該入口與兩份 JSON，從 Work 及 sitemap 連入，再用相同三詞複測。Google 行動頁面（英文、gl=us）[品牌](evidence/brand.json)、[類別](evidence/category.json)、[任務](evidence/handoff.json)均遇到流量驗證。搜尋服務各前十筆均未列目標；Google 排名及 AI 主動推薦、引用皆無有效觀測。本次僅修改指定靜態副本。

