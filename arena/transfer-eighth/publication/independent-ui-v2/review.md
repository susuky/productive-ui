# Arena 公開介面獨立複驗

**暫緩通過。** 版本 cb4ce6382f 的 Review history 會把空物件逐筆印成 `{}`。i08 與 i11 展開後各有 12 個空框、12 次指向同一目標的 Source。區塊高 1,407 CSS px，在 320 × 480 接近三個畫面。使用者捲到下一段才看得到預覽修正紀錄。

## 重現與影響

從 [研究頁](../../../../docs/arena/transfer-eighth-study.html) 的 Tool Loans 開啟 Oil UI Trial 1 或 No additional skill Trial 1，捲到 Task prompt 下方，展開 Review history。實際畫面見 [i08 短手機](images/320-i08-history-scope.jpg)、[i11 短手機](images/320-i11-Review.jpg)、[i11 桌面鍵盤](images/1440-i11-Review.jpg)。[初判](initial.md) 在查閱實作前保存。

| 檢查項目 | 實際結果 |
| --- | --- |
| 36 份公開結果資料 | 每份皆有空物件，432 筆中 414 筆為空，18 筆有內容 |
| 全部逐項皆空且無群組歷程 | i05、i08、i11、i26、i29、i35 |
| 實測 i08 和 i11 | 三尺寸均為 12 個空框，每份只有 1 個不同的來源網址 |
| 出現有用逐項紀錄的結果 | i07、i10、i13、i14、i17、i20、i32 |

根因在 `docs/arena/arena.js` 的 `renderHistory`。第 120 行的 `record` 排除 null、空字串和空陣列，空物件仍會被輸出。第 131 行依序傳入所有 `c.reviewHistory`，於是連沒有事件的檢查也生成帶有 Source 的說明區。建議略過空物件，保留所有非空逐項與群組紀錄及其直接來源。以 i07 的 CQ07、i10 的 CQ02 和 i14 的七項為正例。保留原本的原始觀察入口。完整分布及展開高度見 [scope.json](scope.json)。

## 操作結果

使用本機 `/productive-ui/` 靜態站及 Playwright Chromium 159.0.8154.6，語系 en-US，裝置比例 1。桌面 1440 × 900 走鍵盤，390 × 640 與 320 × 480 使用行動觸控情境。下拉選單以鍵盤方向鍵或 Playwright 選取原生選項，手機以 tap 開啟。歷程返回使用瀏覽器 Back，續行用 Tab。

| 驗收 | 結果與可重現證據 |
| --- | --- |
| 入口與試次 | 研究頁與 Results 有三題、四條件、各三次。三個 Original brief 的 Run this task 在三尺寸都到正確題目。由 i13 的 release 第 2 次、i33 的 candidate 第 3 次跨題，18 次回到 Results 的 run、條件、Repetition 一致。改條件後重載及新環境分享另 12 次一致。[試次記錄](trial-01.json) |
| 返回與焦點 | 標題、Open isolated preview、Task prompt 在每種尺寸各走一遍，9 次都回到原連結，藍色焦點框可見。下個 Tab 依次抵達首張桌面圖、Original source、Evaluation method。[操作與座標](focus-02.json) |
| 匿名比較 | 每部裝置選 In progress 並切到相應畫幅。未投票時經 Run 往返、重載和新環境開同一網址，共 9 次都保留兩張實際圖片的完整網址、順序、畫幅和狀態。New pair 三次都換組。各按一次 A 和 B 測試不同題目後 Reveal，再下載本機測試紀錄。三份匯出與實際圖序相符。這些選擇只用於驗收。[圖對與操作](blind-01.json) |
| 搜尋 | Cue Desk、Tool Loans、SQL Workspaces 和 Rehearsal cues、Tool lending、Sqlime workspaces 共 18 次都列出 Oil UI 和 Productive UI，含 release 與 candidate 的對應結果。[名稱及實際連結](evidence-01.json) |
| 來源和標籤 | i07、i33、i03、i10、i08、i11 的 18 個畫面均顯示 Requested model、Requested model settings 與 Original source。讀到 gpt-6.3-astra 和 max。63 個詳情區塊可展開，未發生頁面橫溢或 code 區塊橫向截斷。148 個不同網址均有本機待發布檔案或目錄，GitHub 目標依專案路徑核對。Build notes 和 Preview history 有可讀內容與直接來源，Review history 有上述缺陷。 |

## 實際執行準備指令

[五次 Copy 內容](navigation-02.json) 均與畫面相同。每個命令均在獨立暫存目錄實際執行，完整工作目錄使用後移除，保存檔案清單、命令輸出及原始 run.json。四種新條件的 model、modelSettings、seconds、inputTokens、outputTokens、totalTokens、costUSD 均為 null。未進行模型生成或評分。

| 條件 | 入口與實測 |
| --- | --- |
| [No skill](prepare-05-no-skill.json) | Cue Desk 的三份原始檔，24 筆 cue，無指南 |
| [Release](prepare-05-release.json) | Tool Loans 的七份原始檔，24 件工具、12 名會員、8 筆借用，68 份指南檔案 |
| [Candidate](prepare-05-candidate.json) | SQL Workspaces 的 60 份原始檔，SQLite 用唯讀模式開啟，含 people、workshops、bookings，並附 WASM。68 份指南檔案 |
| [Oil UI](prepare-05-oil-ui.json) | Tool Loans 的七份原始檔，88 份指南檔案 |
| [舊 Queue 指令](prepare-05-legacy.json) | 保留 productive-ui 原設定及 TASK.md、index.html，未指定 condition，未注入凍結指南 |

指南目錄均含 GUIDE.md 和 LICENSE，檔案數與對應凍結目錄相同。`scripts/arena-run.mjs` 在有指定條件的分支遞迴複製指南。Release 和 Candidate 各有獨立技能版本與本機 ID。使用 Copy 所得新建命令的 ID 尾數為 1，`docs/arena/arena.js` 第 266 行建構本機 ID，第 273 行另依現有 repetition 尋找已發布結果。已發布試次按研究頁和 Results 實測。

## 首輪觀察與修正過程

- 初探時 Python 環境未裝 Playwright，改用專案既有 Node Playwright。一次診斷字串的換行轉義錯誤在瀏覽器啟動前即結束。
- [navigation-01](navigation-01.json) 在初次 Results 尚未出現 Run 選單時按鈕未切換。頁尾先載入約 11 MiB 的 data.js，再載入 arena.js。以結果選單可見為操作起點後成功。第二次腳本把新命令的本機 ID 與已發布試次比較，留下 matches=false 的原始輸出。後續直接依研究頁實際連結和 Results 的 Repetition 核對。
- [focus-01](focus-01.json) 的本機伺服器漏發 application/wasm，造成 SQL 預覽兩次編譯錯誤。首次判讀還要求整張下一個圖片連結完全入鏡，並用跨行標題外框的中央空隙做點測。補妥 MIME，改為確認原焦點的各行文字與下一個連結位置、焦點框和實際可見區域，保留逐次截圖與量測。
- prepare-01、02、03 的隔離目錄依序漏帶 domain-protocol.json、confirmation/protocol.json、run.example.json。補上專案本來提供的檔案，prepare-04 與含原生輸入讀取的 prepare-05 均成功。一次執行器達同時程序上限，該命令未啟動，等待已啟動程序完成後再執行。
- [scope-01](scope-01.json) 第一次量測以部分文字比對，Review history 同時命中 Preview history。改為完整名稱，六次展開量測成功。

本輪固定來源，未改產品。主機沒有提供本次審查的實際模型、推理設定、代幣或費用，均記為 null。
