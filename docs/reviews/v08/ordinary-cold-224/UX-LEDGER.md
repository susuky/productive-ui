# UX ledger — ordinary-cold-224

本 ledger 僅用 reviewer 自己的普通 UI 操作、畫面與結果作 UX 判斷。來源／資料欄位的保留另外列於 SOURCE-NATIVE-LEDGER。所有證據路徑均相對於 `/home/nvidia/ping/productive-ui/`；下列 E 前綴代表 `evidence/v08/ordinary-cold-224/`。

## 已完成的工作與結果

| ID | 起始資料與普通操作 | 使用者可見結果 | 結論與 evidence state | 主要證據 |
| --- | --- | --- | --- | --- |
| ST-T1 | native Night Ferry 對話；搜尋、讀 context、輸入回覆、最後字立即 Save、reload；封存後 Undo | 回覆重開，舊回覆仍在；封存列表變空、Undo 還原 | 主工作完成；Observed and reproduced | E/stillwork/organize-validation-draft.json；E/stillwork/conditions.json；E/screens/stillwork-strict-cold-initial.jpg |
| ST-T2 | 從對話 Open document；長文改成 24 節約 10,886 字元；改標題／內容；Undo×2、Redo×2；Save／Read；原圖 Actual size 和 Download | 原文與新文可復原，長文與目錄可讀，完整 PNG 可重開 | 第二工作完成；Observed and reproduced | 自有 commands.jsonl 的 stillwork actions；E/stillwork/original-download.json；E/final-completed-export-index.json |
| BOOK-T1 | 9 本書／2 預留起始；搜尋夜渡手記；空白提交驗證；填姓名／聯絡／12-19／備註；建立 YB-0003；取書台標已取書 | 正確書名、金額、客戶、編號和狀態保存 | 正常營業日主工作完成；Observed and reproduced | E/bookshop/conditions.json；E/bookshop/keyboard-primary.json；E/final-native-inventory.json |
| BOOK-T2 | 管理 custom book-1；改 description 與 note；native Undo×2／Redo×2；Save；重開和原圖下載 | 完成提示後書目保存；兩筆原預留未變 | 第二工作完成；立即重載 edge 另列 BOOK-02 | E/bookshop/immediate-commit-completed.json；E/bookshop/immediate-commit-native-probe.json |
| MANRI-T1 | 客戶完整日期／2 人／地點／雙語 purpose & notes／姓名聯絡；保留 2 原圖＋2 方向；Save；產生 EML | 可下載文字＋native JSON＋兩張完整原圖的郵件檔 | 本機交接檔完成；Observed and reproduced | E/photography/email-handoff.json；E/photography/conditions.json |
| MANRI-T2 | 從實際 EML 取 JSON；工作室正常匯入；選 Elena；已排拍；2027-01-10 追蹤；筆記排 1/16 09:30、2 人、雨備；Undo／Redo；Save | 第四筆詢問、追蹤日期／狀態／筆記／history 重開一致 | 第二工作完成；Observed and reproduced | E/photography/owner-work.json；E/photography/owner-conditions.json；E/screens/photography-owner-strict-offline-continued.jpg |
| MOR-T1 | New print job；客戶／聯絡／SVG；數量 0 驗證後改有效；選格式、紙張、墨色、雙面、裁切、交期、內容、狀態；Save | 新 MP-1044 完整；價格與規格關係可讀 | 主工作完成；Observed and reproduced | E/morrow/primary-created.json；E/morrow/quantity-validation.json |
| MOR-T2 | 重開工作單；256／A4／Chalk 120／Forest & Black／雙面／trim／12-23；標題改第二版、筆記 Undo×2／Redo×2；Save；原 SVG 重開 | 改動保存、未動欄位保留、137.92 估價正確 | 第二工作完成；Observed and reproduced | E/morrow/revision-undo.json；E/morrow/original-reopen.json；E/morrow/conditions.json |
| FR-T1 | 新案件 F-0109；上傳完整 PNG、作品／客戶／LINE／12-24；42.7×60.3 cm／木框低反光；Save；空標題驗證後恢復 | 可保存新案件，必填錯誤能回到工作 | 主工作完成；Observed and reproduced | E/frame/primary-created.json；E/frame/conditions.json |
| FR-T2 | 重開；45.2×63.8 cm／鋁框低反光；Undo／Redo×2；狀態→製作中→復原→製作中；下載報價；原圖重開 | NT$1,696 明細與內容正確，狀態復原有效，完整原檔保存 | 第二工作完成；立即重載 edge 另列 FRAME-01 | E/frame/revision-undo.json；E/frame/status-undo.json；E/frame/quote-reopen.json；E/frame/all-distinct-native-asset-types.json |

## 模式、鍵盤與遮擋

條件：desktop 1440×900，320×740，Chrome native zoom=2（CSS 720×450、DPR 2），text2x（1440×900、DPR 1、computed font size 加倍）。這些是實際完成工作後的結果，不只是畫面存在。

| 產品 | 320 px | 真 Chrome 200% | 2x 文字 | 鍵盤／主要控制 |
| --- | --- | --- | --- | --- |
| Stillwork | 回覆保存重開；Save hit=true | 回覆保存重開；getZoom 2、hit=true | 回覆保存重開；32 px body，Save 可達 | Tab 到回覆、Ctrl+Enter；保存成功 |
| Bookshop | YB-0005；末端 Submit hit=true | YB-0004；搜尋較收斂，Submit hit=true | YB-0006；表單加高仍完成 | 逐欄鍵盤預留 YB-0007；原生日期分段編輯需校正 |
| MANRI | 客戶 Save＋EML；owner Save | 客戶與 owner Save；EML 三附件完整 | 客戶與 owner Save；長表單高度成本提高 | 客戶 Tab／Enter，handoff 下載，Escape 焦點回來 |
| Morrow | 規格／數量／紙張／交期／筆記保存，Save hit=true | 同上；getZoom 2，Save hit=true | 同上；Save 28 px、可到達 | 鍵盤修改數量／筆記並 Enter Save |
| Frame | Save＋原圖下載；兩者 hit=true | Save＋原圖下載；getZoom 2、兩者 hit=true | rerender 材料也放大後保存；Save 32 px | 鍵盤標題／尺寸／材料／筆記／Save |

模式證據在 E/{product}/conditions.json；MANRI owner 另為 E/photography/owner-conditions.json；鍵盤為 E/{product}/keyboard-primary.json。Frame 後補的有效動態字型紀錄為 E/frame/text2x-dynamic-control-completion.json。

主要畫面：
- Stillwork：E/screens/stillwork-reply-320.jpg、stillwork-reply-zoom200.jpg、stillwork-reply-text2x.jpg。
- Bookshop：E/screens/bookshop-reservation-320-top.jpg、bookshop-reservation-320-bottom.jpg、bookshop-reservation-zoom200-bottom.jpg、bookshop-reservation-text2x-bottom.jpg。
- MANRI：E/screens/photography-client-320.jpg、photography-handoff-320.jpg、photography-zoom200-native-capture.jpg、photography-client-text2x.jpg、photography-owner-320.jpg、photography-owner-zoom200.jpg、photography-owner-text2x.jpg。
- Morrow：E/screens/morrow-320-top.jpg、morrow-320-save.jpg、morrow-zoom200-save.jpg、morrow-text2x-save.jpg。
- Frame：E/screens/frame-320-top.jpg、frame-320-save.jpg、frame-zoom200-save.jpg、frame-text2x-dynamic-save.jpg、frame-320-original.jpg、frame-zoom200-original.jpg。

## 具體問題與設計判斷

### BOOK-01 — 休息日取書承諾矛盾

- Severity：Blocking for daily-use gate，具體影響為錯誤到店指示。
- Evidence state：Observed and reproduced。
- 起始：有一冊《把日子摺成一頁》的待預留，shop.hours 為「週二至週日 13:00–20:00；週一休息」。
- 動作：普通日期欄填 2026-12-21；填姓名／聯絡／備註；按預留；看成功收據；reload 後到取書台；匯出完整 native。
- 預期：成功取書日期與營業時間一致；需要例外時先確認或顯示待協調。
- 結果：預留成功 YB-0008／YB-0009，取書日期為「2026年12月21日週一」，同張收據印「週一休息」。native pending records 保存相同 pickupDate 和 hours。
- 重現：空白 profile 續作、第一次 cold、最後 strict offline 各看到相同結果。12-23→12-21 是測試明確輸入，原有 draft 正確保留。
- 證據：E/bookshop/closed-day-pickup-observation.json；E/restored/continued-work.json；E/strict-offline/continued-work.json；E/downloads/bookshop-strict-offline-after-next-save.json。
- 影響評分：primary journey 3.5／4；validation 2／4；daily-use gate 2 失敗。完整 native 保存子項仍為 4／4，因為沒有把業務驗證錯誤誤記為儲存損壞。

### BOOK-02 — 按 Save 後立即 reload，完整書目仍在草稿

- Severity：Minor，資料保留、需要完成一次提交。
- Evidence state：Observed and reproduced。
- 動作：在 custom book-1 note 末端加入 ` | OC224 immediate-commit probe 字`，立即按正常 Save，再立即 reload、export。
- 結果：books[8].note 沒有該尾字串；bookDraft.note 完整含尾字串；UI 可接續草稿。保存至「書目已儲存」後 reload，note 提交，bookDraft=null。
- 受影響值／圖：E/bookshop/immediate-commit-native-probe.json；E/screens/bookshop-immediate-commit-probe.jpg；E/bookshop/immediate-commit-completed.json。
- 評分：draft/immediate-save 3／4；立即 committed test 失敗，完整輸入保留。

### FRAME-01 — in-flight Save 重載保留 draft，saved record 尚未提交

- Severity：Minor，資料保留、需再完成 Save。
- Evidence state：Observed and reproduced；另有 source-supported explanation。
- 動作：新增末尾 ` | OC224 immediate-commit repeat 字`，立即 Save/reload；再於全程 offline 回合重做。
- 結果：recordNotes 為舊值，draftNotes 為完整新值；UI 顯示「未完成編輯 · 草稿已保留」。等「已儲存在本機」再重開，record 正確且該 draft 消失。
- 一次實測完成訊息約 0.049746 秒；此數字只描述該次操作。
- 證據：E/frame/immediate-commit-reproduction.json；E/screens/frame-immediate-commit-repeat.jpg；E/strict-offline/frame-immediate-commit.json；E/frame/save-handler-specific-lines.json。
- 評分：draft/immediate-save 3／4；下一次 offline Save 以完成提示後的完整 export 判斷通過。

### ST-C1 — 空白開場與長對話的重複標籤

- Severity：Craft；Evidence state：Observed once with complete first-state record，長對話則重複觀察。
- 第一屏是大桌面上的空表單，缺少足以想開始一天工作的內容感。native 內容加入後明顯實用，但每則 reply 重複 Saved reply／Download，長回覆增加相似區塊與捲動。
- 證據：FIRST-IMPRESSION-stillwork.md；E/screens/stillwork-first-desktop.jpg；E/screens/stillwork-strict-cold-initial.jpg。
- 評分：first impression 6.8／10；craft 的 populated/empty/edit 2.5／4，工作空間 3／4。

### BOOK-C1 — 320 px 主打書封裁切與額外關閉行

- Severity：Craft；Evidence state：Observed once with complete first-state record，detail 行在工作中觀察。
- 主打封面在 320 px 變成細長條，普通書的二欄封面比例反而更有辨識度。detail 已有主要行動，關閉另占一行，增加垂直成本。
- 證據：FIRST-IMPRESSION-bookshop.md；E/screens/bookshop-first-320.jpg；自有 bookshop 工作畫面／commands。
- 評分：desktop/320、workspace、polish 各為 3.5／4。

### MANRI-C1 — 對外攝影感強，日常 owner 交接成本高

- Severity：Major repeat-use friction；Evidence state：Observed and reproduced，偏好結論由本 reviewer 作出。
- 客戶完整 EML 有用；跨客戶／攝影師的本機交接需要取出 JSON 附件並匯入。owner 能設定已排拍和追蹤日，實際拍攝時間、雨備、同行者安排留在自由文字。
- 這些動作本次都完成。我願意用客戶端；低量 owner 可用，我不把它選為主要排拍工作台。
- 證據：E/photography/email-handoff.json；E/photography/owner-work.json；E/photography/owner-conditions.json。
- 評分：second journey 3／4；IA 三子項均 3／4；repeat efficiency 2.5／4。

### MOR-C1／FR-C1 — 最接近長時間工作的兩個畫面

- Severity：Craft；Evidence state：Observed across tested modes。
- Morrow 的圖稿—規格—價錢三區最有工作效率；窄版把圖稿縮小為縮圖，細節修改變長表單。native 文字 Undo 可用，未觀察到整份規格的應用層 Undo。
- Frame 材料預覽與四個有價格選項讓決策很具體；列表和 detail 重複作品／客戶／狀態，小灰字與長標題有密度成本。原圖與報價工作很完整。
- 證據：各 FIRST-IMPRESSION、各 conditions、Frame dynamic text2x screenshot；E/morrow/revision-undo.json；E/frame/status-undo.json。
- 兩者 92.25／100，均低於固定 world-class 93 門檻；沒有用分數四捨五入升級判定。

## 誤差與未實測項

真 zoom screenshot 位移、temporary CDP detach 影響 offline、Frame 動態字型補測、早期 UI saved boolean 和 committed 差異詳見 METHOD-NOTES。它們各有控制或補測證據，沒有算成產品缺陷。

未測 portable Bookshop ZIP 啟動、真實外部郵件寄出、跨多日多人併發；不給這些項目通過評語。Source 的工程風格、測試數量和別人的評分沒有進入 UX 分數。
