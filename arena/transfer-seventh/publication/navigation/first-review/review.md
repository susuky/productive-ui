# Arena 第七輪獨立產品審查

**本機選擇、資料與新 cohort 路徑通過。首次使用有兩項可重現障礙，另有五個 GitHub 目標回傳 404。** 審查對象是本機 `docs/arena/index.html` 與對應預覽，時間為 2026-12-14 UTC。尚未驗收正式 Arena HTTPS 部署。公開頁的 GitHub 連結有實際連網點入。

## 影響初次使用的兩項問題

### 選好題目再按 Results，看不到目前選擇與空狀態

從 `?view=results&run=seventh-h32` 進入 Run，切到 miniPaint comparison 和 Interface Design，再點 Results。首屏從歷史研究與 AudioMass 等其他題目開始。下拉選單確實清空，頁尾也有 No published run，卻沒有可見的返回提示。從該位置到 Prepare a comparison 的距離如下。

| 尺寸 | 下拉選單位置 | 返回連結位置 | 約幾個畫面 |
| --- | ---: | ---: | ---: |
| 320 × 480 | 16,767 px | 16,947 px | 35 |
| 390 × 640 | 15,014 px | 15,172 px | 24 |
| 1440 × 900 | 7,392 px | 7,538 px | 8 |

重整後一樣。改選有結果的 Productive UI，從 Run 切入 Results 仍然看見相同歷史頁首。明確指定 `run` 直接進入 Results 時，選單已定位在視窗頂端。程式在 `docs/arena/arena.js` 最末只於初始化且已有 linkedRun 時捲至選單，分頁切換的 setView 只換內容。建議沿用目前的定位方式，在已選題目和 Skill 切回 Results 時將選單及結果或空狀態帶入目前畫面。

實際從原本的 h32 換成收款配對、Oil UI、miniPaint、Interface Design 後，直接點 Results 和 Prepare a comparison，三尺寸都帶回 `seventh-image-compare` 與 `interface-design`。另測先重整再返回也正確。見 [首屏](result-top-320.jpg)、[頁尾](result-empty-320.jpg)、[距離](discovery.json)、[不重整連續操作](continuous.json)。

### 修正版 SVG-Edit 首次設定在 320px 被裁切

全新觸控環境，由 `?view=results&run=fifth-f03` 的 Open corrected preview 進入。首次顯示的本機儲存設定對話框內，右側多行說明被截斷。選單從 x=23 至 x=349，超出 29 px，展開箭頭消失。OK 和 Cancel 文字可讀，寬各約 35 和 58 px，兩個動作均只有 21 px 高且緊鄰。兩個全新 context 分別點 OK 和 Cancel 均可關閉。選 OK 後再由原生選單 Save as SVG 可下載 untitled.svg。390 × 640 上說明全文和箭頭均可見。

`extensions/ext-storage/storageDialog.html.js` 的選單寬度由最長選項撐開，按鈕樣式指定 input[type=button]，實際為 button。建議限制對話框與選單寬度、讓說明完整換行並分開兩個觸控動作。見 [320px](svg320-first.jpg)、[390px](svg390-first.jpg) 與 [量測](svg.json)。

## 已驗收的選擇與證據

- 本機 Chrome 152.0.7977.82 停用 GPU。1440 × 900 用滑鼠和鍵盤，390 × 640、320 × 480 使用 Chromium mobile touch context，maxTouchPoints=1，使用 tap 和原生選單鍵盤操作。各完成 56 次狀態記錄，其中 7 個狀態另做重整與新 context 對照。三尺寸均沒有文件水平溢出與頁面 JavaScript 錯誤。SVG 對話框內部裁切另計。
- 從搜尋 Productive UI 點 Recording regions · candidate 進入 h05，在 Results 下拉改 h04，Run 選目前的 productive-ui。驗證顯式 h32 勝過故意衝突的 URL 參數。切換第六輪與早期 heat-sheet、label-sheet、graph-notes，以及 AudioMass 和第七輪 Recording regions，題幹、試次與匿名題目相符。
- 歷史 queue-v08-productive-ui-visual-1 原始 arm 為 productive-ui-visual-direction-feedback，Run 準備 productive-ui，重整再回 Results 保留同一個歷史試次。Queue + No skill 選 queue-no-skill-1。queue-baseline 保留 Original fixture 和 fixture-baseline。miniPaint + No skill 選 h09。
- 九組匿名配對涵蓋三領域與三種畫面。揭曉前檢查可見文字、替代文字與圖片，揭曉後對照原始試次及圖源，各組同題同次、不同條件。測試投票只保存在臨時瀏覽器裡。代表畫面見 [miniPaint](pair-1440.jpg)、[收款](pair-390.jpg)、[受阻的錄音圖](blocked-320.jpg)。
- h32 的短手機 Blind 標示 step 5 blocked，圖片保留 Edit R03 與 End 10670。原始 observed.json 記錄當時的 step-5-blocked.png，公開圖源表與研究頁保存的第一張受阻圖名為 first-blocked.png。對照步驟、原始畫面和公開圖片，狀態吻合。SR12 另有通過的指定編輯流程。h08 的 SR02 則顯示 11/12、Needs repair。舊 AudioMass 顯示 10 unassessed，服務不可用保留 No task score。
- 對照第七輪 36 份公開 JSON、固定條件與逐項觀察。三題 × 四個條件 × 三次，432 項中 431 通過、1 失敗，720 項指定尺寸觀察中 719 通過、1 失敗。研究頁 36 次入口都能對上。要求模型 gpt-6.3-astra、推理 max，另保留各自回報與缺值。900 秒為目標，906 和 911 秒兩次也保留。h21 經過 886.419 秒、回報工作 882.419 秒。實際 token 與費用為 null，公開頁標示 Not supplied。
- h04 進入 Tandem 選 PAY-902，h32 進入 Field Notes 開啟 Edit R03，h03 進入完整 miniPaint 開啟 File 選單，見 Open、Export、Save As 與 Pin before。各次從 Results 實際點入 Task prompt 與 Raw observations。miniPaint 授權實體和頁面連結均使用 MIT-LICENSE.txt。
- fifth-f03 保留首次工具列操作後畫布失焦的說明與原始 12/12，另列 v29 corrected preview 和修正證據。用本機 Chrome HTTP 測試主機指向 loopback，從修正入口以選單 Open SVG、瀏覽器檔案選擇器開啟自製兩形狀檔，點圓形、選藍色固定色帶、按右方向鍵，再以 Save as SVG 下載。Python ElementTree 從磁碟獨立讀回，圓心 x 由 242 變 243，填色 #d44932 變 #007fff，半徑 40、y=100 和綠色矩形均保留。見 [輸入](two-shapes.svg)、[輸出](two-shapes-edited.svg) 與 [獨立解析](svg.json)。

## GitHub 實際點入結果

從本機公開頁兩次點入同組外部連結，結果一致。十次入口中三次回傳 200，七次回傳 404，後者涉及五個相異目標。十次入口的本機對應內容都有讀取。

| 目標 | HTTP |
| --- | --- |
| h04 與 h03 Original source、f03 Follow-up observation | 200 |
| 三個第七輪 Evaluation method，皆指向 protocol.json | 404 |
| h32 Original source、Blocked step details | 404 |
| 研究頁 miniPaint license，MIT-LICENSE.txt | 404 |
| f03 Repair evidence，independent-v29/review.md | 404 |

以 [第一次](links-first.json) 和 [重試](links.json) 的 href、最終網址、HTTP 狀態及頁面標題為準。

## 實際準備新 cohort

用 Run 的 Copy 讀取瀏覽器剪貼簿，僅將 run ID 與 cohort 改為本次專用值。實際執行三次 prepare，輸出均在 `.artifacts/arena/independent-arena-7-1797236828556-seventh-*`，狀態 prepared，split 為 public-practice。逐份核對 TASK.md、Skill 來源與指示、任務進入點和各自 judging/REVIEW.md。未開始模型建置或發布分數。

| 題目 | Skill | 交給建置者的材料 |
| --- | --- | --- |
| payment-match | productive-ui | TASK.md、ledger.json，預期建置 index.html |
| sound-regions | oil-ui | TASK.md、session.json、product/index.html |
| image-compare | no-skill | TASK.md、fixtures、完整 product/index.html |

原始剪貼簿、實際命令、標準輸出與 metadata 見 [commands.json](commands.json)。

## 首次紀錄與重現

初次操作先存 [preliminary.json](preliminary.json)，之後才讀來源。首輪三個視窗並行時在新頁選單隱藏期間讀到了 queue 和 no-skill，等到可見時正確。保留 [最小重試](empty-minimal-retry.json) 和 [可見後完整重驗](retry1.json)。第一次用 link 查找 miniPaint 的 File 超時，檢查實際角色為 menuitem 後成功。首次 SVG 在安全 loopback 走 File System Access，未收到 Playwright filechooser，另以映射 loopback 的 HTTP 測試主機使用程式內建的檔案輸入與下載。首次圖源核對假設檔名不變，改按研究保存的圖源表對照實際受阻畫面。見 [首次圖源紀錄](audit-first.json) 和 [交叉查核](audit.json)。

從 repo 根目錄重現。前兩個指令在本機啟動臨時 HTTP 與瀏覽器並於結束關閉。第三個指令會準備另一批專用 ID。

```sh
D=.artifacts/joint-iteration/arena-seventh-final-independent
node "$D/replay.cjs" flows discovery continuous links audit
node "$D/svg-smoke.cjs"
node "$D/replay.cjs" cli
```

