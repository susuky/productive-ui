# Phase 2 採用評估：Productive UI 352 — 封存

日期：2026-12-09。Reviewer：kanso-cold-353。候選：`docs/reviews/v08/skill-evolution-352/after` 的完整 60 檔套件。採用標準在讀取套件與九個替代方案前已封存於 ADOPTION-CRITERIA-SEALED.md。

## 結論

**我會把 Productive UI 設為主要 UI Skill，整體 90/100。現在不會移除全部九個替代方案：保留 Apple Design 作為 Apple 平台與文件編輯的專門審查入口。**

它最有價值的地方是把「好看的第一個畫面」推進到完整內容、實際修正、保存、返回與接收者能讀取的輸出。這次普通港口工作簡報已能產生可操作的產品、完整筆記與獨立離線交付。它的目前上限出現在日常細節：普通 Apple 編輯查詢選錯主題、手機圖軸初稿太小、示範成品的已保存修正沒有 Redo，以及攜帶畫面的狀態需讀取微小幾何差異才能判斷。

| 問題 | 答案 | 適配分數 | 最具體的依據與阻礙 |
|---|---|---:|---|
| 主要 UI Skill | **Yes** | **90/100** | 從普通需求選方向、完成內容與互動、修正、輸出及返回；首屏辨識與幾個普通操作邊界仍有扣分。 |
| 移除全部替代品，作唯一 Skill | **No** | **88/100** | 保留 Apple Design。普通 multiline text editing 查詢錯回兩個主題；專門的文件生命週期審查揭露 saved Undo 後沒有 Redo。 |
| 自主產品體驗工程師 | **Yes** | **91/100** | 沒有把配色、版型或一般架構決策交回使用者；完整實作、資料與交付都有操作證據。普通查詢修正、窄畫面字級與 saved Redo 還需收尾。 |
| 讓新手交付世界級產品體驗 | **No** | **84/100** | 封存的 Kanso 與 Soundings 首見 wow 都是 No；Soundings 初稿品牌符號與手機圖軸，以及已保存修正的 Redo，尚未達到整體精緻程度。 |
| 具有 100k-star 潛力 | **Yes** | **86/100** | 「把完整工作做完，並保留下一次工作的能力」有清楚的採用價值。現有示範首屏仍缺少立即記住的視覺特徵，普通路由與攜帶結果的解讀成本會降低傳播力。 |

五個適配分數分別回答各自的採用問題，不相加。它們依封存標準重視不同結果；全部逐項扣分保存在 PHASE2-SCORE-SEALED.json。100k 項評估目前的採用與展示力。

**Phase 1 維持原結果：Kanso 93/100；daily-use Yes、first-view wow No、novice world-class No。** 原第一印象、扣分、完整移轉與畫面證據沒有改寫。

## 100 分 rubric 與每項扣分

| 維度 | 得分 / 上限 | 逐項扣分 |
|---|---:|---|
| 產品結果與判斷 | 22/25 | −2：Soundings 初見清楚、協調，但沒有 wow；−1：初稿品牌字形看起來暫用，後來才以自己的 SVG 尺標統一。 |
| 新手自主性 | 17/20 | −2：普通 multiline text editing 查詢回到 context-menus / photo-editing；−1：指定 AppKit 後 implementation_route 為 null，進入 Text views 需另選已知主題。 |
| 實作與互動品質 | 18/20 | −1：390 寬的圖軸實際顯示約 7.85 CSS px；−1：本 reviewer 建立的 Soundings 在 Undo 已保存修正後缺少 Redo。 |
| 既有工作延續 | 15/15 | 完整筆記、原始段落、stable IDs、歷史、pending draft、返回與匯出比較通過；沿用 phase 1 的兩次真正空白安裝與原始附件 bytes 證據。 |
| 指令清晰與成本 | 9/10 | −1：capture 對兩個極小矩形值差異給 partial；完整值、焦點、選取與捲動一致，需要讀者自行判讀精確欄位。 |
| 生態適配與替代性 | 9/10 | −1：這次實例支持保留 Apple 專門審查入口；其他已需要的窄能力有主 Skill 的路線或獨立工具可接。 |
| **總計** | **90/100** | **沒有為達到分數修改凍結候選。** |

補充五題扣分：sole Skill −8 普通 Apple 查詢、−4 專門生命週期覆核揭露的缺口；自主工程師 −3 查詢、−3 saved Redo、−2 初稿手機圖軸、−1 capture 解讀；novice world-class −6 首見、−3 品牌符號、−3 圖軸、−4 saved Redo；100k 潛力 −8 第一眼展示、−3 普通 Apple 路由、−3 攜帶結果解讀。

## 評估材料與操作範圍

先完成並封存冷 Kanso 評估，再讀 phase 2 中立入口與完整 Skill。60 個檔案全部開啟，主指令及 28 個 reference chapters 讀取全文；腳本檢查介面與相關實作，capture、Apple lookup、diagram workspace 等路線另讀全文；四個資料集完整解析並檢視條目。各檔閱讀與執行深度在 PACKAGE-READ-COVERAGE.md，原始紀錄在 review-source-ledger.json。

沒有開啟 352 root README、benchmark、source diff、其他 review 分數或個別實作診斷。套件內連到舊案例的連結沒有跟進。九個替代方案使用官方 repository/API 與對應 Skill 文件；實際執行深度逐項記錄在下表。

這批證據包含一個完整冷產品評估、一個依普通 brief 自主建構的 Soundings、九個官方工作流程比較，以及 Modern、Impeccable、UI Pro Max、Diagram Design、Apple Design 的窄實例。視覺偏好由這位 reviewer 判斷；操作與完整值比較保留原輸出。沒有額外的匿名人類偏好試驗或九套同模型完整生成賽事。

## 實際新工作：Soundings

中立 brief 要求港口團隊看當日水位、讀完整 field notes、修正目前筆記、返回、匯出，並把正在閱讀的畫面帶到離線環境，最後給 WinUI 團隊交接。唯一資料輸入是原來的 input.json；沒有閱讀提供方 demo 實作或畫面。

我選用有測量尺意義的獨立讀值標記，沒有把三筆量測畫成未提供的連續水位曲線。以暖紙、深綠文字、清楚的數值和完整旁欄筆記建立方向。兩個實際可操作方案如下：

- A：量測圖與完整單欄筆記並列。選取由黃銅色外圈與讀值列共同表示。
- B：先看大數字 ledger，再讀較寬的雙欄筆記。

兩者以同內容在 1440 × 1000 觀看並操作；B 選擇晚間、開啟編輯、原值 Save，完整比較一致。縮圖同列也已實際觀看：A 的量測關係和選取更容易辨識，單欄雙語段落更自然，因此選 A。對應 01、02 與 19-thumbnail-comparison.jpg。

### 已完成的核心路徑

1. 讀完整 06:10、12:35、18:55 筆記；保留原換行與中文字。
2. 在 06:10 寫入有內容的雙語交班補記；原生欄位 Undo 回原文、Redo 回完整補記。
3. Save、切換觀測、返回與 reload；匯出的完整資料與當前值一致，未編輯的兩筆完全相等，原筆記留在歷史。
4. 在 12:35 寫 pending follow-up，選別筆再回來，reload 後仍是完整同稿。
5. 以 320、390、1440、兩種 200% 文字放大，以及實際 Chrome 200% zoom，查看筆記與操作 Save。
6. 中途重定向量測 marker 動畫；切換 reduced motion 後等待兩個 frame，動畫歸零且所選完整筆記立即正確。
7. 保存完整原生 JSON，做專門 Undo/Redo 審查，再由 UI 恢復原修正並新增 evening pending；最終完整資料與預期逐項相等。

核心結果在 journey-checks.json，共 11 個具體結果為 true。最終 final-data-continuity.json 記錄完整三筆記錄一致、evening draft 一致、原筆記存在歷史，沒有把缺少 Redo 的觀察擦掉。

## 七類品質證據分開判斷

| 面向 | 實際觀察 | 證據 |
|---|---|---|
| 主觀美學 | 初見綠紙與雙欄工作區協調、可用；品牌字形暫用感、整體未達 wow。第一印象先封存，後續修正不覆寫。 | FIRST-OWN-EXAMPLE-SEALED.md；01、02、19 畫面 |
| 視覺辨識 | 三個實際值與選取一眼可比較，Edit 在閱讀邊緣；A 比 B 更能看出量測關係。 | 01、02、19；實際選取三筆 |
| 任務完成 | 寫入雙語新內容、原生欄位 Undo/Redo、Save、返回、reload、完整原生匯出都完成。 | journey-checks.json |
| 互動可靠 | 動畫可從當前 painted transform 重定向；reduced motion 停止；已保存修正 Undo 有效，後續 Redo 缺口保留。 | motion.json、apple-review-operated.json |
| 資訊架構 | 日期、三筆量測與完整所選筆記在同一工作面；B 的跨欄閱讀較弱；沒有為每個次要動作新增獨立列。 | 01、02、03 |
| 手機與放大閱讀 | 320、390 沒有頁面橫溢出；實際原生 200% 可編修保存；初稿 SVG 字縮到 7.85 px，修正後約 15.70 px。 | widths.json、text-enlargement.json、native-zoom-qualified.json、04–10、15–17 |
| 完整資料延續 | 三筆全文、原本段落、歷史及 pending 逐值比較；離線攜帶完整 pending、focus、selection、scroll 一致。Phase 1 原始附件 bytes、兩次完整移轉另有封存。 | final-data-continuity.json、portable-cold-observed.json；phase 1 complete comparisons |

Native zoom 的實際 CSS viewport 是 720 × 500、devicePixelRatio 2，原始 browser viewport 1440 × 1000。text-only enlargement 的 root 與 fixed-root 兩種模式也分開保存。第一張原生 zoom 編輯截圖是空白，原檔 11 保留；用相同來源、內容、zoom 取得的 browser-native CDP 截圖 15 清楚顯示完整 editor 及 Save/Cancel，完整保存比較通過。

## 攜帶畫面：內容完整，兩個幾何值不同

原始 `captureDesign` 只執行一次，未修改 helper，也未為改變狀態重跑。

| 欄位 | 來源值 | 輸出值 |
|---|---:|---:|
| nodes.35.rect.width | 12.194778442382812 | 12.194793701171875 |
| nodes.43.rect.x | 400.509033203125 | 400.5091552734375 |

原報告為 status partial、verification different；offline true，failed=[]、warnings=[]，replay 為 replayed。完整 form value、focus、selection、scroll、native top layer、backdrop 對照沒有差異。

之後另做真正 cold recipient replay：關閉整個自有 browser process 與所有自有 server，確認 ports 無 listener；用新 profile 重啟 browser，第一次 file 導航前已設 offline。畫面實際觀看，全文一致，focus=note-editor，selection=83..126，scrollTop=53，window scroll=0,0。此步保留原 capture 狀態，沒有覆寫 partial。

原碼：`.artifacts/kanso-cold-353/phase2/harbour-original/`。
攜帶四件套：`.artifacts/kanso-cold-353/phase2/portable-note/{screen.html,screen.png,DESIGN.md,capture.json}`。
證據：capture-invocation-result.json、capture-shutdown-proof.json、portable-before-first-navigation.json、portable-cold-observed.json、12-portable-offline-first-open.jpg。

這裡扣的是精確報告的解讀成本。完整業務內容、焦點與捲動判斷維持通過；幾何判斷保留原差異。

## 九個替代方案：採用判斷與實際深度

官方資料於 2026-12-09 直接取得。完整官方 archive、metadata 與固定來源 revision 均保存在 own phase2/official 與對應 evidence。版本表緊接在後。

| 方案 | 實際閱讀與窄操作 | 本次採用判斷 |
|---|---|---|
| [Modern Web Guidance](https://github.com/googlechrome/modern-web-guidance) | 讀主入口與官方 guide 流程；實際用已有 CLI 1.0.3 搜尋 autosize multiline textarea、讀取 field-sizing guide。套用在自己的 Soundings，390 寬保留全文，editor 隨內容增長至上限後內捲動，Save 原值一致。 | 使用其維護的現代 Web 指引；主 Skill 已提供按需路線，可移除另一個常駐 design Skill。官方 source package 為 1.0.4，實際 CLI 1.0.3 明列。 |
| [Stitch Skills](https://github.com/google-labs-code/stitch-skills) | 讀官方 README 與完整 code-to-design 工作流程、v1/v2 上傳與 canvas 協定。主 Skill 本地 capture 實際跑過，保留 partial。 | 這次任務沒有 provider 工作需要，可移除常駐套件。Stitch 遠端操作為 0；沒有把官方頁面記成親自操作 provider。 |
| [Jakub Krehel Skills](https://github.com/jakubkrehel/skills) | 閱讀主入口與 better-interface 的七類診斷、嚴重度與 320/200% 規則；比較 Typography、motion、change review 的工作界線。 | 精準 review 與 motion 有價值；本次主 Skill 的實際窄尺寸與重定向路線已涵蓋需要，沒有出現需保留常駐套件的額外任務收益。此項是來源與流程比較。 |
| [Taste Skill](https://github.com/Leonxlnx/taste-skill) | 讀 2.5.1 主 Skill 的網站、影像、hero、motion 與 page-plan 規則。 | 適合視覺宣傳網站的主張清楚；港口全文工作面以量測和修正為主，這次不保留其常駐啟用。未執行另一套完整網站生成。 |
| [Impeccable](https://github.com/pbakaus/impeccable) | 讀完整主 Skill、critique rubric 與 craft floor；對 Soundings 做具體窄 critique，將品牌字形改成同風格 SVG、把手機軸字修到實際可讀。 | 可作按需批評工具；這兩個問題在自己的首次觀看就已被注意，沒有把它們歸成唯一由 Impeccable 才發現。主 Skill 有 maintained source-audit 路線，本次不保留第二套常駐入口。沒有執行 Impeccable binary/live workbench。 |
| [UI UX Pro Max](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill) | 讀當前 Skill 與 catalog；實際執行 WinUI multiline keyboard focus 與 UX focus not obscured。返回原生鍵盤、ContentDialog 與焦點規則。 | 主 Skill 的 WinUI 路線另含 XamlRoot、BackRequested/Frame，已能交付此次需要；不保留常駐套件。詳見 WINUI-HANDOFF.md。 |
| [Hallmark](https://github.com/Nutlope/hallmark) | 讀 2.0.0 主入口、主題/照片能力與強烈的頁面構成規則，包括約 80 words/screen 的規範。 | 主 Skill 已有主題/照片取得與 materialize 路線；完整 field notes 應按工作內容組織。本次不保留常駐 Hallmark，也沒有另跑 Hallmark CLI。 |
| [Diagram Design](https://github.com/cathrynlavery/diagram-design) | 讀主入口、flowchart、profile/style/export 指引；建立同品牌交班圖，實際 export_svg.py --system-fonts、verify_geometry.py 0 findings。HTML 與離線 standalone SVG 都實際開啟，10 個完整標籤一致。另實際跑主 Skill prepare，取得 54 型 catalog 與 22 個選用工作檔。 | 維護的製圖工具很有用。主 Skill 的 prepare 路線已實際取得它們，因此可移除另一個常駐 Skill，沿主路線保留工具能力。 |
| [Apple Design](https://github.com/dickwu/apple-design-skill) | 讀主 Skill 與 Text views / Entering data / Undo and redo；對同一 saved correction 執行 Undo、Redo，原文回復而修正無法 Redo，之後從 UI 完整恢復工作。 | **保留**，作 Apple 平台及完整文件生命週期的專門檢查入口。普通查詢錯主題與此窄審查是當前具體理由。詳見 APPLE-NARROW-REVIEW.md。 |

這是採用組合建議，未實際解除安裝任何工具。保留的 Apple 專門路線有真實操作；其餘 CLI/reference 可由主 Skill 的按需工作流程使用。沒有新增登入、驗證、額外資料防禦層或檔案雜湊機制。

### 固定官方來源版本

| 官方 repository | 取得的原生 revision |
|---|---|
| googlechrome/modern-web-guidance | 583b65a74d801452949eee62242c1e432b804b1e |
| google-labs-code/stitch-skills | 7a82e1be1659aa5c1f3d99fdb5b4b34f4664e71a |
| jakubkrehel/skills | 185cb53a3035d48212cb9b553770400c89e249f3 |
| Leonxlnx/taste-skill | 952435f63acece7d2fcb4b4d3c1786c1c43603e0 |
| pbakaus/impeccable | c29671555913125836585775f5a4da2808bbb426 |
| nextlevelbuilder/ui-ux-pro-max-skill | 9ea32acb021f2a8cc1389cc941f9219c75d16e8e |
| Nutlope/hallmark | 04977e15f3dfd6ee4b74c887dac3eb52665d6c92 |
| cathrynlavery/diagram-design | 28471cd234817497e551aac4bbbdd4120ea800ef |
| dickwu/apple-design-skill | f3379aca87f2c25ce934a121aefc7c1d2e8b0cdb |

各 revision 是官方來源原有標籤；沒有生成新的 hash/checksum/fingerprint。source path、archive path、取得時間與 license 在 review-source-ledger.json。

## 原始失敗與工具誤操作

| 原始事件 | 分類與後續 |
|---|---|
| Capture partial，兩個極小 rect 差異 | 候選 helper 的實際結果；原值、原碼與輸出保留。只做獨立 cold recipient 讀回，不重跑改分。 |
| 普通 Apple 查詢回到 context menus / photo editing | 候選路由的實際結果；一次 explicit text-views 補充另存。 |
| Saved correction Undo 後缺少 Redo | reviewer 建立的 Soundings 應用結果；文字欄位的原生 Undo/Redo 已通過。工作從 UI 恢復，原失敗保留。 |
| materialize 使用未支援 density=working | reviewer 輸入誤用；讀文件後改用 compact。沒有算候選缺陷。 |
| 讀取 tokens.css，實際檔名為 design-system.css | reviewer 檔名誤用；原錯誤保留。 |
| 長 write_stdin 被參數長度拒絕 | 工具呼叫未執行；改用 write_file 建檔後沿同一 controller 繼續。 |
| 現代 Web repo archive 找不到 package 宣告的 bin | 保留原嘗試；使用已安裝的 1.0.3 CLI 複本，與 source package 1.0.4 分開標示。 |
| standalone SVG 套用了讀 body 的截圖 helper | SVG 沒有 body，timeout 保留；改以 svg text 讀取，原圖及後續正確讀回均保存。 |
| 首次 native 200% editor screenshot 空白 | 影像採集失敗保留於 11；同內容、同 zoom，以 browser-native CDP 完成 qualified 15。 |
| reduced motion 事件切換當下仍有一個 animation | 保留即時觀察；兩個 frame 後 0、最終所選內容一致。 |
| 過大的 source metadata 顯示被工具截斷 | 報告採明確欄位與原始已保存 metadata，不對 UI 或候選扣分。 |

完整輸入與結果都在 evidence/v08/kanso-cold-353/controller-requests.jsonl、controller-results.jsonl，沒有以後續成功覆寫首次事件。

## 完整交付與清理

| 內容 | 路徑 |
|---|---|
| 封存分數 | docs/reviews/v08/kanso-cold-353/phase2/PHASE2-SCORE-SEALED.json |
| 原始普通 brief 與第一眼 | phase2/BRIEF-AND-DIRECTION.md、FIRST-OWN-EXAMPLE-SEALED.md |
| 完整原碼（capture 當時） | .artifacts/kanso-cold-353/phase2/harbour-original/ |
| 自己的後續窄修正副本 | .artifacts/kanso-cold-353/phase2/harbour/ |
| 最終完整工作與 pending | .artifacts/kanso-cold-353/phase2/final-full-day-with-pending.json |
| 原 capture 四件套 | .artifacts/kanso-cold-353/phase2/portable-note/ |
| 可編輯交班圖與 SVG | .artifacts/kanso-cold-353/phase2/handover.html、handover.svg |
| 精確執行與重播方式 | phase2/REPRODUCE.md、controller-requests.jsonl |
| 官方比較來源 | .artifacts/kanso-cold-353/phase2/official/ |
| 清理證據 | evidence/v08/kanso-cold-353/phase2/phase2-cleanup-proof.json |

2026-12-09 04:43:17 UTC，已關閉自有 Chromium、server PID 1064320、Xvfb PID 888035。先前追蹤的整個 process tree 無 survivor；26840–26859 無 listener；/tmp/.X11-unix/X353 不存在。正式 Kanso/Atlas 路徑保持唯讀，沒有 Git stage/commit/push，沒有操作 shared19544、PID3307356 或 tasks176/177。既有單一 JSONL controller 將在報告寫完後 EOF 並 drain，結果另存 controller-completion.json。
