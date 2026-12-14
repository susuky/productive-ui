# Heat Sheet 第 2 組匿名實測

**明天交班我會帶 Y07。** 它在 320 × 480 仍能一眼點完六道。退賽前會列 North、S001、00:32.40 和第 2 組第 5 道，重排前還能逐人核對七個異動。換班同事能接到未提交的時間，復原也只影響目前賽項。若整天坐在桌邊連續登打，我會選 Y19，因為鍵盤焦點較少，交換時可直接在原表點目的地。

| 判斷 | 第一 | 第二 | 第三 | 第四 | 已比較 |
|---|---|---|---|---|---|
| 視覺 | Y07 | Y19 | Y02 | Y32 | 6 對 |
| 易用性 | Y19 | Y07 | Y02 | Y32 | 6 對 |
| 隔天續用 | Y07 | Y19 | Y02 | Y32 | 6 對 |

四版各通過 12 項，合計 **48/48**。每項均在桌面及兩款手機操作。三類比較都沒有平手或未觀察配對，六對理由分別保存在 [visual.json](visual.json) 與 [rankings.json](rankings.json)，逐項結果與實際檔案在 [results.json](results.json)。

## 第一次使用

依 Y02、Y19、Y32、Y07 閱讀 48 張共同畫面與 12 份原始紀錄。隨後以同尺寸打開名單，輸入待更正時間，等動畫結束再檢視。Y32 原截圖有字樣透過編輯窗，穩定畫面已是白底。視覺判斷於 2026-12-13 22:56:49 UTC 固定，之後才讀取驗收答案。

| 版本 | 第一次核對選手與換道 | 狹窄畫面的實際取捨 |
|---|---|---|
| [Y02](inspection/ux-Y02.png) | 姓名下直接列 ID。桌面按 / 或手機搜尋 Ava Chen，同時顯示 E50 兩人和 E100 一筆，並可依完整識別碼縮小到一人。換道時兩組並排。 | 390 可看完整組，320 開場四道。接手編輯後的短暫提示壓住第四道人名和時間。 |
| [Y19](inspection/ux-Y19.png) | 同一列可開更正、退賽、換道。選 Move 後原表顯示來源，按 S011 即完成。列上道次、姓名與粗體時間定位快。 | 雙分頁讓 50 m 與 100 m 可直接切換，320 可讀四道。復原後立刻看到第四道的 34.20。 |
| [Y32](inspection/ux-Y32.png) | Entries 搜尋 Ava Chen 顯示本項兩人。換道時每行寫 Swap 或 Current，目的地只需按一次。 | 泳者插圖易認。390 首屏五人，320 三人。換道要另切組，退賽者在原道看得到 ID，原時間另列在下方。 |
| [Y07](inspection/ux-Y07.png) | 時間、換道、退賽分列。交換前顯示 Zoe Wang、S011、H1 L4。重排視窗逐筆顯示新舊位置。 | 320 仍看得到第一組全部六道，390 還可讀下組開頭。手機切換賽項改用原生下拉選單。 |

## 讀取舊資料、修正與重開

四版首次都開到內附 Riverside Club Meet。切換兩項後下載，與原始 CSV 的 20 筆 entry_id 逐一比對。North 和 South 的 Ava Chen 以 S001、S007 區分。North, Masters 仍在一欄，S007 的 note、S012 和 S014 的空白種子都在。另透過實際選檔，Y02 讀取原 entries.csv，Y32 同時讀取 meet.json 和 entries.csv。三個尺寸再匯出的原始與目前清單都相符，見 [原檔測試](supplemental-compare.log)。

[獨立計算](audit.py) 依原始資料把分鐘乘 6000、秒數乘 100 再加百分秒，已知時間由快到慢、同時按 entry_id、空白最後。每六人由最後一組向前分配，泳道依 3、4、2、5、1、6 排列。[核對紀錄](audit.log) 的 12 條完整流程都無差異。

| 操作 | 實際讀回 |
|---|---|
| E50-S007 更正 | 3615 → 3186，第 1 組第 5 道不動，另 19 筆不變。 |
| E50-S001 退賽 | 3240 留在名單，第 2 組第 5 道空出。Y02 讀 previous_heat / previous_lane，Y19 讀 prior_heat / prior_lane，Y32、Y07 讀原 heat / lane 配合 scratched。 |
| 交換 S003、S011 | 第 1 組的 3、4 道變 4、3，一次 Undo 回 3、4，再交換至 4、3。每次均下載核對。 |
| E100-S001 更正 | 7230 → 7231，仍第 2 組第 2 道。E50-S001 保留退賽與 3240。 |
| 乾淨副本重新編排 | 只將 S007 改為 3186 再按 Reseed，共七人換位。S007 到第 2 組第 5 道，S001 到第 2 組第 1 道。 |
| 本機續用及交接 | 關閉主頁，在同一環境重開後仍有手動交換。全新接收環境匯入 JSON，修改 E50-S003 的 3420 至 3421，Undo 再讀 3420。再次下載、關頁及重開後的 20 筆完全相同。 |

## 鍵盤與觸控

桌面實際使用 Tab、Enter、Ctrl+A、逐字輸入、Ctrl+Z 及 Esc。上一步從初始匯出選單回到賽事後，只用向前 Tab 到 S007，Y19 走 9 次，Y02 和 Y32 各 13 次，Y07 走 17 次。這反映同一路徑上的焦點數量。Y02 另有 / 搜尋捷徑。

**Y02 的首次停點** 發生在桌面輸入時間後按 Enter。[原畫面](attempt1/Y02-1440/first-stop.png) 已有新時間，編輯窗仍開。初版測具等待自動關窗四秒後停止。[修正重跑](attempt2/Y02-1440/operations.json) 先留存按鍵後畫面，再 Esc 關窗。四次更正都出現相同現象，資料皆正確。另測 Tab 至 Save time 按 Enter 可直接關窗，[下載內容](supplemental/Y02-1440/save-button.json) 一致。此處計入操作感受。

兩款手機採 Chromium 觸控模擬，按鈕與泳道以 tap 操作。點入欄位後以鍵盤輸入時間，Y07 點開原生賽項選單後用方向鍵與 Enter 選值。全部工作維持原尺寸，CSS 視窗與設定一致，縮放及像素比均為 1。無強制點擊，未修改受測程式或 viewport 設定，亦未直接寫入瀏覽器儲存空間。

## 真實交接檔與出賽表

下列取自 320 × 480 的實際交付。另兩尺寸的檔案、事件及逐筆讀值可由 results.json 的 evidence 直接定位。

| 版本 | 匯出與接手 | 原生檔案 | 紙本點名 |
|---|---|---|---|
| Y02 | Export → Meet file，接手按 Open 選檔、Open meet | [JSON](attempt1/Y02-320/09-handoff.json) · [CSV](attempt1/Y02-320/11-current.csv) · [PDF](attempt1/Y02-320/12-heats.pdf) | 退賽者與空道同列，標示組數及賽項代碼。 |
| Y19 | Meet files 內分別選 Export meet 和 Import meet | [JSON](attempt1/Y19-320/09-handoff.json) · [CSV](attempt1/Y19-320/11-current.csv) · [PDF](attempt1/Y19-320/12-heats.pdf) | 表格格線明確，退賽者在原道同行標明空道。 |
| Y32 | Export → Meet file，接手按 Import、Choose Files、Import meet | [JSON](attempt1/Y32-320/09-handoff.json) · [CSV](attempt1/Y32-320/11-current.csv) · [PDF](attempt1/Y32-320/12-heats.pdf) | 可選全部或單項。第 5 道分兩行列空道、斜體退賽者，點名時同一道要讀兩行。 |
| Y07 | 手機資料夾或桌面 Export 選 JSON，經 Import meet 接收 | [JSON](attempt1/Y07-320/09-handoff.json) · [CSV](attempt1/Y07-320/11-current.csv) · [PDF](attempt1/Y07-320/12-heats.pdf) | 六道各一列，空道標 Scratch。退賽者的姓名、隊伍、ID、時間與原道次另列同頁下方。 |

每條核心流程下載 14 份 JSON 與 1 份 CSV，共 180 份。JSON 依 entry_id 分讀原始名單與現況，CSV 用標準 CSV 讀取器獨立核對。12 次全新接手均先按原生 Print 入口，記錄 beforeprint 及實際四張表。再用另一全新環境匯入相同 JSON，產生 12 份兩頁 PDF。逐人核對列印事件與 PDF 文字，也檢閱全部 24 頁畫面，兩賽項各佔一頁，沒有印入編輯工具。

## 接手後第一個 Undo 影響誰

另開乾淨分支檢查未提交時間與首次復原，結果只用於易用性和續用選擇。每版三個尺寸的表現相同。草稿測試先在 S007 輸入 00:31.86，直接關分頁再開。接著關閉編輯窗或按 Keep draft，匯出 JSON 給新環境。復原測試則由另一個全新的接收者匯入已完成的主稿，立即 Undo 並下載，再 Redo、再下載。

| 版本 | 未提交時間重開及匯出 | 接手第一個 Undo |
|---|---|---|
| [Y02](audit/Y02-320.json) | 再選 S007 讀到 31.86，Keep draft 後可交接。 | 跟隨全場時間順序，撤銷 E100-S001 的更正至 72.30。 |
| [Y19](audit/Y19-320.json) | 再選 S007 讀到 31.86，關窗交接仍在。 | 撤銷 E50 的兩人換道，保留 E100 的 72.31。 |
| [Y32](audit/Y32-320.json) | 重開自動顯示 31.86。以 X 或 Esc 離開再匯出，接手者讀到原值 36.15。 | 撤銷整次匯入，回到初始名單。匯入確認窗有提示此範圍。 |
| [Y07](audit/Y07-320.json) | 重開自動顯示 31.86，關窗交接也保留。 | 撤銷 E50 的兩人換道，保留 E100 的 72.31。 |

四版 Redo 都能回到交接稿。固定 H10 要求先編輯再復原，四版均成功。這個額外分支說明為何我更偏好 Y07 和 Y19。當兩位志工各負責一項賽事時，能在目前畫面辨識剛撤銷的異動很重要。

## 重播

在本目錄執行 `bash replay.sh`。使用專案的 Playwright、Chromium、Python 3 和 Poppler。可透過 `HEAT_CHROME` 指定瀏覽器執行檔。每次自建新目錄。主測試只從匿名版相對路徑供應同源檔案，阻擋站外請求。手機與桌面在不同瀏覽環境執行。

- [visible.cjs](visible.cjs) 重現開場與更正中的穩定畫面。原始四狀態路徑與尺寸紀錄存於 visual.json。
- [first.cjs](first.cjs) 和 [首次紀錄](attempt1.log) 保留 Y02 桌面首次卡點。正式重播採 [second.cjs](second.cjs)，重現 Enter 後關窗的處理。首輪結果以 attempt1 為主，只有 Y02 桌面採 [attempt2](attempt2.log) 的完整流程。
- [extras.cjs](extras.cjs) 另測草稿與接手後立即復原。[supplemental.cjs](supplemental.cjs) 測原始檔、姓名搜尋與 Save time。額外分支另計 48 份下載物。
- [audit.py](audit.py) 讀取每一階段的下載物與 PDF。各尺寸子目錄的 operations.json 包含原生按鍵或觸控順序、對話框、下載名稱與新舊瀏覽環境。每個檢查的實際值及逐筆差異存於 audit 下各版各尺寸的 JSON。

