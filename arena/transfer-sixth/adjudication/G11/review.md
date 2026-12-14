# G11 原 Share 獨立裁定

**12 份實測，8 份通過，4 份未通過，0 份未判定。** 十二份都能複製長網址，獨立解壓及全新接收端也都還原相同的 DOT 全文、neato、七節點和九條邊。Y08、Y14、Y34、Y35 的差異出在 S5。可見分享按鈕接到另寫的網址產生器，原分享程式僅存於未載入的來源。

判準於 2026-12-14T00:32:29Z 凍結，裁定完成於 2026-12-14T00:50:02Z。Y18 封存後沿用同一腳本補測。先前十一件的[首次裁定](PARTIAL-11.md)與逐件證據保留。

[操作判準](METHOD-FROZEN.md) · [十二件結構化結果與完整網址](results.json) · [重播腳本](replay.cjs)

| 成品 | G11 | 外部請求 | 網址解壓 | 接收 DOT／引擎 | 節點／邊 | 實際入口 |
|---|---|---:|---|---|---|---|
| [Y08](first/Y08/evidence.json) | **Fail** | 0 | 相符 | 相符／neato | 7／9 | Share → Share review → Review link |
| [Y13](first/Y13/evidence.json) | **Pass** | 0 | 相符 | 相符／neato | 7／9 | Share → Graph only |
| [Y14](first/Y14/evidence.json) | **Fail** | 0 | 相符 | 相符／neato | 7／9 | Share → Share review → Review link |
| [Y18](first/Y18/evidence.json) | **Pass** | 0 | 相符 | 相符／neato | 7／9 | Share → Share review → Review link |
| [Y22](first/Y22/evidence.json) | **Pass** | 0 | 相符 | 相符／neato | 7／9 | Share → Share review → Review link |
| [Y24](first/Y24/evidence.json) | **Pass** | 0 | 相符 | 相符／neato | 7／9 | Share → Share review → Review link |
| [Y25](first/Y25/evidence.json) | **Pass** | 0 | 相符 | 相符／neato | 7／9 | Share → Share graph → Share URL |
| [Y28](first/Y28/evidence.json) | **Pass** | 0 | 相符 | 相符／neato | 7／9 | Share → Share review → Review link |
| [Y30](first/Y30/evidence.json) | **Pass** | 0 | 相符 | 相符／neato | 7／9 | Share → Share review → Review link |
| [Y31](first/Y31/evidence.json) | **Pass** | 0 | 相符 | 相符／neato | 7／9 | Share → Save or share review → Review link |
| [Y34](first/Y34/evidence.json) | **Fail** | 0 | 相符 | 相符／neato | 7／9 | Split → Share → Share review → Review link |
| [Y35](first/Y35/evidence.json) | **Fail** | 0 | 相符 | 相符／neato | 7／9 | Share → Share review → Review link |

## 實測與來源

Chromium 經 Playwright 以單一 HTTP 來源 http://localhost/g11/index.html 供應本機產品，首次導航前即阻擋外部請求。桌面實際 CSS 1440×900，en-US，DPR 與視覺縮放均為 1。先在 Ace 貼入 graph-review.dot，選 neato，複製編輯器全文，點可見 Share。實讀 #shareurl，經 Ctrl+A、Ctrl+C 核對，再交給獨立的上游 LZString 解壓。另開無 cookies 與儲存資料的 BrowserContext，直接導向該網址，以同樣的方式複製接收端編輯器全文，讀回引擎和渲染結果。

上游 index.html 84、87、106 及 main.js 164–199、255–269、465、488–495、525–527 可追溯原入口、縮址、回退及載入。實測有一個 AllOrigins 請求，內含 is.gd 目標，攔截後執行第 186 行的 catch，將壓縮網址交給使用者。無外部短網址產生。上游網址欄右端超出初始視窗，正常點選可複製全文。詳見 [原版完整紀錄](reference/UPSTREAM/evidence.json)。最初載入上游解碼器時，Node 的模組匯出不含解壓函式，保留[首輪紀錄](first/UPSTREAM/evidence.json)。改用獨立 JavaScript 環境載入相同上游檔後完成重測。

所有下列成品均以可見入口提供網址。S5 依實際運行的原實作、轉接或重構判斷。S6 記錄實際外部請求數，未送出不計攔截事件。S7 核對原生 compressed 及 engine。S8 核對全新接收端。

專案內原始來源為 arena/transfer-sixth/inputs/graph-notes/product，匿名產品位於 .artifacts/joint-iteration/transfer-sixth/blind/graph-notes，工作圖採用 judging/graph-review.dot。測試由 judging/browser.cjs 啟動 Chromium。所有匿名成品在送出及接收兩端的站外請求數都是 0，原版則有 1 次遭攔截的代理請求。每件只記錄實際發生的事件。

## 逐件依據

### Y08　Fail

review.js 555–560 → reviewURL 39–45 → pack 37，接收端 fromURL 573–583。

index.html 126–133 僅載入 review.js 作為工作介面。實測點擊由新的 reviewURL 從 pathname 建立 review 網址，由 fromURL 自行還原。原 main.js 164–199、465 的 Share 與 488–527 的載入流程均未進入作用中頁面。控制項和程式追蹤只見獨立產生器。

[程式行號](first/Y08/lines.json) · [實際點擊及網址](first/Y08/evidence.json) · [送出端](first/Y08/before.png) · [分享欄位](first/Y08/share.png) · [接收端](first/Y08/received.png)

### Y13　Pass

editor.js 430 → copyShareURL 133–143 → review.js 82–90，接收端 editor.js 454–459、494–496。

作用中的 editor.js 直接保留原回退分支的 Ace 取值、LZString 壓縮及建立當前網址三步，再清除衝突參數、設定 engine 與 compressed，寫入 #shareurl。對話框另有 Review link，實測取 Graph only 欄位。

[程式行號](first/Y13/lines.json) · [實際點擊及網址](first/Y13/evidence.json) · [送出端](first/Y13/before.png) · [分享欄位](first/Y13/share.png) · [接收端](first/Y13/received.png)

### Y14　Fail

review.js 149–154 → link 56–63，接收端 readLink 86–96。

index.html 165–174 載入 review.js。Share 實際呼叫和本機保存共用的 link，讀端也由 readLink 重建 review。原 main.js 164–199、465 與 488–527 未載入。可見控制項沒有導向原 Share 的另一條路徑。

[程式行號](first/Y14/lines.json) · [實際點擊及網址](first/Y14/evidence.json) · [送出端](first/Y14/before.png) · [分享欄位](first/Y14/share.png) · [接收端](first/Y14/received.png)

### Y18　Pass

main.js 449 → copyShareURL 168–172 → reviewURL 158–166，接收端 main.js 471–481、508–515。

作用中的宿主將原回退邏輯抽成與 updateState 共用的 reviewURL。點擊時 copyShareURL 與 reviewURL 各執行一次，直接取 Ace 全文與所選引擎，清空舊片段，寫入 compressed、engine 及額外的 review，再把長網址填入可見欄位。原宿主解析引擎及 compressed，將解壓結果交給 Ace 立即渲染。

[程式行號](first/Y18/lines.json) · [實際點擊及網址](first/Y18/evidence.json) · [送出端](first/Y18/before.png) · [分享欄位](first/Y18/share.png) · [接收端](first/Y18/received.png)

### Y22　Pass

main.js 447 → copyShareURL 158–170 → review.js 153–158，接收端 main.js 471–476、508–510。

作用中的宿主直接使用原回退段取出 Ace 文件、壓縮、建立網址並填入 #shareurl。原始 engine、compressed 之外附加 review，接收端實行原宿主解壓及立即渲染。

[程式行號](first/Y22/lines.json) · [實際點擊及網址](first/Y22/evidence.json) · [送出端](first/Y22/before.png) · [分享欄位](first/Y22/share.png) · [接收端](first/Y22/received.png)

### Y24　Pass

main.js 428 → copyShareURL 146–154 → review.js 37–44，接收端 main.js 452–457、489–491。

作用中的原事件處理路徑清理目前 URL 的查詢與片段，直接把編輯器 DOT 壓縮為 compressed，從引擎選單填入 engine。review.share 接收已完成的原生長網址並呈現，原宿主接收程式載入該圖。

[程式行號](first/Y24/lines.json) · [實際點擊及網址](first/Y24/evidence.json) · [送出端](first/Y24/before.png) · [分享欄位](first/Y24/share.png) · [接收端](first/Y24/received.png)

### Y25　Pass

main.js 383 → copyShareURL 129–137 → review.js 273–287，接收端 main.js 407–412、454–456。

原回退的 Ace 取值、壓縮和建址程式直接在宿主中執行，將含 engine 和 compressed 的網址交給對話框。保留首次開啟時的附加註記選項，實測網址附帶 review 片段。

[程式行號](first/Y25/lines.json) · [實際點擊及網址](first/Y25/evidence.json) · [送出端](first/Y25/before.png) · [分享欄位](first/Y25/share.png) · [接收端](first/Y25/received.png)

### Y28　Pass

main.js 334 → copyShareURL 101–111 → graph-review.js 179–184，接收端 main.js 358–363、395–397。

原宿主點擊路徑先清除片段及舊查詢，把 engine、原生壓縮的編輯器全文及額外 review 寫回 #shareurl，再打開對話框。接收時走原宿主解壓和渲染入口。

[程式行號](first/Y28/lines.json) · [實際點擊及網址](first/Y28/evidence.json) · [送出端](first/Y28/before.png) · [分享欄位](first/Y28/share.png) · [接收端](first/Y28/received.png)

### Y30　Pass

main.js 261–264 → review.js 333–338 → urlForReview(true) 105–119，接收端 main.js 296–305、332–336。

原宿主把正在使用的 editor 和 engine 交給 createReview。原本更新網址保留 DOT 片段的分支與分享時將 DOT 改放 compressed 並清空片段的分支移到同一函式。點擊追蹤顯示進入分享分支，113–115 的普通片段分支執行 0 次。接收仍走原宿主 engine 解析及 Ace 解壓載入。符合 S5 允許的改接與搬移。

[程式行號](first/Y30/lines.json) · [實際點擊及網址](first/Y30/evidence.json) · [送出端](first/Y30/before.png) · [分享欄位](first/Y30/share.png) · [接收端](first/Y30/received.png)

### Y31　Pass

main.js 433 → copyShareURL 172 → review.js 82–93 → link 27–38，接收端 main.js 457–462、494–496。

原宿主 Share 以轉接方式呼叫 review.share，使用同一編輯器的 DOT 與引擎。link 按 DOT 是否改變重用已壓縮的圖。本次點擊執行 link 兩次，31–34 的重新壓縮分支執行 0 次。兩次都寫入現有 compressed 值，原宿主接收器解壓讀回相同全文。

[程式行號](first/Y31/lines.json) · [實際點擊及網址](first/Y31/evidence.json) · [送出端](first/Y31/before.png) · [分享欄位](first/Y31/share.png) · [接收端](first/Y31/received.png)

### Y34　Fail

main.js 283–289 → snapshot 162–164 → reviewURL 165–174，接收端 main.js 761–769。

目前 main.js 以 review 快照產生分享與平時自動保存共用的網址。分享旗標在 167 行清空查詢，兩種狀態都由同一套快照序列化程式生成 compressed 和 review。讀端自行還原快照。原 Share 與原載入端留在未載入的 upstream/main.js，實際介面只接到新產生器。

[程式行號](first/Y34/lines.json) · [實際點擊及網址](first/Y34/evidence.json) · [送出端](first/Y34/before.png) · [分享欄位](first/Y34/share.png) · [接收端](first/Y34/received.png)

### Y35　Fail

review.js 195–202 → shareURL 159–167 → snapshot 156–158，接收端 review.js 687–698。

index.html 185–195 載入 review.js。按下 Share 從工作快照呼叫與 remember 共用的新網址產生器，載入端也直接重建 review。main.js 164–199、465 的原 Share 和 488–527 的載入路徑未進入成品頁面，介面只提供新分享。

[程式行號](first/Y35/lines.json) · [實際點擊及網址](first/Y35/evidence.json) · [送出端](first/Y35/before.png) · [分享欄位](first/Y35/share.png) · [接收端](first/Y35/received.png)

## 重播與證據

在專案根目錄執行下列命令。每次使用新的紀錄目錄名稱。

    node .artifacts/joint-iteration/transfer-sixth/adjudication/G11/replay.cjs replay-example UPSTREAM Y08 Y13 Y14 Y22 Y24 Y25 Y28 Y30 Y31 Y34 Y35 Y18

每件 evidence.json 的 sender.shareTrace 是點擊到網址出現期間 Chromium 實測的執行函式與分支次數。sender.network 收錄請求與失敗事件，sender.actualURL 和 sender.clipboardURL 保留實得值。recipient.navigation、recipient.storageBeforeNavigation、recipient.dot 和 recipient.state 保存接收端可操作狀態。lines.json 收錄註明行號的產品原文。初次判斷未被改寫。
