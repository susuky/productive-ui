# 第四輪公開修訂獨立驗收

**待修一項。** 修正版地圖在慢速冷啟動時，使用者已看見並按到「匯入」，卻沒有檔案選擇器。完成初始化後，六站連選、立即編輯、原生地圖與跨環境交接全部通過。報到工作檔及研究資料核對通過。

受審版本為 [Pages 工作流程 49114084032](https://github.com/susuky/productive-ui/actions/runs/49114084032)。以背景 Chromium 及全新瀏覽器情境從[研究頁](https://susuky.github.io/productive-ui/arena/transfer-fourth-study.html)和 [Arena Results](https://susuky.github.io/productive-ui/arena/?view=results)實際操作。[首次判決](first-verdict.md)先於來源檢閱保存。後續加入的載入事件紀錄讓我確認首次逾時會影響訪客，因此把首次匯入改判為待修。實際 Token 與成本均為 `null`。

## 待修的首次匯入

[修正版地圖](https://susuky.github.io/productive-ui/arena/candidates/transfer4-r12-corrected/index.html)在 1440 × 900 的第一次公開操作，按下匯入後 10 秒內未收到檔案選擇事件。當輪未記錄點擊瞬間的畫面與命中元素，保留 [原始逾時](map-1440.json) 和 [逾時後畫面](map-1440-stop.png)。後續對同一入口加入唯讀事件觀察，未改動頁面內容或回應。

| 新情境 | 首次按下時狀態 | 第一下 | 再按 |
| --- | --- | --- | --- |
| 一般連線兩次 | 初始化完成 | 兩次都開啟 | 無 |
| 240 ms 延遲、165,000 B/s | 首次繪製後 5.9 ms，控制已可點 | 無回應 | 成功 |
| 240 ms 延遲、55,000 B/s | 首次繪製後 467.9 ms，控制已可點 | 無回應 | 成功 |

最後一列在 860 ms 已呈現內容，1327.9 ms 真實 click 命中 `#import` 的中心，按鈕可見、已啟用，頁面仍在載入。Leaflet 在 1625.5 ms 接收完，1667.2 ms 已綁定匯入處理，2319.1 ms 再按相同座標即開啟。使用者需要多按一次，當時尚未讀入檔案。[按下前畫面](import-seen-before.png) · [按下後畫面](import-seen-click.png) · [事件與載入時序](import-seen.json) · [另一組限速結果](import-slow.json)

修正版 `index.html` 的頂部按鈕先出現，`vendor/leaflet.js` 執行後才輪到 `app.js` 中的 `$('import').onclick`。建議修正版先將尚未就緒的按鈕設為停用並顯示停用外觀，完成綁定即啟用。驗收條件為第一次能按的「匯入」就打開檔案選擇器。可在本目錄以 `bash replay.sh import` 重現。

## 入口、儲存與原始資料

| 項目 | 核對結果 |
| --- | --- |
| 新訪客入口 | 研究頁與 Arena 各進 r10 校正、r11 報到、r12 原始巡點。1440 × 900、390 × 844、320 × 480 共 18 條成功，入口、結果及所開試玩均無水平溢出。 |
| 獨立儲存 | 36 份 run 都聲明 per-run，標示 Pages 建構來源，公開 HTML 的儲存前綴逐份對應。r11 編輯後同情境開 r18 顯示匯入入口，修正版地圖編輯後開原始 r12 仍為零站。 |
| 如何接續 | [研究頁說明](disclosure-320.png)明載各自儲存及匯入工作檔。[Arena 操作列](arena-r11-320-links.png)列 Open isolated preview 及 Original source。直接進入詳情的訪客要回研究頁查看匯入方法，可在既有入口文字補上匯入提示。 |
| 原稿與修正版 | [首次成績](https://susuky.github.io/productive-ui/arena/?view=results&run=transfer4-r12)保留 12／12、Needs repair、[原失敗](https://github.com/susuky/productive-ui/blob/main/arena/transfer-fourth/follow-up/r12/README.md)及[修正證據](https://github.com/susuky/productive-ui/blob/main/arena/transfer-fourth/follow-up/r12-correction/README.md)。[原始 r12](https://susuky.github.io/productive-ui/arena/candidates/transfer4-r12/index.html)與修正版各自可開。 |
| 原始研究 | 36 份交付與程式、9 組視覺／易用／整體排序逐份一致。432 項核心的編號、名稱、狀態、實際結果及證據與原件吻合，通過數 432。160 個公開請求均為 HTTP 200。 |
| 畫面 | 36 份各六張，共 216 個獨立網址，initial 及 active 各 108。公開 checkout 中 216 份 WebP 均為無損編碼，解碼尺寸及 RGBA 像素和對應 PNG 完全相同。 |

另從 r12 成績實際點入 Short phone after action，循研究頁的 [Original preview sources](https://github.com/susuky/productive-ui/blob/main/arena/transfer-fourth/preview-sources.json) 找到 V23、320 × 480、active 的原始畫面。兩次網路取回皆為 HTTP 200，像素逐一相同。[WebP](path-r12-active.webp) · [PNG](path-r12-active.png) · [實際路徑](path.json) · [全部對照](image-pairs.json)

## 原生下載與接手

**報到 r11** 在 390 × 844 經頁面匯入公開 [evening.json](evening.json)，選下午李佳怡 C111，備註改為「已改至走道旁, 保留 "翻譯" 席」和下一行「第二排第 3 位，散場取件。」。儲存、關頁、同一瀏覽器重開後下載，新 320 × 480 情境匯入再下載。兩次均逐欄符合預期，14 人維持次序，其他 13 人全欄未動，保留下午篩選及 p011 選取。復原資料指向 p011 原始狀態及兩行原文。[重開下載](event-reopened.json) · [接手下載](event-received.json) · [逐項紀錄](event.json)

**巡點 r12 修正版** 從原始成績中的 Open corrected preview 進入。依公開格式製作分散的六站，選取起點為 2，直接以滑鼠或觸控點各標記中心。下表計算成功匯入後第一輪操作，啟動期間的匯入按鈕另列於上。

| 操作 | 1440 × 900 | 320 × 480 |
| --- | --- | --- |
| 實際依序選中 | 1、2、3、4、5、6 | 1、2、3、4、5、6 |
| 第一至第六站 | 113.9 ms | 106.8 ms |
| 第六站至按編輯 | 28.7 ms | 16.5 ms |
| 鉛筆及備註首次點按 | 正確開啟、聚焦 | 正確開啟、聚焦 |
| 額外捲動／重試 | 0／0 | 0／0 |
| 空地雙擊或雙點 | 底圖寬度加倍 | 底圖寬度加倍 |
| 拖曳／右方向鍵平移 | +91.98／−79.98 px | +52／−80 px |
| 鍵盤縮放 | 再加倍 | 再加倍 |

編輯開啟時確認名稱為金棗及未改的第六站備註，輸入自訂雙行文字。兩個尺寸的交接檔都選取 test-6，六筆資料僅 test-6.note 改變，其他欄位、順序、座標、圖層及視角保持。各自匯入全新情境後再下載，完整物件逐欄相同。

- 桌面 [輸入](valid-six-1440.json) · [操作](map-ready-1440.json) · [下載](map-ready-1440-out.json) · [接收後下載](map-ready-1440-received.json) · [原生地圖](native-1440.json)
- 320 px [輸入](valid-six-320.json) · [操作](map-320.json) · [下載](map-320-out.json) · [接收後下載](map-320-received.json) · [原生地圖](native-320.json)

## 重播命令與檢查範圍

公開說明的 `python3 arena/transfer-fourth/prepare-replay.py <task> --output <new-directory>` 接受 curve-desk、checkin-desk、map-rounds。每題把來源 `reviews/<task>/group-N` 複製到新目錄的 `review/group-N`。進入該組目錄後執行下表命令。已自公開原檔核對九份說明、十個腳本路徑、命令與語法，以及準備工具的實際參數。

| 題目 | 組別 | 組內命令 |
| --- | --- | --- |
| curve-desk | 1、2、3 | `bash replay.sh` |
| map-rounds | 1、2、3 | `bash replay.sh` |
| checkin-desk | 1、3 | `bash replay.sh` |
| checkin-desk | 2 | 先 `node replay.cjs`，再 `python3 assess.py` |

報到第二組的前者在 `replay/` 產生新紀錄，後者重算已保存的原件。這次操作集中於公開修訂，歷史九組依公開程式核對命令及用途。詳見 [原始說明](observed/README.md)、[報到第二組](observed/reviews/checkin-desk/group-2/review.md)、[逐組核對](audit.json)。

本次獨立操作可在本目錄執行 `bash replay.sh import`、`bash replay.sh map`、`bash replay.sh event`、`bash replay.sh entries` 或 `bash replay.sh image`。各次在子目錄產生新紀錄，使用同專案的 Playwright 與指定 Chromium。所有腳本在結束時關閉其瀏覽器，全程直接連正式網站。

首次探測採用的圖層值 plan 遭拒，依 [空白交接檔](empty-export.json) 使用「平面圖」。首輪桌面拖曳記錄把 2001.99994 px 與 2002 px 當成異寬，這份報告依實際位移及小於半像素的寬差判讀。首次截 GitHub 早於畫面顯示，另存[完整導覽](index-link.json)。首次原圖對照假定匿名代號後皆為斜線，保留 [首輪判讀](first-layout-check/audit.json)，納入原件既有連字號路徑後 216 份均吻合。

[全部檢查](checks.json) · [連結與公開回應](links.json) · [重播入口](replay.sh)

