# Patchsheet 獨立使用審查

## 操作前的畫面判斷

在 Chromium 159.0.8154.6 由匯入按鈕開啟 [estuary.csv](estuary.csv)，首場為 Coastal Echo／灣區 West／18:10。以下是讀取程式實作前對原始畫面的判斷。

| 視口 | 看到的內容與影響 |
| --- | --- |
| [1440 × 900](desktop.png) | 八路都在首屏，兩欄由上到下接續。左邊深色麥克風群組的 ×4 跟 ×1 好辨認，能快速找到替換對象。兩欄獨立排高，右邊長型號讓上下行無法橫向對齊，查號時要沿同欄往下讀。 |
| [390 × 640](phone-390.png) | 五路完整可讀，包含要保留的來賓。舞台和時間還在切換鈕內。長型號佔據大半群組列，沒有明顯線索提示右側另有兩種型號。第 4 路 Stand 的 extension 末字母另佔一行。 |
| [320 × 480](phone-320.png) | 三路完整可見。深色橫列高約 122 px，第三個型號被右緣截斷，來賓在首屏外。匯出、復原、勾選及鉛筆都能直接辨識，聲道和來源的字距過近，需留意後面幾路是否可捲到、讀完、再編輯。 |

## 初輪結論

桌機改單、換機接手及離線復原的結果正確。320 × 480 放大至 200% 時，正在操作的欄位可能移出視窗，短螢幕操作仍須修正。測試從本機臨時 HTTP 伺服器開啟 `/apps/patchsheet/`，以 Playwright 控制 Chromium，手機採觸控模擬。

### 交接及復原

1. 在 ×4 群組按 Space，再對 0005 Guest 按 Space。輸入 `Yū 19, "B" — Custom`，明細列出 0001、0002、0004。切到同藝人同時間的 South 沒有帶入選取，切回 West 再重載仍保留這三路與型號。匯入第 2 筆引號未閉合的 CSV 會指出錯誤，原本的選取和輸入都在。
2. Apply 3 後在欄位外按 Ctrl+Z，重載再按 Ctrl+Shift+Z 恢復三路。編輯 0002 Source，輸入 `oops` 再按 Ctrl+Z 僅移除新文字。另存來源與麥架，焦點回到該行鉛筆。將 0004 Mic 改為 `mistake` 並儲存，再復原。另改 0003 Mic。勾選 0005，取消替換整份 CSV 的確認框，再試一次損壞檔，選取及編輯結果仍在。保留勾選並匯出 [desk-handoff.csv](desk-handoff.csv)。
3. 關閉原瀏覽器，啟動新的 Chromium 程序，用 320 × 480 觸控開啟交接檔。Undo、Redo 起初停用，[0002 編輯器](received.png) 顯示完整三欄。切到 South 改 0001 Mic，待 service worker 就緒後斷網，再重載、復原、重載、重做。[離線結果](phone-offline.png) 保留 South 與改值，成功原生下載 [phone.csv](phone.csv) 及範例檔。

Python 標準庫 `csv.reader(strict=True)` 以 `utf-8-sig`、`newline=''` 開檔，按上述操作在原表副本指定預期值，再對照完整二維清單。兩份原生下載均保留 BOM、原始表頭、順序及三場 11 筆資料。含表頭共 120 格，桌機只改 6 格，手機只多改 1 格。來賓、大小寫不同的型號、前導零、備註內 CRLF 和 LF、額外欄及空白均保留。

| Bus | 預期的變更 |
| --- | --- |
| P1、P2、P4 | MIC 改為 `Yū 19, "B" — Custom` |
| P2 | Source 改為 `Backing L, "綠"`、一個 LF、`Side fill`，Stand 改為 `Blue clamp ④` |
| P3 | MIC 改為 `研 44-A` |
| S1 | 僅手機交接後 MIC 改為 `Shan, "III"` |

### 200% 文字與焦點

用專案的 `skills/productive-ui/scripts/text-enlargement.mjs` 在上述三尺寸跑 `enlargeText(2)` 及 `enlargeText({factor:2,includeRoot:false})`。前者根字級 16 → 32 px，後者維持 16 px。兩種模式都顯示 complete、settled，測量時無字級、行高或控制項外觀不符。這些結果和文件寬度都無法反映下列焦點問題。

- **320 × 480，放大前已在輸入。** 重做步驟 1 的選取與輸入，於 New microphone 按 End，再放大。[全部元素](320-all-batch.png) 和 [固定根字級](320-fixed-batch.png) 都把有焦點的輸入框移到 y = −145，框高 57 px，完全看不到。先放大再點選輸入則兩模式都能輸入 `Y19-A` 並套用。
- **320 × 480，編輯長型號。** 開啟 0006 鉛筆，在 Source 放大後按 Tab 到 Mic。[全部元素](formal-320-all-mic.png) 和 [固定根字級](formal-320-fixed-mic.png) 的對話框頂端均為 y = 10，Mic 頂端 y = −16，欄名和上框被捲走。第一行貼著對話框頂端仍可辨，長型號保留至 `only`。[390 × 640](390-fixed-mic.png) 仍看得到 Mic 標籤。
- **另測僅直接文字及控制項放大。** `enlargeText({factor:2,directText:true})` 下，在 320 × 480 點選 ×4 並排除來賓，再點 New microphone 中央。欄位有焦點，使用 [insertText](320-direct-typed.png) 或 [依序鍵入 RBCD](320-direct-keyboard.png) 都留空，Apply 3 停用，Tab 移到第一列勾選框。相同操作在原始字級及 390 × 640 可輸入。[390 × 640 的聲道數字](390-direct-typed.png) 逐字垂直排列。[320 × 480 的 Mic](320-direct-mic.png) 同樣缺少標籤，[Save 和 Cancel](320-direct-save.png) 斷成兩行。
