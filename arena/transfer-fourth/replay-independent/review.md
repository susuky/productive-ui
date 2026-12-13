# 第四輪第 3 組重播與下載驗證

兩組共 96 項功能全部重現通過。逐項對照封存的 `functions.json`，編號、題目、結果、實測文字與證據路徑一致，差異只有兩份檔案頂層的 `checkedAt`。新下載的 **437 份原件**和 **652 份介面狀態**都已依原始輸入獨立核對，缺件與資料差異均為 0。人工偏好沿用封存紀錄，這次只驗證重播與資料。

| 領域 | 匿名產品 | 逐項比對 | 下載 | 介面狀態 | UTC 執行時間 |
|---|---|---:|---:|---:|---|
| 校正曲線 | V18、V36、V07、V05 | 48 / 48 | 149 | 488 | 2026-12-13 12:17:48–12:26:07 |
| 活動報到 | V28、V19、V20、V21 | 48 / 48 | 288 | 164 | 2026-12-13 12:17:48–12:24:19 |

兩次執行使用彼此獨立的資料夾，直接執行各自封存的 `replay.sh` 預設完整流程。瀏覽器使用 1440×900 桌面及 390×844、320×568、390×640、320×480 四種手機尺寸。操作紀錄中，曲線首次鍵入 64 次、活動首字輸入 288 次，均與預期相符。曲線 56 筆接收首畫及活動 32 筆手機接收首畫均先於找回目標的操作。暫時伺服器與瀏覽器均已結束。

## 可重現的操作差異

- **曲線 V18 選取會跟著 Tab 改變。** 重選 s3 後，第 2 次 Tab 將選取移到 s4，第 5 次移到 s5，第 13 次抵達儲存鍵，工作檔寫入 s5。接收時也選在 s5。s3 量測值保持 0.76，s5 保持排除。過程見 [按鍵紀錄](curve-desk/review/group-3/replay-Jj3UCo/reverse-import/V18/1440x900/events.json) 和 [儲存前畫面](curve-desk/review/group-3/replay-Jj3UCo/reverse-import/V18/1440x900/before-download.png)。
- **曲線的復原範圍不同。** 在全新桌面開啟完整工作後，V18 的復原鍵指向「開啟工作檔」，操作後回到六點擬合，斜率 0.025。V36、V07、V05 的列內復原回到 s3 = 0.70 且 s5 排除，斜率 0.02。四款在手機依指定欄位修改後都得到 20、30、5 mg/L。見 [V18 復原前](curve-desk/review/group-3/replay-Jj3UCo/transfer/V18/1440x900/received-first.aria) 與 [復原後](curve-desk/review/group-3/replay-Jj3UCo/transfer/V18/1440x900/reversed.aria)。
- **單獨匯入標準品時，未知樣本的保留策略不同。** 從預設狀態匯入修正過的標準品 CSV，V36 留下 0 筆未知樣本，另三款各保留 3 筆。四款重匯出的六筆標準品均正確。另從空白狀態先匯標準品或先匯未知樣本，兩種順序都能得到 6＋3 筆，接續完整檔時無重複 ID。
- **活動 V20 需在最短畫面滑動一次。** 320×480 接收當下，C111 列中心在 y = 563，兩次接收各滑一次才點開。V28、V19、V21 的列中心分別在 y = 457、422、368。見 [接收首畫](checkin-desk/review/group-3/replay-20261213T121748Z/core/phone/V20/320x480/received-first.png) 及 [手勢紀錄](checkin-desk/review/group-3/replay-20261213T121748Z/core/phone/V20/320x480/actions.jsonl)。

## 校正曲線

`validate.py` 以原始 CSV 的十進位值建立精確分數，自行計算含截距的最小平方法、各納入點的量測減擬合殘差，並由直線反算三筆濃度。每筆顯示值依實際位數檢查捨入。每份 CSV 逐欄檢查順序、ID、同名列、引號、換行、響應、濃度及納入旗標。工作檔逐筆核對原始列，重算擬合，另比對檔內有保存的擬合、殘差或反算欄位。

| 狀態 | 斜率 | 截距 | u01、u02、u03 濃度，mg/L |
|---|---:|---:|---|
| 六點納入 | 0.025 | 1/30 | 56/3、80/3、20/3 |
| 只排除 s5 | 0.02 | 0.1 | 20、30、5 |
| s2 改成 0.54 | 0.02 | 0.108 | 19.6、29.6、4.6 |
| 復原 s2 後改 s3 為 0.76 | 0.0206 | 0.1 | 2000/103、3000/103、500/103 |

68 份標準品 CSV、64 份結果 CSV、17 份完整工作檔均符合當時操作。192 筆反算濃度的最大絕對誤差為 **3.3981 × 10⁻¹³ mg/L**，非整數最少 12 位小數。s3 修改後，s0 至 s4 殘差依序為 0、−0.006、−0.012、+0.042、−0.024 AU。手機復原 s3，再納入及排除 s5 後，結果誤差均為 0。

## 活動報到

從 `original/samples/evening.json` 逐步套用指定操作，獨立推導每次下載的預期狀態。232 份完整 JSON 全部逐欄核對格式、活動、14 位來賓順序與所有欄位、篩選、選取和單步復原。56 份名單 CSV 逐一比對七欄與列順序。

| 名單範圍 | 份數 | 實際 ID |
|---|---:|---|
| 下午未報到 | 4 | p009、p010、p011、p013、p014 |
| 下午已報到 | 8 | p008、p011、p012 |
| 原版開啟下午全名單 | 4 | p008 至 p014，依原序 |
| 手機回傳後搜尋 C114 | 40 | p014 |

- 匯入後復原只改回 p012。下午未報到狀態下，Jordan 與 hARboR 都命中 p009。改查全部場次後 Jordan 命中 p002 和 p009，李佳怡命中 p003 和 p011。
- 儲存 p011 的兩行備註後，p009 報到再復原，搜尋仍是 C109。固定交接流程清空搜尋、重選 p011、重新載入，保留下午／全部、p011 與 `undo=null`。另一條手機重開路徑清空搜尋後直接關頁，四款保留最後操作的 p009。
- 手機把 p011 備註改成「已到場，3 人」及「已備字幕」，再搜尋、報到並復原 p014。原生檔保留 p011 的兩行新備註、p014 未報到與空白備註、C114、選取 p014 和 `undo=null`。回到新桌面與原版後，再次儲存 p014 均正確產生單步復原。

## 重播與核對入口

本目錄保留 `curve-desk/` 和 `checkin-desk/`。每個資料夾包含第 3 組四款匿名產品、`original/`、原始任務、必要規格和 `review/group-3/` 頂層腳本。活動重播另需該層兩份封存判決 JSON。移轉時可略過各組 `replay-*/`、各領域 `independent.json` 與 `replay.*` 執行紀錄。重播使用 `comparison.json` 的第 3 組，無須其餘組別產品。

本次環境為 GNU Bash 5.2.21、Node.js 24.15.0、Playwright 1.65.2、Chromium Headless Shell 159.0.8154.6（build 1255）、Python 3.12.12。Node 須能從腳本所在目錄解析 `playwright`，本次從專案根的 `node_modules` 載入，該版套件要求 Node 20 以上。需有相符的 Chromium Headless Shell、系統字型與本地回環連接埠。兩組使用 headless 模式及 `--disable-gpu`。活動的拼圖另需 ImageMagick `montage`（本次 6.9.12-98）與 Pillow（12.3.0）。曲線預設重播與獨立解析只用 Python 標準函式庫。兩組均使用 Bash 及一般 Unix 檔案指令。

從本目錄執行以下命令。前兩行分別建立新的重播子目錄。曲線腳本原本寫出 `measurements/`，另跑原有 `assemble.py` 生成同格式的逐項紀錄。活動腳本會自行生成 `functions.json`。

```bash
export PYTHONDONTWRITEBYTECODE=1
bash curve-desk/review/group-3/replay.sh
bash checkin-desk/review/group-3/replay.sh
python3 -B validate.py
(cd "$(ls -dt curve-desk/review/group-3/replay-*/ | head -1)" && python3 -B ../assemble.py)
python3 -B compare.py ../reviews
```

`validate.py` 預設讀取各組最近更新的重播子目錄，也接受兩個指定的子目錄名稱，順序為曲線、報到。最後一行需要封存的兩份 `<領域>/group-3/functions.json`，可把參數指向移轉後的 reviews 根目錄。獨立解析可直接從重播輸出執行。

- [逐項比對](checks.json) 包含 96 項原結果、新結果、實測說明、對應獨立核對紀錄與差異欄位。
- [曲線獨立解析](curve-desk/independent.json) 與 [活動獨立解析](checkin-desk/independent.json) 收錄每份原件與介面狀態的相對路徑及觀察值。
- 原始產物分別在 [曲線重播](curve-desk/review/group-3/replay-Jj3UCo/) 及 [活動重播](checkin-desk/review/group-3/replay-20261213T121748Z/)。各領域的 `replay.stdout`、`replay.stderr`、`replay.exit`、`replay.time` 保留完整執行紀錄。兩次重播均未修改封存腳本。
- 自寫的單檔匯入核對首次把正規表示式的詞界轉為退格字元，12 份非空畫面因此讀成空列。已修正 `validate.py` 的詞界寫法，使用同批原始畫面重測全部 20 份，差異 0。[首次解析](partial-initial.json) 與 [重測解析](partial-retest.json) 並存。


公開複本調整了最後一行封存比較目錄為 `../reviews`，原執行報告保留於 [review-original.md](review-original.md)。操作腳本、原生下載與原始功能判斷維持原樣。
