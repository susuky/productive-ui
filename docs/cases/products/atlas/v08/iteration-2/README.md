# Training Atlas v0.8 — iteration 2

## 已交付

冷審 A1–A5 已落到實際產品。主服務與隔離預覽均完成正常 Vite build，現有服務直接提供新資源；未另開服務。原冷審報告、68 分原評分、第一輪 after 圖與原始等待時間紀錄均保留。

- 主服務：http://127.0.0.1:3001/#/overview
- 隔離預覽：http://127.0.0.1:3015/#/overview
- 基準 revision：ae3f0a7a24a96f4c64aae1634811806fd1c63a8a
- 實作：/home/nvidia/ping/training-atlas
- 本輪 19 個來源檔、累計 24 個來源檔；未 commit、未 push，原 dirty 工作保留。
- 本輪 source delta：implementation.patch；從本對話原始 dirty baseline 起算的完整 delta：cumulative-implementation.patch。完整檔案清單在 source-delta.json。

## A1 — 訓練進行中

下一個待記錄組使用高對比的淺色輸入區，組號旁直接顯示「完成」。已記錄組由動作標題旁的計數原地展開，保留原有編輯、順序與媒體功能。訓練日期、刪除、分享、模板與當日健康入口集中在既有更多選單；活動計時、恢復及休息計時仍可達。記錄完成後，焦點移至下一個可操作組。

兩個實際 DOM composition 都保留在證據內。A 為連續組表，B 為大型單組卡、桌面三欄。390×640 上，B 第一組高約151px，第二組在 y509 起且被底部導航遮住；選用的 A 每組約64px，兩個待記錄組與休息入口均在首屏。B 的實際樣式和渲染：composition-b.css、composition-b-training-390x640.png、composition-b-training-1440x960.png。最終 A 是 after-training-*。

| 同帳號、同路由、同視窗 | 第一輪首個可編輯組 y | 第一輪首個待記錄組 y | 最終首個待記錄組 y |
| --- | ---: | ---: | ---: |
| 1440×960 | 455.8 | 568.3 | 284.6 |
| 390×844 | 485.9 | 599.9 | 304.7 |
| 390×640 | 485.9 | 599.9 | 304.7 |
| 320×568 | 554.9 | 668.9 | 304.7 |

原冷審使用不同的 journeys 帳號，其約 y493 觀察保留於原報告。本表使用原始 screenshot 帳號的配對測量。沒有用自動操作等待時間推論真人速度。

## A2 — 睡眠

主要順序改成日期、實睡與整晚區間、四條分期軌道，心率及缺測訊息置於分期之後。期間入口收進既有頁首，裝置及 CSV 在健康功能選單，沒有新增次要功能專用列。

| 同帳號、同路由、同視窗 | 第一輪圖表 y | 最終圖表 y |
| --- | ---: | ---: |
| 1440×960 | 412.0 | 275.3 |
| 390×640 | 513.7 | 310.0 |
| 320×568 | 555.6 | 301.2 |

320×568 的四條分期與起訖時間均在底部導航上方。Home、End、方向鍵、REM 篩選、時間軸／總量切換、自訂 12/2–12/4、12/2 詳細紀錄、CSV／裝置入口與表單取消已實際操作。12 個分期的 stage/start/end 與最初 baseline 完全相同；主值與資料演算法未改。

## A3 — 裝置重新登入與同步連續性

原失敗完整重現：缺少 IndexedDB 的 cookie-only 狀態可讀取 snapshot，第一次上傳才得到 DEVICE_MISMATCH。原客戶端把它歸為不可重試的一般失敗。現改成需重新登入，狀態按鈕開啟既有同帳號重認證。

重認證後又觀察到 CURSOR_OWNER：既有游標仍綁在前一裝置。此錯誤已加入原有 snapshot 更新分支，兩個伺服器裝置／帳號驗證均保持原樣。沒有另外建立存儲或備援流程。

sync-continuity-results.json 保存實際鏈：

1. cookie-only 首次寫入回403 DEVICE_MISMATCH。
2. 72.5 kg × 5、RPE8 已存本機；重新載入仍保留。
3. 同帳號重新登入成功；舊 cursor 回403 CURSOR_OWNER。
4. 原有 snapshot 重新讀取後，同一待上傳組 push200。
5. 立即重新載入成功。
6. 第三個正常登入裝置讀到同一組的72.5／5／8，總覽3/12。

sync-before-cursor-repair.json 留存第二段實際失敗。17 個 sync regression 全過，包含原來的跨帳號／裝置拒絕與 pending 保留測試。

## A4 — 完成訊號與立即重載

完成按鈕在本機交易未完成時顯示「儲存中…」、停用編輯控制；編輯器在既有 await write 完成後才關閉。編輯時預載原有寫入驗證模組。

首次實測按完成後40ms仍是儲存中，160ms出現編輯器關閉的完成訊號。該訊號後零額外等待 reload，恢復卡寬度維持⅓；新登入裝置也讀到⅓。

- preference-first-use-results.json：首次完成、立即重載、伺服器新裝置確證。
- continuity-interrupted-save.json：按下後37ms、交易仍在進行時就 reload 的原始中斷結果。這筆保留為中斷中的寫入，沒有混稱為完成後遺失。
- 沒有固定延遲或第二套存儲。

## A5 — 步數日期連續性

選12/2時，主值、游標文字與日期入口共同變成8,872步／12/2。標頭活動入口與圖表 Enter 直接開啟 /body/activity?date=2026-12-02，返回健康保留12/2。精確數值表的日期也可直接開啟該日健康。每日資料仍使用直條；今天的活動拆分只在今天作用範圍內顯示。

實景：journeys/steps-selected-dec2-390.png。操作結果：journey-results.json。

## 最終證據與部署

23 張配對 after 圖使用原始 screenshot 帳號 Atlas V08 design 1796385448740、固定時間2026-12-04T12:00:00Z、Asia/Taipei。與原始 before 同帳號同資料；新 reviewer 帳號及被修改的 journeys 帳號分開。

原15張 viewer 圖可把目前連結的 v08/after-* 改為 v08/iteration-2/after-*；相同檔名：
- desktop：after-overview-1440.png、after-steps-1440.png、after-sleep-1440.png、after-training-1440.png、after-nutrition-1440.png、after-journal-1440.png、after-plans-1440.png
- 390×844、360×640：overview、steps、sleep、training 的 after-<page>-390.png／after-<page>-360.png
- 冷審補充視窗：after-<page>-390x640.png、after-<page>-320x568.png

comparison.json 包含每張圖路由、位置、溢出與資料一致性。8 個 overview／health／sleep／training 的1440×960和390×640 audit，12px文字、24px最小目標門檻下沒有 findings。這是檢查結果，沒有轉換成產品品質分數。

最後 paint 修復前曾抓到新組號文字1.38:1，原始 audit 留在 audit-before-final-paint.json。最終實際像素：組號8.95:1、完成標籤最接近完整筆畫8.46:1、輸入值12.77:1；見 paint-verification.json。

live-service-and-console.json 記錄主／預覽實際 HTTP200 與當前資源路徑。正常已登入的四條核心路由沒有 console、runtime、HTTP errors。原 UI journey raw log 的兩筆401來自未登入時的 /v1/auth/session，原斷言與端點分類一起保留。typecheck、兩個正常 build 與17個 sync regression 紀錄均附於本目錄。

## 新冷審起始

使用全新 synthetic reviewer，初始2/12組。私有登入設定：
/home/nvidia/ping/training-atlas/.artifacts/v08/iteration-2/atlas-login.json

有效 cookie＋IndexedDB裝置配對：
/home/nvidia/ping/training-atlas/.artifacts/v08/iteration-2/atlas-session.json

兩檔0600。可以讀私有設定，在全新 browser context 經真實登入表單輸入帳號／密碼；或將完整 atlas-session.json 交給 Playwright storage_state。正常 UI 登入、完整 state 回放、reload 已驗證。review-session-check.json 只記結果，不含憑證。

所有 reviewer 路由、activeId、日期及固定時鐘位於私有設定。起點 http://127.0.0.1:3015/#/overview；健康 /body/today?date=2026-12-04；睡眠 /body/sleep?date=2026-12-04；訓練使用 reviewer 自己的 activeId。

原先的 .artifacts/v08/cold/atlas-session.json 留作第一輪歷史，不作本輪起點。
