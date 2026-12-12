# 八項產品獨立操作審查

八項產品各三種尺寸，共 24 條核心流程均完成。首輪有兩項使用問題，分別影響教學與範例取得。Work 另做三種尺寸入口檢查。

## 需修正的體驗

### 1. area-studio　答題前先顯示答案（中）

匯入 sample.json，讓 B 向右八格，保留空白答案。畫面先顯示 Rectangle complete · 7 × 5 = 35 square units，再詢問原面積。學生可以照抄結果，削弱數格與推導面積的練習。拼合時只提示完成，答對後再顯示算式。

[area-studio/1440-before-guess.png](area-studio/1440-before-guess.png)、[area-studio/390-before-guess.png](area-studio/390-before-guess.png)、[area-studio/320-before-guess.png](area-studio/320-before-guess.png)

### 2. stillwork　首輪公開入口缺少重現 #1041 的示例（低）

以全新瀏覽器進 Work，查看 Stillwork Files，再進入應用與 Transfer。首輪為 New conversation，Work 只有 Brief、Source、License，Transfer 提供匯入匯出。訪客需自行取得範例工作區才能重現 #1041。空白工作區可正常建立新對話。Work 或 Transfer 可取得可匯入的範例工作區。作者其後新增了入口，修正驗收交下一輪。

[work/1440-controls.txt](work/1440-controls.txt)、[stillwork/320-start.png](stillwork/320-start.png)、[stillwork/1440-start.png](stillwork/1440-start.png)

## 方法與證據

以 Chrome 152.0.7977.82 無頭模式開啟本機 docs/，桌面 1440 × 900、觸控模擬 390 × 844 與 320 × 568。檔案轉移均使用不同瀏覽器環境。列印透過應用程式按鍵後，以 Chrome 輸出 A4 PDF 並抽取文字。先看實際產品及執行結果，再對照程式與說明。未採用作者測試或既有截圖計分。

各產品按實際用途、功能與資料、互動、首次體驗、跨尺寸、鍵盤觸控、復原、產品與安裝入口、證據、程式及文件十項檢視。Work 列集中記錄安裝入口，檢查到指令顯示。三種尺寸的同名證據以寬度為前綴。

從專案根目錄執行下列命令可在目前工作樹重跑。評審期間作者已開始修正，原始證據應保留在獨立資料夾。

~~~bash
E=.artifacts/joint-iteration/independent-products
node "$E/run.cjs" initial scope recall fieldwork release-queue stillwork subtitle-studio fairshare area-studio work
node "$E/run.cjs" probe
~~~

## Scope　報價與版本比較

空白新建後另開範例，Revise 分別測試選取既有選項與 Add item 新增 Photo retouching 450。兩條操作都由 USD 4,500 到 4,950，差額 +450。重載、跨環境匯入及兩版列印後，原版維持 4,500。

手機底部同時顯示原價、差額與修訂價。版本清單可切回原件。鍵盤 Enter 進入範例，手機點按修訂。

README 的 Revise 操作與 model.js 的版本關聯相符，兩份 PDF 可查明選用項目是否入價。

[plus-item.png](scope/320-plus-item.png) · [versions.png](scope/320-versions.png) · [versions.json](scope/1440-versions.json) · [original.pdf](scope/1440-original.pdf) · [revision.pdf](scope/1440-revision.pdf) · [added-item.pdf](scope/1440-added-item.pdf)

## Recall　複習、勘誤與移轉

以 french.csv 建立 French。le sentier 按 Got it，匯入修改後 CSV，選 Use CSV。預覽 0 新增、1 相同、1 衝突。更正為林中小徑後保留兩張卡、等級 1、複習日、到期日與佇列。重載及跨環境備份重匯結果相同。

互斥選項並排，320 寬也能看清新舊答案。鍵盤啟動匯入與手機觸控均成功。Again 在本輪重現，Undo 回到上一張。

model.js 將排程與待複習順序分開保存，README 指定從牌組名稱重匯，與畫面一致。

[conflict.png](recall/320-conflict.png) · [studied-deck.json](recall/1440-studied-deck.json) · [fixed-deck.json](recall/1440-fixed-deck.json) · [transferred.json](recall/1440-transferred.json) · [missed-again.png](recall/320-missed-again.png) · [undo-study.png](recall/320-undo-study.png)

## Loomlet　手環編織進度

Desert bloom 進入 Weave，Next row 設為 54 剩 407 顆，設為 34 剩 627 顆。Undo jump 復原 54 和 407。重新整理、離線開新頁和新環境匯入均保留。另在第 34 列匯出後跨環境還能復原到 54。

窄螢幕直接列出目前列、剩餘數與色碼。桌面用 Enter 送出 Go，手機點按。另測新建空白圖樣。

app.js 匯出 done 與 jumpFrom，與 README 的跨裝置復原說明一致。

[empty.png](fieldwork/320-empty.png) · [row34.png](fieldwork/320-row34.png) · [undo.png](fieldwork/320-undo.png) · [offline.png](fieldwork/320-offline.png) · [bloom.json](fieldwork/1440-bloom.json) · [restored.png](fieldwork/320-restored.png) · [at-34.json](fieldwork/1440-at-34.json) · [transfer-undo.png](fieldwork/320-transfer-undo.png)

## Release Queue　批次改派與交付

空搜尋後切到 Blocked，只選 REL-107、105，批次改為 Mina。Undo 還原 Alex、Nora，103 一直是 Mina，篩選仍是 Blocked。實際 CSV 是復原後三筆。再次改派後重載仍為三個 Mina。

兩筆已選與未選第三筆有可見 Saved 差異。以 Enter、Space 和觸控操作。手機 320 寬仍保留 Undo、CSV 及篩選。

app.js 依目前視圖決定 CSV 內容，負責人與視圖分別保存。此產品以實際下載 CSV 驗證交付。

[empty.png](release-queue/320-empty.png) · [assigned.png](release-queue/320-assigned.png) · [undo.png](release-queue/320-undo.png) · [releases.csv](release-queue/1440-releases.csv) · [saved.png](release-queue/320-saved.png)

## Stillwork　對話草稿與封存

從空白工作區的 Transfer 匯入 scripts/fixtures/stillwork-workspace.json。Leo Martin #1041 填草稿，切到 Documents 後回 Conversations，保留原對話和完整草稿。保存回覆、封存、Undo、重載與跨環境匯入後，回覆一筆，草稿清空。

手機以工作區選單切換，回復時捲到輸入處。桌面 Ctrl+Enter，手機 Save reply。首次啟動需另備範例檔，見問題 2。

demo.js 的空白狀態與移轉入口可實際操作。首輪入口欠缺可重現示例，後續另行驗收。

[start.png](stillwork/320-start.png) · [resumed.png](stillwork/320-resumed.png) · [reply.png](stillwork/320-reply.png) · [archived.png](stillwork/320-archived.png) · [undo.png](stillwork/320-undo.png) · [workspace.json](stillwork/1440-workspace.json) · [transfer.png](stillwork/320-transfer.png)

## Subtitle Studio　校時與播放器互通

先載入 sundown.webm 再載入 sundown.vtt。將第一段改為 0.700 至 2.900 秒及新文案。重載和 JSON 移轉後重新指定影片，匯出結果一致。另一個全新空白頁只用原生 video 和 track 讀取下載檔，解析四段。0.65 秒無字幕，1.2 和 2.85 秒顯示新第一段，3.3 秒顯示第二段。

鍵盤 ] 平移 100 ms、Ctrl+Z 復原、觸控 +100 ms。Shift+] 僅調起點至 0.610 秒。窄螢幕時間、文案與影片可連續操作。

model.js 以整數毫秒讀寫，README 的精調步幅與實際鍵盤操作一致。獨立播放器未調用產品解析程式。

[empty.png](subtitle-studio/320-empty.png) · [corrected.png](subtitle-studio/320-corrected.png) · [changed.vtt](subtitle-studio/1440-changed.vtt) · [project.json](subtitle-studio/1440-project.json) · [restored.vtt](subtitle-studio/1440-restored.vtt) · [native-0.65.png](subtitle-studio/320-native-0.65.png) · [native-1.2.png](subtitle-studio/320-native-1.2.png) · [native-2.85.png](subtitle-studio/320-native-2.85.png) · [native-3.3.png](subtitle-studio/320-native-3.3.png)

## Fairshare　個人、共同餐點與折扣

新建空帳單後另匯入 sample.json。CSV 由獨立 Python Decimal 檢查 7 列各自加總，以及四個金額欄的小計、折扣和合計。鴨肉按 2 比 1 分為 12.63 與 6.32。共享蛋糕 2.27、2.26、2.27。43.50 減 3.00，三人應付 13.87、12.88、13.75，共 40.50。

鍵盤和觸控調整折扣至 4.01，畫面指出少 1.01 並停用 CSV。Undo 復原。改菜名後重載、JSON 轉移再匯出的 CSV 僅變更菜名。

model.js 採整數分及餘數分配。verify_cents.py 獨立從下載 CSV 驗算，不讀產品函式。

[empty.png](fairshare/320-empty.png) · [imported.png](fairshare/320-imported.png) · [noodles.csv](fairshare/1440-noodles.csv) · [decimal.json](fairshare/1440-decimal.json) · [difference.png](fairshare/320-difference.png) · [receipt.json](fairshare/1440-receipt.json) · [transferred.csv](fairshare/1440-transferred.csv)

## Area Studio　動手切割與列印教材

空白平行四邊形由 (4,2) 至 (4,7) 實切，復原後匯入 sample.json。B 向右八格拼合。由 SVG 頂點獨立以鞋帶公式驗得 27.5 加 7.5 等於 35，外框 7 乘 5。答案 35 核對、重載、移轉和分開列印均成功。題目頁留白，解答頁有步驟與算式。

桌面聚焦畫布後 Enter、方向鍵及 Enter 切割，手機兩點觸控。未填答就公開等式，見問題 1。

原版 app.js 完成拼合時在結果區直接顯示算式，早於 Check。首輪證據保留修改前畫面。

[cut.png](area-studio/320-cut.png) · [undone.png](area-studio/320-undone.png) · [sample.png](area-studio/320-sample.png) · [before-guess.png](area-studio/320-before-guess.png) · [solved.png](area-studio/320-solved.png) · [solved.json](area-studio/1440-solved.json) · [question.pdf](area-studio/1440-question.pdf) · [solution.pdf](area-studio/1440-solution.pdf)

## Work　選擇產品與找到安裝頁

八個 Open app 連結皆命中指定路徑且在本機伺服器回傳 200。實測空搜尋、Stillwork 搜尋、Files 展開及 Get the skill 前往 /install/。

鍵盤 Enter 或手機觸控展開 Files，入口收在各專案內。安裝指令在三種尺寸皆可讀。

初次盤點保留原版入口清單。後續 Files 畫面已含作者新增的 Stillwork Sample，交另一位審查人驗收。

[start.png](work/320-start.png) · [empty.png](work/320-empty.png) · [files.png](work/320-files.png) · [installation.png](work/320-installation.png)
