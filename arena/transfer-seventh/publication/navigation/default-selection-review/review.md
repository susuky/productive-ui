# Arena 導覽獨立驗收

**需修正。** 三種尺寸都能從 Run 找到所選結果並回到原條件。桌面回到 Run 後，兩個連結的文字和鍵盤焦點落在置頂分頁後方。

## 可重現的失敗

1. 1440 × 900 進入 `/arena/?view=results&run=seventh-h32`。焦點在 Run 選擇器。
2. 按 Shift+Tab 然後 Enter。Recording regions 與 Productive UI 已出現，焦點移到 Task。
3. 按一次 Shift+Tab，焦點落在 Full protocol，位置為 (1220,13)，寬 76、高 20。再按一次到 Task brief，位置為 (1148,13)，寬 59、高 20。兩個連結的文字都被置頂分頁覆蓋，前者只露出一小段焦點框。Task brief 中心位置實際落在 Blind review 上。

鍵盤使用者在連續兩步無從辨認 Enter 的目的地。回到 Run 後，Task 與 Skill 仍可直接修改。修正時讓置頂分頁與標題右側的兩個連結各有可見空間。回測時沿上述路徑逐鍵觀察，兩個連結應可辨識、焦點框可見，點擊中心應打開連結本身。

證據為 `cover-0.png`、`cover-1.png`、`cover-2.png` 與同名 JSON，另見 `learn-seventh-h32.json` 及 `default-0-run.json`。

## 使用結果

| 操作 | 1440 × 900 自然鍵盤 | 390 × 640、320 × 480 觸控 |
| --- | --- | --- |
| 全新首頁進 Run | Tab 10 次，Enter | 點一次，零滑動 |
| 從預設 Task 進 Results | Shift+Tab 5 次，Enter | 點一次，零滑動 |
| 已選結果返回 Run | Shift+Tab 1 次，Enter | 點一次，零滑動 |
| 未發表條件進 Prepare | Tab 1 次，Enter | 點一次，零滑動 |
| 回到 Task 後 Copy | Tab 2 次，Enter | 點一次，零滑動 |
| 從 Copy 返回 Results | Shift+Tab 7 次，Enter | 點一次，零滑動 |

- 首次進 Run 直接保留 Queue repair 與 No skill，三個尺寸都得到 queue-no-skill-1。重整及新啟動的 Chromium 仍顯示相同紀錄。320 寬的下拉欄末尾有截字，緊接的首屏卡片完整顯示 No skill、Queue repair 與識別碼。
- 深連結 seventh-h32、seventh-h03、fifth-f03 分別對應 Recording regions、miniPaint comparison、SVG Palettes，Skill 都是 Productive UI。返回 Run 再進 Results 都保留指定紀錄。切換 task 或 skill 後，選取的結果跟著新條件更新。
- seventh-image-compare 與 interface-design 顯示未發表狀態。Prepare 回程直接看到 miniPaint comparison、Interface Design，複製的命令與兩個條件相符。純 `?view=results` 保留歷史總覽，頁面從頂端開始。
- 歷史 queue-productive-ui-v05-1 與 queue-v08-productive-ui-2 正確映射到 Productive UI。queue-v08-no-skill-1 和 queue-baseline 在 Run 均對應 No skill，回到 Results 可辨識原始 fixture 與個別紀錄。
- 27 組尺寸與入口組合的原始紀錄在 `route-*.json`。24 組有條件的往返均檢查了重整、新瀏覽器、選項及實際剪貼簿內容。含改條件後共複製 36 次，命令逐條相符。由頁面連結讀取的報告、產品、畫面等 111 次本機 HTTP 請求皆回 200，明細列在 `results.json`。保留新版本判定和歷史結果的原始顯示。

## 方法與重現

以 docs 為根目錄，在 127.0.0.1 的臨時埠開啟 Chromium 159.0.8154.6、en-US、deviceScaleFactor 1。實測 inner 與 visual viewport 均等於表列尺寸。桌面原生鍵盤，手機 isMobile 與 hasTouch 開啟，透過頁面座標 tap，不預先捲動。原生下拉選單在點開後用方向鍵確認。依序執行 `default.cjs`、`initial-review.cjs`、`inspect.cjs`、`routes.cjs` 可重現主要操作。預設流程已先記錄在 `first-judgement.json`。獨立初判為 `preliminary.json`，結構化紀錄為 `results.json`。Host 用量維持 null。

**FINAL　需修正桌面 Run 頁的兩個隱藏焦點。**
