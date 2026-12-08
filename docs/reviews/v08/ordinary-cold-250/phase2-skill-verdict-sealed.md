# Phase 2：Productive UI 實際採用判斷（封存）

## 結論

**主要 Skill：採用。這次普通本機產品，以它作唯一設計 Skill 的實作成功。要將它全面指定為唯一設計 Skill，我不採用；本輪產出的視覺仍未跨過事先凍結的世界級門檻。**

使用者只提供社區課程報名台的普通 brief。從 frozen installed package 正常入口開始，完成兩種構圖、可用產品、完整資料流程，以及由實際畫面觸發的自主修正，過程沒有再向使用者索取設計決策。最終產出 **93/100；日常使用通過，世界級未通過**。世界級失分原因是視覺工藝 **25/30，低於事先門檻 27/30**。總分高於 90 並未改寫這道門檻。

採用判斷的核心是：這套入口確實把完整輸入、重開、取消、例外回復、手機工作區與文字放大串入第一次交付。最有價值的實測收益是把「看起來完成」推進到「資料與操作完整」。第一眼的獨特性仍需要代理作出明確設計判斷；catalog 的第一名及生成材料本身沒有交付那個判斷。

規則來源：[Phase 2 凍結 protocol](phase2-protocol-frozen.md)、[Phase 1 凍結 rubric](protocol-frozen.md)。本報告只評這份 frozen package 與本輪執行成果；Phase 1 封存分數保持原樣。

## 任務與實際入口

普通 brief 是繁體中文社區手作課報名台：陶作與底片攝影兩場課，看名額、幫居民報名、修改聯絡資料、取消，重新開啟後資料還在。桌面 1440×960、手機 390×844、短手機 320×568。

實際路徑：

1. 讀取 supplied installed-package/SKILL.md，依入口讀 quality frontier、reference examples、art direction、typography、frontend engineering、color、design systems、brand production、interaction、accessibility、measure。
2. 執行 catalog search 與 materialize。查詢 community workshop registration 的第一個候選是 carbon-workshop；workshop 字詞帶來的工業工作台方向不適合社區居民，實作者根據 use_when 選 cobalt-civic。
3. 用兩個完整課程資料產生 tokens、brand 與 production 材料；實際操作 material preview 的第二筆資料、修改並再次開啟欄位。
4. 依參考入口操作 Vesper 的 Needs attention 篩選及發票內容，在桌面與手機看實際工作狀態。採用對齊的營運資訊、內容旁的操作及固定表單操作區。
5. 同一份完整內容做兩種可操作構圖：A 為側邊課程清單，B 為日期票券式課程選擇。選 B，保留日期識別與深藍選取狀態。
6. 用生成的語意色彩、字體及 production 模組建立原生 HTML/CSS/JavaScript 產品，開始 watch 稽核，實際輸入資料並修正觀察到的問題。

[工作決策紀錄](phase2-working-decisions.md)；[完整普通輸入](../../../../evidence/v08/ordinary-cold-250/phase2/ordinary-inputs.json)；[參考實際頁](https://oil-ui-gallery.vercel.app/works/vesper/live/index.html)。

## 產出評分

沿用事先凍結的 30/30/15/10/10/5 權重。

| 項目 | 分數 | 判斷理由 |
|---|---:|---|
| 第一眼與視覺工藝 | 25/30 | 金色日期與深藍選取狀態形成清楚識別，字級與表單整齊。名單、按鈕與對話框仍是常規表單語言，整體精緻度與視覺個性未達世界級門檻。 |
| 主要任務完成 | 30/30 | 新增兩筆、修改電話、取消、釋出名額、恢復及再次取消、超額阻擋皆實際成功。 |
| 完整資料與連續性 | 15/15 | 姓名、電話、email、人數、全文備註、所屬課程及取消原因，經儲存、重開、下一次修改和全新頁面開啟後一致。寫入失敗保留原表單，重試後完整存回。 |
| 發現與理解 | 9/10 | 課程、剩餘名額、新增、逐筆編輯/取消、已取消分頁清楚。操作以當前課程為中心，步驟少。 |
| 手機與放大 | 9/10 | 390px 完整工作畫面；320px 首屏可直接編輯/取消。兩種 200% 文字模式可輸入、看到限制及儲存，沒有橫向捲動；大字時表單內容需垂直捲動。 |
| 可及性 | 5/5 | 原生標籤與表單、焦點回到操作對象；bundled audit 與 axe 在空白、已填資料及編輯狀態均為零 findings/violations，文字外觀和尺寸實測吻合。 |
| **總分** | **93/100** | **日常通過；世界級因視覺 25 < 27 未通過。** |

最終畫面：[桌面](../../../../evidence/v08/ordinary-cold-250/phase2/captures/p2-018-final-native-audits-reopen-final-1440.jpg)、[390px](../../../../evidence/v08/ordinary-cold-250/phase2/captures/p2-018-final-native-audits-reopen-final-390.jpg)、[320px](../../../../evidence/v08/ordinary-cold-250/phase2/captures/p2-018-final-native-audits-reopen-final-320.jpg)、[編輯表單](../../../../evidence/v08/ordinary-cold-250/phase2/captures/p2-018-final-native-audits-reopen-final-edit-phone.jpg)。上述原圖已由評審親自檢視。

## 連續使用的證據

| 動作 | 實際結果 | 證據 |
|---|---|---|
| 陳以晴報陶作 1 位；林至安報攝影 2 位 | 兩筆完整輸入，儲存後重新載入，再開編輯欄位一致 | p2-010 |
| 陳以晴電話更正 0912-630-489 | 姓名、email、人數與全文備註未變 | p2-011 |
| 取消林至安，填完整取消原因 | 攝影剩餘由 4 回到 6；取消前的完整資料與原因保留 | p2-013 |
| 恢復林至安，再取消；另改第一筆後回看 | 第二筆仍為取消狀態，完整內容一致 | p2-013、p2-018 |
| 陶作人數輸入 9 | 顯示最多可報 8 位；完整輸入保留；改回 1 後可儲存 | p2-013、p2-018 |
| 注入一次本機 Storage 寫入失敗 | 原已存紀錄不變，新增完整備註仍在表單；解除故障後原生重試及重開成功 | p2-014 |
| 同一持久 profile 開全新頁面 | 第一筆電話與新增備註、第二筆完整內容及取消原因、7/8 與 6/6 名額正確 | p2-018 |

備註後續實際增補：「希望作品保留陶土原色，不加亮面釉。」原完整備註仍在同一欄位。
取消原因：「當天臨時有家族聚會，兩人都無法參加，請把名額留給其他居民。」

[原始執行紀錄](../../../../evidence/v08/ordinary-cold-250/phase2/runs/)保留各次結果，[原生操作 runners](../../../../evidence/v08/ordinary-cold-250/phase2/runners/)保留精確操作。Storage 故障是評審注入的例外測試；測試資料仍全部透過原生 UI 輸入。

## 自主改善：通過

### 1. 首屏工作的優先順序

初版 B 的課程卡片在手機上下排列。320×568 時名單起點 y=557.59，只露出 **10.41px**，無法從首屏處理任何一筆報名。實際修正為手機兩欄日期票券，移除空白狀態列，並修正桌面容器置中。第一輪同場景測量名單可見 **125.44px**，編輯與取消位於 y=459.56–503.56，可直接操作。最後的字詞分組又消除了 320px 的單字斷行。

[初版畫面](../../../../evidence/v08/ordinary-cold-250/phase2/captures/p2-011-short-phone-before-improvement-before.jpg)、[修正後同場景](../../../../evidence/v08/ordinary-cold-250/phase2/captures/p2-012-phone-layout-improvement-after-short.jpg)、[原始測量](../../../../evidence/v08/ordinary-cold-250/phase2/runs/p2-012-phone-layout-improvement.json)。

### 2. 文字放大後的表單操作

200% root-inclusive 測試發現次要按鈕被擠成四個垂直字元，對話框出現內部橫向捲動；fixed-root 測試也把按鈕擠高。修正操作按鈕以文字寬度換列，限制手機表單留白，讓大字課程卡片自然改成單欄。接著實際畫面顯示人數錯誤位於捲動區下方，於是把可報人數同步放入操作區的狀態訊息。

原始缺陷 p2-015/016 與修正 p2-017/018 均保留。最終兩種模式的 font、numeric line-height、appearance mismatch 均為 **0**，實際輸入與送出後的 observation 為 complete/settled；對話框橫向 overflow 為 **0**。儲存造成的 39 個 DOM 元素重建另保留為 incomplete observation，p2-017 在讀取它後才對新 DOM 重新擷取量測。

[原始失敗](../../../../evidence/v08/ordinary-cold-250/phase2/captures/p2-015-text-enlargement-root-initial-root-200-before-fix.jpg)、[root-inclusive 最終狀態](../../../../evidence/v08/ordinary-cold-250/phase2/captures/p2-018-final-native-audits-reopen-root-final-feedback.jpg)、[fixed-root 最終狀態](../../../../evidence/v08/ordinary-cold-250/phase2/captures/p2-018-final-native-audits-reopen-fixed-root-final-feedback.jpg)。

## 稽核與執行品質

正常 audit-page CLI 在 390×844 的預設頁面與 --after-click 新增表單皆 exit 0；持久 profile 的已填名單及編輯表單，各自 bundled findings 0、axe-core 4.14.1 violations 0。watch 在實作期間實際運作，各次已完成稽核為 exit 0；它沒有發現上述文字放大與首屏工作優先問題，這兩項來自實際畫面、幾何量測與原生操作。

證據：[預設 CLI](../../../../evidence/v08/ordinary-cold-250/phase2/audit-default-final.json)、[啟用表單 CLI](../../../../evidence/v08/ordinary-cold-250/phase2/audit-active-final.json)、[已填資料、文字量測與重開](../../../../evidence/v08/ordinary-cold-250/phase2/runs/p2-018-final-native-audits-reopen.json)。

保留的 runner 錯誤：p2-002 對已開啟 overlay 下方的 gallery 連結按下而 timeout，改用已觀察到的 Open live example 入口後繼續。續接時一次圖片檢視漏了 captures 子目錄，改正路徑後正常。兩者不列為產品或 Skill 故障。設計探索、初版、文字修正前來源和最後來源均另存；沒有清除第一個失敗來重作成全綠紀錄。

## 主要／唯一採用與新手世界級可行性

**主要流程值得採用。** 本輪能從普通需求，直接落到兩個構圖、真正可編輯的第二筆、取消資料保留、失敗恢復及手機修正。正常入口足以找到 materialize、watch、audit 與文字工具；後兩個工具使精確檢查可以被執行並封存。

**這次單一設計 Skill 成功。** 產品的設計與操作完成沒有套用另外九套比較包。兩筆完整內容及持續使用結果達到日常 gate。

**全面唯一採用不成立。** 視覺分數 25/30 是本輪實際產出的上限。catalog 第一名的任務適配、A/B 構圖取捨、手機資訊優先順序及大字操作區仍由實作者判斷；11 份參考路線也帶來明顯閱讀負擔。若組織要求每次普通 brief 都得到世界級視覺，本輪證據給不出通過結果。

**新手經普通 brief 取得世界級成品：本輪未通過。自主改善：本輪通過。** 改善是第一次交付內的實際工作，原需求之外沒有再向使用者要求「請你幫我挑出問題」。完整來源、初次失敗、修正及確認讓改善可檢查。獨立第二位成品評審沒有執行，當時四個 agent slots 均在其他工作中；此報告的 Phase 2 視覺判斷由執行本次實驗的評審作出。

## 九套官方比較與復現

[九套官方來源比較](phase2-official-comparison.md)按工作用途比較，涵蓋 GoogleChrome、Stitch、jakubkrehel、taste、Impeccable、UI UX Pro Max、Hallmark、Diagram Design、Apple Design。這九套的結果列為 official-source inspection；沒有替未執行的產品品質打分。Productive UI 的優勢來自上文已執行的完整工作流程與修正證據。

[復現說明](phase2-reproduction.md)列出 frozen package、完整 app、原始輸入、原生 runners、瀏覽器 profile、依賴與版本。所有檔案位於本評審擁有的目錄；Phase 1 封存成果保持原樣。

封存時間：2026-12-08T05:22:19.285805+00:00
