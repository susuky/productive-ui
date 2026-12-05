# A11 / G5 / H23 implementation handoff

凍結時間：2026-12-05T12:59:22.670Z。第一階段 verdict、分數與原始證據保留原狀。本文件記錄修正與實測結果；修後候選交由另一位 fresh reviewer 判斷。P6 由 root 交付，未列入本 manifest。

## 候選與整合

| 候選 | 可操作入口 | 精確來源 |
|---|---|---|
| A11 回甘 | http://127.0.0.1:5840/studies/current-input/new-product/refinement-11/app/ | docs/studies/current-input/new-product/refinement-11/app/ |
| G5 借光 | http://127.0.0.1:5840/studies/plain-brief-gear/refinement-5/app/ | docs/studies/plain-brief-gear/refinement-5/app/ |
| H23 首頁與 workspace | http://127.0.0.1:5984/ 與 /demo/ | ../release-checks/home-23/source-after/docs/ |
| H22 對照 | http://127.0.0.1:5983/ 與 /demo/ | ../release-checks/home-23/source-before/docs/ |

H23 的 source-before 取自 root 已凍結的 H22。主站六個既有檔案均未由本工作直接編輯：docs/index.html、docs/evidence.js、docs/demo/index.html、docs/demo/demo.js、docs/demo/v08.css、docs/demo/sw.js。精確替換與新增檔案見 staging-manifest.json 的 H23Integration；owned.patch 提供文字差異。新的 measurement 目錄包含六張實拍、原始矩形 JSON 與可直接閱讀的頁面。

H23 preview process：5eb9dcd326504137bf07c3f994840159，task：5a320cbcfcc3412999c58dea0f5dc54a。單一 process 供應 5983 / 5984。暫存完整站台 preview 與其中 symlink 不在 staging 清單。共享 5840 與其他服務未重啟或關閉。

## A11：長名稱與可識別動作

- 豆名改為保留原欄位名稱與 100 字限制的自動換行 textarea；390×420／200% 可檢視原始中英長豆名，表單 footer 的儲存仍可點。
- 被選取的筆記清單標題完整換行。詳情長標題縮整至桌面 28px、手機 21px，保留回甘既有 serif／紙色／赭色識別。
- 編輯、封存與還原增加直接可讀的文字。日期、產地、烘豆店與配方標籤提高字級與對比。
- 保留草稿、原始評分、風味、所有沖煮欄位、重沖、封存／復原與 JSON 格式。離線追加、Save／reload 和實際匯出後的新 context 匯入均讀回完整內容。

## G5：長器材清單與借用入口

- 借用人本身可以開啟借用詳情；以同一既有 detail handler 保留長備註及所有器材的混合歸還狀態。
- 移除長器材名稱常態底線，保留 hover／focus 的連結辨識。調整表頭與內容使用同一組欄寬。
- 歸還按鈕保持完整橫排。手機導覽維持單列，可水平移動；實際點擊借用紀錄後，選取入口被捲入可見範圍。
- 實測點借用人、修改長備註、離線儲存／reload、部分歸還保留、窄短畫面歸還剩餘機身與 history 2/2 讀回。實際下載備份後，在全新 context 匯入相同資料。

## H23：讓正文取得工作空間

- After 改為單一 scene navigation，移除重複左側 sidebar。桌面仍有三個直接入口，手機以當前 scene 選單切換；Editor 的工作入口統一為 Documents。
- Options 收入既有右上選單。Document actions 整合原 Preview／Write、匯出、匯入、字數與儲存狀態；Save 按鈕在已儲存時顯示 Saved。資料模型與保存行為沿用原實作。
- 長文件 title 移除兩行高度上限，與正文共享可捲動工作區。相同 title 在 H22 clientHeight 84 / scrollHeight 125；H23 clientHeight 81 / scrollHeight 81，完整值可讀。
- 1024×768／逐元素 200% 字體的 document 寬度由 1201px 回到 1024px，177px 溢出降為 0。320、390 以及桌面也均為 0。
- 手機 Inbox 移除重複標題列。390×420／200% 實拍中，Send reply 矩形 y358、height52、bottom410，完整可見且實際點擊成功。
- 最終可見控制 audit：desktop Documents 與 390×420／200% Document actions 均無 finding。普通 14px Inbox／Analytics 導覽文字對比由 4.42 提升為實測 5.559；選取 Documents 為 9.502。Outline 標題改 12px，手機品牌連結有可存取名稱。

## 首頁宣稱與當版量測

同一 1440×900、DPR1、新空 context、預設資料、初始 scroll，實際切換 Before／After。採完整列邊界與 25 個 hit-test samples；部分露出的列不計入。

| 指標 | Before | H23 After | 首頁值 |
|---|---:|---:|---|
| 完整 conversation rows | 3 | 7 | 3 → 7 |
| Inbox list 高度 | 422.61px | 691px | 原始 JSON 留存 |
| 正文可見 rectangle | 691 × 323.61px | 868 × 598.50px | +132.3% area |
| Analytics Overview 完整 daily rows | 0 | 1 | 0 → 1 |

首頁 index.html 與 evidence.js 同步更新；每個 scene 的動態數字都來自這組結果。新增公開量測頁連到當版六張截圖與原始 JSON。原 docs/results.md 與第一階段的 3→6 觀察保留。最終來源再次量測仍為 3→7、+132.3%、0→1。

## 可直接檢查的證據

- [完整原文與追加文字](../../../../evidence/v08/ordinary-cold-21-followup/full-authored-texts.json)
- [實際匯出與 fresh import 讀回](../../../../evidence/v08/ordinary-cold-21-followup/fresh-import-readback.json)
- [最終矩形與原始列資料](../../../../evidence/v08/ordinary-cold-21-followup/H23-homepage-final-measurements.json)
- [最終 audit 與實測對比](../../../../evidence/v08/ordinary-cold-21-followup/H23-final-interface-audit.json)
- [font、title、history 與操作更正](../../../../evidence/v08/ordinary-cold-21-followup/final-readback-and-harness-addenda.json)
- [語法及 repository check](../../../../evidence/v08/ordinary-cold-21-followup/source-verification.json)
- [原始逐步操作](../../../../evidence/v08/ordinary-cold-21-followup/events.jsonl)
- [H23 精確 owned patch](../release-checks/home-23/owned.patch)

## 驗證範圍與交接

三候選都使用第一階段實際下載的原始 JSON，經 UI file chooser 匯入後，重做 1440×900、1024×768、390×844、320×568、390×420 的 normal／200% 實拍。最終 15 組 viewport 的 document overflow 全為 0。

3515 個最終元素樣本包含 HTML root；所有 font-size 均為精確 2×，3490 個可數值化 computed line-height 均為精確 2×。25 個原生 SELECT 在 Chromium 仍回報 normal，檔案同時保留一行／兩行 probe 得到的實際 numeric line-height 與明確 2× CSS 宣告；其實測比例沒有被冒稱為精確 2×。例如 19→37px、21→44px、24→46px。

最終 A11／G5 預設與 active dialog audit 都無 finding。H23 首輪 audit 的三類明確 finding 已修正並重跑。7 個變更 JS／SW 的 node --check exit0；python3 scripts/check.py exit0，維護中連結通過；既有 frozen captures 的 444 個保留斷鏈列在原 stdout。

三份實際 JSON 下載大小 A11 6173B、G5 1733B、H23 4695B，新 context 保存及 reload 後長文精確讀回。H23 Analytics 實際 7-day CSV 保留 11/25 的空值。原始 error／事件與測試操作更正詳見 tester-addendum.md。此輪 browser listeners 記錄的 app pageerror、console error、requestfailed 為 0。

無 stage、commit 或 push。自己的 browser contexts／worker 在交接後關閉並 drain；preview server 留給 fresh review，清理結果記於 lifecycle.json。
