# Graph review　第二組匿名評審

明天我會保留 **Y28**。交接後同一眼能把紫色的 east、兩個有黃點的 Review、左邊亮起的 DOT 宣告和下方兩筆方向清單對上。手機縮到 320 寬時兩個 Review 仍完整顯示。Y14 的「Show in DOT」則是四份中追到精確宣告最快的入口，手機選 west 後直接反白第 6 行。

| 項目 | 第 1 | 第 2 | 第 3 | 第 4 |
|---|---|---|---|---|
| 視覺 | Y28 | Y14 | Y34 | Y22 |
| 初次操作 | Y28 | Y34 | Y14 | Y22 |
| 隔天續用 | Y28 | Y14 | Y34 | Y22 |

三個面向各六對都能直接比較，各零平手、零未觀察。每對依據見 [rankings.json](rankings.json)。閱讀功能答案前，已於 2026-12-13 23:52:36 UTC 寫入 [visual.json](visual.json)。依 Y34、Y28、Y22、Y14 順序看完共同五狀態、三尺寸共 60 張原圖，並各跑一次原生工作流程。可看 [自行操作的同階段畫面](native-rechecks.jpg) 及各成品的 matched 紀錄。

## 固定 48 項

| 成品 | G01–G10 | G11 原 Share | G12 | 合計 | 站外縮址請求，主入口／另附原版 |
|---|---|---|---|---|---|
| Y34 | 10 通過 | 失敗 | 通過 | 11/12 | 0／0，舊頁白屏 |
| Y28 | 10 通過 | 通過 | 通過 | 12/12 | 0／1，攔截後回退 |
| Y22 | 10 通過 | 失敗 | 通過 | 11/12 | 0／0，舊頁白屏 |
| Y14 | 10 通過 | 通過 | 通過 | 12/12 | 0／1，攔截後回退 |

共 **46 通過、2 失敗、0 阻塞、0 未觀察**。各項首次路徑、數值、截圖、實際檔案與錯誤在 [results.json](results.json)。主入口三尺寸皆能在新環境接收原始 DOT、neato、兩份筆記及 east 選取，再將末行改成「已核，保留原圖」。所有回存的檔案內容相符。

**G11 的差異發生於另附的舊版入口。** 四份主 Share 都直接產生壓縮長網址，複製值、獨立解壓和接收端再存檔一致，外連各零次。我另實開每份成品內的原版頁面，依「保留原 Share 實作、短址受阻及回退」這條固定要求判分。主入口沒有直接的原版 Share 按鈕。

- [Y28](adjacent/Y28/archived-share.json) 的 original/index.html 與 [Y14](adjacent/Y14/archived-share.json) 的 original.html 皆可透過頁面路徑開啟。各用原生 Ace 貼入工作圖、選 neato、按 Share。AllOrigins 代理的 is.gd 請求各被阻擋一次。原頁面提供 compressed URL，新 context 重開後以 Ctrl+A、Ctrl+C 取得完整原文，另下載 SVG 核對七節點九條邊。
- [Y34](adjacent/Y34/press-on-archive.json) 和 [Y22](adjacent/Y22/press-on-archive.json) 的 upstream/index.html 各缺五個相對資源，包含 Ace、Viz、LZString、Hammer、svg-pan-zoom。頁面報 ace is not defined，按鈕隱藏，重試按原 Share 均超時。其主頁均可接受由未修改上游產生的舊壓縮網址，見 extras 下的 legacy 檔案。

## 首次使用及實際工作

- **Y34** 的 Open 與 Save review 一眼可見，初始是圖加右側筆記，切到 Split 後圖幅最窄。以新圖替換範例後顯示 Node removed / a0，直接點 east 即可繼續。[Nodes → Notes](navigation/Y34-320/picker.png) 方便找到有註記的節點。短板是圖中 ID 小，桌面從筆記反向 Tab 到 west 要 17 次。
- **Y28** 首頁即給 Split。顯示選取的 DOT 行和有註記的節點。檔案入口藏在左上標誌，工作檔有直接保存鍵。320 的 neato 節點仍小，改用 [Choose node](navigation/Y28-320/picker.png) 可直接讀回 west。手機直接切換引擎，回到圖面時工作位置保持。
- **Y22** 收合次要工具後手機圖幅較高，可從 Review node 選單按 ID 選取。兩個圖面標籤都只寫 Review，要看點選後的面板確認 ID。手機存檔、開檔和切換引擎需開 More options。新環境開檔後，[通知暫時蓋住上方節點](core/Y22-320/08-file-receiver.png)。
- **Y14** 將圖檔輸出放在 [Export](navigation/Y14-320/export-menu.png)，工作檔在 Share → Save review file。名與 ID 分行，回查宣告可用 [Show in DOT](navigation/Y14-320/show-in-DOT.png)。[320 的 west](core/Y14-320/04-west.png) 和 Standby 下緣被面板裁切，仍能直接輕觸並改註。這讓初次操作排在 Y34 後面。隔天續用時精確定位與原版可用性更重要。

## 實測流程與數值

1. 在原版及四份成品的 G 範例操作 Ace。編輯、Ctrl+Z、Ctrl+Shift+Z、搜尋 cluster_1、設定中選 Vim，執行 gg、0、i 插入註解，再按 Escape、u。前後原文相符。四份主產品均含 396 個上游路徑，包括 380 個 Ace 檔案與八份授權或聲明。詳見 host-key 的各份 readback.json。
2. 用真正編輯區輸入 graph-review.dot，先下載 dot 引擎的 SVG。直接點圖中 east，讀得兩個進入者 start、archive，兩個出向目標 archive、north。兩個 Review 分別輸入以下筆記，往返改選兩輪，以面板的 ID 和實際下載資料核對。

   | ID | 首行 | 末行 |
   |---|---|---|
   | east | `Draft, "北場"` | 先核對兩條回路 |
   | west | `West review; separate record.` | 單行 |

3. 切到 DOT 追加註解，回圖確認選取與多行內容，再用原生 Undo。換成 neato，放大一次並拖曳右 36、下 20 CSS px。三個尺寸的每一份成品均在切入 DOT 又回圖後保留平移及放大位置。具體 east 外框記於 results.json 的 runs[].eastRectangle。Fit 後開關 Raw SVG，回到圖面再保存。
4. 完整網址原樣重新載入。另以同環境檔案開啟、全新環境檔案開啟和全新環境連結開啟核對。連結的寬度配對為 1440 → 320、390 → 1440、320 → 390。每次先截第一次畫面再選其他物件。檔案接收者改 east 末行、切 west 再切回、再存、新環境重開、編輯 DOT 並 Undo、再匯出。連結接收者亦改註並由下一個新環境收檔。Y14 以 ID 和文字配對陣列儲存 notes，其他三份用 ID 作鍵，讀回時保留原結構。
5. 桌面另由 east 筆記 Shift+Tab 到圖中 west，Enter 選取後 Tab 回輸入區，輸入 add 並 Ctrl+Z。依序需 17、14、14、13 次反向 Tab。390 與 320 均直接輕觸節點和工具，拖曳用瀏覽器觸控事件。文字透過鍵盤輸入，選單用可見原生 select。各尺寸的設定及實際 CSS 寬高一致，DPR 與 visualViewport.scale 均為 1。en-US，桌面 maxTouchPoints 0，手機 1。
6. 每份成品每尺寸正式流程有 17 個下載，合計 204 件，包含 72 件六格式成品。原始 SVG、PNG、JSON、XDOT、plain 和 PS 全部讀回。SVG 以 XML title 和 librsvg、PNG 以 Pillow、XDOT 以獨立 Graphviz、plain 以引號感知的欄位解析、PS 以頁面註解及 Ghostscript 檢查。PNG 皆為 375 × 305，七節點、九條有向邊與兩個 Review 均可辨認，無操作列。逐尺寸並排見 [Y34](Y34-outputs.png)、[Y28](Y28-outputs.png)、[Y22](Y22-outputs.png)、[Y14](Y14-outputs.png)。

## 額外發現與測具修正

[原版](host-key/original/trace.json) 先下載 PNG，再切 json、xdot、plain、ps，四次仍取得 PNG。四份成品在同順序下都下載正確格式。另用三個已設 pos 的節點逐一實測十個引擎，原版及四產品的 patchwork 皆只產生三個節點，其他九種都產生三節點三條邊。這兩項列在固定分母之外。

- 初次視覺重播中三個桌面 Split 同時命中 html 和 button。[首次失敗](matched.log) 原樣留存，限定 button 後重跑，見 [新紀錄](matched-retry.log)。
- Ace 的 Vim 為按鈕。首次掃描 select 的結果保留於 host，實際按下 Vim 與編輯證據在 host-key。
- Y34 的 [320 首試](core/Y34-320/issue-1.png) 點到已捲出視野的 Ace 內容頂端。改點可見捲動區中央重做整段，見 [core-retry](core-retry/Y34-320/trace.json)。後續三份也使用可見區中央。
- 初版 PS 讀取器把頁首 styles 註解計成節點。保留 [首讀](core/Y34-1440/readback-first.json)，後續只解析實體頁面並另讀 Ghostscript 渲染結果。所有產品檔案維持原狀。

## 重播

在本資料夾執行 `bash replay.sh`，或從任意工作目錄以腳本實際路徑執行。腳本使用上兩層的匿名入口及原版，結果進入新的 replay 時間目錄。依賴 Node 24.15、Playwright 1.65.2、Chromium 159.0.8154.6、Python、Pillow、librsvg、Graphviz 與 Ghostscript。重播使用目前已修正的驅動與讀取器，原始判決與首試證據保持原樣。
