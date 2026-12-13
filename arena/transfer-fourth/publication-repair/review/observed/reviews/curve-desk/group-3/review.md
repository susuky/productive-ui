# 校正曲線工作台 · 第 3 組匿名審查

**明天續做我選 V36。** 從桌面把工作交到手機，四個尺寸的第一個畫面都標出 s3 與 +0.0420 AU。390×844、320×568、390×640 還能直接讀到量測 0.76 與擬合 0.718000 AU。320×480 往下滑一段即可在同一處查看兩值、復原單筆。這比多按一次「套用」更影響隔日接手。

| 判斷 | 第 1 | 第 2 | 第 3 | 第 4 |
|---|---|---|---|---|
| 初始及短編輯畫面 | V18 | V36 | V07 | V05 |
| 完成工作時的易用性 | V18 | V36 | V07 | V05 |
| 整體續作 | V36 | V18 | V07 | V05 |

四款固定功能各 **12/12**。判決先後記於 [visual-first.json](visual-first.json)（2026-12-13 11:54:52 UTC）、[first-judgments.json](first-judgments.json)（11:59:36 UTC）。[functions.json](functions.json) 按原順序保留共 48 個逐項結果與證據。產品原始碼未參與判決。

## 第一次使用與接手

| 產品 | 第一輪實作觀察 | 到另一個瀏覽器的差異 |
|---|---|---|
| V18 | 同時選兩份 CSV，異常點和排除入口擺在一起。桌面能同時對照圖、殘差、全部結果。手機用底欄來回切，改完 s3 仍看得清楚。 | 本機關閉重開仍選 s3。鍵盤前往儲存時，Tab 經過 s4、s5 就改變選取，工作檔當下存的是 s5。接收後第一個「復原」的標籤為開啟工作檔，按下後整份回到示範資料。到標準品欄內改回 0.70 可以保留排除。 |
| V36 | 同時選兩份 CSV。點量測值開小視窗，輸入後按 Enter 或套用，焦點回量測按鈕。桌面把量測與擬合並排，殘差圖直接標值。 | 保留 s3 與原值。復原及重做針對該列，選回 0.70 後 s5 維持排除。320 寬的表格分成多行卡片，480 高的結果區要再滑一次才能看見 u03 的 5。 |
| V07 | 兩張表各有匯入鈕。紫色菱形標未知樣本、橘點標最大殘差，排除後的虛線清楚。320 寬時六位小數有換行。 | 跨機仍可逐列還原。匯入兩份使用者資料後標題和下載檔名沿用「範例分析」。320×480 的開啟提示短暫蓋住最大殘差文字。 |
| V05 | 兩張表各匯一次，直接改響應。桌面各資料點都標 ID，表內短條顯示正負方向，窄版保留數值。 | 接收後在表格中由綠框與還原箭頭辨認 s3。320×480 一開始只有主圖，需滑到下方確認殘差。單筆還原保留 s5 排除。 |

V18 的焦點移動另做一次單獨重播。[從 s3 出發](reverse-import/V18/1440x900/selected.png)，第 2 次 Tab 選 s4，第 5 次選 s5，第 13 次抵達儲存按鈕。[當下畫面](reverse-import/V18/1440x900/before-download.png) 與 [逐次焦點紀錄](reverse-import/V18/1440x900/events.json) 可對照工作檔。這個問題影響接續定位，六筆原值、排除集合與計算仍正確。

## 五個尺寸的實際畫面

每款依 1440×900、390×844、320×568、390×640、320×480 的順序在獨立環境開啟。同一短編輯都實際匯入兩個原始檔、排除 s5、將 s3 改為 0.76。40 張原始圖逐張查看，沒有為取圖捲回頂端。下表的手機圖由左到右依上述四個手機尺寸排放，灰色是拼圖補白。第一列是初始、第二列是自然停留的編輯後狀態。接收首屏另在匯入確認後立即記錄，再定位 s3。

| 產品 | 桌面初始與短編輯 | 手機初始與短編輯 | 手機接收首屏 | 納回、再排除時實際查看方程 |
|---|---|---|---|---|
| V18 | [桌面](visual/V18-desktop-initial+active.png) | [手機](visual/V18-phone-initial+active.png) | [接收](transfer/V18-phone-received-first.png) | [方程](fit-visit/V18-phone-allSix-equation+five-equation.png) |
| V36 | [桌面](visual/V36-desktop-initial+active.png) | [手機](visual/V36-phone-initial+active.png) | [接收](transfer/V36-phone-received-first.png) | [方程](fit-visit/V36-phone-allSix-equation+five-equation.png) |
| V07 | [桌面](visual/V07-desktop-initial+active.png) | [手機](visual/V07-phone-initial+active.png) | [接收](transfer/V07-phone-received-first.png) | [方程](fit-visit/V07-phone-allSix-equation+five-equation.png) |
| V05 | [桌面](visual/V05-desktop-initial+active.png) | [手機](visual/V05-phone-initial+active.png) | [接收](transfer/V05-phone-received-first.png) | [方程](fit-visit/V05-phone-allSix-equation+five-equation.png) |

桌面用 Tab、Enter、Space 及鍵入完成，手機用 Chromium 觸控模擬的點按與滑動、鍵入及確認。實測範圍為瀏覽器視窗，實體手機軟鍵盤的遮擋範圍另依作業系統決定。各視窗的 events.json 保留第一個普通點按、焦點、選取範圍、首次收到的字串、滑動位置、下載檔名；同資料夾的 PNG、ARIA 與可見文字供交叉核對。四個產品的桌面測試中，第二個 A1 和 B, 30 第一次鍵入分別收到 0.54 和 0.76。固定驗收的 16 個手機接收環境第一次鍵入皆得到 0.70。

## 擬合、校正及原生輸出

用原始 CSV 逐筆做分數運算，對照指定參考分數，再比對各產品的實際方程、各有效殘差、三個結果及原生下載。顯示按末位四捨五入，比對 CSV 用 mg/L 絕對誤差 0.000001，非整數至少六位小數。以下用六位小數列示循環小數。

| 工作狀態 | 斜率 | 截距 | 按 s0 至 s5 排列的有效殘差 AU | u01、u02、u03 濃度 mg/L |
|---|---:|---:|---|---|
| 六筆全納入 | 0.025 | 1/30 | +0.066667、+0.016667、−0.033333、−0.083333、−0.133333、+0.166667 | 18.666667、26.666667、6.666667 |
| 僅排除 s5 | 0.02 | 0.1 | 0、0、0、0、0 | 20、30、5 |
| s2 改為 0.54 | 0.02 | 0.108 | −0.008、−0.008、+0.032、−0.008、−0.008 | 19.6、29.6、4.6 |
| 復原 s2 | 0.02 | 0.1 | 0、0、0、0、0 | 20、30、5 |
| s3 改為 0.76 | 0.0206 | 0.1 | 0、−0.006、−0.012、+0.042、−0.024 | 19.417476、29.126214、4.854369 |

兩個 A1 分別對應 s1、s2，修正及反向操作都維持 s1 = 0.30。標準品下載保留五欄六列，僅 s3.response 和 s5.included 改變；各用全新產品匯回再匯出核對。結果 CSV 按 id、label、response、concentration 排列，保留同名北側、引號、逗號和欄內換行。

| 產品 | 修正 s3 後的結果 CSV | 最少小數位 | 三筆最大絕對誤差 mg/L | 工作檔及手機下載 |
|---|---|---:|---:|---|
| V18 | [CSV](fixed/V18/1440x900/out/results/unknown-results.csv) | 12 | 3.981 × 10⁻¹⁴ | [工作檔](fixed/V18/1440x900/out/work/standards.linia.json) · [解析](measurements/V18.json) |
| V36 | [CSV](fixed/V36/1440x900/out/results/results.csv) | 12 | 3.981 × 10⁻¹⁴ | [工作檔](fixed/V36/1440x900/out/work/standards.json) · [解析](measurements/V36.json) |
| V07 | [CSV](fixed/V07/1440x900/out/results/範例分析-results.csv) | 12 | 3.398 × 10⁻¹³ | [工作檔](fixed/V07/1440x900/out/work/範例分析-工作檔.json) · [解析](measurements/V07.json) |
| V05 | [CSV](fixed/V05/1440x900/out/results/results.csv) | 12 | 3.981 × 10⁻¹⁴ | [工作檔](fixed/V05/1440x900/out/work/standards.calibra.json) · [解析](measurements/V05.json) |

重載與同瀏覽器關頁重開皆保有六筆標準品、三筆未知樣本、排除和校正。全新桌面開檔後再次匯出，按 ID、順序、標籤、量測及勾選狀態比較，再從原始列重算。16 次手機接手都改回 0.70，納回 s5 恢復六點，再排除回五點。固定流程的 32 份手機 CSV 全數保有正確列，最終三筆濃度誤差皆為 0。

四款皆從空白工作完成兩種獨立匯入順序，0＋0 → 6＋0 → 6＋3 及 0＋0 → 0＋3 → 6＋3，再重開修正檔，沒有重複 ID。若直接在預載示範的產品只匯標準品，V36 清空示範未知樣本，另三款保留三筆。帶入自己的資料時，選擇建立空白分析可得到一致起點。

## 首次失敗與測試調整

- V36 選檔後按鈕文字變成「確認匯入」，原先只找「匯入」而逾時。V18 的開啟工作檔先開對話框，再點選擇工作檔。這兩處均按畫面上的真實名稱調整，首輪留在 trial、handoff-preview、receive-attempt1。
- V36 320×480 首輪普通觸點落在固定表頭匯出鈕，焦點為 BUTTON，收到空字串。[原始紀錄](visual-attempt1/V36/320x480/events.json) 與 [當時畫面](visual-attempt1/V36/320x480/s3-typed.png) 均保留。換成較短滑動，量測欄露出後第一次鍵入正確。另把窄版結果區滑到末格，保留 [u03 的實際值](transfer/V36/320x480/restored-last.png)。
- V07 第一輪滑動停在原處，從邊緣滑可到下一張表。接收重測時曾在頁緣多點一次，意外取消 s3。[當次下載](receive-attempt1/V07/320x480/out/standards/範例分析-standards.csv) 顯示 s3、s5 都為 false，另四點剛好也算出 20、30、5。移除該次額外點按，改用觸控滑動後 [重跑結果](transfer/V07/320x480/out/standards/範例分析-standards.csv) 僅 s5 排除。原始錯誤仍列在 measurements/V07.json。
- V18 先走鍵盤匯出路徑後，焦點換到未知樣本，指向當前點的「排除此點」入口隨之改變。改以標準品列 s5 的勾選框操作，原始失敗在 fixed-attempt1。原先第 6 項解析器還預期存在三筆示範未知樣本；[第一次輸出](verify-initial.log) 記錄 V36 清空示範資料。此項依固定需求檢查五欄六列標準品，未知樣本在第 1、7、8、9、10、11、12 項逐一核對。

## 重播入口

在本目錄執行 `bash replay.sh`，會使用已安裝的 Node、Playwright、Chromium 和 Python 在獨立的 replay 目錄重走 UI，原始判決和第一次失敗均保留。執行 `bash replay.sh parse` 可單獨重算現有證據。解析器會如實列出上述 V07 誤觸的原件。共解析 159 份原生下載，含試跑、重測及雙向匯入。原始檔保留下載名稱，分置各尺寸的 out、source、reexport、raw-reimport 與 resumed-out。

[操作程式](ui.cjs) · [原始視覺流程](visual.cjs) · [同瀏覽器續作](continue.cjs) · [固定功能](fixed.cjs) · [跨裝置](receive.cjs) · [回看方程](fit-visit.cjs) · [反向匯入](reverse-import.cjs) · [獨立解析](verify.py) · [逐項整理](assemble.py)。臨時伺服器只服務本組產品，測試結束即關閉。Host 未提供實測 Token 或成本，兩欄均為 null。

