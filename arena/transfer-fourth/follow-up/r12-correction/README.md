# 地圖連續點選：修正與獨立重驗

**修正版通過三種尺寸共 66 項獨立操作檢查，以及兩種短手機尺寸共 6 次原失敗順序重播。** 這是第四輪 r12 首次成品之後的修正；原始首次交付、九組匿名判決及固定功能分母仍保留。

## 原因與改動

連續點選不同標記時，Leaflet 可能把原生雙擊交給地圖縮放。縮放動畫會移動下一個點按目標，最後選取的站點可能錯誤。修正讓標記自己接收雙擊並選取該站；空白地圖仍保留原生雙擊縮放。

程式只增加一個標記事件處理，見 [獨立來源比較](review/change.diff)。[首次原稿](../../firsts/r12/site/) 與 [修正版](site/) 各自保留。原始的完整地圖操作、六筆站點、精確座標及檔案格式沿用原版。

## 實際證據

| 檢查 | 結果 |
| --- | --- |
| 作者相同順序、相同時間條件的普通操作 | 修正前 1/6 漏選且最後選錯；修正後 0/6 |
| 普通操作造成意外縮放 | 修正前 4 次；修正後 0 次 |
| 作者前後原生交接檔 | 16 份，每份六筆原始站點不變 |
| 獨立 1440×900、390×844、320×568 | 每尺寸 22/22，共 66/66 |
| 獨立 320×480、390×640 原失敗順序 | 6/6，三種間隔，最後站點正確 |
| 獨立實際下載 | 27 份 JSON、3 份 CSV |
| 修訂與交接 | 僅目標站點 note 改變；取消、復原、重開及另一個瀏覽器接續均相符 |
| 地圖原生行為 | 空白雙擊／雙點縮放、拖曳、鍵盤、圖層與標記選取通過 |

作者的每邊八次包含兩次暫時關閉地圖雙擊縮放的對照；普通操作分母各為六次。詳見 [前後比較](comparison.json)、[原始 16 次重算](review/original-trials.json) 與 [獨立報告](review/review.md)。首次測試服務的路徑錯誤留在 review/natural；以完整產品入口修正測試路徑後重做。實際 Token 與成本為 null。

## 從公開檔案重播

在已安裝專案依賴的 repository 根目錄執行：

```bash
python3 arena/transfer-fourth/follow-up/r12-correction/prepare-replay.py --output .artifacts/map-selection-public-replay
node .artifacts/map-selection-public-replay/review/intake.cjs
node .artifacts/map-selection-public-replay/review/selection.cjs
node .artifacts/map-selection-public-replay/review/operate.cjs
node .artifacts/map-selection-public-replay/review/repeat.cjs
python3 -B .artifacts/map-selection-public-replay/review/compare.py
```

prepare-replay.py 從既有封存原稿及輸入準備 before，從本目錄修正版準備 after，原始審查腳本保持不變。Playwright 與 Chromium 路徑沿用本次環境；其他主機可在自己的重播副本設定已安裝的 Chromium。程式會在結束時關閉臨時瀏覽器與服務。

[首次獨立判斷](review/first-verdict.md) · [機讀結果](review/checks.json) · [實際下載](review/downloads/) · [短屏原生下載](review/repeat/)
