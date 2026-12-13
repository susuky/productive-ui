# 巡點修正版 V23 獨立驗收

**通過。** 修改後可連續選取六站、立即更正最後一站並交給下一班。原始問題能從未修正的第 6 次下載直接看見。當時最後點的是茶水台，交接檔選到西側入口。此次把未修改的六筆資料和實際修改過一筆的交接分開核對。

| 實際操作 | 首站至末站 | 各尺寸檢查 | 原生下載 |
| --- | ---: | ---: | ---: |
| 1440 × 900 滑鼠 | 289 ms | 22 / 22 | 8 |
| 390 × 844 觸控 | 339 ms | 22 / 22 | 8 |
| 320 × 568 觸控 | 325 ms | 22 / 22 | 8 |

先讀原始任務、格式和 round.json，保留第一輪點擊及接收畫面。首次自建服務將巢狀 index 當根路由，靜態相對路徑失效，證據在 natural/。使用完整路徑 /after/map-rounds/V23/index.html 後載入正常，首屏在 intake/。第一次普通操作在 selection/，以「全館」顯示六個圖標，按 1、2、3、4、5、6 的可見中心。再以更短間隔重做，同時讀取實際命中項和畫面座標，保存第一份獨立結果於 independent.json 和 first-verdict.md，之後才讀作者重現與修補內容。

## 操作與交接

- 兩個「入口」、兩個 A-12 的名稱相同，以編號、備註和精確座標分辨。每次最後都顯示 6 號「講台」X 450.5、Y 530.75，編輯欄也顯示原註「字幕投影」。連點前後地圖的位置和尺寸相同。
- 把 6 號註記改為包含逗號、引號、換行與表情符號的兩行內容。原生完整下載中 selectedId 是 stage，六筆紀錄僅 stage.note 有異動。CSV 經 Python 標準解析器逐欄核對順序、數字、完成狀態與換行。重開當頁與全新瀏覽器匯入後再下載，兩者與修改檔逐欄相同。以編輯器復原，六筆內容回到原值。
- 空白地圖雙擊與雙點都能放大。另測加減、滑鼠或真實觸控事件拖曳、顯示位置、全館、鍵盤方向鍵及加減鍵、Enter 選標記、平面圖和分區圖及署名。原版地圖起點只有地圖操作，交接規格由原版 samples/round.json 定義。三個尺寸在改動前重匯的 JSON 均等於原檔全物件，包含 view、selectedId 和坐標。
- 新增 320 × 480 與 390 × 640 的驗證，採原失敗順序 6、3、4、2、1、5，每尺寸分別以 120、0、200 ms 額外間隔實際觸控。6 / 6 最後正確顯示 5 號，六份下載只改 water.note，沒有更動鄰站。總計 30 份獨立原生下載，包含 27 份 JSON 及 3 份 CSV。

## 修正範圍及原始失敗

首次成品 arena/transfer-fourth/firsts/r12/site 與 before/map-rounds/V23 的 14 份檔案逐檔相同。原始 TASK、DATA、程式及樣本在 before、after 都相同。修正僅在 app.js 原第 170 行後讓標記自身處理 dblclick，按原選取邏輯選該站，空白處維持 Leaflet 地圖的處理方式，見 change.diff。

重讀 before-observations 與 after-observations 的事件及 16 份實際下載。兩邊各 8 次中有 2 次為暫時關閉全圖雙擊縮放的對照，普通操作分母各 6。修正前第 6 次在相鄰標記之後發生 250.6 ms 的縮放動畫，2 號與 5 號目標均未命中，最後交接檔為 west-entry。修正前普通操作有 4 次啟動縮放，1 次有漏選且最終錯站。修正後普通操作 0 次啟動縮放，0 次漏選，0 次錯站。所有下載均符合記錄的最終狀態，六筆資料保持原樣。重算結果與 comparison.json 一致。

此結論適用 after/map-rounds/V23。封存首次成品、九組判斷與固定分母維持原狀。Token 與成本均為 null。

## 重播與證據

在專案根目錄執行以下命令。瀏覽器和臨時 HTTP 服務均在程式結束時關閉。

```bash
R=.artifacts/joint-iteration/map-selection-repair/review
node "$R/intake.cjs"
node "$R/selection.cjs"
node "$R/operate.cjs"
node "$R/repeat.cjs"
python3 -B "$R/compare.py"
```

[獨立紀錄](independent.json) · [原始下載路徑](links.json) · [短螢幕連點](repeats.json) · [16 次獨立回查](original-trials.json) · [修正差異](change.diff) · [機讀結論](checks.json)

工作畫面依尺寸見 working/，首輪匯出與再交接在 downloads/，原失敗順序補測在 repeat/。
