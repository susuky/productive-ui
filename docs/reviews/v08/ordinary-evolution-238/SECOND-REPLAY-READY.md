# 238 第二輪：MANRI 與 Morrow 可重播修正

基準：`f1f5592c365a072e3ba34bb1dac43e32e75aaa1a`。本輪只改兩個產品 CSS，以及原生捲動後的觀察時機與可達性驗證。第一輪、Stillwork 第二輪的原始輸出與來源快照均保留。

## 可執行命令

在 `/home/nvidia/ping/productive-ui` 執行：

```sh
python3 evidence/v08/ordinary-evolution-238/runner/prepare-and-replay.py --run runtime-2-other-products --only after-photography-1440,after-photography-320,after-morrow-1440,after-morrow-320
```

準備器會保存此次 runner、完整 overlay、patch 與五份完整 native fixtures，建立私人 before/after 工作樹。每一個 case 使用獨立瀏覽器 context。現有 runtime 不會覆寫。

## 來源與凍結範圍

本輪相對第一輪的最小產品差異：

- `evidence/v08/ordinary-evolution-238/runtime-2-other-source.patch`：37 行。
- `evidence/v08/ordinary-evolution-238/overlay/docs/studies/plain-brief-photography/studio.css`：51 行；追加 12 行。
- `evidence/v08/ordinary-evolution-238/overlay/docs/studies/morrow-press/styles.css`：132 行；追加 11 行。

觀察器：

- `evidence/v08/ordinary-evolution-238/runtime-2-other-runner.patch`：32 行。
- `evidence/v08/ordinary-evolution-238/runner/replay.mjs`：613 行。
- `evidence/v08/ordinary-evolution-238/runner/prepare-and-replay.py`：71 行；未改。
- `evidence/v08/ordinary-evolution-238/runner/text-enlargement.f1.mjs`：132 行；未改。

完整候選：`evidence/v08/ordinary-evolution-238/source.patch`（331 行、13 個 canonical 檔案），以及同層 `overlay/`。以上來源、runner 與 fixtures 從交付本文件起凍結到原始結果返回。

## 實際發現與修正

### MANRI

第一輪 320 px、root-inclusive 200% 文字的 document 寬 375 px。截圖顯示原生日期欄撐出右邊，進度欄被壓成逐字換行；姓名與 email 被返回／儲存按鈕夾窄，置頂狀態文字覆在筆記上。

欄位改成隨字級換欄的 `auto-fit`。姓名區在文字所需空間較窄時改為完整一列，返回與儲存共用既有操作列，狀態文字回到文流。保留原生日期、完整姓名、email、筆記及原字級。

### Morrow

第一輪普通 320 px 編輯圖已讓原圖持續可見。200% 圖卻顯示黏住的完整身份標題過高，Details 與文字重疊，壓縮編輯面積。

只在窄字級空間重新排既有標題區：原圖與 Details 同列，身份區可用整列。編輯表單取得焦點時，比較區保留原圖與 Details；身份完整內容仍在既有 Details 中，離開編輯焦點恢復整列。普通字級的已通過構圖維持原樣。

### 原生捲動觀察器

第一輪的 wheel 後 geometry 早於真正捲動完成，而截圖已經捲動。此次先保存 focus 後的位置，再使用原生 wheel，等兩個 animation frames 才記錄 geometry。記錄每個原生捲動步驟，最多再捲三次，驗證欄位可見至少 44 px 且 hit-test 未被其他內容遮擋。完整字串、200% 字級、原生 appearance、水平溢出斷言全部保留；MANRI 另輸出身份、欄位、日期、筆記與狀態的 geometry。

## 已完成的 Stillwork 第二輪

`runtime-2-stillwork` 四案通過：before 桌面／手機各 22 checks，after 各 24 checks，axe findings 為空。

已親看桌面空白首屏與完整回覆、320 首屏與回覆、Station 17 編輯畫面。桌面主標實際 44 px；回覆與正文同起點 x=597，灰底與重複 Saved reply 標頭已去除，44 px 下載入口保留；手機 Read→Edit 留在 Station 17。Stillwork 三個候選檔案已驗證並凍結。

## 比較資料

f1 的 MANRI 320 放大失敗保留在 `runtime-1-other-products/before-photography-320/`；同輪完整配對首屏也保留。新一輪延續同完整資料與同 viewport。Frame 已完成四案（before 各 25、after 各 26 checks，axe 為空）；其三個候選檔案沒有後續改動。
